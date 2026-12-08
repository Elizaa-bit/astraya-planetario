// W3C DeviceOrientation: ejes del dispositivo a Este, Norte, Arriba (ENU).
const R=Math.PI/180;
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const wrap=v=>((v%360)+360)%360;
export function vectorCeleste(h,az){h*=R;az*=R;return [Math.cos(h)*Math.sin(az),Math.cos(h)*Math.cos(az),Math.sin(h)];}
export function rumbo(v){return {az:wrap(Math.atan2(v[0],v[1])/R),h:Math.asin(Math.max(-1,Math.min(1,v[2])))/R};}
export function baseDispositivo(alpha,beta,gamma,angle=0){
 if(![alpha,beta,gamma,angle].every(Number.isFinite))return null;
 const [a,b,g]=[alpha,beta,gamma].map(x=>x*R), ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
 // Rz(alpha) Rx(beta) Ry(gamma), orientación de la pantalla corregida.
 const x=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],y=[-sa*cb,ca*cb,sb],z=[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg,cb*cg];
 const c=Math.cos(angle*R),s=Math.sin(angle*R);
 return {right:x.map((v,i)=>v*c-y[i]*s),up:x.map((v,i)=>v*s+y[i]*c),forward:z.map(v=>-v)};
}
export function corregirRumbo(base,offset){const c=Math.cos(offset*R),s=Math.sin(offset*R),rot=([e,n,u])=>[e*c+n*s,n*c-e*s,u];return {right:rot(base.right),up:rot(base.up),forward:rot(base.forward)};}
export function calibracionNorte(base){const r=rumbo(base.forward);return Math.abs(r.h)>25?null:-r.az;}
export function proyectarAstro(h,az,base,width,height,fov=45){
 if(!base||!Number.isFinite(h)||!Number.isFinite(az)||h<0||width<=0||height<=0)return null;
 const v=vectorCeleste(h,az),depth=dot(v,base.forward);if(depth<=0.001)return null;
 const f=width/(2*Math.tan(fov*R/2)),x=width/2+f*dot(v,base.right)/depth,y=height/2-f*dot(v,base.up)/depth;
 return Number.isFinite(x)&&Number.isFinite(y)?{x,y,visible:x>=0&&x<=width&&y>=0&&y<=height}:null;
}
