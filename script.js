/* ── CURSOR ── */
const cursor = document.getElementById('cursor');
const ring   = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top  = my + 'px';
});

function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) *.12;
  ring.style.left = (rx - 18) + 'px';
  ring.style.top  = (ry - 18) + 'px';
  requestAnimationFrame(animRing);
}
animRing();

document.querySelectorAll('a,button,.menu-card,.service-card,.testi-card').forEach(el => {
  el.addEventListener('mouseenter', () => { cursor.style.width = '20px'; cursor.style.height = '20px'; });
  el.addEventListener('mouseleave', () => { cursor.style.width = '12px'; cursor.style.height = '12px'; });
});

/* ── THREE.JS BACKGROUND ── */
const canvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene  = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.z = 30;

// Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambient);
const point1 = new THREE.PointLight(0xE8460A, 2, 60);
point1.position.set(-10, 10, 10);
scene.add(point1);
const point2 = new THREE.PointLight(0xD4A017, 1.5, 60);
point2.position.set(10, -10, 5);
scene.add(point2);

// Floating geometries
const meshes = [];
const geos = [
  new THREE.IcosahedronGeometry(1.2, 0),
  new THREE.OctahedronGeometry(1, 0),
  new THREE.TetrahedronGeometry(1.1, 0),
  new THREE.BoxGeometry(1.4, 1.4, 1.4),
  new THREE.IcosahedronGeometry(0.8, 1),
];
const mat1 = new THREE.MeshPhongMaterial({ color: 0xE8460A, wireframe: true, transparent: true, opacity: 0.18 });
const mat2 = new THREE.MeshPhongMaterial({ color: 0xD4A017, wireframe: true, transparent: true, opacity: 0.15 });
const mat3 = new THREE.MeshPhongMaterial({ color: 0x8B3A1A, wireframe: true, transparent: true, opacity: 0.12 });
const mats = [mat1, mat2, mat3];

for (let i = 0; i < 22; i++) {
  const geo  = geos[Math.floor(Math.random() * geos.length)];
  const mat  = mats[Math.floor(Math.random() * mats.length)];
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(
    (Math.random() - 0.5) * 60,
    (Math.random() - 0.5) * 60,
    (Math.random() - 0.5) * 20 - 10
  );
  const s = 0.4 + Math.random() * 1.8;
  mesh.scale.setScalar(s);
  mesh.userData = {
    rx: (Math.random() - 0.5) * 0.006,
    ry: (Math.random() - 0.5) * 0.006,
    rz: (Math.random() - 0.5) * 0.004,
    fy: (Math.random() - 0.5) * 0.003,
    t:  Math.random() * Math.PI * 2,
    speed: 0.3 + Math.random() * 0.7,
  };
  scene.add(mesh);
  meshes.push(mesh);
}

// Particle field
const pGeo = new THREE.BufferGeometry();
const pCount = 600;
const positions = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  positions[i*3]   = (Math.random()-0.5)*80;
  positions[i*3+1] = (Math.random()-0.5)*80;
  positions[i*3+2] = (Math.random()-0.5)*30 - 5;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const pMat = new THREE.PointsMaterial({ color: 0xD4A017, size: 0.08, transparent: true, opacity: 0.5 });
scene.add(new THREE.Points(pGeo, pMat));

// Mouse parallax
let targetX = 0, targetY = 0;
document.addEventListener('mousemove', e => {
  targetX = (e.clientX / window.innerWidth  - 0.5) * 4;
  targetY = (e.clientY / window.innerHeight - 0.5) * 4;
});

let t = 0;
function animate() {
  requestAnimationFrame(animate);
  t += 0.008;

  meshes.forEach(m => {
    m.rotation.x += m.userData.rx;
    m.rotation.y += m.userData.ry;
    m.rotation.z += m.userData.rz;
    m.position.y += Math.sin(t * m.userData.speed + m.userData.t) * 0.003;
  });

  camera.position.x += (targetX - camera.position.x) * 0.03;
  camera.position.y += (-targetY - camera.position.y) * 0.03;
  camera.lookAt(scene.position);

  point1.position.x = Math.sin(t * 0.5) * 15;
  point1.position.y = Math.cos(t * 0.4) * 12;

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ── 3D CARD MOUSE TILT ── */
document.getElementById('card-main').addEventListener('mousemove', e => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width  - 0.5;
  const y = (e.clientY - rect.top)  / rect.height - 0.5;
  e.currentTarget.style.transform = `rotateY(${x*20}deg) rotateX(${-y*20}deg) scale(1.04)`;
});
document.getElementById('card-main').addEventListener('mouseleave', e => {
  e.currentTarget.style.transform = 'rotateY(-5deg) rotateX(3deg)';
});

/* ── SCROLL REVEAL ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ── FORM ── */
function handleForm(e) {
  e.preventDefault();
  e.target.style.display = 'none';
  document.getElementById('form-success').style.display = 'block';
}

/* ── PARALLAX HERO ── */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const hero = document.getElementById('hero');
  if (y < window.innerHeight) {
    hero.style.transform = `translateY(${y * 0.25}px)`;
  }
});