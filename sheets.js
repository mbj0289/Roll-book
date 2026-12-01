/* Apps Script 서버 연결. 비밀번호는 이 기기에만 저장합니다. */
const Sheets = (() => {
  const KEY = 'attendance-password';
  let password = '';
  try { password = localStorage.getItem(KEY) || ''; } catch {}
  const configured = () => /^https:\/\/script\.google\.com\/.+\/exec$/.test(CONFIG.API_URL);
  const keep = value => { try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch {} };
  function start() {
    if (!configured()) return 'config.js에 웹 앱 주소(.../exec)를 입력해 주세요.';
    return password ? '' : 'login';
  }
  async function run(fn, args) {
    if (!password) throw new Error('비밀번호를 입력해 주세요.');
    let reply;
    try {
      /* 헤더를 추가하지 않아야 Apps Script가 요청을 받습니다. */
      const res = await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify({ password, fn, args }) });
      reply = await res.json();
    } catch {
      throw new Error('서버에 연결하지 못했습니다. 인터넷 연결과 웹 앱 배포 설정을 확인해 주세요.');
    }
    if (reply.auth) {
      password = ''; keep('');
      document.dispatchEvent(new CustomEvent('needlogin', { detail: reply.error }));
    }
    if (!reply.ok) throw new Error(reply.error);
    keep(password);
    return reply.data;
  }
  return { configured, start, run, ready: () => !!password,
    login: value => { password = value; }, logout: () => { password = ''; keep(''); } };
})();
