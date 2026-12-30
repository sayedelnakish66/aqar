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
  // محتوى المرفقات: نص base64 مقسم على مستندات blobs/<الملف>_<رقم>، لأن حد المستند 1 ميجا. الخطة المجانية لا تشمل Storage
  const CH=9e5,ferr=e=>({ui:e.code==='permission-denied'?'رفض Firebase المرفقات: تأكد من نشر قواعد الحماية الجديدة، وأن صلاحيتك «يعدّل».':e.code==='resource-exhausted'?'وصلت لحد الاستخدام المجاني اليوم. حاول غداً.':e.ui||'تعذر الاتصال. حاول مرة أخرى.'});
  const online=()=>{if(!navigator.onLine)throw{ui:'المرفقات تحتاج اتصالاً بالإنترنت.'}},lim=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({ui:'الاتصال بطيء ولم يكتمل النقل. حاول مرة أخرى.'}),60000))]);
  const bl=(i,n)=>fs.doc(`blobs/${i}_${n}`);
  window.FILES={
    put:async(i,s)=>{try{online();const n=Math.ceil(s.length/CH);for(let k=0;k<n;k++)await lim(bl(i,k).set({s:s.slice(k*CH,(k+1)*CH)}));return n}catch(e){throw ferr(e)}},
    get:async(i,n)=>{try{const L=await lim(Promise.all(Array.from({length:n},(_,k)=>bl(i,k).get())));if(L.some(x=>!x.exists))throw{ui:'محتوى هذا المرفق غير موجود.'};return L.map(x=>x.data().s).join('')}catch(e){throw ferr(e)}},
    del:async(i,n)=>{for(let k=0;k<n;k++)await bl(i,k).delete().catch(()=>{})},
    all:async()=>{try{online();const q=await lim(fs.collection('blobs').get({source:'server'}));return Object.fromEntries(q.docs.map(d=>['blobs/'+d.id,d.data()]))}catch(e){throw ferr(e)}},
  };
  // قراءة صور الدفتر عبر Firebase AI Logic (Gemini Developer API، الخطة المجانية). FAST للقراءة العادية، وFINE لإعادة قراءة صورة صعبة، وكل منهما بديل للآخر
  const FAST='gemini-3.5-flash-lite',FINE='gemini-3.8-flash';
  window.askAI=async({prompt,image,schema,model,fine})=>{
    if(!navigator.onLine)throw{ui:'القراءة تحتاج اتصالاً بالإنترنت.'};
    const token=await auth.currentUser.getIdToken(),body=JSON.stringify({contents:[{role:'user',parts:[{text:prompt},{inlineData:{mimeType:'image/jpeg',data:image.split(',')[1]}}]}],generationConfig:{responseMimeType:'application/json',responseSchema:schema}});
    let last;const first=fine?FINE:model||FAST,list=fine?[FINE,FAST]:[first,first,first,FAST,FINE].filter((m,i)=>i<3||m!==first);
    for(const [i,m] of list.entries()){
      if(i&&m===list[i-1]){if(![429,500,503].includes(last[0]))continue;await new Promise(r=>setTimeout(r,1500*i))}
      let r;try{r=await fetch(`https://firebasevertexai.googleapis.com/v1beta/projects/${cfg.projectId}/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':cfg.apiKey,'X-Firebase-Appid':cfg.appId||'',Authorization:'Firebase '+token},body,signal:AbortSignal.timeout(m===FINE?75000:35000)})}catch(e){last=[0,e.name==='TimeoutError'?'تأخر الرد':'انقطع الاتصال'];continue}
      const j=await r.json().catch(()=>({}));
      if(r.ok){const c=j.candidates?.[0],t=(c?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');try{return{...JSON.parse(t),backup:!!fine&&m!==FINE}}catch{throw{ui:c?.finishReason==='MAX_TOKENS'?'الصفحة فيها سطور كثيرة. صوّر نصفها ثم النصف الآخر.':'لم تكتمل القراءة. حاول مرة أخرى أو صوّر الصفحة أوضح.'}}}
      last=[r.status,j.error?.message||''];
      if(/app ?check/i.test(last[1]))throw{ui:'رفض Firebase الطلب بسبب App Check. من App Check ثم APIs اجعل Firebase AI Logic على Unenforced، وانتظر حتى 15 دقيقة ثم حاول مرة أخرى.'};
      if(r.status===401||r.status===403)throw{ui:'خدمة قراءة الصور غير مفعّلة في Firebase. افتح AI Logic في مشروعك واضغط Get started واختر Gemini Developer API. ('+last.join(' ').slice(0,160)+')'};
    }
    throw{ui:last[0]===429?'وصلت لحد الاستخدام المجاني أو الخدمة مزدحمة الآن. انتظر دقيقة وحاول مرة أخرى.':'تعذرت القراءة ('+last.join(' ').slice(0,160)+').'};
  };
  const signIn=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>{if(!/closed|cancelled/.test(e.code))msg('تعذر الدخول ('+e.code+'). اسمح بالنوافذ المنبثقة وحاول مرة أخرى.',inBtn())});
  const inBtn=()=>el('button',{className:'p',textContent:'الدخول بحساب جوجل',onclick:signIn});
  const out=()=>{try{localStorage.removeItem('aqarScan')}catch{}return auth.signOut().then(()=>location.reload())};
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
