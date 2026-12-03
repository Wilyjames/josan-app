// ============================================================
//  ZWILLING · LES MESURES EN MOTS SIMPLES (M9, 03.12, lot M ; clé zwilling:messung_1203). Pur : la réponse de netz_messung()
//  (des nombres) → une phrase et quelques lignes pour la carte compacte du Cockpit. Des fonctions, jamais une personne.
//  Une réponse illisible (erreur, forme inconnue) → null : la carte dit « nicht gelesen », jamais « tout va bien ».
// ============================================================
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const ganz = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const name = (funktionen, id) => (Array.isArray(funktionen) ? funktionen.find((f) => f && f.id === id) : null)?.name || id || "ohne Funktion";
const wt = (n) => (n === 1 ? "1 Werktag" : `${n} Werktagen`);

export const MESSUNG_TEXT = Object.freeze({
  titel: "So läuft es",
  was: "Gemessen an den Schritten, die das Netz verfolgt hat.",
  nicht_gelesen: "Die Messung konnte nicht gelesen werden.",
});

/** Prozent (ganze Zahl) oder null, wenn nichts eine Frist hatte. */
export function anteil(im, mit) {
  const a = ganz(im); const b = ganz(mit);
  return a === null || !b ? null : Math.round((a / b) * 100);
}

/** → { satz, zeilen: [{ text, art }] } | null */
export function messungSicht(m, funktionen = []) {
  if (!istObj(m) || typeof m.fehler === "string" || !istObj(m.gesamt) || ganz(m.tage) === null) return null;
  const g = m.gesamt; const n = ganz(g.n);
  if (n === null) return null;
  const p = anteil(g.im_soll, g.mit_frist);
  const med = ganz(g.median_wt);
  const satz = !n ? `Letzte ${m.tage} Tage: noch keine erledigten Schritte gemessen.`
    : `Letzte ${m.tage} Tage: ${n} ${n === 1 ? "Schritt" : "Schritte"} erledigt`
      + (p !== null ? `, ${p} % in der Frist` : "") + (med !== null ? `, meist nach ${wt(med)}` : "") + ".";
  const zeilen = [];
  for (const e of liste(m.engpaesse).slice(0, 3)) {
    const ue = ganz(e.ueberfaellig) || 0; const em = ganz(e.median_wt);
    if (!ue && !em) continue;   // M-2 (1) : sans retard ni délai (médiane 0 ou absente), pas un goulot
    const teile = [ue ? `${ue} ${ue === 1 ? "Schritt" : "Schritte"} überfällig` : null, em !== null ? `meist ${wt(em)}` : null].filter(Boolean);
    zeilen.push({ art: "engpass", text: `Engpass: ${name(funktionen, e.funktion_id)} — ${teile.join(", ")}` });
  }
  // M-2 (3) : les étapes et les propositions fermées par le réseau, à part (auto_vorschlaege : serveur 20261203000300)
  const auto = ganz(m.auto_geschlossen); const vor = ganz(m.auto_vorschlaege);
  if (auto) zeilen.push({ art: "auto", text: `Das Netz hat ${auto} ${auto === 1 ? "Schritt" : "Schritte"} selbst abgeschlossen.` });
  if (vor) zeilen.push({ art: "auto_vorschlaege", text: `Das Netz hat ${vor} ${vor === 1 ? "Vorschlag" : "Vorschläge"} selbst erledigt.` });
  return { satz, zeilen };
}
