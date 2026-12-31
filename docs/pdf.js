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
// ---------- سند قبض أو صرف: في أعلى ورقة A4 طولية كطباعة أودو، بتقسيم السند اليدوي للمكتب ----------
// شعار المكتب مرسوم متجهاً: مربع 765×290
function house(a,b,w,c){const z=w/765;g.save();g.translate(a,b);g.scale(z,z);g.translate(-161,-95);g.fillStyle=g.strokeStyle=c;g.lineJoin='miter';const P=(L,f)=>{g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(f)g.closePath();f?g.fill():g.stroke()};
  P([[362,101],[772,229],[625,266],[660,331],[541,331]],1);P([[645,279],[803,235],[684,331],[667,320]],1);g.lineWidth=9;P([[350,99],[536,349],[686,349],[818,240]]);g.lineWidth=12;P([[345,127],[200,300]]);P([[165,340],[210,285],[210,340]],1);g.lineWidth=9;P([[822,247],[903,352]]);P([[884,360],[912,360],[893,336]],1);
  for(const [x,y,s] of[[315,258,78],[790,312,48]]){const q=(s-4)/2;for(const i of[0,1])for(const j of[0,1])g.fillRect(x+i*(q+4),y+j*(q+4),q,q)}g.lineWidth=6;P([[161,376],[926,376]]);g.restore()}
function voucher(v,x,H=420){const W=595,c=x.col,ink='#16203a',t=x.t,r=v.k==='r',L=30,R=W-30,FE='"Times New Roman",Times,serif';cv.width=Math.round(W*K);cv.height=Math.round(H*K);g.setTransform(K,0,0,K,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='middle';
  const T=(s,px,y,z,b,al='right',f=ink,dir='rtl',max=0,fam='')=>{s=String(s??'');const F=()=>{font(z,b);if(fam)g.font=`${b?700:400} ${z}px ${fam}`};F();while(max&&z>6&&g.measureText(s).width>max){z-=.5;F()}g.fillStyle=f;g.textAlign=al;g.direction=dir;g.fillText(s,px,y);return g.measureText(s).width};
  const box=(a,b,w,h,q,lw,f)=>{g.beginPath();g.roundRect(a,b,w,h,q);if(f){g.fillStyle=f;g.fill()}if(lw){g.strokeStyle=c;g.lineWidth=lw;g.stroke()}},dots=(a,b,y)=>{if(b-a<4)return;g.save();g.strokeStyle=c;g.lineWidth=1;g.setLineDash([.1,2.8]);g.lineCap='round';g.beginPath();g.moveTo(a,y+8);g.lineTo(b,y+8);g.stroke();g.restore()};
  // الرأس
  const side=x.logo?178:255;T(t.ca,R,50,19,1,'right',c,'rtl',side);T(t.ce,L,50,15,1,'left',c,'ltr',side,FE);g.fillStyle=c;g.fillRect(R-side,66,side,1);g.fillRect(L,66,side,1);if(t.ph)T(t.ph,L,79,12,1,'left',c,'ltr',side);
  if(x.logo){if(x.img){const z=Math.min(132/x.img.width,68/x.img.height);g.drawImage(x.img,W/2-x.img.width*z/2,46-x.img.height*z/2,x.img.width*z,x.img.height*z)}else house(W/2-70,20,140,c)}
  // الإطار المزدوج، ثم الخانات الثلاث فوق خطه العلوي
  box(14,118,W-28,290,13,1.6);box(19,123,W-38,280,9,1);
  box(L,94,138,52,8,0,'#fff');g.save();g.beginPath();g.roundRect(L,94,138,52,8);g.clip();g.fillStyle=c;g.fillRect(L,94,138,20);g.restore();box(L,94,138,52,8,1.3);g.lineWidth=1;g.strokeStyle='#fff';g.beginPath();g.moveTo(L+84,94);g.lineTo(L+84,114);g.stroke();g.strokeStyle=c;g.beginPath();g.moveTo(L+84,114);g.lineTo(L+84,146);g.stroke();
  T('دينار',L+78,104.500,11,1,'right','#fff');T('K.D.',L+8,104.500,10,1,'left','#fff','ltr');T('فلس',L+133,104.500,10.500,1,'right','#fff');T('Fils',L+89,104.500,9.500,1,'left','#fff','ltr');
  const n=Math.round(v.a*1000),d=Math.floor(n/1000),f=n%1000;T(d.toLocaleString('en-US'),L+42,131,16,1,'center',ink,'ltr',76);T(f?String(f).padStart(3,'0'):'—',L+111,131,14,1,'center',ink,'ltr');
  box(W/2-82,91,164,58,9,1.5,'#fff');box(W/2-78,95,156,50,6,.9);T(r?t.tr:t.tp,W/2,109.500,19,1,'center',c,'rtl',146);T(r?t.tre:t.tpe,W/2,132,12.500,1,'center',c,'ltr',146);
  box(R-138,94,138,52,8,1.3,'#fff');T('No.',R-129,121,12,1,'left',c,'ltr');T(v.no,R-54,121,19,1,'center','#c8102e','ltr',98);
  // سطر: تسمية عربية يميناً، إنجليزية يساراً، والقيمة بينهما
  const row=(a,b,y,ar,en,val,al='center')=>{const w=ar?T(ar+' :',b,y,12.500,1,'right',c):0,e=en?T(en+' :',a,y,10.500,1,'left',c,'ltr'):0,p=a+e+(e?5:0),q=b-w-(w?5:0);dots(p,q,y);if(val)T(val,al==='center'?(p+q)/2:q-3,y-1,13.500,1,al,ink,'rtl',q-p-6);return[p,q]};
  row(R-190,R,172,'التاريخ','Date',v.day);row(L,R,199,r?t.wr:t.wp,r?t.wre:t.wpe,v.who);row(L,R,226,t.am,t.ame,v.words);row(W/2-8,R,253,t.ch,t.che,[v.wayN,v.chq].filter(Boolean).join(' - '));row(L,W/2-20,253,t.bk,t.bke,v.bank);
  font(12.500,1);const wa=g.measureText(t.be+' :').width;font(10.500,1);const we=g.measureText(t.bee+' :').width;font(13.500,1);const M=[];for(const q of String(v.s||'').split(' ')){const i=Math.max(0,M.length-1),lim=i?R-L-10:R-L-wa-we-20,s=M.length?M[i]+' '+q:q;if(M.length&&g.measureText(s).width>lim&&M.length<2)M.push(q);else M[i]=s}
  row(L,R,280,t.be,t.bee,M[0]||'',M[1]?'right':'center');dots(L,R,307);if(M[1])T(M[1],R-3,306,13.500,1,'right',ink,'rtl',R-L-8);
  [[t.s1,t.s1e,R-75],[t.s2,t.s2e,W/2],[t.s3,t.s3e,L+75]].forEach(([a,b,q])=>{if(!a&&!b)return;T(a,q,336,12.500,1,'center',c,'rtl',150);T(b,q,351,10,1,'center',c,'ltr',150);dots(q-62,q+62,381)});
  if(v.stN){g.save();g.translate(W/2,265);g.rotate(-.3);g.globalAlpha=.17;T(v.stN,0,0,100,1,'center','#c8102e');g.restore()}}
const preview=(v,x)=>{voucher(v,x);const u=cv.toDataURL('image/png');cv.width=cv.height=1;return u};
const vouchers=(L,x)=>build(L.map(()=>({w:595,h:842})),i=>voucher(L[i],x,842));
return{make,vouchers,preview};
})();
