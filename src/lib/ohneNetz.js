// Dans un Worker de calcul, ce fichier tient la place de supabase.js (scripts/lib/worker-ohne-netz.mjs) : rien n'y part vers le serveur.
export const supabase = new Proxy({}, { get(_, name) { if (typeof name === "symbol" || name === "then") return undefined; throw new Error("kein Netz im Worker"); } });
export default supabase;
