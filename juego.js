const {context:ctx}=kontra.init();
const $=id=>document.getElementById(id);
let partida=iniciar(0), historial=[], ayuda=false, tiempo=0;
const panel=document.querySelector('aside');

// Cada baldosa mide 32 píxeles lógicos. El CSS amplía el lienzo sin suavizado.
function rect(x,y,w,h,color){
 ctx.fillStyle=color;
 ctx.fillRect(x,y,w,h);
}
function baldosa(i){
 const borde=i<11||i>=77||i%11===0||i%11===10;
 if(partida.plano[i]==='#'){
   rect(0,0,32,32,'#101926');
   rect(1,1,30,26,'#29384a');
   rect(1,1,30,21,'#50627a');
   rect(2,2,28,2,'#71849a');
   rect(3,5,26,15,'#42536a');
   for(const x of [4,26]) for(const y of [6,17]) rect(x,y,2,2,'#27374a');
   if(!borde || (i%11===5)){
     rect(7,9,18,7,'#1b2939');
     for(let k=0;k<3;k++) for(let j=0;j<5;j++)
       rect(10+k*5-Math.floor(j/2),10+j,3,1,'#eaa53e');
   }
   rect(3,27,26,2,'#192535');
   return;
 }
 rect(0,0,32,32,'#192331');
 rect(1,1,31,31,i%2?'#2c3949':'#303e4f');
 rect(1,1,31,1,'#39485a');
 for(let j=0;j<4;j++) rect(3+(i*7+j*13)%24,4+(i*17+j*7)%24,3,1,'#253242');
 if(partida.plano[i-11]==='#') rect(1,1,31,5,'#11192677');
 if(partida.metas.includes(i)){
   rect(3,3,26,26,'#164649');
   for(const x of [3,22]) for(const y of [3,22]){
     rect(x,y===3?3:27,7,2,'#62ffe0');
     rect(x===3?3:27,y,2,7,'#62ffe0');
   }
   const r=Math.floor(tiempo*2)%2+4;
   for(let j=-r;j<=r;j++) rect(16-r+Math.abs(j),16+j,2*(r-Math.abs(j))+1,1,'#62ffe0');
 }
}
function caja(lista){
 const [oscuro,medio,luz]=lista?['#176158','#269885','#78ffe0']:['#773b21','#bd692e','#ffc16a'];
 rect(1,3,30,29,'#121923');
 rect(2,2,28,27,oscuro);
 rect(3,2,26,24,luz);
 rect(4,4,24,22,medio);
 rect(6,6,20,18,oscuro);
 for(let x=7;x<26;x+=5) rect(x,7,4,16,medio);
 for(let j=0;j<18;j++){
   rect(6+j,6+j,3,2,luz);
   rect(23-j,6+j,3,2,luz);
 }
 for(const x of [4,26]) for(const y of [4,23]) rect(x,y,2,2,oscuro);
 if(lista){
   rect(9,8,15,14,oscuro);
   for(let j=0;j<4;j++) rect(11+j,14+j,2,2,'white');
   for(let j=0;j<7;j++) rect(14+j,17-j,2,2,'white');
 }
}
const figura=[
 '    kkkkkk    ',
 '   kooyyook   ',
 '  koywyyyoak  ',
 '  koyyyyyyoak ',
 ' koooooooooak ',
 ' kkkkkkkkkkkk ',
 '  khsssssshk  ',
 '  kspksskpsk  ',
 '  kssssssssk  ',
 '   kkaaaakk   ',
 '  kokbwwbkok  ',
 ' ksoobbbboosk ',
 ' kkkbbbbbbkkk ',
 '   kbbkkbbk   ',
 '  kkkk  kkkk  '];
const colores={k:'#101623',o:'#ff9324',a:'#be5125',y:'#ffcf44',w:'#fff3c2',h:'#663a32',s:'#ffcb96',p:'#ef976a',b:'#489be0'};
function dibujar(){
 for(let i=0;i<partida.plano.length;i++){
   ctx.save();
   ctx.translate(i%11*32,Math.floor(i/11)*32);
   baldosa(i);
   if(partida.cajas.includes(i)) caja(partida.metas.includes(i));
   if(partida.jugador===i){
     rect(3,26,26,6,'#111925');
     figura.forEach((fila,y)=>[...fila].forEach((c,x)=>{
       if(colores[c]) rect(2+x*2,1+y*2,2,2,colores[c]);
     }));
   }
   ctx.restore();
 }
}
function mostrar(){
 const s=partida, nivel=niveles[s.n], resultado=estado(s);
 $('nivel').textContent='Nivel 0'+(s.n+1)+' / 03';
 $('nombre').textContent=nivel.nombre;
 $('cajas').textContent=colocadas(s)+' / '+s.cajas.length;
 $('pasos').textContent=s.pasos+(nivel.limite?' / '+nivel.limite:'');
 $('undo').disabled=ayuda||!historial.length||resultado!=='jugando';
 panel.hidden=!ayuda&&resultado==='jugando';
 if(panel.hidden) return;
 const final=s.n===niveles.length-1;
 let titulo,texto,boton;
 if(ayuda){
   titulo='Cómo jugar';
   texto='Usa las flechas o WASD para empujar cada caja hasta un rombo turquesa. Solo puedes empujar una a la vez y no puedes jalarla. Evita las esquinas. Z deshace y R reinicia. Solo el nivel 3 tiene un límite de 60 pasos.';
   boton='Volver al juego';
 }else if(resultado==='agotado'){
   titulo='Sin movimientos';texto='Quedaron cajas fuera de su meta. Intenta una ruta más corta.';boton='Reintentar';
 }else{
   titulo=final?'¡Bodega en orden!':'¡Nivel completado!';
   texto=(final?'Completaste los tres niveles. ':'')+'Resolviste este nivel en '+s.pasos+' movimientos.';
   boton=final?'Jugar de nuevo':'Siguiente nivel';
 }
 $('etiqueta').textContent='Bodega 13';
 document.querySelector('h2').textContent=titulo;
 $('texto').textContent=texto;
 $('accion').textContent=boton;
}
function cargar(n){
 partida=iniciar(n);historial=[];ayuda=false;mostrar();
}
function avanzar(t){
 if(ayuda) return;
 const nueva=mover(partida,t);
 if(nueva!==partida){historial.push(partida);partida=nueva;mostrar()}
}
$('accion').onclick=()=>{
 if(ayuda){ayuda=false;mostrar()}
 else cargar(estado(partida)==='agotado'?partida.n:(partida.n+1)%niveles.length);
};
$('reset').onclick=()=>cargar(partida.n);
$('ayuda').onclick=()=>{ayuda=!ayuda;mostrar()};
$('undo').onclick=()=>{partida=historial.pop();mostrar()};
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>avanzar(b.dataset.dir));
const teclas={arrowup:'U',w:'U',arrowdown:'D',s:'D',arrowleft:'L',a:'L',arrowright:'R',d:'R'};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey) return;
 const k=e.key.toLowerCase();
 if(teclas[k]){e.preventDefault();if(!e.repeat) avanzar(teclas[k])}
 else if(k==='r') cargar(partida.n);
 else if(k==='z') $('undo').click();
 else if(k==='escape'&&ayuda) $('accion').click();
 else if(k==='enter'&&!panel.hidden){e.preventDefault();if(!e.repeat) $('accion').click()}
});
mostrar();
kontra.GameLoop({fps:30,update(dt){tiempo+=dt},render:dibujar}).start();
