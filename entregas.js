/* Entregas y prestigio que el DM escribe en progress/{personaje} con setDoc + merge.
   Los usan index.html (vista Mesa: Dar / Quitar, +1 / −1 y comprar avance) y dm.html (Recompensas al terminar el combate), para que las dos escriban igual.
   P: el progreso actual de ese personaje (lo que se leyó de la nube). Devuelven el cambio que hay que escribir. */
/* Entrega (grants, las últimas 30): berries (m) y un objeto (n, cantidad q); el teléfono del jugador la aplica una sola vez (S.gotG) */
/* x: además, las habilidades del objeto (ab) y si requiere sintonización (ra); con q 0 solo las cambia. it: los campos del tipo (t, wp, ar, rar, ch, use, prof, wt, val), su nota y eq, del formulario de objetos.
   hid: objeto sin identificar (solo nombre genérico y nota visible: el jugador puede leer progress, así que lo real se queda en combat/dm, S.hidden); rev: revela el que tiene ese hid */
function grantPatch(P,m,n,q,note,w,x){const g={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),m:m||0,n:n||"",q:n?q:0,note:String(note||"").slice(0,80),...(w?{w}:{}),...(x&&n&&Array.isArray(x.ab)?{ab:x.ab}:{}),...(x&&n&&typeof x.ra==="boolean"?{ra:x.ra}:{}),...(x&&n&&x.it?{it:x.it}:{}),...(x&&x.hid?{hid:x.hid}:{}),...(x&&x.rev?{rev:x.rev}:{})};
  return{g,patch:{grants:[g,...((P&&P.grants)||[])].slice(0,30)}}}
/* Prestigio: total y una línea del historial (plog, las últimas 60; sess = número de la sesión, si se sabe; r = código de rareza si fue una compra). null si quedaría negativo */
function prestPatch(P,n,r,note,sess){const p=(P&&P.prestige)||0;if(p+n<0)return null;
  return{prestige:p+n,plog:[{at:Date.now(),n,r:r||0,note:String(note||"").slice(0,80),...(sess?{sess}:{})},...((P&&P.plog)||[])].slice(0,60)}}
/* Fluffy se va con su dueño (pet "gone" en progress/sungsopp) y Sungsopp recibe la daga Fama (entrega con arma enlazada w); al volver, al revés */
function petPatch(P,gone){const {g,patch}=grantPatch(P,0,"Fama",gone?1:-1,gone?"Fluffy se va con su dueño":"Fluffy vuelve","fama");return{g,patch:{...patch,pet:gone?"gone":""}}}
/* Zephrael sin Fluffy: dragón 300 PV y Goldberg 240 (hpWith guarda los de antes); al volver, los de antes */
const PET_HP={"b-zephrael-dragon":300,"b-zephrael-goldberg":240};
function petBest(B,gone){for(const b of (B&&B.list)||[]){const hp=PET_HP[b.id];if(!hp)continue;if(gone){if(b.hpWith==null){b.hpWith=b.hp;b.hp=hp}}else if(b.hpWith!=null){b.hp=b.hpWith;delete b.hpWith}}return B}
/* Lo que pasa, para la confirmación (dm.html y Mesa) */
const petSteps=gone=>gone?[{es:"Fluffy deja la tripulación: no aparece en «Agregar tripulación», sale del combate actual y desaparece de la app de Sungsopp (sus datos se guardan por si vuelve).",en:"Fluffy leaves the crew: it's not in “Add crew”, it leaves the current combat and disappears from Sungsopp's app (its data is kept in case it comes back)."},
    {es:"Sungsopp recibe la daga Fama (una entrega del DM) y se desbloquean sus rasgos: ataque con la segunda arma y Colmillo Cruzado.",en:"Sungsopp receives the dagger Fame (a DM delivery) and its features unlock: off-hand attack and Crossed Fang."}]
  :[{es:"Fluffy vuelve a la tripulación y a la app de Sungsopp, con sus datos de antes.",en:"Fluffy rejoins the crew and Sungsopp's app, with its previous data."},{es:"Sungsopp devuelve la daga Fama.",en:"Sungsopp gives back the dagger Fame."}];
console.assert((()=>{const p=petPatch({grants:[]},true).patch,B={list:[{id:"b-zephrael-dragon",hp:379}]};petBest(B,true);const a=B.list[0].hp;petBest(B,true);const b=B.list[0].hp;petBest(B,false);
  return p.pet==="gone"&&p.grants[0].w==="fama"&&p.grants[0].q===1&&petPatch(null,false).patch.grants[0].q===-1&&a===300&&b===300&&B.list[0].hp===379&&B.list[0].hpWith==null})(),"Fluffy se va y vuelve");
console.assert((()=>{const a=grantPatch({grants:[{id:"x"}]},500,"Kit",2,"botín"),b=prestPatch({prestige:1,plog:[]},2,0,"épico");
  return a.patch.grants.length===2&&a.g.m===500&&a.g.q===2&&grantPatch(null,5,"",3).g.q===0&&b.prestige===3&&b.plog[0].n===2&&!("sess" in b.plog[0])&&prestPatch({},1,0,"x",12).plog[0].sess===12&&prestPatch({prestige:0},-1)===null})(),"entregas");
