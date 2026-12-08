import {readdir,stat} from 'node:fs/promises';
async function total(dir){let size=0;for(const f of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+f.name;size+=f.isDirectory()?await total(p):(await stat(p)).size;}return size;}
const bytes=await total('dist');console.log(`Peso real de dist: ${bytes} bytes (${(bytes/1e6).toFixed(2)} MB decimales).`);console.log(bytes<5e6?'Cumple objetivo de peso < 5 MB.':'Supera el objetivo: optimizar antes de entregar.');
