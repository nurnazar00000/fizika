"""app.js и index.html из версии в Claude -> версия для своего сайта. Запуск: python3 build_site.py <src> <out>"""
import sys,json,hashlib,pathlib
src,out=map(pathlib.Path,sys.argv[1:3])
s=(src/'app.js').read_text('utf8')
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# файлы
r("const ufigs=f=>","const BU=u=>String(u).replace(/^\\/_blob\\//,SITE.blob);\nconst ufigs=f=>")
r("fetch('/_blob/'+id);if(r.status===404||r.status===410)","fetch(BU('/_blob/'+id));if(r.status===404||r.status===410||r.status===400)")
r("'<figure class=\"fig\"><img src=\"'+escH(u)+'\"","'<figure class=\"fig\"><img src=\"'+escH(BU(u))+'\"")
r("const abs=u=>{try{return new URL(String(u).split('#')[0]","const abs=u=>{try{return new URL(BU(u).split('#')[0]")
# сохранение: при ошибке запись остаётся в очереди
r("SYNC='ok';}catch(e){SYNC='err';}\n  dbBusy=false;if(dbQ.size)setTimeout(dbFlush,250);}","SYNC='ok';}catch(e){SYNC='err';dbQ.add(k);dbBusy=false;setTimeout(dbFlush,12000);return;}\n  dbBusy=false;if(dbQ.size)setTimeout(dbFlush,60);}\nwindow.addEventListener('online',()=>{if(dbh)dbFlush();else initCaps();});\nasync function siteOut(){for(let i=0;i<40&&dbh&&(dbQ.size||dbBusy);i++){if(SYNC!=='err')dbFlush();await new Promise(r=>setTimeout(r,200));}if(!dbh||dbQ.size||dbBusy){toast('Не все отметки сохранены в базе. Проверьте интернет и попробуйте выйти ещё раз.');return;}SITE.signOut();}")
r("}catch(e){/* остаёмся на локальном хранении */}}","}catch(e){if(!dbh)setTimeout(initCaps,15000);}}")
# знакомство: после загрузки прогресса, имя из регистрации
r("route();onboard();initCaps();","route();Promise.race([initCaps(),new Promise(r=>setTimeout(r,11000))]).finally(()=>{if(SITE.role!=='coach')onboard();});")
r("if(VIEW||S.set.onb||S.name||Object.keys(S.p).length)return;","if(VIEW||S.set.onb||Object.keys(S.p).length)return;")
r("h('label',{class:'field',for:'onm'},'Как тебя зовут',nm),","")
r("S.name=nm.value.trim();S.upd=Date.now();SC={};save();push('m_meta');m.remove();","S.name=SITE.name;S.upd=Date.now();SC={};save();push('m_meta');m.remove();")
r("let S=load(),","let S=load();S.name=SITE.name;let ")
r("S.name=d.name||S.name;Object.assign(S.set","S.name=SITE.name;Object.assign(S.set")
r("S.log=d.log;if(d.name)S.name=d.name;","S.log=d.log;")
# профиль
a=s.index("  root.append(h('div',{class:'sec'},'Ученик'),"); b=s.index("  root.append(h('div',{class:'sec'},'Занятия'),")
s=s[:a]+"  root.append(h('div',{class:'sec'},SITE.role==='coach'?'Тренер':'Ученик'),h('div',{class:'gl'},h('div',{class:'gr wr'},h('span',{class:'gt'},h('b',null,SITE.name),h('small',null,'Логин: '+SITE.login)),h('button',{class:'btn',type:'button',onclick:siteOut},'Выйти'))));\n"+s[b:]
r("SYNC==='ok'?'Вы вошли в Claude: прогресс сохраняется в вашем аккаунте и на этом устройстве.':'Прогресс хранится в этом браузере на этом устройстве. Чтобы не потерять его и показать тренеру, сохраняйте код прогресса.'","SYNC==='ok'?'Прогресс сохраняется сам. Тренер видит, сколько вы решили.':'Сейчас нет связи с базой. Отметки сохранены на этом устройстве и отправятся, когда связь появится.'")
r("'В коде все ваши отметки, время, ответы и заметки. Отправьте его тренеру или вставьте на другом устройстве.'","'Запасная копия: все ваши отметки, время, ответы и заметки.'")
r("'Тренер может посмотреть прогресс ученика, не трогая свой. Ученик может перенести свой прогресс на другое устройство.'","'Решали раньше на странице в Claude? Скопируйте там код прогресса в профиле, вставьте сюда и нажмите «Заменить мой прогресс».'")
r("h('button',{class:'btn pri',onclick:async()=>{const d=await rd();if(!d)return;VIEW=d;SC={};go('stats');}},'Посмотреть как тренер'),","SITE.role==='coach'?h('button',{class:'btn',onclick:async()=>{const d=await rd();if(!d)return;VIEW=d;SC={};go('stats');}},'Посмотреть как тренер'):null,")
# отчёты вручную больше не нужны
r("  if(!VIEW&&!UCANV)root.append(repCard());\n","")
r("  if(!VIEW&&!UCANV&&Object.values(S.p).some(solved))root.append(","  if(false)root.append(")
r("const WURL='https://claude.ai/artifact/GpFx98jwxhK5eEvbxke59N#works'","const WURL=SITE.home+'#works'")
# список учеников из базы
a=s.index("const sLoad=()=>"); b=s.index("async function sPut(")
s=s[:a]+"""let SCODE='';const sLoad=()=>STUP||(STUP=(async()=>{const L=await tmo(SITE.roster(),20000),o={};for(const r of L){const d=await unpackCode(JSON.stringify({v:1,name:r.name,p:r.p||{},log:r.log||{}}));
  STD[r.id]=d;o[r.id]={id:r.id,name:r.name,login:r.login,created:Date.parse(r.created),exp:r.seen?Date.parse(r.seen):0};}
  if(!SCODE)try{SCODE=(await SITE.account({action:'code'})).code;}catch(e){}return STU=o;})().catch(e=>{STUP=null;throw e;}));
async function sFresh(){STUP=null;await sLoad();}
setInterval(()=>{if(cur()==='students'&&SV.v==='home'&&!document.hidden&&STU&&!VIEW){const y=$('#scroll').scrollTop;sFresh().then(()=>{if(cur()==='students'&&SV.v==='home'){route();$('#scroll').scrollTop=y;}},()=>{});}},45000);
const sInvite=()=>'Наш тренажёр по физике: '+SITE.home+'\\n1. Откройте ссылку и нажмите «Я здесь впервые».\\n2. Напишите имя и фамилию, придумайте логин и пароль.\\n3. Код группы: '+SCODE+'\\nРезультаты сохраняются сами, присылать ничего не нужно.';
"""+s[b:]
a=s.index("const sAsk=()=>"); b=s.index("function sHome(root)")
s=s[:a]+"""const sAsk=()=>h('button',{class:'btn',type:'button',onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{await sFresh();route();}catch(x){b.disabled=false;toast('Не обновилось. Проверьте интернет.');}}},ic('review'),'Обновить');
function sInbox(){const c=h('b',{class:'num',style:'font-size:22px;letter-spacing:.06em'},SCODE||'не загрузился');return h('div',{class:'card col'},h('p',{class:'mut'},'Отправьте приглашение в чат группы. Ученик регистрируется с этим кодом и сразу появляется в списке.'),h('div',null,h('div',{class:'sm mut'},'Код группы'),c),h('div',{class:'row'},h('button',{class:'btn pri',type:'button',disabled:!SCODE,onclick:async()=>toast(await copyText(sInvite())?'Приглашение скопировано':'Не получилось скопировать.')},'Скопировать приглашение'),
  wArm('btn','Сменить код','Старый код перестанет работать. Сменить?',async()=>{try{SCODE=(await SITE.account({action:'newcode'})).code;c.textContent=SCODE;toast('Код изменён. Кто уже зарегистрирован, входит как раньше.');}catch(e){toast('Не получилось. Проверьте интернет.');}})));}
"""+s[b:]
a=s.index("function sInbox(){const ta="); b=s.index("let SCODE=") if s.index("let SCODE=")>a else s.index("let SCODE='';const sAsk") if "let SCODE='';const sAsk" in s else s.index("const sAsk=()=>")
s=s[:a]+s[b:]
r("has:!per||sday(r.exp)>=from","has:true")
r("per?'всего '+all.n:'','отчёт '+dayStr(sday(r.exp))]","per?'всего '+all.n:'',all.last?'решал '+dayStr(all.last):'ещё не решал']")
r("'. Отметки ставят сами ученики.')","'. Отметки ставят сами ученики. Список обновляется сам.')",0) if False else None
r("' Отметки ставят сами ученики.'","' Отметки ставят сами ученики. Список обновляется сам.'")
a=s.index("  else root.append(h('div',{class:'card how'},h('div',null,h('b',null,'1. Попросите отчёт')"); b=s.index("  root.append(h('div',{class:'sec'},'Новые отчёты')")
s=s[:a]+"  else root.append(h('div',{class:'card empty'},'Пока никто не зарегистрировался. Отправьте ученикам приглашение.'));\n"+s[b:]
r("h('div',{class:'sec'},'Новые отчёты')","h('div',{class:'sec'},'Пригласить учеников')")
r("lt(sName(r),'Отчёт от '+wtime(r.exp))","lt(sName(r),r.exp?'Последнее сохранение '+wtime(r.exp):'Ещё не решал')")
r("k&&sday(r.exp)<dfrom(k)?'–':","")
a=s.index("h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:async()=>{try{await sPut("); b=s.index("function vStudents(root)")
s=s[:a]+"""h('div',{class:'row'},h('button',{class:'btn',type:'button',onclick:async()=>{const v=nm.value.trim();if(!v)return;try{await SITE.rename(r.id,v);r.name=v;toast('Имя сохранено');route();}catch(e){toast('Не сохранилось. Проверьте интернет.');}}},'Сохранить имя'))),
    h('div',{class:'card col'},h('p',null,'Логин: ',h('b',null,r.login)),h('p',{class:'sm mut'},'Зарегистрирован '+wtime(r.created)+'. Если ученик забыл пароль, выдайте новый и отправьте лично.'),pw,h('div',{class:'row'},
    wArm('btn','Новый пароль','Старый перестанет работать. Выдать?',async()=>{try{const x=(await SITE.account({action:'reset',id:r.id})).password;pw.replaceChildren(h('p',null,'Новый пароль: ',h('b',{class:'num'},x)),h('p',{class:'sm mut'},'Он показан один раз.'));if(await copyText('Логин: '+r.login+'\\nПароль: '+x))toast('Логин и пароль скопированы');}catch(e){toast('Не получилось. Проверьте интернет.');}}),
    wArm('btn red','Удалить ученика','Нажмите ещё раз: вход и отметки удалятся',async()=>{try{await SITE.account({action:'remove',id:r.id});delete STU[r.id];delete STD[r.id];sGo({v:'home'});}catch(e){toast('Не удалилось. Проверьте интернет.');}}))));}
"""+s[b:]
r("value:sName(r)});\n","value:sName(r)}),pw=h('div',{role:'status'});\n")
for x,y in [("Проверьте интернет и вход в Claude","Проверьте интернет"),("'Войдите в Claude под своим аккаунтом: работы хранятся в нём.'","'Нет связи с базой. Обновите страницу.'"),("'Войдите в Claude под своим аккаунтом: список учеников хранится в нём.'","'Нет связи с базой. Обновите страницу.'")]:
    assert x in s; s=s.replace(x,y)
(out/'app.js').write_text(s,'utf8')
R=(src/'render.js').read_text('utf8'); t="function figHTML(src, n) {"; assert R.count(t)==1
(out/'sol').mkdir(exist_ok=True); (out/'sol/render.js').write_text(R.replace(t,t+"\n    src = String(src).replace(/^\\/_blob\\//, (window.SITE || {}).blob || '/_blob/');"),'utf8')
H=(src/'index.html').read_text('utf8')
def hr(a,b):
    global H
    assert H.count(a)==1,a; H=H.replace(a,b)
v=hashlib.sha256((s+(out/'backend.js').read_text('utf8')).encode()).hexdigest()[:8]
hr('<html lang="ru">','<html lang="ru" data-v="%s">'%v)
hr('<title>Тренажёр по механике</title>','<title>Физика: тренажёр</title>')
i=H.index('<meta name="claude:search"');H=H[:i]+'<meta name="robots" content="noindex">'+H[H.index('>',i)+1:]
hr('<script src="app.js"></script>','<script src="vendor/supabase.js"></script>\n<script src="backend.js?v=%s"></script>'%v)
hr('</style>\n</head>','.gate{position:fixed;inset:0;overflow:auto;display:grid;place-items:center;padding:24px 16px;background:var(--bg)}.gcard{background:var(--card);border-radius:24px;box-shadow:var(--shadow);padding:28px 24px;width:min(100%,420px);display:flex;flex-direction:column;gap:16px}.gcard h1{font-size:32px;letter-spacing:-.024em;line-height:1.1}.gcard .uin{font-size:16px;color:var(--ink)}.gcard .lnk{min-height:40px}input[type=password]{background:var(--fill);border:0;border-radius:11px}.gerr{color:var(--redT);font-size:14px}.gerr:empty{display:none}\n</style>\n</head>')
(out/'index.html').write_text(H,'utf8')
# картинки условий и решений: в Claude это загрузки /_blob/<id>, здесь файлы b/<id>.webp
import re
lost=set()
for f in sorted((src/'d').glob('*.json'))+sorted((src/'sol').glob('*.json')):
    t=f.read_text('utf8'); ids=set(re.findall(r'/_blob/([0-9a-f]{32})',t)); lost|={i for i in ids if not (out/'b'/(i+'.webp')).exists()}
    (out/f.parent.name).mkdir(exist_ok=True); (out/f.parent.name/f.name).write_text(re.sub(r'/_blob/([0-9a-f]{32})',r'b/\1.webp',t),'utf8')
print('нет картинок:',len(lost),sorted(lost)[:5])
