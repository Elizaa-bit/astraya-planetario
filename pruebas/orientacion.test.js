import {test} from 'node:test';import assert from 'node:assert/strict';
import {baseDispositivo,corregirRumbo,calibracionNorte,rumbo,proyectarAstro} from '../planetario/orientacion.js';
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('Sensor: teléfono vertical mirando norte, este, sur, oeste',()=>{for(const [a,z] of [[0,0],[270,90],[180,180],[90,270]]){const b=baseDispositivo(a,90,0);eq(rumbo(b.forward).az,z);eq(rumbo(b.forward).h,0);}});
test('Sensor: inclinación al cenit y nadir',()=>{eq(rumbo(baseDispositivo(0,180,0).forward).h,90);eq(rumbo(baseDispositivo(0,0,0).forward).h,-90);});
test('Calibración: corrige norte relativo y rechaza posición vertical al cielo',()=>{const b=baseDispositivo(90,90,0),c=corregirRumbo(b,calibracionNorte(b));eq(rumbo(c.forward).az,0);assert.equal(calibracionNorte(baseDispositivo(0,180,0)),null);});
test('AR: centro, derecha, arriba y objeto detrás de la cámara',()=>{const b=baseDispositivo(0,90,0);let p=proyectarAstro(0,0,b,400,800,45);eq(p.x,200);eq(p.y,400);assert.ok(proyectarAstro(0,15,b,400,800,45).x>200);assert.ok(proyectarAstro(15,0,b,400,800,45).y<400);assert.equal(proyectarAstro(0,180,b,400,800),null);assert.equal(proyectarAstro(-1,0,b,400,800),null);});
test('AR: rotación de pantalla conserva dirección de cámara y gira ejes',()=>{const b=baseDispositivo(0,90,0,90);eq(rumbo(b.forward).az,0);assert.ok(proyectarAstro(0,15,b,400,800,45).y<400);});
test('Sensor: no acepta datos inexistentes',()=>assert.equal(baseDispositivo(null,90,0),null));
