export const localStore = {
  get(key, fallback = []) {
    try { return JSON.parse(localStorage.getItem(`sukoon:${key}`) || "null") ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(`sukoon:${key}`, JSON.stringify(value)); },
  uid() { return `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; }
};