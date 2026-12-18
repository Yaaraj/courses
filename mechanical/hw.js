/* כלי ציור משותפים לדפי הפתרונות */
const $=i=>document.getElementById(i), f=(v,d=1)=>{const s=(+v.toFixed(d)).toString();return s==='-0'?'0':s.replace('-','−')};
const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${o}>${s}</text>`;
const col=c=>`var(--${c})`;
function arrow(x1,y1,x2,y2,c,w=4){const a=Math.atan2(y2-y1,x2-x1),h=13,L=Math.hypot(x2-x1,y2-y1);if(L<2)return'';
 const p=(r,t)=>`${x2-r*Math.cos(a+t)},${y2-r*Math.sin(a+t)}`;
 return `<line x1="${x1}" y1="${y1}" x2="${x2-9*Math.cos(a)}" y2="${y2-9*Math.sin(a)}" stroke="${col(c)}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(h,.45)} ${p(h,-.45)}" fill="${col(c)}"/>`}
const rect=(x,y,w,h,o='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" fill="var(--beam)" stroke="var(--ink)" stroke-width="1.5" ${o}/>`;
const wall=(x,side,y,h)=>`<rect x="${side<0?x-20:x}" y="${y}" width="20" height="${h}" fill="var(--soft)" opacity=".55"/><line x1="${x}" x2="${x}" y1="${y}" y2="${y+h}" stroke="var(--ink)" stroke-width="2.5"/>`;
const line=(a,b,c,w,o='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const pin=p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>`;
const cellH=(q,v)=>`<div><small>${q}</small><b class="m">${v}</b></div>`;
const DASH='stroke-dasharray="6 5"';
function support(x,y,t){if(t==='wall')return '';let s=`<polygon points="${x},${y} ${x-15},${y+24} ${x+15},${y+24}" fill="var(--soft)"/>`;
 if(t==='roller')s+=`<circle cx="${x-8}" cy="${y+29}" r="4.5" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="${x+8}" cy="${y+29}" r="4.5" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
 const g=y+(t==='roller'?35:25);return s+line([x-26,g],[x+26,g],'var(--ink)',2)}
function dim(x1,x2,y,t){return line([x1,y],[x2,y],'var(--soft)',1.5)+line([x1,y-6],[x1,y+6],'var(--soft)',1.5)+line([x2,y-6],[x2,y+6],'var(--soft)',1.5)+T((x1+x2)/2,y-6,t,'class="sm"')}
/* קשת של מומנט: ccw=1 נגד השעון */
function moment(x,y,ccw,c,r=30){const p=a=>[x+r*Math.cos(a),y-r*Math.sin(a)],a0=ccw>0?-.5:Math.PI+.5,a1=ccw>0?Math.PI*.85:Math.PI*.15,A=p(a0),B=p(a1),C=p(a1-ccw*.35);
 return `<path d="M${A} A${r} ${r} 0 1 ${ccw>0?0:1} ${C}" fill="none" stroke="${col(c)}" stroke-width="3.5"/>`+arrow(C[0],C[1],B[0],B[1],c,3.5)}

/* ---- קורה עם חתך וגרפים ---- */
function beam(id,get,opt={}){const el=$(id),h=opt.h||500;
 el.innerHTML=`<div class="fig"><svg viewBox="0 0 800 ${h}" role="img" aria-label="קורה, ומתחתיה גרף כוח הגזירה וגרף המומנט"></svg></div><div class="ctl">${opt.ctl||''}<label for="${id}c">מקום החתך</label><input type="range" id="${id}c" min="0" max="1000" value="${opt.at||300}"><output></output></div><div class="eq"></div>`;
 const svg=el.querySelector('svg'),c=$(id+'c'),out=c.nextElementSibling,eq=el.querySelector('.eq');
 const draw=()=>{const b=get(),k=600/b.L,X=x=>110+x*k,ev=[...b.ev].sort((p,q)=>p.x-q.x),y=110;
  let x=c.value/1000*b.L;for(const e of ev)if(Math.abs(e.x-x)<b.L*.006)x=e.x+(e.x>=b.L-1e-9?-1:1)*b.L*.006;
  const V=x=>-ev.reduce((s,e)=>s+(e.x<=x?(e.F||0):0),0),M=x=>ev.reduce((s,e)=>s+(e.x<=x?(e.F||0)*(x-e.x)-(e.M||0):0),0);
  let s='';(b.sup||[]).forEach(q=>s+=q.t==='wall'?wall(X(q.x),-1,y-45,90):support(X(q.x),y+9,q.t));
  const bod=rect(X(0),y-9,600,18);s+=`<g opacity=".25">${bod}</g>`+rect(X(0),y-9,x*k,18);
  (b.extra||(()=>''))&&(s+=b.extra?b.extra(X,y):'');
  ev.forEach(e=>{const q=X(e.x),o=e.x<=x?1:.3;s+=`<g opacity="${o}">`;
   if(e.F&&!e.hide){const cc=e.r?'grn':'mag';s+=e.F<0&&!e.below?arrow(q,y-66,q,y-11,cc)+T(q+(e.dx||0),y-74,e.l):e.F<0?arrow(q,y+12,q,y+66,cc)+T(q+(e.dx||0),y+86,e.l):arrow(q,y+84,q,y+(e.r&&!e.free?42:12),cc)+T(q+(e.dx||0),y+104,e.l)}
   if(e.M&&!e.hideM)s+=moment(q,y,Math.sign(e.M),e.rm?'grn':'mag')+T(q+(e.mx||0),y-40+(e.my||0),e.ml);s+='</g>'});
  (b.pts||[]).forEach(p=>s+=T(X(p.x)+(p.dx===undefined?14:p.dx),y+30,p.n,'class="sm"'));
  const xs=[...new Set([0,b.L,...ev.map(e=>e.x)])].sort((p,q)=>p-q),eps=b.L*1e-7;let mv=0,mm=0;
  for(let i=0;i<xs.length-1;i++){mv=Math.max(mv,Math.abs(V(xs[i]+eps)));mm=Math.max(mm,Math.abs(M(xs[i]+eps)),Math.abs(M(xs[i+1]-eps)))}
  const zV=h-210,zM=h-72,kv=44/mv,km=48/mm;
  s+=`<line x1="110" x2="710" y1="${zV}" y2="${zV}" stroke="var(--ink)" stroke-width="1.5"/><line x1="110" x2="710" y1="${zM}" y2="${zM}" stroke="var(--ink)" stroke-width="1.5"/>`+T(62,zV+6,'V')+T(62,zM+6,'M');
  let lab='',seen={};const put=(px,py,t)=>{const key=Math.round(px/30)+'_'+t;if(seen[key])return;seen[key]=1;lab+=T(px,py,t,'class="sm"')};
  for(let i=0;i<xs.length-1;i++){const p=xs[i],q=xs[i+1],v=V(p+eps),m1=M(p+eps),m2=M(q-eps);
   s+=`<rect x="${X(p)}" y="${v>0?zV-v*kv:zV}" width="${(q-p)*k}" height="${Math.abs(v)*kv}" fill="${col('blu')}" fill-opacity=".22" stroke="${col('blu')}"/>`;
   put((X(p)+X(q))/2,v>=0?zV-v*kv-6:zV-v*kv+18,f(v,b.dv??1));
   s+=`<polygon points="${X(p)},${zM} ${X(p)},${zM-m1*km} ${X(q)},${zM-m2*km} ${X(q)},${zM}" fill="${col('mag')}" fill-opacity=".2" stroke="${col('mag')}"/>`;
   [[p,m1,1],[q,m2,-1]].forEach(([u,m,d])=>{const j=u>0&&u<b.L&&Math.abs(M(u-eps)-M(u+eps))>mm*1e-3&&M(u-eps)*M(u+eps)>0;if(Math.abs(m)>mm*1e-4)put(X(u)+(u===0?22:u===b.L?-22:j?d*22:0),m>0?zM-m*km-6:zM-m*km+18,f(m,b.dm??1))})}
  s+=lab+`<line x1="${X(x)}" x2="${X(x)}" y1="${y-60}" y2="${h-8}" stroke="${col('blu')}" stroke-width="2.5" ${DASH}/><circle cx="${X(x)}" cy="${zV-V(x)*kv}" r="5" fill="${col('blu')}"/><circle cx="${X(x)}" cy="${zM-M(x)*km}" r="5" fill="${col('mag')}"/>`;
  svg.innerHTML=s;out.textContent=f(x,b.dx??2)+' '+b.u;
  const left=ev.filter(e=>e.x<=x&&e.F),sg=(v,i)=>(v<0?'− ':i?'+ ':'')+f(Math.abs(v),b.dv??1);
  eq.innerHTML=`${left.map((e,i)=>sg(e.F,i)).join(' ')||'0'} + V = 0 &nbsp;⟹&nbsp; V = ${f(V(x),b.dv??1)} ${b.fu}<br>M = ${f(M(x),b.dm??1)} ${b.mu} <span class="h">(${Math.abs(M(x))<mm*1e-3?'אין כפיפה':M(x)>0?'חיובי, "חיוך"':'שלילי'})</span>`};
 el.querySelectorAll('input').forEach(i=>i.addEventListener('input',draw));draw();return draw}

/* ---- מסבך עם פתרון בצעדים ---- */
function truss(id,o){const el=$(id),xs=Object.values(o.J).map(p=>p[0]),ys=Object.values(o.J).map(p=>p[1]),W=Math.max(...xs)-Math.min(...xs),H=Math.max(...ys)-Math.min(...ys),k=Math.min(580/W,(o.maxH||230)/H),h=H*k+(o.top||100)+90,x0=400-W*k/2-Math.min(...xs)*k,P={};
 for(const j in o.J)P[j]=[x0+o.J[j][0]*k,(o.top||100)+(Math.max(...ys)-o.J[j][1])*k];
 el.innerHTML=`<div class="fig"><svg viewBox="0 0 800 ${h}" role="img" aria-label="מסבך. הכוחות במוטות מתגלים צעד אחר צעד"></svg></div><div class="legend">${o.zero?'':'<span><i style="background:var(--blu)"></i>מתיחה</span><span><i style="background:var(--mag)"></i>לחיצה</span>'}<span><i style="background:var(--line);border:1px dashed var(--ink)"></i>מוט אפס</span></div><div class="btns"><button type="button">הצעד הבא</button><button type="button">הצעד הקודם</button><button type="button">הכול</button></div><p class="say" aria-live="polite"></p>`;
 const svg=el.querySelector('svg'),[nx,pv,al]=el.querySelectorAll('button'),say=el.querySelector('.say');let n=0;
 const draw=()=>{const known=new Set(o.steps.slice(0,n).flatMap(s=>s.m)),cur=n?o.steps[n-1]:null;let s='';
  for(const j in o.sup||{})s+=o.sup[j][0]==='w'?wall(P[j][0]-26,-1,P[j][1]-26,52)+`<polygon points="${P[j]} ${P[j][0]-26},${P[j][1]-14} ${P[j][0]-26},${P[j][1]+14}" fill="var(--soft)"/>`:support(P[j][0],P[j][1],o.sup[j]);
  for(const m in o.F){const a=P[m[0]],b=P[m[1]],v=o.F[m],z=Math.abs(v)<1e-9,on=known.has(m);
   s+=line(a,b,!on?'var(--soft)':z?'var(--soft)':col(v>0?'blu':'mag'),on&&!z?7:4,on&&z?DASH:'')}
  for(const m in o.F)if(known.has(m)){const a=P[m[0]],b=P[m[1]],t=(o.at&&o.at[m])||.5;s+=T(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+6,o.lab?o.lab(m):f(Math.abs(o.F[m]),o.d??1),o.small?'class="sm"':'')}
  (o.load||[]).forEach(q=>{const p=P[q.j];s+=q.d==='down'?(q.tail?arrow(p[0],p[1]+8,p[0],p[1]+58,'mag')+T(p[0]+(q.dx||0),p[1]+78,q.l):arrow(p[0],p[1]-62,p[0],p[1]-9,'mag')+T(p[0]+(q.dx||0),p[1]-68,q.l)):arrow(p[0]-62,p[1],p[0]-9,p[1],'mag')+T(p[0]-82,p[1]+6,q.l)});
  for(const j in P){const c=cur&&cur.j===j;if(c)s+=`<circle cx="${P[j][0]}" cy="${P[j][1]}" r="15" fill="none" stroke="${col('grn')}" stroke-width="4"/>`;s+=pin(P[j]);const d=(o.off&&o.off[j])||[-16,-12];s+=T(P[j][0]+d[0],P[j][1]+d[1],j)}
  svg.innerHTML=s;say.textContent=cur?`צעד ${n} מתוך ${o.steps.length}: ${cur.t}`:(o.intro||'לחיצה על "הצעד הבא" פותרת את המסבך צומת אחר צומת.');pv.disabled=!n;nx.disabled=al.disabled=n===o.steps.length};
 nx.onclick=()=>{n++;draw()};pv.onclick=()=>{n--;draw()};al.onclick=()=>{n=o.steps.length;draw()};draw()}

/* ---- וקטורים במישור ---- */
function plane(svg,r,items){const [x1,x2,y1,y2]=r,k=Math.min(700/(x2-x1),340/(y2-y1)),X=x=>400+(x-(x1+x2)/2)*k,Y=y=>190-(y-(y1+y2)/2)*k;let s='';
 for(let i=Math.ceil(x1);i<=x2;i++)s+=line([X(i),Y(y1)],[X(i),Y(y2)],'var(--line)',1);for(let i=Math.ceil(y1);i<=y2;i++)s+=line([X(x1),Y(i)],[X(x2),Y(i)],'var(--line)',1);
 s+=line([X(x1),Y(0)],[X(x2),Y(0)],'var(--soft)',1.5)+line([X(0),Y(y1)],[X(0),Y(y2)],'var(--soft)',1.5);
 items.forEach(v=>{s+=v.dash?line([X(v.a[0]),Y(v.a[1])],[X(v.b[0]),Y(v.b[1])],col(v.c||'soft'),2.5,DASH):arrow(X(v.a[0]),Y(v.a[1]),X(v.b[0]),Y(v.b[1]),v.c,5);
  if(v.l)s+=T(X((v.a[0]+v.b[0])/2)+(v.o?v.o[0]:0),Y((v.a[1]+v.b[1])/2)+(v.o?v.o[1]:-10),v.l)});svg.innerHTML=s}

/* ---- ציור במרחב עם סיבוב. הציר השלישי של הפונקציה הוא "למעלה" ---- */
function space(id,o){const el=$(id);el.innerHTML=`<div class="fig"><svg viewBox="0 0 800 ${o.h||420}" role="img" aria-label="${o.alt}"></svg></div><div class="ctl"><label for="${id}r">סיבוב המבט</label><input type="range" id="${id}r" min="${o.min??-80}" max="${o.max??80}" value="${o.yaw}"><output></output></div>`;
 const svg=el.querySelector('svg'),r=$(id+'r');const draw=()=>{const a=r.value*Math.PI/180,t=(o.tilt||20)*Math.PI/180;
  const P=(p)=>{const u=p[0]-o.c[0],v=p[1]-o.c[1],w=p[2]-o.c[2],x=u*Math.cos(a)-v*Math.sin(a),d=u*Math.sin(a)+v*Math.cos(a);return[400+x*o.k,(o.h||420)/2-(w*Math.cos(t)+d*Math.sin(t))*o.k]};
  svg.innerHTML=o.draw(P,{l:(p,q,c='var(--ink)',w=3,d='')=>line(P(p),P(q),c,w,d),a:(p,q,c,w=5)=>arrow(...P(p),...P(q),c,w),t:(p,s,dx=0,dy=0,x='')=>T(P(p)[0]+dx,P(p)[1]+dy,s,x),p:p=>pin(P(p))});r.nextElementSibling.textContent=r.value+'°'};
 r.addEventListener('input',draw);draw()}
