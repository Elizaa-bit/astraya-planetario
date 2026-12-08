import {THREE} from '../motor/motor.js';
import {tex} from './visual.js';
import {crearCosta} from './costa3d.js';
// Entorno artístico de la costa, sin atribuirle coordenadas topográficas reales.
export function crearCieloVisual(app, grupo){
 const u={day:{value:0},twilight:{value:0},decor:{value:1},pollution:{value:.15},sunDir:{value:new THREE.Vector3(0,-1,0)},stars:{value:tex('stars_milky_way')}};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(1600,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:`varying vec3 d;varying vec2 t;void main(){d=position;t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;varying vec2 t;uniform float day,twilight,decor,pollution;uniform vec3 sunDir;uniform sampler2D stars;
 void main(){vec3 p=normalize(d);float h=max(0.,p.y);float horizon=exp(-h*6.);float toward=pow(max(0.,dot(p,normalize(vec3(sunDir.x,.12,sunDir.z)))),5.);
 vec3 night=mix(vec3(.045,.073,.14),vec3(.006,.012,.035),smoothstep(0.,.7,h));
 vec3 daylight=mix(vec3(.68,.78,.88),vec3(.10,.36,.66),smoothstep(0.,.83,h));
 vec3 c=mix(night,daylight,day);c+=twilight*horizon*(.23+.77*toward)*vec3(.68,.22,.12);c+=twilight*exp(-h*2.)*.12*vec3(.4,.28,.65);
 vec3 st=texture2D(stars,t).rgb;float lum=dot(st,vec3(.2126,.7152,.0722));c+=pow(max(st,vec3(0.)),vec3(.73))*decor*(1.-day)*(1.-pollution*.9)*smoothstep(-.03,.12,p.y)*.86;
 c+=pollution*(1.-day)*horizon*vec3(.16,.105,.062);c+=pow(max(0.,dot(p,sunDir)),180.)*day*vec3(.32,.23,.11);gl_FragColor=vec4(c,1.);}`}));dome.renderOrder=-30;dome.userData.noPick=true;grupo.add(dome);
 let costa=null;
 function ensureCosta(){if(!costa){costa=crearCosta(grupo,u,app);costa.update();}}
 return {dome,ensureCosta,update(sunAlt,dir){u.sunDir.value.copy(dir);u.day.value=THREE.MathUtils.smoothstep(sunAlt,-13,4);u.twilight.value=Math.exp(-Math.pow((sunAlt+3)/8,2));costa?.update();},pollution(v){u.pollution.value=v;},decor(v){u.decor.value=v;},uniforms:u};
}
// Discos 3D con fase lunar aproximada por dirección solar (no un recorte de imagen).
export function materialLunar(m){const map=m.material.map??tex('moon');const u={mapa:{value:map},sun:{value:new THREE.Vector3(1,0,0)}};m.material=new THREE.ShaderMaterial({uniforms:u,vertexShader:`varying vec3 n;varying vec2 t;void main(){n=normalize(mat3(modelMatrix)*normal);t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n;varying vec2 t;uniform sampler2D mapa;uniform vec3 sun;void main(){float l=max(0.,dot(normalize(n),normalize(sun)));vec3 c=texture2D(mapa,t).rgb*(.035+.965*pow(l,.55));gl_FragColor=vec4(c,1.);}`});return dir=>u.sun.value.copy(dir);}
