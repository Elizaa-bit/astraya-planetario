// Descarga opcional del catálogo auténtico, sin generar datos inventados.
import {writeFile} from 'node:fs/promises';
const urls=['https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/stars.6.json','https://cdn.jsdelivr.net/gh/ofrohn/d3-celestial@master/data/stars.6.json'];
let data;
for(const u of urls){try{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)continue;data=await r.json();break;}catch(e){console.warn('Fuente no disponible:',e.message);}}
if(!data)throw new Error('No se descargó el catálogo. ASTRAYA conserva el respaldo de 30 estrellas.');
const features=(data.features??[]).filter(f=>Number.isFinite(f.properties?.mag)&&f.geometry?.coordinates?.length===2&&f.geometry.coordinates.every(Number.isFinite)&&Math.abs(f.geometry.coordinates[1])<=90).sort((a,b)=>a.properties.mag-b.properties.mag).slice(0,2400).map(f=>({id:f.id,properties:{mag:f.properties.mag,bv:f.properties.bv},geometry:{coordinates:f.geometry.coordinates}}));
if(features.length<300)throw new Error('Catálogo insuficiente: '+features.length);
await writeFile(new URL('../planetario/assets/estrellas.json',import.meta.url),JSON.stringify({features}));
console.log('Guardadas',features.length,'estrellas de d3-celestial. Conserva los créditos y consulta la licencia de los datos antes de redistribuir.');
