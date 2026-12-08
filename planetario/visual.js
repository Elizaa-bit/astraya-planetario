import {THREE,V} from '../motor/motor.js';
export const FILES={Sol:'sun',Mercurio:'mercury',Venus:'venus_atmosphere',Tierra:'earth_daymap',Marte:'mars','Júpiter':'jupiter',Saturno:'saturn',Urano:'uranus',Neptuno:'neptune',Luna:'moon'};
const loader=new THREE.TextureLoader();
const urls={
  earth_clouds:new URL('./assets/2k_earth_clouds.webp',import.meta.url).href,
  earth_daymap:new URL('./assets/2k_earth_daymap.webp',import.meta.url).href,
  earth_nightmap:new URL('./assets/2k_earth_nightmap.webp',import.meta.url).href,
  jupiter:new URL('./assets/2k_jupiter.webp',import.meta.url).href,
  mars:new URL('./assets/2k_mars.webp',import.meta.url).href,
  mercury:new URL('./assets/2k_mercury.webp',import.meta.url).href,
  moon:new URL('./assets/2k_moon.webp',import.meta.url).href,
  neptune:new URL('./assets/2k_neptune.webp',import.meta.url).href,
  saturn:new URL('./assets/2k_saturn.webp',import.meta.url).href,
  saturn_ring_alpha:new URL('./assets/2k_saturn_ring_alpha.webp',import.meta.url).href,
  stars_milky_way:new URL('./assets/2k_stars_milky_way.webp',import.meta.url).href,
  sun:new URL('./assets/2k_sun.webp',import.meta.url).href,
  uranus:new URL('./assets/2k_uranus.webp',import.meta.url).href,
  venus_atmosphere:new URL('./assets/2k_venus_atmosphere.webp',import.meta.url).href,
  venus_surface:new URL('./assets/2k_venus_surface.webp',import.meta.url).href
};
const cache=new Map(), cargas=[];
export async function texturasIniciales(){const resultados=await Promise.allSettled([...cargas]);return {total:resultados.length,errores:resultados.filter(x=>x.status==='rejected').length};}
export function tex(n, color=true){const key=n+':'+color;if(cache.has(key))return cache.get(key);if(!urls[n])throw new Error('Textura desconocida: '+n);let ok,fail;const listo=new Promise((res,rej)=>{ok=res;fail=rej;});listo.catch(()=>{});cargas.push(listo);const t=loader.load(urls[n],ok,undefined,fail);cache.set(key,t);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function materiales(app,solar,solS,enSolar,cuerpos){
 const objetos={...enSolar,Sol:solS}; const mapas={};
 for(const [n,o] of Object.entries(objetos)){o.geometry.dispose();const r=n==='Sol'?22:o.userData.radius??(n==='Luna'?1.1:({Mercurio:.9,Venus:1.6,Tierra:1.7,Marte:1.2,'Júpiter':4.2,Saturno:3.6,Urano:2.6,Neptuno:2.5}[n])*2.4);o.geometry=new THREE.SphereGeometry(r,64,40);const t=mapas[n]=tex(FILES[n]);o.material.map=t;o.material.color.set(0xffffff);o.material.needsUpdate=true;}
 for(const [n,o] of Object.entries(cuerpos)){o.material.map=mapas[n]??tex(FILES[n]);o.material.color.set(0xffffff);o.material.needsUpdate=true;}
 solS.material.toneMapped=false;
 const tierra=enSolar.Tierra,r=tierra.geometry.parameters.radius;
 const night=tex('earth_nightmap'); const day=mapas.Tierra;
 // The night map only emits on the unlit hemisphere, in world coordinates.
 tierra.material.onBeforeCompile=s=>{s.uniforms.nightMap={value:night};s.uniforms.sunWorld={value:V(0,0,-3000)};s.vertexShader='varying vec3 vWorldP; varying vec3 vWorldN; varying vec2 vPlanetUV;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWorldP=(modelMatrix*vec4(position,1.)).xyz;vWorldN=normalize(mat3(modelMatrix)*normal);vPlanetUV=uv;');s.fragmentShader='uniform sampler2D nightMap; uniform vec3 sunWorld; varying vec3 vWorldP; varying vec3 vWorldN; varying vec2 vPlanetUV;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat darkSide=1.-smoothstep(-0.23,0.12,dot(normalize(vWorldN),normalize(sunWorld-vWorldP)));totalEmissiveRadiance+=texture2D(nightMap,vPlanetUV).rgb*darkSide*1.15;');};
 const clouds=new THREE.Mesh(new THREE.SphereGeometry(r*1.013,64,40),new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:tex('earth_clouds',false),transparent:true,depthWrite:false,opacity:.78,roughness:1}));clouds.userData.noPick=true;tierra.add(clouds);
 function halo(obj,color,scale,op){const mat=new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(color)},opacity:{value:op}},vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 tint;uniform float opacity; varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.0);gl_FragColor=vec4(tint,f*opacity);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide});const h=new THREE.Mesh(new THREE.SphereGeometry(obj.geometry.parameters.radius*scale,64,40),mat);h.userData.noPick=true;obj.add(h);}
 halo(tierra,0x368dff,1.045,.85);halo(enSolar.Venus,0xe8ba73,1.025,.35);halo(solS,0xff8d38,1.12,.9);halo(enSolar.Neptuno,0x486dff,1.025,.4);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=256;const ctx=glowCanvas.getContext('2d'),g=ctx.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(255,198,85,.9)');g.addColorStop(.35,'rgba(255,110,25,.35)');g.addColorStop(1,'rgba(255,80,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(115,115,1);glow.userData.noPick=true;solS.add(glow);
 const sat=enSolar.Saturno;while(sat.children.length)sat.remove(sat.children[0]);const rad=sat.geometry.parameters.radius;const ring=new THREE.RingGeometry(rad*1.24,rad*2.35,160,12);const p=ring.attributes.position,u=ring.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-rad*1.24)/(rad*1.11),.5);const anillo=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({map:tex('saturn_ring_alpha'),side:THREE.DoubleSide,transparent:true,depthWrite:false}));anillo.rotation.x=Math.PI/2;anillo.userData.noPick=true;sat.add(anillo);sat.rotation.z=.467;
 const bg=new THREE.Mesh(new THREE.SphereGeometry(8500,48,32),new THREE.ShaderMaterial({uniforms:{starMap:{value:tex('stars_milky_way')}},side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec2 t; varying vec3 d;void main(){t=uv;d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D starMap;varying vec2 t;varying vec3 d;void main(){vec3 p=normalize(d);float band=exp(-pow((p.y+.27*p.x)*3.9,2.));float n=.5+.25*sin(13.*p.x+9.*p.z)+.15*sin(26.*p.z-17.*p.y)+.1*sin(44.*p.x+27.*p.y);vec3 c=vec3(.008,.012,.029)+band*n*vec3(.029,.038,.092)+pow(max(texture2D(starMap,t).rgb,vec3(0.)),vec3(.64))*1.15;gl_FragColor=vec4(c,1.);}`}));bg.userData.noPick=true;solar.add(bg);bg.renderOrder=-10;
 for(const l of solar.children)if(l.isPointLight){l.intensity=3.0;l.decay=0;}
 app.hemi.intensity=.27;app.scene.environmentIntensity=.07;app.renderer.toneMappingExposure=1.15;
 const rot={Mercurio:.012,Venus:-.006,Tierra:.09,Marte:.08,'Júpiter':.16,Saturno:0,Urano:.06,Neptuno:.07,Sol:.035,Luna:.02};app.cadaFrame.push(dt=>{if(solar.visible){for(const [n,o] of Object.entries(objetos)){o.rotation.y+=dt*(rot[n]??0);}clouds.rotation.y+=dt*.018;}});
 return {venusSurface(on){enSolar.Venus.material.map=on?(mapas.venusSurface??=tex('venus_surface')):mapas.Venus;enSolar.Venus.material.needsUpdate=true;}};
}
