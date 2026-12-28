// Lee datos.json y arma la página. Con ?borrador muestra lo que se está editando en /editar
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const url=s=>/^https?:\/\//i.test(s||'')?s:'';
const foto=s=>/^(fotos\/[\w.-]+|data:image\/jpeg;base64,[\w+/=]+)$/.test(s||'')?s:'';
// Saca el código de un link de reel o publicación de Instagram
const codigo=l=>/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/i.exec(l||'')?.[1]||'';
const flecha='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 4v8H4"/></svg>';
const usuario=l=>{const m=/(?:instagram|tiktok|youtube)\.com\/@?([\w.]+)/i.exec(l);return m?'@'+m[1]:''};
const enlace=(l,t,c='',x='')=>`<a class="b ${c}" href="${esc(l)}" target="_blank" rel="noopener"><span>${esc(t)}</span>${x?`<small>${esc(x)}</small>`:''}${flecha}</a>`;

async function cargar(){
 if(new URLSearchParams(location.search).has('borrador')){
  const b=JSON.parse(localStorage.getItem('melBorrador')||'null');
  if(b){$('aviso').hidden=false;return b.datos}
 }
 const r=await fetch('datos.json?v='+Date.now(),{cache:'no-store'});
 if(!r.ok)throw Error(r.status);
 return r.json();
}

function pintar(d){
 const prods=d.productos.filter(p=>!p.oculto&&p.nombre);
 const tiendas=d.tiendas.filter(t=>prods.some(p=>p.tienda===t.id));
 $('etiquetas').innerHTML=d.perfil.etiquetas.split(',').map(e=>e.trim()).filter(Boolean).map(e=>`<li>${esc(e)}</li>`).join('');
 $('lema').textContent=d.perfil.lema;
 if(foto(d.perfil.portada))$('portada').src=foto(d.perfil.portada);
 $('filtros').innerHTML=[{id:'todo',nombre:'Ver todo'},...tiendas].map(t=>`<button type="button" class="b" data-k="${esc(t.id)}"><span>${esc(t.nombre)}</span>${flecha}</button>`).join('');

 function ver(k){
  const t=tiendas.find(x=>x.id===k);if(!t)k='todo';
  for(const b of $('filtros').children)b.setAttribute('aria-pressed',b.dataset.k===k);
  const L=prods.filter(p=>k==='todo'||p.tienda===k);
  $('cuenta').textContent=(t?t.nombre+': ':'')+L.length+(L.length===1?' recomendado':' recomendados');
  $('donde').hidden=!t?.instagram;
  $('donde').innerHTML=t?.instagram?`Los encuentras en ${esc(t.lugar)}, <a href="https://www.instagram.com/${esc(t.instagram)}" target="_blank" rel="noopener">@${esc(t.instagram)}</a>`:'';
  $('lista').innerHTML=L.map(p=>{const i=prods.indexOf(p),f=foto(p.foto),l=url(p.link),lugar=d.tiendas.find(x=>x.id===p.tienda)?.lugar;
   const dentro=`<div class="foto c${i%4}">${f?`<img src="${f}" alt="" loading="lazy">`:`<svg viewBox="0 0 200 250" aria-hidden="true">${DIBUJOS[p.dibujo]||DIBUJOS.regalo}</svg>`}</div><small>${esc(lugar)}</small><h3>${esc(p.nombre)}</h3><p>${esc(p.nota)}</p>`;
   return `<li>${l?`<a href="${esc(l)}" target="_blank" rel="noopener">${dentro}<b>Ver en tienda</b></a>`:dentro}</li>`}).join('');
 }
 $('filtros').onclick=e=>{const b=e.target.closest('button');if(!b)return;ver(b.dataset.k);
  try{history.replaceState(null,'','#'+b.dataset.k)}catch{}
  $('favoritos').scrollIntoView()};
 const ruta=()=>{const h=location.hash.slice(1);if(h==='todo'||tiendas.some(t=>t.id===h)){ver(h);$('favoritos').scrollIntoView()}};
 ver('todo');ruta();addEventListener('hashchange',ruta);

 const R=(d.reels||[]).filter(r=>r.marca||r.link);
 $('reels').hidden=!R.length;
 $('listaReels').innerHTML=R.map((r,i)=>{const f=foto(r.portada),c=codigo(r.link),img=f?`<img src="${f}" alt="" loading="lazy">`:'',play='<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l18 10L4 22z"/></svg></span>';
  return `<li>${c?`<button type="button" class="cel" data-c="${c}" aria-label="Ver el reel de ${esc(r.marca)}">${img}${play}</button>`:`<div class="cel">${img}${play}</div>`}<h3>${esc(r.marca)}</h3><p>${esc(r.texto)}</p></li>`}).join('');
 $('listaReels').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;
  const u=`https://www.instagram.com/reel/${b.dataset.c}/`,f=document.createElement('iframe');
  f.src=u+'embed/';f.title='Reel de Instagram';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  $('visor').querySelector('iframe')?.remove();$('visor').append(f);$('visorLink').href=u;$('visor').showModal()};
 $('visorCerrar').onclick=()=>$('visor').close();
 $('visor').onclick=e=>{if(e.target===$('visor'))$('visor').close()};
 $('visor').onclose=()=>$('visor').querySelector('iframe')?.remove();

 $('sobre').hidden=!d.sobre.texto.trim();
 $('sobreTexto').textContent=d.sobre.texto;
 const fs=foto(d.sobre.foto);$('sobreFoto').hidden=!fs;if(fs)$('sobreFoto').src=fs;
 $('tiendaTexto').textContent=d.tienda.texto;
 $('tiendaBoton').innerHTML=url(d.tienda.link)?enlace(d.tienda.link,d.tienda.boton,'v'):'';
 $('listaRedes').innerHTML=d.redes.filter(r=>r.nombre&&url(r.link)).map(r=>`<li>${enlace(r.link,r.nombre,'',usuario(r.link))}</li>`).join('');
 $('colabs').hidden=!d.colabs.correo;
 $('colabsTexto').textContent=d.colabs.texto;
 $('colabsCorreo').textContent=d.colabs.correo;$('colabsCorreo').href='mailto:'+d.colabs.correo;
}
cargar().then(pintar).catch(()=>{$('lista').innerHTML='<li>No se pudieron cargar los favoritos. Revisa tu conexión y vuelve a abrir la página.</li>'});
