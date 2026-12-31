/* Service worker de Mesa de Combate (index.html, dm.html y mesa.html).
   HTML y JS: primero la red (así llegan las versiones nuevas) y, sin conexión, la copia guardada. Imágenes (retratos, carteles y fotos de armas de imagenes/armas), íconos las tipografías y la librería de Firebase (con versión en la URL): primero la copia, así se ven sin conexión una vez vistas.
   La caché lleva la versión: al activarse una versión nueva se borran las viejas. La página pide "skip" solo cuando el jugador toca Actualizar o Buscar actualización (nunca recarga sola).
   No toca Firestore ni el inicio de sesión (otras direcciones): esos los maneja la caché propia de Firestore. */
/* Versión publicada: la escribe sola el hook pre-commit de git, como en las páginas */
const APP_VERSION="2026-12-30 21:15";
const CACHE="mesa-"+APP_VERSION;
const CORE=["./","index.html","dm.html","mesa.html","tomo.css","conjuros.js","progresion.js","explicaciones.js","haki.js","entregas.js","npcs.js","glosario.js","ficha.js","prestigio.js","manifest.json","imagenes/icono/icono-192.png","imagenes/icono/icono-180.png","imagenes/icono/icono-32.png"];
/* La librería de Firebase se guarda desde la primera visita (cada archivo por separado: si falla, no impide instalar). La versión es la de FB en las páginas */
const SDK=["app","auth","firestore"].map(m=>"https://www.gstatic.com/firebasejs/10.12.2/firebase-"+m+".js");
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all([c.addAll(CORE).catch(()=>{}),...SDK.map(u=>c.add(u).catch(()=>{}))])).catch(()=>{})));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith("mesa-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
const keep=(req,res)=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c))}return res};
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  const same=u.origin===self.location.origin,sdk=u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!same&&!sdk&&!font)return;
  if(font){e.respondWith(caches.match(u.href).then(h=>h||fetch(u.href,{mode:"cors",credentials:"omit"}).then(res=>keep(u.href,res))));return}
  if(sdk||/\.(png|jpe?g|webp|svg|ico)$/i.test(u.pathname)){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>keep(r,res))));return}
  e.respondWith(fetch(r).then(res=>keep(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==="navigate"?caches.match("index.html"):undefined)).then(h=>h||Response.error())))});
