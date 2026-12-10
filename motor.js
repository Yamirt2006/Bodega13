// El terreno nunca cambia. Cada posición es un índice de la cadena del mapa.
const niveles = [
 {nombre:'Recepción', mapa:[
 '###########',
 '#         #',
 '#  ##     #',
 '#   $   . #',
 '# @    ## #',
 '#  ##     #',
 '#         #',
 '###########']},
 {nombre:'Clasificación', mapa:[
 '###########',
 '#    #    #',
 '#  $   .  #',
 '#  #   #  #',
 '# @  $  . #',
 '#  $ #    #',
 '#  .   ## #',
 '###########']},
 {nombre:'Último envío', limite:60, mapa:[
 '###########',
 '# .  #  . #',
 '#  $   $  #',
 '#    #    #',
 '# #  @  # #',
 '#  $ # $  #',
 '# .     . #',
 '###########']}
];
const direcciones={U:-11,D:11,L:-1,R:1};
function iniciar(n){
 const plano=niveles[n].mapa.join('');
 const buscar=marca=>Array.from(plano, (c,i)=>c===marca?i:-1).filter(i=>i>=0);
 return {n,plano,jugador:plano.indexOf('@'),cajas:buscar('$'),metas:buscar('.'),pasos:0};
}
function colocadas(s){return s.cajas.filter(p=>s.metas.includes(p)).length}
function estado(s){
 if(colocadas(s)===s.metas.length) return 'ganado';
 return s.pasos>=niveles[s.n].limite?'agotado':'jugando';
}
function mover(s,tecla){
 const d=direcciones[tecla], destino=s.jugador+d;
 if(!d || estado(s)!=='jugando' || s.plano[destino]==='#') return s;
 const cajas=s.cajas.slice(), i=cajas.indexOf(destino);
 if(i!==-1){
   const siguiente=destino+d;
   if(s.plano[siguiente]==='#'||cajas.includes(siguiente)) return s;
   cajas[i]=siguiente;
 }
 return {...s,jugador:destino,cajas,pasos:s.pasos+1};
}
if(typeof module!=='undefined') module.exports={niveles,iniciar,estado,mover,direcciones};
