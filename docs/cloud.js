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
  // المستخدم المحدد بعمارات: استعلام لكل عمارة ثم دمج النتائج. والقسم الممنوع لا يُطلب من الخادم أصلاً
  const readable=c=>{const P=window.PERM;if(!P)return true;const s=(...t)=>t.some(k=>(P.tabs[k]||'no')!=='no'),e=(...t)=>t.some(k=>P.tabs[k]==='edit');
    return{months:s('home','rent','money','reports')||e('setup','contracts'),dues:s('home','rent','annual','reports')||e('setup'),contracts:s('contracts')}[c]??true};
  const listen=(c,n,f,g)=>{const none=()=>setTimeout(()=>f({docs:[],empty:true,metadata:{fromCache:false}}),0),B=window.PERM?.b;if(!readable(c))return none();
    // قواعد الحماية تمنع غير المالك من بعض مستندات meta، فيُطلب كل مستند مسموح وحده
    if(c==='meta'&&window.PERM){const P=window.PERM,s=(...t)=>!P.b&&t.some(k=>(P.tabs[k]||'no')!=='no'),L=['settings','vlogo','import','import2',...(s('home','money','reports','options')?['journal']:[]),...(s('reports','options')?['budget','partners']:[])],R=new Map();
      const put=(i,x)=>{R.set(i,x);if(R.size<L.length)return;const docs=[...R.values()].filter(x=>x?.exists);f({docs,empty:!docs.length,metadata:{fromCache:!!R.get('settings')?.metadata.fromCache}})};
      for(const i of L)fs.doc('meta/'+i).onSnapshot(x=>put(i,x),e=>i==='settings'?g(e):put(i,null));return}
    if(!B)return fs.collection(c).limit(n).onSnapshot(f,g);
    const L=c==='buildings'?B.filter(b=>b!=='office'):B,R=new Map();if(!L.length)return none();
    for(const b of L)(c==='buildings'?fs.doc('buildings/'+b):fs.collection(c).where('b','==',b).limit(n)).onSnapshot(s=>{R.set(b,s.docs?s:{docs:s.exists?[s]:[],metadata:s.metadata});if(R.size<L.length)return;const v=L.map(x=>R.get(x)),docs=v.flatMap(x=>x.docs);f({docs,empty:!docs.length,metadata:{fromCache:v.some(x=>x.metadata.fromCache)}})},g)};
  const db={collection:c=>({limit:n=>({onSnapshot:(f,g)=>listen(c,n,f,e=>g(code(e)))})}),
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
    // سجل الصلاحيات access/<البريد>. مع القواعد القديمة لا يقدر المستخدم قراءته، فيبقى الفحص القديم
    let owner=false,member=true,rec=null;const K='aqarPerm:'+mail,denied=e=>e.code==='permission-denied';
    try{const s=await fs.doc('access/'+mail).get();rec=s.exists?s.data():null;if(!rec){try{await fs.collection('access').limit(1).get();owner=true}catch(e){member=!denied(e)}}else{try{await fs.collection('access').limit(1).get({source:'server'});owner=true}catch{}}
      try{rec&&!owner?localStorage.setItem(K,JSON.stringify(rec)):localStorage.removeItem(K)}catch{}}
    catch(e){if(denied(e)){try{await fs.collection('buildings').limit(1).get()}catch(x){member=!denied(x)}}else{try{rec=JSON.parse(localStorage.getItem(K)||'null')}catch{}}}
    if(!member||rec?.off&&!owner)return msg(rec?.off?'حسابك موقوف مؤقتاً. تواصل مع صاحب البرنامج.':`الحساب ${mail} غير مصرح له. اطلب من صاحب البرنامج إضافته.`,el('button',{textContent:'الدخول بحساب آخر',onclick:out}));
    window.PERM=owner||!rec?null:permOf(rec);
    if(rec&&!owner){const was=JSON.stringify(permOf(rec))+!!rec.off;let go=false;
      // أي تغيير من صاحب البرنامج يسري فوراً: تُحذف النسخة المحفوظة على الجهاز وتُفتح الصفحة من جديد
      const re=async()=>{if(document.querySelector('dialog[open]'))return setTimeout(re,2000);await Promise.race([fs.waitForPendingWrites().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);try{localStorage.removeItem('aqarScan');await fs.terminate();await fs.clearPersistence()}catch{}location.reload()};
      fs.doc('access/'+mail).onSnapshot(s=>{if(go||s.metadata.fromCache)return;if(!s.exists||JSON.stringify(permOf(s.data()))+!!s.data().off!==was){go=true;re()}},()=>{})}
    gate.hidden=true;gate.replaceChildren();
    const bar=el('div',{className:'acct'},el('span',{textContent:mail}));
    if(owner)window.openUsers=()=>people(fs,mail);
    if(owner)bar.append(el('button',{className:'s',textContent:'المستخدمون والصلاحيات',onclick:()=>people(fs,mail)}));
    const pw=el('button',{className:'s'+(hasPw(u)?'':' p'),textContent:hasPw(u)?'كلمة السر':'إنشاء كلمة سر',onclick:()=>setPw(()=>{pw.textContent='كلمة السر';pw.className='s'})});bar.append(pw);
    bar.append(el('button',{className:'s',textContent:'خروج',onclick:out}));
    document.querySelector('.acct')?.remove();document.querySelector('.top .wrap').prepend(bar);
    window.ME={u:mail,n:rec?.name||u.displayName||''};
    give(db);
  });
}
// ---------- المستخدمون والصلاحيات (صاحب البرنامج فقط) ----------
const SEC=[['home','الرئيسية (إجماليات كل العمارات المسموحة)',1],['rent','تحصيل الإيجار'],['annual','الصيانة السنوية'],['money','المصروفات والإيرادات'],['contracts','عقود التكييف والمصاعد والمطافي'],['reports','التقارير',1],['setup','العمارات والوحدات'],['options','الإعدادات']];
const every=l=>Object.fromEntries(SEC.map(([k,,ro])=>[k,ro&&l==='edit'?'view':l]));
const ROLE={full:['مدير: كل الصلاحيات',{tabs:every('edit'),x:true,del:true}],acct:['محاسب: يسجل ويعدّل بدون حذف أو إعدادات',{tabs:{...every('edit'),setup:'view',options:'no'},x:true,del:false}],coll:['محصّل: الإيجار والصيانة السنوية فقط',{tabs:{...every('no'),rent:'edit',annual:'edit'},x:false,del:false}],view:['مشاهد: يرى كل شيء ولا يعدّل',{tabs:every('view'),x:true,del:false}],custom:['مخصص',null]};
// السجل ← صلاحيات. السجل القديم بدون tabs: role فقط
const permOf=r=>r.tabs?{tabs:r.tabs,...(r.b?{b:r.b}:{}),x:!!r.x,del:!!r.del,all:false}:{tabs:every(r.role==='edit'?'edit':'view'),x:true,del:r.role==='edit',all:r.role==='edit'};
const roleOf=r=>{const p=permOf(r);for(const k in ROLE){const q=ROLE[k][1];if(q&&q.x===p.x&&q.del===p.del&&SEC.every(([s])=>q.tabs[s]===(p.tabs[s]||'no')))return k}return'custom'};
async function rulesText(mail){const t=await fetch('firestore.rules',{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return r.text()});return t.replaceAll('OWNER_EMAIL',mail)}
async function people(fs,mail){
  const d=el('dialog',{className:'usr'}),box=el('div');d.append(box);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  const btn=(t,f,c='s')=>el('button',{type:'button',className:c,textContent:t,onclick:f}),names=()=>[...bids().map(b=>[b,bname(b)]),['office',bname('office')]];
  let v2=false;try{await fs.doc('rulesv/2').get({source:'server'});v2=true}catch(e){v2=e.code!=='permission-denied'?null:false}
  let v3=!v2;if(v2)try{await fs.doc('rulesv/3').get({source:'server'});v3=true}catch(e){v3=e.code!=='permission-denied'}
  const warn=()=>v2&&v3?'':el('div',{className:'call'},el('div',{},el('h3',{textContent:v2===null?'لا يوجد اتصال':v2?'تحديث مطلوب لقواعد الحماية':'خطوة واحدة لتفعيل الصلاحيات التفصيلية'}),v2===null?'تحديد الصلاحيات يحتاج اتصالاً بالإنترنت.':v2?'التحديث يحمي رابط النسخة الاحتياطية، ويخفي نسب الشركاء وقيود اليومية عمن لا تخصه. انسخ القواعد، وافتح Firebase، والصقها مكان القديمة ثم اضغط Publish.':'انسخ قواعد الحماية الجديدة، وافتح Firebase، والصقها مكان القديمة ثم اضغط Publish. قبلها يعمل «مدير» و«مشاهد» فقط.'),
    ...(v2===null?[]:[el('div',{className:'chips'},btn('نسخ القواعد',async e=>{const b=e.target;try{await navigator.clipboard.writeText(await rulesText(mail));b.textContent='تم النسخ'}catch{alert('تعذر النسخ. حاول مرة أخرى.')}},'p'),el('a',{className:'btn',href:`https://console.firebase.google.com/project/${window.FIREBASE_CONFIG.projectId}/firestore/rules`,target:'_blank',rel:'noopener',textContent:'فتح Firebase'}),btn('نشرتها، تحقق الآن',()=>{d.close();people(fs,mail)},''))]));
  const sum=r=>{const p=permOf(r),g=l=>SEC.filter(([k])=>p.tabs[k]===l).map(x=>x[1].replace(/ \(.*/,'')),e=g('edit'),v=g('view');return[e.length===6?'يعدّل كل الأقسام':e.length?'يعدّل: '+e.join('، '):'',v.length===8?'يشاهد كل الأقسام':v.length?'يشاهد: '+v.join('، '):'',p.b?'العمارات: '+(p.b.map(b=>bname(b)).join('، ')||'لا شيء'):'كل العمارات',p.x?'':'بدون تصدير',p.del?'':'بدون حذف'].filter(Boolean).join(' · ')};
  const list=async()=>{box.replaceChildren(el('p',{className:'mut',textContent:'جاري التحميل…'}));let s;try{s=await fs.collection('access').get()}catch{box.replaceChildren(el('p',{textContent:'تعذر تحميل المستخدمين.'}),btn('إغلاق',()=>d.close()));return}
    const ul=el('ul',{className:'al'},el('li',{},el('span',{},el('b',{textContent:'صاحب البرنامج'}),el('small',{className:'mut',textContent:mail+' · كل الصلاحيات دائماً'}))));
    for(const x of s.docs){if(x.id===mail)continue;const r=x.data(),act=async p=>{try{await p;list()}catch{alert('تعذر الحفظ')}};
      ul.append(el('li',{className:r.off?'off':''},el('span',{},el('b',{textContent:r.name||x.id}),el('span',{className:'mut',textContent:' '+(r.off?'موقوف':ROLE[roleOf(r)][0].split(':')[0])}),el('small',{className:'mut',textContent:(r.name?x.id+' · ':'')+sum(r)})),
        el('span',{className:'chips'},btn('الصلاحيات',()=>edit(x.id,r)),...(v2?[btn(r.off?'تفعيل':'إيقاف',()=>act(x.ref.set({off:!r.off},{merge:true})))]:[]),btn('إزالة',()=>ask('هل تريد إزالة هذا المستخدم فعلاً؟',r.name?`${r.name} · ${x.id}`:x.id,()=>act(x.ref.delete()),'نعم، أزله'),'s x'))))}
    box.replaceChildren(el('h2',{textContent:'المستخدمون والصلاحيات'}),warn(),ul,el('p',{className:'mut sm',textContent:'أضف بريد جوجل لكل زميل. يدخل أول مرة بحساب جوجل، ثم يضغط «إنشاء كلمة سر» ويدخل بعدها باسم المستخدم وكلمة السر.'}),el('div',{className:'ft'},btn('مستخدم جديد',()=>edit(),'p'),btn('إغلاق',()=>d.close(),'')))};
  const edit=(id,r={role:'view'})=>{
    const p=permOf(r),opt=(v,t,o={})=>el('option',{value:v,textContent:t,...o}),m=el('input',{type:'email',dir:'ltr',required:true,placeholder:'name@gmail.com',value:id||'',disabled:!!id}),nm=el('input',{value:r.name||'',placeholder:'مثال: أحمد - محصّل'}),er=el('p',{className:'er'});er.setAttribute('role','alert');
    const role=el('select',{},...Object.entries(ROLE).map(([k,x])=>opt(k,x[0],{disabled:!v2&&!['full','view'].includes(k)}))),T={};
    const rows=SEC.map(([k,l,ro])=>{const s=T[k]=el('select',{},opt('no','لا يرى'),opt('view','يشاهد فقط'),...(ro?[]:[opt('edit','يشاهد ويعدّل')]));s.setAttribute('aria-label',l);s.onchange=sync;return el('li',{},el('span',{textContent:l}),s)});
    const ck=(t,on)=>{const i=el('input',{type:'checkbox',checked:on});return[i,el('label',{className:'ck'},i,t)]},[x,xL]=ck('التصدير والطباعة (إكسل وPDF)',p.x),[del,delL]=ck('الحذف وإلغاء التحصيل',p.del),[ab,abL]=ck('كل العمارات والمكتب، وما يُضاف لاحقاً',!p.b);
    const B=names().map(([b,n])=>[b,...ck(n,!p.b||p.b.includes(b))]),bl=el('div',{className:'chips bs'},...B.map(z=>z[2]));
    const now=()=>({tabs:Object.fromEntries(SEC.map(([k])=>[k,T[k].value])),x:x.checked,del:del.checked}),put=q=>{for(const [k] of SEC)T[k].value=q.tabs[k]||'no';x.checked=q.x;del.checked=q.del};
    function sync(){role.value=roleOf(now());bl.hidden=ab.checked}
    put({...p,tabs:Object.fromEntries(SEC.map(([k,,ro])=>[k,ro&&p.tabs[k]==='edit'?'view':p.tabs[k]]))});x.onchange=del.onchange=ab.onchange=sync;sync();role.onchange=()=>{const q=ROLE[role.value][1];if(q)put(q)};
    if(!v2)for(const e of[...Object.values(T),x,del,ab])e.disabled=true;
    const f=el('form',{onsubmit:async e=>{e.preventDefault();const to=id||m.value.trim().toLowerCase(),q=now(),bs=B.filter(z=>z[1].checked).map(z=>z[0]);
        if(to===mail){er.textContent='هذا حساب صاحب البرنامج، وله كل الصلاحيات.';return}if(!ab.checked&&!bs.length){er.textContent='اختر عمارة واحدة على الأقل.';return}if(SEC.every(([k])=>q.tabs[k]==='no')){er.textContent='اختر قسماً واحداً على الأقل، أو استخدم «إيقاف».';return}
        const ro=roleOf(q),plain=ab.checked&&(ro==='full'||ro==='view'),doc={role:Object.values(q.tabs).includes('edit')?'edit':'view',...(nm.value.trim()?{name:nm.value.trim()}:{}),...(r.off?{off:true}:{}),...(plain?{}:{...q,...(ab.checked?{}:{b:bs})})};
        try{if(!id&&(await fs.doc('access/'+to).get()).exists){er.textContent='هذا البريد مضاف من قبل.';return}await fs.doc('access/'+to).set(doc);list()}catch{er.textContent='تعذر الحفظ. تأكد من الاتصال.'}}},
      el('h2',{textContent:id?'صلاحيات '+(r.name||id):'مستخدم جديد'}),v2&&v3?'':warn(),el('div',{className:'g'},el('label',{},'البريد',m),el('label',{},'الاسم (اختياري)',nm)),el('label',{},'الدور',role),
      el('h3',{textContent:'الأقسام'}),el('ul',{className:'al'},...rows),el('h3',{textContent:'العمارات'}),abL,bl,el('h3',{textContent:'إجراءات'}),xL,delL,er,el('div',{className:'ft'},el('button',{className:'p',textContent:'حفظ'}),btn('رجوع',list,'')));
    box.replaceChildren(f);d.scrollTop=0};
  list();
}
}
