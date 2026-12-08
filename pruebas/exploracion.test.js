import test from 'node:test';import assert from 'node:assert/strict';import {caidaLibre,posicionCarta,GRAVEDAD} from '../planetario/exploracion.js';
test('Caída libre: caso manual Tierra',()=>{const x=caidaLibre(19.6,9.8,60);assert.equal(x.t,2);assert.equal(x.v,19.6);assert.equal(x.peso,588);});
test('Caída libre: la masa no altera el tiempo y Luna tarda más',()=>{assert.equal(caidaLibre(20,9.8,1).t,caidaLibre(20,9.8,100).t);assert.ok(caidaLibre(20,GRAVEDAD.Luna,60).t>caidaLibre(20,GRAVEDAD.Tierra,60).t);});
test('Caída libre: parámetros inválidos',()=>assert.throws(()=>caidaLibre(20,0,1),RangeError));
test('Carta: cenit, norte, este, sur, oeste',()=>{for(const [h,a,x,y] of [[90,0,0,0],[0,0,0,-100],[0,90,100,0],[0,180,0,100],[0,270,-100,0]]){const p=posicionCarta(h,a);assert.ok(Math.abs(p.x-x)<1e-8&&Math.abs(p.y-y)<1e-8);}});
