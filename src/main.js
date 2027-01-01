import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SITE } from './measurements.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#aab8b0');
scene.fog = new THREE.FogExp2('#aab8b0', 0.0032);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 500);
camera.position.set(34, 29, 37);\ncamera.lookAt(0, 3, 7);
const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const hemi = new THREE.HemisphereLight(0xe7f1ff, 0x6b5944, 1.45); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b5, 3.2);
sun.position.set(-28, 42, 24); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-42; sun.shadow.camera.right=42; sun.shadow.camera.top=42; sun.shadow.camera.bottom=-42;
sun.shadow.bias=-0.00018; sun.shadow.normalBias=0.025; sun.shadow.radius=5;
scene.add(sun); scene.add(sun.target);

const mat = (color, roughness=.82, extra={}) => new THREE.MeshStandardMaterial({color, roughness, ...extra});
const wall = mat('#e9e2cf'), wallShade=mat('#d8d1bf'), roof=mat('#873b2d',.56), roofLight=mat('#a94d38',.58);
const concrete=mat('#777b72'), dark=mat('#3b403b'), glass=mat('#77919a',.28,{metalness:.12}), metal=mat('#777c78',.38,{metalness:.72});
const white=mat('#f3f0e7'), canopyMat=mat('#e8e6dc',.9), green=mat('#315c3e'), green2=mat('#527a4c'), leafMats=[green,green2,mat('#6a8a52')];

function box(parent, name, size, pos, material, cast=true) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name=name; mesh.position.set(...pos); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent, name, rt, rb, h, pos, material, seg=12) {
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);
  m.name=name; m.position.set(...pos); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function makeMicroNormal() {
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  const im=x.createImageData(128,128);
  for(let y=0;y<128;y++) for(let z=0;z<128;z++){const i=(y*128+z)*4; const v=128+Math.sin(z*.34)*5+Math.cos(y*.27)*4; im.data[i]=v;im.data[i+1]=v;im.data[i+2]=255;im.data[i+3]=255;}
  x.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;
}
const normal=makeMicroNormal(); wall.normalMap=normal; wall.normalScale.set(.18,.18); roof.normalMap=normal; roof.normalScale.set(.12,.12);

const site=new THREE.Group(); scene.add(site);
// Ground pad and courtyard.
box(site,'site ground',[68,.35,74],[0,-.35,0],mat('#b6ad91'),false);
box(site,'church courtyard',[27,.16,22],[2,-.12,18],concrete,false);
box(site,'north lane',[38,.12,4],[-1,-.17,-18],mat('#8b887d'),false);
box(site,'west lane',[4,.12,30],[-20,-.17,1],mat('#8b887d'),false);
// Road and basketball court are only context visible in the satellite screenshot.
box(site,'southern public road',[72,.18,7],[0,-.19,31],mat('#454a49'),false);
for(let x=-31;x<32;x+=8) box(site,'road dashed marking',[3,.025,.12],[x,-.085,31],white,false);
box(site,'basketball court',[13,.12,17],[-23,-.16,17],mat('#777c7b'),false);
const courtLine=mat('#e5e4dc');
for(const x of [-29.2,-16.8]) box(site,'court sideline',[.07,.025,16], [x,-.085,17],courtLine,false);
for(const z of [9,25]) box(site,'court baseline',[12.4,.025,.07],[-23,-.085,z],courtLine,false);
const centerCircle=new THREE.Mesh(new THREE.TorusGeometry(2.2,.045,6,48),courtLine);centerCircle.rotation.x=Math.PI/2;centerCircle.position.set(-23,-.07,17);site.add(centerCircle);

// Church: L-shaped two-storey footprint. Coordinates: east +X, north -Z.
const church=new THREE.Group(); church.name='TKMC two-storey L-shaped church'; site.add(church);
const H=SITE.churchEnvelope.floorHeight, y0=0;
function wing(label,w,d,x,z){
  box(church,label+' ground floor',[w,H,d],[x,H/2+y0,z],wall);
  box(church,label+' upper floor',[w,H,d],[x,H*1.5+y0,z],wall);
  box(church,label+' roof slab',[w+.55,.22,d+.55],[x,H*2+.11+y0,z],roof);
  // Red sloped-looking roof fascia and eaves.
  box(church,label+' south fascia',[w+.5,.28,.22],[x,H*2-.02,z+d/2+.12],roofLight);
  box(church,label+' north fascia',[w+.5,.28,.22],[x,H*2-.02,z-d/2-.12],roofLight);
  box(church,label+' east fascia',[.22,.28,d+.5],[x+w/2+.12,H*2-.02,z],roofLight);
  box(church,label+' west fascia',[.22,.28,d+.5],[x-w/2-.12,H*2-.02,z],roofLight);
}
wing('South-facing wing',20,7,0,8.5);
wing('West return wing',7.5,17,-6.25,-3.5);
// Upper balcony along the visible south elevation.
box(church,'balcony slab',[17,.18,1.35],[0,H*2,4.55],wallShade);
box(church,'balcony front rail base',[17,.10,.10],[0,H*2+.72,3.92],metal);
for(let x=-8.1;x<=8.1;x+=.65) box(church,'balcony vertical baluster',[.055,.76,.055],[x,H*2+.38,3.92],metal);
box(church,'balcony top handrail',[17,.09,.12],[0,H*2+.79,3.92],metal);
for(let x=-7.6;x<=7.6;x+=2.8) box(church,'balcony support',[.12,.12,1.2],[x,H*2+.05,4.5],wallShade);

// Facade windows and doors: placed only on photographed elevations.
function windowUnit(parent,x,y,z,w=1.25,h=1.05,rot=0){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);
  box(g,'window dark reveal',[w+.16,h+.16,.12],[0,0,0],dark);
  box(g,'window glass',[w,h,.055],[0,0,.075],glass);
  box(g,'window sill',[w+.22,.09,.18],[0,-h/2-.08,.08],white);
  box(g,'window vertical mullion',[.055,h,.07],[0,0,.12],white);
  box(g,'window horizontal mullion',[w,.05,.07],[0,0,.12],white);
}
function doorUnit(parent,x,y,z,w=1,h=2.15,rot=0){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);
  box(g,'door frame',[w+.2,h+.18,.16],[0,0,0],wallShade);
  box(g,'brown door',[w,h,.07],[0,0,.10],mat('#684b38'));
  cylinder(g,'door handle',.035,.035,.06,[w*.34,0,.16],metal,8).rotation.z=Math.PI/2;
}
for(const x of [-7.4,-3.9,1.4,5.5]) windowUnit(church,x,1.8,12.08,1.35,1.0);
for(const x of [-6.7,-2.8,1.7,5.4]) windowUnit(church,x,H+1.8,12.08,1.35,1.0);
doorUnit(church,-.7,1.12,12.12,1.05,2.2);
for(const x of [-8.2,-4.5]) windowUnit(church,-10.08,1.8,x===-8.2?-8:1.2,1.25,1.0,Math.PI/2);
for(const x of [-8.2,-4.5]) windowUnit(church,-10.08,H+1.8,x===-8.2?-8:1.2,1.25,1.0,Math.PI/2);
// Cross on the roof, at the north-west return as visible in the photos.
box(church,'roof cross vertical',[.22,1.7,.22],[-7.4,H*2+.95,-10.2],white);
box(church,'roof cross horizontal',[1.15,.22,.22],[-7.4,H*2+1.18,-10.2],white);
// Entrance canopy / tent in courtyard.
const tent=new THREE.Group();tent.name='TKMC courtyard canopy';site.add(tent);
box(tent,'canopy fabric',[12,.16,6],[0,3.05,18],canopyMat);
for(const x of [-6,6]) for(const z of [15,21]) cylinder(tent,'canopy metal post',.055,.055,3,[x,1.5,z],metal,10);
for(const x of [-6,6]) {
  const beam=box(tent,'canopy side frame',[.08,.08,6],[x,3.0,18],metal);
}
box(tent,'canopy front valance',[12,.42,.12],[0,2.82,21],canopyMat);
function textTexture(text){
  const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle='#e9e6dd';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#202522';ctx.font='bold 82px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const signMat=new THREE.MeshBasicMaterial({map:textTexture('TKMC'),side:THREE.DoubleSide});
const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.4,1.15),signMat);sign.position.set(0,2.82,21.08);tent.add(sign);

// Gate/fence on south edge of courtyard, plus plant pots beside the gate.
function fenceRun(x1,x2,z){
  box(site,'low perimeter wall',[x2-x1,.65,.24],[(x1+x2)/2,.33,z],wallShade);
  for(let x=x1;x<=x2;x+=.35) box(site,'metal fence picket',[.045,1.25,.045],[x,1.0,z],metal);
  box(site,'fence top rail',[x2-x1,.08,.08],[(x1+x2)/2,1.62,z],metal);
}
fenceRun(-13,-7,25); fenceRun(1,13,25);
for(const x of [-7,1]) box(site,'gate masonry post',[.55,2.2,.55],[x,1.1,25],wallShade);
for(const x of [-6.5,-5.7,-4.9,-4.1,-3.3,-2.5,-1.7,-.9,.0]) box(site,'gate bars',[.055,1.45,.08],[x,1.05,25],metal);
function plant(x,z,s=1,seed=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);site.add(g);
  cylinder(g,'plant pot',.38,.48,.55,[0,.28,0],mat('#5c5145'),14);
  cylinder(g,'soil',.35,.35,.06,[0,.57,0],mat('#302d25'),14);
  cylinder(g,'plant stem',.055,.07,1.35,[0,1.25,0],mat('#5c6940'),8);
  for(let i=0;i<9;i++){
    const a=i*2.399+seed, r=.3+(i%3)*.12;
    const leaf=new THREE.Mesh(new THREE.SphereGeometry(.23,8,6),leafMats[i%3]);
    leaf.scale.set(.55,1.8,.32);leaf.position.set(Math.cos(a)*r,1.0+(i%4)*.32,Math.sin(a)*r);leaf.rotation.z=-Math.cos(a)*.65;leaf.castShadow=true;g.add(leaf);
  }
}
[-6.2,-4.8,-3.4,-2.0,-.6,.8,2.2].forEach((x,i)=>plant(x,23.3,.8+(i%3)*.12,i));
for(let i=0;i<34;i++){
  const x=-30+(i*17%61), z=-31+(i*23%62);
  if(x>-12&&x<12&&z>-14&&z<27) continue;
  const s=1.1+(i%4)*.38;
  cylinder(site,'tree trunk',.18*s,.24*s,2.5*s,[x,1.25*s,z],mat('#5c4c39'),8);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8*s,10,8),leafMats[i%3]);crown.position.set(x,3.0*s,z);crown.scale.set(1.0,1.15,.9);crown.castShadow=true;site.add(crown);
}
// A few context roofs are schematic blocks only, not asserted as surveyed structures.
for(const [x,z,w,d,c] of [[-28,-10,8,8,'#a45a45'],[23,-19,9,7,'#777b77'],[-29,1,7,8,'#9a5747'],[23,7,8,8,'#777b77'],[-27,28,8,7,'#a45a45']]){
  const m=mat(c);box(site,'schematic neighbouring roof',[w,.5,d],[x,2,z],m);
}
// North marker.
const marker=new THREE.Group();marker.position.set(23,0,-25);site.add(marker);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.55,2.0,4),mat('#f2eee3'));arrow.rotation.x=Math.PI;arrow.position.y=2.2;marker.add(arrow);
const n=document.createElement('canvas');n.width=128;n.height=128;const nc=n.getContext('2d');nc.fillStyle='#f5f0e7';nc.font='bold 76px Arial';nc.textAlign='center';nc.fillText('N',64,65);
const nt=new THREE.CanvasTexture(n);nt.colorSpace=THREE.SRGBColorSpace;
const ns=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));ns.position.y=4;marker.add(ns);

// Soft, restrained volumetric-style sun shafts.
const shaftMat=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.055,depthWrite:false,blending:THREE.AdditiveBlending});
for(let i=0;i<5;i++){const shaft=new THREE.Mesh(new THREE.ConeGeometry(2.4+i*.45,23,24,1,true),shaftMat);shaft.position.set(-17+i*3.2,14,-10+i*3);shaft.rotation.z=Math.PI/9;site.add(shaft);}

const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=10;controls.maxDistance=115;controls.target.set(0,3,7);\ncontrols.update();
const aerialPos=new THREE.Vector3(34,29,37), aerialTarget=new THREE.Vector3(0,3,7);
const groundPos=new THREE.Vector3(2.5,5.6,39), groundTarget=new THREE.Vector3(-1,4.2,3);
function moveCamera(pos,target){camera.position.copy(pos);controls.target.copy(target);controls.update();}
document.querySelector('#aerial').onclick=()=>{moveCamera(aerialPos,aerialTarget);setActive('aerial');};
document.querySelector('#ground').onclick=()=>{moveCamera(groundPos,groundTarget);setActive('ground');};
document.querySelector('#north').onclick=()=>{moveCamera(new THREE.Vector3(0,58,0.01),new THREE.Vector3(0,0,0));setActive('north');};
document.querySelector('#reset').onclick=()=>{moveCamera(aerialPos,aerialTarget);setActive('aerial');};
function setActive(id){document.querySelectorAll('.controls button').forEach(b=>b.classList.toggle('active',b.id===id));}
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);} animate();\n\n// Keep a readable diagnostic on-screen instead of silently showing an empty canvas.\naddEventListener('error', (event) => {\n  const panel = document.createElement('div');\n  panel.style.cssText = 'position:fixed;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);max-width:80vw;padding:16px 20px;border-radius:12px;background:#281d1b;color:#fff;font:13px/1.5 sans-serif;';\n  panel.textContent = '3D 렌더링 오류: ' + (event.message || '알 수 없는 오류');\n  document.body.appendChild(panel);\n});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
