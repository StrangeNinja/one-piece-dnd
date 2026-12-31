/* Celebración del prestigio (index.html, dm.html y mesa.html) y mensajes al que lo recibe.
   Cuando el DM da prestigio (+N), también publica un anuncio corto en combat/chronicle.prestige (mapa id → {id, char, name, n, reason, at}; solo nombre, cantidad y motivo)
   y cheers/{id} con el personaje (lo usan las reglas de los mensajes). Cada página lo lee y muestra la misma celebración, una vez por anuncio y teléfono (mc:prseen), en cola.
   Mensajes: cheers/{id}/msgs/{uid} = {char, text (1 a 120), at (hora del servidor)}; uno por cuenta y premio, editable 5 minutos (también en las reglas); solo el DM los borra.
   La página que lo usa define PRX = {me: personaje propio o "", canMsg, busy(), big (mesa.html), secs, pic(k,"retrato"|"mini"), name(k), onMsg(...)} */
const PR_CH=["udon","codel","kalgo","sungsopp","ryuga"];
const PR_EDIT=5*60*1000;
const prEsc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const prMs=v=>typeof v==="number"?v:v&&typeof v.toMillis==="function"?v.toMillis():0;
/* Lo que escribe el DM (dm.html y la vista Mesa). old: el mapa que ya hay (borra los de más de 2 días). Devuelve el anuncio o null */
function prAnnounce(F,db,char,name,n,reason,old){if(!(n>0)||!PR_CH.includes(char)||!F||!db)return null;const at=Date.now(),id=char+"-"+at.toString(36),
  e={id,char,name:String(name||"").slice(0,40),n:Math.min(99,n),reason:String(reason||"").replace(/<[^>]*>?/g,"").slice(0,80),at};
  const m={[id]:e};for(const [k,v] of Object.entries(old||{}))if(!v||!(v.at>at-2*864e5))m[k]=F.deleteField();
  F.setDoc(F.doc(db,"cheers",id),{char:e.char,name:e.name,n:e.n,reason:e.reason,at}).catch(err=>console.warn("cheers",err));
  F.setDoc(F.doc(db,"combat","chronicle"),{prestige:m},{merge:true}).catch(err=>console.warn("prestigio",err));return e}
/* Lo que se lee: solo los campos conocidos y valores válidos, del más nuevo al más viejo */
function prClean(v){if(!v||typeof v!=="object")return[];return Object.values(v).filter(e=>e&&typeof e.id==="string"&&/^[a-z]+-[a-z0-9]{1,12}$/.test(e.id)&&PR_CH.includes(e.char)&&Number.isInteger(e.n)&&e.n>0&&e.n<100&&Number.isInteger(e.at))
  .map(e=>({id:e.id,char:e.char,name:String(e.name||"").slice(0,40),n:e.n,reason:String(e.reason||"").replace(/<[^>]*>?/g,"").slice(0,80),at:e.at})).sort((a,b)=>b.at-a.at).slice(0,20)}
const msgClean=(uid,d)=>d&&typeof d.text==="string"&&PR_CH.includes(d.char)?{uid:String(uid).slice(0,40),char:d.char,text:d.text.replace(/<[^>]*>?/g,"").slice(0,120),at:prMs(d.at)}:null;
let PRL=[],PRMAP={},PRQ=[],PRON=null,PRT=null,PRW=null;
const prSeen=()=>{try{return JSON.parse(localStorage.getItem("mc:prseen"))||[]}catch(e){return[]}};
const prSeenAdd=id=>{try{localStorage.setItem("mc:prseen",JSON.stringify([id,...prSeen().filter(x=>x!==id)].slice(0,60)))}catch(e){}};
/* combat/chronicle.prestige llegó: los nuevos (menos de 10 minutos) a la cola; los viejos se marcan vistos sin mostrarse */
function prOnCron(raw){PRMAP=raw&&typeof raw==="object"?raw:{};PRL=prClean(raw);const seen=prSeen();
  for(const e of PRL.slice().reverse()){if(seen.includes(e.id)||PRQ.some(x=>x.id===e.id)||PRON&&PRON.id===e.id)continue;
    if(Date.now()-e.at>10*60*1000){prSeenAdd(e.id);continue}PRQ.push(e)}prNext()}
/* La cola: nunca encima de un aviso de combate que espera respuesta (lo dice PRX.busy); una después de otra. Los anuncios de habilidades (sh) esperan además a que no haya nada abierto (PRX.shBusy) y caducan a los 2 minutos */
function prNext(){clearTimeout(PRW);PRW=null;if(PRON)return;PRQ=PRQ.filter(e=>!e.sh||Date.now()-e.at<SH_OLD);if(!PRQ.length)return;const X=typeof PRX!=="undefined"?PRX:{},b=!!(X.busy&&X.busy()),i=b?-1:PRQ.findIndex(e=>!e.sh||!(X.shBusy&&X.shBusy()));
  if(i<0)PRW=setTimeout(prNext,700);else{const e=PRQ.splice(i,1)[0];(e.sh?shShow:prShow)(e)}}
const prRM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const prTx=(es,en)=>typeof tx==="function"?tx(es,en):es;
function prBox(){let d=document.getElementById("prc");if(!d){d=document.createElement("div");d.id="prc";d.className="prc";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");document.body.append(d);
    d.addEventListener("click",ev=>{if(ev.target.closest("[data-prmsg],.prbox"))return;prClose()})}return d}
function prShow(e){PRON=e;prSeenAdd(e.id);const X=typeof PRX!=="undefined"?PRX:{},mine=X.me===e.char,rm=prRM(),d=prBox();
  const img=X.pic?X.pic(e.char,"retrato"):`<span class="prini">${prEsc((e.name||"?")[0])}</span>`;
  d.className="prc"+(X.big?" big":"")+(rm?" rm":"");d.setAttribute("aria-label",prTx(`${e.name}: +${e.n} de prestigio`,`${e.name}: +${e.n} prestige`));
  d.innerHTML=`<canvas aria-hidden="true"></canvas><div class="prin"><div class="prring">${img}</div><b class="prname">${prEsc(e.name)}</b>
    <span class="prn">${prTx(e.n===1?"+1 punto de prestigio":`+${e.n} puntos de prestigio`,e.n===1?"+1 prestige point":`+${e.n} prestige points`)}</span>
    ${e.reason?`<span class="prwhy">${prEsc(e.reason)}</span>`:""}${mine?`<span class="prcon">${prTx("¡Felicidades!","Congratulations!")}</span>`:""}
    ${X.canMsg&&!mine&&X.me?`<button class="btn prbtn" data-prmsg="${e.id}">${prTx("Dejar un mensaje","Leave a message")}</button>`:""}</div><div class="prbub" aria-live="polite"></div>`;
  d.hidden=false;try{localStorage.getItem("mc:vib")!=="0"&&navigator.vibrate&&navigator.vibrate([90,60,90,60,220])}catch(err){}
  if(!rm)prParticles(d.querySelector("canvas"));
  clearTimeout(PRT);PRT=setTimeout(prClose,(X.secs||5)*1000);if(X.onShow)X.onShow(e)}
/* ===== Anuncio de una habilidad de rol (shouts/{id} = {char, ab, at}; ab: el xid de la acción) =====
   Lo escribe el teléfono que la usa, a los 4 segundos si no la deshizo. Nombre, rol y efecto salen de CHARS en cada página; nada de texto viaja */
const SH_OLD=2*60*1000;
const shAct=(k,ab)=>{const c=PR_CH.includes(k)&&typeof CHARS!=="undefined"&&CHARS[k],a=c&&c.actions.find(x=>x.shout&&x.xid===ab);return a?{char:k,name:c.name,role:c.role?c.role.name:"",n:a.name,fx:a.fx,src:CHARS_SRC[k].actions[+ab.slice(1)]}:null};
const shClean=(id,d)=>{const a=d&&typeof d.ab==="string"?shAct(d.char,d.ab):null;return a?{...a,id:String(id).slice(0,40),sh:true,at:prMs(d.at)}:null};
/* Escucha los últimos n; on(lista) recibe todos (el más nuevo primero). Sin permiso (reglas sin publicar) no pasa nada */
const shListen=(F,db,n,on)=>F.onSnapshot(F.query(F.collection(db,"shouts"),F.orderBy("at","desc"),F.limit(n)),q=>on(q.docs.map(d=>shClean(d.id,d.data({serverTimestamps:"estimate"}))).filter(Boolean)),()=>{});
/* A la cola: los de menos de 2 minutos, de otro personaje y una sola vez por teléfono */
function shIn(L,me){const seen=prSeen();for(const e of L.slice().reverse())if(e.char!==me&&Date.now()-e.at<SH_OLD&&!seen.includes(e.id)){prSeenAdd(e.id);PRQ.push(e)}prNext()}
function shShow(e){PRON=e;const X=typeof PRX!=="undefined"?PRX:{},rm=prRM(),d=prBox();d.className="prc sh"+(X.big?" big":"")+(rm?" rm":"");
  d.setAttribute("aria-label",prTx(`${e.name} usa ${e.n}`,`${e.name} uses ${e.n}`));
  d.innerHTML=`<canvas aria-hidden="true"></canvas><div class="shin"><i class="shray" aria-hidden="true"></i><div class="prring">${X.pic?X.pic(e.char,"retrato"):prPic(e.char,"retrato")}</div><b class="shname">${prEsc(e.name)}</b>${e.role?`<span class="shrole">${prEsc(e.role)}</span>`:""}<b class="shab">${prEsc(e.n)}</b><span class="shfx">${prEsc(e.fx)}</span></div>`;
  d.hidden=false;if(X.shBuzz)X.shBuzz(d);if(!rm)prParticles(d.querySelector("canvas"));
  const end=Date.now()+(X.big?5000:4000);clearInterval(PRT);PRT=setInterval(()=>{if(Date.now()>end||X.shBusy&&X.shBusy())prClose()},200)} // si llega un aviso que espera respuesta, se quita solo
function prClose(){const d=document.getElementById("prc");if(d)d.hidden=true;const e=PRON;PRON=null;clearTimeout(PRT);if(e&&e.sh){setTimeout(prNext,250);return}if(typeof PRX!=="undefined"&&PRX.onClose)PRX.onClose(e);setTimeout(prNext,250)}
/* Chispas: estrellas doradas y blancas y destellos que salen de detrás del retrato, flotan y se apagan (unos 2,5 s) */
function prParticles(cv){const ctx=cv.getContext("2d"),dpr=Math.min(2,devicePixelRatio||1),W=cv.width=innerWidth*dpr,H=cv.height=innerHeight*dpr,cx=W/2,cy=H*0.38,P=[],t0=performance.now();
  cv.style.width=innerWidth+"px";cv.style.height=innerHeight+"px";
  for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,s=(2+Math.random()*6)*dpr,side=i%2?1:-1;P.push({x:cx,y:cy,vx:Math.cos(a)*s+side*dpr,vy:Math.sin(a)*s-2*dpr,r:(1.5+Math.random()*3.5)*dpr,g:Math.random()<.6,st:Math.random()<.45,d:Math.random()*400})}
  const star=(x,y,r)=>{ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rr=k%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()};
  const f=n=>{const t=Math.max(0,n-t0);ctx.clearRect(0,0,W,H);if(t>2600||!cv.isConnected||cv.closest("[hidden]"))return;
    if(t<500){const g=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,W*0.45*(t/500)));g.addColorStop(0,"rgba(255,230,140,.35)");g.addColorStop(1,"rgba(255,230,140,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    for(const p of P){if(t<p.d)continue;p.x+=p.vx;p.y+=p.vy;p.vy+=0.05*dpr;p.vx*=0.99;const life=1-(t-p.d)/2200;if(life<=0)continue;ctx.globalAlpha=Math.max(0,life);ctx.fillStyle=p.g?"#f2c94c":"#ffffff";
      if(p.st)star(p.x,p.y,p.r*1.6);else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}}ctx.globalAlpha=1;requestAnimationFrame(f)};requestAnimationFrame(f)}
/* Globos con los mensajes encima de la celebración (el ganador y mesa.html) */
function prBubble(m){const d=document.getElementById("prc");if(!d||d.hidden)return;const b=d.querySelector(".prbub");if(!b||b.querySelector(`[data-u="${CSS.escape(m.uid)}"]`))return;const X=typeof PRX!=="undefined"?PRX:{};
  b.insertAdjacentHTML("beforeend",`<div class="prb" data-u="${prEsc(m.uid)}">${X.pic?X.pic(m.char,"mini"):""}<span><b>${prEsc(X.name?X.name(m.char):m.char)}</b>${prEsc(m.text)}</span></div>`);clearTimeout(PRT);PRT=setTimeout(prClose,(X.secs||5)*1000)}
/* Escribir el mensaje (jugador que no ganó): la primera vez con la hora del servidor; después, durante 5 minutos, con la misma hora */
async function prMsgSave(F,db,uid,id,char,text,prev){text=String(text||"").trim();if(!text)return{err:prTx("Escribe algo.","Write something.")};if(text.length>120)return{err:prTx("Máximo 120 caracteres.","120 characters at most.")};
  if(prev&&Date.now()-prev.at>PR_EDIT)return{err:prTx("Ya pasaron 5 minutos: el mensaje quedó fijo.","5 minutes have passed: the message is locked.")};
  const ref=F.doc(db,"cheers",id,"msgs",uid);
  try{if(prev&&prev.ts)await F.setDoc(ref,{char,text,at:prev.ts});else await F.setDoc(ref,{char,text,at:F.serverTimestamp()});return{ok:true}}
  catch(e){console.warn(e);return{err:prTx("No se pudo enviar. Revisa tu conexión.","Couldn't send it. Check your connection.")}}}
console.assert((()=>{const L=prClean({a:{id:"udon-abc",char:"udon",name:"Udon",n:1,reason:"<b>épico</b>",at:5},b:{id:"x",char:"udon",n:1,at:1},c:{id:"kalgo-z",char:"kalgo",name:"K",n:0,at:9}});
  return L.length===1&&L[0].reason==="épico"&&msgClean("u",{char:"codel",text:"x".repeat(200),at:3}).text.length===120&&!msgClean("u",{char:"zz",text:"a"})})(),"prestigio");
/* ===== Fotos de perfil (avatars/{personaje} = {img, at, by}; img: data URL JPEG de 256 px) =====
   Una sola escucha por página (avListen) y una copia en memoria como blob:, así el HTML no repite la foto entera. Prioridad: foto subida → retrato oficial → inicial */
const AVS={};
const avSrc=k=>AVS[k]?AVS[k].u:"";
const avOk=s=>typeof s==="string"&&s.length<=150000&&/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(s);
function avTake(L){let ch=false;const seen={};for(const [k,d] of L){if(!/^[a-z]{1,20}$/.test(k)||!avOk(d&&d.img))continue;seen[k]=1;if(AVS[k]&&AVS[k].d===d.img)continue;
    try{const [h,b]=d.img.split(","),B=Uint8Array.from(atob(b),c=>c.charCodeAt(0));if(AVS[k])URL.revokeObjectURL(AVS[k].u);AVS[k]={d:d.img,u:URL.createObjectURL(new Blob([B],{type:h.slice(5,-7)}))};ch=true}catch(e){}}
  for(const k in AVS)if(!seen[k]){URL.revokeObjectURL(AVS[k].u);delete AVS[k];ch=true}return ch}
const avListen=(F,db,onCh)=>F.onSnapshot(F.collection(db,"avatars"),q=>{if(avTake(q.docs.map(d=>[d.id,d.data()])))onCh()},()=>{});
console.assert(avOk("data:image/jpeg;base64,/9j/4AA=")&&!avOk('data:image/jpeg;base64,x" onerror="1')&&!avOk("data:text/html;base64,AAAA"),"fotos de perfil");
/* Retrato o inicial y nombre por omisión (cada página puede dar los suyos en PRX) */
/* Mostrar a la mesa (combat/show, lo escribe dm.html): una imagen de imagenes/ (src) o una foto subida (img). Aquí se valida para las tres páginas; null = no se muestra nada */
const SHOW_MAX=700000,showSrc=s=>typeof s==="string"&&s.length<=120&&/^imagenes\/[^\s"'<>\\?#]+\.(jpe?g|png|webp)$/i.test(s)&&!s.includes("..");
function showClean(v){if(!v||typeof v!=="object"||v.on!==true||typeof v.id!=="string"||!/^[\w-]{1,40}$/.test(v.id))return null;
  const src=showSrc(v.src)?v.src:"",img=!src&&typeof v.img==="string"&&v.img.length<=SHOW_MAX&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v.img)?v.img:"";
  const cl=(x,n)=>String(x||"").replace(/<[^>]*>?/g,"").slice(0,n);if(v.kind==="boss")return cl(v.title,60)?{id:v.id,kind:"boss",src,up:false,title:cl(v.title,60),sub:cl(v.sub,80),to:"mesa"}:null; // presentación de un jefe: la imagen es opcional y solo va a la mesa
  return src||img?{id:v.id,src:src||img,up:!!img,title:String(v.title||"").replace(/<[^>]*>?/g,"").slice(0,60),to:v.to==="mesa"?"mesa":"all"}:null}
console.assert(showClean({on:true,id:"a",src:"imagenes/npc/fate.jpg"})&&!showClean({on:true,id:"a",src:"https://x/y.jpg"})&&!showClean({on:true,id:"a",src:"imagenes/../x.jpg"})&&!showClean({on:false,id:"a",src:"imagenes/a.jpg"}),"mostrar: validación");
const prPic=(k,kind)=>{const s=kind==="mini"?32:160;return`<span class="prav" style="width:${s}px;height:${s}px"><i>${prEsc((k||"?")[0].toUpperCase())}</i><img src="${avSrc(k)||`imagenes/${encodeURIComponent(k)}-${kind==="mini"?"mini":"retrato"}.jpg`}" width="${s}" height="${s}" alt="" onerror="this.remove()"></span>`};
const prName=k=>k?k[0].toUpperCase()+k.slice(1):"";
/* Estilos (los mismos en las tres páginas; usan los tokens de la paleta con el dorado como acento) */
document.head.insertAdjacentHTML("beforeend",`<style>
.prc{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--bg) 88%,#000);color:var(--ink);cursor:pointer;animation:prfade .25s ease-out}
.prc[hidden]{display:none}.prc canvas{position:absolute;inset:0;pointer-events:none}
.prin{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:24px;max-width:min(92vw,560px)}
.prring{border-radius:50%;padding:6px;background:conic-gradient(from 0deg,var(--gold),#fff6c8,var(--gold),#b8860b,var(--gold));box-shadow:0 0 28px color-mix(in srgb,var(--gold) 70%,transparent),0 0 70px color-mix(in srgb,var(--gold) 40%,transparent);animation:prpulse .9s ease-out}
.prav{position:relative;display:flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;background:var(--surface);flex:none}.prav img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.prav i{font-style:normal;font-weight:800;font-size:calc(48px*var(--fs,1));color:var(--gold)}
.prname{font-family:var(--f-display,serif);font-size:calc(40px*var(--fs,1));line-height:1.1;background:linear-gradient(100deg,var(--ink) 40%,#fff6c8 50%,var(--ink) 60%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:prsweep 1.6s ease-out .3s both}
.prn{font-size:calc(22px*var(--fs,1));font-weight:800;color:var(--gold)}.prwhy{font-size:calc(16px*var(--fs,1));color:var(--muted);max-width:28em}.prcon{font-size:calc(20px*var(--fs,1));font-weight:800;color:var(--gold)}
.prbtn{margin-top:8px;min-height:48px;border:1.5px solid var(--gold)}
.prbub{position:absolute;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 16px;pointer-events:none}
.prb{display:flex;align-items:center;gap:8px;max-width:min(92vw,460px);padding:8px 14px 8px 8px;border-radius:18px;background:var(--surface);border:1.5px solid var(--gold);box-shadow:0 6px 18px var(--shadow);text-align:left;animation:prpop .3s ease-out}
.prb span{display:flex;flex-direction:column;font-size:calc(14px*var(--fs,1))}.prb b{font-size:calc(12px*var(--fs,1));color:var(--gold)}
.prc.big .prname{font-size:calc(72px*var(--fs,1))}.prc.big .prn{font-size:calc(36px*var(--fs,1))}.prc.big .prwhy{font-size:calc(24px*var(--fs,1))}.prc.big .prb span{font-size:calc(20px*var(--fs,1))}
.prc.rm,.prc.rm *{animation:none!important}.prc.rm{animation:prfade .4s ease-out!important}.prc.rm .prname{color:var(--ink);background:none}
@keyframes prfade{from{opacity:0}to{opacity:1}}@keyframes prpulse{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
@keyframes prsweep{from{background-position:100% 0}to{background-position:0 0}}@keyframes prpop{from{transform:translateY(12px) scale(.9);opacity:0}to{transform:none;opacity:1}}
.prc.sh{align-items:flex-start;background:color-mix(in srgb,var(--bg) 72%,transparent)}.shin{position:relative;overflow:hidden;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:calc(20px + env(safe-area-inset-top,0px)) 20px 22px;background:var(--surface);border-bottom:2px solid var(--gold);box-shadow:0 10px 40px var(--shadow);animation:shdown .35s ease-out}.shin>*{position:relative}
.shin .shray{position:absolute;left:50%;top:calc(100px + env(safe-area-inset-top,0px));width:1200px;height:1200px;margin:-600px;background:repeating-conic-gradient(color-mix(in srgb,var(--gold) 16%,transparent) 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(#000,transparent 60%);mask:radial-gradient(#000,transparent 60%);animation:shspin 24s linear infinite}
.sh .prring{border-radius:0;padding:4px}.sh .prring .av,.sh .prring .prav{border-radius:0}.shname{font-family:var(--f-display,serif);font-size:calc(26px*var(--fs,1));line-height:1.1;margin-top:6px}.shrole{color:var(--gold);font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:calc(16px*var(--fs,1))}.shab{font-family:var(--f-display,serif);font-size:calc(34px*var(--fs,1));line-height:1.1;color:var(--gold);overflow-wrap:anywhere}.shfx{font-size:calc(18px*var(--fs,1));max-width:30em;line-height:1.3}
.sh.big .shname{font-size:calc(44px*var(--fs,1))}.sh.big .shrole{font-size:calc(26px*var(--fs,1))}.sh.big .shab{font-size:calc(72px*var(--fs,1))}.sh.big .shfx{font-size:calc(30px*var(--fs,1))}.sh.pulse .prring{animation:shbeat .5s ease-in-out 2}
@keyframes shdown{from{transform:translateY(-100%)}to{transform:none}}@keyframes shspin{to{transform:rotate(360deg)}}@keyframes shbeat{50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.prc,.prc *{animation:none!important}.prc{animation:prfade .4s ease-out!important}.prname{color:var(--ink)!important;background:none!important}}
</style>`);
/* ===== Récord de daño (combat/live.topHit = {char, name, n, src, at}; lo calcula dm.html) =====
   Insignia con el retrato en un anillo que brilla, una corona, el nombre y el número. Al romperse el récord (thSeen: uno más grande y distinto),
   el retrato anterior sale y el nuevo entra con unas chispas, en 1,5 s como mucho (con reducir movimiento, solo cambia) */
function thClean(v){return v&&typeof v==="object"&&Number.isInteger(v.n)&&v.n>0&&v.n<10000&&Number.isInteger(v.at)?{char:PR_CH.includes(v.char)?v.char:"",name:String(v.name||"").replace(/<[^>]*>?/g,"").slice(0,40),n:v.n,src:String(v.src||"").replace(/<[^>]*>?/g,"").slice(0,40),at:v.at}:null}
let THL=null,THB=null;
/* Devuelve el anterior si este récord lo rompe (y lo recuerda para la animación) */
function thSeen(th){const o=THL;THL=th;if(o&&th&&th.n>o.n&&th.at!==o.at){THB={old:o,t:Date.now()};return o}if(!th)THB=null;return null}
const TH_CROWN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/></svg>';
function thHtml(th,o={}){if(!th)return"";const X=typeof PRX!=="undefined"?PRX:{},p=(k,n)=>k?(X.pic||prPic)(k,"mini"):`<span class="prav" style="width:32px;height:32px"><i>${prEsc((n||"?")[0])}</i></span>`,brk=THB&&Date.now()-THB.t<1500&&!prRM();
  return`<button class="thb${o.big?" big":""}${brk?" brk":""}" ${o.attr||""} aria-label="${prEsc(prTx(`Récord de daño: ${th.name}, ${th.n}`,`Damage record: ${th.name}, ${th.n}`))}">
    ${brk?`<span class="tho">${p(THB.old.char,THB.old.name)}</span>`:""}<span class="thr">${p(th.char,th.name)}</span><span class="thc">${TH_CROWN}</span>
    <span class="tht"><small>${prTx("Récord de daño","Damage record")}</small><b>${prEsc(th.name)} · ${th.n}</b></span></button>`}
const thLine=th=>prTx(`¡Nuevo récord! ${th.name} · ${th.n}${th.src?" con "+th.src:""}`,`New record! ${th.name} · ${th.n}${th.src?" with "+th.src:""}`);
document.head.insertAdjacentHTML("beforeend",`<style>
.thb{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px 6px 6px;border-radius:999px;border:1.5px solid var(--gold);background:var(--surface);color:var(--ink);cursor:pointer;font:inherit;overflow:visible;margin:4px 0}
.thr,.tho{position:relative;border-radius:50%;padding:2px;background:var(--gold);box-shadow:0 0 12px color-mix(in srgb,var(--gold) 60%,transparent);display:flex}
.thc{color:var(--gold);display:flex}.tht{display:flex;flex-direction:column;text-align:left;line-height:1.15}.tht small{font-size:calc(11px*var(--fs,1));color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.04em}.tht b{font-size:calc(15px*var(--fs,1))}
.thb.brk .tho{position:absolute;left:6px;animation:thout .6s ease-in forwards}.thb.brk .thr{animation:thin .7s ease-out .35s both}
.thb.brk .thr::after{content:"";position:absolute;inset:-10px;border-radius:50%;background:radial-gradient(circle,#fff 0 2px,transparent 3px) 0 0/12px 12px,radial-gradient(circle,var(--gold) 0 2px,transparent 3px) 6px 6px/12px 12px;animation:thspark .8s ease-out .5s both;pointer-events:none}
.thb.big{padding:10px 22px 10px 10px}.thb.big .prav{width:72px!important;height:72px!important}.thb.big .tht small{font-size:calc(16px*var(--fs,1))}.thb.big .tht b{font-size:calc(30px*var(--fs,1))}.thb.big .thc svg{width:32px;height:32px}
@keyframes thout{to{transform:translateX(-40px) scale(.6);opacity:0}}@keyframes thin{from{transform:scale(.2);opacity:0}70%{transform:scale(1.15);opacity:1}to{transform:scale(1)}}
@keyframes thspark{from{transform:scale(.4);opacity:1}to{transform:scale(1.8);opacity:0}}
@media (prefers-reduced-motion:reduce){.thb *,.thb *::after{animation:none!important}}
</style>`);
console.assert((()=>{THL=null;THB=null;const a={name:"Kalgo",n:20,at:1},b={name:"Udon",n:41,at:2},c={name:"Codel",n:30,at:3};return thSeen(a)===null&&thSeen(b)===a&&thSeen(b)===null&&thSeen(c)===null&&(THL=null,THB=null,true)})(),"récord de daño");
/* ===== Resultados del combate (Parte 7): combat/chronicle.ranking = {cid, at, cats: [{id, es, en, u, rows: [{name, char, v, place}]}], top, totals: [...]}
   Una tarjeta por categoría (deslizar o tocar las flechas; puntos abajo), el podio entra 3.º, 2.º y 1.º con una chispa para el ganador; al final, la tabla con los totales.
   rkOpen(R, {auto}): auto = segundos por tarjeta (mesa.html, sin tocar). Se cierra con ✕ o Atrás (la página llama a rkClose) */
const RK_COLS=[["dealt",{es:"Daño",en:"Dmg"}],["taken",{es:"Recib.",en:"Taken"}],["heal",{es:"Cura",en:"Heal"}],["steps",{es:"Pies",en:"Feet"}],["finals",{es:"Finales",en:"Finals"}],["crits",{es:"Crít.",en:"Crits"}],["acc",{es:"Prec.",en:"Acc."}],["rx",{es:"Reac.",en:"React."}],["downs",{es:"Suelo",en:"Down"}]];
function rkClean(v){if(!v||typeof v!=="object"||typeof v.cid!=="string"||!Number.isInteger(v.at)||!Array.isArray(v.cats))return null;const s=(x,n)=>String(x==null?"":x).replace(/<[^>]*>?/g,"").slice(0,n),num=x=>Number.isFinite(x)?Math.max(0,Math.min(1e6,x)):0;
  const row=r=>({name:s(r.name,40),char:PR_CH.includes(r.char)?r.char:"",v:num(r.v),place:Number.isInteger(r.place)&&r.place>0&&r.place<4?r.place:3});
  return{cid:v.cid.replace(/[^\w-]/g,"").slice(0,24),at:v.at,cats:v.cats.slice(0,12).filter(c=>c&&Array.isArray(c.rows)&&c.rows.length).map(c=>({id:s(c.id,10),es:s(c.es,40),en:s(c.en||c.es,40),u:s(c.u,30),ue:s(c.ue||c.u,30),pct:c.pct===true,rows:c.rows.slice(0,6).map(row)})),
    top:thClean(v.top),totals:Array.isArray(v.totals)?v.totals.slice(0,8).filter(r=>r&&typeof r.name==="string").map(r=>({name:s(r.name,40),char:PR_CH.includes(r.char)?r.char:"",...Object.fromEntries(RK_COLS.map(([k])=>[k,num(r[k])]))})):[]}}
let RKON=null;
const rkPic=(k,n,sz)=>{const X=typeof PRX!=="undefined"?PRX:{};return k?(X.pic||prPic)(k,sz>40?"retrato":"mini").replace(/width="\d+" height="\d+"/,`width="${sz}" height="${sz}"`).replace(/style="width:\d+px;height:\d+px"/,`style="width:${sz}px;height:${sz}px"`):`<span class="prav" style="width:${sz}px;height:${sz}px"><i>${prEsc((n||"?")[0])}</i></span>`};
const rkVal=(c,v)=>c.pct?Math.round(v*100)+"%":String(Math.round(v));
function rkCard(R,i){const n=R.cats.length+(R.top?1:0)+1;
  if(R.top&&i===R.cats.length)return`<div class="rkc"><small>${prTx("Récord de daño","Damage record")}</small><div class="rkhl">${rkPic(R.top.char,R.top.name,120)}<b>${prEsc(R.top.name)}</b><span class="prn">${R.top.n}</span>${R.top.src?`<span class="prwhy">${prEsc(R.top.src)}</span>`:""}</div></div>`;
  if(i>=n-1)return`<div class="rkc"><small>${prTx("Totales","Totals")}</small><div class="rktw"><table class="rkt"><thead><tr><th></th>${RK_COLS.filter(([k])=>R.totals.some(r=>r[k])).map(([k,l])=>`<th>${prTx(l.es,l.en)}</th>`).join("")}</tr></thead>
    <tbody>${R.totals.map(r=>`<tr><th>${prEsc(r.name)}</th>${RK_COLS.filter(([k])=>R.totals.some(x=>x[k])).map(([k])=>`<td>${k==="acc"?(r.acc?Math.round(r.acc*100)+"%":"—"):Math.round(r[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  const c=R.cats[i],P=[3,1,2].map(p=>c.rows.filter(r=>r.place===p));
  return`<div class="rkc"><small>${prTx(c.es,c.en)}</small><div class="pod">${P.map((L,j)=>`<div class="pcol p${[3,1,2][j]}" style="--d:${[0,2,1][j]*0.25}s">${L.map(r=>`<div class="pwho">${rkPic(r.char,r.name,[3,1,2][j]===1?72:52)}<b>${prEsc(r.name)}</b><span>${rkVal(c,r.v)}</span></div>`).join("")}<div class="pstep">${L.length?[3,1,2][j]:""}</div></div>`).join("")}</div>
    <p class="rku">${prEsc(prTx(c.u,c.ue))}</p></div>`}
function rkOpen(R,o={}){if(!R||!R.cats.length&&!R.top)return;RKON={R,i:0,o};let d=document.getElementById("rk");
  if(!d){d=document.createElement("div");d.id="rk";d.className="rk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");document.body.append(d);
    let x0=null;d.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});d.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)rkStep(dx<0?1:-1)},{passive:true});
    d.addEventListener("click",e=>{const b=e.target.closest("[data-rk]");if(!b)return;const k=b.dataset.rk;if(k==="x")rkClose();else rkStep(+k)})}
  d.setAttribute("aria-label",prTx("Resultados del combate","Combat results"));rkDraw();d.hidden=false;if(typeof navLater==="function")navLater()}
function rkDraw(){const d=document.getElementById("rk");if(!d||!RKON)return;const {R,i,o}=RKON,n=R.cats.length+(R.top?1:0)+1;
  d.innerHTML=`<div class="rkh"><b>${prTx("Resultados del combate","Combat results")}</b><button class="stx" data-rk="x" aria-label="${prTx("Cerrar","Close")}">✕</button></div>${rkCard(R,i)}
    <div class="rkn"><button class="btn" data-rk="-1" ${i?"":"disabled"} aria-label="${prTx("Anterior","Previous")}">‹</button><span class="rkd" aria-hidden="true">${Array.from({length:n},(_,j)=>`<i class="${j===i?"on":""}"></i>`).join("")}</span><button class="btn" data-rk="1" ${i<n-1?"":"disabled"} aria-label="${prTx("Siguiente","Next")}">›</button></div>`;
  clearTimeout(RKON.t);if(o.auto)RKON.t=setTimeout(()=>{if(RKON&&RKON.i<n-1)rkStep(1);else rkClose()},o.auto*1000)}
function rkStep(k){if(!RKON)return;const n=RKON.R.cats.length+(RKON.R.top?1:0)+1;RKON.i=Math.max(0,Math.min(n-1,RKON.i+k));rkDraw()}
function rkClose(){const d=document.getElementById("rk");if(d)d.hidden=true;if(RKON){clearTimeout(RKON.t);const cb=RKON.o.onClose;RKON=null;if(cb)cb()}if(typeof navLater==="function")navLater()}
document.head.insertAdjacentHTML("beforeend",`<style>
.rk{position:fixed;inset:0;z-index:75;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px));animation:prfade .2s ease-out}.rk[hidden]{display:none}
.rkh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px}.rkh b{font-family:var(--f-display,serif);font-size:calc(22px*var(--fs,1))}.rk .stx{position:static}
.rkc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;min-height:0;overflow:auto}.rkc>small{font-size:calc(20px*var(--fs,1));font-weight:800;color:var(--gold)}
.pod{display:flex;align-items:flex-end;justify-content:center;gap:8px;width:100%;max-width:520px}.pcol{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;animation:podin .45s ease-out var(--d) both}
.pwho{display:flex;flex-direction:column;align-items:center;gap:2px}.pwho b{font-size:calc(14px*var(--fs,1))}.pwho span{font-weight:800;color:var(--gold);font-size:calc(18px*var(--fs,1))}
.pstep{width:100%;border-radius:10px 10px 0 0;background:var(--chip);display:flex;align-items:flex-start;justify-content:center;padding-top:6px;font-weight:800;font-size:calc(20px*var(--fs,1))}
.p1 .pstep{height:120px;background:color-mix(in srgb,var(--gold) 45%,var(--chip))}.p2 .pstep{height:84px}.p3 .pstep{height:56px}
.p1 .pwho .prav{box-shadow:0 0 0 3px var(--gold),0 0 18px color-mix(in srgb,var(--gold) 60%,transparent);border-radius:50%}.p1 .pwho{animation:podsp .6s ease-out calc(var(--d) + .4s) both}
.rku{margin:0;color:var(--muted);font-size:calc(14px*var(--fs,1))}.rkhl{display:flex;flex-direction:column;align-items:center;gap:8px}.rkhl .prav{box-shadow:0 0 0 4px var(--gold);border-radius:50%}
.rkn{display:flex;align-items:center;justify-content:space-between;gap:8px}.rkn .btn{min-width:56px;min-height:48px;font-size:calc(22px*var(--fs,1))}.rkd{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.rkd i{width:8px;height:8px;border-radius:50%;background:var(--line)}.rkd i.on{background:var(--gold)}
.rktw{max-width:100%;overflow-x:auto}.rkt{border-collapse:collapse;font-size:calc(14px*var(--fs,1))}.rkt th,.rkt td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:right}.rkt tbody th{text-align:left}
@keyframes podin{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes podsp{0%{filter:none}50%{filter:drop-shadow(0 0 10px var(--gold))}100%{filter:none}}
@media (prefers-reduced-motion:reduce){.rk,.rk *{animation:none!important}}
</style>`);
