(() => {
const $ = id => document.getElementById(id);
const TEMPLATE = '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';
const DEPTS = ['유치부','초등부','중등부','고등부'];
const KIND = {student:'학생', teacher:'교사'};
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const SUNDAYS = Array.from({length:52}, (_,n) => iso(new Date(2027,0,3+7*n)));
const longDate = s => `${+s.slice(5,7)}월 ${+s.slice(8)}일 주일`;
/* 가장 최근 주일. 2027년 전이면 첫 주일 */
const latest = () => Math.max(SUNDAYS.filter(d => d <= iso(new Date())).length-1, 0);
let people = [], loaded = false, busy = false, tab = 'check', kind = 'student', week = latest(), picked = false, editing = null, deleting = null;
const drafts = {}; /* 저장 전 출석 선택 */

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k,v] of Object.entries(props)) { if (k in e) e[k] = v; else e.setAttribute(k,v); }
  e.append(...kids); return e;
}
const empty = text => el('div',{className:'empty'},text);
function status(msg, err) { $('status').textContent = msg; $('status').className = err ? 'err' : ''; }

/* 시트 작업은 순서대로 하나씩 처리한다 */
let chain = Promise.resolve();
function call(fn, ...args) {
  const job = chain.then(async () => { const data = await Sheets.run(fn,args); people = data.people; loaded = true; return data.result; });
  chain = job.catch(() => {}); return job;
}
async function act(fn, ...args) {
  busy = true; status('저장 중…'); render();
  let ok = false, result;
  try { result = await call(fn,...args); ok = true; status('구글 시트에 저장했습니다.'); }
  catch (e) { status('저장하지 못했습니다. ' + (e?.message || ''), true); }
  busy = false; render();
  return {ok, result};
}

const mine = () => people.filter(p => p.type === kind)
  .sort((a,b) => (DEPTS.indexOf(a.dept)-DEPTS.indexOf(b.dept)) || a.grade.localeCompare(b.grade,'ko',{numeric:true}) || a.name.localeCompare(b.name,'ko'));
const recorded = n => mine().some(p => p.marks[n]);
const draft = () => (drafts[kind+week] ||= new Set());
const group = p => [p.dept, p.grade].filter(Boolean).join(' ');
/* 이름이 같은 사람이 있을 때만 부서를 붙인다 */
const label = p => mine().filter(o => o.name === p.name).length > 1 ? `${p.name}(${group(p)})` : p.name;

function renderCheck() {
  if (!picked) week = latest();
  const saved = recorded(week), all = mine(), gone = draft();
  if (saved) all.forEach(p => { if (p.marks[week]) gone.delete(p.id); });
  $('date').replaceChildren(...SUNDAYS.map((d,i) => el('option',{value:i},longDate(d))));
  $('date').value = week;
  $('prev').disabled = week <= 0;
  $('next').disabled = week >= 51;
  const here = p => !!p.marks[week] || gone.has(p.id);
  const came = all.filter(here), out = all.filter(p => !here(p));
  $('sum').style.gridTemplateColumns = 'repeat(3,1fr)';
  $('sum').replaceChildren(
    el('div',{className:'ok'}, el('b',{},came.length), '출석'),
    el('div',{className:'no'}, el('b',{},out.length), '결석'),
    el('div',{className:'muted'}, el('b',{},all.length), '전체'));
  $('absentees').textContent = saved && out.length ? `결석: ${out.map(label).join(', ')}` : '';
  $('done').disabled = busy || !loaded || !gone.size;
  $('done').textContent = saved ? (gone.size ? `선택한 출석 ${gone.size}명 반영` : '저장된 주일입니다') : `저장하기 (출석 ${came.length}명, 결석 ${out.length}명)`;
  if (!loaded) return $('list').replaceChildren(empty('명단을 불러오는 중입니다.'));
  const q = $('find').value.trim(), list = all.filter(p => p.name.includes(q));
  if (!list.length) return $('list').replaceChildren(empty(all.length ? '찾는 이름이 없습니다.' : `인명부에 ${KIND[kind]}가 없습니다. 인명부 시트에 적거나 관리 탭에서 등록해 주세요.`.replace('학생가','학생이')));
  $('list').replaceChildren(el('ul',{}, ...list.map(p => {
    const on = here(p);
    const b = el('button',{className:'ok',disabled:busy,onclick:() => {
      if (gone.has(p.id)) { gone.delete(p.id); render(); }
      else if (recorded(week)) act('setMark',SUNDAYS[week],p.id,!on);
      else { gone.add(p.id); status('저장 전입니다. 아래의 저장 버튼을 눌러 주세요.'); render(); }
    }}, el('span',{},'○'), '출석');
    b.dataset.k = 'p'; b.setAttribute('aria-pressed',String(on)); b.setAttribute('aria-label',`${p.name} 출석`);
    return el('li',{className:on?'present':''}, el('div',{className:'name'}, el('b',{},label(p)),
      el('small',{},[kind === 'student' ? group(p) : '', gone.has(p.id) ? '출석 (저장 전)' : on ? '출석' : saved ? '결석' : '체크 안 함'].filter(Boolean).join(' · '))), el('div',{className:'marks'},b));
  })));
}

function logData() {
  const period = $('period').value;
  const weeks = SUNDAYS.map((d,n) => n).filter(n => SUNDAYS[n].startsWith(period) && recorded(n)).reverse();
  const rows = mine().map(p => { const yes = weeks.filter(n => p.marks[n]).length;
    return {p, yes, no:weeks.length-yes, rate:weeks.length ? Math.round(yes/weeks.length*100)+'%' : '-'}; });
  return {weeks, rows};
}
function renderLog() {
  const old = $('period').value;
  const months = [...new Set(SUNDAYS.filter((d,n) => recorded(n)).map(d => d.slice(0,7)))].reverse();
  $('period').replaceChildren(el('option',{value:''},'전체 기간'), ...months.map(m => el('option',{value:m},`${+m.slice(5)}월`)));
  $('period').value = months.includes(old) ? old : '';
  const {weeks,rows} = logData();
  $('csv').disabled = !weeks.length;
  if (!weeks.length || !rows.length) return $('table').replaceChildren(empty('아직 저장한 기록이 없습니다.'));
  const head = el('tr',{}, ...['이름','× 결석','○ 출석','출석률'].map(t => el('th',{},t)),
    ...weeks.map(n => el('th',{}, el('button',{onclick:() => { week = n; picked = n !== latest(); show('check'); }},`${+SUNDAYS[n].slice(5,7)}/${+SUNDAYS[n].slice(8)}`))));
  const body = rows.map(r => el('tr',{}, el('td',{},r.p.name, el('small',{className:'muted'},' '+group(r.p))), el('td',{className:'no'},r.no), el('td',{className:'ok'},r.yes), el('td',{},r.rate),
    ...weeks.map(n => el('td',{className:r.p.marks[n]?'ok':'no'},r.p.marks[n]?'○':'×'))));
  $('table').replaceChildren(el('div',{className:'scroll'}, el('table',{}, el('thead',{},head), el('tbody',{},...body))));
}

const deptSelect = props => el('select',props, el('option',{value:''},'부서 선택'), ...DEPTS.map(d => el('option',{value:d},d)));
function renderPeople() {
  const student = kind === 'student';
  $('newdept').hidden = $('newdept').disabled = !student;
  $('newgrade').hidden = !student;
  $('addtitle').textContent = `${KIND[kind]} 등록`;
  $('addbtn').disabled = $('file').disabled = busy || !loaded;
  $('count').textContent = `${KIND[kind]} 목록 (${mine().length}명)`;
  if (editing && $('editname')) return; /* 입력 중에는 다시 그리지 않음 */
  if (!mine().length) return $('roster').replaceChildren(empty(loaded ? `등록한 ${KIND[kind]} 명단이 여기에 나타납니다.` : '명단을 불러오는 중입니다.'));
  const reset = () => { editing = deleting = null; $('roster').replaceChildren(); render(); };
  $('roster').replaceChildren(el('ul',{}, ...mine().map(p => {
    if (editing === p.id) {
      const nm = el('input',{id:'editname',value:p.name,maxLength:30,className:'grow'});
      const dp = deptSelect({id:'editdept',hidden:!student}); dp.value = p.dept;
      const gr = el('input',{id:'editgrade',value:p.grade,placeholder:'학년',maxLength:12,size:6,hidden:!student});
      return el('li',{}, dp, gr, nm, el('button',{className:'primary',onclick:() => {
        const change = {type:kind, dept:dp.value, grade:gr.value.trim(), name:nm.value.trim()};
        if (!change.name || (student && !change.dept)) return status('부서와 이름을 확인해 주세요.',true);
        editing = null; $('roster').replaceChildren(); act('updatePerson',p.id,change); }},'저장'),
        el('button',{onclick:reset},'취소'));
    }
    const name = el('div',{className:'name'}, el('b',{},p.name), el('small',{},student ? group(p) || '부서 미지정' : '교사'));
    if (deleting === p.id) return el('li',{}, name, el('span',{className:'no'},'인명부의 이름과 연락처 등이 지워집니다. 출석 기록은 남습니다.'),
      el('button',{className:'danger',disabled:busy,onclick:() => { deleting = null; act('deletePerson',p.id); }},'삭제 확인'), el('button',{onclick:reset},'취소'));
    return el('li',{}, name, el('button',{onclick:() => { reset(); editing = p.id; render(); }},'수정'),
      el('button',{className:'danger',onclick:() => { reset(); deleting = p.id; render(); }},'삭제'));
  })));
}

function render() {
  document.querySelectorAll('#kind button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
  document.querySelector('[data-tab=people]').textContent = KIND[kind]+' 관리';
  ({check:renderCheck, log:renderLog, people:renderPeople})[tab]();
}
function show(t) {
  tab = t; editing = deleting = null; $('roster').replaceChildren();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-selected',String(b.dataset.tab===t)));
  ['check','log','people'].forEach(id => $(id).hidden = id !== t);
  render();
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => show(b.dataset.tab));
document.querySelectorAll('#kind button').forEach(b => b.onclick = () => { kind = b.dataset.kind; $('find').value = ''; $('preview').replaceChildren(); show(tab); });
const move = n => { week = n; picked = n !== latest(); render(); };
$('prev').onclick = () => move(week-1);
$('next').onclick = () => move(week+1);
$('thisweek').onclick = () => move(latest());
$('date').onchange = e => move(+e.target.value);
$('find').oninput = $('period').onchange = render;
$('done').onclick = async () => {
  const key = kind+week, ids = [...draft()];
  const {ok} = await act('savePresent',SUNDAYS[week],kind,ids);
  if (ok) { delete drafts[key]; render(); }
};

$('newdept').replaceWith(deptSelect({id:'newdept','aria-label':'부서'}));
$('add').onsubmit = async e => {
  e.preventDefault();
  const name = $('newname').value.trim(), dept = kind === 'student' ? $('newdept').value : '';
  if (kind === 'student' && !dept) return status('부서를 선택해 주세요.',true);
  if (!name || busy) return;
  const {ok,result} = await act('addPeople',[{type:kind,dept,grade:kind === 'student' ? $('newgrade').value.trim() : '',name}]);
  if (!ok) return;
  if (!result) return status('같은 이름이 이미 등록되어 있습니다.',true);
  $('newname').value = $('newgrade').value = ''; $('newname').focus();
};

async function readSheet(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const out = new Map(), bad = []; let found = false;
  for (const [type,title] of Object.entries(KIND)) {
    const ws = wb.getWorksheet(title+'명단'); if (!ws) continue;
    let col = null;
    ws.eachRow((row,i) => {
      const cells = [];
      row.eachCell((cell,c) => { cells[c] = String(cell.text ?? '').trim(); });
      if (!col) {
        const at = n => cells.indexOf(n);
        if (at('이름') > 0 && (type === 'teacher' || at('부서') > 0)) { col = {name:at('이름'), dept:at('부서'), grade:at('학년')}; found = true; }
        return;
      }
      const p = {type, dept:type === 'student' ? cells[col.dept]||'' : '', grade:type === 'student' ? (cells[col.grade]||'').slice(0,12) : '', name:(cells[col.name]||'').slice(0,30)};
      if (!p.name && !p.dept) return;
      if (!p.name || (type === 'student' && !DEPTS.includes(p.dept))) bad.push(`${title}명단 ${i}행`);
      else out.set(JSON.stringify(p),p);
    });
  }
  if (!found) throw new Error('header');
  return {all:[...out.values()], bad};
}
const say = text => $('preview').replaceChildren(empty(text));
const exists = p => people.some(o => o.type === p.type && o.dept === p.dept && o.grade.replace(/학년|\s/g,'') === p.grade.replace(/학년|\s/g,'') && o.name === p.name);
$('file').onchange = async () => {
  const file = $('file').files[0]; if (!file) return;
  if (!window.ExcelJS) return say('엑셀 읽기 도구를 불러오지 못했습니다. 페이지를 다시 열어 주세요.');
  let data;
  try { data = await readSheet(file); }
  catch (e) { $('file').value = ''; return say(e.message === 'header' ? '제목 칸을 찾지 못했습니다. 등록 양식을 사용해 주세요.' : '파일을 읽지 못했습니다. .xlsx 형식인지 확인해 주세요.'); }
  $('file').value = '';
  const fresh = data.all.filter(p => !exists(p));
  const warn = data.bad.length ? `부서나 이름이 잘못되어 제외한 줄: ${data.bad.join(', ')}` : '';
  if (!fresh.length) return say(`새로 등록할 명단이 없습니다. ${warn}`);
  const ok = el('button',{className:'primary'},`${fresh.length}명 등록하기`);
  ok.onclick = async () => {
    ok.disabled = true;
    const r = await act('addPeople',fresh);
    say(r.ok ? `${r.result}명을 등록했습니다. ${warn}` : '등록하지 못했습니다. 파일을 다시 선택해 주세요.');
  };
  $('preview').replaceChildren(el('p',{},`새로 등록할 사람 ${fresh.length}명`), ...(warn ? [el('p',{className:'no'},warn)] : []),
    el('ul',{}, ...fresh.map(p => el('li',{}, el('span',{className:'name'},p.name), el('span',{className:'muted'},[p.dept,p.grade].filter(Boolean).join(' ') || KIND[p.type])))),
    el('div',{className:'row'}, ok, el('button',{onclick:() => $('preview').replaceChildren()},'취소')));
};

function download(filename, data) {
  const a = el('a',{href:URL.createObjectURL(new Blob([data])), download:filename});
  document.body.append(a); a.click(); a.remove();
}
$('template').onclick = () => download('중흥교회_교육부_명단등록_양식.xlsx', Uint8Array.from(atob(TEMPLATE), c => c.charCodeAt(0)));
$('csv').onclick = () => {
  const {weeks,rows} = logData(), asc = [...weeks].reverse();
  const q = v => { let t = String(v); if (/^[=+\-@]/.test(t) && t !== '-') t = "'"+t; return '"'+t.replace(/"/g,'""')+'"'; };
  const lines = [['이름','부서·학년','결석','출석','출석률',...asc.map(n => SUNDAYS[n])],
    ...rows.map(r => [r.p.name,group(r.p),r.no,r.yes,r.rate,...asc.map(n => r.p.marks[n]?'출석':'결석')])];
  download(`${KIND[kind]}출석부_${$('period').value||'2027'}.csv`, '﻿'+lines.map(r => r.map(q).join(',')).join('\r\n'));
};

async function refresh() {
  try { await call('getData'); if (!busy) { if (!$('status').textContent.startsWith('저장 전')) status('구글 시트에 연결됨'); render(); } }
  catch (e) { status('구글 시트를 열지 못했습니다. ' + (e?.message || ''), true); }
}
$('reload').onclick = async () => { status('인명부를 불러오는 중…'); await refresh(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && !busy && !editing && !$('app').hidden) refresh(); });
$('gate').onsubmit = async e => {
  e.preventDefault();
  const password = $('password').value.trim(); if (!password) return;
  Sheets.login(password);
  $('login').disabled = true; status('확인하는 중…');
  await refresh();
  if (loaded && Sheets.ready()) { $('password').value = ''; $('gate').hidden = true; $('app').hidden = false; render(); }
  $('login').disabled = false;
};
$('logout').onclick = () => { Sheets.logout(); location.reload(); };
document.addEventListener('needlogin', e => { $('gate').hidden = false; $('app').hidden = true; status(e.detail, true); });
show('check');
const problem = Sheets.start();
if (problem) { $('gate').hidden = false; $('app').hidden = true; $('login').disabled = !Sheets.configured(); status(problem === 'login' ? '' : problem, problem !== 'login'); }
else refresh();
/* 다른 선생님이 입력한 내용 가져오기 */
setInterval(() => { if (!document.hidden && !busy && !editing && !$('app').hidden && document.activeElement?.tagName !== 'SELECT') refresh(); }, 30000);
})();
