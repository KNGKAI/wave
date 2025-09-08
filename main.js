import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ECS, Transform, Velocity } from './ecs.js';

const ecs = new ECS();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Cube entity
const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshNormalMaterial();
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

const cubeEntity = ecs.createEntity();
ecs.addComponent(cubeEntity, new Transform(cube));
ecs.addComponent(cubeEntity, new Velocity());

camera.position.z = 5;

// Input handling
const input = { forward: false, back: false, left: false, right: false };
window.addEventListener('keydown', (e) => {
  switch (e.code) {
    case 'ArrowUp':
    case 'KeyW':
      input.forward = true;
      break;
    case 'ArrowDown':
    case 'KeyS':
      input.back = true;
      break;
    case 'ArrowLeft':
    case 'KeyA':
      input.left = true;
      break;
    case 'ArrowRight':
    case 'KeyD':
      input.right = true;
      break;
  }
});
window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'ArrowUp':
    case 'KeyW':
      input.forward = false;
      break;
    case 'ArrowDown':
    case 'KeyS':
      input.back = false;
      break;
    case 'ArrowLeft':
    case 'KeyA':
      input.left = false;
      break;
    case 'ArrowRight':
    case 'KeyD':
      input.right = false;
      break;
  }
});

function inputSystem() {
  const speed = 2;
  for (const entity of ecs.getEntitiesWith('Velocity')) {
    const vel = ecs.getComponent(entity, 'Velocity');
    vel.vx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * speed;
    vel.vz = ((input.back ? 1 : 0) - (input.forward ? 1 : 0)) * speed;
  }
}

let lastTime = performance.now();
function update(time) {
  const dt = (time - lastTime) / 1000;
  lastTime = time;

  inputSystem();

  for (const entity of ecs.getEntitiesWith('Transform', 'Velocity')) {
    const transform = ecs.getComponent(entity, 'Transform');
    const vel = ecs.getComponent(entity, 'Velocity');
    transform.object.position.x += vel.vx * dt;
    transform.object.position.z += vel.vz * dt;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(update);
}
requestAnimationFrame(update);

