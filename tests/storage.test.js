import { describe, it, expect, beforeEach } from "vitest";
import { createStorage, KEYS } from "../js/core/storage.js";
import { SEED_CLIENTS, SEED_FINANCES } from "../js/data/seed.js";

/** Implementação em memória da interface do localStorage. */
function memoryBackend() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe("createStorage", () => {
  let backend;
  let storage;

  beforeEach(() => {
    backend = memoryBackend();
    storage = createStorage(backend);
  });

  it("carrega os dados de demonstração só quando está vazio", () => {
    storage.seedDataIfEmpty();
    expect(storage.get(KEYS.clients)).toEqual(SEED_CLIENTS);
    expect(storage.get(KEYS.finances)).toEqual(SEED_FINANCES);

    storage.save(KEYS.clients, []);
    storage.seedDataIfEmpty();
    expect(storage.get(KEYS.clients)).toEqual([]);
  });

  it("add gera id e não altera o objeto recebido", () => {
    const input = { id: "", nome: "Novo" };
    const created = storage.add(KEYS.clients, input);
    expect(typeof created.id).toBe("number");
    expect(input.id).toBe("");
    expect(storage.get(KEYS.clients)).toEqual([created]);
  });

  it("update preserva o id original mesmo recebendo id como string", () => {
    storage.save(KEYS.clients, [{ id: 7, nome: "A", status: "Ativo" }]);
    storage.update(KEYS.clients, "7", { id: "7", nome: "B" });
    expect(storage.get(KEYS.clients)).toEqual([
      { id: 7, nome: "B", status: "Ativo" },
    ]);
  });

  it("delete remove pelo id", () => {
    storage.save(KEYS.clients, [{ id: 1 }, { id: 2 }]);
    storage.delete(KEYS.clients, "1");
    expect(storage.get(KEYS.clients)).toEqual([{ id: 2 }]);
  });

  it("retorna lista vazia se o JSON salvo estiver corrompido", () => {
    backend.setItem(KEYS.clients, "{quebrado");
    expect(storage.get(KEYS.clients)).toEqual([]);
  });

  it("reset restaura os dados de demonstração", () => {
    storage.save(KEYS.finances, []);
    storage.reset();
    expect(storage.get(KEYS.finances)).toEqual(SEED_FINANCES);
  });

  it("preferências usam valor padrão quando não definidas", () => {
    expect(storage.getPref(KEYS.currency, "BRL")).toBe("BRL");
    storage.setPref(KEYS.currency, "USD");
    expect(storage.getPref(KEYS.currency, "BRL")).toBe("USD");
  });
});
