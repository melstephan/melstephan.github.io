// Panel de edición. Publica datos.json y las fotos con la API de GitHub.
// La clave (token limitado a este repo) solo se guarda en el teléfono de quien edita.
'use strict';
{
const API='https://api.github.com/repos/melstephan/melstephan.github.io',RAMA='main';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const lee=(k)=>{try{return localStorage.getItem(k)}catch{return null}};
let clave='',datos=null,base='',tab='productos',abierto=null,cambios=false,ocupado=false;

const gh=async(ruta,op={})=>{
 const r=await fetch(API+ruta,{cache:'no-store',...op,headers:{Authorization:'Bearer '+clave,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:op.body&&JSON.stringify(op.body)});
 if(!r.ok){const e=Error('GitHub '+r.status);e.status=r.status;throw e}
 return r.json();
};
const a64=t=>{let s='';for(const b of new TextEncoder().encode(t))s+=String.fromCharCode(b);return btoa(s)};
const de64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt()));
const link=t=>{t=t.trim();const m=/https?:\/\/[^\s"'<>]+/i.exec(t);return m?m[0]:/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)?'https://'+t:''};
const src=f=>/^data:image\/jpeg;base64,/.test(f||'')?f:/^fotos\/[\w.-]+$/.test(f||'')?'../'+f:'';
const dib=p=>src(p.foto)?`<img src="${src(p.foto)}" alt="">`:`<svg viewBox="0 0 200 250">${DIBUJOS[p.dibujo]||DIBUJOS.regalo}</svg>`;

function guardarBorrador(){
 cambios=true;let ok=true;
 try{localStorage.setItem('melBorrador',JSON.stringify({base,datos}))}catch{ok=false}
 estado(ok?'Tienes cambios sin publicar.':'Tienes cambios sin publicar. Son muchas fotos: publica ahora para no perderlas.');
}
function estado(t){$('estado').textContent=t;$('publicar').disabled=ocupado||!cambios}

async function reducir(file,max=1100){
 const u=URL.createObjectURL(file);
 try{const im=new Image();im.src=u;await im.decode();
  const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.82);
 }finally{URL.revokeObjectURL(u)}
}

// ---- formularios ----
const campo=(id,n,v,o={})=>`<label for="${id}">${n}${o.nota?`<small>${o.nota}</small>`:''}${o.largo?`<textarea id="${id}">${esc(v)}</textarea>`:`<input id="${id}" value="${esc(v)}" ${o.link?'inputmode="url" autocapitalize="off"':''}>`}</label>`;
const campoFoto=(id,f,n,vacio='')=>`<label for="${id}">${n}</label><div class="foto"><span class="mini">${src(f)?`<img src="${src(f)}" alt="Foto actual">`:vacio}</span><div><span class="bt sube">${src(f)?'Cambiar foto':'Subir foto'}<input id="${id}" type="file" accept="image/*"></span>${src(f)?`<button type="button" class="t" data-quitar="${id}">Quitar foto</button>`:''}</div></div>`;
function une(id,obj,k,esLink){const e=$(id);e.addEventListener('input',()=>{obj[k]=esLink?link(e.value):e.value;guardarBorrador()});
 if(esLink)e.addEventListener('change',()=>{const l=link(e.value);if(e.value.trim()&&!l)estado('Ese link no se entiende. Cópialo otra vez desde la app.');else e.value=l})}
function uneFoto(id,obj,k){
 $(id).addEventListener('change',async()=>{const f=$(id).files[0];if(!f)return;estado('Preparando la foto…');
  try{obj[k]=await reducir(f);guardarBorrador();dibujar()}catch{estado('No se pudo leer esa foto. Prueba con otra o con una captura.')}});
 document.querySelector(`[data-quitar="${id}"]`)?.addEventListener('click',()=>{obj[k]='';guardarBorrador();dibujar()});
}
function lista(titulo,nota,L,fila,nuevo,agregar){
 $('vista').innerHTML=`<h2>${titulo}</h2><p class="nota">${nota}</p><div class="acc" style="margin-top:14px"><button type="button" class="v" id="agregar">${agregar}</button></div>${L.map((x,i)=>`<button type="button" class="fila" data-i="${i}">${fila(x)}</button>`).join('')}`;
 $('agregar').onclick=()=>{L.unshift(nuevo());abierto=0;guardarBorrador();dibujar();scrollTo(0,0)};
 $('vista').querySelectorAll('.fila').forEach(b=>b.onclick=()=>{abierto=+b.dataset.i;dibujar();scrollTo(0,0)});
}
function ficha(L,html){
 $('vista').innerHTML=`<button type="button" class="t" id="volver" style="margin:14px 0 0 -8px">Volver a la lista</button>${html}<div class="acc"><button type="button" id="sube1" ${abierto?'':'disabled'}>Subir en la lista</button><button type="button" id="baja1" ${abierto<L.length-1?'':'disabled'}>Bajar</button><button type="button" id="borrar">Borrar</button></div>`;
 const mover=n=>{const [x]=L.splice(abierto,1);abierto+=n;L.splice(abierto,0,x);guardarBorrador();dibujar();estado(`Ahora está en el lugar ${abierto+1} de ${L.length}. Falta publicar.`)};
 $('volver').onclick=()=>{abierto=null;dibujar()};$('sube1').onclick=()=>mover(-1);$('baja1').onclick=()=>mover(1);
 $('borrar').onclick=e=>{const b=e.currentTarget;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca otra vez para borrar';b.classList.add('v');return}
  L.splice(abierto,1);abierto=null;guardarBorrador();dibujar()};
}
const VISTAS={
 productos(){const L=datos.productos,lugar=p=>datos.tiendas.find(t=>t.id===p.tienda)?.nombre||'';
  if(abierto===null)return lista('Productos','Toca uno para cambiarlo.',L,p=>`<span class="mini">${dib(p)}</span><span>${esc(p.nombre)||'Sin nombre'}<small>${esc(lugar(p))}${p.oculto?', oculto':''}${p.link?'':', sin link'}</small></span>`,()=>({nombre:'',nota:'',tienda:datos.tiendas[0].id,foto:'',dibujo:'regalo',link:'',oculto:false}),'Agregar producto');
  const p=L[abierto];
  ficha(L,campoFoto('pf',p.foto,'Foto',dib({...p,foto:''}))+campo('pn','Nombre',p.nombre)+campo('po','¿Por qué te gusta?',p.nota,{largo:1})+`<label for="pt">¿Dónde se compra?<select id="pt">${datos.tiendas.map(t=>`<option value="${esc(t.id)}" ${t.id===p.tienda?'selected':''}>${esc(t.nombre)}</option>`).join('')}</select></label>`+campo('pl','Link del producto',p.link,{link:1,nota:'Pega el mensaje completo de Shein o Temu y se queda solo con el link.'})+`<label class="ck"><input type="checkbox" id="pv" ${p.oculto?'':'checked'}>Mostrar en la página</label>`);
  uneFoto('pf',p,'foto');une('pn',p,'nombre');une('po',p,'nota');une('pl',p,'link',1);
  $('pt').onchange=e=>{p.tienda=e.target.value;guardarBorrador()};$('pv').onchange=e=>{p.oculto=!e.target.checked;guardarBorrador()};
 },
 colabs(){const L=datos.reels;
  if(abierto===null){lista('Reels con marcas','Si borras todos, la sección desaparece.',L,r=>`<span class="mini">${src(r.portada)?`<img src="${src(r.portada)}" alt="">`:''}</span><span>${esc(r.marca)||'Sin marca'}<small>${r.link?esc(r.texto):'Falta el link del reel'}</small></span>`,()=>({marca:'',texto:'',link:'',portada:''}),'Agregar reel');
   $('vista').insertAdjacentHTML('beforeend','<h2>Para que te escriban</h2>'+campo('ct','Mensaje',datos.colabs.texto,{largo:1})+campo('cc','Correo',datos.colabs.correo));une('ct',datos.colabs,'texto');une('cc',datos.colabs,'correo');return}
  const r=L[abierto];
  ficha(L,campo('rl','Link del reel',r.link,{link:1,nota:'En Instagram: Compartir, Copiar enlace. La cuenta debe ser pública.'})+campo('rm','Marca',r.marca)+campo('rt','Texto corto',r.texto,{nota:'Por ejemplo: Reseña de labiales'})+campoFoto('rp',r.portada,'Portada'));
  une('rl',r,'link',1);une('rm',r,'marca');une('rt',r,'texto');uneFoto('rp',r,'portada');
 },
 sobre(){
  $('vista').innerHTML='<h2>Sobre mí</h2><p class="nota">Esta sección aparece cuando escribes algo aquí.</p>'+campo('st','Cuéntales quién eres',datos.sobre.texto,{largo:1})+campoFoto('sf',datos.sobre.foto,'Foto')+'<h2>Portada</h2>'+campoFoto('hf',datos.perfil.portada,'Foto principal')+campo('hl','Frase',datos.perfil.lema)+campo('he','Etiquetas',datos.perfil.etiquetas,{nota:'Separadas por comas'});
  une('st',datos.sobre,'texto');uneFoto('sf',datos.sobre,'foto');uneFoto('hf',datos.perfil,'portada');une('hl',datos.perfil,'lema');une('he',datos.perfil,'etiquetas');
 },
 redes(){const L=datos.redes;
  $('vista').innerHTML='<h2>Mis redes</h2>'+L.map((r,i)=>campo('n'+i,'Red '+(i+1),r.nombre)+campo('l'+i,'Link',r.link,{link:1,nota:'Déjalo vacío para que no salga.'})).join('')+'<div class="acc"><button type="button" id="mas">Agregar red</button></div><h2>Compra conmigo</h2>'+campo('tt','Texto',datos.tienda.texto,{largo:1})+campo('tb','Botón',datos.tienda.boton)+campo('tl','Link de tu tienda',datos.tienda.link,{link:1})+'<h2>Este teléfono</h2><button type="button" class="t" id="salir" style="padding-left:0">Cerrar sesión</button>';
  L.forEach((r,i)=>{une('n'+i,r,'nombre');une('l'+i,r,'link',1)});une('tt',datos.tienda,'texto');une('tb',datos.tienda,'boton');une('tl',datos.tienda,'link',1);
  $('mas').onclick=()=>{L.push({nombre:'',link:''});dibujar();$('n'+(L.length-1)).focus()};
  $('salir').onclick=()=>{try{localStorage.removeItem('melClave')}catch{}clave='';$('panel').hidden=true;$('entrar').hidden=false;$('clave').value=''};
 }
};
const TABS={productos:'Productos',colabs:'Colabs',sobre:'Sobre mí',redes:'Redes'};
function dibujar(){
 $('tabs').innerHTML=Object.keys(TABS).map(k=>`<button type="button" data-t="${k}" aria-selected="${k===tab}" role="tab">${TABS[k]}</button>`).join('');
 VISTAS[tab]();
}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;abierto=null;dibujar();scrollTo(0,0)}};

// ---- publicar: un solo guardado con fotos y textos ----
async function publicar(){
 ocupado=true;estado('Publicando…');
 try{
  const ref=await gh('/git/ref/heads/'+RAMA),cabeza=ref.object.sha,commit=await gh('/git/commits/'+cabeza);
  const actual=await gh('/contents/datos.json?ref='+cabeza);
  if(actual.sha!==base){ocupado=false;estado('La página cambió desde otro teléfono. Cierra y abre este panel para ver la última versión.');return}
  const copia=structuredClone(datos),arbol=[];let n=0;
  const sube=async(o,k)=>{const f=o[k];if(!f?.startsWith('data:'))return;
   const b=await gh('/git/blobs',{method:'POST',body:{content:f.split(',')[1],encoding:'base64'}});
   const ruta=`fotos/${Date.now().toString(36)}-${++n}.jpg`;arbol.push({path:ruta,mode:'100644',type:'blob',sha:b.sha});o[k]=ruta;estado(`Subiendo fotos (${n})…`)};
  for(const p of copia.productos)await sube(p,'foto');
  for(const r of copia.reels)await sube(r,'portada');
  await sube(copia.sobre,'foto');await sube(copia.perfil,'portada');
  const texto=JSON.stringify(copia,null,1)+'\n';
  const bj=await gh('/git/blobs',{method:'POST',body:{content:a64(texto),encoding:'base64'}});
  arbol.push({path:'datos.json',mode:'100644',type:'blob',sha:bj.sha});
  const t=await gh('/git/trees',{method:'POST',body:{base_tree:commit.tree.sha,tree:arbol}});
  const c=await gh('/git/commits',{method:'POST',body:{message:'Actualizar la página desde el panel',tree:t.sha,parents:[cabeza]}});
  await gh('/git/refs/heads/'+RAMA,{method:'PATCH',body:{sha:c.sha,force:false}});
  datos=copia;base=bj.sha;cambios=false;ocupado=false;try{localStorage.removeItem('melBorrador')}catch{}
  dibujar();estado('Publicado. Tarda como un minuto en verse…');esperar(texto);
 }catch(e){ocupado=false;
  estado(e.status===401?'Tu clave venció o ya no sirve. Pide una nueva.':e.status===403||e.status===404?'Tu clave no tiene permiso para publicar. Pide una nueva.':e.status===409||e.status===422?'No se pudo guardar. Toca Publicar otra vez.':'No se pudo publicar. Revisa tu internet y toca Publicar otra vez.')}
}
async function esperar(texto){
 for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,6000));if(cambios||ocupado)return;
  try{const r=await fetch('../datos.json?v='+Date.now(),{cache:'no-store'});if(r.ok&&await r.text()===texto){estado('Listo, ya se ve en tu página.');return}}catch{}}
}
$('publicar').onclick=publicar;
$('previa').onclick=()=>{if(!cambios)try{localStorage.setItem('melBorrador',JSON.stringify({base,datos}))}catch{}};

// ---- entrada ----
async function entrar(){
 const permiso=await gh('');
 if(!permiso.permissions?.push){const e=Error();e.status=403;throw e}
 const f=await gh('/contents/datos.json?ref='+RAMA);base=f.sha;datos=JSON.parse(de64(f.content));datos.reels||=[];
 let rec=false;try{const b=JSON.parse(lee('melBorrador')||'null');if(b&&b.base===base&&JSON.stringify(b.datos)!==JSON.stringify(datos)){datos=b.datos;rec=true}else localStorage.removeItem('melBorrador')}catch{}
 cambios=rec;$('entrar').hidden=true;$('panel').hidden=false;dibujar();estado(rec?'Recuperé los cambios que no habías publicado.':'Todo está publicado.');
}
$('entrar').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('error').textContent='';clave=$('clave').value.trim();
 try{await entrar();try{localStorage.setItem('melClave',clave)}catch{}}
 catch(x){$('error').textContent=x.status===401?'Esa clave no es correcta. Cópiala completa y pégala otra vez.':x.status===403||x.status===404?'Esa clave no tiene permiso para esta página.':'No hay conexión. Prueba otra vez.'}
 b.disabled=false};
addEventListener('beforeunload',e=>{if(ocupado)e.preventDefault()});
clave=lee('melClave')||'';
if(clave)entrar().catch(x=>{$('entrar').hidden=false;$('error').textContent=x.status===401?'Tu clave venció. Pide una nueva y pégala aquí.':'No se pudo entrar. Revisa tu internet y prueba otra vez.'});
else $('entrar').hidden=false;
}
