// Ejecutar con node pruebas.js. Búsqueda en anchura, un paso por arista.
const {niveles,iniciar,estado,mover,direcciones}=require('./motor.js');
const assert=require('node:assert/strict');
function resolver(s){
 const vistos=new Set(), cola=[[s,'']];
 for(let i=0;i<cola.length;i++){
   const [actual,ruta]=cola[i];
   cola[i]=null;
   if(estado(actual)==='ganado') return ruta;
   for(const t of Object.keys(direcciones)){
     const sig=mover(actual,t);
     if(sig===actual) continue;
     // Descartar cajas atrapadas en esquinas fuera de una meta.
     const muro=p=>sig.plano[p]==='#';
     if(sig.cajas.some(p=>!sig.metas.includes(p)&&(muro(p-1)||muro(p+1))&&(muro(p-11)||muro(p+11)))) continue;
     const clave=sig.jugador+':'+sig.cajas.slice().sort((a,b)=>a-b).join();
     if(!vistos.has(clave)){vistos.add(clave);cola.push([sig,ruta+t])}
   }
 }
 throw Error('Sin solución');
}
niveles.forEach(({mapa,limite},n)=>{
 assert(mapa.every(f=>/^#.{9}#$/.test(f)));
 assert.equal(mapa[0]+mapa.at(-1),'#'.repeat(22));
 const s=iniciar(n);
 assert.equal(s.cajas.length,[1,3,4][n]);
 assert.equal(s.metas.length,s.cajas.length);
 const ruta=resolver(s);
 console.log(n+1,ruta.length,ruta);
 const fin=[...ruta].reduce(mover,s);
 assert.equal(estado(fin),'ganado');
 assert.equal(fin.pasos,ruta.length);
 if(limite){
   assert(ruta.length<limite);
   assert.equal(estado([...ruta].reduce(mover,{...s,pasos:limite-ruta.length})),'ganado');
   const perdido=mover({...s,pasos:limite-1},'L');
   assert.equal(estado(perdido),'agotado');
   assert.equal(mover(perdido,'R'),perdido);
 }
});
const s=iniciar(0);
for(const cajas of [[46,47],[46,47,48]]){
 const bloqueado={...s,jugador:45,cajas};
 assert.equal(mover(bloqueado,'R'),bloqueado);
}
assert.equal(mover({...s,jugador:45},'L').jugador,45);
assert.deepEqual(mover({...s,jugador:36},'L').cajas,s.cajas);
