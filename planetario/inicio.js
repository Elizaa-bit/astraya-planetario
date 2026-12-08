// Entrada estática real: el usuario elige cuándo iniciar la experiencia WebGL.
const entry=document.querySelector('#astr-entry'), button=document.querySelector('#astr-start'), status=document.querySelector('#astr-status');
let started=false;
function fuentes(){const link=document.createElement('link');link.rel='stylesheet';link.href='https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';document.head.append(link);}
async function iniciar(){if(started)return;started=true;button.disabled=true;status.textContent='Preparando el sistema solar 3D…';entry.setAttribute('aria-busy','true');const t=performance.now();try{
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const {iniciarExploracion}=await import('./app.js');
 await iniciarExploracion();
 entry.remove();performance.mark('astraya-3d-interactivo');console.info('[ASTRAYA] Desde iniciar hasta primer cuadro 3D:',Math.round(performance.now()-t),'ms');
 const later=()=>fuentes();if('requestIdleCallback' in window)requestIdleCallback(later,{timeout:3000});else setTimeout(later,1000);
 }catch(e){console.error(e);entry.removeAttribute('aria-busy');status.textContent='No se pudo iniciar el motor 3D. Comprueba WebGL y recarga la página.';button.disabled=false;button.textContent='Volver a intentar';button.onclick=()=>location.reload();}}
button.onclick=iniciar;
if(new URLSearchParams(location.search).has('directo'))iniciar();
