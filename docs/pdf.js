// ملف PDF مباشر من نفس مصنف الإكسل: كل ورقة تُرسم بدرجات الرمادي على A4 فتطبع واضحة على طابعة أبيض وأسود.
// المتصفح هو من يرسم الحروف العربية على canvas، ثم تُحفظ الصفحة صورة رمادية بدون فقد داخل ملف PDF.
const PDFX=(()=>{
const DPI=200,K=DPI/72,M=24,FOOT=20,FF='"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif',LH=1.38;
const lum=a=>{const n=parseInt((a||'FFFFFFFF').slice(-6),16);return Math.round(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))};
const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
const font=(s,b)=>{g.font=`${b?600:400} ${s}px ${FF}`};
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
      cells.push({x:x[c2],w,L,sz,b,num,al:k.alignment?.horizontal||'right',f:k.fill?.fgColor?lum(k.fill.fgColor.argb):255,rs:z?z[0]-r:0,pad,bd:[E.top?.style,E.bottom?.style,ed.left?.style,E.right?.style]})}
    rows.push({h,cells})}
  const t=/^(\d+):(\d+)$/.exec(ws.pageSetup.printTitlesRow||'');
  const tall=rows.reduce((a,r)=>a+r.h,0),room=(land?595:842)-2*M-FOOT-1;if(one&&tall>room&&sh>.4)return layout(ws,sh*Math.min(.99,room/tall));
  return{one,land,rows,head:t?rows.slice(0,+t[2]):[]};
}
function paginate(S){
  const P=[];let p=null;const lim=l=>(l?595:842)-M-FOOT,open=l=>P.push(p={land:l,y:M,ops:[]});
  const add=(r)=>{p.ops.push([p.y,r]);p.y+=r.h};
  for(const s of S){const H=s.rows.reduce((a,r)=>a+r.h,0),gap=18;
    if(p&&!s.one&&p.land===s.land&&p.y+gap+H<=lim(s.land))p.y+=gap;else open(s.land); // الأوراق القصيرة تتجاور في صفحة واحدة
    s.rows.forEach((r,i)=>{const nx=i===s.rows.length-2?s.rows[i+1].h:0; // لا يُترك سطر الإجمالي وحده
      if(p.y+r.h+nx>lim(s.land)&&p.ops.length>s.head.length){open(s.land);s.head.forEach(add)}add(r)})}
  return P;
}
function paint(p,i,n,x){
  const W=p.land?842:595,H=p.land?595:842;cv.width=Math.round(W*K);cv.height=Math.round(H*K);g.setTransform(K,0,0,K,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='middle';
  const at=(q,y,r)=>{let h=r.h;for(let j=1;j<=q.rs;j++){const o=p.ops.find(o=>Math.abs(o[0]-(y+h))<.01);if(!o)break;h+=o[1].h}return h};
  for(const [y,r] of p.ops)for(const c of r.cells){const h=at(c,y,r);if(c.f<255){g.fillStyle=`rgb(${c.f},${c.f},${c.f})`;g.fillRect(M+c.x,y,c.w,h)}}
  g.fillStyle=g.strokeStyle='#000';
  for(const [y,r] of p.ops)for(const c of r.cells){const h=at(c,y,r),X=M+c.x,ln=(st,a,b,d,e)=>{if(!st)return;g.lineWidth=st==='medium'?1.3:.5;g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()};
    ln(c.bd[0],X,y,X+c.w,y);ln(c.bd[1],X,y+h,X+c.w,y+h);ln(c.bd[2],X,y,X,y+h);ln(c.bd[3],X+c.w,y,X+c.w,y+h);
    if(!c.L.length)continue;font(c.sz,c.b);g.direction=c.num?'ltr':'rtl';g.textAlign=c.al==='center'?'center':'right';const tx=c.al==='center'?X+c.w/2:X+c.w-c.pad,l=c.sz*LH;
    c.L.forEach((t,j)=>g.fillText(t,tx,y+h/2+(j-(c.L.length-1)/2)*l))}
  font(8.5,0);g.direction='rtl';const fy=H-M+4;g.textAlign='right';g.fillText(x.company,W-M,fy);g.textAlign='center';g.fillText(`صفحة ${i+1} من ${n}`,W/2,fy);g.textAlign='left';g.fillText('تاريخ الطباعة '+x.date,M,fy);
}
async function pack(){const w=cv.width,h=cv.height,d=g.getImageData(0,0,w,h).data;
  if(self.CompressionStream){const a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4];return{w,h,cs:'DeviceGray',f:'FlateDecode',b:new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())}}
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));return{w,h,cs:'DeviceRGB',f:'DCTDecode',b:new Uint8Array(await b.arrayBuffer())}}
async function make(wb,x){
  await Promise.all([400,600].map(w=>document.fonts?.load(`${w} 20px "IBM Plex Sans Arabic"`,'أبجد 123').catch(()=>{})));
  const P=paginate(wb.worksheets.map(s=>layout(s)).filter(Boolean)),te=new TextEncoder(),out=[],off=[];let pos=0;const w=b=>{if(typeof b==='string')b=te.encode(b);out.push(b);pos+=b.length},obj=(n,...b)=>{off[n]=pos;w(n+' 0 obj\n');b.forEach(w);w('\nendobj\n')};
  w('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</Direction/R2L>>>>');obj(2,`<</Type/Pages/Count ${P.length}/Kids[${P.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  for(const [i,p] of P.entries()){paint(p,i,P.length,x);const m=await pack(),n=3+i*3,W=p.land?842:595,H=p.land?595:842,c=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${n+1} 0 R/Resources<</XObject<</I ${n+2} 0 R>>>>>>`);obj(n+1,`<</Length ${c.length}>>stream\n${c}\nendstream`);
    obj(n+2,`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/${m.cs}/BitsPerComponent 8/Filter/${m.f}/Length ${m.b.length}>>stream\n`,m.b,'\nendstream')}
  const N=3+P.length*3,x0=pos;w(`xref\n0 ${N}\n0000000000 65535 f \n`+Array.from({length:N-1},(_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`);
  cv.width=cv.height=1;return new Blob(out,{type:'application/pdf'});
}
return{make};
})();
