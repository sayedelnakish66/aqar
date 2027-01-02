// الحسابات فقط: لا يوجد هنا أي تعامل مع الشاشة. كل مبلغ بالدينار الكويتي.
// D = نسخة البيانات الحية. كل عمارة لها مستند شهري months/<عمارة>_<سنة-شهر> فيه rows (الوحدات) و tx (المصروفات وغيرها).
const D={buildings:{},months:{},dues:{},contracts:{},meta:{}};
const r3=x=>Math.round((+x||0)*1000)/1000;
const ents=o=>Object.entries(o||{}).filter(e=>e[1]!=null);
const mkey=(b,m)=>b+'_'+m;
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const mname=m=>MN[+m.slice(5)-1]+' '+m.slice(0,4);
const madd=(m,n)=>{const t=+m.slice(0,4)*12+ +m.slice(5)-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
// أنواع المصروفات الأساسية: [الاسم، زر سريع لِـ b عمارة / o مكتب]. الاسم والإخفاء والإضافة من صفحة الإعدادات (meta/settings.cats)
const CAT={},CAT0={water:'تنكر الماء',guard:'معاش الحارس',elec:'كهرباء وماء',ac:'صيانة التكييف',lift:'صيانة المصاعد',repair:'تصليحات',fire:'صيانة المطافي',cam:'كاميرات',gov:'بلدية ورسوم',misc:'نثريات',
  stat:'قرطاسية',sal:'معاشات المكتب',rentoff:'إيجار المكتب',tel:'هاتف وإنترنت',other:'أخرى'};
const QUICK0={water:'b',guard:'b',elec:'b',ac:'b',lift:'b',fire:'b',repair:'b',misc:'bo',stat:'o',sal:'o',rentoff:'o',tel:'o'};
const cfg=()=>D.meta.settings||{};
const catAll=()=>{const c=cfg().cats||{};return[...new Set([...Object.keys(CAT0),...Object.keys(c).filter(k=>c[k])])].map(k=>({k,n:c[k]?.n||CAT0[k]||k,off:!!c[k]?.off,q:c[k]?.q??QUICK0[k]??'',del:!!c[k]?.del}))};
const catInfo=()=>catAll().filter(x=>!x.del); // الحساب المحذوف يبقى اسمه لو بقيت عليه حركة
// الحساب الذي دُمج فيه k: مصروفات العقود الجديدة تذهب إليه
const catTo=k=>{const c=cfg().cats||{};for(let i=0;i<9&&c[k]?.del&&c[k].to;i++)k=c[k].to;return k};
// حسابات الإيرادات الأخرى (غير التحصيل والصيانة). الحركة بلا حساب تدخل «إيرادات أخرى»
const INC={},INC0={sale:'عمولة بيع',lease:'عمولة تأجير',inc:'إيرادات أخرى'},incOf=t=>t.cat||'inc';
const incAll=()=>{const c=cfg().icats||{};return[...new Set([...Object.keys(INC0),...Object.keys(c).filter(k=>c[k])])].map(k=>({k,n:c[k]?.n||INC0[k]||k,off:!!c[k]?.off,del:!!c[k]?.del}))};
const incInfo=()=>incAll().filter(x=>!x.del);
// المسحوبات: صادر من الخزينة لشخص. w = رقم الشريك أو x لغيره
const isDraw=t=>t.k==='out'&&(!!t.w||/خارج البرنامج/.test(t.s||''));
// أسماء الحسابات التلقائية تُعدّل من الإعدادات cfg().rev
const REV0={com:'عمولات تحصيل إيجار الشقق',mnt:'إيراد الصيانة الشهرية',ann:'إيراد الصيانة السنوية',ac:'إيراد صيانة التكييف',wat:'إيراد الماء الخارجي',inc:'إيرادات أخرى'},REV={...REV0};
const AUTO=['com','mnt','ann','ac','wat'];
let memo={},payIdx=null,jeM=null;
function dirty(){memo={};payIdx=null;jeM=null;for(const c of catAll())CAT[c.k]=c.n;for(const c of incAll())INC[c.k]=c.n;for(const k in REV0)REV[k]=k==='inc'?INC.inc:cfg().rev?.[k]||REV0[k];for(const k of AUTO)INC[k]=REV[k]}
// دفعات الصيانة السنوية مفهرسة حسب شهر الإثبات
function pays(b,m){
  if(!payIdx){payIdx={};for(const [,d] of ents(D.dues))for(const [u,r] of ents(d.rows))for(const [id,p] of ents(r.pays))(payIdx[mkey(d.b,p.m)]??=[]).push({u,id,y:d.y,...p})}
  return payIdx[mkey(b,m)]||[];
}
// صف وحدة في شهر: يُخصم من المحصل العمولة ثم الماء ثم الصيانة، والباقي للمالك
function calcRow(r,b,u,m){
  const due=r3((+r.prev||0)+(+r.rent||+r.mnt||0)),paid=r3(r.paid);
  let left=paid;const take=v=>{const t=Math.max(0,Math.min(left,+v||0));left=r3(left-t);return t};
  const com=take(r.com),wat=take(r.wat),mnt=take(r.mnt);
  const via=r3(pays(b,m).filter(p=>p.u===u&&p.via==='rent').reduce((s,p)=>s+p.a,0));
  const pay=r3(left-via),out=r3(r.out);
  return{due,paid,rem:r3(Math.max(0,due-paid)),com,wat,mnt,via,pay,out,own:r3(pay-out)};
}
// ---------- الفترة الحرة ----------
// حيث يُقبل شهر «2026-01» يُقبل أيضاً رمز فترة «r:من:إلى:الأساس». الأساس d = تاريخ الدفع الفعلي، m = الشهر الذي تخصه الحركة.
// حركة بلا تاريخ تُحسب في آخر يوم من شهرها.
const isR=m=>m[0]==='r',rtok=(a,z,k='d')=>`r:${a}:${z}:${k}`,rget=t=>{const[,a,z,k]=t.split(':');return{a,z,k}};
const mend=m=>m+'-'+new Date(+m.slice(0,4),+m.slice(5),0).getDate();
const dadd=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const dkey=(d,m,k)=>!d?mend(m):k!=='m'?d:d<m+'-01'?m+'-01':d>mend(m)?mend(m):d;
const over=(m,t)=>m+'-01'<=t.z&&mend(m)>=t.a;
// هل الحركة (شهرها m وتاريخها d) داخل الفترة P؟ P قائمة شهور أو رموز فترات
const inP=(P,m,d)=>P.some(p=>{if(!isR(p))return p===m;const t=rget(p),x=dkey(d,m,t.k);return x>=t.a&&x<=t.z});
// طريقة تحصيل الإيجار: r.way على صف الشهر
const WAY={cash:'كاش',link:'لينك',chq:'شيك',bank:'تحويل بنكي',other:'أخرى'},wayN=r=>WAY[r.way]||'';
const rowOf=(b,u,m)=>D.months[mkey(b,m)]?.rows?.[u];
const payD=(b,p)=>p.via==='rent'&&rowOf(b,p.u,p.m)?rowOf(b,p.u,p.m).pd:p.d; // المخصوم من الإيجار يتبع تاريخ تحصيل الإيجار
// صف الوحدة كما يظهر داخل الفترة: المقبوض والمحول بتاريخهما، والمتبقي كما هو في آخر يوم من الفترة
function rowIn(r,b,u,m,tok){
  const c=calcRow(r,b,u,m);if(!isR(tok))return m===tok?c:null;
  const t=rget(tok),pk=dkey(r.pd,m,t.k),ok=dkey(r.od||r.pd,m,t.k),pi=pk>=t.a&&pk<=t.z,oi=ok>=t.a&&ok<=t.z,ov=over(m,t);
  if(!ov&&!(pi&&(c.paid||c.via))&&!(oi&&c.out))return null;
  const o={due:ov?c.due:0,rem:ov?r3(Math.max(0,c.due-(pk<=t.z?c.paid:0))):0,out:oi?c.out:0};for(const f of['paid','com','wat','mnt','via','pay'])o[f]=pi?c[f]:0;
  o.own=r3((pk<=t.z?c.pay:0)-(ok<=t.z?c.out:0));return o;
}
// كشف وحدات عمارة لفترة: [الوحدة، الصف، الحساب، الشهر]
function rowsFor(b,P){
  const o=[],ord=u=>D.buildings[b]?.units?.[u]?.i??999;
  for(const p of P)for(const d of isR(p)?ents(D.months).map(e=>e[1]).filter(d=>d.b===b).sort((x,y)=>x.m<y.m?-1:1):[D.months[mkey(b,p)]])
    for(const [u,r] of ents(d?.rows).sort((x,y)=>ord(x[0])-ord(y[0]))){const c=rowIn(r,b,u,d.m,p);if(c)o.push([u,r,c,d.m])}
  return o;
}
function calcRange(b,tok){
  const s={com:0,mnt:0,ann:0,ac:0,wat:0,inc:0,exp:0,due:0,paid:0,rem:0,pay:0,out:0,own:0,ownP:0,ownN:0,cashAnn:0,min:0,mout:0,cats:{},ics:{},cnt:0,ok:0},P=[tok];
  for(const [,,c] of rowsFor(b,P)){for(const f of['com','mnt','wat','due','paid','rem','pay','out','own'])s[f]+=c[f];s[c.own>0?'ownP':'ownN']+=Math.abs(c.own);if(c.due){s.cnt++;if(!c.rem)s.ok++}}
  pays(b,'');for(const k in payIdx){const p0=payIdx[k][0];if(k!==mkey(b,p0.m))continue;for(const p of payIdx[k]){if(!inP(P,p.m,payD(b,p)))continue;
    s[p.k==='ac'?'ac':'ann']+=p.a;if(p.via!=='rent')s.cashAnn+=p.a;else if(!rowOf(b,p.u,p.m)){s.own-=p.a;s.pay-=p.a;s.ownN+=p.a}}}
  for(const [,d] of ents(D.months))if(d.b===b)for(const [,t] of ents(d.tx))if(inP(P,d.m,t.d))addTx(s,t);
  addJe(s,b,P);return total(s);
}
function addTx(s,t){const a=+t.a||0;
  if(t.k==='exp'){s.exp+=a;s.cats[t.cat||'other']=(s.cats[t.cat||'other']||0)+a}
  else if(t.k==='inc'&&AUTO.includes(t.cat)){s[t.cat]+=a;s['m_'+t.cat]=(s['m_'+t.cat]||0)+a;s.man=(s.man||0)+a} // إيراد يدوي على حساب تلقائي
  else if(t.k==='inc'){s.inc+=a;s.ics[incOf(t)]=(s.ics[incOf(t)]||0)+a}else if(t.k==='in')s.min+=a;else if(t.k==='out')s.mout+=a}
function total(s){
  s.rev=s.com+s.mnt+s.ann+s.ac+s.wat+s.inc;s.net=s.rev-s.exp;
  s.cash=s.paid+s.cashAnn+s.inc+(s.man||0)+(s.jc||0)+s.min-s.exp-s.out-s.mout;
  for(const f in s)if(typeof s[f]==='number')s[f]=r3(s[f]);
  return s;
}
function calcMonth(b,m){
  const k=mkey(b,m);if(memo[k])return memo[k];if(isR(m))return memo[k]=calcRange(b,m);
  const d=D.months[k]||{},s={com:0,mnt:0,ann:0,ac:0,wat:0,inc:0,exp:0,due:0,paid:0,rem:0,pay:0,out:0,own:0,ownP:0,ownN:0,cashAnn:0,min:0,mout:0,cats:{},ics:{},cnt:0,ok:0};
  for(const [u,r] of ents(d.rows)){const c=calcRow(r,b,u,m);for(const f of['com','mnt','wat','due','paid','rem','pay','out','own'])s[f]+=c[f];s[c.own>0?'ownP':'ownN']+=Math.abs(c.own);if(c.due){s.cnt++;if(!c.rem)s.ok++}}
  for(const p of pays(b,m)){s[p.k==='ac'?'ac':'ann']+=p.a;if(p.via!=='rent')s.cashAnn+=p.a;
    else if(!d.rows?.[p.u]){s.own-=p.a;s.pay-=p.a;s.ownN+=p.a}}
  for(const [,t] of ents(d.tx))addTx(s,t);
  addJe(s,b,[m]);return memo[k]=total(s);
}
function sum(bs,ms){
  const t={cats:{},ics:{}};
  for(const b of bs)for(const m of ms){const c=calcMonth(b,m);for(const f in c)if(f==='cats'||f==='ics')for(const k in c[f])t[f][k]=r3((t[f][k]||0)+c[f][k]);else t[f]=r3((t[f]||0)+c[f])}
  return t;
}
const allMonths=()=>{const s=new Set();for(const [,d] of ents(D.months))s.add(d.m);for(const [,d] of ents(D.dues))for(const [,r] of ents(d.rows))for(const [,p] of ents(r.pays))s.add(p.m);for(const j of jes())s.add(j.m);return[...s].sort()};
const bids=()=>ents(D.buildings).sort((a,b)=>(a[1].i||0)-(b[1].i||0)).map(e=>e[0]);
const bname=b=>b==='office'?(D.meta.settings?.office||'المكتب'):D.buildings[b]?.name||b;
const opening=b=>+(b==='office'?D.meta.settings?.open:D.buildings[b]?.open)||0;
// الرصيد الحالي = الافتتاحي + كل المقبوض − كل المصروف والمحول للملاك
function balance(b){const s=sum([b],allMonths());return{cash:r3(opening(b)+(s.cash||0)),own:s.own||0}}
// عقود المطافي شكلية: لا دفعات لها، والمهم تاريخ انتهائها. الدفعات بلا موعد في الآخر
const insts=c=>c.type==='fire'?[]:ents(c.inst).sort((x,y)=>(x[1].due||'9')<(y[1].due||'9')?-1:1);
const units=b=>ents(D.buildings[b]?.units).sort((a,c)=>(a[1].i||0)-(c[1].i||0));
// ---------- تاريخ الوحدة ----------
// الحقول المسجلة على الوحدة هي الأحدث. كل تغيير يحفظ في x.h: من أي شهر يسري (from) وما كانت عليه القيم قبله (was)
const HK=['use','o','ph','bd','t','tp','rent','com','mnt','wat'],HN=new Set(['rent','com','mnt','wat']);
const same=(a,b)=>(a||'')===(b||'');
function unitAt(x,m){
  const L=ents(x?.h).filter(([,e])=>e.from>m).sort((a,b)=>a[1].from!==b[1].from?(a[1].from<b[1].from?1:-1):a[0]<b[0]?1:-1);
  if(!L.length)return x;const o={...x};for(const [,e] of L)for(const [k,v] of ents(e.was))o[k]=v;return o;
}
// مالك الوحدة في شهر m منذ متى: تاريخ الشراء إن سُجل، وإلا شهر تغيير الاسم
function since(x,m){const z=unitAt(x,m);if(!z?.o)return'';if(z.bd)return z.bd;return ents(x.h).filter(([,e])=>e.from<=m&&e.was?.o!=null).map(([,e])=>e.from).sort().pop()||''}
// صفوف شهر جديد: بيانات الوحدة كما تسري فيه، وأسماء الشهر السابق ما لم يُسجل تغيير
function openRows(b,m){
  const rows={},p=D.months[mkey(b,madd(m,-1))]?.rows||{};
  for(const [u,x] of units(b)){const w=rowFromUnit(unitAt(x,m));if(!w)continue;
    for(const f of['t','o'])if(p[u]?.[f]&&!ents(x.h).some(([,e])=>e.from===m&&e.was?.[f]!=null))w[f]=p[u][f];rows[u]=w}
  return rows;
}
// تغيير بيانات وحدة ابتداءً من شهر from (أو 'fix' = تصحيح اسم في كل الشهور). يرجع ما يُحفظ على الوحدة وعلى الشهور المفتوحة
function changeUnit(b,u,old,n,from,id){
  const fix=from==='fix',ko=!same(n.o,old.o),kt=!same(n.t,old.t),K=HK.filter(k=>!same(n[k],old[k])&&(!['ph','bd'].includes(k)||ko)&&(k!=='tp'||kt)),h={},months={};let kept=0;
  if(K.length&&!fix){
    const base=unitAt(old,madd(from,-1)),was={};for(const k of K)was[k]=base[k]??(HN.has(k)?0:'');
    for(const [i,e] of ents(old.h))if(e.from>=from){const ks=ents(e.was).map(x=>x[0]);if(ks.every(k=>K.includes(k)))h[i]=null;else if(ks.some(k=>K.includes(k)))h[i]={was:Object.fromEntries(ks.filter(k=>K.includes(k)).map(k=>[k,null]))}}
    h[id]={from,was};
  }
  if(fix)for(const [i,e] of ents(old.h)){const w={};for(const f of['t','o'])if(K.includes(f)&&e.was?.[f]&&e.was[f]===old[f])w[f]=n[f];if(Object.keys(w).length)h[i]={was:w}}
  const hh={...old.h};for(const i in h)hh[i]=h[i]&&hh[i]?{...hh[i],was:{...hh[i].was,...h[i].was}}:h[i];
  const x={...old,...n,h:hh},amt=K.some(k=>HN.has(k)||k==='use');
  for(const [,d] of ents(D.months))if(d.b===b&&ents(d.rows).length&&(fix||d.m>=from)){
    const w=d.rows[u],p={};
    if(fix){if(!w)continue;for(const f of['t','o'])if(K.includes(f)&&same(w[f],old[f]))p[f]=n[f]||''}
    else{
      const z=unitAt(x,d.m),nr=rowFromUnit(z);
      if(!w){if(nr&&amt)months[d.m]=nr;continue}
      for(const f of['t','o'])if(K.includes(f))p[f]=z[f]||'';
      if(+w.paid||+w.out){if(amt)kept++}
      else{if(!nr&&amt&&!+w.prev){months[d.m]=null;continue}if(amt)for(const f of HN)p[f]=nr?nr[f]:0;if((nr?.p||null)!==(w.p||null))p.p=nr?.p||null}
    }
    if(Object.keys(p).length)months[d.m]=p;
  }
  return{unit:{...n,...(Object.keys(h).length?{h}:{})},months,kept,K};
}
function rowFromUnit(x){
  const m=x.use==='managed';if(!(m&&+x.rent)&&!+x.mnt)return null;
  const r={rent:m?+x.rent||0:0,com:m?+x.com||0:0,wat:m?+x.wat||0:0,mnt:+x.mnt||0,paid:0,out:0,t:x.t||'',o:x.o||''};
  return r;
}
function arrears(){ // كل متبقٍ: إيجار أو صيانة شهرية، وصيانة سنوية مستحقة
  const o=[],t=new Date(),now=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0');
  for(const [,d] of ents(D.months))if(d.m<=now)for(const [u,r] of ents(d.rows)){const c=calcRow(r,d.b,u,d.m);if(c.rem)o.push({b:d.b,u,m:d.m,k:+r.rent?'إيجار':'صيانة شهرية',a:c.rem,who:+r.rent?r.t||r.o:r.o||r.t})}
  return o;
}
const dueSum=r=>{let p=0,a=0;for(const [,x] of ents(r.pays))x.k==='ac'?a+=x.a:p+=x.a;return{p:r3(p),a:r3(a),rem:r3(Math.max(0,(+r.due||0)-p)),arem:r3(Math.max(0,(+r.ac||0)-a))}};
// تاريخ آخر سداد: اليوم إن سُجل، وإلا اسم الشهر الذي سُجلت فيه الدفعة
const lastPay=(b,u,r,ac)=>{const L=ents(r.pays).map(e=>e[1]).filter(p=>(p.k==='ac')===!!ac&&p.a).map(p=>{const d=payD(b,{...p,u})||'';return[d||mend(p.m),d||mname(p.m)]}).sort((x,y)=>x[0]<y[0]?-1:1);return{t:L.pop()?.[1]||'',more:L.length}};
// ---------- قيود اليومية ----------
// meta/journal.e = {رقم: {no, d تاريخ, b العمارة أو المكتب, s بيان, n ملاحظات, L: {سطر: {k حساب, dr, cr, s بيان السطر، وفارغ يعني بيان القيد}}}}
// الحسابات: e: مصروف، r: إيراد، x:cash، x:draw المسحوبات، p: جاري شريك، x:re أرباح موزعة، x:eq تسويات افتتاحية
const incTo=k=>{const c=cfg().icats||{};for(let i=0;i<9&&c[k]?.del&&c[k].to;i++)k=c[k].to;return k};
const jeKey=k=>k.startsWith('e:')?'e:'+catTo(k.slice(2)):k==='r:inc'||k.startsWith('r:i_')?(q=>q==='inc'||AUTO.includes(q)?'r:'+q:'r:i_'+q)(incTo(k==='r:inc'?'inc':k.slice(4))):k;
const jes=()=>jeM??=ents(D.meta.journal?.e).map(([id,x])=>{const lines=ents(x.L).sort((a,b)=>a[0]<b[0]?-1:1).map(([,l])=>({k:jeKey(l.k),dr:+l.dr||0,cr:+l.cr||0,s:l.s||x.s||''}));return{id,...x,s:x.s||lines[0]?.s||'',m:x.d.slice(0,7),lines}}).sort((a,b)=>a.d!==b.d?(a.d<b.d?-1:1):(a.no||0)-(b.no||0));
// أثر القيود على أرقام العمارة. jc يعادل ما يدخل معادلة النقدية وليس نقدية (الإيراد التلقائي لا يدخلها) حتى لا يتغير رصيد الخزينة إلا بسطر الخزينة
function addJe(s,b,P){for(const j of jes())if(j.b===b&&inP(P,j.m,j.d))for(const {k,dr,cr} of j.lines){const t=k.slice(2),a=dr-cr,z=(f,v)=>s[f]=(s[f]||0)+v;
  if(k[0]==='e'){s.exp+=a;s.cats[t]=(s.cats[t]||0)+a;z('jc',a)}
  else if(k[0]==='r'){if(AUTO.includes(t)){s[t]-=a;z('m_'+t,-a)}else{const c=t.replace(/^i_/,'');s.inc-=a;s.ics[c]=(s.ics[c]||0)-a;z('jc',a)}}
  else if(k==='x:cash')z('jc',a);else if(k==='x:draw')z('jdr',-a);else if(k==='x:re')z('jre',-a);else if(k==='x:eq')z('jeq',-a);else if(k[0]==='p')z('jp_'+t,-a)}}
// شركاء المكتب ونسبهم من صافي النشاط (كل العمارات والمكتب). الأسماء في cfg().ptn، والنسب في meta/partners لأن الإعدادات يقرؤها كل مستخدم
const ptn=()=>ents(cfg().ptn).map(([k,x])=>({k,n:x.n,p:+(x.p??D.meta.partners?.p?.[k])||0})).sort((a,b)=>a.k<b.k?-1:1);
const share=(net,L=ptn())=>L.map(x=>r3((net||0)*x.p/100));
// القوائم المالية على الأساس النقدي: الإيراد يُثبت عند تحصيله والمصروف في الشهر الذي يخصه
const D0='1900-01-01';
const before=m=>{if(!isR(m))return allMonths().filter(x=>x<m);const t=rget(m);return[rtok(D0,dadd(t.a,-1),t.k)]};
const upto=m=>{if(!isR(m))return allMonths().filter(x=>x<=m);const t=rget(m);return[rtok(D0,t.z,t.k)]};
const ytd=m=>{if(!isR(m))return upto(m).filter(x=>x>=m.slice(0,4)+'-01');const t=rget(m);return[rtok(t.z.slice(0,4)+'-01-01',t.z,t.k)]}; // من أول السنة حتى نهاية m
const openSum=bs=>r3(bs.reduce((s,b)=>s+opening(b),0));
const ytd0=m=>isR(m)?rtok(rget(m).z.slice(0,4)+'-01-01',rget(m).z,rget(m).k):m.slice(0,4)+'-01';
function position(bs,end){ // المركز المالي في نهاية شهر end. الأصول = الالتزامات + حقوق المكتب دائماً
  const all=sum(bs,upto(end)),old=sum(bs,before(ytd0(end))),z=k=>all[k]||0,open=openSum(bs);
  const p={open,cash:r3(open+z('cash')),adv:z('ownN'),trust:z('ownP'),old:old.net||0,cur:r3(z('net')-(old.net||0)),mv:r3(z('min')-z('mout')+z('jdr')),re:z('jre'),eq:z('jeq'),pt:Object.fromEntries(ptn().map(x=>[x.k,z('jp_'+x.k)])),rem:z('rem')};
  p.assets=r3(p.cash+p.adv);p.equity=r3(p.open+p.old+p.cur+p.mv+p.re+p.eq+Object.values(p.pt).reduce((s,x)=>s+x,0));p.total=r3(p.trust+p.equity);return p;
}
// ---------- ملاحظات ملفات الإكسل ----------
// هل انتهى سبب الملاحظة؟ تُراجع على البيانات الحالية: إما عُدّل تحصيل كل شهورها، أو لم يعد الفرق موجوداً، أو كانت للعلم وصُححت عند الاستيراد
const NFX=new Set(['paid','out','rent','com','mnt','wat','pd','od','prev']);
function noteU(n){return units(n.b).find(([,x])=>String(x.no).trim()===String(n.u||'').trim())?.[0]}
function noteDone(n){
  const t=n.t||'',b=n.b,u=noteU(n),x=u&&D.buildings[b].units[u],ms=n.ms||[],R=u?ms.map(m=>[m,rowOf(b,u,m)]).filter(e=>e[1]):[],C=R.map(([m,r])=>calcRow(r,b,u,m)),all=f=>C.length>0&&C.length===ms.length&&C.every(f),z0=v=>Math.abs(v)<.001;
  if(R.length&&R.length===ms.length&&R.every(([m])=>ents(D.months[mkey(b,m)].log).some(([,e])=>(e.i||[]).some(i=>i.k==='edit'&&(i.p===`rows.${u}`)&&(i.c||[]).some(c=>NFX.has(c.f))))))return true;
  const y=+(t.match(/صيانة (20\d\d):/)?.[1]||2026),due=u&&D.dues[b+'_'+y]?.rows?.[u];let m;
  if(/^(تاريخ مكتوب خطأ|سنة غير منطقية|تواريخ مكتوبة بسنة خطأ|تاريخ مصروف|رقم الوحدة في كشف الشهر|في صفحة الإيرادات بيانات البنود مزاحة|مجموع عمود)/.test(t))return true;
  if(/^اسم المالك فارغ/.test(t))return!!x?.o;
  if(m=t.match(/^المالك في كشف الإيجارات «(.+?)»/))return!!x&&(x.o||'').trim()!==m[1].trim();
  if(/^المستحق \d+ والمحصل/.test(t))return all(c=>!c.rem&&c.paid<=c.due);
  if(/^الصيانة السنوية المحصلة/.test(t))return!!due&&dueSum(due).p<=(+due.due||0);
  if(/^صيانة 20\d\d: المحصل/.test(t))return!!due&&!dueSum(due).rem;
  if(m=t.match(/^الصيانة المحصلة \d+ والمقررة \d+؛ سُجّل المستحق (\d+)/))return!!due&&+due.due!==+m[1];
  if(/غير محصل|^سدد \d+|رسم ماء/.test(t))return all(c=>!c.rem);
  if(/^محصّل \d+ وغير مُدرج|لم يُحوّل للمالك|#REF!/.test(t))return all(c=>z0(c.own));
  if(/عمولة ولا صيانة|لم تُسجّل عمولة/.test(t))return all(c=>c.com>0);
  if(m=t.match(/في الإكسل (-?\d+) والمحسوب \d+/))return all(c=>z0(c.own)&&(c.out===+m[1]||r3(c.out+c.via)===+m[1]));
  if(/المحصل فارغ|المحصل فارغة/.test(t))return all(c=>!c.paid);
  if(m=t.match(/^تاريخ (التحصيل|التحويل) (\d+)\/(\d+)\/(\d+) بعيد/)){const d=`${m[4]}-${m[3].padStart(2,'0')}-${m[2].padStart(2,'0')}`;return R.length>0&&R.every(([,r])=>(m[1]==='التحصيل'?r.pd:r.od)!==d)}
  if(/الباقي 2100/.test(t))return opening(b)!==0;
  return false}
if(typeof module!=='undefined')module.exports={unitAt,since,openRows,changeUnit,units,D,rtok,mend,dadd,before,upto,ytd,ents,rowsFor,payD,openSum,calcMonth,sum,balance,arrears,dirty,bids,position,sum};
