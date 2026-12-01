/* 구글 로그인과 Google Sheets API 연결 */
const Sheets = (() => {
  const SCOPE = 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/userinfo.email';
  const KEY = 'attendance-token';
  let memory = null, email = '';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { return memory; } },
    set(v) { memory = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} }
  };
  const configured = () => !!(CONFIG.CLIENT_ID && CONFIG.SPREADSHEET_ID);
  const redirect = () => location.origin + location.pathname.replace(/index\.html$/, '');

  /* 구글 로그인 화면으로 이동했다가 이 주소로 돌아옵니다. */
  function login() {
    const state = Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { localStorage.setItem(KEY + '-state', state); } catch {}
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: CONFIG.CLIENT_ID, redirect_uri: redirect(), response_type: 'token', scope: SCOPE, state, prompt: 'select_account'
    }));
  }
  function start() {
    if (!configured()) return 'config.js에 클라이언트 ID와 시트 ID를 입력해 주세요.';
    const back = new URLSearchParams(location.hash.slice(1));
    if (back.get('access_token') || back.get('error')) {
      let state = null; try { state = localStorage.getItem(KEY + '-state'); localStorage.removeItem(KEY + '-state'); } catch {}
      history.replaceState(null, '', location.pathname);
      if (back.get('error')) return '로그인이 취소되었거나 허용되지 않은 계정입니다.';
      if (!state || back.get('state') !== state) return '로그인을 확인하지 못했습니다. 다시 로그인해 주세요.';
      if (!(back.get('scope') || '').includes('auth/spreadsheets')) return '구글 시트 권한을 허용해야 사용할 수 있습니다. 다시 로그인해 주세요.';
      store.set({ token: back.get('access_token'), until: Date.now() + (Number(back.get('expires_in')) - 60) * 1000 });
    }
    const saved = store.get();
    return saved && saved.until > Date.now() ? '' : 'login';
  }
  function expire() {
    store.set(null);
    document.dispatchEvent(new Event('needlogin'));
    return new Error('로그인 시간이 지났습니다. 다시 로그인해 주세요.');
  }
  async function request(url, body) {
    const saved = store.get();
    if (!saved || saved.until <= Date.now()) throw expire();
    const res = await fetch(url, { method: body ? 'POST' : 'GET', cache: 'no-store',
      headers: { Authorization: 'Bearer ' + saved.token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined });
    if (res.status === 401) throw expire();
    if (res.status === 403) throw new Error('이 계정에 시트 편집 권한이 있는지, Sheets API가 켜져 있는지 확인해 주세요.');
    if (res.status === 404) throw new Error('시트를 찾을 수 없습니다. config.js의 시트 ID를 확인해 주세요.');
    if (res.status === 429) throw new Error('요청이 많습니다. 잠시 후 다시 시도해 주세요.');
    if (!res.ok) throw new Error(`구글 시트 오류 (${res.status})`);
    return res.json();
  }
  const api = () => 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(CONFIG.SPREADSHEET_ID);

  /* 두 시트를 읽어 옵니다. 바꾼 내용은 ops에 모았다가 한 번에 저장합니다. */
  async function load() {
    const names = [SHEET, ROSTER];
    const meta = await request(api() + '?fields=sheets.properties');
    const props = names.map(n => {
      const found = meta.sheets.find(s => s.properties.title === n);
      if (!found) throw new Error(`'${n}' 시트를 찾을 수 없습니다.`);
      return found.properties;
    });
    const query = mode => api() + '/values:batchGet?' + names.map(n => 'ranges=' + encodeURIComponent(`'${n}'`)).join('&') + '&valueRenderOption=' + mode;
    const [shown, raw, formula] = await Promise.all(['FORMATTED_VALUE', 'UNFORMATTED_VALUE', 'FORMULA'].map(m => request(query(m))));
    const ops = [];
    const sheets = {};
    names.forEach((n, i) => sheets[n] = model(props[i], shown.valueRanges[i].values || [], raw.valueRanges[i].values || [], formula.valueRanges[i].values || [], ops));
    return { ops, book: { getSheetByName: n => sheets[n] || null } };
  }

  function model(props, shown, raw, formula, ops) {
    const sheetId = props.sheetId;
    let maxRows = props.gridProperties.rowCount;
    const width = Math.max(1, ...[shown, raw, formula].flatMap(g => g.map(r => r.length)));
    const grid = Array.from({ length: Math.max(shown.length, raw.length, formula.length) }, (_, r) =>
      Array.from({ length: width }, (_, c) => ({ s: shown[r]?.[c] ?? '', v: raw[r]?.[c] ?? '',
        f: String(formula[r]?.[c] ?? '').startsWith('=') ? formula[r][c] : '' })));
    const blank = () => ({ s: '', v: '', f: '' });
    const cell = (r, c) => {
      while (grid.length < r) grid.push(Array.from({ length: width }, blank));
      return grid[r - 1][c - 1] || (grid[r - 1][c - 1] = blank());
    };
    const area = (r, c, h, w) => ({ sheetId, startRowIndex: r - 1, endRowIndex: r - 1 + h, startColumnIndex: c - 1, endColumnIndex: c - 1 + w });
    function range(row, col, h = 1, w = 1) {
      const pick = fn => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => fn(cell(row + i, col + j))));
      const self = {
        row, col, h, w,
        getValues: () => pick(x => x.v),
        getDisplayValues: () => pick(x => String(x.s)),
        getFormula: () => cell(row, col).f,
        setValues(values) {
          values.forEach((line, i) => line.forEach((v, j) => Object.assign(cell(row + i, col + j), { v, s: String(v), f: '' })));
          ops.push({ updateCells: { range: area(row, col, h, w), fields: 'userEnteredValue',
            rows: values.map(line => ({ values: line.map(v => v === '' ? {} : { userEnteredValue:
              typeof v === 'boolean' ? { boolValue: v } : typeof v === 'number' ? { numberValue: v } : { stringValue: String(v) } }) })) } });
          return self;
        },
        setValue: v => self.setValues([[v]]),
        copyTo(target) {
          const copy = pick(x => ({ ...x }));
          copy.forEach((line, i) => line.forEach((x, j) => Object.assign(cell(target.row + i, target.col + j), x)));
          ops.push({ copyPaste: { source: area(row, col, h, w), destination: area(target.row, target.col, target.h, target.w), pasteType: 'PASTE_NORMAL' } });
        }
      };
      return self;
    }
    return {
      getRange: range,
      getDataRange: () => range(1, 1, Math.max(grid.length, 1), width),
      getLastColumn: () => width,
      getMaxRows: () => maxRows,
      insertRowsBefore(at, n) {
        grid.splice(at - 1, 0, ...Array.from({ length: n }, () => Array.from({ length: width }, blank)));
        maxRows += n;
        ops.push({ insertDimension: { range: { sheetId, dimension: 'ROWS', startIndex: at - 1, endIndex: at - 1 + n }, inheritFromBefore: true } });
      },
      insertRowsAfter(_, n) { maxRows += n; ops.push({ appendDimension: { sheetId, dimension: 'ROWS', length: n } }); }
    };
  }

  async function commit(ops) {
    if (ops.length) await request(api() + ':batchUpdate', { requests: ops });
  }
  /* 인명부에 새 이름이 있으면 예배출석부에 반영합니다. */
  async function fresh() {
    let now = await load();
    if (missing_(table_(now.book), roster_(now.book)).length) {
      sync_(now.book);
      await commit(now.ops);
      now = await load();
    }
    return now;
  }
  async function run(name, args) {
    const works = { saveWeek, setMark, addPeople, updatePerson, deletePerson };
    const work = works[name] ? works[name](...args) : null;
    let now = await fresh();
    let result;
    if (work) {
      result = work(now.book);
      await commit(now.ops);
      now = await fresh();
    }
    if (!email) email = (await request('https://www.googleapis.com/oauth2/v3/userinfo')).email || '';
    return { ...read_(now.book), user: email, result };
  }
  return { configured, start, login, logout: () => store.set(null), run };
})();
