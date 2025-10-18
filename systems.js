import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export class InputSystem {
  constructor(renderer, { overlay, crosshair } = {}) {
    this.renderer = renderer;
    this.keyState = new Map();
    this.isPointerLocked = false;
    this.overlay = overlay;
    this.crosshair = crosshair;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handlePointerLockChange = this.handlePointerLockChange.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.addEventListener('click', () => {
      canvas.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);

    this.handlePointerLockChange();
  }

  handlePointerLockChange() {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (this.overlay) {
      this.overlay.classList.toggle('hidden', this.isPointerLocked);
    }
    if (this.crosshair) {
      this.crosshair.style.opacity = this.isPointerLocked ? '1' : '0';
    }
  }

  handleKeyDown(event) {
    if (event.code === 'Escape' && document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.keyState.set(event.code, true);
  }

  handleKeyUp(event) {
    this.keyState.set(event.code, false);
  }

  handleMouseMove(event) {
    if (!this.isPointerLocked) {
      return;
    }

    this.lastMovementX = event.movementX || 0;
    this.lastMovementY = event.movementY || 0;
  }

  update(ecs, dt) {
    const forwardKeys = ['KeyW', 'ArrowUp'];
    const backwardKeys = ['KeyS', 'ArrowDown'];
    const leftKeys = ['KeyA', 'ArrowLeft'];
    const rightKeys = ['KeyD', 'ArrowRight'];

    for (const entity of ecs.getEntitiesWith('PlayerInput')) {
      const input = ecs.getComponent(entity, 'PlayerInput');
      input.pointerLocked = this.isPointerLocked;

      input.moveForward = (forwardKeys.some(k => this.keyState.get(k)) ? 1 : 0) -
        (backwardKeys.some(k => this.keyState.get(k)) ? 1 : 0);
      input.moveRight = (rightKeys.some(k => this.keyState.get(k)) ? 1 : 0) -
        (leftKeys.some(k => this.keyState.get(k)) ? 1 : 0);

      if (this.isPointerLocked) {
        const deltaYaw = (this.lastMovementX || 0) * input.sensitivity;
        const deltaPitch = (this.lastMovementY || 0) * input.sensitivity;
        input.yaw -= deltaYaw;
        input.pitch = THREE.MathUtils.clamp(input.pitch - deltaPitch, input.minPitch, input.maxPitch);
      }
    }

    this.lastMovementX = 0;
    this.lastMovementY = 0;
  }
}

export class MovementSystem {
  constructor() {
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.movement = new THREE.Vector3();
  }

  update(ecs, dt) {
    for (const entity of ecs.getEntitiesWith('Transform', 'PlayerInput')) {
      const transform = ecs.getComponent(entity, 'Transform');
      const input = ecs.getComponent(entity, 'PlayerInput');

      this.forward.set(Math.sin(input.yaw), 0, Math.cos(input.yaw));
      this.right.set(Math.cos(input.yaw), 0, -Math.sin(input.yaw));

      this.movement.copy(this.forward).multiplyScalar(input.moveForward)
        .addScaledVector(this.right, input.moveRight);

      if (this.movement.lengthSq() > 0) {
        this.movement.normalize();
      }

      transform.object.position.addScaledVector(this.movement, input.speed * dt);
    }
  }
}

export class CameraSystem {
  constructor() {
    this.yawQuaternion = new THREE.Quaternion();
    this.pitchQuaternion = new THREE.Quaternion();
    this.orientation = new THREE.Quaternion();
    this.euler = new THREE.Euler();
  }

  update(ecs) {
    for (const entity of ecs.getEntitiesWith('Transform', 'PlayerInput', 'CameraRig')) {
      const transform = ecs.getComponent(entity, 'Transform');
      const input = ecs.getComponent(entity, 'PlayerInput');
      const { camera } = ecs.getComponent(entity, 'CameraRig');

      camera.position.copy(transform.object.position);
      camera.position.y += input.height;

      this.euler.set(input.pitch, input.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(this.euler);
    }
  }
}
