/* El edificio de Chascomús: medidas en metros. Norte es -z; la puerta de entrada está en z=0, x=0.
   Las salas rodean un patio: se entra al hall, se dobla a la izquierda, se da la vuelta y se sube al balcón, que mira a la plaza.

        ┌─────────┬───────────────┐ z=-30
        │         │   Hacienda →  │
        │ Obras ↑ ├───────┬───────┤ z=-20
        │         │ patio │Recinto│
        ├─────────┼───────┤   ↓   │ z=-10
        │ ← Mesa  │ Hall ↑│       │
        └─────────┴───────┴───────┘ z=0  (fachada; el balcón sale sobre la plaza, arriba a la derecha)
       x=-13     -4       4       13
*/
(()=>{
const {C,caja,cil,bola,pared,armar,en,suma}=PIEZAS;
Object.assign(C,{red:'#00808A',salud:'#B33F2A',seg:'#14294D',est:'#6A42AB',tra:'#8A5F00',cta:'#146B91',jacaranda:'#8E79C4',terracota:'#C9A27E',terracota2:'#B38763'});
const TEMAS=[C.red,C.salud,C.seg,C.est,C.tra,C.cta];
const ARRIBA={desde:[31,43,27],hacia:[0,0,-12.5]};
const SALAS=[
 /* 0 · la plaza */ {x0:-23,x1:23,z0:17,z1:0,rumbo:'N',afuera:true,nombre:[0,1.6,8]},
 /* 1 · hall */     {x0:-4,x1:4,z0:0,z1:-10,rumbo:'N',h:5.6,sin:['S'],ventanas:{N:[[-3.4,-1.8,.9,3.7],[-1,1,.9,3.9],[1.8,3.4,.9,3.7]]}},
 /* 2 · mesa */     {x0:-13,x1:-4,z0:0,z1:-10,rumbo:'O',h:5,sin:['S'],ventanas:{O:[[-9.1,-7.7,1,3.6]]}},
 /* 3 · obras */    {x0:-13,x1:-4,z0:-10,z1:-30,rumbo:'N',h:5,ventanas:{E:[[-13.6,-11.8,1,3.6],[-18.2,-16.4,1,3.6]],N:[[-11.3,-9.9,1,3.6],[-7.1,-5.7,1,3.6]]}},
 /* 4 · hacienda */ {x0:-4,x1:13,z0:-20,z1:-30,rumbo:'E',h:5,ventanas:{S:[[-3.2,-1.4,1,3.6],[1.4,3.2,1,3.6]],E:[[-28.2,-26.6,1,3.6],[-23.4,-21.8,1,3.6]]}},
 /* 5 · recinto */  {x0:4,x1:13,z0:0,z1:-20,rumbo:'S',h:7.4,sin:['S'],cartel:[-2.9,4.6],ventanas:{E:[[-17.6,-15.8,1.2,5.4],[-12.6,-10.8,1.2,5.4],[-7.6,-5.8,1.2,5.4]],O:[[-18.4,-16.6,1,3.6],[-13.4,-11.6,1,3.6]]}},
 /* 6 · balcón */   {x0:5,x1:12,z0:2.6,z1:0,rumbo:'S',y:3.4,inclina:-.16,atras:-.4,afuera:true,nombre:[8.5,4.6,1.3]}];
const PATIO={x0:-4,x1:4,z0:-10,z1:-20,patio:true,piso:C.terracota,piso2:C.terracota2};
armar(SALAS,{extra:[PATIO],desde:ARRIBA.desde});
const [,HALL,MESA,OBRAS,HACI,RECI]=SALAS;

/* 1 · hall: la mesa con la ciudad */
en(HALL,()=>{const mesa=(n,x,y,z,...r)=>caja(n,x+.5,y,z-2.5,...r);
 mesa('casa',-2.9,.78,-5.4,2.7,.1,3.6,C.madera2);for(const x of[-4.1,-1.7])for(const z of[-3.8,-7])mesa('casa',x,0,z,.14,.78,.14,C.madera);
 mesa('casa',-2.9,.88,-5.4,2.5,.03,3.4,C.beige,{arista:false});mesa('casa',-3.75,.9,-5.2,.7,.03,3,C.laguna,{arista:false});
 for(let a=0;a<7;a++)for(let b=0;b<13;b++){const x=-3.28+a*.235,z=-3.9-b*.25,lejos=a>4||b>10;mesa('casa',x,.91,z,.12,.05+((a*7+b*3)%4)*.025,.14,lejos?C.papel:C.red,{arista:false})}
 caja('casa',3.4,0,-4.6,.6,.45,2.6,C.madera2)});
/* 2 · mesa de entradas: seis ventanillas contra la fachada */
en(MESA,()=>{caja('casa',-1.4,0,-8.4,6.2,1.05,.7,C.madera2);caja('casa',-1.4,1.05,-8.4,6.3,.06,.85,C.madera);
 TEMAS.forEach((c,i)=>{const x=-3.9+i;for(const s of[-1,1])caja('casa',x+s*.44,1.11,-8.6,.11,1.5,.14,c);caja('casa',x,2.5,-8.6,.99,.34,.16,c);caja('casa',x,1.11,-8.66,.76,1.4,.03,C.papel,{arista:false});caja('casa',x,.1,-8.035,.86,.8,.03,c,{arista:false})});
 for(const z of[-1.9,-7.3])caja('casa',4.1,.4,z,.6,.08,2.4,C.madera2),caja('casa',4.38,.45,z,.07,.55,2.4,C.madera2),caja('casa',4.1,0,z,.4,.4,2,C.madera)});
/* 3 · obras: el tablero con las barras */
en(OBRAS,()=>{caja('casa',-4.22,.7,-6,.08,2.9,10.4,C.papel);
 [[0,.95],[.05,.4],[.12,.5],[.2,.35],[.3,.6],[.25,.7],[.5,.42],[.55,.45],[.62,.3]].forEach(([a,l],i)=>caja('casa',-4.15,3.2-i*.29,-1.1-a*9.8-l*9.8/2*.95,.07,.18,l*9.8*.95,TEMAS[i%6],{arista:false}));
 for(const z of[-4.4,-8.6]){caja('casa',3.2,.95,z,1.3,.06,2,C.papel,{rz:-.16});caja('casa',3.2,0,z,.9,.85,1.5,C.madera2);for(let k=0;k<3;k++)caja('casa',2.85+k*.16,1.13,z+.2,.09,.09,1,C.papel,{arista:false})}
 bola('casa',3,1.16,-5.1,.17,'#E8B400');
 caja('casa',-3.85,0,-15.5,.9,1.1,4,C.madera2);for(let k=0;k<4;k++)caja('casa',-3.85,1.1+k*.002,-14-k*1,.7,.012,.8,C.papel,{arista:false})});
/* 4 · hacienda: estantes con carpetas y las monedas */
en(HACI,()=>{for(let y=0;y<5;y++)caja('casa',-4.6,.1+y*.78,-7.5,.44,.05,9,C.madera);
 for(let y=0;y<4;y++)for(let k=0;k<30;k++)caja('casa',-4.58,.16+y*.78,-3.2-k*.29,.34,.42+((k*5+y*3)%4)*.05,.2,[C.beige,C.madera2,C.seg,C.papel][(k*3+y)%4],{arista:false});
 caja('casa',-2.4,.76,-5.5,1.3,.08,3.4,C.madera);for(const z of[-4.1,-6.9])caja('casa',-2.4,0,z,1.1,.76,.4,C.madera2);
 [1.3,.42,.3,.24,.17,.1].forEach((h,i)=>cil('casa',-2.25,.84,-4.2-i*.52,.2,h,C.bronce));
 caja('casa',3.9,0,-15.4,.9,1.9,1.4,C.seg)});
/* 5 · recinto: bancas, atril y la escalera al balcón */
en(RECI,()=>{for(const s of[-1,1])for(let f=0;f<5;f++)for(const x of[1.9,3.1]){const z=-4.6-f*1.35;if(s<0&&f<2)continue;
  caja('casa',s*x,0,z,.6,.46,.6,C.madera2);caja('casa',s*x,.46,z+.27,.6,.6,.08,C.madera)}
 caja('casa',-2.5,0,-5,.6,1.02,.5,C.madera);for(const s of[-1,1])caja('casa',-2.5+s*.21,1.08,-5,.42,.04,.5,C.papel,{rz:s*.12})});
/* 6 · balcón, del lado de la plaza */
caja('casa',8.5,3.15,1.3,7,.25,2.6,C.piso,{arista:false});for(let i=0;i<25;i++)cil('casa',5.35+i*.262,3.4,2.45,.06,.82,C.zocalo,{r2:.045,s:8,arista:false});caja('casa',8.5,4.22,2.45,7.1,.12,.26,C.zocalo);
for(const x of[5.1,11.9])caja('casa',x,3.4,1.3,.12,.9,2.5,C.zocalo);for(const x of[5.6,8.5,11.4])caja('casa',x,2.5,.4,.3,.65,.7,C.zocalo);
/* patio: jacarandá y aljibe */
cil('casa',0,0,-15,.22,2.9,C.madera,{s:8,r2:.15});for(let k=0;k<11;k++){const a=k*2.3;bola('casa',Math.cos(a)*1.3,3.5+(k%3)*.55,-15+Math.sin(a)*1.2,1+(k%2)*.25,C.jacaranda)}
cil('casa',2.3,0,-18.2,.75,.85,C.pared,{s:16});for(const s of[-1,1])caja('casa',2.3+s*.6,.85,-18.2,.08,1.4,.08,C.madera);caja('casa',2.3,2.25,-18.2,1.3,.08,.08,C.madera);
for(const x of[-2.8,2.8])caja('casa',x,0,-12,.5,.42,1.8,C.madera2);

/* fachada: z=0, de x=-13 a 13. Dos balcones; se sale por el de la derecha */
const FH=7.4,ven=[-11.4,-6.6,6.6,11.4];
pared('x',0,-13,13,FH,[[-1.16,1.16,0,3.16],[7.34,9.66,3.4,6.56],...ven.map(c=>[c-.65,c+.65,3,4.6]),...[6,11.4].map(c=>[c-.65,c+.65,5.3,6.9])],C.pared,0,'frente');
for(const c of ven)for(const s of[-1,1])caja('frente',c+s*.98,3,.2,.6,1.6,.05,C.verde);
for(const c of[6,11.4])for(const s of[-1,1])caja('frente',c+s*.98,5.3,.2,.6,1.6,.05,C.verde);
for(const c of[-6,-11.4])caja('frente',c,5.3,.17,1.3,1.6,.05,C.verde);caja('frente',0,5.3,.17,1.4,1.6,.05,C.verde);
caja('frente',0,0,.12,26.3,.5,.18,C.zocalo);caja('frente',0,4.95,.12,26,.14,.12,C.zocalo);caja('frente',0,FH,.05,26.6,.32,.7,C.zocalo);
for(const x of[-12.85,-4.15,4.15,12.85])caja('frente',x,0,.12,.5,FH,.2,C.zocalo);
for(const s of[-1,1])for(const x of[1.75,2.3])cil('frente',s*x,0,.45,.17,3.6,C.zocalo,{s:12});caja('frente',0,3.6,.55,5.4,.25,1.1,C.zocalo);
caja('frente',0,FH+.3,0,9,1.5,.3,C.pared);caja('frente',0,FH+1.8,.05,9.4,.28,.6,C.zocalo);
/* balcón de la izquierda: igual, cerrado */
caja('frente',-8.5,3.15,1.3,7,.25,2.6,C.piso,{arista:false});for(let i=0;i<25;i++)cil('frente',-11.65+i*.262,3.4,2.45,.06,.82,C.zocalo,{r2:.045,s:8,arista:false});caja('frente',-8.5,4.22,2.45,7.1,.12,.26,C.zocalo);
for(const x of[-5.1,-11.9])caja('frente',x,3.4,1.3,.12,.9,2.5,C.zocalo);caja('frente',-8.5,3.4,.17,2.2,3.1,.05,C.verde);
/* cúpula sobre el hall: sólo se ve desde afuera */
cil('cupula',0,5.6,-4.6,3.1,2.4,C.pared,{s:28});{const g=new THREE.SphereGeometry(3.1,28,12,0,Math.PI*2,0,Math.PI/2);g.scale(1,.66,1);g.translate(0,8,-4.6);suma('cupula',g,C.zocalo,0,false)}
/* plaza */
caja('plaza',0,-.24,10,46,.22,19.6,C.calle,{arista:false});caja('plaza',0,-.12,1.5,30,.1,2.6,C.piso,{arista:false});
for(const s of[-1,1]){caja('plaza',s*9.5,-.05,10.5,11,.12,8,C.pasto,{arista:false});caja('plaza',s*3.1,.4,8.4,.5,.07,1.8,C.madera2);caja('plaza',s*3.1,0,8.4,.4,.4,1.4,C.madera)}
[[-8.2,8.5,1.25],[21,7,1.1],[-14,12,1]].forEach(([x,z,e],i)=>{cil('plaza',x,0,z,.2*e,2.7*e,C.madera,{s:8,r2:.13*e});for(let k=0;k<9;k++){const a=k*2.4;bola('plaza',x+Math.cos(a)*1.25*e,(3.4+(k%3)*.62)*e,z+Math.sin(a)*1.1*e,(.95+(k%2)*.25)*e,i===1?'#6F8F5C':C.jacaranda)}});
/* la ciudad hacia el sur, vista desde el balcón: baja un poco con la distancia para que se vean los techos */
{const k=.03,Y=z=>-(z-20)*k,inc={rx:Math.atan(k),arista:false};
 caja('ciudad',0,Y(175)-.35,175,900,.2,320,C.pasto,inc);caja('ciudad',200,Y(175)-.16,175,280,.1,320,C.laguna,inc);
 caja('ciudad',8.5,Y(175)-.12,175,9,.12,320,C.calle,inc);caja('ciudad',8.5,Y(175)-.02,175,.9,.1,320,C.linea,inc);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let f=0;f<18;f++){const z=30+f*17;caja('ciudad',0,Y(z+8)-.08,z+8,130,.1,4,C.calle,{arista:false});
  for(let c=0;c<13;c++){const x=-56+c*10.5+r()*2;if(Math.abs(x-8.5)<8)continue;const h=2.6+r()*2.2,w=6+r()*2.4,d=7+r()*3,y=Y(z);caja('ciudad',x,y,z,w,h,d,C.pared,{arista:false});caja('ciudad',x,y+h,z,w+.4,.35,d+.4,r()<.86?C.red:C.zocalo,{arista:false});
   if(r()<.55)bola('ciudad',x+w/2+1.4,y+3,z+2,1.5+r(),'#7C9568')}}}
window.EDIFICIO={SALAS,extra:[PATIO],local:true,
 /* desde dónde se mira sin techo: apaisado (es también la guía "maqueta") y celular parado */
 arriba:ARRIBA,alta:{desde:[22,88,34],hacia:[0,0,-11]}};
})();
