export class ECS {
  constructor() {
    this.nextId = 0;
    this.entities = new Set();
    this.components = new Map();
  }

  createEntity() {
    const id = this.nextId++;
    this.entities.add(id);
    return id;
  }

  addComponent(entity, component) {
    const type = component.constructor.name;
    let map = this.components.get(type);
    if (!map) {
      map = new Map();
      this.components.set(type, map);
    }
    map.set(entity, component);
  }

  getComponent(entity, type) {
    return this.components.get(type)?.get(entity);
  }

  getEntitiesWith(...types) {
    return [...this.entities].filter(entity =>
      types.every(t => this.components.get(t)?.has(entity))
    );
  }
}

export class Transform {
  constructor(object) {
    this.object = object;
  }
}

export class Velocity {
  constructor(vx = 0, vy = 0, vz = 0) {
    this.vx = vx;
    this.vy = vy;
    this.vz = vz;
  }
}
