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

  destroyEntity(entity) {
    if (!this.entities.has(entity)) {
      return;
    }

    for (const [, store] of this.components) {
      store.delete(entity);
    }

    this.entities.delete(entity);
  }

  addComponent(entity, component) {
    const type = component.constructor.name;
    let store = this.components.get(type);
    if (!store) {
      store = new Map();
      this.components.set(type, store);
    }

    store.set(entity, component);
  }

  removeComponent(entity, type) {
    const store = this.components.get(type);
    if (store) {
      store.delete(entity);
    }
  }

  getComponent(entity, type) {
    return this.components.get(type)?.get(entity);
  }

  hasComponent(entity, type) {
    return this.components.get(type)?.has(entity) ?? false;
  }

  getEntitiesWith(...types) {
    return [...this.entities].filter(entity =>
      types.every(type => this.components.get(type)?.has(entity))
    );
  }
}
