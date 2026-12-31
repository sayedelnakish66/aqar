// ملفات الإكسل بنفس شكل ملفات العمل: عنوان أبيض بإطار عريض، رأس رمادي فاتح، صفوف متناوبة، الوحدات غير المؤجرة رمادية، والمجاميع معادلات حية.
// x = سياق التصدير من app.js: P الفترة، lab اسمها، uno رقم الوحدة، USE و CAT الأسماء.
const XLS=(()=>{
// رمادي فاتح ونص أسود: الملفات تُطبع على طابعة أبيض وأسود، والتمييز بالخط العريض والإطار لا باللون
const C={title:'FFFFFFFF',bar:'FF2E75B6',net:'FF1F5C99',head:'FF9DC3E6',light:'FF9DC3E6',band:'FFEEF5FB',white:'FFFFFFFF',grey:'FFDEDEDE',sec:'FFDDE3E8',ink:'FF13242E',hd:'FF1F5C99'},F='Arial';
// حروف Arial العربية أصغر من أرقامه: تُكبّر لتتساوى معها، مثل الشاشة
const arS=(v,s)=>typeof v==='string'&&/[\u0600-\u06FF]/.test(v)?Math.round(s*2.24)/2:s;
const MO=[...MN];
let lib;
const load=()=>lib??=(self.ExcelJS?Promise.resolve(self.ExcelJS):new Promise((ok,no)=>{const s=document.createElement('script'),me=document.querySelector('script[src*="calc.js"]')?.src||location.href;s.src=new URL('vendor/exceljs.min.js',me);s.onload=()=>ok(self.ExcelJS);s.onerror=()=>{lib=null;no(Error('exceljs'))};document.head.append(s)}));
const isDay=v=>/^\d{4}-\d\d-\d\d$/.test(v||'');
const dmy=d=>d.split('-').map(Number).reverse().join('/');
const L=n=>{let s='';for(;n;n=(n-1)/26|0)s=String.fromCharCode(65+(n-1)%26)+s;return s};
const nf=v=>Number.isInteger(r3(v))?'#,##0':'#,##0.00#';
const q=n=>`'${n.replace(/'/g,"''")}'`;
const f=(formula,result)=>({formula,result});
const make=(E,x)=>{const wb=new E.Workbook();wb.creator=x.company;wb.views=[{rightToLeft:true}];return wb};
// ارتفاع الصف يكفي النص الملفوف
function fitRows(ws){const mg={};for(const a of ws.model.merges||[]){const m=a.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/),n=t=>[...t].reduce((q,c)=>q*26+c.charCodeAt(0)-64,0);mg[m[1]+m[2]]=n(m[3])}
  ws.eachRow(R=>{let h=0;R.eachCell((k,c)=>{if(k.isMerged&&k.master!==k)return;const t=k.value;if(typeof t!=='string'||!t)return;let w=0;for(let i=c;i<=(mg[k.address]||c);i++)w+=(ws.getColumn(i).width||9)*5.25+3.75;const s=k.font?.size||11,L=t.split('\n').reduce((q,p)=>q+Math.max(1,Math.ceil(p.length*s*(k.font?.bold?.5:.46)/(w-8))),0);if(L>1)h=Math.max(h,L*s*1.3+6)});if(h>(R.height||17))R.height=Math.min(400,h)})}
const out=async wb=>{if(!wb.worksheets.length)return null;wb.worksheets.forEach(fitRows);const d=await wb.xlsx.writeBuffer();d.wb=wb;return d}; // wb يستخدمه pdf.js

// خلية: v قيمة أو معادلة، o: fill, b, sz, al, edge
function put(ws,r,c,v,o={}){
  const k=ws.getCell(r,c);let val=v;
  if(isDay(v)){val=new Date(v+'T00:00:00Z');k.numFmt='d/m/yyyy'}
  else{const n=v&&v.formula?v.result:v;if(typeof n==='number')k.numFmt=nf(n)}
  if(val!==''&&val!=null)k.value=val;
  if(o.fill)k.fill={type:'pattern',pattern:'solid',fgColor:{argb:o.fill}};
  const dk=o.fill===C.bar||o.fill===C.net;k.font={name:F,size:arS(v&&v.formula?v.result:v,o.sz||12),bold:!!(o.b||o.red),color:{argb:dk?'FFFFFFFF':o.fc||(o.red?'FFC00000':C.ink)}};
  k.alignment={horizontal:o.al||'center',vertical:'middle',...(o.al==='right'?{indent:1}:{}),wrapText:o.wrap!==false,readingOrder:'rtl'};
  const t={style:'thin',color:{argb:'FF8EA9C1'}},m={style:'medium',color:{argb:'FF1F3864'}};k.border={top:o.top?m:t,bottom:o.bot?m:t,left:o.edge==='R'?m:t,right:o.edge==='L'?m:t};
  return k;
}
function addSheet(wb,name,o){
  const base=name.replace(/[\\/?*[\]:']/g,'-').slice(0,31).trim()||'ورقة';let n=base,i=2;while(wb.getWorksheet(n)){const s=` ${i++}`;n=base.slice(0,31-s.length)+s}
  return wb.addWorksheet(n,{views:[{rightToLeft:true,showGridLines:false,...(o.freeze?{state:'frozen',ySplit:o.freeze}:{})}],pageSetup:{paperSize:9,orientation:o.land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.3,right:.3,top:.4,bottom:.5,header:.2,footer:.2},...(o.freeze?{printTitlesRow:`1:${o.freeze}`}:{})},headerFooter:{oddFooter:'&L&D&C&P / &N'}});
}
const edge=(i,n)=>i===1?'L':i===n?'R':'';
function band(ws,r,n,v,o){ws.mergeCells(r,1,r,n);for(let i=1;i<=n;i++)put(ws,r,i,i===1?v:'',{...o,edge:edge(i,n)});ws.getRow(r).height=o.h}
const top=(ws,n,t,sz=22)=>band(ws,1,n,t,{fc:C.hd,fill:C.title,sz,b:1,h:46,top:1,bot:1});
function headRow(ws,r,H,o={}){H.forEach((t,i)=>put(ws,r,i+1,t,{fill:C.head,b:1,sz:12,edge:edge(i+1,H.length),bot:1,...o}));ws.getRow(r).height=o.h||47}
const zebra=i=>i%2?C.band:C.white;
const sumf=(c,a,z,res)=>z<a?0:f(`SUM(${L(c)}${a}:${L(c)}${z})`,r3(res));

// شكل كشوف «الصفحة الواحدة»: ألوان هادئة تطبع واضحة أبيض وأسود
const Q={head:C.head,band:C.band,bar:C.bar,ink:'FF1F3864',line:'FF8EA9C1'};
const hide0=v=>nf(v)+';-'+nf(v)+';;'; // الصفر يظهر خانة فارغة
function line1(k,c,n,o={}){const t={style:'thin',color:{argb:Q.line}},m={style:'medium',color:{argb:Q.ink}};k.border={top:o.top?m:t,bottom:o.bot?m:t,right:c===1?m:t,left:c===n?m:t};return k}

// ---------- كشف تحصيل الإيجار لشهر واحد ----------
// يرجع مراجع خلايا الإيراد لتُستخدم في ورقة الإيرادات
// صفحة A4 واحدة: الأعمدة الفارغة لا تظهر، والوحدات التي لا يحصّلها المكتب لا تدخل الكشف، والاتجاه يُختار ليكون الخط أكبر
function month(wb,x,b,m,list,name){
  const ord=units(b).map(e=>e[0]),R=[...list].sort((p,q)=>(ord.indexOf(p[0])+1||999)-(ord.indexOf(q[0])+1||999)).map(([u,w,c])=>{
    const notes=[w.n,x.ownS(D.buildings[b]?.units?.[u],m,w.o)];if(c.via)notes.push(`خصم صيانة سنوية ${c.via}`);if(c.own>0)notes.push(`باقٍ للمالك ${c.own}`);if(c.own<0)notes.push(`محول بالزيادة ${-c.own}`);
    return{no:x.uno(b,u),t:w.t||'',o:w.o||'',cur:+w.rent||+w.mnt||0,prev:+w.prev||0,due:c.due,paid:c.paid,pd:c.paid?w.pd||'':'',way:c.paid?wayN(w):'',rem:c.rem,com:c.com,wat:c.wat,mnt:c.mnt,out:c.out,od:c.out?w.od||'':'',n:notes.filter(Boolean).join('، ')}});
  const any=k=>R.some(r=>r[k]),prev=any('prev');
  const cols=[['no','الوحدة',8],['t','المستأجر',25],['o','المالك',23],...(prev?[['cur','إيجار\nالشهر',8.5,1],['prev','باقي\n'+MO[+madd(m,-1).slice(5)-1],8.5,1]]:[]),['due','المستحق',10,1],['paid','المحصل',10,1],['pd','تاريخ\nالتحصيل',11.5],...(any('way')?[['way','طريقة\nالتحصيل',11]]:[]),['rem','المتبقي',9.5,1],['com','عمولة',7.5,1],...(any('wat')?[['wat','الماء\nالخارجي',8.5,1]]:[]),...(any('mnt')?[['mnt','صيانة',7.5,1]]:[]),['out','المحول\nللمالك',9.5,1],['od','تاريخ\nالتحويل',11.5],...(any('n')?[['n','ملاحظات',22]]:[])];
  const n=cols.length,at={};cols.forEach((c,i)=>at[c[0]]=i+1);const wd=k=>cols[at[k]-1]?.[2]||99,rev=['com','wat','mnt'].filter(k=>at[k]);
  const lines=r=>Math.max(1,...['t','o','n'].map(k=>Math.ceil(((r[k]||'').length+.4*((r[k]||'').match(/[A-Z]/g)||[]).length)/(wd(k)*(k==='n'?1.05:.95))))),two=R.map(lines),W=cols.reduce((a,c)=>a+c[2]*5.25+3.75,0),fixed=48+40+34+(rev.length>1?28:0),need=fixed+two.reduce((a,l)=>a+(l>1?6+15*l:22),0);
  const land=Math.min(799/W,528/need)>=Math.min(552/W,775/need),room=(land?W*528/799:W*775/552)*.97,add=Math.max(0,Math.min(9,(room-need)/R.length));
  const ws=addSheet(wb,name,{land,freeze:2});ws.pageSetup.fitToHeight=1;ws.columns=cols.map(c=>({width:c[2]}));
  band(ws,1,n,`تحصيل إيجار ${bname(b)}  -  ${mname(m)}`,{fc:C.hd,fill:C.title,sz:22,b:1,h:48});for(let c=1;c<=n;c++)line1(ws.getCell(1,c),c,n,{top:1,bot:1});
  cols.forEach((c,i)=>line1(put(ws,2,i+1,c[1],{fill:Q.head,b:1,sz:13}),i+1,n,{bot:1}));ws.getRow(2).height=40;
  const T={};R.forEach((w,i)=>{const r=3+i,g=k=>L(at[k])+r;
    cols.forEach(([k,,,num],c)=>{let v=w[k];if(num){T[k]=r3((T[k]||0)+(+v||0));if(k==='due'&&prev&&r3(w.cur+w.prev)===w.due)v=f(`${g('cur')}+${g('prev')}`,w.due);else if(k==='rem'&&r3(w.due-w.paid)===w.rem)v=f(`${g('due')}-${g('paid')}`,w.rem);else v=v||''}
      const q=line1(put(ws,r,c+1,v??'',{fill:i%2?Q.band:C.white,sz:k==='n'?11:13,b:k==='no'||k==='paid'||k==='rem',al:'ton'.includes(k)&&k.length===1?'right':'center'}),c+1,n);if(num)q.numFmt=hide0(w[k]||0)});
    ws.getRow(r).height=(two[i]>1?6+15*two[i]:22)+add});
  const z=2+R.length,r=z+1,S={fill:Q.bar,b:1,sz:14},k1=cols.findIndex(c=>c[3]);
  cols.forEach(([k,,,num],i)=>{const q=line1(put(ws,r,i+1,i===0?`الإجمالي (${R.length} وحدة)`:num?sumf(i+1,3,z,T[k]||0):'',S),i+1,n,{top:1,bot:1});if(num)q.numFmt=hide0(T[k]||0)});ws.mergeCells(r,1,r,k1);ws.getRow(r).height=34;
  if(rev.length>1){for(let i=1;i<=n;i++)line1(put(ws,r+1,i,i===1?`إيراد المكتب (${rev.map(k=>({com:'عمولة',wat:'ماء',mnt:'صيانة'})[k]).join(' + ')})`:i===at.com?f(`SUM(${L(at.com)}${r}:${L(at[rev[rev.length-1]])}${r})`,r3(rev.reduce((a,k)=>a+(T[k]||0),0))):'',{fill:Q.head,b:1,sz:13}),i,n,{bot:1});
    ws.mergeCells(r+1,1,r+1,at.com-1);ws.mergeCells(r+1,at.com,r+1,at[rev[rev.length-1]]);ws.mergeCells(r+1,at[rev[rev.length-1]]+1,r+1,n);ws.getRow(r+1).height=28}
  const ref={};for(const k of rev)ref[k]=`${q(ws.name)}!${L(at[k])}${r}`;return{ws,ref};
}

// ---------- المصروفات والإيرادات: قسم لكل شهر وملخص جانبي ----------
// secs = [[اسم الشهر، [[التاريخ، المبلغ أو معادلة، البيان، ملاحظات]]]]
function ledger(wb,name,title,word,secs){
  const ws=addSheet(wb,name,{freeze:2});ws.columns=[8,13,15,46,30,4,7,16,24].map(width=>({width}));
  top(ws,5,title);headRow(ws,2,['م','التاريخ','المبلغ','البيان','ملاحظات'],{h:24});
  let r=3;const T=[];
  for(const [m,rows] of secs){
    band(ws,r++,5,`${word} شهر ${m}`,{fill:C.sec,b:1,sz:12,h:21});const a=r;let t=0;
    rows.forEach((w,i)=>{[i+1,w[0]||'',w[1],w[2],w[3]].forEach((v,c)=>put(ws,r,c+1,v,{fill:zebra(i),sz:11,edge:edge(c+1,5)}));ws.getRow(r++).height=20;t=r3(t+(w[1]?.formula?w[1].result:w[1]))});
    if(!rows.length){[1,'','','',''].forEach((v,c)=>put(ws,r,c+1,v,{fill:C.white,sz:11,edge:edge(c+1,5)}));r++}
    ['الإجمالي','',sumf(3,a,r-1,t),'',''].forEach((v,c)=>put(ws,r,c+1,v,{fill:C.bar,b:1,edge:edge(c+1,5)}));ws.mergeCells(r,1,r,2);ws.getRow(r).height=21;T.push([m,`C${r}`,t]);r++;
  }
  const at=(i,vs,o)=>vs.forEach((v,c)=>put(ws,i,7+c,v,{sz:11,edge:edge(c+1,3),...o}));
  at(4,['م','الشهر',`إجمالي ${word==='مصروفات'?'المصروفات':'الإيرادات'} خلال الشهر`],{fill:C.bar,b:1});
  T.forEach(([m,c,t],i)=>at(5+i,[i+1,m,f(c,t)],{fill:zebra(i)}));
  const e=5+T.length,all=r3(T.reduce((s,t)=>s+t[2],0));at(e,['الإجمالي','',f(`SUM(I5:I${e-1})`,all)],{fill:C.bar,b:1,sz:12});ws.mergeCells(e,7,e,8);
  return T.map((t,i)=>[`${q(ws.name)}!I${5+i}`,t[2]]);
}
function result(wb,x,b,ms,label,rev,exp){
  const ws=addSheet(wb,'نتيجة النشاط',{});ws.columns=[32,20,20,20].map(width=>({width}));top(ws,4,`نتيجة نشاط ${bname(b)} - ${x.lab}`);
  headRow(ws,2,['الشهر','الإيرادات','المصروفات','صافي الدخل'],{fill:C.light,sz:15,h:30});let r=3,a=0,z=0;
  ms.forEach((m,i)=>{[label(m),f(rev[i][0],rev[i][1]),f(exp[i][0],exp[i][1]),f(`B${r}-C${r}`,r3(rev[i][1]-exp[i][1]))].forEach((v,c)=>put(ws,r,c+1,v,{fill:zebra(i),sz:14,edge:edge(c+1,4),red:c===3&&rev[i][1]<exp[i][1]}));ws.getRow(r++).height=25;a+=rev[i][1];z+=exp[i][1]});
  ['الإجمالي',sumf(2,3,r-1,a),sumf(3,3,r-1,z),sumf(4,3,r-1,a-z)].forEach((v,c)=>put(ws,r,c+1,v,{fill:C.bar,b:1,sz:16,edge:edge(c+1,4),bot:1}));ws.getRow(r).height=30;
  const o=r3(x.open(b)+(sum([b],before(x.P[0])).cash||0)),t=r3(sum([b],x.P).cash||0);r+=2;
  for(const [l,v] of[['رصيد الخزينة أول الفترة',o],['رصيد الخزينة آخر الفترة',r3(o+t)]]){put(ws,r,1,l,{fill:C.band,sz:12,edge:'L'});put(ws,r,2,v,{fill:C.band,b:1,sz:12,edge:'R'});ws.getRow(r++).height=22}
}

// ---------- الصيانة السنوية والتكييف ----------
// rows = [[الوحدة، بيانات الوحدة، صف الاستحقاق]]
const paysOf=(r,ac)=>ents(r.pays).map(e=>e[1]).filter(p=>(p.k==='ac')===ac);
// كشف الصيانة المختصر: صفحة A4 واحدة لكل عمارة، ألوان هادئة تطبع واضحة أبيض وأسود. من لم يدفع خانة المحصل عنده فارغة.
// src = ورقة التحصيلات التفصيلية إن وُجدت، فتُربط بها المبالغ
function dueSheet(wb,x,b,y,rows,ac,name,src){
  const R=src?rows:rows.filter(([,,r])=>ac?+r.ac||paysOf(r,true).length:+r.due||paysOf(r,false).length);if(!R.length)return;
  const H=[['مسلسل',9],['تاريخ\nالاستحقاق',13],['تاريخ\nالسداد',14],['اسم المالك',29],['رقم التليفون',13],['قيمة\nالصيانة',11],['المبلغ المحصل',17],['المتبقي',11],['ملاحظات',42]],n=H.length,N0=R.length,z=2+N0;
  const ws=addSheet(wb,name,{freeze:2});ws.pageSetup.fitToHeight=1;ws.columns=H.map(h=>({width:h[1]}));
  const hide=hide0,style=(k,c,o)=>line1(k,c,n,o);
  // ارتفاع الصف يُحسب ليملأ الجدول الصفحة بدون أن يتجاوزها
  const lines=([,z,d])=>Math.max(Math.ceil((z.o||'').length/27),Math.ceil((d.n||'').length/42),1),two=R.filter(r=>lines(r)>1).length;
  const page=H.reduce((a,h)=>a+h[1]*5.25+3.75,0)*1.38-50-42-36,h1=Math.max(22,Math.min(32,(page-two*10)/N0));
  band(ws,1,n,`${ac?'صيانة التكييف':'الصيانة السنوية'}  ${bname(b)}  -  ${y}`,{fc:C.hd,fill:C.title,sz:22,b:1,h:50});for(let c=1;c<=n;c++)style(ws.getCell(1,c),c,{top:1,bot:1});
  H.forEach((t,i)=>style(put(ws,2,i+1,t[0],{fill:Q.head,b:1,sz:13}),i+1,{bot:1}));ws.getRow(2).height=42;const T=[0,0,0];
  R.forEach((row,i)=>{const [u,z,d]=row,r=3+i,P=paysOf(d,ac),val=ac?+d.ac||0:+d.due||0,all=r3(P.reduce((a,p)=>a+p.a,0)),rem=Math.max(0,r3(val-all)),last=lastPay(b,u,d,ac).t;T[0]+=val;T[1]+=all;T[2]+=rem;
    const paid=src?f(`${q(src.ws.name)}!${L(src.iS)}${r}`,all):all||'';
    [z.no||x.uno(b,u),d.on||'',last,z.o||'',z.ph||'',val,paid,f(`MAX(0,F${r}-G${r})`,rem),d.n||''].forEach((v,c)=>{const k=style(put(ws,r,c+1,v,{fill:i%2?Q.band:C.white,sz:c===8||c===2?12:13,b:c===0||c===6||(c===7&&rem>0),al:c===3||c===8?'right':'center'}),c+1);if(c===6)k.numFmt=hide(all)});
    ws.getRow(r).height=lines(row)>1?Math.max(h1,34):h1});
  for(let c=1;c<=n;c++){const k=style(put(ws,z+1,c,c===1?`الإجمالي (${N0} وحدة)`:c>=6&&c<=8?sumf(c,3,z,T[c-6]):'',{fill:Q.bar,b:1,sz:15}),c,{top:1,bot:1});if(c===7)k.numFmt=hide(T[1])}ws.mergeCells(z+1,1,z+1,5);ws.getRow(z+1).height=36;
}
function dues(wb,x,b,y,rows,ms,o={}){
  const ref={ann:{},ac:{}},tag=o.tag||'',big=(t,n)=>t+tag;
  const build=(ac)=>{
    const R=rows.filter(([,,r])=>ac?+r.ac||paysOf(r,true).length:+r.due||paysOf(r,false).length);if(!R.length)return;
    const inn=(u,p)=>inP(x.P,p.m,payD(b,{...p,u})),M=ms.filter(m=>R.some(([u,,r])=>paysOf(r,ac).some(p=>p.m===m&&inn(u,p)))||ms.length<=12),rest=R.some(([u,,r])=>paysOf(r,ac).some(p=>!(inn(u,p)&&M.includes(p.m))));
    const yrs=new Set(M.map(m=>m.slice(0,4))).size>1,H=['مسلسل','تاريخ\nاستحقاق\nالصيانة','تاريخ سداد\nالصيانة','اسم المالك','رقم التليفون','قيمة الصيانة',...M.map(m=>yrs?mname(m).replace(' ','\n'):MO[+m.slice(5)-1]),...(rest?['خارج\nالفترة']:[]),'إجمالي\nالمدفوع','المتبقي بعد\nالتحصيل','حالة السداد','ملاحظات'],n=H.length;
    const ws=addSheet(wb,big(ac?'تحصيلات صيانة التكييف':'تحصيلات الصيانة'),{land:1,freeze:2});ws.columns=H.map((_,i)=>({width:[9,13,14,29,13,12][i]??(i<n-4?8.5:[12,13,19,28][i-n+4])}));
    top(ws,n,`تحصيل ${ac?'صيانة التكييف':'الصيانة السنوية'} ${bname(b)} - ${y}`,26);headRow(ws,2,H);const iS=n-3,Tm=Array(n+1).fill(0);let r=3;
    R.forEach(([u,z,d],i)=>{
      const P=paysOf(d,ac),val=ac?+d.ac||0:+d.due||0,g=M.map(m=>r3(P.filter(p=>p.m===m&&inn(u,p)).reduce((s,p)=>s+p.a,0))),all=r3(P.reduce((s,p)=>s+p.a,0)),last=lastPay(b,u,d,ac).t;
      const v=[z.no||x.uno(b,u),d.on||'',last,z.o||'',z.ph||'',val,...g.map(a=>a||''),...(rest?[r3(all-g.reduce((s,a)=>s+a,0))||'']:[])],rem=r3(val-all);
      v.push(f(`SUM(G${r}:${L(iS-1)}${r})`,all),rem<0?0:f(`F${r}-${L(iS)}${r}`,rem),f(`IF(${L(iS+1)}${r}<=0,"تم السداد","لم يتم السداد")`,rem>0?'لم يتم السداد':'تم السداد'),d.n||'');
      v.forEach((a,c)=>{put(ws,r,c+1,a,{fill:zebra(i),sz:11,al:c===3||c===n-1?'right':'center',edge:edge(c+1,n),red:rem>0&&(c===iS||c===iS+1)});Tm[c+1]+=typeof a==='number'?a:a?.formula&&typeof a.result==='number'?a.result:0});ws.getRow(r++).height=23});
    for(let c=1;c<=n;c++)put(ws,r,c,c===1?'الإجمالي':c>=6&&c<=iS+1?sumf(c,3,r-1,Tm[c]):'',{fill:C.bar,b:1,sz:13,edge:edge(c,n),bot:1});ws.mergeCells(r,1,r,5);ws.getRow(r).height=32;
    M.forEach((m,i)=>ref[ac?'ac':'ann'][m]=[`${q(ws.name)}!${L(7+i)}${r}`,r3(Tm[7+i])]);return{ws,iS,R};
  };
  const main=build(false);
  // ورقة «الصيانة» المختصرة تقرأ من ورقة التحصيلات
  if(main&&!o.brief)dueSheet(wb,x,b,y,main.R,false,big('الصيانة'),main);
  build(true);return ref;
}
function contract(wb,b,c,tag=''){
  const I=insts(c).map(e=>e[1]),ws=Object.assign(addSheet(wb,c.name+tag,{}),{stk:1}),tt=r3(I.reduce((s,p)=>s+p.a,0)),paid=r3(I.filter(p=>p.d).reduce((s,p)=>s+p.a,0));ws.columns=[24,22,22,26].map(width=>({width}));
  const OR=['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة'];
  top(ws,4,`${c.name} - ${bname(b)}`);band(ws,2,4,[c.beg&&c.end?`العقد من ${dmy(c.beg)} إلى ${dmy(c.end)}`:c.end?`ينتهي العقد في ${dmy(c.end)}`:'',c.v,c.n].filter(Boolean).join('، ')||`إجمالي العقد ${tt}`,{fill:C.head,b:1,sz:12,h:40});
  if(!I.length){[['الشركة',c.v],['الهاتف',c.ph],['بداية العقد',c.beg],['نهاية العقد',c.end]].forEach(([l,v],i)=>{for(let k=1;k<=4;k++)put(ws,3+i,k,k===1?l:k===2?v||'-':'',{fill:zebra(i),b:k===1,sz:14,edge:edge(k,4)});ws.mergeCells(3+i,2,3+i,4);ws.getRow(3+i).height=32});return}
  headRow(ws,3,['الدفعات','تاريخ الاستحقاق','تاريخ السداد','المبلغ المستحق'],{fill:C.white,sz:14,h:28});
  I.forEach((p,i)=>{['الدفعة '+(OR[i]||i+1),p.due||'',p.d||'',p.a].forEach((v,k)=>put(ws,4+i,k+1,v,{fill:zebra(i+1),sz:14,edge:edge(k+1,4)}));ws.getRow(4+i).height=28});
  const z=3+I.length,pay=f(`SUMIF(C4:C${z},"<>",D4:D${z})`,paid);[['المسدد',pay,C.head],['المتبقي',f(`D${z+3}-D${z+1}`,r3(tt-paid)),C.head],['الإجمالي',sumf(4,4,z,tt),C.bar]].forEach(([l,v,fill],i)=>{const r=z+1+i;for(let k=1;k<=4;k++)put(ws,r,k,k===1?l:k===4?v:'',{fill,b:1,sz:16,edge:edge(k,4)});ws.mergeCells(r,1,r,3);ws.getRow(r).height=29});
}
const TO=['ac','lift','fire','misc'];
const contractsIn=(b,P)=>ents(D.contracts).map(e=>e[1]).sort((x,y)=>TO.indexOf(x.type)-TO.indexOf(y.type)||((x.beg||'')<(y.beg||'')?-1:1)).filter(c=>c.b===b&&(!P||(insts(c).length?insts(c).flatMap(([,p])=>[p.due,p.d]):[c.beg,c.end]).some(d=>d&&inP(P,d.slice(0,7),d))));

// ---------- جدول عام لأي تقرير ----------
function table(wb,x,name,t){
  const H=t.head.map(a=>Array.isArray(a)?a:[a]),n=H.length,K=t.kinds||{},ws=addSheet(wb,name,{land:n>6,freeze:2});if(t.one&&t.rows.length<=45)ws.pageSetup.fitToHeight=1;
  const len=v=>v&&v.formula?8:isDay(v)?10:typeof v==='number'?nf(v).length+3:String(v??'').length;
  ws.columns=H.map((a,i)=>({width:Math.min(46,Math.max(i&&a[1]?12:10,a[0].length*1.2+3,...t.rows.slice(0,400).map(r=>len(r[i])*(typeof r[i]==='string'&&!isDay(r[i])?1.2:1.05)+3)))}));
  top(ws,n,t.title||name,n<4?16:20);headRow(ws,2,H.map(a=>a[0]),{h:32});let r=3,bi=0,run=3;
  const line=(w,o,h)=>{w.forEach((v,c)=>put(ws,r,c+1,typeof v==='number'&&!v&&!o.b?'':v??'',{sz:12,al:H[c][1]||isDay(v)?'center':'right',edge:edge(c+1,n),red:typeof v==='number'&&v<0,...o}));ws.getRow(r++).height=h};
  t.rows.forEach((w,i)=>{const k=K[i];if(k==='sec')bi=0;line(w,k==='sec'?{fill:C.sec,b:1}:k==='tot'?{fill:C.bar,b:1}:k==='net'?{fill:C.net,b:1,sz:13}:{fill:zebra(bi++)},k==='net'?28:24)});
  if(t.foot){const z=r-1,auto=!t.kinds;line(t.foot.map((v,c)=>typeof v==='number'&&auto&&Math.abs(r3(t.rows.reduce((s,w)=>s+(+w[c]||0),0))-v)<.001?sumf(c+1,3,z,v):v),{fill:C.bar,b:1,sz:13,bot:1,red:0},30)}
  for(const s of[t.note,...(t.after||[])].filter(Boolean)){r++;ws.mergeCells(r,1,r,n);const k=ws.getCell(r,1);k.value=s;k.font={name:F,size:12,color:{argb:'FF4D626D'}};k.alignment={wrapText:true,horizontal:'right',vertical:'top',readingOrder:'rtl'};ws.getRow(r).height=16*Math.max(1,Math.ceil(s.length/(ws.columns.reduce((a,c)=>a+c.width,0)*.95)))}
  return ws;
}

// ---------- صفحة A4 واحدة فيها جدول أو أكثر ----------
// العمود الأول في الجداول الأصغر يمتد ليبقى عرض كل الجداول واحداً
// كل جدول في ورقة مستقلة: L = [[اسم الورقة، الجدول]]
async function pages(E,x,L){if(!L.length)return null;const wb=make(E,x);for(const [n,t] of L)onePage(wb,n,t.title,[{...t,title:''}]);return out(wb)}
function onePage(wb,name,title,B){const n=Math.max(...B.map(t=>t.head.length)),ws=addSheet(wb,name,{}),big=B.find(t=>t.head.length===n)||B[0],str=v=>typeof v==='number'?nf(v).length:String(v??'').length;
  const W=Array.from({length:n},(_,i)=>{const c=big.head[i],num=Array.isArray(c),L=Math.max(0,...B.flatMap(t=>{const j=i-(n-t.head.length);return i&&j<1?[]:[...t.rows,...(t.foot?[t.foot]:[])].map(r=>str(r[i?j:0]))}));return i===0?Math.max(24,Math.min(40,L*1.2+3)):num?Math.max(9.5,L*1.25+3,Math.max(...(Array.isArray(c)?c[0]:String(c)).split(' ').map(q=>q.length))*1.35+2.5):Math.max(12,Math.min(30,L*1.2+3))});{const j=W.map((_,i)=>i).filter(i=>i&&Array.isArray(big.head[i])),x=Math.max(...j.map(i=>W[i]));j.forEach(i=>W[i]=x);const t=W.reduce((a,b)=>a+b,0),q=100/t;if(q>1)W.forEach((w,i)=>W[i]=w*q)}ws.columns=W.map(width=>({width}));
  let r=1,H=0;const hh=h=>{ws.getRow(r).height=h;H+=h},span=(m)=>n-m+1;band(ws,r,n,title,{fc:C.hd,fill:C.title,sz:18,b:1,h:38,top:1,bot:1});H+=38;r++;
  for(const t of B){const h=t.head.map(a=>Array.isArray(a)?a:[a]),m=h.length,s=span(m),K=t.kinds||{};let bi=0;
    if(t.title){hh(10);r++;band(ws,r,n,t.title,{fc:C.hd,fill:C.title,sz:14,b:1,h:28,top:1,bot:1});H+=28;r++}
    const line=(w,o,ht)=>{for(let c=1;c<=n;c++){const i=c<=s?0:c-s,v=c<=s?(c===1?w[0]:''):w[i],k=put(ws,r,c,typeof v==='number'&&!v?'-':v??'',{sz:12,al:i===0&&!o.hd?'right':h[i]?.[1]||o.hd||isDay(v)?'center':'right',edge:edge(c,n),red:typeof v==='number'&&v<0,...o})}if(s>1)ws.mergeCells(r,1,r,s);hh(ht);r++};
    line(h.map(a=>a[0]),{fill:C.head,b:1,hd:1,bot:1},h.some(a=>a[0].length>12)?34:26);
    t.rows.forEach((w,i)=>{const k=K[i];if(k==='sec')bi=0;line(w,k==='sec'?{fill:C.sec,b:1}:k==='tot'?{fill:C.bar,b:1}:k==='net'?{fill:C.net,b:1,sz:13}:{fill:zebra(bi++)},k==='net'?26:22)});if(t.foot)line(t.foot,{fill:C.bar,b:1,bot:1},26);
    if(t.note){ws.mergeCells(r,1,r,n);const k=ws.getCell(r,1);k.value=t.note;k.font={name:F,size:11,color:{argb:'FF4D626D'}};k.alignment={wrapText:true,horizontal:'right',vertical:'middle',readingOrder:'rtl'};hh(18);r++}}
  // الاتجاه الذي يعطي خطاً أكبر
  const w=W.reduce((a,b)=>a+b*5.25+3.75,0);ws.pageSetup.fitToHeight=1;ws.pageSetup.orientation=n>6&&Math.min(794/w,527/H)>Math.min(547/w,774/H)*1.1?'landscape':'portrait'}

// ---------- الملفات ----------
const monthsOf=(b,P)=>{const s=new Set();for(const [,,,m] of rowsFor(b,P))s.add(m);for(const [,d] of ents(D.months))if(d.b===b&&ents(d.tx).some(([,t])=>inP(P,d.m,t.d)))s.add(d.m);for(const [,d] of ents(D.dues))if(d.b===b)for(const [u,r] of ents(d.rows))for(const [,p] of ents(r.pays))if(inP(P,p.m,payD(b,{...p,u})))s.add(p.m);for(const j of jes())if(j.b===b&&inP(P,j.m,j.d)&&j.lines.some(l=>'er'.includes(l.k[0])))s.add(j.m);return[...s].sort()};
const txs=(b,m,P,k)=>ents(D.months[mkey(b,m)]?.tx).map(e=>e[1]).filter(t=>k.includes(t.k)&&inP(P,m,t.d)).sort((a,z)=>(a.d||'9')<(z.d||'9')?-1:1);
// أسطر قيود اليومية على المصروفات (e) أو الإيرادات (r)
const jeL=(b,m,P,g)=>jes().filter(j=>j.b===b&&j.m===m&&inP(P,j.m,j.d)).flatMap(j=>j.lines.filter(l=>l.k[0]===g).map(l=>[j.d,r3(g==='e'?l.dr-l.cr:l.cr-l.dr),l.s,'قيد '+j.no]));
const labeler=ms=>{const one=new Set(ms.map(m=>m.slice(0,4))).size<2;return m=>one?MO[+m.slice(5)-1]:mname(m)};
function books(wb,x,b,ms,label,refs,dref){
  const exp=ledger(wb,'المصروفات',`مصروفات ${bname(b)} - ${x.lab}`,'مصروفات',ms.map(m=>[label(m),[...txs(b,m,x.P,['exp']).map(t=>[t.d,+t.a||0,t.s||x.CAT[t.cat]||'',t.n||'']),...jeL(b,m,x.P,'e')]]));
  const rev=ledger(wb,'الإيرادات',`إيرادات ${bname(b)} - ${x.lab}`,'إيرادات',ms.map(m=>{const rows=[],T={com:0,mnt:0,wat:0},A={ann:0,ac:0};for(const [,,c,k] of rowsFor(b,x.P))if(k===m)for(const f in T)T[f]=r3(T[f]+c[f]);for(const p of pays(b,m))if(inP(x.P,p.m,payD(b,p)))A[p.k==='ac'?'ac':'ann']=r3(A[p.k==='ac'?'ac':'ann']+p.a);
    const add=(v,t,F)=>{if(v)rows.push(['',F?f(F,v):v,t,''])},lk=k=>{const L=(dref||[]).map(r=>r[k][m]).filter(r=>r&&r[1]);return L.length&&Math.abs(L.reduce((s,r)=>s+r[1],0)-A[k])<.001?L.map(r=>r[0]).join('+'):''};
    add(A.ann,'إيرادات العمارة من الصيانة السنوية',lk('ann'));add(A.ac,'إيرادات العمارة من صيانة التكييف',lk('ac'));add(T.mnt,'إيرادات العمارة من الصيانة الشهرية',refs?.[m]?.mnt);add(T.com,'إيرادات العمارة من عمولات تحصيل الإيجار',refs?.[m]?.com);add(T.wat,'إيرادات العمارة من الماء الخارجي',refs?.[m]?.wat);
    for(const t of txs(b,m,x.P,['inc']))rows.push([t.d,+t.a||0,t.s||'إيراد آخر',t.n||'']);rows.push(...jeL(b,m,x.P,'r'));return[label(m),rows]}));
  result(wb,x,b,ms,label,rev,exp);
  const mv=ms.flatMap(m=>txs(b,m,x.P,['in','out']).map(t=>[t.d||'',t.s||'',t.k==='in'?+t.a:'',t.k==='out'?+t.a:'',t.n||'']));
  if(mv.length)table(wb,x,'تحويلات الخزينة',{title:`تحويلات وسحوبات ${bname(b)} - ${x.lab}`,head:['التاريخ','البيان',['وارد','n'],['صادر','n'],'ملاحظات'],rows:mv,foot:['الإجمالي','',r3(mv.reduce((s,r)=>s+(+r[2]||0),0)),r3(mv.reduce((s,r)=>s+(+r[3]||0),0)),'']});
}
// ملف عمارة كامل
async function file(E,x,b){
  const ms=monthsOf(b,x.P);if(!ms.length)return null;const wb=make(E,x),label=labeler(ms),refs={},home=addSheet(wb,'الرئيسية',{}),all=b==='office'?[]:rowsFor(b,x.P);
  for(const m of ms){const l=all.filter(r=>r[3]===m);if(l.length)refs[m]=month(wb,x,b,m,l,label(m)).ref}
  // الصيانة قبل الإيرادات في الحساب لأن الإيرادات تقرأ منها، ثم تُرتب الأوراق
  const n0=wb.worksheets.length,dref=[],Y=ents(D.dues).map(e=>e[1]).filter(d=>d.b===b).sort((a,z)=>a.y-z.y).map(d=>[d.y,units(b).map(([u,z])=>[u,z,d.rows?.[u]]).filter(([u,,r])=>r&&(inP(x.P,(r.on||d.y+'-01-01').slice(0,7),r.on||d.y+'-01-01')||ents(r.pays).some(([,p])=>inP(x.P,p.m,payD(b,{...p,u})))))]).filter(e=>e[1].length);
  for(const [y,rows] of Y)dref.push(dues(wb,x,b,y,rows,ms,{tag:Y.length>1?' '+y:''}));
  const D1=wb.worksheets.slice(n0);books(wb,x,b,ms,label,refs,dref);const B1=wb.worksheets.slice(n0+D1.length);for(const c of contractsIn(b,x.P))contract(wb,b,c);
  const rest=wb.worksheets.slice(n0+D1.length+B1.length);[...wb.worksheets.slice(0,n0),...B1,...D1,...rest].forEach((w,i)=>w.orderNo=i);
  // الصفحة الرئيسية: روابط لكل الأوراق
  home.columns=[8,40,8].map(width=>({width}));top(home,3,x.company,20);band(home,2,3,`${bname(b)} - ${x.lab}`,{fill:C.head,b:1,sz:16,h:34});
  wb.worksheets.filter(w=>w!==home).forEach((w,i)=>{const r=4+i,k=put(home,r,2,{text:w.name,hyperlink:`#${q(w.name)}!A1`},{fill:zebra(i),sz:14});k.font={name:F,size:14,color:{argb:'FF000000'},underline:true};home.getRow(r).height=25});
  return out(wb);
}
// تحصيل الإيجار: ورقة لكل شهر لعمارة واحدة، أو ورقة لكل عمارة وشهر
async function rent(E,x,bs){
  const wb=make(E,x);for(const b of bs){const all=rowsFor(b,x.P),ms=[...new Set(all.map(r=>r[3]))].sort(),label=labeler(ms);for(const m of ms)month(wb,x,b,m,all.filter(r=>r[3]===m),bs.length>1?bname(b)+(ms.length>1?' '+label(m):''):label(m))}return out(wb)}
async function money(E,x,b){const ms=monthsOf(b,x.P);if(!ms.length)return null;const wb=make(E,x);books(wb,x,b,ms,labeler(ms));return out(wb)}
async function annual(E,x,L0){
  const wb=make(E,x),g={};for(const [b,u,z,r,y] of L0)(g[b+'|'+y]??=[b,y,[]])[2].push([u,z,r]);const G=Object.values(g),many=new Set(G.map(e=>e[0])).size>1,yrs=new Set(G.map(e=>e[1])).size>1;
  for(const [b,y,rows] of G){const tag=(many?' '+bname(b):'')+(yrs?' '+y:'');dueSheet(wb,x,b,y,rows,false,'الصيانة السنوية'+tag);dueSheet(wb,x,b,y,rows,true,'صيانة التكييف'+tag)}
  return out(wb)}
async function contracts(E,x,bs,ty){const wb=make(E,x);for(const b of bs)for(const c of contractsIn(b).filter(c=>!ty||c.type===ty))contract(wb,b,c,bs.length>1?' '+bname(b):'');return out(wb)}
async function unitsFile(E,x,b){const wb=make(E,x),z=D.buildings[b];if(!z)return null;table(wb,x,'الوحدات',{title:`وحدات ${bname(b)}`,head:['الوحدة','الوضع','المالك','هاتف المالك','تاريخ الشراء','المستأجر','هاتف المستأجر',['الإيجار','n'],['العمولة','n'],['صيانة شهرية','n'],['ماء','n'],['صيانة سنوية','n'],['تكييف','n'],'استحقاق السنوية','ملاحظات'],
  rows:units(b).map(([,u])=>[u.no,x.USE[u.use]||'',u.o||'',u.ph||'',u.bd||'',u.t||'',u.tp||'',+u.rent||0,u.use==='managed'?+u.com||0:0,+u.mnt||0,+u.wat||0,+u.ann||0,+u.ac||0,(u.on||'').split('-').map(Number).reverse().filter(Boolean).join('/'),u.n||''])});return out(wb)}
async function tables(E,x,list){const wb=make(E,x);for(const [n,t] of list)table(wb,x,n,t);return out(wb)}

// ملف مضغوط بدون ضغط إضافي (ملفات الإكسل مضغوطة أصلاً)
const CT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
const crc=u=>{let c=~0;for(const v of u)c=CT[(c^v)&255]^c>>>8;return~c>>>0};
function pack(files){
  const P=[],Z=[],en=new TextEncoder(),le=(n,b)=>Array.from({length:b},(_,i)=>n>>>8*i&255);let off=0,cd=0;const d=new Date(),tm=d.getHours()<<11|d.getMinutes()<<5,da=d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate();
  for(const [name,data] of files){const u=new Uint8Array(data),n=en.encode(name),h=[...le(0x800,2),0,0,...le(tm,2),...le(da,2),...le(crc(u),4),...le(u.length,4),...le(u.length,4),...le(n.length,2),0,0],a=new Uint8Array([80,75,3,4,20,0,...h,...n]),c=new Uint8Array([80,75,1,2,20,0,20,0,...h,0,0,0,0,0,0,0,0,0,0,...le(off,4),...n]);P.push(a,u);Z.push(c);off+=a.length+u.length;cd+=c.length}
  return new Blob([...P,...Z,new Uint8Array([80,75,5,6,0,0,0,0,...le(files.length,2),...le(files.length,2),...le(cd,4),...le(off,4),0,0])]);
}
async function zip(E,x,bs){
  const F=[],T=bs.map(b=>{const c=sum([b],x.P);return[bname(b),c.rev||0,c.exp||0,c.net||0,c.rem||0]});
  const s=await tables(E,x,[['ملخص العمارات',{title:'نتيجة نشاط العمارات - '+x.lab,head:['العمارة',['الإيرادات','n'],['المصروفات','n'],['الصافي','n'],['لم يُحصّل','n']],rows:T,foot:['الإجمالي',...[1,2,3,4].map(i=>r3(T.reduce((a,r)=>a+r[i],0)))]}]]);
  for(const b of bs){const d=await file(E,x,b);if(d)F.push([bname(b).replace(/[\\/:*?"<>|]/g,'-')+'.xlsx',d])}
  return F.length?{zip:pack([['ملخص العمارات.xlsx',s],...F])}:null;
}
return{load,pack,pages,file,rent,money,annual,contracts,units:unitsFile,tables,zip};
})();
