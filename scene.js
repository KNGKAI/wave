import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function createRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.prepend(renderer.domElement);
  return renderer;
}

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0d12);

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  const hemiLight = new THREE.HemisphereLight(0xf0f4ff, 0x1b2131, 0.6);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  dirLight.shadow.bias = -0.0005;
  dirLight.shadow.mapSize.set(2048, 2048);
  scene.add(dirLight);

  const planeGeo = new THREE.PlaneGeometry(200, 200);
  const planeMat = new THREE.MeshStandardMaterial({ color: 0x202633 });
  const ground = new THREE.Mesh(planeGeo, planeMat);
  ground.receiveShadow = true;
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const grid = new THREE.GridHelper(200, 80, 0x3b82f6, 0x1f2937);
  grid.position.y = 0.01;
  scene.add(grid);

  const boxGeo = new THREE.BoxGeometry(2, 2, 2);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.2, roughness: 0.4 });
  const cube = new THREE.Mesh(boxGeo, boxMat);
  cube.position.set(0, 1, -5);
  cube.castShadow = true;
  cube.receiveShadow = true;
  scene.add(cube);

  const ambientParticles = createAmbientParticles();
  scene.add(ambientParticles);

  return { scene, camera, cube };
}

function createAmbientParticles() {
  const particleCount = 600;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i += 1) {
    const stride = i * 3;
    positions[stride] = (Math.random() - 0.5) * 180;
    positions[stride + 1] = Math.random() * 40 + 5;
    positions[stride + 2] = (Math.random() - 0.5) * 180;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x6ee7ff,
    size: 0.4,
    transparent: true,
    opacity: 0.6,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'ambient-particles';
  return points;
}
