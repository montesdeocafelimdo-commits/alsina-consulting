/* Motor del recorrido. Un solo valor, `pos` (0 a la última sala), mueve la cámara, las imágenes y los textos.
   Cada imagen se proyecta sobre el edificio desde el punto exacto de su guía. */
(()=>{
const {SALAS,arriba,alta:parado}=EDIFICIO,{lotes,PH,sala,camino,aMundo}=PIEZAS,$=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mez=(a,b,t)=>a+(b-a)*t,suave=t=>t*t*(3-2*t),tramo=(t,a,b)=>suave(lim((t-a)/(b-a)));
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,FOTOS=window.FOTOS||{};
const K=window.CONTENIDO,TEXTOS=K.salas,N=SALAS.length-1;
if(TEXTOS.length!==SALAS.length)console.error('contenido.js tiene '+TEXTOS.length+' salas y edificio.js '+SALAS.length);
SALAS.forEach(sala);
const DEN=SALAS.filter(s=>!s.afuera),BX0=Math.min(...DEN.map(s=>s.x0)),BX1=Math.max(...DEN.map(s=>s.x1)),BZ0=Math.max(...DEN.map(s=>s.z0)),BZ1=Math.min(...DEN.map(s=>s.z1)),BCX=(BX0+BX1)/2,BCZ=(BZ0+BZ1)/2;

/* ---------- escena ---------- */
const lienzo=$('#vista');let R;
try{R=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,preserveDrawingBuffer:Q.has('guia')})}catch(e){if(K.enlace)location.replace(K.enlace.href);return}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const esc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,900);esc.background=new THREE.Color('#E4DED2');
esc.add(new THREE.HemisphereLight('#FFFFFF','#EFE6D6',.93));
const sol=new THREE.DirectionalLight('#FFF1D8',.3);const ZL=Math.max(BX1-BX0,BZ0-BZ1)/2+14;sol.position.set(BCX-34,46,BCZ+26);sol.target.position.set(BCX,0,BCZ);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);
Object.assign(sol.shadow.camera,{left:-ZL,right:ZL,top:ZL,bottom:-ZL,near:1,far:140});sol.shadow.bias=-.001;sol.shadow.normalBias=.02;esc.add(sol,sol.target);

const lisa=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);lisa.needsUpdate=true;
const U={mA:{value:new THREE.Matrix4()},mB:{value:new THREE.Matrix4()},mM:{value:new THREE.Matrix4()},tA:{value:lisa},tB:{value:lisa},tM:{value:lisa},
 jA:{value:new THREE.Vector4(0,0,1,1)},jB:{value:new THREE.Vector4(0,0,1,1)},jM:{value:new THREE.Vector4(0,0,1,1)},hay:{value:new THREE.Vector3()},paso:{value:0},arriba:{value:0},pc:{value:new THREE.Vector3()},pn:{value:new THREE.Vector2(0,-1)},ojo:{value:new THREE.Vector3()},tapa:{value:new THREE.Vector4()},tapaSi:{value:0}};
const FRAG=`varying vec3 vP;varying float vK;uniform mat4 mA,mB,mM;uniform sampler2D tA,tB,tM;uniform vec4 jA,jB,jM;uniform vec3 hay,pc,ojo;uniform vec2 pn;uniform vec4 tapa;uniform float paso,arriba,tapaSi;
vec3 foto(mat4 M,sampler2D t,vec4 j){vec4 c=M*vec4(vP,1.);vec2 u=c.xy/max(c.w,.05)*.5;u.y*=j.w;return texture2D(t,clamp(u*j.z+.5+j.xy,.002,.998)).rgb;}
float dentro(mat4 M,vec4 j){vec4 c=M*vec4(vP,1.);vec2 u=c.xy/c.w*.5;u.y*=j.w;u=abs(u*j.z+j.xy);return 1.-smoothstep(.455,.495,max(u.x,u.y));}
/* 1 si desde la cámara A este punto se ve por la puerta; si lo tapa la pared, manda la imagen B */
float masAlla(){return dot(vP.xz-pc.xz,pn);}
float porPuerta(){float d=masAlla(),e=dot(ojo.xz-pc.xz,pn);if(d<=e+.001)return 0.;vec3 q=ojo+(vP-ojo)*(-e/(d-e));float h=q.y-pc.y;return step(abs(dot(q.xz-pc.xz,vec2(-pn.y,pn.x))),1.0)*step(h,3.02)*step(-.02,h);}`;
function material(o={}){const m=new THREE.MeshPhongMaterial({vertexColors:true,shininess:0,specular:0,shadowSide:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute float corte;varying vec3 vP;varying float vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;vK=corte;');
  s.fragmentShader=FRAG+'\n'+s.fragmentShader.replace('void main() {',`void main() {
   if(tapaSi>.5&&dot(vP.xz-tapa.xy,tapa.zw)<0.)discard;
   ${o.corta?'if(vP.y>mix(99.,.55,arriba))discard;':''}
   if(vK>.5&&vK<1.5&&vP.y>mix(9.,.55,arriba))discard;
   if(vK>1.5&&vP.x>1.3&&vP.y>mix(9.,.55,arriba))discard;
   ${o.techo?'if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<arriba*5.+.001*step(.0001,arriba)||arriba>.2)discard;':''}`)
  .replace('#include <dithering_fragment>',`vec3 b=gl_FragColor.rgb;
   vec3 a=hay.x>0.?mix(b,foto(mA,tA,jA),hay.x):b;
   float mas=step(.16,masAlla());
   if(mas>.5){float q=hay.x>0.?max(paso,1.-porPuerta()):paso;if(q>0.)a=mix(a,hay.y>0.?mix(b,foto(mB,tB,jB),hay.y):b,q);}
   if(arriba>0.)a=mix(a,hay.z>0.?mix(b,foto(mM,tM,jM),hay.z*dentro(mM,jM)):b,arriba);
   gl_FragColor=vec4(a,1.);`)};
 m.customProgramCacheKey=()=>'c'+(o.techo?1:0)+(o.corta?1:0);return m}
for(const k of['casa','techo','frente','plaza','cupula','ciudad'])lotes[k]=lotes[k]||{p:[],n:[],c:[],k:[],e:[]};
const rayas=new THREE.LineBasicMaterial({color:'#3B3226',transparent:true,opacity:.2}),P={};
for(const k in lotes){const L=lotes[k],g=new THREE.BufferGeometry();const f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
 f('position',L.p,3);f('normal',L.n,3);f('color',L.c,3);f('corte',L.k,1);
 const m=P[k]=new THREE.Mesh(g,material(k==='techo'?{techo:true}:k==='frente'?{corta:true}:{}));m.castShadow=k!=='ciudad';m.receiveShadow=true;m.frustumCulled=false;esc.add(m);
 if(L.e.length&&!/plaza|cupula/.test(k)){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(L.e,3));const l=new THREE.LineSegments(e,rayas);l.frustumCulled=false;P['r'+k]=l;esc.add(l)}}
P.techo.material.side=THREE.DoubleSide;
/* cielo */
{const g=new THREE.SphereGeometry(420,32,20),c=[],a=new THREE.Color('#F2EBDD'),b=new THREE.Color('#A9CBD8'),q=new THREE.Color(),y=g.attributes.position;
 for(let i=0;i<y.count;i++){q.copy(a).lerp(b,lim(y.getY(i)/260));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'attribute vec3 color;varying vec3 vP,vC;varying float vK;void main(){vC=color;vK=0.;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
  fragmentShader:'varying vec3 vC;'+FRAG+'void main(){vec3 a=hay.x>0.?mix(vC,foto(mA,tA,jA),hay.x):vC;if(dot(vP.xz-pc.xz,pn)>.16&&paso>0.)a=mix(a,hay.y>0.?mix(vC,foto(mB,tB,jB),hay.y):vC,paso);gl_FragColor=vec4(a,1.);}'});
 P.cielo=new THREE.Mesh(g,m);P.cielo.frustumCulled=false;esc.add(P.cielo)}
/* carteles: el nombre de la sala en la pared de enfrente y, sobre la puerta que sigue, adónde lleva */
const colgados=[],css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function letrero(txt,an,al,fondo,tinta,px){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*al/an);const x=c.getContext('2d');x.fillStyle=fondo;x.fillRect(0,0,c.width,c.height);x.fillStyle=tinta;x.textAlign='center';x.textBaseline='middle';
 let p=px;x.font=`800 ${p}px BC`;while(x.measureText(txt).width>c.width*.9&&p>24){p-=4;x.font=`800 ${p}px BC`}x.fillText(txt,512,c.height*.55);
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(an,al),new THREE.MeshBasicMaterial({map:t}))}
function cuelga(){SALAS.forEach((S,i)=>{if(S.afuera)return;
  const B1=SALAS[i+1],recto=B1&&B1.rumbo===S.rumbo&&B1.y===S.y,q=S.cartel||(recto&&S.h<PH+1.9?[-Math.min(S.ancho/2-1.75,2.9),PH+.55]:[0,Math.min(S.h-.75,PH+1.15)]),m=letrero(TEXTOS[i].n,3,.586,css('--navy'),css('--crema'),128),[x,z]=aMundo(S,q[0],-S.largo+.2);
  m.position.set(x,S.y+q[1],z);m.rotation.y=S.th;m.userData.ve=p=>Math.abs(p-i)<.6;esc.add(m);colgados.push(m);
  if(i<N){const B=SALAS[i+1],n=letrero('Sigue: '+TEXTOS[i+1].n+' →',2.3,.42,css('--crema'),css('--navy'),112);
   n.position.set(B.ent[0]-B.f[0]*.42,Math.max(S.y,B.y)+PH+.52,B.ent[1]-B.f[1]*.42);n.rotation.y=B.th;n.userData.ve=p=>p>i-.5&&p<i+.93;esc.add(n);colgados.push(n)}});sucio=true}

/* ---------- cámaras ---------- */
const TV=.6,ASP=1.5;/* la guía es 3:2 */
const camFoto=i=>{const S=SALAS[i],d=S.atras??(i?1:0),c=new THREE.PerspectiveCamera(2*Math.atan(TV)*180/Math.PI,ASP,.1,900);c.position.set(S.ent[0]-S.f[0]*d,S.y+1.65,S.ent[1]-S.f[1]*d);c.lookAt(c.position.x+S.f[0],c.position.y+Math.tan(S.inclina||0),c.position.z+S.f[1]);c.updateMatrixWorld();return c};
const CF=SALAS.map((_,i)=>camFoto(i));
const camM=new THREE.PerspectiveCamera(27,ASP,.1,900);camM.position.set(...arriba.desde);camM.lookAt(...arriba.hacia);camM.updateMatrixWorld();
/* celular parado: el edificio se ve a lo largo */
const camV=camM.clone();camV.position.set(...(parado||arriba).desde);camV.lookAt(...(parado||arriba).hacia);camV.updateMatrixWorld();
const mat=c=>new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
const MF=CF.map(mat);U.mM.value.copy(mat(camM));
/* hacia dónde mira en cada parada: 1 = todo a la izquierda */
const MIRA=TEXTOS.map(s=>s.mira||0),mirada=n=>W<821?MIRA[n]*.7:MIRA[n];
/* el camino entre paradas: curva suave en planta (Catmull-Rom centrípeta), el giro antes de la puerta y la escalera */
function cr(P0,P1,P2,P3,t){const d=(a,b)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]))||1e-4,t1=d(P0,P1),t2=t1+d(P1,P2),t3=t2+d(P2,P3),u=t1+(t2-t1)*t;
 const L=(A,B,a,b)=>{const k=(u-a)/(b-a);return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]},A1=L(P0,P1,0,t1),A2=L(P1,P2,t1,t2),A3=L(P2,P3,t2,t3);return L(L(A1,A2,0,t2),L(A2,A3,t1,t3),t1,t2)}
const CAM=[];for(let i=0;i<N;i++){const c=camino(SALAS,i),P=c.pts,n=P.length,E=[[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],...P,[2*P[n-1][0]-P[n-2][0],2*P[n-1][1]-P[n-2][1]]],m=[];
 for(let j=1;j<E.length-2;j++)for(let t=0;t<=24;t++){if(t===24&&j<E.length-3)continue;m.push(cr(E[j-1],E[j],E[j+1],E[j+2],t/24))}
 let L=0;m.forEach((q,j)=>{if(j)L+=Math.hypot(q[0]-m[j-1][0],q[1]-m[j-1][1]);q[2]=L});
 const D=P[n-2];let sd=0,b=1e9;for(const q of m){const e=Math.hypot(q[0]-D[0],q[1]-D[1]);if(e<b){b=e;sd=q[2]}}
 const a=SALAS[i].th,z=SALAS[i+1].th;CAM.push({m,L,sd,c,a,d:Math.atan2(Math.sin(z-a),Math.cos(z-a))})}
function enCamino(p,o={}){const i=Math.min(N-1,Math.floor(p)),f=p-i,K=CAM[i],s=f*K.L,m=K.m;let j=1;while(j<m.length-1&&m[j][2]<s)j++;const q0=m[j-1],q1=m[j],t=lim((s-q0[2])/((q1[2]-q0[2])||1)),fd=K.sd/K.L;
 o.x=mez(q0[0],q1[0],t);o.z=mez(q0[1],q1[1],t);o.inc=mez(SALAS[i].inclina||0,SALAS[i+1].inclina||0,tramo(f,.55,1));o.yaw=K.a+K.d*tramo(f,Math.max(0,fd-.5),Math.max(.05,fd-.02));
 o.y=1.65+K.c.y0+(K.c.y1-K.c.y0)*(K.c.sube?lim((s-(K.sd-K.c.sube))/K.c.sube):tramo(f,.3,.9));return o}

/* ---------- imágenes ---------- */
const tex={};
function pone(k,src,aj={}){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const t=new THREE.Texture(im);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=4;t.needsUpdate=true;
  tex[k]&&tex[k].t.dispose();tex[k]={t,ve:0,j:new THREE.Vector4(aj.x||0,aj.y||0,aj.zoom||1,(im.width/im.height)/ASP)};avisa();sucio=true};im.onerror=()=>console.warn('No pude abrir la imagen de',k);im.src=src}
for(const k in FOTOS)if(FOTOS[k]&&FOTOS[k].src)pone(k,FOTOS[k].src,FOTOS[k]);
function avisa(){$('#aviso').textContent=Object.keys(tex).length?K.avisoIA:K.aviso}avisa();

/* ---------- estado ---------- */
let pos=0,meta=0,arr=1,arrMeta=1,viaje=null,mira=0,miraM=0,miraY=0,miraYM=0,sucio=true,abierto=false,ult=0,ultMov=0,dir=1,W,H,sombra='';
const raton={x:0,y:0};
function medida(){W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,W<821?2:1.6));R.setSize(W,H,false);sucio=true}
addEventListener('resize',medida);medida();
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3(),eu=new THREE.Euler(0,0,0,'YXZ'),cp={};let rumbo=0;
function camara(){const a=W/H;enCamino(pos,cp);
  /* caminando */
  const th=TV*ASP;let tv=Math.min(TV*.9,th*.86/a);vb.set(cp.x,cp.y,cp.z);
  const libre=Math.max(.05,Math.atan(th)-Math.atan(tv*a));rumbo=cp.yaw+mira*(libre+.1);eu.set(cp.inc+miraY*.1+raton.y*.012,rumbo+raton.x*.02,0);qb.setFromEuler(eu);
  if(arr<=0){cam.position.copy(vb);cam.quaternion.copy(qb)}
  else{/* desde arriba */
    let tm=Math.tan(27/2*Math.PI/180);const alta=a<.8&&!tex.maqueta,c=alta?camV:camM;if(alta)tm*=1.42;else if(a<ASP)tm*=ASP/a*(W<821?.6:1);
    va.copy(c.position);qa.copy(c.quaternion);va.z+=-mira*(alta?4:W<821?20:5);va.y-=miraY*4;
    const e=suave(arr);cam.position.lerpVectors(vb,va,e);cam.position.y=mez(vb.y,va.y,Math.pow(e,.8));cam.quaternion.copy(qb).slerp(qa,tramo(arr,.05,.95));tv=mez(tv,tm,e)}
  cam.fov=2*Math.atan(tv)*180/Math.PI;cam.aspect=a;
  /* deja libre el lugar del cartel */
  const dx=W>820?mez(.07,.015,suave(arr))*W:0,dy=W<821?mez(.11,.14,arr)*H:arr>0?.05*H*arr:0;
  if(dx||dy)cam.setViewOffset(W,H,dx,dy,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function dibuja(){camara();const i=Math.min(N-1,Math.floor(pos)),f=pos-i,A=tex[i],B=tex[i+1],M=tex.maqueta,S=SALAS[i+1];
  U.mA.value.copy(MF[i]);U.mB.value.copy(MF[i+1]);U.tA.value=A?A.t:lisa;U.tB.value=B?B.t:lisa;U.tM.value=M?M.t:lisa;A&&U.jA.value.copy(A.j);B&&U.jB.value.copy(B.j);M&&U.jM.value.copy(M.j);
  U.hay.value.set(A?A.ve:0,B?B.ve:0,M?M.ve:0);U.paso.value=tramo(f,.38,.86);U.pc.value.set(S.ent[0],Math.max(S.y,SALAS[i].y),S.ent[1]);U.pn.value.set(S.f[0],S.f[1]);U.ojo.value.copy(CF[i].position);U.arriba.value=suave(arr);
  const adentro=pos>.95&&arr<.02&&!S.afuera;P.plaza.visible=!adentro;P.cupula.visible=!adentro&&arr<.4;P.ciudad.visible=arr<.35;P.cielo.visible=arr<.35;
  colgados.forEach(c=>c.visible=arr<.02&&c.userData.ve(pos));
  rayas.opacity=.2*(1-Math.max(U.hay.value.x*(1-U.paso.value)*(1-arr),U.hay.value.y*U.paso.value*(1-arr),U.hay.value.z*arr));
  const s=arr>.02?'a':'t';if(s!==sombra){sombra=s;P.techo.castShadow=s==='t';R.shadowMap.needsUpdate=true}
  R.render(esc,cam);ubica()}

/* ---------- moverse ---------- */
const llega=()=>{if(arr<.02&&Math.abs(pos-Math.round(pos))<.001){miraM=mirada(Math.round(pos));miraYM=0}};
function ir(n,arriba=false){n=lim(n,0,N);if(arriba){viaje={t:0,d:1.7,a0:arr,a1:1,p0:pos,p1:pos}}
  else if(arr>.02){viaje={t:0,d:1.9,a0:arr,a1:0,p0:n,p1:n};pos=meta=n}
  else{const d=Math.abs(n-pos);if(d<.002)return;viaje={t:0,d:Math.min(4.6,1.5+d*.75),a0:0,a1:0,p0:pos,p1:n}}
  meta=viaje.p1;miraM=miraYM=0;if(!viaje.a1&&viaje.p0===viaje.p1)miraM=mirada(Math.round(n));if(quieto)viaje.t=.9999}
function paso(dt){
  if(viaje){viaje.t=Math.min(1,viaje.t+dt/viaje.d);const e=viaje.t<.5?2*viaje.t**2:1-2*(1-viaje.t)**2;pos=mez(viaje.p0,viaje.p1,e);arr=mez(viaje.a0,viaje.a1,viaje.t);if(viaje.t>=1){pos=meta=viaje.p1;arr=viaje.a1;viaje=null;llega()}sucio=true}
  else if(arr<.02){const q=(tecla.ArrowUp||tecla.KeyW?1:0)-(tecla.ArrowDown||tecla.KeyS?1:0),g=(tecla.ArrowRight||tecla.KeyD?1:0)-(tecla.ArrowLeft||tecla.KeyA?1:0);
    if(q){meta=lim(meta+q*dt*.42,0,N);dir=q;ultMov=performance.now()}if(g)miraM=lim(miraM-g*dt*1.1,-1,1);
    const r=Math.round(meta),des=meta-Math.floor(meta);
    if(!q&&!dedo&&performance.now()-ultMov>260&&Math.abs(meta-r)>.0005){const b=dir>0?(des>.1?Math.ceil(meta):Math.floor(meta)):(des<.9?Math.floor(meta):Math.ceil(meta));ir(b)}
    const o=pos;pos+=(meta-pos)*(quieto?1:1-Math.exp(-dt*7));if(Math.abs(meta-pos)<.0004){pos=meta;llega()}if(o!==pos){sucio=true;if(Math.abs(pos-Math.round(pos))>.08)miraM*=Math.exp(-dt*2.5)}}
  for(const k in tex)if(tex[k].ve<1){tex[k].ve=Math.min(1,tex[k].ve+dt*2);sucio=true}
  const k=1-Math.exp(-dt*8),a=mira,b=miraY;mira+=(miraM-mira)*k;miraY+=(miraYM-miraY)*k;if(Math.abs(a-mira)+Math.abs(b-miraY)>1e-4)sucio=true}

/* ---------- entrada ---------- */
const tecla={};let dedo=null;
addEventListener('wheel',e=>{if(abierto||e.target.closest('.salas,.ajuste'))return;e.preventDefault();if(arr>.02){if(!viaje&&e.deltaY>0)ir(0);return}if(viaje){if(viaje.t<.35)return;meta=pos;viaje=null}
  const d=lim(e.deltaY*(e.deltaMode?30:1),-90,90)*.0021;dir=Math.sign(d)||dir;meta=lim(meta+d,0,N);ultMov=performance.now()},{passive:false});
lienzo.addEventListener('pointerdown',e=>{try{lienzo.setPointerCapture(e.pointerId)}catch(_){}dedo={x:e.clientX,y:e.clientY,m:miraM,n:miraYM,p:meta,t:e.pointerType,eje:0}});
lienzo.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!quieto){raton.x=-(e.clientX/W-.5)*2;raton.y=-(e.clientY/H-.5)*2;sucio=true}if(!dedo)return;
  const dx=e.clientX-dedo.x,dy=e.clientY-dedo.y;if(!dedo.eje&&Math.hypot(dx,dy)>8)dedo.eje=Math.abs(dy)>Math.abs(dx)&&dedo.t!=='mouse'?2:1;
  if(dedo.eje===1){miraM=lim(dedo.m+dx/W*2.1,-1,1);if(dedo.t==='mouse')miraYM=lim(dedo.n+dy/H*1.6,-1,1)}
  if(dedo.eje===2&&!viaje){if(arr>.02){if(dy<-40){dedo=null;ir(0)}}else{const n=lim(dedo.p-dy/H*1.7,0,N);if(n!==meta)dir=Math.sign(n-meta);meta=n;ultMov=performance.now()}}});
for(const t of['pointerup','pointercancel'])lienzo.addEventListener(t,()=>{dedo=null;ultMov=performance.now()-200});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(abierto)cierra();else if(arr<.02)ir(pos,true);return}if(abierto||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input'))return;
  if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();if(arr>.02){if(/Up|KeyW/.test(e.code)&&!viaje)ir(0);return}if(!e.repeat&&/Up|Down|W|S/.test(e.code)&&viaje){meta=pos;viaje=null}tecla[e.code]=1}});
addEventListener('keyup',e=>{tecla[e.code]=0});addEventListener('blur',()=>{for(const k in tecla)tecla[k]=0});

/* ---------- textos y puntos ---------- */
$('#marca').textContent=K.marca;$('.cerrar').textContent=K.volver||'Volver al recorrido';{const e=$('.saltar');if(K.enlace){e.textContent=K.enlace.texto;e.href=K.enlace.href}else e.remove()}
const chips=$('#salas'),cartel=$('#cartel'),capa=$('#puntos');
TEXTOS.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.n;b.onclick=()=>ir(i);chips.append(b)});
const pts=[];
function punto(sala,x,y,z,txt,fn,c){const d=document.createElement('div');d.className='pt';d.dataset.off='';d.innerHTML='<button></button>';const b=d.firstChild;b.textContent=txt;if(c)b.style.setProperty('--c',c);b.onclick=fn;capa.append(d);pts.push({d,sala,v:new THREE.Vector3(x,y,z)})}
TEXTOS.forEach((s,i)=>{const S=SALAS[i],o=S.nombre,v=o&&o.length===3?o:o?[0,o[0],o[1]]:[S.cx,S.y+1.5,S.cz];punto('m',...v,s.n,()=>ir(i))});
/* puntos: en medidas de la sala si EDIFICIO.local, si no del mundo */
(K.puntos||[]).forEach(p=>{const S=SALAS[p.sala],l=EDIFICIO.local,[x,z]=l?aMundo(S,p.x,p.z):[p.x,p.z];punto(p.sala,x,p.y+(l?S.y:0),z,p.n,()=>abre(p.h,p.n),p.c)});
const pr=new THREE.Vector3();
function ubica(){const sala=viaje||Math.abs(pos-Math.round(pos))>.06?-1:Math.round(pos),m=arr>.995&&!viaje;
  for(const p of pts){let on=p.sala==='m'?m:arr<.01&&p.sala===sala;if(on){pr.copy(p.v).project(cam);const x=(pr.x*.5+.5)*W,y=(-pr.y*.5+.5)*H;on=pr.z<1&&x>48&&x<W-48&&y>70&&y<H-90;p.d.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
   if(on===('off'in p.d.dataset)){on?delete p.d.dataset.off:p.d.dataset.off=''}}
  const c=$('#yo');if(c){c.setAttribute('transform',`translate(${(cp.x-PL[0]).toFixed(2)} ${(cp.z-PL[1]).toFixed(2)}) rotate(${(Math.atan2(-Math.cos(rumbo),-Math.sin(rumbo))*180/Math.PI).toFixed(1)})`)}}
/* el planito: el edificio visto de arriba, con el camino */
const PL=[BX0-1,BZ1-1,BX1-BX0+2,BZ0-BZ1+7];
{const re=(x0,x1,z0,z1,a)=>{x0=Math.max(x0,PL[0]);x1=Math.min(x1,PL[0]+PL[2]);z1=Math.max(z1,PL[1]);z0=Math.min(z0,PL[1]+PL[3]);return x1>x0&&z0>z1?`<rect x="${(x0-PL[0]).toFixed(2)}" y="${(z1-PL[1]).toFixed(2)}" width="${(x1-x0).toFixed(2)}" height="${(z0-z1).toFixed(2)}" ${a}/>`:''};
 const r=[...SALAS.filter(s=>s.afuera&&!s.y).map(s=>re(s.x0,s.x1,s.z0,s.z1,'fill="#A9B98A"')),...(EDIFICIO.extra||[]).map(s=>re(s.x0,s.x1,s.z0,s.z1,'fill="#C9D9B8" stroke="#14294D" stroke-width=".25"')),
  ...DEN.map(s=>re(s.x0,s.x1,s.z0,s.z1,'fill="#F3EFE7" stroke="#14294D" stroke-width=".35"')),...SALAS.filter(s=>s.afuera&&s.y).map(s=>re(s.x0,s.x1,s.z0,s.z1,'fill="#E2CFA6" stroke="#14294D" stroke-width=".25"'))].join('');
 const cam=CAM.flatMap(K=>K.m).map(q=>`${(q[0]-PL[0]).toFixed(2)} ${(q[1]-PL[1]).toFixed(2)}`).join('L');
 $('#plano').innerHTML=`<span class="donde"></span><svg viewBox="0 0 ${PL[2].toFixed(2)} ${PL[3].toFixed(2)}" aria-hidden="true">${r}<path d="M${cam}" fill="none" stroke="#00A9B0" stroke-width=".45"/><g id="yo"><path d="M0 0L3.6 -2.3V2.3Z" fill="#E8720C" opacity=".45"/><circle r="1.15" fill="#E8720C"/></g></svg>`}
$('#plano').onclick=()=>ir(pos,true);$('#marca').onclick=()=>ir(pos,true);
document.querySelectorAll('.modos button').forEach(b=>b.onclick=()=>b.dataset.m==='maqueta'?ir(pos,true):arr>.02&&ir(Math.round(pos)));
let visto='';
function textos(){const up=viaje?viaje.a1>.5:arr>.5,n=viaje?viaje.p1:Math.round(pos),k=up?'m':n;if(k===visto)return;visto=k;const s=up?K.maqueta:TEXTOS[n];
  cartel.classList.remove('entra');void cartel.offsetWidth;cartel.children[0].textContent=s.t;cartel.children[1].textContent=s.p;const b=cartel.children[2];b.textContent=s.b;b.onclick=()=>up?ir(0):s.h?abre(s.h,s.t):ir(n+1>N?0:n+1);cartel.classList.add('entra');
  document.body.classList.toggle('sintecho',up);document.querySelectorAll('.modos button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='maqueta')===up));
  [...chips.children].forEach((c,i)=>c.setAttribute('aria-current',!up&&i===n));{const d=$('.donde');if(d)d.innerHTML=up?'':`Estás en <b>${TEXTOS[n].n.replace(/[<&]/g,'')}</b>`}if(!up&&W<821){const c=chips.children[n];chips.scrollTo({left:c.offsetLeft-W/2+c.offsetWidth/2,behavior:quieto?'auto':'smooth'})}}

/* ---------- el plan, en una hoja al costado ---------- */
const hoja=$('#hoja'),velo=$('#velo');let vuelve=null;
function abre(h,t){vuelve=document.activeElement;abierto=true;hoja.hidden=velo.hidden=false;hoja.classList.toggle('ancha',(K.anchos||[]).includes(h));hoja.querySelector('b').textContent=t;const ficha=document.getElementById(h);if(ficha&&ficha.tagName==='TEMPLATE'){const d=document.createElement('div');d.className='ficha';d.append(ficha.content.cloneNode(true));hoja.querySelector('.marco').replaceChildren(d);hoja.querySelector('.cerrar').focus();return}
 const f=document.createElement('iframe');f.title=t;if(/claude/.test(location.hostname))f.sandbox='allow-scripts allow-popups allow-downloads allow-forms';f.src=K.panel+h;f.onload=()=>{try{f.contentWindow.addEventListener('keydown',e=>e.key==='Escape'&&cierra())}catch(e){}};hoja.querySelector('.marco').replaceChildren(f);hoja.querySelector('.cerrar').focus()}
function cierra(){abierto=false;hoja.hidden=velo.hidden=true;hoja.querySelector('.marco').replaceChildren();vuelve&&vuelve.isConnected&&vuelve.focus()}
hoja.querySelector('.cerrar').onclick=velo.onclick=cierra;
hoja.addEventListener('keydown',e=>{if(e.key==='Tab'&&e.shiftKey&&e.target.matches('.cerrar'))e.preventDefault()});

/* ---------- probar una imagen: se arrastra sobre la página ---------- */
const aj=$('#ajuste');
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f||!f.type.startsWith('image/'))return;const m=f.name.match(/sala-?_?(\d+)/i),k=/maqueta/i.test(f.name)?'maqueta':m&&+m[1]<=N?+m[1]:arr>.5?'maqueta':Math.round(pos);
  pone(k,URL.createObjectURL(f));if(k==='maqueta'?arr<.5:arr>.5||Math.round(pos)!==k)k==='maqueta'?ir(pos,true):ir(k);controles(k,f.name)});
function controles(k,nombre){aj.hidden=false;const v={x:0,y:0,zoom:1};aj.innerHTML=`<b>Ajuste fino: ${k==='maqueta'?'vista sin techo':TEXTOS[k].n}</b><label>Costado<input type="range" name="x" min="-.12" max=".12" step=".001" value="0"></label><label>Altura<input type="range" name="y" min="-.12" max=".12" step=".001" value="0"></label><label>Tamaño<input type="range" name="zoom" min=".8" max="1.2" step=".002" value="1"></label><code></code><button type="button">Listo</button>`;
  const z=()=>{aj.querySelector('code').textContent=`${k}:{src:"assets/${nombre.replace(/["<>&]/g,'')}",x:${v.x},y:${v.y},zoom:${v.zoom}},`;if(tex[k]){tex[k].j.x=v.x;tex[k].j.y=v.y;tex[k].j.z=v.zoom;sucio=true}};z();
  aj.oninput=e=>{v[e.target.name]=+e.target.value;z()};aj.querySelector('button').onclick=()=>{aj.hidden=true}}

/* ---------- guías para GPT: index.html?guia=0, 1, 2… o ?guia=maqueta ---------- */
if(Q.has('guia')){const g=Q.get('guia'),M=g==='maqueta',k=+g,S=SALAS[k];document.body.classList.add('guia');avisa();R.setPixelRatio(1);R.setSize(1536,1024,false);W=1536;H=1024;
  const c=M?camM:CF[k];U.hay.value.set(0,0,0);U.arriba.value=M?1:0;U.paso.value=0;if(!M&&k>0){U.tapa.value.set(S.ent[0]+S.f[0]*.26,S.ent[1]+S.f[1]*.26,S.f[0],S.f[1]);U.tapaSi.value=1}
  P.ciudad.visible=P.cielo.visible=!M;P.plaza.visible=M||k===0||!!S.afuera;P.cupula.visible=!M&&k===0;if(P.rfrente)P.rfrente.visible=M||k===0;P.techo.castShadow=!M;if(!M&&k>0&&P.rcasa)P.rcasa.visible=false;R.shadowMap.needsUpdate=true;R.render(esc,c);window.__lista=1;return}

/* ---------- correr ---------- */
document.fonts.load('800 40px BC').then(cuelga,cuelga);
if(Q.has('sala')){pos=meta=lim(+Q.get('sala')||0,0,N);arr=0;llega()}
function cuadro(t){const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;if(!abierto){paso(dt);if(sucio){sucio=false;dibuja()}textos()}requestAnimationFrame(cuadro)}
requestAnimationFrame(cuadro);
window.__r={ir,abre,cierra,pone,pone_(p,a=0){viaje=null;pos=meta=p;arr=a;miraM=0;llega();mira=miraM;sucio=true},get pos(){return pos},get arr(){return arr},get viaje(){return !!viaje}};
})();
