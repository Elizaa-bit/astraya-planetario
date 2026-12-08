import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { existsSync, copyFileSync, mkdirSync } from 'node:fs';
const catalogo=resolve('planetario/assets/estrellas.json');
export default defineConfig({
 base:'./',
 define:{__ASTRAYA_LOCAL_CATALOG__:JSON.stringify(existsSync(catalogo))},
 plugins:[{
   name:'astraya-importmap-live-server',
   // Live Server usa el importmap; Vite resuelve las dependencias de npm.
   transformIndexHtml:{order:'pre',handler:html=>html.replace(/<script\s+type="importmap">[\s\S]*?<\/script>/g,'')},
   closeBundle(){if(existsSync(catalogo)){const dest=resolve('dist/planetario/assets');mkdirSync(dest,{recursive:true});copyFileSync(catalogo,resolve(dest,'estrellas.json'));}}
 }],
 build:{target:'esnext',minify:'esbuild',assetsInlineLimit:0,rollupOptions:{input:{inicio:resolve('index.html'),planetario:resolve('planetario/index.html')}}}
});
