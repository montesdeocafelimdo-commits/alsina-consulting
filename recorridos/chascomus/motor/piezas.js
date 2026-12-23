/* Piezas para armar un lugar. Medidas en metros. Norte es -z; x negativo es el oeste.
   Todo va a un "lote": casa (interior), techo, frente (fachada), plaza (lo de afuera, adelante),
   cupula (sólo se ve caminando) y ciudad (lo que se ve al final).
   Dentro de en(sala,…) las medidas son de la sala: x negativo es la izquierda de quien entra, z negativo es hacia adelante. */
window.PIEZAS=(()=>{
const C={pared:'#F4EFE4',zocalo:'#D9A55B',piso:'#D9D2C3',piso2:'#B9B2A4',madera:'#7A4E30',madera2:'#A87749',techo:'#FBF8F1',linea:'#00A9B0',
 laguna:'#5FA9BF',pasto:'#A9B98A',calle:'#C9C2B4',bronce:'#C79A45',papel:'#FFFDF6',beige:'#D8C7A6',verde:'#2F5A46'};
const G=.3,PW=2.2,PH=3.1;
const lotes={};
const lote=n=>lotes[n]||(lotes[n]={p:[],n:[],c:[],k:[],e:[]});
const col=new THREE.Color();let MT=null;
function suma(n,geo,color,corte=0,arista=true){
  if(MT)geo.applyMatrix4(MT);
  const L=lote(n),g=geo.index?geo.toNonIndexed():geo;col.set(color);
  const P=g.attributes.position.array,N=g.attributes.normal.array;
  for(let i=0;i<P.length;i++){L.p.push(P[i]);L.n.push(N[i])}
  for(let i=0;i<P.length/3;i++){L.c.push(col.r,col.g,col.b);L.k.push(corte)}
  if(arista){const a=new THREE.EdgesGeometry(geo,30).attributes.position.array;for(let i=0;i<a.length;i++)L.e.push(a[i])}
}
function caja(n,x,y,z,w,h,d,color,o={}){const g=new THREE.BoxGeometry(w,h,d);if(o.rx)g.rotateX(o.rx);if(o.rz)g.rotateZ(o.rz);if(o.ry)g.rotateY(o.ry);g.translate(x,y+h/2,z);suma(n,g,color,o.corte||0,o.arista!==false)}
function cil(n,x,y,z,r,h,color,o={}){const g=new THREE.CylinderGeometry(o.r2??r,r,h,o.s||20);g.translate(x,y+h/2,z);suma(n,g,color,o.corte||0,o.arista!==false)}
function bola(n,x,y,z,r,color){const g=new THREE.IcosahedronGeometry(r,1);g.translate(x,y,z);suma(n,g,color,0,false)}
/* pared con huecos [desde, hasta, alto desde, alto hasta]. eje 'x': corre en x a z fija; eje 'z': corre en z a x fija */
function pared(eje,fijo,a,b,h,huecos,color,corte=0,n='casa'){
  const pone=(u0,u1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;const m=(u0+u1)/2,l=u1-u0;
    eje==='x'?caja(n,m,y0,fijo,l,y1-y0,G,color,{corte,arista:false}):caja(n,fijo,y0,m,G,y1-y0,l,color,{corte,arista:false})};
  let u=a;for(const q of huecos.slice().sort((p,q)=>p[0]-q[0])){pone(u,q[0],0,h);pone(q[0],q[1],0,q[2]);pone(q[0],q[1],q[3],h);u=q[1]}
  pone(u,b,0,h)}
const PUERTA=[-PW/2-.06,PW/2+.06,0,PH+.06];
/* marco de una puerta: en la pared de eje dado, centrada en c, apoyada en y */
function marco(z,color,eje='x',c=0,y=0,corte=0,n='casa'){const o={corte};const b=(u,yy,w,h,d)=>eje==='x'?caja(n,c+u,y+yy,z,w,h,d,color,o):caja(n,z,y+yy,c+u,d,h,w,color,o);
  for(const s of[-1,1])b(s*(PW/2+.09),0,.18,PH+.1,G+.16);b(0,PH,PW+.36,.2,G+.16)}

/* ---------- salas ----------
   Cada sala es un rectángulo: x0 < x1 (oeste a este), z0 > z1 (sur a norte), y rumbo: hacia dónde se camina (N, S, E, O).
   Se entra por el medio del lado opuesto al rumbo. y: altura del piso. afuera:true = no se levanta.
   ventanas:{N:[[desde,hasta,alto desde,alto hasta]],…} en metros del mundo, a lo largo de ese lado. sin:['S'] = ese lado no se levanta (lo arma otro, p. ej. la fachada).
   Formato viejo (z0, z1, w, siempre hacia -z) también vale. */
const RUMBO={N:0,O:Math.PI/2,W:Math.PI/2,S:Math.PI,E:-Math.PI/2};
function sala(S){if(S.th!==undefined)return S;
 if(S.x0===undefined){const w=S.w||30;S.x0=-w/2;S.x1=w/2}
 S.rumbo=S.rumbo||'N';const t=S.th=RUMBO[S.rumbo];S.f=[-Math.round(Math.sin(t)),-Math.round(Math.cos(t))];S.r=[Math.round(Math.cos(t)),-Math.round(Math.sin(t))];S.y=S.y||0;
 const mx=(S.x0+S.x1)/2,mz=(S.z0+S.z1)/2,lx=S.x1-S.x0,lz=S.z0-S.z1;S.cx=mx;S.cz=mz;
 S.ent={N:[mx,S.z0],S:[mx,S.z1],O:[S.x1,mz],W:[S.x1,mz],E:[S.x0,mz]}[S.rumbo];
 [S.largo,S.ancho]=/N|S/.test(S.rumbo)?[lz,lx]:[lx,lz];return S}
/* de medidas de la sala a medidas del mundo */
const aMundo=(S,x,z)=>[S.ent[0]+S.r[0]*x-S.f[0]*z,S.ent[1]+S.r[1]*x-S.f[1]*z];
function en(S,fn){sala(S);MT=new THREE.Matrix4().makeRotationY(S.th).setPosition(S.ent[0],S.y,S.ent[1]);try{fn()}finally{MT=null}}
/* el camino de la sala i a la i+1: puntos en planta, alturas y largo de la escalera si sube */
function camino(SALAS,i){const A=sala(SALAS[i]),B=sala(SALAS[i+1]),D=B.ent,pa=[A.ent[0]+A.f[0]*.9,A.ent[1]+A.f[1]*.9],pb=[D[0]+B.f[0]*.9,D[1]+B.f[1]*.9];
 const pts=[pa];if(A.rumbo!==B.rumbo)pts.push([D[0]-B.f[0]*1.7,D[1]-B.f[1]*1.7]);pts.push(D,pb);return {pts,y0:A.y,y1:B.y,sube:Math.max(0,B.y-A.y)*1.8}}

/* Levanta pisos, paredes, techos, zócalos, puertas, escaleras y la línea del piso a partir de la lista de salas.
   o.extra: espacios que no son paradas (un patio: patio:true no lleva techo ni paredes propias).
   o.desde: desde dónde se mira sin techo; las paredes de ese lado se cortan bajas en esa vista. */
function armar(SALAS,o={}){
 SALAS.forEach(sala);const extra=(o.extra||[]).map(sala),dentro=[...SALAS.filter(s=>!s.afuera),...extra];
 const k=v=>Math.round(v*100)/100;
 /* puertas: la entrada de cada sala, en el lado que comparte con la anterior */
 const PU=[];for(let i=1;i<SALAS.length;i++){const S=SALAS[i],A=SALAS[i-1],eje=/N|S/.test(S.rumbo)?'x':'z';
  PU.push({eje,fijo:k(eje==='x'?S.ent[1]:S.ent[0]),c:eje==='x'?S.ent[0]:S.ent[1],y:Math.max(S.y,A.y),borde:A.afuera||S.afuera})}
 /* qué paredes se cortan en la vista sin techo: todas menos las del fondo, vistas desde o.desde */
 const d=o.desde||[60,60,0],X0=Math.min(...dentro.map(s=>s.x0)),X1=Math.max(...dentro.map(s=>s.x1)),Z0=Math.max(...dentro.map(s=>s.z0)),Z1=Math.min(...dentro.map(s=>s.z1));
 const corta=(eje,f)=>eje==='z'?k(f)!==k(d[0]>(X0+X1)/2?X0:X1):k(f)!==k(d[2]>(Z0+Z1)/2?Z1:Z0);
 const LAD=S=>({S:['x',S.z0,S.x0,S.x1],N:['x',S.z1,S.x0,S.x1],O:['z',S.x0,S.z1,S.z0],E:['z',S.x1,S.z1,S.z0]});
 const lineas={},vent={};
 for(const S of dentro){
  const L=S.z0-S.z1,W=S.x1-S.x0;
  caja('casa',S.cx,-.2,S.cz,W,.2,L,S.piso||C.piso,{arista:false});
  if(!S.liso){const nx=Math.round(W),nz=Math.round(L),tx=W/nx,tz=L/nz;for(let x=0;x<nx;x++)for(let z=0;z<nz;z++)if((x+z)%2)caja('casa',S.x0+(x+.5)*tx,-.19,S.z0-(z+.5)*tz,tx,.194,tz,S.piso2||C.piso2,{arista:false})}
  if(S.patio)continue;
  caja('techo',S.cx,S.h,S.cz,W+G,.2,L+G,C.techo,{arista:false});
  for(const [lado,[eje,f,a,b]]of Object.entries(LAD(S))){const key=eje+k(f);(lineas[key]=lineas[key]||{eje,f:k(f),tr:[]});
   if(!(S.sin||[]).includes(lado))lineas[key].tr.push([a,b,S.h]);
   for(const v of(S.ventanas||{})[lado]||[])(vent[key]=vent[key]||[]).push(v);
   /* zócalo por dentro, cortado en las puertas */
   const adentro=lado==='S'||lado==='E'?-.17:.17,hu=PU.filter(p=>p.eje===eje&&p.fijo===k(f)&&p.y<.5).map(p=>[p.c-PW/2-.1,p.c+PW/2+.1]).sort((p,q)=>p[0]-q[0]);
   let u=a+.15;const tira=(u0,u1)=>{if(u1-u0<.05)return;const m=(u0+u1)/2,c=corta(eje,f)?1:0;eje==='x'?caja('casa',m,0,f+adentro,u1-u0,.28,.05,C.zocalo,{arista:false,corte:c}):caja('casa',f+adentro,0,m,.05,.28,u1-u0,C.zocalo,{arista:false,corte:c})};
   for(const h of hu){if(h[1]<u||h[0]>b)continue;tira(u,h[0]);u=h[1]}tira(u,b-.15)}}
 /* cada línea de pared se levanta una vez, con la altura de la sala más alta que toca */
 for(const [key,Li]of Object.entries(lineas)){if(!Li.tr.length)continue;const cs=[...new Set(Li.tr.flatMap(t=>[t[0],t[1]]))].sort((a,b)=>a-b),tramos=[];
  for(let j=0;j<cs.length-1;j++){const m=(cs[j]+cs[j+1])/2,h=Math.max(0,...Li.tr.filter(t=>t[0]<=m&&t[1]>=m).map(t=>t[2]));if(!h)continue;const u=tramos[tramos.length-1];u&&u[1]===cs[j]&&u[2]===h?u[1]=cs[j+1]:tramos.push([cs[j],cs[j+1],h])}
  const hu=[...PU.filter(p=>p.eje===Li.eje&&p.fijo===Li.f).map(p=>[p.c-PW/2-.06,p.c+PW/2+.06,p.y,p.y+PH+.06]),...(vent[key]||[])];
  for(const [a,b,h]of tramos)pared(Li.eje,Li.f,a,b,h,hu.filter(q=>(q[0]+q[1])/2>a&&(q[0]+q[1])/2<b),C.pared,corta(Li.eje,Li.f)?1:0)}
 for(const p of PU)marco(p.fijo,p.borde?C.zocalo:C.madera,p.eje,p.c,p.y,corta(p.eje,p.fijo)?1:0);
 /* escalera cuando la sala siguiente está más alta */
 for(let i=0;i+1<SALAS.length;i++){const c=camino(SALAS,i),A=SALAS[i];if(!c.sube)continue;const n=Math.ceil((c.y1-c.y0)/.17),pz=c.sube/n;
  en(A,()=>{for(let s=0;s<n;s++)caja('casa',0,0,-A.largo+c.sube-(s+.5)*pz,2.6,(s+1)*(c.y1-c.y0)/n,pz,s%2?C.madera:C.madera2,{arista:s%3===0});
   for(const x of[-1.38,1.38]){const g=new THREE.BoxGeometry(.12,.1,Math.hypot(c.sube,c.y1-c.y0));g.rotateX(Math.atan2(c.y1-c.y0,c.sube));g.translate(x,(c.y1-c.y0)/2+.95,-A.largo+c.sube/2);suma('casa',g,C.madera);
    for(let s=0;s<n;s+=3)caja('casa',x,(s+1)*(c.y1-c.y0)/n,-A.largo+c.sube-(s+.5)*pz,.05,.95,.05,C.madera,{arista:false})}})}
 /* la línea del piso sigue el camino, en las salas de planta baja */
 if(o.linea!==false)for(let i=0;i+1<SALAS.length;i++){const c=camino(SALAS,i);if(c.y0||c.y1&&!c.sube)continue;const P=[...c.pts];if(i===0)P.unshift(SALAS[0].ent);if(c.sube){const D=P[P.length-2],B=SALAS[i+1];P.splice(P.length-2,2,[D[0]-B.f[0]*c.sube,D[1]-B.f[1]*c.sube])}
  for(let j=0;j+1<P.length;j++){const [x0,z0]=P[j],[x1,z1]=P[j+1],l=Math.hypot(x1-x0,z1-z0);if(l<.01)continue;caja('casa',(x0+x1)/2,.004,(z0+z1)/2,.16,.012,l+.16,o.linea||C.linea,{arista:false,ry:Math.atan2(x1-x0,z1-z0)})}}}
return {C,G,PW,PH,PUERTA,lotes,suma,caja,cil,bola,pared,marco,armar,sala,en,aMundo,camino};
})();
