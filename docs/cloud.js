// طبقة الربط: تعطي app.js نفس الواجهة (claude.use) لكن فوق Firebase، مع الدخول باسم مستخدم وكلمة سر (كلمة السر تُربط بنفس حساب جوجل، فلا تتغير قواعد الحماية).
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
  const google=()=>new firebase.auth.GoogleAuthProvider(),popErr=e=>/closed|cancelled/.test(e.code)?'':'تعذر الدخول ('+e.code+'). اسمح بالنوافذ المنبثقة وحاول مرة أخرى.';
  const OFF='الدخول بكلمة سر غير مفعّل بعد في Firebase. ادخل بحساب جوجل الآن.';
  // اسم المستخدم = البريد، أو الجزء الذي قبل @gmail.com
  const mailOf=s=>{s=s.trim().toLowerCase();return s.includes('@')?s:s+'@gmail.com'};
  const aErr=e=>/operation-not-allowed|admin-restricted/.test(e.code)||/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED/.test(e.message)?OFF:e.code==='auth/too-many-requests'?'محاولات كثيرة. انتظر دقائق ثم حاول مرة أخرى.':e.code==='auth/network-request-failed'?'لا يوجد اتصال بالإنترنت.':e.code==='auth/user-disabled'?'هذا الحساب موقوف.':'اسم المستخدم أو كلمة السر غير صحيحة.';
  function login(note=''){
    const u=el('input',{id:'lu',name:'username',type:'text',dir:'ltr',autocomplete:'username',required:true,spellcheck:false}),p=el('input',{id:'lp',name:'password',type:'password',dir:'ltr',autocomplete:'current-password',required:true}),er=el('p',{className:'er',textContent:note}),b=el('button',{className:'p',textContent:'دخول'});er.setAttribute('role','alert');u.setAttribute('autocapitalize','none');
    const show=el('button',{type:'button',className:'eye',textContent:'إظهار',onclick:()=>{const t=p.type==='password';p.type=t?'text':'password';show.textContent=t?'إخفاء':'إظهار'}});
    const f=el('form',{className:'lg',onsubmit:async e=>{e.preventDefault();er.textContent='';b.disabled=true;b.textContent='جاري الدخول…';try{await auth.signInWithEmailAndPassword(mailOf(u.value),p.value)}catch(x){er.textContent=aErr(x);b.disabled=false;b.textContent='دخول';p.select()}}},
      el('label',{},'اسم المستخدم',u),el('label',{},'كلمة السر',el('span',{className:'pw'},p,show)),er,b,
      el('div',{className:'alt'},el('button',{type:'button',textContent:'نسيت كلمة السر',onclick:async()=>{if(!u.value.trim()){er.textContent='اكتب اسم المستخدم أولاً.';u.focus();return}try{await auth.sendPasswordResetEmail(mailOf(u.value));er.textContent='إذا كان الحساب مسجلاً فستصله رسالة لتغيير كلمة السر.'}catch(x){er.textContent=x.code==='auth/user-not-found'?'إذا كان الحساب مسجلاً فستصله رسالة لتغيير كلمة السر.':x.code==='auth/invalid-email'?'اسم المستخدم غير صحيح.':aErr(x)}}}),
        el('button',{type:'button',textContent:'أول مرة؟ الدخول بحساب جوجل',onclick:()=>auth.signInWithPopup(google()).catch(e=>{er.textContent=popErr(e)})})));
    msg('سجّل الدخول للمتابعة',f);u.focus();
  }
  const hasPw=u=>u.providerData.some(p=>p.providerId==='password');
  // إنشاء كلمة السر أو تغييرها لصاحب الحساب الداخل الآن
  function setPw(done){
    const u=auth.currentUser,old=hasPw(u),d=el('dialog'),a=el('input',{type:'password',dir:'ltr',autocomplete:'new-password',required:true,minLength:8}),z=el('input',{type:'password',dir:'ltr',autocomplete:'new-password',required:true}),er=el('p',{className:'er'}),b=el('button',{className:'p',textContent:'حفظ'});er.setAttribute('role','alert');
    const run=()=>old?u.updatePassword(a.value):u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,a.value));
    const f=el('form',{onsubmit:async e=>{e.preventDefault();if(a.value.length<8){er.textContent='كلمة السر 8 أحرف أو أرقام على الأقل.';return}if(a.value!==z.value){er.textContent='كلمتا السر غير متطابقتين.';return}er.textContent='';b.disabled=true;
      try{try{await run()}catch(x){if(!/requires-recent-login|credential-too-old|user-token-expired/.test(x.code))throw x;await u.reauthenticateWithPopup(google());await run()}d.close();done();alert('تم الحفظ. ادخل المرة القادمة باسم المستخدم: '+u.email.replace(/@gmail\.com$/i,''))}
      catch(x){er.textContent=/operation-not-allowed/.test(x.code)?'فعّل أولاً «Email/Password» من Firebase ثم Authentication ثم Sign-in method.':x.code==='auth/weak-password'||x.code==='auth/password-does-not-meet-requirements'?'كلمة السر ضعيفة، اختر أطول منها.':'تعذر الحفظ ('+x.code+').'}finally{b.disabled=false}}},
      el('h2',{textContent:old?'تغيير كلمة السر':'إنشاء كلمة سر'}),el('p',{className:'mut'},'اسم المستخدم: ',el('bdi',{textContent:u.email.replace(/@gmail\.com$/i,'')})),el('input',{type:'text',autocomplete:'username',value:u.email,hidden:true,readOnly:true}),
      el('label',{},'كلمة السر الجديدة',a),el('label',{},'تأكيد كلمة السر',z),er,el('div',{className:'ft'},b,el('button',{type:'button',textContent:'إغلاق',onclick:()=>d.close()})));
    d.append(f);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  }
  const out=()=>{try{localStorage.removeItem('aqarScan')}catch{}return auth.signOut().then(()=>location.reload())};
  msg('جاري التحميل…');
  auth.onAuthStateChanged(async u=>{
    if(!u)return login();
    const mail=u.email.toLowerCase();
    let owner=false,member=true;
    try{await fs.collection('buildings').limit(1).get()}catch(e){member=e.code!=='permission-denied'}
    if(!member)return msg(`الحساب ${mail} غير مصرح له. اطلب من صاحب البرنامج إضافته.`,el('button',{textContent:'الدخول بحساب آخر',onclick:out}));
    try{await fs.collection('access').limit(1).get();owner=true}catch{}
    gate.hidden=true;gate.replaceChildren();
    const bar=el('div',{className:'acct'},el('span',{textContent:mail}));
    if(owner)window.openUsers=()=>people(fs);
    if(owner)bar.append(el('button',{className:'s',textContent:'المستخدمون',onclick:()=>people(fs)}));
    const pw=el('button',{className:'s'+(hasPw(u)?'':' p'),textContent:hasPw(u)?'كلمة السر':'إنشاء كلمة سر',onclick:()=>setPw(()=>{pw.textContent='كلمة السر';pw.className='s'})});bar.append(pw);
    bar.append(el('button',{className:'s',textContent:'خروج',onclick:out}));
    document.querySelector('.acct')?.remove();document.querySelector('.top .wrap').prepend(bar);
    give(db);
  });
}
async function people(fs){
  const d=el('dialog'),list=el('ul',{className:'al'}),m=el('input',{id:'pm',type:'email',dir:'ltr',required:true,placeholder:'name@gmail.com'}),r=el('select',{id:'pr'},el('option',{value:'edit',textContent:'يعدّل'}),el('option',{value:'view',textContent:'يشاهد فقط'}));
  const load=async()=>{const s=await fs.collection('access').get();list.replaceChildren(...s.docs.map(x=>el('li',{},el('span',{textContent:`${x.id} (${x.data().role==='edit'?'يعدّل':'يشاهد فقط'})`}),el('button',{type:'button',className:'s x',textContent:'إزالة',onclick:async()=>{await x.ref.delete();load()}}))))};
  const f=el('form',{method:'dialog',onsubmit:async e=>{e.preventDefault();try{await fs.doc('access/'+m.value.trim().toLowerCase()).set({role:r.value});m.value='';load()}catch{alert('تعذر الحفظ')}}},
    el('h2',{textContent:'المستخدمون'}),el('p',{className:'mut',textContent:'أضف بريد جوجل لكل زميل وحدد صلاحيته. يدخل أول مرة بحساب جوجل، ثم يضغط «إنشاء كلمة سر» ويدخل بعدها باسم المستخدم وكلمة السر. صاحب البرنامج له كل الصلاحيات دائماً.'}),list,
    el('label',{},'البريد',m),el('label',{},'الصلاحية',r),el('div',{className:'ft'},el('button',{className:'p',textContent:'إضافة'}),el('button',{type:'button',textContent:'إغلاق',onclick:()=>d.close()})));
  d.append(f);d.onclose=()=>d.remove();document.body.append(d);d.showModal();load();
}
}
