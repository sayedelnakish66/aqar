// الشكل الجديد: قائمة جانبية، رئيسية للشغل اليومي، وجداول أسهل. يُركّب فوق app.js دون تغيير حساباته.
self.UI2=x=>{
const {V,A,S,TABS,RG,REP,h,kd,f0,r3,btn,at,tbl,can,ed,may,conAlerts,rentList,uno,bids,offs,mname,ownS,D,period,soKey,guard,snap,pen,facade,key,madd}=x;
const $=s=>document.querySelector(s),nav=$('#nav'),view=$('#view'),bar=$('#bar');
const P={home:'M3 11l9-7 9 7v9h-6v-6H9v6H3z',rent:'M4 7h16v11H4zM4 11h16M8 15h3',annual:'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',income:'M12 4v11M8 11l4 4 4-4M4 20h16',money:'M12 15V4M8 8l4-4 4 4M4 20h16',vouch:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6',contracts:'M6 3h8l4 4v14H6zM9 11h6M9 15h6',journal:'M5 4h13v16H5zM9 4v16M12 9h3M12 13h3',find:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4',log:'M12 7v5l3 2M4 12a8 8 0 108-8 8 8 0 00-6.500 3.300M5 3v4.500h4.500',reports:'M4 20h16M7 16v-5M12 16V6M17 16v-8',setup:'M5 20V4h9v16M14 9h5v11M8 8h3M8 12h3M8 16h3M3 20h18',options:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',more:'M4 7h16M4 12h16M4 17h16'};
const ic=k=>`<svg class="ni" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const G=[['الشغل اليومي',['home','rent','annual','income','money','vouch','contracts']],['الحسابات والمراجعة',['journal','find','log','reports']],['بيانات المكتب',['setup','options']]],T=Object.fromEntries(TABS);
const cur=()=>x.tab==='scan'?'rent':x.tab;
let rep=null; // هل قائمة التقارير مفتوحة؟

// ---------- القائمة ----------
const mbar=document.createElement('nav');mbar.id='mbar';mbar.setAttribute('aria-label','تنقل سريع');document.body.append(mbar);
const pt=document.createElement('h2');pt.id='pt';bar.before(pt);
const top=$('.top');
const more=on=>{top.classList.toggle('open',on);document.body.classList.toggle('mopen',on);mbar.querySelector('[data-more]')?.setAttribute('aria-expanded',on)};
function drawNav(){
  const c=cur(),n=x.ready>4?conAlerts().length:0,open=rep??c==='reports';
  const link=k=>`<a href="#${k}"${k===c?' aria-current="page"':''}>${ic(k)}<span>${T[k]}</span>${k==='contracts'&&n?`<b class="bdg" title="مواعيد قريبة">${n}</b>`:''}</a>`;
  nav.innerHTML=G.map(([g,l])=>{const L=l.filter(k=>can(k));return L.length?`<div class="ng" role="group" aria-label="${g}"><span class="nl">${g}</span>${L.map(k=>k!=='reports'?link(k):
    `<button type="button" class="nb${c==='reports'?' on':''}" data-rep-t aria-expanded="${open}">${ic(k)}<span>${T[k]}</span></button>${open?`<div class="nr">${RG.map(([q,r])=>`<span>${q}</span>${r.map(([i,t])=>`<button type="button" ${at('rep',{rep:i})}${c==='reports'&&S.rep===i?' aria-current="page"':''}>${t}</button>`).join('')}`).join('')}</div>`:''}`).join('')}</div>`:''}).join('');
  mbar.innerHTML=['home','rent','income','money'].filter(k=>can(k)).map(k=>`<a href="#${k}"${k===c?' aria-current="page"':''}>${ic(k)}<span>${{rent:'التحصيل'}[k]||T[k]}</span></a>`).join('')+`<button type="button" data-more aria-expanded="false">${ic('more')}<span>المزيد</span></button>`;
  pt.hidden=x.tab==='home';pt.textContent=x.tab==='scan'?'الإدخال الذكي':c==='none'?'':T[c]||'';
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-rep-t]')){rep=!(rep??cur()==='reports');drawNav();nav.querySelector('[data-rep-t]').focus();return}
  if(e.target.closest('[data-more]'))return more(!top.classList.contains('open'));
  if(e.target.closest('#nav a,#nav .nr button')||e.target===top||e.target.closest('#mbar a'))more(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')more(false)});
addEventListener('hashchange',()=>{rep=null;more(false)});

// ---------- الرئيسية ----------
A.quick=({to})=>{S.b='all';S.q='';S.per='m';S.f=to==='rent'?'no':'all';location.hash=to};
// رسم العمارات يظهر دائماً: شهر الصفحة، أو شهر يختاره المستخدم داخل السنة
let cm='';
const now=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const cityM=()=>{if(S.per==='m')return S.m;const y=String(S.y);return cm.startsWith(y)?cm:now().startsWith(y)?now():y+'-12'};
A.cityM=({d})=>{cm=madd(cityM(),+d);x.redraw();view.querySelector(`[data-a=cityM][data-d="${d}"]`)?.focus({preventScroll:true})};
const city=()=>{const m=cityM(),m0=S.m,free=S.per!=='m',y=String(S.y);S.m=m;try{return`<section class="ct"><header><h2>تحصيل العمارات، ${h(mname(m))}</h2>${free?`<span class="chips">${madd(m,-1).startsWith(y)?btn('الشهر السابق','cityM',{d:-1}):''}${madd(m,1).startsWith(y)?btn('الشهر التالي','cityM',{d:1}):''}</span>`:''}${key}</header><div class="city">${bids().map(facade).join('')}</div></section>`}finally{S.m=m0}};
const home0=V.home.draw;
V.home.draw=()=>{
  const t=document.createElement('template');t.innerHTML=home0();const F=t.content;if(!bids().length)return t.innerHTML;
  const sec=s=>[...F.querySelectorAll('section')].find(q=>q.querySelector('h2')?.textContent.startsWith(s)),out=e=>e?e.outerHTML:'';
  const call=F.querySelector('.call'),K=F.querySelector('.kpi'),al=sec('يحتاج متابعة'),chart=sec('إيرادات ومصروفات');
  // المتأخرات مجمعة لكل وحدة، الأكبر أولاً
  const g={};for(const a of arrears())(g[a.b+'|'+a.u]??={b:a.b,u:a.u,who:'',ms:[],t:0},g[a.b+'|'+a.u].ms.push(a.m),g[a.b+'|'+a.u].t=r3(g[a.b+'|'+a.u].t+a.a),a.who&&(g[a.b+'|'+a.u].who=a.who));
  const L=Object.values(g).sort((a,b)=>b.t-a.t),li=[...(al?.querySelectorAll('li')||[])].filter(l=>!l.textContent.startsWith('متأخرات إيجار'));
  const q=[['rent','تحصيل إيجار',at('quick',{to:'rent'})],['tx','مصروف',at('tx')],['tx','إيراد',at('tx',{k:'inc'})],['draw','سحب',at('draw')],['jr','قيد يومية',at('jr')],['goto','الإدخال الذكي',at('goto',{to:'scan'}),'scan']];
  const qk=q.filter(([a,,,s])=>a==='rent'?ed('rent'):s?ed('scan'):may(a)&&(a!=='jr'||can('journal'))).map(([,n,a],i)=>`<button type="button" class="${i?'':'p'}" ${a}>${n}</button>`).join('');
  return`${out(call)}${city()}${qk?`<div class="qk">${qk}</div>`:''}
  <div class="hm"><div class="fu"><h2>يحتاج متابعة</h2>
    ${L.length?`<div class="fh"><h3>إيجارات وصيانة شهرية متأخرة</h3><b class="hot">${kd(L.reduce((s,o)=>s+o.t,0))}</b></div><ul class="al ar">${L.slice(0,5).map(o=>{const m=o.ms.sort()[0];return`<li><span><b>${h(bname(o.b))} ${h(uno(o.b,o.u))}</b> ${h(o.who||'')}<small>${o.ms.length>1?`${o.ms.length} شهور، أقدمها ${h(mname(m))}`:h(mname(m))}</small></span><b>${kd(o.t)}</b>${ed('rent')?btn('تحصيل','collect',{b:o.b,u:o.u,m}):''}</li>`}).join('')}</ul>${can('reports')?`<p class="fm">${btn(L.length>5?`كل المتأخرين (${L.length} وحدة)`:'كشف المتأخرات','goto',{to:'reports',rep:'arrears'})}</p>`:''}`:''}
    ${li.length?`<div class="fh"><h3>مواعيد وتنبيهات</h3></div><ul class="al">${li.slice(0,5).map(l=>l.outerHTML).join('')}</ul>${li.length>5?`<details class="fd"><summary>باقي التنبيهات (${li.length-5})</summary><ul class="al">${li.slice(5).map(l=>l.outerHTML).join('')}</ul></details>`:''}`:''}
    ${L.length||li.length?'':'<p class="mut">لا يوجد شيء متأخر.</p>'}</div>
  <aside class="mn">${out(K)}${out(sec('نصيب الشركاء'))}</aside></div>
  ${out(sec('نتيجة نشاط'))}${out(chart)}${self.PERM?.b?'<p class="mut sm">الأرصدة هنا لا تشمل قيود اليومية اليدوية.</p>':''}`};

// ---------- التحصيل: الوحدة المتأخرة في سطر واحد لكل الشهور ----------
const rent0=V.rent.draw;
V.rent.draw=()=>{
  if(S.per!=='y'||S.q||!(S.f==='no'||S.f==='all'&&S.b==='all'))return rent0();
  const all=S.b==='all',g=new Map();for(const [b,u,r,c,m] of rentList(all?bids():[S.b])){if(!c.rem)continue;const k=b+'|'+u,o=g.get(k)||{b,u,r,ms:[],t:0};o.r=r;o.ms.push([m,c.rem]);o.t=r3(o.t+c.rem);g.set(k,o)}
  const t=document.createElement('template');t.innerHTML=rent0();const L=[...g.values()];
  return(t.content.querySelector('.kpi')?.outerHTML||'')+`<section><header><h2>وحدات لم تُحصّل بالكامل</h2><span class="mut">${L.length} وحدة</span></header>${L.length?tbl([...(all?['العمارة']:[]),'الوحدة','المستأجر والمالك','الشهور المتبقية',['المتبقي','n']],L.map(o=>[...(all?[h(bname(o.b))]:[]),`<b>${h(uno(o.b,o.u))}</b>`,`${h(o.r.t||o.r.o||'-')}${o.r.t&&o.r.o?`<small>${h(o.r.o)}</small>`:''}`,`<span class="ms">${o.ms.map(([m,a])=>`<button type="button" class="s" ${at('collect',{b:o.b,u:o.u,m})} title="تحصيل ${h(mname(m))}">${h(MN[+m.slice(5,7)-1])} <b>${f0(a)}</b></button>`).join('')}</span>`,`<b class="hot">${kd(o.t)}</b>`]),['الإجمالي',...(all?['']:[]),'','',kd(L.reduce((s,o)=>s+o.t,0))]):'<p class="empty">كل الوحدات محصّلة في هذه السنة.</p>'}</section>`};

// ---------- الأعمدة الظاهرة ----------
let hid={};try{hid=JSON.parse(localStorage.aqarCols||'{}')}catch{}
const keepH=()=>{try{localStorage.aqarCols=JSON.stringify(hid)}catch{}};
const heads=t=>[...t.tHead.rows[0].cells].map(c=>c.textContent.trim());
// عمود لا توجد فيه أي قيمة لا يظهر
function cols(t){const off=new Set(hid[t._ck]||[]),H=heads(t),R=[...t.tBodies[0].rows].filter(r=>r.cells.length===H.length),emp=H.map((n,i)=>!!n&&R.length>0&&R.every(r=>!r.cells[i].textContent.trim()&&!r.cells[i].querySelector('button,input')));for(const r of t.rows)if(r.cells.length===H.length)H.forEach((n,i)=>{r.cells[i].hidden=!!n&&(off.has(n)||emp[i])});fit(t)}
const fit=t=>{const w=t.parentElement;w.classList.remove('fit');if(t.scrollWidth<=w.clientWidth+1)w.classList.add('fit')};
const big=()=>[...view.querySelectorAll('.scroll>table')].filter(t=>!t.closest('.sub')&&t.tHead);
function tables(){for(const t of big()){const H=heads(t);t._ck=x.tab+(x.tab==='reports'?S.rep:'')+'|'+H.join('|');fit(t);if(H.filter(Boolean).length<6||t.classList.contains('fin'))continue;
  const n=(hid[t._ck]||[]).length,d=document.createElement('details');d.className='cl';d.innerHTML=`<summary>الأعمدة${n?` (${n} مخفي)`:''}</summary><div>${H.map((c,i)=>c&&i?`<label class="ck"><input type="checkbox" value="${h(c)}"${(hid[t._ck]||[]).includes(c)?'':' checked'}>${h(c)}</label>`:'').join('')}</div>`;
  d.addEventListener('change',()=>{const L=[...d.querySelectorAll('input:not(:checked)')].map(i=>i.value);L.length?hid[t._ck]=L:delete hid[t._ck];keepH();d.firstChild.textContent='الأعمدة'+(L.length?` (${L.length} مخفي)`:'');cols(t)});
  const hd=t.closest('section')?.querySelector(':scope>header');hd&&t.closest('section').querySelector('table')===t?hd.append(d):t.parentElement.before(d);cols(t)}}
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('.cl[open]'))if(!d.contains(e.target))d.open=false});
addEventListener('resize',()=>big().forEach(fit));
return{draw:drawNav,body:tables}};
