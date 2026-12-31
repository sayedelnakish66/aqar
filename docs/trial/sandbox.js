// النسخة التجريبية: القراءة من البيانات الحقيقية، وكل كتابة تبقى في ذاكرة الصفحة ولا تصل إلى Firestore.
{
self.TRIAL=true;self.LK='trial_';
Object.defineProperty(self,'openUsers',{get:()=>undefined,set(){},configurable:true});
const cp=x=>JSON.parse(JSON.stringify(x)),ob=v=>v&&typeof v==='object'&&!Array.isArray(v);
const mg=(a,b)=>{const o={...a};for(const k in b)if(b[k]!==undefined)o[k]=ob(b[k])?mg(ob(o[k])?o[k]:{},b[k]):b[k];return o};
const box=real=>{
  const C={},get=c=>C[c]??={base:new Map(),over:new Map(),fs:[],got:false,cache:false};
  const all=x=>{const m=new Map(x.base);for(const [i,d] of x.over)d===null?m.delete(i):m.set(i,d);return m};
  const emit=x=>{if(!x.got)return;const docs=[...all(x)].map(([id,d])=>({id,data:()=>cp(d)}));for(const f of x.fs)f({docs,empty:!docs.length,metadata:{fromCache:x.cache}})};
  const put=(c,i,d)=>{const x=get(c);x.over.set(i,d);setTimeout(()=>emit(x),0)};
  return{
    collection:c=>({limit:n=>({onSnapshot:(f,g)=>{const x=get(c);x.fs.push(f);return real.collection(c).limit(n).onSnapshot(s=>{x.base=new Map(s.docs.map(d=>[d.id,d.data()]));x.got=true;x.cache=!!s.metadata?.fromCache;emit(x)},g)}})}),
    doc:p=>{const [c,i]=p.split('/'),x=get(c),now=()=>all(x).get(i);return{
      get:async()=>{const d=now();return{exists:!!d,data:()=>d&&cp(d)}},
      set:async d=>put(c,i,cp(d)),update:async d=>put(c,i,mg(now()||{},d)),delete:async()=>put(c,i,null)}}}};
const use=claude.use;let one;claude.use=async n=>n==='db'?(one??=use(n).then(r=>r&&box(r))):use(n);
if(self.FILES){FILES.put=async()=>{throw{ui:'رفع المرفقات متوقف في النسخة التجريبية.'}};FILES.del=async()=>{}}
}
