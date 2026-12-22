/* Сайт вне Claude: вход, база и файлы на Supabase.
   Даёт странице тот же интерфейс window.claude.use(...), на котором написан app.js,
   поэтому app.js почти не отличается от версии в Claude. Ключ ниже публичный: доступ решают правила в базе. */
(() => {
  const URL_ = 'https://rwcmhqbpqhmyyccsseqb.supabase.co', KEY = 'sb_publishable_ZloJFZFoveikLcGvh6We1A_P8UMl9td', DOM = '@fizika.invalid';
  const sb = window.supabase.createClient(URL_, KEY);
  const el = (t, a, ...c) => { const e = document.createElement(t); for (const k in a || {}) { if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]); } e.append(...c.filter(x => x != null)); return e; };
  const must = r => { if (r.error) throw r.error; return r.data; };
  const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, '0')).join('');

  async function account(body) {
    const s = (await sb.auth.getSession()).data.session, h = { apikey: KEY, 'Content-Type': 'application/json' };
    if (s && body.action !== 'signup') h.Authorization = 'Bearer ' + s.access_token;
    const r = await fetch(URL_ + '/functions/v1/account', { method: 'POST', headers: h, body: JSON.stringify(body) }), j = await r.json();
    if (j.error) throw Object.assign(new Error(j.error), { code: j.error });
    return j;
  }

  /* ---------- то, что app.js ждёт от window.claude ---------- */
  const snap = r => ({ id: r.path.split('/').pop(), exists: true, data: () => r.data, metadata: { fromCache: false } });
  const db = {
    doc: path => ({
      id: path.split('/').pop(), path,
      set: async data => { must(await sb.from('docs').upsert({ path, data }, { onConflict: 'path' })); },
      get: async () => { const r = must(await sb.from('docs').select('path,data').eq('path', path).maybeSingle()); return r ? snap(r) : { id: path.split('/').pop(), exists: false, data: () => undefined, metadata: { fromCache: false } }; },
      delete: async () => { must(await sb.from('docs').delete().eq('path', path)); }
    }),
    collection: coll => ({
      get: async () => { const docs = []; for (let i = 0; ; i += 1000) { const p = must(await sb.from('docs').select('path,data').eq('coll', coll).order('path').range(i, i + 999)); docs.push(...p.map(snap)); if (p.length < 1000) break; } return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }; }
    })
  };
  const assets = {
    upload: async (blob, o) => { const id = hex(16); must(await sb.storage.from('files').upload(id, blob, { contentType: (o && o.type) || blob.type || 'application/octet-stream', cacheControl: '31536000' })); return { id }; },
    delete: async id => { must(await sb.storage.from('files').remove([id])); }
  };
  const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' })), a = el('a', { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); } };
  const user = { id: async () => window.SITE.uid, canEdit: async () => window.SITE.role === 'coach' };
  const caps = { db, assets, downloads, user };
  window.claude = { use: async n => caps[n] || null };

  /* ---------- вход и регистрация ---------- */
  const ERR = { name: 'Напишите имя и фамилию.', login: 'Логин: от 3 до 24 знаков, только латинские буквы, цифры, точка, дефис и подчёркивание.', password: 'Пароль: от 8 до 72 знаков.', code: 'Код не подходит. Проверьте его у тренера.', taken: 'Такой логин уже занят. Придумайте другой или войдите, если это вы.', server: 'Сервер не ответил. Попробуйте ещё раз через минуту.', creds: 'Логин или пароль не подходит. Если забыли пароль, попросите тренера выдать новый.', rate: 'Слишком много попыток. Подождите несколько минут.', net: 'Нет связи с сервером. Проверьте интернет.' };
  const why = e => { const c = (e && e.code) || ''; if (ERR[c]) return ERR[c]; if (c === 'invalid_credentials' || (e && /invalid login/i.test(e.message || ''))) return ERR.creds; if (e && e.status === 429) return ERR.rate; if (e && e.status >= 500) return ERR.server; return ERR.net; };
  const gate = () => { let g = document.getElementById('gate'); if (!g) { g = el('div', { id: 'gate', class: 'gate' }); document.body.append(g); } return g; };
  function form(mode) {
    const up = mode === 'up', g = gate(), er = el('div', { class: 'gerr', role: 'alert' });
    const fld = (id, label, a, hint) => el('label', { class: 'field', for: id }, label, el('input', Object.assign({ id, name: id, type: 'text', required: true, class: 'uin' }, a)), hint ? el('span', {}, hint) : null);
    const go = el('button', { class: 'btn pri lg', type: 'submit' }, up ? 'Зарегистрироваться' : 'Войти');
    const f = el('form', { class: 'gcard', novalidate: true },
      el('h1', {}, 'Физика'),
      el('p', { class: 'mut' }, up ? 'Один раз создайте вход. Результаты будут сохраняться сами, и тренер увидит, сколько вы решили.' : 'Войдите, чтобы решать задачи и сохранять результаты.'),
      up ? fld('gname', 'Имя и фамилия', { autocomplete: 'name', maxlength: 60 }) : null,
      fld('username', 'Логин', { autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', maxlength: 24 }, up ? 'Латинские буквы и цифры, например aidana10' : null),
      fld('password', 'Пароль', { type: 'password', autocomplete: up ? 'new-password' : 'current-password', maxlength: 72 }, up ? 'Не меньше 8 знаков. Не используйте пароль от почты.' : null),
      up ? fld('gcode', 'Код группы', { autocomplete: 'off', autocapitalize: 'characters', maxlength: 24 }, 'Его присылает тренер') : null,
      er, go,
      el('button', { class: 'lnk', type: 'button', onclick: () => form(up ? 'in' : 'up') }, up ? 'У меня уже есть вход' : 'Я здесь впервые: зарегистрироваться'));
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (go.disabled) return; er.textContent = '';
      const v = id => (f.elements[id] ? f.elements[id].value : ''), login = v('username').trim().toLowerCase(), password = v('password');
      const fail = c => { er.textContent = ERR[c]; };
      if (up && !v('gname').trim()) return fail('name');
      if (!/^[a-z0-9_.-]{3,24}$/.test(login)) return fail('login');
      if (up && (password.length < 8)) return fail('password');
      if (!password) return fail('creds');
      if (up && !v('gcode').trim()) return fail('code');
      go.disabled = true; go.textContent = up ? 'Регистрирую…' : 'Вхожу…';
      try {
        if (up) await account({ action: 'signup', name: v('gname'), login, password, code: v('gcode') });
        must(await sb.auth.signInWithPassword({ email: login + DOM, password }));
        await start();
      } catch (x) { er.textContent = why(x); go.disabled = false; go.textContent = up ? 'Зарегистрироваться' : 'Войти'; }
    });
    g.replaceChildren(f);
  }
  function stuck(text, retry) { gate().replaceChildren(el('div', { class: 'gcard' }, el('h1', {}, 'Физика'), el('p', { class: 'mut' }, text), el('button', { class: 'btn pri lg', type: 'button', onclick: retry }, 'Повторить'), el('button', { class: 'lnk', type: 'button', onclick: async () => { await sb.auth.signOut({ scope: 'local' }); form('in'); } }, 'Войти под другим логином'))); }

  /* данные на устройстве принадлежат одному ученику: при входе другого стираются */
  function own(uid) { try { if (localStorage.getItem('fz-owner') === uid) return; for (const k of Object.keys(localStorage)) if (!k.startsWith('sb-')) localStorage.removeItem(k); localStorage.setItem('fz-owner', uid); } catch (e) {} }
  let started = false;
  async function start() {
    const s = (await sb.auth.getSession()).data.session; if (!s) return form('in');
    let p; try { p = must(await sb.from('profiles').select('id,name,login,role').eq('id', s.user.id).maybeSingle()); }
    catch (e) { return stuck('Нет связи с сервером. Проверьте интернет.', start); }
    if (!p) { await sb.auth.signOut({ scope: 'local' }); form('in'); return; }
    own(p.id);
    window.SITE = { uid: p.id, name: p.name, login: p.login, role: p.role, home: location.origin + location.pathname, blob: URL_ + '/storage/v1/object/public/files/', account,
      roster: async () => must(await sb.rpc('roster')), rename: async (id, name) => { must(await sb.from('profiles').update({ name }).eq('id', id)); },
      signOut: async () => { await sb.auth.signOut({ scope: 'local' }); try { for (const k of Object.keys(localStorage)) localStorage.removeItem(k); } catch (e) {} location.reload(); } };
    if (started) return; started = true;
    if (p.role === 'coach') await seed();
    const g = document.getElementById('gate'); if (g) g.remove(); document.getElementById('app').hidden = false;
    document.body.append(el('script', { src: 'app.js?v=' + (document.documentElement.dataset.v || '1') }));
  }
  /* решения тренера, добавленные ещё на странице в Claude: переносятся в базу один раз */
  async function seed() {
    try { if ((await db.doc('sys/seeded').get()).exists) return; const L = await (await fetch('d/usol-seed.json')).json(); for (const d of L) if (!(await db.doc('usol/' + d.id).get()).exists) await db.doc('usol/' + d.id).set(d); await db.doc('sys/seeded').set({ at: Date.now() }); } catch (e) { /* повторится при следующем входе */ }
  }
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && started) location.reload(); });
  document.getElementById('app').hidden = true;
  start();
})();
