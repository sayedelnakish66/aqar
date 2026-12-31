// ملف PDF مباشر من نفس مصنف الإكسل: كل ورقة تُرسم على A4 بنفس ألوان النظام، وتباينها يبقى واضحاً على طابعة أبيض وأسود.
// المتصفح هو من يرسم الحروف العربية على canvas، ثم تُحفظ الصفحة صورة بدون فقد داخل ملف PDF.
const PDFX=(()=>{
const DPI=200,K=DPI/72,M=24,FOOT=20,FF='Arial,"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif',LH=1.36;
const css=(a,d)=>'#'+(a||d).slice(-6).toLowerCase();
const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
const font=(s,b)=>{g.font=`${b?700:400} ${s}px ${FF}`};
function text(v){if(v&&typeof v==='object'&&!(v instanceof Date))v=v.text??v.result??(v.formula?0:'');
  if(v instanceof Date)return[`${v.getUTCDate()}/${v.getUTCMonth()+1}/${v.getUTCFullYear()}`,1];
  if(typeof v==='number')return[(Math.round(v*1000)/1000).toLocaleString('en-US',{maximumFractionDigits:3}),1];return[String(v??''),0]}
function wrap(t,w){const o=[];for(const p of t.split('\n')){let l='';for(const x of p.split(' ')){const n=l?l+' '+x:x;if(l&&g.measureText(n).width>w){o.push(l);l=x}else l=n}o.push(l)}return o}
// ورقة ← صفوف جاهزة للرسم بوحدة النقطة
function layout(ws,sh=1){
  let nc=0,nr=0;ws.eachRow((r,i)=>{nr=i;r.eachCell((_,c)=>{if(c>nc)nc=c})});if(!nr)return null;
  const cw=Array.from({length:nc},(_,i)=>(ws.getColumn(i+1).width||9)*5.25+3.75);
  // ورقة أعرض من الصفحة: نضيّق الأعمدة على قدر محتواها ليكبر الخط
  const one=ws.pageSetup.fitToHeight===1; // كشف «صفحة واحدة»: يُصغَّر حتى يدخل كله في صفحته
  if(!one&&cw.reduce((a,b)=>a+b,0)>842-2*M){const hd=+(/:(\d+)$/.exec(ws.pageSetup.printTitlesRow||'')?.[1]||0),need=cw.map(()=>18);
    ws.eachRow((R,i)=>R.eachCell((k,c)=>{if(k.isMerged)return;const [t,n]=text(k.value);if(!t)return;font(k.font?.size||11,k.font?.bold);need[c-1]=Math.max(need[c-1],7+Math.max(...(i<=hd&&!n?t.split(/[ \n]/):t.split('\n')).map(q=>g.measureText(q).width)))}));
    cw.forEach((w,i)=>cw[i]=Math.min(w,need[i]))}
  const sum=cw.reduce((a,b)=>a+b,0);
  let land=ws.pageSetup.orientation==='landscape';if(!one&&!land&&sum>(595-2*M)*1.25)land=true;
  const W=(land?842:595)-2*M,s=Math.min(1.3,W/sum)*sh,x=[(W-sum*s)/2+sum*s];cw.forEach((w,i)=>x.push(x[i]-w*s)); // العمود الأول على اليمين
  const mg={};for(const a of ws.model.merges||[]){const m=a.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/),n=t=>[...t].reduce((q,c)=>q*26+c.charCodeAt(0)-64,0);mg[m[2]+','+n(m[1])]=[+m[4],n(m[3])]}
  const rows=[];for(let r=1;r<=nr;r++){const R=ws.getRow(r),cells=[];let h=(R.height||17)*s;
    for(let c=1;c<=nc;c++){const k=R.getCell(c),z=mg[r+','+c];if(k.isMerged&&k.master!==k)continue;const c2=z?z[1]:c,has=k.border||k.fill||k.value!=null;if(!has)continue;
      const w=x[c-1]-x[c2],[t0,num]=text(k.value),t=t0==='0'&&/;;$/.test(k.numFmt||'')?'':t0;let sz=(k.font?.size||11)*s;const b=!!k.font?.bold,pad=3*s;font(sz,b);
      // كلمة أو رقم أعرض من الخلية: نصغّر الخط بدل القص
      const big=Math.max(0,...t.split(/[ \n]/).map(q=>g.measureText(q).width),num?g.measureText(t).width:0);if(big>w-2*pad&&big){sz*=(w-2*pad)/big;font(sz,b)}
      const L=t?num?[t]:wrap(t,w-2*pad+.5):[];if(!z||z[0]===r)h=Math.max(h,L.length*sz*LH+4*s);
      const E=k.border||{},ed=z?ws.getRow(r).getCell(c2).border||{}:E;
      cells.push({x:x[c2],w,L,sz,b,num,al:k.alignment?.horizontal||'right',f:css(k.fill?.fgColor?.argb,'ffffff'),fc:css(k.font?.color?.argb,'000000'),rs:z?z[0]-r:0,pad,bd:[E.top,E.bottom,ed.left,E.right]})}
    rows.push({h,cells})}
  const t=/^(\d+):(\d+)$/.exec(ws.pageSetup.printTitlesRow||'');
  const tall=rows.reduce((a,r)=>a+r.h,0),room=(land?595:842)-2*M-FOOT-1;if(one&&tall>room&&sh>.4)return layout(ws,sh*Math.min(.99,room/tall));
  return{one,stk:ws.stk,land,rows,head:t?rows.slice(0,+t[2]):[]};
}
function paginate(S){
  const P=[];let p=null;const lim=l=>(l?595:842)-M-FOOT,open=l=>P.push(p={land:l,y:M,ops:[]});
  const add=(r)=>{p.ops.push([p.y,r]);p.y+=r.h};
  for(const s of S){const H=s.rows.reduce((a,r)=>a+r.h,0),gap=18;
    if(p&&s.stk&&p.land===s.land&&p.y+gap+H<=lim(s.land))p.y+=gap;else open(s.land); // كل جدول في صفحة، إلا العقود القصيرة فتتجاور
    s.rows.forEach((r,i)=>{const nx=i===s.rows.length-2?s.rows[i+1].h:0; // لا يُترك سطر الإجمالي وحده
      if(p.y+r.h+nx>lim(s.land)&&p.ops.length>s.head.length){open(s.land);s.head.forEach(add)}add(r)})}
  return P;
}
function paint(p,i,n,x){
  const W=p.land?842:595,H=p.land?595:842;cv.width=Math.round(W*K);cv.height=Math.round(H*K);g.setTransform(K,0,0,K,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='middle';
  const at=(q,y,r)=>{let h=r.h;for(let j=1;j<=q.rs;j++){const o=p.ops.find(o=>Math.abs(o[0]-(y+h))<.01);if(!o)break;h+=o[1].h}return h};
  for(const [y,r] of p.ops)for(const c of r.cells){const h=at(c,y,r);if(c.f!=='#ffffff'){g.fillStyle=c.f;g.fillRect(M+c.x,y,c.w,h)}}
  g.fillStyle=g.strokeStyle='#000';
  for(const [y,r] of p.ops)for(const c of r.cells){const h=at(c,y,r),X=M+c.x,ln=(st,a,b,d,e)=>{if(!st?.style)return;g.strokeStyle=css(st.color?.argb,'000000');g.lineWidth=st.style==='medium'?1.2:.6;g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()};
    ln(c.bd[0],X,y,X+c.w,y);ln(c.bd[1],X,y+h,X+c.w,y+h);ln(c.bd[2],X,y,X,y+h);ln(c.bd[3],X+c.w,y,X+c.w,y+h);
    if(!c.L.length)continue;font(c.sz,c.b);g.fillStyle=c.fc;g.direction=c.num?'ltr':'rtl';g.textAlign=c.al==='center'?'center':'right';const tx=c.al==='center'?X+c.w/2:X+c.w-c.pad,l=c.sz*LH;
    c.L.forEach((t,j)=>g.fillText(t,tx,y+h/2+(j-(c.L.length-1)/2)*l))}
  g.fillStyle='#4d626d';font(8.5,0);g.direction='rtl';const fy=H-M+4;g.textAlign='right';g.fillText(x.company,W-M,fy);g.textAlign='center';g.fillText(`صفحة ${i+1} من ${n}`,W/2,fy);g.textAlign='left';g.fillText('تاريخ الطباعة '+x.date,M,fy);
}
async function pack(){const w=cv.width,h=cv.height,d=g.getImageData(0,0,w,h).data;
  if(self.CompressionStream){const a=new Uint8Array(w*h*3);for(let i=0,j=0;j<a.length;i+=4){a[j++]=d[i];a[j++]=d[i+1];a[j++]=d[i+2]}return{w,h,cs:'DeviceRGB',f:'FlateDecode',b:new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())}}
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));return{w,h,cs:'DeviceRGB',f:'DCTDecode',b:new Uint8Array(await b.arrayBuffer())}}
const make=(wb,x)=>{const P=paginate(wb.worksheets.map(s=>layout(s)).filter(Boolean));return build(P.map(p=>({w:p.land?842:595,h:p.land?595:842})),i=>paint(P[i],i,P.length,x))};
// صفحات بأي مقاس: P = [{w,h}]، وdraw ترسم الصفحة على cv
async function build(P,draw){
  const te=new TextEncoder(),out=[],off=[];let pos=0;const w=b=>{if(typeof b==='string')b=te.encode(b);out.push(b);pos+=b.length},obj=(n,...b)=>{off[n]=pos;w(n+' 0 obj\n');b.forEach(w);w('\nendobj\n')};
  w('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</Direction/R2L>>>>');obj(2,`<</Type/Pages/Count ${P.length}/Kids[${P.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  for(const [i,p] of P.entries()){draw(i);const m=await pack(),n=3+i*3,W=p.w,H=p.h,c=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${n+1} 0 R/Resources<</XObject<</I ${n+2} 0 R>>>>>>`);obj(n+1,`<</Length ${c.length}>>stream\n${c}\nendstream`);
    obj(n+2,`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/${m.cs}/BitsPerComponent 8/Filter/${m.f}/Length ${m.b.length}>>stream\n`,m.b,'\nendstream')}
  const N=3+P.length*3,x0=pos;w(`xref\n0 ${N}\n0000000000 65535 f \n`+Array.from({length:N-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`);
  cv.width=cv.height=1;return new Blob(out,{type:'application/pdf'});
}
// ---------- سند قبض أو صرف: نصف صفحة A4 عرضية (A5) ----------
function voucher(v,x){const W=595,H=420,X=24,R=W-X,ink='#13242e',hd='#1f5c99',ln='#8ea9c1',mut='#4d626d';cv.width=Math.round(W*K);cv.height=Math.round(H*K);g.setTransform(K,0,0,K,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='middle';
  const T=(t,px,y,s,b,al='right',c=ink,dir='rtl',max=0)=>{t=String(t??'');font(s,b);if(max)while(g.measureText(t).width>max&&s>6){s-=.5;font(s,b)}g.fillStyle=c;g.textAlign=al;g.direction=dir;g.fillText(t,px,y);return g.measureText(t).width},box=(a,b,w,h,r=0,f='')=>{g.beginPath();g.roundRect(a,b,w,h,r);if(f){g.fillStyle=f;g.fill()}g.strokeStyle=ln;g.lineWidth=.9;g.stroke()};
  box(12,12,W-24,H-24,8);T(x.company,R,38,19,1,'right',hd);if(x.phone)T(x.phone,X,38,11,0,'left',mut,'ltr');
  // الرقم والعنوان والمبلغ
  box(X,58,W-2*X,58,6,'#eef5fb');g.beginPath();for(const p of[X+135,R-135]){g.moveTo(p,58);g.lineTo(p,116)}g.stroke();
  T('رقم السند',R-67,74,10,0,'center',mut);T(v.no,R-67,96,16,1,'center','#c00000','ltr',125);T(v.kind,W/2,80,20,1,'center',hd);T(v.en,W/2,102,10.5,0,'center',mut,'ltr');
  const d=Math.floor(Math.round(v.a*1000)/1000),f=Math.round((v.a-d)*1000);T('دينار',X+90,74,10,0,'center',mut);T('فلس',X+28,74,10,0,'center',mut);T(d.toLocaleString('en-US'),X+90,96,17,1,'center',ink,'ltr',78);T(String(f).padStart(3,'0'),X+28,96,15,1,'center',ink,'ltr');
  let y=142;const row=(a,t,en,o={})=>{const w=T(a,R-4,y,11.5,0,'right',mut),e=T(en,X+4,y,9,0,'left',mut,'ltr'),r=R-12-w,l=X+12+e;g.setLineDash([1.5,2]);g.strokeStyle=ln;g.lineWidth=.8;g.beginPath();g.moveTo(l,y+9);g.lineTo(r,y+9);g.stroke();g.setLineDash([]);font(13,1);const L=wrap(String(t||''),r-l-6);if(o.two&&L.length>1){T(L[0],r-3,y,13,1);y+=24;g.setLineDash([1.5,2]);g.beginPath();g.moveTo(X+4,y+9);g.lineTo(R-4,y+9);g.stroke();g.setLineDash([]);T(L.slice(1).join(' '),R-6,y,13,1,'right',ink,'rtl',W-2*X-14)}else T(t,r-3,y,13,1,'right',ink,'rtl',r-l-6);y+=28};
  row('التاريخ:',v.day,'Date');row(v.k==='r'?'استلمنا من السيد / السادة:':'صرفنا للسيد / السادة:',v.who,v.k==='r'?'Received From':'Paid To');row('مبلغاً وقدره:',v.words,'The Sum of',{two:1});
  row('طريقة الدفع:',[v.wayN,v.chq&&'رقم '+v.chq,v.bank&&'بنك '+v.bank.replace(/^بنك /,'')].filter(Boolean).join(' - '),'Payment Method');row('وذلك عن:',v.s,'For Being',{two:1});
  const s=(t,c)=>{T(t,c,H-72,11.5,1,'center',ink);g.setLineDash([2,2]);g.strokeStyle=mut;g.beginPath();g.moveTo(c-80,H-38);g.lineTo(c+80,H-38);g.stroke();g.setLineDash([])};s('المحاسب',R-110);s('المستلم',X+110);if(x.foot)T(x.foot,W/2,H-22,8.5,0,'center',mut,'rtl',W-60);
  if(v.stN){g.save();g.translate(W/2,H/2+30);g.rotate(-.35);g.globalAlpha=.16;T(v.stN,0,0,96,1,'center','#c00000');g.restore()}}
const vouchers=(L,x)=>build(L.map(()=>({w:595,h:420})),i=>voucher(L[i],x));
return{make,vouchers};
})();
