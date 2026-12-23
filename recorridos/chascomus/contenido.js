/* Textos, botones y puntos para tocar. h: sección del plan que se abre. */
window.CONTENIDO={
 marca:'Chascomús Primero',
 enlace:{texto:'Ir directo al plan',href:'plan.html'},
 panel:'plan.html?panel#',            // el panel abre esta dirección + h
 anchos:['cuadra'],                 // estos paneles se abren a pantalla completa (llevan mapa)
 volver:'Volver al recorrido',
 aviso:'Interior imaginado. No es un sitio oficial de la Municipalidad. Elaboración Alsina.',
 avisoIA:'Interior imaginado, imágenes hechas con IA. No es un sitio oficial de la Municipalidad. Elaboración Alsina.',
 maqueta:{t:'Mirá por dentro',p:'Es 10 de diciembre de 2027 y la puerta está abierta. Tocá una sala o entrá caminando.',b:'Entrar'},
 // n nombre · t título · p línea · b botón · h qué abre (sin h: pasa a la sala siguiente) · mira: 0 al frente, 1 a la izquierda, -1 a la derecha
 salas:[
  {n:'La plaza',t:'Pasá, está abierto',p:'10 de diciembre de 2027. Es el primer día.',b:'Entrar'},
  {n:'El hall',t:'¿Cómo está tu cuadra?',p:'A diez cuadras de la plaza se termina la red.',b:'Buscar mi cuadra',h:'cuadra',mira:.45},
  {n:'Mesa de entradas',t:'¿Qué venís a resolver?',p:'Seis temas, 60 propuestas. Cada ventanilla es un tema.',b:'Ver los seis temas',h:'plan',mira:.3},
  {n:'Obras',t:'¿Cuándo pasa?',p:'Desde el día 0, con fecha y responsable.',b:'Ver el calendario',h:'calendario',mira:.9},
  {n:'Hacienda',t:'¿Con qué plata?',p:'De cada $100, $62,50 son sueldos.',b:'Ver la economía',h:'economia',mira:.6},
  {n:'El recinto',t:'¿Lo puedo leer entero?',p:'El plan completo, para discutirlo.',b:'Leer el plan',h:'completo',mira:.7},
  {n:'El balcón',t:'Que la red llegue a toda la ciudad',p:'Lo que se ve es la meta, en una imagen ilustrativa.',b:'Volver a mi cuadra',h:'cuadra'}],
 // sala · x, y, z en metros de esa sala (x negativo: izquierda; z negativo: hacia adelante) · nombre · h · color (opcional)
 puntos:[
  {sala:1,x:-2.4,y:1.45,z:-7.9,n:'Tu cuadra',h:'cuadra'},
  {sala:2,x:-3.9,y:3.0,z:-8.3,n:'Red',h:'t-red',c:'#00808A'},
  {sala:2,x:-2.9,y:2.0,z:-8.3,n:'Salud',h:'t-salud',c:'#B33F2A'},
  {sala:2,x:-1.9,y:3.0,z:-8.3,n:'Seguridad',h:'t-seg',c:'#14294D'},
  {sala:2,x:-0.9,y:2.0,z:-8.3,n:'Estudio',h:'t-est',c:'#6A42AB'},
  {sala:2,x:0.1,y:3.0,z:-8.3,n:'Trabajo',h:'t-tra',c:'#8A5F00'},
  {sala:2,x:1.1,y:2.0,z:-8.3,n:'Cuentas',h:'t-cta',c:'#146B91'},
  {sala:3,x:-4.1,y:2.3,z:-6,n:'Calendario',h:'calendario'},
  {sala:4,x:-2.25,y:2.4,z:-4.2,n:'Sueldos',h:'economia'},
  {sala:5,x:-2.5,y:1.6,z:-5,n:'El plan entero',h:'completo'}]
};
