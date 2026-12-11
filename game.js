import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.getElementById('game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87b8d9);
scene.fog=new THREE.Fog(0x87b8d9,55,230);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
camera.position.set(0,6,13);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x536b42,2.0));
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-15,30,18);sun.castShadow=true;scene.add(sun);

const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const roadMat=mat(0x30343a), grassMat=mat(0x57934a), lineMat=mat(0xf4f0d7), tireMat=mat(0x17191b), glassMat=new THREE.MeshStandardMaterial({color:0x7db8cf,metalness:.15,roughness:.18});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),grassMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(12,500),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,-.12,-120);road.receiveShadow=true;scene.add(road);
for(let x of [-6.1,6.1]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,500),lineMat);edge.position.set(x,-.08,-120);scene.add(edge)}
const dashes=[];
for(let z=15;z>-260;z-=12){let d=new THREE.Mesh(new THREE.BoxGeometry(.18,.03,5),lineMat);d.position.set(0,-.075,z);scene.add(d);dashes.push(d)}
// roadside trees and simple buildings
for(let z=20;z>-260;z-=15) for(let side of [-1,1]){
 const x=side*(10+Math.random()*8);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,7),mat(0x76502d));trunk.position.set(x,.9,z+Math.random()*5);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35,9,7),mat(0x26753c));crown.position.set(x,2.6,trunk.position.z);crown.scale.y=1.15;scene.add(crown);
 if(Math.random()>.72){const b=new THREE.Mesh(new THREE.BoxGeometry(4,3,4),mat([0xd6b77d,0xc7d1d9,0xd58b68][Math.floor(Math.random()*3)]));b.position.set(side*(16+Math.random()*7),1.35,z-5);scene.add(b)}
}
// bus group: body, windows, front, bumpers, wheels
const bus=new THREE.Group();scene.add(bus);
const body=new THREE.Mesh(new THREE.BoxGeometry(3.05,3.35,7.8),mat(0xe8b51e,.45));body.position.y=2.05;body.castShadow=true;bus.add(body);
const lower=new THREE.Mesh(new THREE.BoxGeometry(3.12,.62,7.85),mat(0x183e68));lower.position.set(0,.72,0);bus.add(lower);
const roof=new THREE.Mesh(new THREE.BoxGeometry(3.0,.16,7.7),mat(0xf5d66a));roof.position.y=3.78;bus.add(roof);
const frontGlass=new THREE.Mesh(new THREE.BoxGeometry(2.55,1.05,.06),glassMat);frontGlass.position.set(0,2.83,3.93);bus.add(frontGlass);
const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(2.5,1.0,.06),glassMat);rearGlass.position.set(0,2.8,-3.94);bus.add(rearGlass);
for(let side of [-1,1]){
 for(let z of [-2.55,-.85,.85,2.55]){
  const w=new THREE.Mesh(new THREE.BoxGeometry(.045,1.0,1.35),glassMat);w.position.set(side*1.535,2.85,z);bus.add(w);
 }
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.05,.13,7.5),mat(0xffffff));stripe.position.set(side*1.56,1.25,0);bus.add(stripe);
 for(let z of [-2.55,2.55]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.28,16),tireMat);wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.55,.65,z);bus.add(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.3,12),mat(0x9ca3aa));hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);bus.add(hub);
 }
}
const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.9,.22,.22),mat(0x33383e));bumper.position.set(0,.55,4);bus.add(bumper);
const lamps=[];
for(let x of [-.95,.95]){let l=new THREE.Mesh(new THREE.BoxGeometry(.38,.22,.08),mat(0xfff4c2));l.position.set(x,1.05,4);bus.add(l);lamps.push(l)}
bus.position.set(0,0,4);

// distant sky decoration
const clouds=[];
for(let i=0;i<12;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(2.2,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));c.scale.set(1.8,.55,1);c.position.set((Math.random()-.5)*90,18+Math.random()*13,-Math.random()*220);scene.add(c);clouds.push(c)}
let speed=0,steer=0,turn=0;
const keys={left:false,right:false,gas:false,brake:false};
function bind(id,key){const el=document.getElementById(id);const down=e=>{e.preventDefault();keys[key]=true;el.classList.add('on')};const up=e=>{e.preventDefault();keys[key]=false;el.classList.remove('on')};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,up))}
bind('left','left');bind('right','right');bind('gas','gas');bind('brake','brake');
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;if(e.key==='ArrowRight'||e.key==='d')keys.right=true;if(e.key==='ArrowUp'||e.key==='w')keys.gas=true;if(e.key==='ArrowDown'||e.key==='s')keys.brake=true});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;if(e.key==='ArrowRight'||e.key==='d')keys.right=false;if(e.key==='ArrowUp'||e.key==='w')keys.gas=false;if(e.key==='ArrowDown'||e.key==='s')keys.brake=false});
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(keys.gas)speed=Math.min(105,speed+27*dt);else speed=Math.max(0,speed-5*dt);
 if(keys.brake)speed=Math.max(0,speed-58*dt);
 turn=(keys.left?1:0)-(keys.right?1:0);
 bus.position.x=THREE.MathUtils.clamp(bus.position.x+turn*dt*(1.4+speed*.025),-4.3,4.3);
 bus.rotation.y=THREE.MathUtils.damp(bus.rotation.y,-turn*.10,5,dt);
 // move road markings and scenery toward the player to simulate forward travel
 const move=speed*dt*.34;
 dashes.forEach(d=>{d.position.z+=move;if(d.position.z>18)d.position.z-=276});
 // roadside objects are shifted as a looping world
 scene.children.forEach(o=>{if(o.userData.loop){o.position.z+=move;if(o.position.z>25)o.position.z-=280}});
 camera.position.x=THREE.MathUtils.damp(camera.position.x,bus.position.x*.45,3,dt);
 camera.position.y=THREE.MathUtils.damp(camera.position.y,6.0,3,dt);
 camera.lookAt(bus.position.x*.35,1.8,-7);
 document.getElementById('speed').textContent=Math.round(speed);
 renderer.render(scene,camera);
}
scene.children.forEach(o=>{if(o.position&&o.position.z<30&&o.position.z>-270&&o!==road&&o!==ground)o.userData.loop=true});
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(()=>{});
