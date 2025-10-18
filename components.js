export class Transform {
  constructor(object) {
    this.object = object;
  }
}

export class PlayerInput {
  constructor({ speed = 5, height = 1.6, sensitivity = 0.0025 } = {}) {
    this.speed = speed;
    this.height = height;
    this.sensitivity = sensitivity;
    this.moveForward = 0;
    this.moveRight = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.minPitch = -Math.PI / 2 + 0.05;
    this.maxPitch = Math.PI / 2 - 0.05;
    this.pointerLocked = false;
  }
}

export class CameraRig {
  constructor(camera) {
    this.camera = camera;
  }
}
