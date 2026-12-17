/* 회원 로그인 창 (2026-12-17) — 구글 로그인이 기본, 이메일 인증코드가 보조.
   두 사이트가 같은 파일을 쓴다. 원본: 00_운영/회원로그인/src/auth.js, 사이트별 설정은 site.js의 Auth.init */
var Auth = (function () {
  var GSI = 'https://accounts.google.com/gsi/client';
  var cfg, box, view = 'start', st = {}, pending = null, gsi = null;

  var T = {
    ko: { mine: '내 정보', title: '로그인·회원가입', intro: '처음이면 본인 확인 뒤 가입으로 이어집니다.', or: '또는 이메일로', email: '이메일', sendCode: '인증코드 받기', sending: '보내는 중...',
      inapp: '지금 쓰시는 앱 안에서는 구글 로그인이 막힐 수 있습니다. 이메일 인증코드를 쓰시거나 크롬·사파리에서 열어 주세요.',
      codeSent: '{e}(으)로 6자리 코드를 보냈습니다. 10분 안에 입력해 주세요. 메일이 없으면 스팸함도 확인해 주세요.', code: '인증코드 6자리', verify: '확인', wait: '확인하는 중...', resend: '코드 다시 받기', other: '처음으로',
      signup: '회원가입', signupDesc: '{e} 확인이 끝났습니다. 아래 내용을 채우면 가입이 완료됩니다.', name: '이름', join: '가입하기', agree: '(필수) 개인정보 수집·이용에 동의합니다',
      hello: '{n}님, 로그인되었습니다.', joined: '가입일 {d}', go: '계속하기', logout: '로그아웃', del: '회원 탈퇴',
      delAsk: '탈퇴하면 회원 정보가 바로 삭제되고 되돌릴 수 없습니다. 탈퇴할까요?', delYes: '탈퇴하기', delNo: '취소', deleted: '탈퇴가 완료되어 회원 정보를 삭제했습니다.', close: '닫기',
      e: { email: '이메일 주소를 확인해 주세요.', wait: '방금 코드를 보냈습니다. 1분 뒤에 다시 시도해 주세요.', many: '코드를 여러 번 요청하셨습니다. 1시간 뒤에 다시 시도해 주세요.', quota: '지금은 메일을 보낼 수 없습니다. 구글 로그인을 이용하시거나 내일 다시 시도해 주세요.', mail: '메일을 보내지 못했습니다. 주소를 확인하고 다시 시도해 주세요.',
        code: '코드가 맞지 않습니다. 다시 확인해 주세요.', expired: '코드를 더 이상 쓸 수 없습니다. 코드를 다시 받아 주세요.', google: '구글 로그인을 확인하지 못했습니다. 다시 시도하거나 이메일 인증코드를 이용해 주세요.', ticket: '확인 시간이 지났습니다. 처음부터 다시 해 주세요.', name: '이름을 입력해 주세요.', agree: '개인정보 수집·이용에 동의해 주세요.', session: '로그인이 끝났습니다. 다시 로그인해 주세요.', net: '연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.' } },
    en: { mine: 'My account', title: 'Log in or sign up', intro: 'New here? We confirm your email first, then you finish signing up.', or: 'or use your email', email: 'Email', sendCode: 'Email me a code', sending: 'Sending...',
      inapp: 'Google sign-in may be blocked inside this app. Use an email code, or open this page in Chrome or Safari.',
      codeSent: 'We sent a 6-digit code to {e}. Enter it within 10 minutes. Check your spam folder if you do not see it.', code: '6-digit code', verify: 'Confirm', wait: 'Checking...', resend: 'Send a new code', other: 'Start over',
      signup: 'Sign up', signupDesc: '{e} is confirmed. Fill in the details below to finish.', name: 'Name', join: 'Join the free beta', agree: '(Required) I agree to the collection and use of my personal information',
      hello: 'You are logged in, {n}.', joined: 'Member since {d}', go: 'Continue', logout: 'Log out', del: 'Delete account',
      delAsk: 'Your member details will be deleted right away and cannot be restored. Delete your account?', delYes: 'Delete account', delNo: 'Cancel', deleted: 'Your account and member details have been deleted.', close: 'Close',
      e: { email: 'Please check the email address.', wait: 'We just sent a code. Please try again in a minute.', many: 'Too many code requests. Please try again in an hour.', quota: 'We cannot send email right now. Use Google sign-in or try again tomorrow.', mail: 'The email could not be sent. Check the address and try again.',
        code: 'That code does not match. Please check it.', expired: 'This code can no longer be used. Request a new one.', google: 'Google sign-in could not be confirmed. Try again or use an email code.', ticket: 'The confirmation has expired. Please start over.', name: 'Please enter your name.', agree: 'Please agree to the collection and use of personal information.', session: 'Your session has ended. Please log in again.', net: 'Could not connect. Please try again shortly.' } },
    ja: { mine: 'アカウント', title: 'ログイン・会員登録', intro: '初めての方は、ご本人確認のあと会員登録に進みます。', or: 'またはメールで', email: 'メールアドレス', sendCode: '認証コードを受け取る', sending: '送信中...',
      inapp: 'このアプリ内ではGoogleログインが使えない場合があります。メールの認証コードを使うか、ChromeまたはSafariで開いてください。',
      codeSent: '{e} に6桁のコードを送信しました。10分以内に入力してください。届かない場合は迷惑メールもご確認ください。', code: '認証コード（6桁）', verify: '確認', wait: '確認中...', resend: 'コードを再送する', other: '最初に戻る',
      signup: '会員登録', signupDesc: '{e} の確認が完了しました。以下を入力すると登録が完了します。', name: 'お名前', join: '無料ベータに参加', agree: '（必須）個人情報の収集・利用に同意します',
      hello: '{n}様、ログインしました。', joined: '登録日 {d}', go: '続ける', logout: 'ログアウト', del: '退会する',
      delAsk: '退会すると会員情報はすぐに削除され、元に戻せません。退会しますか？', delYes: '退会する', delNo: 'キャンセル', deleted: '退会が完了し、会員情報を削除しました。', close: '閉じる',
      e: { email: 'メールアドレスをご確認ください。', wait: 'コードを送信したばかりです。1分後にもう一度お試しください。', many: 'コードの請求回数が上限に達しました。1時間後にお試しください。', quota: '現在メールを送信できません。Googleログインを使うか、明日もう一度お試しください。', mail: 'メールを送信できませんでした。アドレスをご確認ください。',
        code: 'コードが一致しません。もう一度ご確認ください。', expired: 'このコードは使えなくなりました。再送してください。', google: 'Googleログインを確認できませんでした。もう一度試すか、メールの認証コードをご利用ください。', ticket: '確認の有効時間が過ぎました。最初からやり直してください。', name: 'お名前を入力してください。', agree: '個人情報の収集・利用に同意してください。', session: 'ログインの有効期限が切れました。もう一度ログインしてください。', net: '接続できませんでした。しばらくしてからお試しください。' } }
  };
  function t() { return T[cfg.lang()] || T.en; }
  function L(v) { return typeof v === 'string' ? v : (v[cfg.lang()] || v.en); }

  /* 저장: 로그인 토큰과 화면에 보일 회원 정보만 둔다 */
  function load() { try { var s = JSON.parse(localStorage.getItem(cfg.key)); return s && s.token && s.user ? s : null; } catch (e) { return null; } }
  function save(s) { try { s ? localStorage.setItem(cfg.key, JSON.stringify(s)) : localStorage.removeItem(cfg.key); } catch (e) {} cfg.onChange(s ? s.user : null); }
  function user() { var s = load(); return s ? s.user : null; }

  /* 서버 응답을 읽어 성공·실패를 가린다. text/plain이라야 Apps Script가 응답을 돌려준다 */
  function post(data) {
    return fetch(cfg.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r.result !== 'ok') { var e = new Error('api'); e.code = r.code; throw e; } return r; });
  }

  function el(tag, attrs) {
    var n = document.createElement(tag), i;
    for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'on') n.addEventListener(attrs[k][0], attrs[k][1]); else if (attrs[k] !== false) n.setAttribute(k, attrs[k]); }
    for (i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  function field(id, label, attrs) {
    var a = { id: id, 'class': 'au-input' }; for (var k in attrs) a[k] = attrs[k];
    return el('label', { 'class': 'au-field' }, el('span', { text: label }), el('input', a));
  }
  function val(id) { var n = document.getElementById(id); return n ? n.value.trim() : ''; }
  function link(text, fn) { return el('button', { type: 'button', 'class': 'au-link', text: text, on: ['click', fn] }); }
  function say(msg, ok) { var n = document.getElementById('auMsg'); if (n) { n.textContent = msg || ''; n.className = 'au-msg' + (ok ? ' ok' : ''); } }
  function fail(e) {
    var m = t().e, c = e && e.code;
    if (c === 'ticket' || c === 'session') { if (c === 'session') save(null); go('start'); }
    say(m[c] || m.net);
  }
  function busy(btn, text, p) {
    var old = btn.textContent; btn.disabled = true; btn.textContent = text; say('');
    return p.catch(fail).then(function () { btn.disabled = false; btn.textContent = old; });
  }
  function form(onsubmit) {
    var f = el('form', { 'class': 'au-form' });
    f.addEventListener('submit', function (e) { e.preventDefault(); onsubmit(f.querySelector('.au-btn')); });
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) f.appendChild(arguments[i]);
    return f;
  }
  function inApp() { return /KAKAOTALK|NAVER\(|FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(navigator.userAgent); }

  function entered(r) {
    if (r.status === 'signup') { st.ticket = r.ticket; st.pre = r.user; go('signup'); return; }
    save({ token: r.token, user: r.user, checked: Date.now() });
    cfg.track(r.isNew ? 'sign_up' : 'login', { method: st.method });
    if (r.isNew && cfg.onSignup) cfg.onSignup(r.user);
    st = {}; go('account');
    if (pending) { var fn = pending; pending = null; close(); fn(); }
  }
  function onGoogle(res) {
    st.method = 'google'; say(t().wait, true);
    post({ type: 'auth_google', credential: res.credential }).then(function (r) { say(''); entered(r); }).catch(fail);
  }
  function googleButton(holder) {
    if (!gsi) gsi = new Promise(function (ok, no) {
      var s = el('script', { src: GSI, async: '' }); s.onload = ok; s.onerror = function () { gsi = null; no(); }; document.head.appendChild(s);
    }).then(function () { google.accounts.id.initialize({ client_id: cfg.clientId, callback: onGoogle }); });
    gsi.then(function () {
      if (!holder.isConnected) return;
      google.accounts.id.renderButton(holder, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', locale: cfg.lang(), width: Math.min(360, holder.clientWidth || 320) });
    }).catch(function () { holder.remove(); });
  }
  function sendCode(btn) {
    var e = val('auEmail') || st.email;
    return busy(btn, t().sending, post({ type: 'auth_code', email: e, lang: cfg.lang() }).then(function () { st.email = e; st.method = 'email'; go('code'); }));
  }

  var V = {
    start: function () {
      var x = t(), g = cfg.clientId && el('div', { 'class': 'au-google' }), warn = cfg.clientId && inApp();
      var parts = [el('p', { 'class': 'au-desc', text: L(cfg.desc) }), el('p', { 'class': 'au-desc', text: x.intro })];
      if (warn) parts.push(el('p', { 'class': 'au-note', text: x.inapp }));
      if (g) parts.push(g, el('div', { 'class': 'au-or', text: x.or }));
      parts.push(form(sendCode, field('auEmail', x.email, { type: 'email', required: '', autocomplete: 'email', value: st.email || '' }), el('button', { 'class': 'au-btn' + (g ? ' sub' : ''), text: x.sendCode })));
      if (g) setTimeout(function () { googleButton(g); });
      return parts;
    },
    code: function () {
      var x = t();
      return [el('p', { 'class': 'au-desc', text: x.codeSent.replace('{e}', st.email) }),
        form(function (b) { busy(b, x.wait, post({ type: 'auth_verify', email: st.email, code: val('auCode') }).then(entered)); },
          field('auCode', x.code, { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6, pattern: '[0-9]{6}', required: '' }), el('button', { 'class': 'au-btn', text: x.verify })),
        el('div', { 'class': 'au-links' }, link(x.resend, function () { sendCode(this); }), link(x.other, function () { go('start'); }))];
    },
    signup: function () {
      var x = t(), p = st.pre || {}, f = [];
      cfg.fields.forEach(function (d) {
        if (!d.options) { f.push(field('au_' + d.id, L(d.label), { type: d.type || 'text', autocomplete: d.auto || 'off', value: p[d.id] || '' })); return; }
        var s = el('select', { id: 'au_' + d.id, 'class': 'au-input' });
        d.options.forEach(function (o) { var n = el('option', { value: o[0], text: L(o[1]) }); if (p[d.id] === o[0]) n.selected = true; s.appendChild(n); });
        f.push(el('label', { 'class': 'au-field' }, el('span', { text: L(d.label) }), s));
      });
      var consent = el('p', { 'class': 'au-consent' }); consent.innerHTML = L(cfg.consent);   // 우리가 쓴 고정 문구
      var args = [function (b) {
        var d = { type: 'auth_signup', ticket: st.ticket, name: val('auName'), agree: document.getElementById('auAgree').checked };
        cfg.fields.forEach(function (q) { d[q.id] = val('au_' + q.id); });
        busy(b, x.wait, post(d).then(entered));
      }, field('auName', x.name, { required: '', autocomplete: 'name', maxlength: 100, value: p.name || '' })].concat(f, [
        el('label', { 'class': 'au-check' }, el('input', { type: 'checkbox', id: 'auAgree', required: '' }), el('span', { text: x.agree })), consent, el('button', { 'class': 'au-btn', text: x.join })]);
      return [el('p', { 'class': 'au-desc', text: x.signupDesc.replace('{e}', p.email || '') }), form.apply(null, args)];
    },
    account: function () {
      var x = t(), u = user(); if (!u) return V.start();
      var d = new Date(u.joined);
      return [el('p', { 'class': 'au-hello', text: x.hello.replace('{n}', u.name) }), el('p', { 'class': 'au-desc', text: u.email + (isNaN(d) ? '' : ' · ' + x.joined.replace('{d}', d.toLocaleDateString(cfg.lang()))) }),
        cfg.memberNote && el('p', { 'class': 'au-note', text: L(cfg.memberNote) }),
        el('button', { type: 'button', 'class': 'au-btn', text: x.go, on: ['click', close] }),
        el('div', { 'class': 'au-links' }, link(x.logout, logout), link(x.del, function () { go('del'); }))];
    },
    del: function () {
      var x = t();
      return [el('p', { 'class': 'au-desc', text: x.delAsk }), el('button', { type: 'button', 'class': 'au-btn danger', text: x.delYes, on: ['click', function () {
        busy(this, x.wait, post({ type: 'auth_delete', token: load().token }).then(function () { save(null); noAuto(); go('gone'); }));
      }] }), el('div', { 'class': 'au-links' }, link(x.delNo, function () { go('account'); }))];
    },
    gone: function () { var x = t(); return [el('p', { 'class': 'au-desc', text: x.deleted }), el('button', { type: 'button', 'class': 'au-btn', text: x.close, on: ['click', close] })]; }
  };
  function noAuto() { try { google.accounts.id.disableAutoSelect(); } catch (e) {} }

  function go(v) {
    view = v; var x = t(), body = box.querySelector('.au-body'); body.textContent = '';
    box.querySelector('.au-title').textContent = v === 'signup' ? x.signup : /^(account|del|gone)$/.test(v) ? x.mine : x.title;
    box.querySelector('.au-close').setAttribute('aria-label', x.close);
    V[v]().forEach(function (n) { if (n) body.appendChild(n); });
    body.appendChild(el('div', { id: 'auMsg', 'class': 'au-msg', role: 'status' }));
    var first = (v === 'code' || v === 'signup') && body.querySelector('input'); if (first) first.focus();
  }
  function open(then) {
    pending = typeof then === 'function' ? then : null;
    var ticketOk = view === 'signup' && st.ticket, codeOk = view === 'code' && st.email;   // 메일 보러 다녀와도 이어서
    go(user() ? 'account' : ticketOk ? 'signup' : codeOk ? 'code' : 'start');
    box.classList.add('open'); document.body.style.overflow = 'hidden';
  }
  function close() { if (!box.classList.contains('open')) return; box.classList.remove('open'); document.body.style.overflow = ''; }
  function logout() { var s = load(); if (s) post({ type: 'auth_logout', token: s.token }).catch(function () {}); save(null); noAuto(); go('start'); }

  function init(c) {
    cfg = c;
    box = el('div', { 'class': 'au-overlay', role: 'dialog', 'aria-modal': 'true' }, el('div', { 'class': 'au-box' },
      el('button', { type: 'button', 'class': 'au-close', text: '×', on: ['click', close] }), el('h2', { 'class': 'au-title' }), el('div', { 'class': 'au-body' })));
    document.body.appendChild(box);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('storage', function (e) { if (e.key === cfg.key) cfg.onChange(user()); });
    var s = load(); cfg.onChange(s ? s.user : null);
    if (s && !(Date.now() - s.checked < 6 * 36e5)) {       // 6시간마다 서버에 로그인 상태를 확인
      post({ type: 'auth_me', token: s.token }).then(function (r) { if (load()) save({ token: s.token, user: r.user, checked: Date.now() }); })
        .catch(function (e) { if (e.code === 'session') save(null); });
    }
  }
  return { init: init, open: open, close: close, user: user, post: post,
    token: function () { var s = load(); return s ? s.token : ''; },
    relang: function () { if (box && box.classList.contains('open')) go(view); } };
})();
