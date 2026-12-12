/* --- STORAGE: camada de persistência sobre o localStorage --- */
import { SEED_CLIENTS, SEED_FINANCES } from "../data/seed.js";

export const KEYS = {
  clients: "nexa_clients",
  finances: "nexa_finances",
  theme: "nexa_theme",
  currency: "nexa_currency",
};

/**
 * Cria a camada de dados sobre qualquer objeto com a interface do
 * localStorage (getItem/setItem/removeItem). Nos testes usamos um fake.
 */
export function createStorage(backend) {
  return {
    seedDataIfEmpty() {
      if (!backend.getItem(KEYS.clients)) this.save(KEYS.clients, SEED_CLIENTS);
      if (!backend.getItem(KEYS.finances))
        this.save(KEYS.finances, SEED_FINANCES);
    },
    reset() {
      backend.removeItem(KEYS.clients);
      backend.removeItem(KEYS.finances);
      this.seedDataIfEmpty();
    },
    get(key) {
      try {
        return JSON.parse(backend.getItem(key)) || [];
      } catch {
        return []; // dado corrompido não deve derrubar o app
      }
    },
    save(key, data) {
      backend.setItem(key, JSON.stringify(data));
    },
    add(key, item) {
      const data = this.get(key);
      const newItem = { ...item, id: Date.now() };
      data.push(newItem);
      this.save(key, data);
      return newItem;
    },
    update(key, id, changes) {
      const data = this.get(key).map((item) =>
        String(item.id) === String(id)
          ? { ...item, ...changes, id: item.id }
          : item,
      );
      this.save(key, data);
    },
    delete(key, id) {
      this.save(
        key,
        this.get(key).filter((item) => String(item.id) !== String(id)),
      );
    },
    getPref(key, fallback) {
      return backend.getItem(key) || fallback;
    },
    setPref(key, value) {
      backend.setItem(key, value);
    },
  };
}

export const Storage = createStorage(globalThis.localStorage);
