// شكل بأسلوب أنظمة ERP: شاشة تطبيقات، شريط تحكم، قائمة/كانبان، وصفحة سجل. يغيّر العرض فقط؛ الحسابات والحفظ كلها في calc.js و app.js
self.SKIN=X=>{
const {UI,S,V,A,SC,$,dlg,view,bar,h,f0,kd,kz,dt,today,opt,inp,sel,tbl,at,btn,form,toast,keep,uno,USE,years,period,money,title,rentRows,facade,key,needOpen,findUnit,dueSum,row0,annualRem,REP,FIN}=X;
const ic=(p,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={apps:'<path d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z" fill="currentColor"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',find:'<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',down:'<path d="m7 10 5 5 5-5"/>',next:'<path d="m14 7-5 5 5 5"/>',prev:'<path d="m10 7 5 5-5 5"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
 list:'<path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"/>',kanban:'<path d="M4 5h4.5v14H4zM10 5h4.5v9H10zM16 5h4v11h-4z"/>',map:'<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3"/>',graph:'<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>',x:'<path d="m7 7 10 10M17 7 7 17"/>',funnel:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>'};
// ---------- التطبيقات: كل تطبيق له قوائمه. عنصر القائمة: [الاسم، الصفحة، التقرير؟] أو [الاسم، [عناصر]]
const R=(...l)=>l.map(([n,k])=>[n,'reports',k]),FINM=R(['قائمة الدخل','income'],['الميزانية','sheet'],['حركة الخزينة','flow'],['ميزان المراجعة','trial']),ACT=R(['نتيجة النشاط الشهرية','result'],['مقارنة العمارات','compare'],['تحليل المصروفات','costs']),OWN=R(['كشف حساب مالك','owner'],['المتأخرات','arrears'],['مبالغ لم تُحوّل','trust'],['نصيب الشركاء','partners']);
const tile=(a,b,p)=>`<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="${a}">${p[0]}</g><g fill="${b}">${p[1]}</g></svg>`;
const APPS=[
 ['rent','التحصيل','rent',[['كشف التحصيل','rent'],['تصوير الدفتر','scan'],['الملاك والمتأخرات',OWN]],tile('#017e84','#f3a33a',['<path d="M6 12h36v24H6z"/>','<circle cx="24" cy="24" r="8"/>'])],
 ['money','المصروفات والخزينة','money',[['الحركات','money'],['القوائم المالية',FINM],['التحليل',ACT]],tile('#714b67','#e4606d',['<path d="M8 40V8h20v32z"/>','<path d="M24 20h16v20H24z"/>'])],
 ['maint','الصيانة','annual',[['الصيانة السنوية','annual'],['عقود الصيانة','contracts']],tile('#f3a33a','#714b67',['<path d="M24 6 42 24 24 42 6 24z"/>','<path d="M24 15v18l9-9z"/>'])],
 ['scan','تصوير الدفتر','scan',[['المسودة','scan'],['كشف التحصيل','rent']],tile('#3b82c4','#1f3f63',['<path d="M6 14h10l3-5h10l3 5h10v26H6z"/>','<circle cx="24" cy="26" r="8"/>'])],
 ['props','العمارات','setup',[['العمارات والوحدات','setup']],tile('#4b9b6e','#205c3b',['<path d="M8 42V6h18v36z"/>','<path d="M26 20h14v22H26z"/>'])],
 ['reps','التقارير','reports',[['القوائم المالية',FINM],['نشاط العمارات',ACT],['الملاك والتحصيل',OWN]],tile('#e4606d','#7d2b38',['<path d="M8 28h9v14H8zM31 18h9v24h-9z"/>','<path d="M19.500 8h9v34h-9z"/>'])],
 ['dash','لوحة المعلومات','home',[['نظرة عامة','home']],tile('#8f6fb0','#f3a33a',['<path d="M6 8h22v16H6zM20 28h22v12H20z"/>','<path d="M32 8h10v16H32zM6 28h10v12H6z"/>'])],
 ['conf','الإعدادات','options',[['الإعدادات العامة','options'],['العمارات والوحدات','setup']],tile('#7a8793','#3c4650',['<path d="M20 4h8v40h-8zM4 20h40v8H4z"/>','<circle cx="24" cy="24" r="11"/>'])]];
let app=APPS[0];const flat=l=>l.flatMap(x=>Array.isArray(x[1])?x[1]:[x]),has=(a,t)=>flat(a[3]).some(m=>m[1]===t&&(!m[2]||m[2]===S.rep));
const on=m=>m[1]===X.tab()&&(!m[2]||m[2]===S.rep);
const mi=m=>`<button type="button" ${at('nav',{to:m[1],rep:m[2]||''})}${on(m)?' aria-current="page"':''}>${m[0]}</button>`;
UI.nav=t=>{
  document.body.dataset.tab=t;const l=app[3];
  $('#nav').innerHTML=`<a href="#apps" class="ap" aria-label="كل التطبيقات" title="كل التطبيقات">${ic(I.apps)}</a>`+(t==='apps'?'':`<a href="#${app[2]}" class="nm">${app[1]}</a>
    <div class="mn">${l.map(m=>Array.isArray(m[1])?`<details class="dd"><summary${m[1].some(on)?' aria-current="page"':''}>${m[0]}</summary><div class="pop">${m[1].map(mi).join('')}</div></details>`:mi(m)).join('')}</div>
    <details class="dd mm"><summary aria-label="القائمة">${ic(I.menu)}</summary><div class="pop">${l.map(m=>Array.isArray(m[1])?`<b>${m[0]}</b>${m[1].map(mi).join('')}`:mi(m)).join('')}</div></details>`);
  const ac=$('.acct');if(ac&&!ac.dataset.sk){ac.dataset.sk=1;const mail=ac.querySelector('span').textContent,d=document.createElement('details');d.className='dd usr';d.innerHTML=`<summary aria-label="حسابي"><i>${h(mail[0].toUpperCase())}</i></summary><div class="pop"></div>`;d.lastElementChild.append(...ac.childNodes);const a=document.createElement('a');a.href='../';a.textContent='العودة إلى الشكل الحالي';d.lastElementChild.append(a);ac.append(d)}
};
UI.route=t=>{S.q='';if(!has(app,t))app=APPS.find(a=>a[2]===t)||APPS.find(a=>has(a,t))||app};
document.addEventListener('click',e=>{for(const d of document.querySelectorAll('details.dd[open]'))if(!d.contains(e.target)||e.target.closest('.pop button,.pop a'))d.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of document.querySelectorAll('details.dd[open]'))d.open=false});
A.nav=({to,rep})=>{if(rep){S.rep=rep;keep()}if(X.tab()===to){UI.route(to);X.draw();scrollTo(0,0)}else location.hash=to};
A.app=({k})=>{app=APPS.find(a=>a[0]===k);if(k==='reps'&&!has(app,'reports'))S.rep='income';location.hash=app[2]};
V.apps={bar:()=>'',draw:()=>`<div class="lau">${APPS.map(a=>`<button type="button" ${at('app',{k:a[0]})}><span>${a[4]}</span>${a[1]}</button>`).join('')}</div>`};
if(!location.hash)history.replaceState(null,'','#apps');

// ---------- شريط التحكم ----------
const now=()=>S.per==='y'?S.y:MN[+S.m.slice(5)-1]+' '+S.m.slice(0,4);
A.step=({n,y})=>{n=+n;if(y||S.per==='y'&&X.tab()!=='rent'){S.y+=n;S.m=S.y+S.m.slice(4)}else{S.m=madd(S.m,n);S.y=+S.m.slice(0,4)}keep();X.draw()};
const chk=(k,v,t,c)=>`<button type="button" class="mk" role="menuitemradio" aria-checked="${c}" ${at('set',{k,v})}>${t}</button>`;
const pnav=(y,both)=>`<div class="pn">${both?`<div class="seg">${[['m','شهر'],['y','سنة']].map(([v,t])=>`<button type="button" ${at('set',{k:'per',v})} aria-pressed="${S.per===v}">${t}</button>`).join('')}</div>`:''}<button type="button" ${at('step',{n:-1,y:y?1:''})} aria-label="السابق">${ic(I.prev)}</button><details class="dd"><summary>${y?S.y:now()}</summary><div class="pop pk">${y||both&&S.per==='y'?'':`<label>الشهر<select data-s="mm">${opt(MN.map((x,i)=>[X.p2(i+1),x]),S.m.slice(5))}</select></label>`}<label>السنة<select data-s="y">${opt(years(),S.y)}</select></label></div></details><button type="button" ${at('step',{n:1,y:y?1:''})} aria-label="التالي">${ic(I.next)}</button></div>`;
// o: neu زر جديد، acts أزرار، gear قائمة الترس، q بحث، fl مرشحات [القيمة، الاسم]، b اختيار العمارة، per الفترة، vw طرق العرض
function cp(name,o={}){
  const fl=o.fl||[],cf=fl.find(x=>x[0]===S.f&&x[0]!=='all'),fc=[];
  if(o.b&&S.b!=='all'&&!o.only)fc.push(['العمارة',bname(S.b),{k:'b',v:'all'}]);if(cf)fc.push(['المرشح',cf[1],{k:'f',v:'all'}]);
  const bl=o.b?[...(o.only?[]:[['all','كل العمارات']]),...bids().map(b=>[b,bname(b)]),...(o.office?[['office',bname('office')]]:[])]:[];
  const sb=o.b||o.q?`<div class="sb">${ic(I.find)}${fc.map(([a,b,s])=>`<span class="fc"><b>${a}</b>${h(b)}<button type="button" ${at('set',s)} aria-label="إزالة ${a}">${ic(I.x)}</button></span>`).join('')}${o.q?`<input id="fq" data-s="q" value="${h(S.q)}" placeholder="بحث..." aria-label="بحث" autocomplete="off">`:`<span class="q0">${fc.length||o.only?'':'كل العمارات'}${o.only?h(bname(S.b)):''}</span>`}
    <details class="dd"><summary aria-label="المرشحات">${ic(I.down)}</summary><div class="pop wide">${fl.length?`<div><b>${ic(I.funnel)} المرشحات</b>${fl.map(([v,t])=>chk('f',v,t,S.f===v)).join('')}</div>`:''}${bl.length?`<div><b>${ic(I.map)} العمارة</b>${bl.map(([v,t])=>chk('b',v,h(t),S.b===v)).join('')}</div>`:''}</div></details></div>`:'';
  return`<div class="cp"><div class="c1">${o.neu||''}<div class="bc"><span>${name}</span>${o.gear?`<details class="dd"><summary aria-label="إجراءات">${ic(I.gear)}</summary><div class="pop">${o.gear}</div></details>`:''}</div>${o.acts||''}</div><div class="c2">${sb}</div><div class="c3">${o.per||''}<span id="pg" class="pg"></span>${o.vw?`<div class="vw" role="group" aria-label="طريقة العرض">${o.vw.map(([k,v,t,i])=>`<button type="button" title="${t}" aria-label="${t}" aria-pressed="${S[k]===v}" ${at('set',{k,v})}>${ic(I[i])}</button>`).join('')}</div>`:''}</div></div>`;
}
let count='';UI.body=()=>{const p=$('#pg');if(p)p.textContent=count;count=''};
const phone=matchMedia('(max-width:700px)').matches;S.vw=S.vw||(phone?'kanban':'list');S.vm=S.vm||'list';S.vs='kanban';
const hit=(...a)=>!S.q||norm(a.join(' ')).includes(norm(S.q)),norm=s=>String(s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const pill=(t,c)=>`<span class="pill ${c}">${t}</span>`;

// ---------- القائمة المجمّعة ----------
const open=new Set(),fk=g=>X.tab()+'|'+g;A.fold=({g})=>{open.has(fk(g))?open.delete(fk(g)):open.add(fk(g));X.body()};
function glist(cols,groups,foot,{flat,all}={}){
  const td=(c,i,x='')=>`<td data-l="${h(cols[i][0])}" class="${cols[i][1]||''}"${x}>${c??''}</td>`;
  const row=r=>`<tr class="go" ${r.go}>${r.c.map((c,i)=>td(c,i)).join('')}</tr>`;
  return`<div class="scroll sh"><table class="stack ol"><thead><tr>${cols.map(c=>`<th class="${c[1]||''}">${c[0]}</th>`).join('')}</tr></thead>${groups.map(g=>{if(flat)return`<tbody>${g.rows.map(row).join('')}</tbody>`;const o=all||open.has(fk(g.k)),n=g.sum.findIndex(x=>x!=='');return`<tbody><tr class="grp" ${all?'':at('fold',{g:g.k})}><td colspan="${n}"><button type="button" aria-expanded="${o}">${ic(I.next)}${h(g.name)} <span>(${g.rows.length})</span></button></td>${g.sum.slice(n).map((c,i)=>td(c,i+n)).join('')}</tr>${o?g.rows.map(row).join(''):''}</tbody>`}).join('')}${foot?`<tfoot><tr>${foot.map((c,i)=>td(c,i)).join('')}</tr></tfoot>`:''}</table></div>`;
}
const none=(t,s='')=>`<div class="sh nil"><b>${t}</b>${s}</div>`;

// ---------- التحصيل ----------
const ST=[['no','لم يُحصّل','bad'],['part','محصّل جزئياً','warn'],['own','بانتظار التحويل للمالك','info'],['ok','مكتمل','good']];
const stage=(r,c)=>c.rem?c.paid?'part':'no':c.own>0.001&&+r.rent?'own':'ok',spill=k=>{const s=ST.find(x=>x[0]===k);return pill(s[1],s[2])};
A.newRent=()=>form('تحصيل جديد',`<div class="g">${sel('b','العمارة',bids().map(b=>[b,bname(b)]),S.b)}${inp('no','رقم الوحدة','',{t:'text',x:'autofocus dir="ltr" placeholder="3/2"'})}</div><div class="sum"></div>`,
  v=>{const [u]=findUnit(v.b,v.no);if(!u)return'لا توجد وحدة بهذا الرقم';if(needOpen(S.m,[v.b]))return mname(S.m)+' لم يُفتح لهذه العمارة، افتحه أولاً من كشف التحصيل';setTimeout(()=>A.rec({a:'collect',b:v.b,u,m:S.m}),30)},{ok:'متابعة',live:v=>{const [u]=findUnit(v.b,v.no),x=D.buildings[v.b]?.units?.[u];return x?`${h(x.no)}: ${h(x.t||'-')}، المالك ${h(x.o||'-')}`:`الشهر: ${mname(S.m)}`}});
let lastCur=null;A.rec=({a,...o})=>{lastCur={a,o};A[a](o);lastCur=null};
V.rent.bar=()=>cp('كشف التحصيل',{neu:btn('جديد','newRent',{},'p'),gear:btn('تنزيل إكسل','excelRent',{},''),b:1,q:1,fl:[['all','الكل'],['no','لم يُحصّل'],['own','لم يُحوّل للمالك']],per:pnav(),vw:[['vw','list','قائمة','list'],['vw','kanban','كانبان','kanban'],['vw','map','واجهة العمارة','map']]});
V.rent.draw=()=>{
  const all=S.b==='all',bs=all?bids():[S.b],op=needOpen(S.m,bs);if(op)return op;const t=sum(bs,[S.m]);
  if(S.vw==='map')return`<div class="sh pad"><div class="city${all?'':' one'}">${bs.map(facade).join('')}</div>${key}</div>`;
  const G=bs.map(b=>({b,rows:rentRows(b).map(([u,r,c])=>({b,u,r,c,s:stage(r,c)})).filter(x=>(S.f==='all'||(S.f==='no'?x.c.rem:x.c.own>0.001))&&hit(uno(b,x.u),x.r.t,x.r.o,bname(b)))})).filter(g=>g.rows.length),L=G.flatMap(g=>g.rows);count=L.length+' سجل';
  if(!L.length)return none('لا توجد وحدات بهذه الشروط','غيّر المرشح أو الشهر.');
  const go=x=>at('collect',{b:x.b,u:x.u,m:S.m}),act=x=>x.c.rem?btn(x.c.paid?'استكمال':'تحصيل','collect',{b:x.b,u:x.u,m:S.m},'s l'):x.s==='own'?btn('تم التحويل','xfer',{b:x.b,u:x.u,m:S.m},'s l'):'';
  if(S.vw==='kanban')return`<div class="kb">${ST.map(([k,n,c])=>{const l=L.filter(x=>x.s===k),a=l.reduce((s,x)=>s+(k==='no'||k==='part'?x.c.rem:k==='own'?x.c.own:x.c.paid),0);return`<section class="kc"><header><h3>${n}</h3><b>${kd(a)}</b></header><i class="pb ${c}"><i style="width:${l.length/L.length*100}%"></i></i>${l.slice(0,30).map(x=>`<article class="cd" ${go(x)}><button type="button" class="lnk">${h(uno(x.b,x.u))}${all?` · ${h(bname(x.b))}`:''}</button><span>${h(x.r.t||x.r.o||'-')}</span>${x.r.t&&x.r.o?`<small>${h(x.r.o)}</small>`:''}<footer><b>${kd(x.c.due)}</b>${x.c.paid?`<small>${dt(x.r.pd)}</small>`:''}${act(x)}</footer></article>`).join('')}${l.length>30?btn(`عرض ${l.length-30} أخرى في القائمة`,'set',{k:'vw',v:'list'},'s'):''}</section>`}).join('')}</div>`;
  const C=[['الوحدة'],['المستأجر'],['المالك'],['المستحق','n'],['المحصل','n'],['التاريخ','d'],['المتبقي','n'],['العمولة','n'],['صيانة وماء','n'],['صافي المالك','n'],['المحول','n'],['الحالة'],['','act']],T=l=>{const z=f=>r3(l.reduce((s,x)=>s+f(x.c),0));return['','','',kd(z(c=>c.due)),kd(z(c=>c.paid)),'',kd(z(c=>c.rem)),kd(z(c=>c.com)),kd(z(c=>c.mnt+c.wat)),kd(z(c=>c.pay)),kd(z(c=>c.out)),'','']};
  return glist(C,G.map(g=>({k:g.b,name:bname(g.b),sum:T(g.rows),rows:g.rows.map(x=>({go:go(x),c:[`<button type="button" class="lnk">${h(uno(x.b,x.u))}</button>`,`${h(x.r.t||'-')}${x.r.n?`<small>${h(x.r.n)}</small>`:''}`,h(x.r.o||'-'),kd(x.c.due),kz(x.c.paid),x.c.paid?dt(x.r.pd):'',x.c.rem?`<b class="hot">${kd(x.c.rem)}</b>`:'',kz(x.c.com),kz(x.c.mnt+x.c.wat),kz(x.c.pay),kz(x.c.out),spill(x.s),act(x)]}))})),['الإجمالي',...T(L).slice(1)],{flat:!all,all:!!S.q||S.f!=='all'});
};

// ---------- الصيانة السنوية ----------
V.annual.bar=()=>cp('الصيانة السنوية',{b:1,q:1,fl:[['all','الكل'],['no','عليها متبقي']],per:pnav(1)});
const ann0=V.annual.draw;V.annual.draw=()=>{
  const all=S.b==='all',bs=all?bids():[S.b];if(!bs.some(b=>D.dues[b+'_'+S.y]))return ann0();const T=today();
  const G=bs.map(b=>({b,rows:units(b).flatMap(([u,x])=>{const r=D.dues[b+'_'+S.y]?.rows?.[u];if(!r)return[];const s=dueSum(r);if(!+r.due&&!+r.ac&&!s.p&&!s.a)return[];if(S.f==='no'&&!s.rem&&!s.arem||!hit(x.no,x.o,x.t,bname(b)))return[];const late=s.rem&&(!r.on||r.on<=T);return[{b,u,x,r,s,late}]})})).filter(g=>g.rows.length),L=G.flatMap(g=>g.rows);count=L.length+' سجل';if(!L.length)return none('لا توجد وحدات بهذه الشروط');
  const T2=l=>{const z=f=>kd(l.reduce((s,x)=>s+(+f(x)||0),0));return['','','',z(x=>x.r.due),z(x=>x.s.p),z(x=>x.s.rem),z(x=>x.r.ac),z(x=>x.s.a),'','']};
  return glist([['الوحدة'],['المالك'],['الاستحقاق','d'],['القيمة','n'],['المحصل','n'],['المتبقي','n'],['التكييف','n'],['محصل التكييف','n'],['الحالة'],['','act']],G.map(g=>({k:g.b,name:bname(g.b),sum:T2(g.rows),rows:g.rows.map(x=>({go:at('due',{b:x.b,u:x.u,y:S.y}),c:[`<button type="button" class="lnk">${h(x.x.no)}</button>`,`${h(x.x.o||'-')}${x.x.ph?`<small><bdi>${h(x.x.ph)}</bdi></small>`:''}`,dt(x.r.on),kz(x.r.due),kz(x.s.p),x.s.rem?`<b class="${x.late?'hot':''}">${kd(x.s.rem)}</b>`:'',kz(x.r.ac),kz(x.s.a),!x.s.rem&&!x.s.arem?pill('مسدد','good'):!x.s.rem?pill('التكييف لم يُدفع','warn'):x.late?pill('مستحق الآن','bad'):x.s.p?pill('جزئي','warn'):pill('لم يحن موعده','info'),x.s.rem||x.s.arem?btn('دفعة','due',{b:x.b,u:x.u,y:S.y},'s l'):'']}))})),['الإجمالي',...T2(L).slice(1)],{flat:!all,all:!!S.q||S.f!=='all'});
};

// ---------- المصروفات والخزينة ----------
const KN={exp:['مصروف','bad'],inc:['إيراد','good'],in:['وارد','info'],out:['صادر','warn']};
V.money.bar=()=>{const b=S.b,quick=catInfo().filter(c=>!c.off&&(b==='all'?c.q:c.q.includes(b==='office'?'o':'b')));return cp('الحركات',{neu:btn('جديد','tx',{b,m:S.m},'p'),acts:`<details class="dd"><summary class="bt">مصروف سريع</summary><div class="pop">${quick.map(c=>btn(h(c.n),'tx',{b:b==='all'&&c.q==='o'?'office':b,m:S.m,cat:c.k},'')).join('')}</div></details>${btn('إيراد آخر','tx',{b,m:S.m,k:'inc'},'')}${btn('تحويل أو سحب','move',{b},'')}`,b:1,office:1,q:1,per:pnav(0,1),vw:[['vm','list','قائمة','list'],['vm','graph','رسم حسب النوع','graph']]})};
V.money.draw=()=>{
  const bs=S.b==='all'?[...bids(),'office']:[S.b],t=sum(bs,period()),cash=bs.reduce((s,b)=>s+balance(b).cash,0),L=[];
  for(const b of bs)for(const m of period())for(const [id,k] of ents(D.months[mkey(b,m)]?.tx))if(hit(k.s,CAT[k.cat],k.n,bname(b),k.a))L.push({b,m,id,k});L.sort((a,c)=>(c.k.d||c.m)<(a.k.d||a.m)?-1:1);count=L.length+' حركة';
  const box=(l,v,c='')=>`<div><span>${l}</span><b class="${c}">${kd(v)}</b></div>`,top=`<div class="st">${box('الرصيد الحالي',cash)}${box('الإيرادات',t.rev||0)}${box('المصروفات',t.exp||0)}${box('الصافي',t.net||0,t.net<0?'hot':'')}</div>`;
  if(S.vm==='graph'){const c=Object.entries(t.cats).sort((a,b)=>b[1]-a[1]),mx=Math.max(1,...c.map(x=>x[1]));return top+(c.length?`<div class="sh pad">${c.map(([k,v])=>`<div class="hb"><span>${h(CAT[k]||k)}</span><i style="width:${v/mx*100}%"></i><span class="n">${kd(v)}</span></div>`).join('')}</div>`:none('لا توجد مصروفات في هذه الفترة'))}
  if(!L.length)return top+none('لا توجد حركات في هذه الفترة','اضغط «جديد» لإضافة مصروف.');
  const sg=x=>x.k.k==='exp'||x.k.k==='out'?-x.k.a:x.k.a;
  return top+glist([['التاريخ','d'],['البيان'],['النوع'],['الحساب'],['الشهر'],['الحركة'],['المبلغ','n']],[{rows:L.map(x=>({go:at(x.k.ref?'delMove':'tx',{b:x.b,m:x.m,id:x.id}),c:[dt(x.k.d)||'-',`<button type="button" class="lnk">${h(x.k.s||CAT[x.k.cat]||'-')}</button>${x.k.n?`<small>${h(x.k.n)}</small>`:''}`,h(CAT[x.k.cat]||''),h(bname(x.b)),h(mname(x.m)),pill(...KN[x.k.k]),kd(sg(x))]}))}],['الإجمالي','','','','','',kd(L.reduce((s,x)=>s+sg(x),0))],{flat:1});
};

// ---------- العقود ----------
V.contracts.bar=()=>cp('عقود الصيانة',{neu:btn('جديد','contract',{},'p'),b:1,q:1});
V.contracts.draw=()=>{
  const T=today(),L=ents(D.contracts).filter(([,c])=>(S.b==='all'||c.b===S.b)&&hit(c.name,c.v,bname(c.b)));count=L.length+' عقد';if(!L.length)return none('لا توجد عقود','أضف عقود المصاعد والتكييف، والبرنامج يقسّم الدفعات وينبهك قبل موعدها.');
  return`<div class="kg">${L.map(([id,c])=>{const P=ents(c.inst).sort((x,y)=>x[1].due<y[1].due?-1:1),tt=P.reduce((s,x)=>s+x[1].a,0),pp=P.filter(x=>x[1].d).reduce((s,x)=>s+x[1].a,0),nx=P.find(x=>!x[1].d);
    return`<article class="cd" ${at('contract',{id})}><header><button type="button" class="lnk">${h(c.name)}</button>${!nx?pill('مكتمل','good'):nx[1].due<=T?pill('دفعة مستحقة','bad'):pill('ساري','info')}</header><small>${h(bname(c.b))}${c.v?' · '+h(c.v):''}</small><i class="pb good"><i style="width:${tt?pp/tt*100:0}%"></i></i><small>مسدد ${kd(pp)} من ${kd(tt)}</small><ul class="al">${P.map(([i,p],n)=>`<li><span>${n+1}. ${dt(p.due)}</span><span>${kd(p.a)}</span>${p.d?pill('مسددة','good'):btn('سداد','payInst',{id,i},'s l')}</li>`).join('')}</ul></article>`}).join('')}</div>`;
};

// ---------- العمارات ----------
A.openB=({b})=>{S.b=b;S.vs='list';keep();X.draw()};
V.setup.bar=()=>S.vs==='kanban'?cp('العمارات',{neu:btn('جديد','bld',{},'p'),gear:btn('نسخة إكسل','backup',{},'')+btn('نسخة كاملة','exportAll',{},'')+btn('استيراد نسخة','importAll',{},''),q:1})
  :cp(`<button type="button" class="lnk" ${at('set',{k:'vs',v:'kanban'})}>العمارات</button> / ${h(bname(S.b))}`,{neu:btn('جديد','unit',{b:S.b},'p'),gear:btn('بيانات العمارة','bld',{id:S.b},'')+btn('لصق وحدات من إكسل','paste',{b:S.b},''),b:1,only:1,q:1});
const set0=V.setup.draw;V.setup.draw=()=>{
  if(!bids().length)return none('أضف أول عمارة','اضغط «جديد».');
  if(S.vs==='kanban'){const m=today().slice(0,7),l=bids().filter(b=>hit(bname(b),D.buildings[b].area));count=l.length+' عمارة';const d=document.createElement('div');d.innerHTML=set0();const notes=d.querySelector('section');
    return`<div class="kg">${l.map(b=>{const x=D.buildings[b],s=calcMonth(b,m),U=units(b),mg=U.filter(u=>u[1].use==='managed').length;return`<article class="cd" ${at('openB',{b})}><header><button type="button" class="lnk">${h(x.name)}</button><b>${kd(balance(b).cash)}</b></header><small>${h(x.area||'')}</small><i class="pb good"><i style="width:${s.cnt?s.ok/s.cnt*100:0}%"></i></i><small>${s.cnt?`محصّل ${s.ok} من ${s.cnt} في ${mname(m)}`:`${mname(m)} لم يُفتح`}</small><footer><span>${U.length} وحدة</span><span>${mg} مؤجرة عن طريقنا</span></footer></article>`}).join('')}</div>${notes?notes.outerHTML:''}`}
  const b=S.b,L=units(b).filter(([,z])=>hit(z.no,z.o,z.t,z.ph));count=L.length+' وحدة';if(!L.length)return none('لا توجد وحدات بهذا البحث');
  const UC={managed:'good',ownerlet:'info',ownerlive:'info',vacant:'warn'};
  return glist([['الوحدة'],['المالك'],['الهاتف'],['المستأجر'],['الإيجار','n'],['العمولة','n'],['صيانة شهرية','n'],['صيانة سنوية','n'],['تكييف','n'],['الوضع']],[{rows:L.map(([u,z])=>({go:at('unit',{b,id:u}),c:[`<button type="button" class="lnk">${h(z.no)}</button>`,h(z.o||'-'),z.ph?`<bdi>${h(z.ph)}</bdi>`:'',h(z.t),kz(z.rent),z.use==='managed'?kz(z.com):'',kz(z.mnt),kz(z.ann),kz(z.ac),pill(USE[z.use],UC[z.use])]}))}],null,{flat:1});
};

// ---------- بقية الصفحات: شريط التحكم فقط ----------
V.home.bar=()=>cp('لوحة المعلومات',{per:pnav(0,1)});
V.scan.bar=()=>{SC.m||=S.m;SC.b||=S.b;return cp('تصوير الدفتر')};
V.options.bar=()=>cp('الإعدادات');
V.reports.bar=()=>{const q=S.rep,fin=FIN.includes(q),withB=fin||['result','costs','arrears'].includes(q),own=q==='owner';
  return cp(h(flat([['',[...FINM,...ACT,...OWN]]]).find(m=>m[2]===q)?.[0]||'التقارير'),{neu:(self.FIREBASE_CONFIG?btn('طباعة أو PDF','print',{},'p'):'')+btn('إكسل','excel',{},self.FIREBASE_CONFIG?'':'p')+(own?btn('نسخ الكشف','copyOwner',{},''):''),b:withB,office:q!=='arrears',per:(own?`<input class="ow" data-s="own" list="owners" value="${h(S.own)}" placeholder="اسم المالك" aria-label="المالك"><datalist id="owners">${[...new Set(bids().flatMap(b=>units(b).map(x=>x[1].o)).filter(Boolean))].sort().map(x=>`<option value="${h(x)}">`).join('')}</datalist>`:'')+(['arrears','trust'].includes(q)?'':pnav(!(fin||q==='compare'),fin||q==='compare'))})};

// ---------- صفحة السجل ----------
const REC={collect:'التحصيل',due:'الصيانة السنوية',contract:'عقود الصيانة',unit:'الوحدات',bld:'العمارات',tx:'الحركات'};let init='';
A.goOwner=({o})=>{S.own=o;S.rep='owner';keep();A.close();if(!dlg.open)A.nav({to:'reports',rep:'owner'})};
A.goDue=({b,u,y})=>{A.close();if(!dlg.open)A.rec({a:'due',b,u,y})};
UI.form=(name,o)=>{
  const c=lastCur||X.cur(),F=dlg.querySelector('form'),ft=F.querySelector('.ft'),H=F.querySelector('h2'),rec=REC[c?.a];dlg._f=F;
  const cl=ft.querySelector('[data-a=close]');cl.textContent='تجاهل';ft.querySelector('.p').after(cl);ft.querySelector('.sp')?.remove();
  dlg.className=rec?'rec':'mod';
  if(rec){
    const p=c.o,S1=document.createElement('div');S1.className='sheet';let stg='',sm='';
    if(c.a==='collect'){const r=row0(p.b,p.u,p.m)||rowFromUnit(D.buildings[p.b].units[p.u]||{})||{},k=calcRow(r,p.b,p.u,p.m),n=!k.paid?0:k.rem?1:k.own>0.001?2:3;stg=['مستحق','جزئي','محصّل','محوّل للمالك'].map((t,i)=>[t,i===n]);const ar=annualRem(p.b,p.u,p.m.slice(0,4));
      sm=(ar?btn(`<b>${kd(ar)}</b><span>صيانة سنوية متبقية</span>`,'goDue',{b:p.b,u:p.u,y:p.m.slice(0,4)},''):'')+(r.o?btn('<b>كشف حساب</b><span>المالك</span>','goOwner',{o:r.o},''):'')}
    if(c.a==='due'){const s=dueSum(D.dues[p.b+'_'+p.y]?.rows?.[p.u]||{});stg=['مستحق','جزئي','مسدد'].map((t,i)=>[t,i===(s.rem||s.arem?s.p||s.a?1:0:2)]);const ow=D.buildings[p.b]?.units?.[p.u]?.o;if(ow)sm=btn('<b>كشف حساب</b><span>المالك</span>','goOwner',{o:ow},'')}
    S1.append(...[...F.childNodes].filter(x=>x!==ft));if(sm)S1.insertAdjacentHTML('afterbegin',`<div class="sm">${sm}</div>`);
    const crumb=document.createElement('div');crumb.className='rc';crumb.innerHTML=`<button type="button" class="lnk" ${at('close')}>${rec}</button><span>${h(name)}</span>`;ft.prepend(crumb);
    F.replaceChildren(ft);if(stg){const d=document.createElement('div');d.className='sbar';d.innerHTML=`<ol>${stg.map(([t,x])=>`<li${x?' aria-current="step"':''}>${t}</li>`).join('')}</ol>`;ft.append(d)}F.append(S1);
  }
  init=JSON.stringify(dlg._val());
};
const close0=A.close;A.close=()=>{if(dlg.open&&dlg._f&&dlg._f===dlg.querySelector('form')&&JSON.stringify(dlg._val())!==init&&!confirm('توجد تغييرات لم تُحفظ. تجاهلها؟'))return;close0()};
dlg.addEventListener('close',()=>{if(!dlg.open)dlg.className=''});
dlg.addEventListener('click',e=>{if(e.target===dlg&&dlg.className==='rec'&&e.clientY<dlg.getBoundingClientRect().top)A.close()});
};
