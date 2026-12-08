// =====================================================================
// RETO 16 · PLANETARIO · cielo real calculado (Kepler + tiempo sideral) desde Mollendo,
// vuelo por el sistema solar, telescopio, constelaciones que tú dibujas y voz
// =====================================================================
import { fechaPeru, inicioDiaPeru, horaConsulta } from './tiempo.js';
import { crearMotor, THREE, V, norm } from '../motor/motor.js';
import { materiales, tex, texturasIniciales } from './visual.js';
import { PLANETAS, LUNAS, faseVenus, llenasMes, conjunciones, METEOROS, DATOS } from './ciencia.js';
import { crearTaller } from './taller.js';
import { interfaz } from './interfaz.js';
import { crearPanorama } from './panorama.js';
import { crearCieloVisual, materialLunar } from './cielo-visual.js';
let semilla = 31; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const RAD = Math.PI / 180, LAT = -17.03, LON = -72.02, OBL = 23.4393 * RAD;
const app = await crearMotor({
  id: 'planetario', titulo: 'ASTRAYA', sub: 'OBSERVATORIO DIGITAL · MOLLENDO', acento: '#879bff', cielo: false, entornoDiferido: true, fondo: 0x050811, exposicion: 1.0,
  kicker: 'OBSERVATORIO DIGITAL / 016', tituloIntro: 'ASTRAYA', subIntro: 'El universo a tu alcance', coord: 'MOLLENDO · 17,03° S · 72,02° O',
  camara: { pos: [0, 1.6, 0.01], target: [0, 1.62, -1] }, maxPolar: Math.PI, fov: 65, lejos: 20000, sombra: 10,
  volar: true, nombreCaminar: 'Sistema solar', inicioCaminar: [0, 120, 520], velCaminar: 60, ayudaCaminar: 'WASD volar · Espacio subir · C bajar · Shift rápido · mira con el ratón',
  tituloLab: 'Observatorio', ejemploIA: '¿dónde está Júpiter?',
  sugerencias: ['¿qué puedo ver esta noche a las 9?', 'fases de Venus', 'lunas galileanas', 'calendario astronómico', 'viaja a Saturno', 'taller espacial'],
  saludoIA: 'Este es el cielo sobre Mollendo, con posiciones calculadas para la fecha y hora que elijas. Arrastra para mirar alrededor; pregúntame dónde está un planeta o una estrella, o vuela por el sistema solar.',
  audio: { viento: 260, volViento: 0.12 },
  conocimiento: [...DATOS,
    { id: 'kepler', t: 'Las posiciones de los planetas se calculan con sus elementos orbitales y la ecuación de Kepler, M = E − e·sen E, que resuelvo con el método de Newton-Raphson.', f: 'mecánica celeste', k: 'como calculas kepler posicion ecuacion' },
    { id: 'sideral', t: 'El tiempo sideral mide la rotación de la Tierra respecto de las estrellas: un día sideral dura 23 h 56 min, por eso las estrellas salen unos 4 minutos antes cada noche.', f: 'astronomía de posición', k: 'tiempo sideral rotacion estrellas salen antes' },
    { id: 'cruz', t: 'La Cruz del Sur es la constelación más pequeña y una guía para encontrar el polo sur celeste. Desde el sur del Perú se ve bien de enero a septiembre, sobre todo de madrugada en los primeros meses.', f: 'astronomía', k: 'cruz del sur crux polo sur' },
    { id: 'estrella', t: 'Una estrella es una esfera de gas caliente que produce energía por fusión nuclear en su núcleo. Su color indica su temperatura: las azuladas son más calientes que las rojizas.', f: 'astrofísica', k: 'que es una estrella color temperatura fusion' },
    { id: 'planeta', t: 'Los planetas no titilan como las estrellas porque se ven como pequeños discos, y se mueven respecto del fondo estrellado a lo largo de la eclíptica.', f: 'astronomía', k: 'diferencia planeta estrella titilan eclitica' },
    { id: 'via', t: 'La Vía Láctea es nuestra galaxia vista desde dentro: una banda de cientos de miles de millones de estrellas. En las culturas andinas sus manchas oscuras se leían como animales, como la llama (Yacana).', f: 'astronomía cultural', k: 'via lactea galaxia yacana llama andina' },
    { id: 'luz', t: 'La luz del Sol tarda unos 8 min 20 s en llegar a la Tierra; la de Júpiter reflejada, entre 33 y 53 minutos según su distancia.', f: 'astronomía', k: 'luz tarda llegar velocidad' },
    { id: 'modelo', t: 'Los planetas usan elementos orbitales aproximados (precisión de minutos de arco); el catálogo ampliado se carga de d3-celestial si hay conexión y el respaldo contiene 30 estrellas identificadas; el fondo decorativo no es una medición.', f: 'nota del equipo', k: 'preciso exacto modelo catalogo' },
  ],
});
const { scene, camera, controls } = app; camera.near=.001;camera.updateProjectionMatrix();
controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = -0.35; controls.minDistance = 0.01; controls.maxDistance = 0.05;
app.sol.intensity = 0; app.hemi.intensity = 0.15;
// ---------- tiempo
const hoyLocal=new Date(Date.now()-5*3600000); const baseLocal=Date.UTC(hoyLocal.getUTCFullYear(),hoyLocal.getUTCMonth(),hoyLocal.getUTCDate(),5);
const T = { ms: baseLocal+21.5*3600000, vel: 0 };             // 2 dic 2026 21:30 en Mollendo (UTC−5)
const JD = () => T.ms / 86400000 + 2440587.5;
// ---------- efemérides (elementos J2000, ritmo de L por siglo)
const EL = { Mercurio: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, 0xb9b2a8, 0.9], Venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, 0xf2dfb5, 1.6],
  Tierra: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 35999.37244981, 0x4f7fc4, 1.7], Marte: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, 0xc1603c, 1.2],
  Júpiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, 0xd9b991, 4.2], Saturno: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, 0xe3cf98, 3.6],
  Urano: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, 428.48202785, 0x9fd3de, 2.6], Neptuno: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 218.45945325, 0x4f6fd1, 2.5] };
function helio(nombre, jd) { const [a, e, I, L0, w0, O, Lr] = EL[nombre], Tc = (jd - 2451545) / 36525, L = L0 + Lr * Tc, M = ((L - w0) % 360 + 540) % 360 - 180, w = (w0 - O) * RAD, Oo = O * RAD, Ii = I * RAD;
  let E = M * RAD; for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M * RAD) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  return V((Math.cos(w) * Math.cos(Oo) - Math.sin(w) * Math.sin(Oo) * Math.cos(Ii)) * xp + (-Math.sin(w) * Math.cos(Oo) - Math.cos(w) * Math.sin(Oo) * Math.cos(Ii)) * yp,
    (Math.cos(w) * Math.sin(Oo) + Math.sin(w) * Math.cos(Oo) * Math.cos(Ii)) * xp + (-Math.sin(w) * Math.sin(Oo) + Math.cos(w) * Math.cos(Oo) * Math.cos(Ii)) * yp,
    Math.sin(w) * Math.sin(Ii) * xp + Math.cos(w) * Math.sin(Ii) * yp); }
const eclAEq = (v) => [v.x, v.y * Math.cos(OBL) - v.z * Math.sin(OBL), v.y * Math.sin(OBL) + v.z * Math.cos(OBL)];
const raDec = ([x, y, z]) => [Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))];
function altAz(ra, dec, jd) { const gmst = (280.46061837 + 360.98564736629 * (jd - 2451545)) % 360, H = (gmst + LON) * RAD - ra, f = LAT * RAD;
  const alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)); const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) + Math.PI; return [alt, az]; }
const aMundo = (alt, az, r = 1000) => V(r * Math.cos(alt) * Math.sin(az), r * Math.sin(alt), -r * Math.cos(alt) * Math.cos(az));
function luna(jd) { const d = jd - 2451545, L = (218.316 + 13.176396 * d) * RAD, Mm = (134.963 + 13.064993 * d) * RAD, F = (93.272 + 13.22935 * d) * RAD, lam = L + 6.289 * RAD * Math.sin(Mm), bet = 5.128 * RAD * Math.sin(F);
  return eclAEq(V(Math.cos(bet) * Math.cos(lam), Math.cos(bet) * Math.sin(lam), Math.sin(bet))); }
// ---------- estrellas brillantes (catálogo pequeño) + fondo + Vía Láctea
const BRILL = [['Sirio', 6.752, -16.72, -1.46, 0xcfe0ff], ['Canopus', 6.399, -52.7, -0.74, 0xfff6e8], ['Alfa Centauri', 14.66, -60.83, -0.27, 0xfff1d6], ['Arturo', 14.261, 19.18, -0.05, 0xffd29a], ['Vega', 18.616, 38.78, 0.03, 0xdfe8ff], ['Capella', 5.278, 46.0, 0.08, 0xfff0c8],
  ['Rigel', 5.242, -8.2, 0.13, 0xd0ddff], ['Proción', 7.655, 5.22, 0.34, 0xfff8ec], ['Achernar', 1.629, -57.24, 0.46, 0xcfdcff], ['Betelgeuse', 5.919, 7.41, 0.5, 0xffb27a], ['Hadar', 14.064, -60.37, 0.61, 0xd6e2ff], ['Altair', 19.846, 8.87, 0.77, 0xf4f4ff],
  ['Acrux', 12.443, -63.1, 0.77, 0xd6e2ff], ['Aldebarán', 4.599, 16.51, 0.86, 0xffb680], ['Antares', 16.49, -26.43, 0.96, 0xff9a6a], ['Espiga', 13.42, -11.16, 0.97, 0xd3deff], ['Pólux', 7.755, 28.03, 1.14, 0xffd9a6], ['Fomalhaut', 22.961, -29.62, 1.16, 0xf2f6ff],
  ['Deneb', 20.69, 45.28, 1.25, 0xf6f8ff], ['Mimosa', 12.795, -59.69, 1.25, 0xd3deff], ['Régulo', 10.139, 11.97, 1.35, 0xdfe8ff], ['Gacrux', 12.519, -57.11, 1.59, 0xffc79a], ['Shaula', 17.56, -37.1, 1.62, 0xdfe6ff], ['Bellatrix', 5.419, 6.35, 1.64, 0xdbe4ff],
  ['Alnilam', 5.604, -1.2, 1.69, 0xd6e0ff], ['Alnitak', 5.679, -1.94, 1.74, 0xd6e0ff], ['Mintaka', 5.533, -0.3, 2.23, 0xd6e0ff], ['Saiph', 5.796, -9.67, 2.06, 0xd6e0ff], ['Delta Crucis', 12.252, -58.75, 2.8, 0xdbe4ff], ['Polaris', 2.53, 89.26, 1.98, 0xfff3d6]];
const LINEAS = [['Betelgeuse', 'Bellatrix'], ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Saiph'], ['Mintaka', 'Rigel'], ['Betelgeuse', 'Alnitak'], ['Acrux', 'Gacrux'], ['Mimosa', 'Delta Crucis'], ['Alfa Centauri', 'Hadar']];
const estrellas = []; BRILL.forEach(([n, ra, dec, mag, c]) => estrellas.push({ n, ra: ra * 15 * RAD, dec: dec * RAD, mag, c }));
for (let i = 0; i < 2600; i++) { const ra = rnd() * 2 * Math.PI, dec = Math.asin(rnd() * 2 - 1); estrellas.push({ ra, dec, mag: 3 + rnd() * 3.5, c: new THREE.Color().setHSL(rnd() < 0.5 ? 0.6 : 0.09, 0.4 * rnd(), 0.85).getHex() }); }
// Vía Láctea: puntos cerca del plano galáctico (polo galáctico: RA 192,86°, Dec 27,13°; centro: RA 266,4°, Dec −28,94°)
{ const pg = raDecVec(192.86 * RAD, 27.13 * RAD), cg = raDecVec(266.4 * RAD, -28.94 * RAD), e2 = new THREE.Vector3().crossVectors(pg, cg).normalize();
  for (let i = 0; i < 4200; i++) { const l = rnd() * 2 * Math.PI, b = (rnd() + rnd() + rnd() - 1.5) * 0.18 * (1 + 0.8 * Math.exp(-((((l + Math.PI) % (2 * Math.PI)) - Math.PI) ** 2) / 0.6)); const v = cg.clone().multiplyScalar(Math.cos(l) * Math.cos(b)).addScaledVector(e2, Math.sin(l) * Math.cos(b)).addScaledVector(pg, Math.sin(b));
    estrellas.push({ ra: Math.atan2(v.y, v.x), dec: Math.asin(v.z), mag: 5.2 + rnd() * 1.5, c: 0xe8e2ff, via: true }); } }
function raDecVec(ra, dec) { return V(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)); }
let NE = estrellas.length, posE = new Float32Array(NE * 3), colE = new Float32Array(NE * 3), tamE = new Float32Array(NE);
estrellas.forEach((s, i) => { const c = new THREE.Color(s.c); colE.set([c.r, c.g, c.b], 3 * i); tamE[i] = s.via ? 1.6 : Math.max(1.2, 7 - s.mag * 1.15); });
const gE = new THREE.BufferGeometry(); gE.setAttribute('position', new THREE.BufferAttribute(posE, 3)); gE.setAttribute('color', new THREE.BufferAttribute(colE, 3)); gE.setAttribute('size', new THREE.BufferAttribute(tamE, 1));
const matE = new THREE.ShaderMaterial({ uniforms: { brillo: { value: 1 }, pollution:{value:.15} }, vertexColors: true, transparent: true, depthWrite: false, vertexShader: 'attribute float size; uniform float brillo; uniform float pollution; varying vec3 vC; varying float vA; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = clamp(size * 1.32,1.,10.); vA = brillo * smoothstep(-8., 35., position.y) * mix(1.-pollution*.94,1.,smoothstep(1.2,5.,size)); gl_Position = projectionMatrix*mv; }',
  fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(vC, vA*(.78*exp(-d*d*24.)+.22*(1.-smoothstep(.05,.5,d)))); }' });
const cielo = new THREE.Points(gE, matE); cielo.userData.noPick = true; scene.add(cielo);
const lineasCons = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x5d7fc4, transparent: true, opacity: 0.72 })); scene.add(lineasCons);
const misLineas = []; const lineasMias = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd23f })); scene.add(lineasMias);
// planetas, Sol y Luna en el cielo
const cuerpos = {};
const crearCuerpo = (n, color, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color })); scene.add(m); app.pieza(m, { nombre: n, tipo: n === 'Sol' || n === 'Luna' ? 'Astro' : 'Planeta', desc: '', movible: false, alias: [norm(n)] }); cuerpos[n] = m; return m; };
['Mercurio', 'Venus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'].forEach((n) => crearCuerpo(n, EL[n][7], 3 + EL[n][8] * 0.6));
crearCuerpo('Sol', 0xfff2c4, 9); crearCuerpo('Luna', 0xe9e6de, 8.5);
const marcaSel = new THREE.Mesh(new THREE.RingGeometry(10, 12, 48), new THREE.MeshBasicMaterial({ color: 0xff4f8b, side: THREE.DoubleSide, transparent: true })); scene.add(marcaSel); marcaSel.visible = false;
const horizonte=new THREE.Group();scene.add(horizonte);
const ambienteCielo=crearCieloVisual(app,horizonte), cieloGrad=ambienteCielo.dome;
let lunarUpdate=null, constelacionesOn=true;
const cardinal = new THREE.Group(); scene.add(cardinal);
[['N', 0], ['E', 90], ['S', 180], ['O', 270]].forEach(([t, az]) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ffd98a'; g.font = 'bold 44px Inter'; g.textAlign = 'center'; g.fillText(t, 32, 48); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false })); s.position.copy(aMundo(2 * RAD, az * RAD, 800)); s.scale.setScalar(40); s.userData.noPick = true; cardinal.add(s); });
// ---------- sistema solar (vista de vuelo)
const solar = new THREE.Group(); solar.position.set(0, 0, -3000); scene.add(solar); solar.visible = false;
const escala = (au) => 60 * Math.sqrt(au) * 3;
const solS = new THREE.Mesh(new THREE.SphereGeometry(22, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffd27a })); solar.add(solS); solar.add(new THREE.PointLight(0xfff2d8, 6, 0, 0));
const enSolar = {}, orbitas = new THREE.Group(); solar.add(orbitas);
Object.entries(EL).forEach(([n, e]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(e[8] * 2.4, 32, 20), new THREE.MeshStandardMaterial({ color: e[7], roughness: 0.8 })); solar.add(m); enSolar[n] = m;
  if (n === 'Saturno') { const r = new THREE.Mesh(new THREE.RingGeometry(e[8] * 3.2, e[8] * 5.5, 64), new THREE.MeshStandardMaterial({ color: 0xd9c59a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); r.rotation.x = 1.2; m.add(r); }
  const pts = []; for (let k = 0; k <= 200; k++) { const jd = 2451545 + k / 200 * 365.25 * Math.pow(e[0], 1.5); const p = helio(n, jd); const d = p.length(); pts.push(V(p.x, p.z, -p.y).multiplyScalar(escala(d) / d)); }
  orbitas.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3a4f78, transparent: true, opacity: 0.7 }))); });
// ---------- actualizar el cielo para la fecha
let tallerActivo=false;
const seleccion = { nombre: null };
function actualizar() {
  const jd = JD(), tierra = helio('Tierra', jd);
  estrellas.forEach((s, i) => { const [alt, az] = altAz(s.ra, s.dec, jd); const p = aMundo(alt, az, 950); posE.set([p.x, p.y, p.z], 3 * i); s.alt = alt; s.az = az; }); gE.attributes.position.needsUpdate = true; gE.computeBoundingSphere();
  const pl = []; for (const [a, b] of [...LINEAS, ...misLineas]) { const A = estrellas.find((s) => s.n === a), Bb = estrellas.find((s) => s.n === b); if (!A || !Bb) continue; pl.push(...aMundo(A.alt, A.az, 940).toArray(), ...aMundo(Bb.alt, Bb.az, 940).toArray()); }
  lineasCons.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pl.slice(0, LINEAS.length * 6), 3)); lineasMias.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pl.slice(LINEAS.length * 6), 3));
  for (const n of ['Mercurio', 'Venus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno']) { const g = helio(n, jd).sub(tierra); const [ra, dec] = raDec(eclAEq(g)); const [alt, az] = altAz(ra, dec, jd); cuerpos[n].position.copy(aMundo(alt, az, 900)); cuerpos[n].userData.altaz = [alt, az, g.length()]; }
  { const s = tierra.clone().negate(); const [ra, dec] = raDec(eclAEq(s)); const [alt, az] = altAz(ra, dec, jd); cuerpos.Sol.position.copy(aMundo(alt, az, 900)); cuerpos.Sol.userData.altaz = [alt, az, 1]; T.altSol = alt; }
  { const [ra, dec] = raDec(luna(jd)); const [alt, az] = altAz(ra, dec, jd); cuerpos.Luna.position.copy(aMundo(alt, az, 880)); cuerpos.Luna.userData.altaz = [alt, az]; }
  // color del cielo según la altura del Sol
  const dia = THREE.MathUtils.smoothstep(T.altSol / RAD, -14, 4); if(!solar.visible && !tallerActivo) scene.background.setRGB(0.003 + 0.32 * dia, 0.005 + 0.5 * dia, 0.015 + 0.78 * dia); matE.uniforms.brillo.value = 1 - dia * 0.97; ambienteCielo.update(T.altSol/RAD,cuerpos.Sol.position.clone().normalize()); lunarUpdate?.(cuerpos.Sol.position.clone().normalize());
  // sistema solar
  Object.keys(EL).forEach((n) => { const p = helio(n, jd), d = p.length(); enSolar[n].position.copy(V(p.x, p.z, -p.y).multiplyScalar(escala(d) / d)); });
  if (cielo.visible && seleccion.nombre && cuerpos[seleccion.nombre]) { marcaSel.visible = true; marcaSel.position.copy(cuerpos[seleccion.nombre].position); marcaSel.lookAt(0, 1.6, 0); }
  const f = new Date(T.ms - 5 * 3600000); app.ui.set('fecha', f.toISOString().slice(0, 10)); app.ui.set('hora', f.toISOString().slice(11, 16));
  const j = cuerpos['Júpiter'].userData.altaz; app.ui.set('jup', `${(j[0] / RAD).toFixed(0)}° · az ${(j[1] / RAD).toFixed(0)}°`);
}
// ---------- mirar hacia un objeto
function mirar(p) { const d = p.clone().normalize(); if (d.y < 0.05) { d.y = 0.17; d.normalize(); } const t = V(0, 1.6, 0).addScaledVector(d, 0.02); if (app.modo === 'caminar') app.setModo('explorar'); camera.position.set(0, 1.6, 0).addScaledVector(d, -0.0001); app.volarA(V(0, 1.6, 0).addScaledVector(d, -0.03), t, 1.4); }
const puntoCard = (az) => ({ 0: 'norte', 90: 'este', 180: 'sur', 270: 'oeste' })[Math.round(az / RAD / 90) % 4 * 90];
// ---------- UI
app.ui.hud([['fecha', 'Fecha', ''], ['hora', 'Hora local', ''], ['jup', 'Júpiter', '']]);
const fechaLocal = () => fechaPeru(T.ms);
app.ui.laboratorio([
  { tipo: 'select', id: 'vista', etiqueta: 'Vista', opciones: [['cielo', 'Cielo desde Mollendo'], ['solar', 'Sistema solar']], alCambiar: (v) => vista(v) },
  { tipo: 'slider', id: 'hora', etiqueta: 'Hora de la noche', min: 18, max: 30, paso: 0.1, valor: 21.5, fmt: (v) => `${String(Math.floor(v % 24)).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`, alCambiar: (v) => { const base = baseLocal + (T.diaOff ?? 0) * 86400000; T.ms = base + v * 3600000; actualizar(); } },
  { tipo: 'slider', id: 'dia', etiqueta: 'Día del año (desde hoy)', min: -180, max: 365, paso: 1, valor: 0, fmt: (v) => `${v >= 0 ? '+' : ''}${v} d`, alCambiar: (v) => { T.diaOff = v; app.ui.lab.hora(app.ui.raiz.querySelectorAll('.lab input[type=range]')[0].value); } },
  { tipo: 'slider', id: 'vel', etiqueta: 'Velocidad del tiempo', min: 0, max: 3600, paso: 10, valor: 0, fmt: (v) => v ? `×${v}` : 'pausa', alCambiar: (v) => T.vel = v },
  { tipo: 'slider', id: 'zoom', etiqueta: 'Telescopio (campo de visión)', min: 5, max: 90, paso: 1, valor: 65, fmt: (v) => v + '°', alCambiar: (v) => { camera.fov = v; camera.updateProjectionMatrix(); } },
  { tipo: 'toggle', id: 'cons', etiqueta: 'Líneas de constelaciones', valor: true, alCambiar: (v) => lineasCons.visible = v },
  { tipo: 'fila', items: [{ tipo: 'boton', id: 'dib', etiqueta: '✎ Dibujar constelación', alClic: () => app.ia.enviar('dibuja una constelación') }, { tipo: 'boton', id: 'borr', etiqueta: '⌫ Borrar mías', alClic: () => { misLineas.length = 0; actualizar(); } }] },
  { tipo: 'nota', texto: 'Arrastra para mirar alrededor · clic en un astro para ver qué es · <b>Sistema solar</b> (2) para volar entre planetas · Doble clic: acercar' },
]);
function vista(v, sinVuelo = false) { if(v==='cielo')app.stopExhibicion?.();else app.stopSensor?.(); const solarOn = v === 'solar'; if(tallerActivo) salirTaller(); solar.visible = solarOn; horizonte.visible=!solarOn; cielo.visible = lineasMias.visible = cardinal.visible = !solarOn; lineasCons.visible=!solarOn&&constelacionesOn; Object.values(cuerpos).forEach((c) => c.visible = !solarOn); marcaSel.visible = false;
  if (solarOn) { scene.background.setRGB(0.01, 0.015, 0.03); controls.enableZoom = true; controls.enablePan = true; controls.rotateSpeed = 0.6; controls.minDistance = 5; controls.maxDistance = 4000; if (!sinVuelo) app.volarA(V(0, 260, -3000 + 780), V(0, 0, -3000)); }
  else { ambienteCielo.ensureCosta(); controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = -0.35; controls.minDistance = 0.01; controls.maxDistance = 0.05; camera.position.set(0, 1.6, 0.01); controls.target.set(0, 1.62, -1); actualizar(); } }
app.op.alCambiarModo = (m) => { if (m === 'caminar') { app.ui.raiz.querySelector('.lab select').value = 'solar'; vista('solar', true); camera.position.set(0, 120, -3000 + 520); app.fp.yaw = 0; app.fp.pitch = -0.2; } };
// dibujar constelación: clic estrella A → estrella B
let dibujando = false, primera = null;
app.op.alClic = (h) => {
  if (!cielo.visible || !app._dirClic) return false; const d = app._dirClic; let mejor = null, md = 0.02;
  estrellas.forEach((s) => { if (!s.n) return; const v = aMundo(s.alt, s.az, 1).normalize(); const ang = v.angleTo(d); if (ang < md) { md = ang; mejor = s; } });
  if (!mejor) return false;
  if (dibujando) { if (!primera) { primera = mejor; app.ui.toast(`Desde ${mejor.n}… ahora clic en otra estrella`); } else { misLineas.push([primera.n, mejor.n]); app.ia.msg('ia', `Uní <b>${primera.n}</b> con <b>${mejor.n}</b>. Sigue haciendo clic para continuar tu constelación.`, [`constelacion.unir('${primera.n}', '${mejor.n}')`]); primera = mejor; actualizar(); } return true; }
  app.ui.toast(`${mejor.n} · magnitud ${mejor.mag} · altura ${(mejor.alt / RAD).toFixed(0)}°`); seleccion.nombre = null; return true;
};
app.canvas.addEventListener('pointerup', (e) => { const v = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); const r = new THREE.Raycaster(); r.setFromCamera(v, camera); app._dirClic = r.ray.direction.clone(); }, true);
// ---------- bucle
let acc = 0; app.cadaFrame.push((dt) => { if (T.vel) { T.ms += dt * T.vel * 1000; acc += dt; if (acc > 0.05) { acc = 0; actualizar(); } } });
actualizar();
// ---------- IA
const ia = app.ia;
const astros = ['Mercurio', 'Venus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno', 'Sol', 'Luna'];
function buscarAstro(x) { const a = astros.find((n) => x.includes(norm(n))); if (a) return { tipo: 'astro', n: a }; const s = estrellas.find((e) => e.n && x.includes(norm(e.n))); if (s) return { tipo: 'estrella', s }; if (/cruz del sur|crux/.test(x)) return { tipo: 'estrella', s: estrellas.find((e) => e.n === 'Acrux'), cons: 'Cruz del Sur' }; if (/orion|tres marias/.test(x)) return { tipo: 'estrella', s: estrellas.find((e) => e.n === 'Alnilam'), cons: 'Orión' }; return null; }
ia.herramienta({ id: 'donde', claves: ['donde esta', 'donde estan', 'muestrame', 'busca', 'apunta', 'mira', 'encuentra', 'ensename'], peso: 1.4, siemprePregunta: true, ayuda: 'encontrar un astro', run: (x) => { const r = buscarAstro(x); if (!r) return null; if (!cielo.visible) { if(uiNueva)uiNueva.cielo(false);else app.ui.lab.vista('cielo'); }
  if (r.tipo === 'astro') { const c = cuerpos[r.n], [alt, az, dist] = c.userData.altaz; seleccion.nombre = r.n; mirar(c.position); app.seleccionar(c);
    return { texto: alt > 0 ? `<b>${r.n}</b> está hacia el ${puntoCard(az)} (azimut ${(az / RAD).toFixed(0)}°), a <b>${(alt / RAD).toFixed(0)}°</b> sobre el horizonte${dist ? `, a ${dist.toFixed(2)} UA de la Tierra` : ''}.` : `<b>${r.n}</b> está bajo el horizonte ahora (${(alt / RAD).toFixed(0)}°). Prueba otra hora: «el cielo a las 4 de la mañana».`, traza: ['efemerides.kepler(jd)', `altAz(${r.n}) → alt ${(alt / RAD).toFixed(1)}°, az ${(az / RAD).toFixed(1)}°`, 'camara.mirar()'] }; }
  const s = r.s; mirar(aMundo(s.alt, s.az)); return { texto: `${r.cons ? `La <b>${r.cons}</b>: ` : ''}<b>${s.n}</b> está ${s.alt > 0 ? `hacia el ${puntoCard(s.az)}, a ${(s.alt / RAD).toFixed(0)}° de altura` : 'bajo el horizonte en este momento'}.`, traza: [`catalogo.buscar('${s.n}')`, 'altAz(α, δ, tiempo sideral)'] }; } });
ia.herramienta({ id:'astraya-hora', claves:['a las','de la manana','de la noche','medianoche','amanecer','atardecer','mediodia'], peso:4, ayuda:'el cielo a las 3 de la mañana', run:(x,original)=>{const ms=horaConsulta(original??x,T.ms);if(ms===null)return {texto:'Hora inválida. Usa una hora entre 00:00 y 23:59.'};setMs(ms);uiNueva?.cielo(false);return {texto:`Cielo de Mollendo: ${fechaPeru(ms).replace('T',' ')} (UTC−5).`,traza:['tiempo.fijar()','cielo.actualizar()']};}});
ia.herramienta({ id: 'vel', claves: ['acelera el tiempo', 'acelera', 'pausa el tiempo', 'deten el tiempo', 'mas rapido'], peso: 1.3, run: (x) => { const v = /pausa|deten/.test(x) ? 0 : 1200; app.ui.lab.vel(v); return { texto: v ? 'Tiempo ×1200: mira cómo el cielo gira alrededor del polo sur celeste.' : 'Tiempo en pausa.', traza: [`tiempo.velocidad = ${v}`] }; } });
ia.herramienta({ id: 'vuela', claves: ['vuela a', 'viaja a', 'llevame a', 'sistema solar', 've a'], peso: 1.3, run: (x) => { const n = Object.keys(EL).find((k) => x.includes(norm(k))); app.ui.lab.vista('solar'); if (n) { const p = enSolar[n].getWorldPosition(V()); setTimeout(() => app.volarA(p.clone().add(V(EL[n][8] * 8, EL[n][8] * 4, EL[n][8] * 12)), p, 2.2), 1700); }
  return { texto: n ? `Volando a <b>${n}</b>: está a ${EL[n][0].toFixed(2)} UA del Sol y da una vuelta cada ${Math.pow(EL[n][0], 1.5).toFixed(2)} años (tercera ley de Kepler).` : 'Vista del sistema solar: distancias comprimidas con √a para que todo quepa.', traza: ["vista('solar')", n ? `camara.volarA('${n}')` : 'camara.encuadrar(sistema)'] }; } });
ia.herramienta({ id: 'dibuja', claves: ['dibuja', 'constelacion propia', 'mi constelacion', 'une estrellas'], peso: 1.3, run: () => { dibujando = !dibujando; primera = null; return { texto: dibujando ? 'Modo dibujo: haz clic en una estrella brillante y luego en otra para unirlas. Repite para formar tu constelación; vuelve a decir «dibuja» para terminar.' : 'Listo, tu constelación quedó guardada en el cielo (líneas amarillas).', traza: [`constelacion.modoDibujo = ${dibujando}`] }; } });
ia.herramienta({ id: 'telescopio', claves: ['telescopio', 'acerca', 'zoom', 'aleja', 'binoculares'], peso: 1.1, run: (x) => { const f = /aleja/.test(x) ? 65 : /binocular/.test(x) ? 30 : 10; app.ui.lab.zoom(f); return { texto: `Campo de visión ${f}°.`, traza: [`camara.fov = ${f}`] }; } });

// ASTRAYA: extensiones de la escena original
const moonSolar=new THREE.Mesh(new THREE.SphereGeometry(1.1,48,32),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}));moonSolar.userData.radius=1.1;solar.add(moonSolar);enSolar.Luna=moonSolar;
const visual=materiales(app,solar,solS,enSolar,cuerpos);
lunarUpdate=materialLunar(cuerpos.Luna);
let taller=null;
const obtenerTaller=()=>taller??=crearTaller(app);
const jovian=new THREE.Group();solar.add(jovian);jovian.visible=false;
const moons=LUNAS.map(([n,p,r,c],i)=>{const rr=[1.25,1.08,1.8,1.65][i],distance=r*2.05;const m=new THREE.Mesh(new THREE.SphereGeometry(rr,32,20),new THREE.MeshStandardMaterial({color:c,map:tex('moon'),roughness:1}));jovian.add(m);const points=[];for(let k=0;k<=96;k++){let a=k*Math.PI*2/96;points.push(V(Math.cos(a)*distance,0,Math.sin(a)*distance));}jovian.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x667ba9,transparent:true,opacity:.32})));return {m,p,distance,n};});
// The public model is didactic; true ephemerides of the moons are not implied.
function moverLunas(){const day=JD()-2451545;moonSolar.position.copy(enSolar.Tierra.position).add(V(Math.cos(day*2*Math.PI/27.3217)*11,0,Math.sin(day*2*Math.PI/27.3217)*11));jovian.position.copy(enSolar['Júpiter'].position);for(const [i,{m,p,distance}] of moons.entries()){const a=day*2*Math.PI/p+i*1.7;m.position.set(distance*Math.cos(a),0,distance*Math.sin(a));}}
let selected='Saturno', tour=null, gsap=null, uiNueva=null;
const exhibicion=crearPanorama(app,solar,solS,enSolar,orbitas,n=>{uiNueva.setView('solar');uiNueva.close();foco(n);});app.stopExhibicion=()=>exhibicion.stop();
let gsapPromise=null;function cargarGSAP(){return gsapPromise??=import('gsap').then(m=>gsap=m.gsap??m.default?.gsap??m.default).catch(()=>null);}
function cancelarTour(){app.cancelarVuelo?.();if(tour){tour.kill?.();tour=null;}gsap?.killTweensOf?.(camera.position);gsap?.killTweensOf?.(controls.target);}
function salirTaller(){if(!tallerActivo)return;taller.salir();tallerActivo=false;}
function modo(m){if(app.modo!==m)app.setModo(m);}
const solarTarget=n=>n==='Sol'?solS:n==='Luna'?moonSolar:enSolar[n];
function vistaSolar(){desactivarOrientacion();exhibicion.stop();salirTaller();modo('explorar');camera.near=.1;vista('solar',true);app.ui.raiz.querySelector('.lab select').value='solar';app.renderer.toneMappingExposure=1.15;app.sol.intensity=0;app.hemi.intensity=.27;camera.fov=45;camera.updateProjectionMatrix();}
function foco(n,{jupiter=false,instant=false}={}){cancelarTour();vistaSolar();moverLunas();selected=n;jovian.visible=jupiter;orbitas.visible=false;uiNueva?.planet(n);const o=solarTarget(n),p=o.getWorldPosition(V()),r=o.geometry.parameters.radius;let d=r*(n==='Saturno'?7.7:n==='Sol'?5.6:4.3);if(jupiter)d=150;const sunDir=V(0,0,-3000).sub(p).normalize();if(sunDir.lengthSq()<.1)sunDir.set(-1,0,1).normalize();const side=V().crossVectors(sunDir,V(0,1,0)).normalize();let dir=sunDir.clone().multiplyScalar(.68).addScaledVector(side,.73).add(V(0,.27,0)).normalize();const target=p.clone().addScaledVector(side,-r*.58);const cam=p.clone().addScaledVector(dir,d);if(instant){camera.position.copy(cam);controls.target.copy(target);controls.update();}else app.volarA(cam,target,1.35);app.audio.tono(330+Object.keys(PLANETAS).indexOf(n)*30,.22,.06);}
function panorama(){cancelarTour();vistaSolar();jovian.visible=false;camera.fov=45;camera.updateProjectionMatrix();uiNueva?.overviewInfo();exhibicion.start();}
function orbital(){cancelarTour();vistaSolar();orbitas.visible=true;jovian.visible=false;uiNueva?.overviewInfo(true);camera.position.set(0,1100,-3000+1450);controls.target.set(0,0,-3000);controls.update();}
async function recorrido(){if(!gsap){const g=await cargarGSAP();if(!g){app.ui.toast('GSAP no disponible; selecciona los planetas manualmente.');return;}}cancelarTour();vistaSolar();orbitas.visible=false;jovian.visible=false;const lista=['Tierra','Marte','Júpiter','Saturno','Neptuno'];if(!gsap?.timeline){app.ui.toast('GSAP no disponible; selecciona los planetas manualmente.');foco('Tierra');return;}tour=gsap.timeline({onComplete:()=>tour=null});for(const n of lista){tour.call(()=>{selected=n;uiNueva?.planet(n);const o=solarTarget(n),p=o.getWorldPosition(V()),r=o.geometry.parameters.radius;const d=V(0,0,-3000).sub(p).normalize(),s=V().crossVectors(d,V(0,1,0)).normalize();const dir=d.clone().multiplyScalar(.7).addScaledVector(s,.7).add(V(0,.24,0)).normalize();const end=p.clone().addScaledVector(dir,r*(n==='Saturno'?7.7:4.6));gsap.to(camera.position,{x:end.x,y:end.y,z:end.z,duration:1.7,ease:'power2.inOut',overwrite:true});gsap.to(controls.target,{x:p.x,y:p.y,z:p.z,duration:1.7,ease:'power2.inOut',overwrite:true});app.audio.tono(440,.2,.05);});tour.to({}, {duration:4.5});}}
function cieloVista(){cancelarTour();exhibicion.stop();desactivarOrientacion();salirTaller();T.vel=0;modo('explorar');camera.near=.01;app.ui.lab.vista('cielo');camera.fov=65;camera.updateProjectionMatrix();app.sol.intensity=0;app.hemi.intensity=.12;app.renderer.toneMappingExposure=1;apuntarAz(7,262);actualizar();uiNueva?.syncDate();}
function workshop(g){obtenerTaller();cancelarTour();exhibicion.stop();desactivarOrientacion();camera.near=.1;modo('construir');solar.visible=false;horizonte.visible=false;cielo.visible=lineasCons.visible=lineasMias.visible=cardinal.visible=false;Object.values(cuerpos).forEach(o=>o.visible=false);marcaSel.visible=false;tallerActivo=true;taller.entrar();controls.enableZoom=controls.enablePan=true;controls.minDistance=3;controls.maxDistance=400;controls.rotateSpeed=.7;camera.fov=50;camera.updateProjectionMatrix();scene.background.setHex(0x050916);app.hemi.intensity=.55;const x=g==='Telescopio'?-13:g==='Satélite'?0:g==='Sonda'?13:0, target=taller.base.clone().add(V(x,4,0));app.volarA(target.clone().add(V(g?12:26,g?10:20,g?18:48)),target,1.2);}
function setMs(ms){if(!Number.isFinite(ms))return;T.ms=ms;T.diaOff=Math.round((inicioDiaPeru(ms)-baseLocal)/86400000);T.vel=0;actualizar();moverLunas();uiNueva?.refreshPhase();uiNueva?.syncDate();}
function setDate(s){if(s)setMs(Date.parse(s+'-05:00'));}
function phase(){return faseVenus(helio('Venus',JD()),helio('Tierra',JD()));}
function visibles(ms=T.ms){const jd=ms/86400000+2440587.5,earth=helio('Tierra',jd),rows=[];for(const n of astros){const xyz=n==='Luna'?luna(jd):eclAEq(n==='Sol'?earth.clone().negate():helio(n,jd).sub(earth));const [a,z]=altAz(...raDec(xyz),jd);if(a>0&&n!=='Sol')rows.push({n,h:a/RAD,az:z/RAD});}for(const s of estrellas.filter(s=>s.n&&s.mag<=2.5)){const[a,z]=altAz(s.ra,s.dec,jd);if(a>0)rows.push({n:s.n,h:a/RAD,az:z/RAD});}return rows.sort((a,b)=>b.h-a.h);}
function events(y,m){const start=Date.UTC(y,m,1,5),end=Date.UTC(y,m+1,1,5);return [...llenasMes(y,m).map(t=>({t,title:'Luna llena',desc:'Fecha media aproximada'})),...METEOROS.filter(e=>e[0]===m).map(([_,d,n])=>({t:Date.UTC(y,m,d,12),title:n,desc:'Pico típico de meteoros'})),...conjunciones(start,end,(n,ms)=>helio(n,ms/86400000+2440587.5).sub(helio('Tierra',ms/86400000+2440587.5))).map(e=>({t:e.t,title:e.a+' · '+e.b,desc:`Acercamiento aparente ${e.s.toFixed(1)}° (aprox.)`}))].sort((a,b)=>a.t-b.t);}
let orientationOn=false, orientationHandler=null, orientationQ=null, sensorTimer=null, sensorYaw=0, sensorAbsolute=false, sensorLastAbs=0;
function desactivarOrientacion(){clearTimeout(sensorTimer);if(orientationHandler){window.removeEventListener('deviceorientation',orientationHandler);window.removeEventListener('deviceorientationabsolute',orientationHandler);}sensorAbsolute=false;sensorLastAbs=0;orientationHandler=null;orientationOn=false;orientationQ=null;sensorYaw=0;controls.enabled=true;}
app.stopSensor=desactivarOrientacion;
function zoomManual(v){camera.fov=THREE.MathUtils.clamp(+v||65,2,90);camera.updateProjectionMatrix();}
function apuntarAz(h,az){desactivarOrientacion();cancelarTour();const d=aMundo(h*RAD,az*RAD,1);camera.position.set(0,1.6,0);controls.target.copy(camera.position).addScaledVector(d,.03);controls.update();}
function calibrarNorte(){if(!orientationOn||!orientationQ)return 'Activa primero el sensor móvil.';const d=V(0,0,-1).applyQuaternion(orientationQ);if(Math.hypot(d.x,d.z)<.15)return 'Apunta cerca del horizonte hacia el norte geográfico y vuelve a calibrar.';sensorYaw=Math.atan2(d.x,-d.z);return 'Norte calibrado en esta posición. La precisión depende del sensor y de tu referencia.';}
function sensorEstado(t){uiNueva?.sensorStatus(t);}
async function orientacion(){
 if(orientationHandler){desactivarOrientacion();return 'Telescopio móvil desactivado. Usa el ratón o desliza para mirar.';}
 if(!isSecureContext)return 'El sensor requiere HTTPS en el celular. Puedes usar el telescopio manual.';
 if(!('DeviceOrientationEvent' in window))return 'Este navegador no ofrece sensor de orientación. Usa el telescopio manual.';
 try{if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return 'Permiso denegado. Usa el telescopio manual.';
 orientationHandler=e=>{if(!cielo.visible||![e.alpha,e.beta,e.gamma].every(Number.isFinite))return;const abs=e.absolute===true||e.type==='deviceorientationabsolute',now=performance.now();if(!abs&&sensorLastAbs&&now-sensorLastAbs<1500)return;if(orientationQ&&sensorAbsolute!==abs){sensorYaw=0;sensorEstado('Cambió la referencia del sensor: recalibra el norte.');}sensorAbsolute=abs;if(abs)sensorLastAbs=now;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(e.beta*RAD,e.alpha*RAD,-e.gamma*RAD,'YXZ'));q.multiply(new THREE.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2));q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-(screen.orientation?.angle??window.orientation??0)*RAD));orientationQ=q;if(!orientationOn){clearTimeout(sensorTimer);orientationOn=true;controls.enabled=false;sensorEstado('Sensor activo · apunta al norte geográfico y pulsa Calibrar norte.');}};
 window.addEventListener('deviceorientationabsolute',orientationHandler);window.addEventListener('deviceorientation',orientationHandler);sensorTimer=setTimeout(()=>{if(!orientationOn){desactivarOrientacion();sensorEstado('No se recibieron datos del sensor. Usa el telescopio manual o abre en un celular compatible con HTTPS.');}},2500);return 'Buscando datos del sensor… mueve tu celular.';
 }catch{desactivarOrientacion();return 'No se pudo acceder al sensor. Usa el telescopio manual.';}}

const gruposConst=[{n:'Orión',stars:['Betelgeuse','Bellatrix','Rigel','Saiph','Mintaka','Alnilam','Alnitak']},{n:'Cruz del Sur',stars:['Acrux','Gacrux','Mimosa','Delta Crucis']},{n:'Centauro',stars:['Alfa Centauri','Hadar']}];
function datosCielo(){const rows=[];for(const [n,o] of Object.entries(cuerpos)){const [h,az]=o.userData.altaz??[0,0];rows.push({n,h:h/RAD,az:az/RAD,type:n==='Sol'?'Estrella':n==='Luna'?'Satélite':'Planeta',mag:null});}for(const s of estrellas){if(!s.n)continue;rows.push({n:s.n,h:s.alt/RAD,az:s.az/RAD,type:'Estrella',mag:s.mag});}return rows;}
function lunar(){const jd=JD(),m=luna(jd),e=helio('Tierra',jd).negate(),ml=Math.atan2(m[1]*Math.cos(OBL)+m[2]*Math.sin(OBL),m[0]),sl=Math.atan2(e.y,e.x),a=((ml-sl)/RAD%360+360)%360;const k=(1-Math.cos(a*RAD))/2;const names=['Luna nueva','Creciente','Cuarto creciente','Gibosa creciente','Luna llena','Gibosa menguante','Cuarto menguante','Menguante'];return {k,a,name:names[Math.round(a/45)%8]};}
function coordCam(){const d=camera.getWorldDirection(V());return {h:Math.asin(THREE.MathUtils.clamp(d.y,-1,1))/RAD,az:(Math.atan2(d.x,-d.z)/RAD+360)%360,fov:camera.fov};}
function proyectar(h,az){const p=aMundo(h*RAD,az*RAD,900);const d=p.clone().sub(camera.position);if(d.dot(camera.getWorldDirection(V()))<=0)return null;p.project(camera);if(p.z<-1||p.z>1||Math.abs(p.x)>.98||Math.abs(p.y)>.92)return null;return {x:(p.x+1)/2*100,y:(1-p.y)/2*100};}
function constelacion(n){const g=gruposConst.find(x=>x.n===n);if(!g)return null;const ss=g.stars.map(n=>estrellas.find(s=>s.n===n)).filter(Boolean);const v=V();for(const s of ss)v.add(aMundo(s.alt,s.az,1));v.normalize();return {n,h:Math.asin(v.y)/RAD,az:(Math.atan2(v.x,-v.z)/RAD+360)%360,stars:g.stars};}
const api={skyEdges:()=>LINEAS,skyData:datosCielo,skyCount:()=>estrellas.filter(s=>s.n).length,skyState:()=>({sun:T.altSol/RAD,moon:lunar(),ms:T.ms,rate:T.vel}),skyCamera:coordCam,skyProject:proyectar,skyConstellations:gruposConst.map(g=>g.n),skyConstellation:constelacion,skyConstLines:v=>{constelacionesOn=v;lineasCons.visible=cielo.visible&&v;},skyPollution:v=>{ambienteCielo.pollution(v);matE.uniforms.pollution.value=v;},skyDecor:v=>ambienteCielo.decor(+v),focus:foco,overview:panorama,orbital,tour:recorrido,sky:cieloVista,venus:()=>foco('Venus'),jupiter:()=>foco('Júpiter',{jupiter:true}),workshop,separate:g=>obtenerTaller().separar(g),reassemble:g=>obtenerTaller().rearmar(g),physics:()=>obtenerTaller().fisica(),undo:()=>obtenerTaller().deshacer(),localDate:fechaLocal,setDate,setMs,now:()=>setMs(Date.now()),phase,events,visible:visibles,speed:v=>T.vel=v,tone:a=>{app.audio.iniciar();app.audio.tono(180+3*a,.15,.06);},orientation:orientacion,calibrate:calibrarNorte,manual:()=>{desactivarOrientacion();return 'Telescopio manual activo: arrastra para mirar y ajusta el campo de visión.';},zoom:zoomManual,point:apuntarAz,decorative:()=>{const u=cieloGrad.material.uniforms.decor;u.value=1-u.value;return u.value?'Fondo ilustrativo activado; no representa posiciones reales.':'Fondo ilustrativo desactivado.';},textures:cb=>cb('15 texturas locales · Solar System Scope · CC BY 4.0'),venusSurface:visual.venusSurface};
uiNueva=interfaz(app,api);
// Improve legacy controls and entry: no need to use pointer lock for ordinary planet visits.
app.ui.quitarIntro();
// La bienvenida se muestra desde HTML, antes de descargar el motor.
export async function iniciarExploracion(){await app.primerFrame;app.audio.iniciar();texturasIniciales().then(r=>{performance.mark('astraya-texturas-finalizadas');console.info('[ASTRAYA] Texturas iniciales finalizadas:',r.total-r.errores,'/',r.total,'desde navegación:',Math.round(performance.now()),'ms');});const animate=()=>cargarGSAP().then(g=>{if(g?.timeline&&document.body.dataset.astro==='solar'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)g.timeline().from('.astro-panel',{opacity:0,x:-20,duration:.6}).from('.astro-dock',{opacity:0,y:18,duration:.45},'-=.3');});if('requestIdleCallback' in window)requestIdleCallback(animate,{timeout:3000});else setTimeout(animate,1200);}

panorama();
// Keep 3D positions synchronized with simulation and update phase readout.
let last=T.ms;app.cadaFrame.push(()=>{if(last!==T.ms){last=T.ms;moverLunas();uiNueva.refreshPhase();uiNueva.syncDate();}if(orientationOn&&cielo.visible&&orientationQ){controls.enabled=false;camera.position.set(0,1.6,0);const q=orientationQ.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),sensorYaw));controls.target.copy(camera.position).addScaledVector(V(0,0,-1).applyQuaternion(q),.03);camera.quaternion.copy(q);}});
app.canvas.addEventListener('pointerdown',()=>{cancelarTour();gsap?.killTweensOf?.(camera.position);gsap?.killTweensOf?.(controls.target);});
// Local catalog first; network catalog optional, never misrepresent synthetic stars as catalog data.
async function cargarCatalogo(){const local=typeof __ASTRAYA_LOCAL_CATALOG__!=='undefined'&&__ASTRAYA_LOCAL_CATALOG__;const urls=[...(local?[new URL('assets/estrellas.json',document.baseURI).href]:[]),'https://cdn.jsdelivr.net/gh/ofrohn/d3-celestial@master/data/stars.6.json','https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/stars.6.json'];for(const url of urls){try{const res=await fetch(url,{signal:AbortSignal.timeout(6500)});if(!res.ok)continue;const data=await res.json();const list=(data.features??[]).filter(x=>Number.isFinite(x.properties?.mag)&&x.geometry?.coordinates?.length===2&&x.geometry.coordinates.every(Number.isFinite)&&Math.abs(x.geometry.coordinates[1])<=90).sort((a,b)=>a.properties.mag-b.properties.mag);if(list.length<300)continue;const originals=estrellas.filter(s=>s.n);estrellas.length=0;estrellas.push(...originals);for(const f of list.slice(0,2400)){const [ra,dec]=f.geometry.coordinates,mag=f.properties.mag;if(originals.some(s=>Math.abs(s.dec/RAD-dec)<.15&&Math.abs(Math.atan2(Math.sin(s.ra-ra*RAD),Math.cos(s.ra-ra*RAD)))<.003))continue;const bv=+f.properties.bv;estrellas.push({n:'HIP '+f.id,ra:ra*RAD,dec:dec*RAD,mag,c:bv>.8?0xffd4ac:bv<.25?0xc9dfff:0xfff3df});}NE=estrellas.length;posE=new Float32Array(NE*3);colE=new Float32Array(NE*3);tamE=new Float32Array(NE);estrellas.forEach((s,i)=>{const c=new THREE.Color(s.c);colE.set([c.r,c.g,c.b],3*i);tamE[i]=Math.max(1,5.9-s.mag*.78);});gE.setAttribute('position',new THREE.BufferAttribute(posE,3));gE.setAttribute('color',new THREE.BufferAttribute(colE,3));gE.setAttribute('size',new THREE.BufferAttribute(tamE,1));gE.computeBoundingSphere();actualizar();gE.computeBoundingSphere();uiNueva.catalog(`${NE} estrellas de catálogo · Hipparcos / d3-celestial`);return;}catch{}}uiNueva.catalog('30 estrellas de referencia locales · fondo ilustrativo; catálogo ampliado no disponible.');}
const catalogoEnReposo=()=>cargarCatalogo();if('requestIdleCallback' in window)requestIdleCallback(catalogoEnReposo,{timeout:2500});else setTimeout(catalogoEnReposo,1000);
// Additional local copilot tools. Order/weight outranks the generic legacy clock command.
ia.herramienta({id:'astraya-noche',claves:['que puedo ver','que puedo observar','astros visibles','ver esta noche'],peso:8,siemprePregunta:true,ayuda:'qué puedo ver esta noche a las 9',run:(x,original)=>{const ms=horaConsulta(original??x,T.ms);if(ms===null)return {texto:'Hora inválida. Usa una hora entre 00:00 y 23:59.'};setMs(ms);uiNueva.cielo(false);const rows=visibles(ms).slice(0,10);return {texto:`<b>Desde Mollendo a las ${fechaPeru(ms).replace('T',' ')}</b> (altura geométrica aproximada):<br>${rows.map(s=>`${s.n}: ${s.h.toFixed(1)}° · az ${s.az.toFixed(0)}°`).join('<br>')||'Sin astros de la selección sobre el horizonte.'}<br>La visibilidad depende del brillo, clima y horizonte.`,traza:['efemerides.altAz','ordenar por altura']};}});
ia.herramienta({id:'astraya-fase',claves:['fase de venus','fases de venus','venus iluminado'],peso:8,siemprePregunta:true,ayuda:'muéstrame las fases de Venus',run:()=>{uiNueva.fase();const p=phase();return {texto:`Venus presenta una fracción iluminada de ${(p.fraccion*100).toFixed(1)}%. Modelo aproximado k = (1 + cos α)/2.`,traza:['faseVenus()','camara.Venus']};}});
ia.herramienta({id:'astraya-lunas',claves:['lunas galileanas','lunas de jupiter','satelites de jupiter'],peso:8,siemprePregunta:true,ayuda:'muestra las lunas de Júpiter',run:()=>{uiNueva.jupiter();return {texto:'Ío, Europa, Ganímedes y Calisto. Sus períodos orbitales se representan en el laboratorio. Fases iniciales ilustrativas.',traza:['jupiter.lunas(4)']};}});
ia.herramienta({id:'astraya-calendario',claves:['calendario astronomico','eventos astronomicos','lluvia de meteoros'],peso:8,siemprePregunta:true,ayuda:'abre el calendario astronómico',run:()=>{uiNueva.eventos();return {texto:'Calendario abierto. Fechas aproximadas de luna llena, acercamientos aparentes y picos típicos de meteoros.',traza:['eventos.calcular()']};}});
ia.herramienta({id:'astraya-viaje',claves:['viaja a','vuela a','llevame a','enfoca planeta'],peso:9,ayuda:'viaja a Saturno',run:x=>{const n=Object.keys(PLANETAS).find(n=>x.includes(norm(n)));if(!n)return null;uiNueva.setView('solar');uiNueva.close();foco(n);return {texto:`Observando ${n}. Tamaños y distancias comprimidos para la exploración.`,traza:[`camara.enfocar('${n}')`]};}});
ia.herramienta({id:'astraya-taller',claves:['taller espacial','ingenieria espacial','desarma el telescopio','desarma el satelite','desarma la sonda'],peso:8,ayuda:'abre el taller espacial',run:x=>{uiNueva.taller();const g=/telescopio/.test(x)?'Telescopio':/satelite/.test(x)?'Satélite':/sonda/.test(x)?'Sonda':null;if(g){workshop(g);taller.separar(g);}return {texto:g?`Componentes de ${g} separados.`:'Laboratorio de ingeniería abierto.',traza:['taller.abrir()']};}});
app.ui.cargando(1);window.app=app;window.__listo=true;

ia.herramienta({id:'astraya-comparar',claves:['comparar mundos','compara planetas','comparar planetas'],peso:10,ayuda:'compara planetas',run:()=>{uiNueva.compare();return {texto:'Comparador de mundos abierto. Elige dos cuerpos y compara sus diámetros, períodos orbitales y gravedad de referencia.',traza:['atlas.comparar()']};}});
ia.herramienta({id:'astraya-gravedad',claves:['experimento de gravedad','laboratorio de gravedad','caida libre','simula gravedad'],peso:10,ayuda:'simula gravedad',run:()=>{uiNueva.gravity();return {texto:'Laboratorio de gravedad abierto. Ajusta altura y masa, elige dos mundos y suelta los objetos. El modelo no incluye aire.',traza:['laboratorio.gravedad()']};}});
ia.herramienta({id:'astraya-carta',claves:['carta celeste circular','mapa del cielo','carta celeste'],peso:10,ayuda:'abre la carta celeste',run:()=>{uiNueva.cielo(false);uiNueva.chart();return {texto:'Carta celeste de Mollendo abierta. Selecciona un astro para orientar la vista.',traza:['cielo.carta()']};}});
