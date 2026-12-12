/**
 * Barramento de eventos mínimo para desacoplar os módulos.
 * Qualquer módulo que altere dados emite "data-changed";
 * o App escuta e re-renderiza o que estiver visível.
 */
const DATA_CHANGED = "nexa:data-changed";

export function emitDataChanged() {
  document.dispatchEvent(new CustomEvent(DATA_CHANGED));
}

export function onDataChanged(handler) {
  document.addEventListener(DATA_CHANGED, handler);
}
