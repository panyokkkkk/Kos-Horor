import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#game');
const dayEl = document.querySelector('#day');
const itemsEl = document.querySelector('#items');
const statusEl = document.querySelector('#status');
const messageEl = document.querySelector('#message');
const startScreen = document.querySelector('#start-screen');
const endScreen = document.querySelector('#end-screen');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080c12);
scene.fog = new THREE.Fog(0x080c12, 10, 34);

const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1.65, 8);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x91a6bd, 0x21170f, 0.45));
const ambient = new THREE.AmbientLight(0x667080, 0.22); scene.add(ambient);
const mainLight = new THREE.PointLight(0xffd3a0, 34, 27, 2);
mainLight.position.set(0, 3.3, 1); mainLight.castShadow = true; scene.add(mainLight);

const mats = {
  floor: new THREE.MeshStandardMaterial({ color: 0x393a35, roughness: 1 }),
  wall: new THREE.MeshStandardMaterial({ color: 0x77746a, roughness: 1 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 1 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x65452f, roughness: .9 }),
  door: new THREE.MeshStandardMaterial({ color: 0x493326, roughness: .85 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x777e83, metalness: .55, roughness: .4 }),
  red: new THREE.MeshStandardMaterial({ color: 0x8b2720, roughness: .8 }),
  item: new THREE.MeshStandardMaterial({ color: 0xe0b64e, emissive: 0x5a3100, emissiveIntensity: .7 }),
};

function box(x,y,z,w,h,d,mat, cast=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
}

// Bangunan utama: lorong panjang dengan kamar di kiri-kanan.
box(0,-.18,0,14,.35,26,mats.floor,false);
box(0,3.25,0,14,.3,26,mats.dark,false);
box(-7,1.5,0,.35,3,26,mats.wall);
box(7,1.5,0,.35,3,26,mats.wall);
box(0,1.5,-13,14,3,.35,mats.wall);
box(0,1.5,13,14,3,.35,mats.wall);

// Pembatas kamar, sisakan bukaan pintu di beberapa posisi.
for (const z of [-8,-2,4,10]) {
  box(-4.6,1.5,z,4.8,3,.28,mats.wall);
  box(4.6,1.5,z,4.8,3,.28,mats.wall);
  // pintu kamar dekoratif
  box(-2.0,1.15,z+.23,1.15,2.3,.12,mats.door);
  box(2.0,1.15,z+.23,1.15,2.3,.12,mats.door);
}
// Partisi ujung lorong dan gerbang keluar.
box(0,1.5,-12.8,3.7,3,.3,mats.wall);
const exitDoor = box(0,1.35,-12.55,2.2,2.7,.2,mats.red);
const exitFrame = box(0,2.85,-12.5,2.6,.18,.35,mats.dark);

// Kamar sederhana: ranjang, meja, lemari.
for (const z of [-8,-2,4,10]) {
  for (const x of [-5.4,5.4]) {
    box(x,0.38,z+1.5,2.2,.35,2.8,mats.wood);
    box(x,0.62,z+1.5,1.95,.18,2.5,new THREE.MeshStandardMaterial({color:0x8a8174}));
    box(x + (x<0?.8:-.8),.75,z-1.0,.8,1.5,.8,mats.wood);
  }
}
// Lampu lorong dan noda dekorasi.
for (const z of [-10,-5,0,5,10]) {
  const lamp = new THREE.PointLight(0xffd39a, 8, 7, 2);
  lamp.position.set(0,2.8,z); scene.add(lamp);
  box(0,3.02,z,1.0,.08,.45,new THREE.MeshStandardMaterial({color:0xd5c7a4, emissive:0x5b4623, emissiveIntensity:.5}),false);
}
for (let i=0;i<18;i++) {
  const x = (i%2 ? 1 : -1) * (5.7 + (i%3)*.25);
  const z = -10 + i*1.15;
  box(x,.015,z,.25,.02,.45,mats.dark,false);
}

// Item yang harus dikumpulkan.
const pickups = [];
function makePickup(name, x,z, shape='box') {
  const geo = shape === 'key' ? new THREE.TorusGeometry(.18,.045,8,18) : new THREE.BoxGeometry(.28,.28,.28);
  const mesh = new THREE.Mesh(geo,mats.item); mesh.position.set(x,.65,z); mesh.castShadow=true; scene.add(mesh);
  if(shape==='key') { const stem = new THREE.Mesh(new THREE.BoxGeometry(.06,.3,.06),mats.item); stem.position.set(x,.65,z+.2); mesh.add(stem); }
  pickups.push({name,mesh,got:false});
}
makePickup('KUNCI GERBANG',-5.3,-7,'key');
makePickup('KARTU AKSES',5.2,1);
makePickup('SEKREWENG',-5.2,8);

// Penjaga kos: badan + kepala sederhana.
const enemy = new THREE.Group(); scene.add(enemy);
const body = new THREE.Mesh(new THREE.BoxGeometry(.72,1.15,.45),new THREE.MeshStandardMaterial({color:0x342b2b}));
body.position.y=.95; body.castShadow=true; enemy.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(.34,14,12),new THREE.MeshStandardMaterial({color:0xb59b83}));
head.position.y=1.72; head.castShadow=true; enemy.add(head);
const eyeMat = new THREE.MeshBasicMaterial({color:0xff2a16});
for (const x of [-.12,.12]) { const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),eyeMat); eye.position.set(x,1.76,-.29); enemy.add(eye); }
enemy.position.set(0,0,-5);
const enemyLight = new THREE.PointLight(0xaa180d,2,3); enemyLight.position.set(0,1.7,-.4); enemy.add(enemyLight);

const keys = {};
let started=false, locked=false, day=1, caughtCooldown=0, gameOver=false;
let collected=0, yaw=0, pitch=0, running=false, messageTimer=0;
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const moveDir = new THREE.Vector3();
const colliders = [
  new THREE.Box3(new THREE.Vector3(-7.2,-.2,-13.2),new THREE.Vector3(-6.8,3,13.2)),
  new THREE.Box3(new THREE.Vector3(6.8,-.2,-13.2),new THREE.Vector3(7.2,3,13.2)),
  new THREE.Box3(new THREE.Vector3(-7,-.2,12.8),new THREE.Vector3(7,3,13.2)),
  new THREE.Box3(new THREE.Vector3(-7,-.2,-13.2),new THREE.Vector3(-1.85,3,-12.8)),
  new THREE.Box3(new THREE.Vector3(1.85,-.2,-13.2),new THREE.Vector3(7,3,-12.8)),
];
function showMessage(text, duration=2200) {
  messageEl.textContent=text; messageEl.classList.add('show'); messageTimer=duration/1000;
}
function updateHud() { dayEl.textContent=`${day} / 5`; itemsEl.textContent=`${collected} / 3`; statusEl.textContent=collected===3?'Cari gerbang!':'Cari 3 benda'; }
function finish(win) {
  gameOver=true; document.exitPointerLock?.();
  document.querySelector('#end-eyebrow').textContent=win?'BERHASIL KABUR':'KETANGKAP';
  document.querySelector('#end-title').textContent=win?'KAMU KABUR!':'KAMU TERTANGKAP';
  document.querySelector('#end-text').textContent=win?'Kamu berhasil keluar dari kos tua. Semoga tidak pernah kembali.':'Penjaga kos menemukanmu. Hari berikutnya dimulai, tapi kali ini dia semakin waspada.';
  endScreen.classList.remove('hidden');
}
function resetDay() {
  day++; updateHud(); camera.position.set(0,1.65,8); enemy.position.set(0,0,-5);
  caughtCooldown=2; showMessage(`Hari ${day}. Dia makin waspada...`,2500);
  if(day>5) finish(false);
}
function tryMove(dx,dz) {
  const next = camera.position.clone(); next.x += dx; next.z += dz;
  next.x = THREE.MathUtils.clamp(next.x,-6.35,6.35);
  next.z = THREE.MathUtils.clamp(next.z,-12.2,12.2);
  // Collision dengan furnitur besar dan dinding luar.
  const p = new THREE.Vector3(next.x,0.8,next.z);
  let blocked=false;
  for (const b of colliders) if(b.containsPoint(p)) blocked=true;
  // Pintu keluar hanya bisa dilewati saat semua item terkumpul.
  if(next.z < -11.95 && collected<3) { blocked=true; }
  if(!blocked) camera.position.copy(next);
}
function interact() {
  if(!started || gameOver) return;
  let nearest=null, dist=2.2;
  for(const p of pickups) if(!p.got) {
    const d=camera.position.distanceTo(p.mesh.position);
    if(d<dist){dist=d;nearest=p;}
  }
  if(nearest) {
    nearest.got=true; nearest.mesh.visible=false; collected++; updateHud();
    showMessage(`${nearest.name} ditemukan!`,1800);
    return;
  }
  const exitDist=camera.position.distanceTo(new THREE.Vector3(0,1,-12.3));
  if(exitDist<2.8) {
    if(collected===3) finish(true);
    else showMessage(`Gerbang terkunci. Benda kurang: ${3-collected}`,1800);
  } else showMessage('Tidak ada yang bisa digunakan di sini.',1000);
}

function onMouseMove(e) {
  if(!locked || gameOver) return;
  yaw -= e.movementX * .0022;
  pitch -= e.movementY * .0022;
  pitch = THREE.MathUtils.clamp(pitch,-1.15,1.15);
  camera.rotation.order='YXZ'; camera.rotation.y=yaw; camera.rotation.x=pitch;
}
document.addEventListener('mousemove',onMouseMove);
renderer.domElement.addEventListener('click',()=>{ if(started && !locked && !gameOver) renderer.domElement.requestPointerLock?.(); });
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='KeyE') interact();
  if(e.code==='Escape' && started && !gameOver && !locked) showMessage('Klik layar untuk melanjutkan.',1500);
});
document.addEventListener('keyup',e=>keys[e.code]=false);

document.querySelector('#start-button').addEventListener('click',()=>{
  started=true; startScreen.classList.add('hidden'); showMessage('Cari 3 benda. Jangan berisik!',2500);
  renderer.domElement.requestPointerLock?.();
});
document.querySelector('#restart-button').addEventListener('click',()=>location.reload());

// Kontrol sentuh sederhana untuk perangkat mobile.
const touchMoves={};
document.querySelectorAll('[data-move]').forEach(btn=>{
  const dir=btn.dataset.move;
  btn.addEventListener('touchstart',e=>{e.preventDefault();touchMoves[dir]=true;},{passive:false});
  ['touchend','touchcancel'].forEach(ev=>btn.addEventListener(ev,e=>{e.preventDefault();touchMoves[dir]=false;},{passive:false}));
});
document.querySelector('#mobile-use').addEventListener('click',interact);
document.querySelector('#mobile-run').addEventListener('touchstart',()=>running=true);
document.querySelector('#mobile-run').addEventListener('touchend',()=>running=false);
let touchX=null,touchY=null;
renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length===1){touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;}},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{
  if(e.touches.length===1 && touchX!==null && started){
    const t=e.touches[0], dx=t.clientX-touchX, dy=t.clientY-touchY;
    yaw-=dx*.004; pitch=THREE.MathUtils.clamp(pitch-dy*.004,-1.1,1.1);
    camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
    touchX=t.clientX;touchY=t.clientY;
  }
},{passive:true});
renderer.domElement.addEventListener('touchend',()=>{touchX=null;touchY=null;});

function update(dt) {
  if(!started || gameOver) return;
  if(messageTimer>0){messageTimer-=dt;if(messageTimer<=0)messageEl.classList.remove('show');}
  const isRunning=keys.ShiftLeft||keys.ShiftRight||running;
  const speed=isRunning?4.7:2.7;
  camera.getWorldDirection(forward); forward.y=0; forward.normalize();
  right.set(forward.z,0,-forward.x);
  moveDir.set(0,0,0);
  if(keys.KeyW||keys.ArrowUp||touchMoves.forward) moveDir.add(forward);
  if(keys.KeyS||keys.ArrowDown||touchMoves.back) moveDir.sub(forward);
  if(keys.KeyD||keys.ArrowRight||touchMoves.right) moveDir.add(right);
  if(keys.KeyA||keys.ArrowLeft||touchMoves.left) moveDir.sub(right);
  if(moveDir.lengthSq()>0){moveDir.normalize().multiplyScalar(speed*dt);tryMove(moveDir.x,moveDir.z);}

  // Penjaga bergerak menuju pemain; berlari membuat radius deteksi lebih besar.
  const toPlayer=new THREE.Vector3(camera.position.x-enemy.position.x,0,camera.position.z-enemy.position.z);
  const distance=toPlayer.length();
  const detection=isRunning?13:9;
  if(distance<detection && caughtCooldown<=0) {
    toPlayer.normalize();
    const chaseSpeed=day===1?1.35:1.55+day*.12;
    enemy.position.addScaledVector(toPlayer,chaseSpeed*dt);
    enemy.rotation.y=Math.atan2(toPlayer.x,toPlayer.z);
  } else {
    enemy.position.x=Math.sin(performance.now()*.00045)*2.5;
    enemy.position.z=-5+Math.cos(performance.now()*.0003)*1.5;
  }
  enemy.position.x=THREE.MathUtils.clamp(enemy.position.x,-5.8,5.8);
  enemy.position.z=THREE.MathUtils.clamp(enemy.position.z,-11.5,11.5);
  if(caughtCooldown>0) caughtCooldown-=dt;
  if(distance<1.15 && caughtCooldown<=0) resetDay();

  // Benda berkilau lembut agar mudah ditemukan.
  pickups.forEach((p,i)=>{if(!p.got){p.mesh.rotation.y+=dt*1.5;p.mesh.position.y=.65+Math.sin(performance.now()*.002+i)*.08;}});
}
function animate() {
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  update(dt);
  renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
});
updateHud();
