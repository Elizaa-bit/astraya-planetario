// Tiempo civil de Perú (UTC−5, sin cambio estacional). Funciones puras comprobables.
export const DIA=86400000;
export function fechaPeru(ms){return new Date(ms-5*3600000).toISOString().slice(0,16);}
export function inicioDiaPeru(ms){const [y,m,d]=fechaPeru(ms).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d,5);}
export function mesPeru(y,m){return [Date.UTC(y,m,1,5),Date.UTC(y,m+1,1,5)];}
export function horaConsulta(texto,ms,ahora=Date.now()){
 const s=String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let base=inicioDiaPeru(/\b(hoy|esta noche|esta manana|esta tarde)\b/.test(s)?ahora:ms);
 if(/\bmanana\s+a las\b|\bmanana por la\b/.test(s))base=inicioDiaPeru(ahora)+DIA;
 if(/\bayer\b/.test(s))base=inicioDiaPeru(ahora)-DIA;
 const words={una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12};
 const match=s.match(/(?:a las?|hora)\s+(\d{1,2}|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?:[:.]([0-5]\d)|\s+y\s+(media|cuarto))?/);
 let h=match?(words[match[1]]??Number(match[1])):21, m=match?(match[2]?Number(match[2]):match[3]==='media'?30:match[3]==='cuarto'?15:0):0;
 if(/medianoche/.test(s)){h=0;m=0;}else if(/amanecer/.test(s)&&!match)h=6;else if(/atardecer/.test(s)&&!match)h=18;else if(/mediodia/.test(s)&&!match)h=12;
 else if(/\b(am|a\.m\.|madrugada|de la manana)\b/.test(s)){if(h===12)h=0;}else if(/\b(pm|p\.m\.|tarde|noche)\b/.test(s)&&h<12)h+=12;
 else if(match&&h<12&&!/\b(am|a\.m\.)\b/.test(s))h+=12;
 if(h<0||h>23||m<0||m>59||!Number.isFinite(h))return null;
 return base+(h*60+m)*60000;
}
