// C2-PLAN-QUELLEN 1222 — le mot au milieu d'un dessin vide (module pur ; voir grund.js, clé fix:planspiel_innen_grund_1222).
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
/** Le mot court au milieu du dessin quand rien n'est dessiné. `namen` : les sources des objets de ce dessin. null = pas de motif joint (AUS). */
export function leerKurz(I, namen) {
  if (!istObj(I) || !istObj(I.quellenGrund)) return null;
  const st = istObj(I.stand) && istObj(I.stand.quellen) ? I.stand.quellen : null, ng = (Array.isArray(I.nichtGelesen) ? I.nichtGelesen : []).map((n) => n && n.id);
  const qs = Array.isArray(namen) ? namen : Object.keys(I.quellenGrund);
  const offen = qs.filter((n) => ng.includes(n) ? I.quellenGrund[n]?.zustand !== "gehalten" : !st ? false : Object.prototype.hasOwnProperty.call(st, n) ? st[n] !== "gelesen" : Array.isArray(namen));
  if (!offen.length) return "Noch nichts erfasst.";
  const z = new Set(offen.map((n) => (I.quellenGrund[n] || {}).zustand || "nicht_gelesen"));
  if (offen.length < qs.length) return z.has("nicht_gelesen") ? "Nicht alles gelesen." : "Noch nichts erfasst.";
  if (z.size === 1 && z.has("kein_recht")) return "Kein Recht für dein Profil.";
  if (z.size === 1 && z.has("keine_quelle")) return "Noch nicht in der App.";
  return "Nicht gelesen.";
}

