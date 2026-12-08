import {THREE,V} from '../motor/motor.js';
// Composition for exhibition only. Original calculated orbital view stays separate.
export function crearPanorama(app,solar,solS,enSolar,orbitas,onSelect){
 const {camera,controls}=app, group=new THREE.Group();solar.add(group);group.visible=false;
 const layout=[['Sol',-122,9,0,32],['Mercurio',-76,-13,4,4.5],['Venus',-54,5,-4,7],['Tierra',-30,-8,7,8],['Marte',-5,8,-5,6],['Júpiter',32,1,0,18],['Saturno',87,-3,0,14],['Urano',132,9,-7,9],['Neptuno',160,-8,2,9]];
 const originals={Sol:solS,...enSolar}; const entries=[];
 const layer=document.createElement('div');layer.className='planet-labels';layer.hidden=true;app.ui.raiz.append(layer);
 const light=new THREE.DirectionalLight(0xffebce,2.75);light.position.set(-150,60,120);group.add(light,light.target);
 const fill=new THREE.DirectionalLight(0x829dff,.35);fill.position.set(90,20,-100);group.add(fill,fill.target);
 const point=solar.children.find(x=>x.isPointLight);
 for(const [name,x,y,z,r] of layout){const original=originals[name],o=original.clone(true);o.position.set(x,y,z);o.scale.setScalar(r/original.geometry.parameters.radius);group.add(o);const b=document.createElement('button');b.textContent=name;b.title='Explorar '+name;b.onclick=()=>onSelect(name);layer.append(b);entries.push({name,o,r,b});}
 // A thin curved guide, not an orbit or scale measurement.
 const curve=new THREE.CatmullRomCurve3(layout.map(([,x,y,z])=>V(x,y-32,z)));group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(150)),new THREE.LineBasicMaterial({color:0x6379a9,transparent:true,opacity:.34})));
 const tmp=V();let active=false;
 function stop(){active=false;group.visible=false;layer.hidden=true;for(const o of Object.values(originals))o.visible=true;if(point)point.intensity=3;document.body.classList.remove('overview-mode');}
 function frame(){const a=camera.aspect;
 const horizontal=innerWidth<700?175:225;const dist=Math.max(105/Math.tan(Math.PI/8),horizontal/(Math.tan(Math.PI/8)*a));
 const center=innerWidth<700?18:-36;const target=V(center,innerWidth<700?0:3,-3000);camera.position.copy(target).add(V(0,dist*.12,dist));controls.target.copy(target);controls.update();}
 function start(){active=true;group.visible=true;layer.hidden=false;for(const o of Object.values(originals))o.visible=false;if(point)point.intensity=0;orbitas.visible=false;document.body.classList.add('overview-mode');frame();}
 app.cadaFrame.push(dt=>{if(!active||!solar.visible){layer.hidden=true;return;}layer.hidden=false;camera.updateMatrixWorld();group.updateMatrixWorld(true);for(const {o,b,r,name} of entries){if(name!=='Saturno')o.rotation.y+=dt*.12;tmp.copy(o.position);tmp.y-=r+8;group.localToWorld(tmp);tmp.project(camera);const show=tmp.z>-1&&tmp.z<1&&Math.abs(tmp.x)<.99&&Math.abs(tmp.y)<.97;b.hidden=!show||innerWidth<640;b.style.left=((tmp.x+1)*50)+'%';b.style.top=((1-tmp.y)*50)+'%';}});
 addEventListener('resize',()=>{if(active)frame();});return {start,stop,get active(){return active;}};
}
