// طبقة الربط: تعطي app.js نفس الواجهة (claude.use) لكن فوق Firebase، مع الدخول بحساب جوجل.
{
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const gate=el('div',{id:'gate'}),msg=(t,...k)=>{gate.replaceChildren(el('h1',{textContent:'شركة الراعي جروب العقارية'}),el('p',{textContent:t}),...k);gate.hidden=false};
document.body.append(gate);
const code=e=>Object.assign(new Error(e.message),{code:{'permission-denied':'invalid_argument','resource-exhausted':'quota_exceeded',unauthenticated:'revoked'}[e.code]||'unavailable'});
// Firestore يستبدل الحقل إذا كان الكائن فارغاً، فنحذف الفارغ قبل الدمج
const trim=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined).map(([k,v])=>[k,v&&typeof v==='object'&&!Array.isArray(v)?trim(v):v]).filter(([,v])=>!(v&&typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length)));
// بدون إنترنت تُحفظ الكتابة على الجهاز وتُرفع عند عودة الاتصال؛ لا ننتظرها أكثر من 4 ثوان
const write=p=>{let late=false;return Promise.race([p.catch(e=>{if(late)alert('تعذر رفع آخر تعديل: '+(e.code==='permission-denied'?'ليس لديك صلاحية التعديل':e.message));throw code(e)}),new Promise(r=>setTimeout(()=>{late=true;r()},4000))])};
let give;const dbReady=new Promise(r=>give=r);
window.claude={use:async n=>n==='db'?dbReady:n==='downloads'?{save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data])),a=el('a',{href:u,download:filename});a.click();setTimeout(()=>URL.revokeObjectURL(u),3e4);return{status:'saved'}}}:null};
const cfg=window.FIREBASE_CONFIG;
if(!cfg)msg('لم يُربط البرنامج بقاعدة البيانات بعد.');
else{
  firebase.initializeApp(cfg);const fs=firebase.firestore(),auth=firebase.auth();
  window.__cloudTest?.(fs,auth);
  fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
  const db={collection:c=>({limit:n=>({onSnapshot:(f,g)=>fs.collection(c).limit(n).onSnapshot(f,e=>g(code(e)))})}),
    doc:p=>{const r=fs.doc(p);return{get:()=>r.get().catch(e=>{throw code(e)}),set:d=>write(r.set(d)),update:d=>write(r.set(trim(d),{merge:true})),delete:()=>write(r.delete())}}};
  const signIn=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(!/closed|cancelled/.test(e.code))msg('تعذر الدخول ('+e.code+'). اسمح بالنوافذ المنبثقة وحاول مرة أخرى.',inBtn())});
  const inBtn=()=>el('button',{className:'p',textContent:'الدخول بحساب جوجل',onclick:signIn});
  const out=()=>auth.signOut().then(()=>location.reload());
  msg('جاري التحميل…');
  auth.onAuthStateChanged(async u=>{
    if(!u)return msg('سجّل الدخول بالحساب المصرح له.',inBtn());
    const mail=u.email.toLowerCase();
    let owner=false,member=true;
    try{await fs.collection('buildings').limit(1).get()}catch(e){member=e.code!=='permission-denied'}
    if(!member)return msg(`الحساب ${mail} غير مصرح له. اطلب من صاحب البرنامج إضافته.`,el('button',{textContent:'الدخول بحساب آخر',onclick:out}));
    try{await fs.collection('access').limit(1).get();owner=true}catch{}
    gate.hidden=true;
    const bar=el('div',{className:'acct'},el('span',{textContent:mail}));
    if(owner)window.openUsers=()=>people(fs);
    if(owner)bar.append(el('button',{className:'s',textContent:'المستخدمون',onclick:()=>people(fs)}));
    bar.append(el('button',{className:'s',textContent:'خروج',onclick:out}));
    document.querySelector('.acct')?.remove();document.querySelector('.top .wrap').prepend(bar);
    give(db);
  });
}
async function people(fs){
  const d=el('dialog'),list=el('ul',{className:'al'}),m=el('input',{id:'pm',type:'email',dir:'ltr',required:true,placeholder:'name@gmail.com'}),r=el('select',{id:'pr'},el('option',{value:'edit',textContent:'يعدّل'}),el('option',{value:'view',textContent:'يشاهد فقط'}));
  const load=async()=>{const s=await fs.collection('access').get();list.replaceChildren(...s.docs.map(x=>el('li',{},el('span',{textContent:`${x.id} (${x.data().role==='edit'?'يعدّل':'يشاهد فقط'})`}),el('button',{type:'button',className:'s x',textContent:'إزالة',onclick:async()=>{await x.ref.delete();load()}}))))};
  const f=el('form',{method:'dialog',onsubmit:async e=>{e.preventDefault();try{await fs.doc('access/'+m.value.trim().toLowerCase()).set({role:r.value});m.value='';load()}catch{alert('تعذر الحفظ')}}},
    el('h2',{textContent:'المستخدمون'}),el('p',{className:'mut',textContent:'أضف حساب جوجل لكل زميل وحدد صلاحيته. صاحب البرنامج له كل الصلاحيات دائماً.'}),list,
    el('label',{},'البريد',m),el('label',{},'الصلاحية',r),el('div',{className:'ft'},el('button',{className:'p',textContent:'إضافة'}),el('button',{type:'button',textContent:'إغلاق',onclick:()=>d.close()})));
  d.append(f);d.onclose=()=>d.remove();document.body.append(d);d.showModal();load();
}
}
