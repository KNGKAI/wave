import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ECS } from './ecs.js';
import { createRenderer, createScene } from './scene.js';
import { Transform, PlayerInput, CameraRig } from './components.js';
import { InputSystem, MovementSystem, CameraSystem } from './systems.js';

const ecs = new ECS();
const { scene, camera, cube } = createScene();
const renderer = createRenderer();

const overlay = document.getElementById('overlay');
const crosshair = document.getElementById('crosshair');

const playerEntity = ecs.createEntity();
const playerAnchor = new THREE.Object3D();
playerAnchor.position.set(0, 0, 5);
scene.add(playerAnchor);

ecs.addComponent(playerEntity, new Transform(playerAnchor));
ecs.addComponent(playerEntity, new PlayerInput({ speed: 6 }));
ecs.addComponent(playerEntity, new CameraRig(camera));

const inputSystem = new InputSystem(renderer, { overlay, crosshair });
const movementSystem = new MovementSystem();
const cameraSystem = new CameraSystem();

const systems = [inputSystem, movementSystem, cameraSystem];

const clock = new THREE.Clock();

function update() {
  const dt = clock.getDelta();

  for (const system of systems) {
    system.update(ecs, dt);
  }

  if (cube) {
    cube.rotation.y += dt * 0.5;
    cube.rotation.x += dt * 0.2;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(update);
}

requestAnimationFrame(update);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
