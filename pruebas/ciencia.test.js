import test from 'node:test';
import assert from 'node:assert/strict';
import {fraccionIluminada,faseVenus,llenasMes,conjunciones,LUNAS,DATOS} from '../planetario/ciencia.js';
import {fechaPeru,inicioDiaPeru,mesPeru,horaConsulta} from '../planetario/tiempo.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
class Vec{constructor(x,y,z=0){Object.assign(this,{x,y,z});}clone(){return new Vec(this.x,this.y,this.z);}negate(){this.x*=-1;this.y*=-1;this.z*=-1;return this;}sub(b){this.x-=b.x;this.y-=b.y;this.z-=b.z;return this;}dot(b){return this.x*b.x+this.y*b.y+this.z*b.z;}length(){return Math.hypot(this.x,this.y,this.z);}angleTo(b){return Math.acos(Math.max(-1,Math.min(1,this.dot(b)/(this.length()*b.length()))));}}
test('Venus: casos manuales 0, 60, 90, 120, 180 grados',()=>{for(const [a,k] of [[0,1],[60,.75],[90,.5],[120,.25],[180,0]])near(fraccionIluminada(Math.cos(a*Math.PI/180)),k);});
test('Venus: geometría de vectores, ángulo 60°',()=>{const r=faseVenus(new Vec(1,0),new Vec(.5,Math.sqrt(3)/2));near(r.angulo,60);near(r.fraccion,.75);});
test('Venus: geometría degenerada detectada',()=>assert.ok(Number.isNaN(faseVenus(new Vec(0,0),new Vec(1,0)).fraccion)));
const selected=Date.parse('2026-12-14T07:00:00-05:00'),now=Date.parse('2026-12-08T16:00:00-05:00');
test('Fecha en Perú y cambio de día UTC',()=>{assert.equal(fechaPeru(Date.parse('2026-12-09T02:30Z')),'2026-12-08T21:30');assert.equal(inicioDiaPeru(now),Date.UTC(2026,11,8,5));});
test('Copiloto: esta noche 9 usa hoy, no fecha simulada',()=>assert.equal(fechaPeru(horaConsulta('¿Qué puedo ver esta noche a las 9?',selected,now)),'2026-12-08T21:00'));
test('Copiloto: voz, minutos, mañana y madrugada',()=>{assert.equal(fechaPeru(horaConsulta('esta noche a las nueve y media',selected,now)),'2026-12-08T21:30');assert.equal(fechaPeru(horaConsulta('mañana a las 3 de la mañana',selected,now)),'2026-12-09T03:00');assert.equal(fechaPeru(horaConsulta('el cielo a las 22:15',selected,now)),'2026-12-14T22:15');assert.equal(horaConsulta('a las 25',selected,now),null);});
test('Calendario: lunas llenas dentro del mes civil peruano',()=>{for(let y=2026;y<=2028;y++)for(let m=0;m<12;m++){const [a,b]=mesPeru(y,m),xs=llenasMes(y,m);assert.ok(xs.length<=2);for(const x of xs)assert.ok(x>=a&&x<b);}});
test('Conjunciones: mínimo angular sintético detectado y ordenado',()=>{const a=Date.UTC(2026,11,1,5),b=a+5*86400000;const rows=conjunciones(a,b,(n,t)=>{const ang=n==='Mercurio'?0:n==='Venus'?(t-a-2*86400000)/86400000*.04+.001:2+['Marte','Júpiter','Saturno'].indexOf(n)*.4;return new Vec(Math.cos(ang),Math.sin(ang));});assert.ok(rows.some(x=>x.a==='Mercurio'&&x.b==='Venus'&&x.t===a+2*86400000));});
test('4 lunas galileanas y al menos 10 datos con fuentes',()=>{assert.equal(LUNAS.length,4);assert.ok(DATOS.length>=10);assert.ok(DATOS.every(d=>d.f.startsWith('https://')));});
