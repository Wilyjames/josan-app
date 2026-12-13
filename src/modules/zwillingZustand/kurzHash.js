// Z1-HF4 (13.12.2026) : sortie d'assistenten.js À L'IDENTIQUE — conceptReste/objekte.js (Regler) n'en lit que cette empreinte ;
// en tirant assistenten.js il entrait dans le cycle zustand → objekte → assistenten → zustand (banc-garde zwilling-keine-zyklen-1213).
/** Empreinte courte, stable, [0-9a-f]{16} (FNV-1a 32 bits, deux passes) : un identifiant sûr pour le serveur. */
export function kurzHash(s) {
  const t = String(s == null ? "" : s);
  const fnv = (seed) => {
    let h = seed >>> 0;
    for (let i = 0; i < t.length; i += 1) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(16).padStart(8, "0");
  };
  return fnv(2166136261) + fnv(374761393);
}
