// ============================================================
//  V2 · MODELL · wahrheit06.js (compte 2, fenêtre C2-AUDIT-06, 19.12.2026) — LES ÉCARTS DE L'AUDIT DU CHAPITRE 06
//  (« La vérité des chiffres ») QUI SE CORRIGENT SANS TOUCHER UN MOTEUR ACTIVÉ.
//  Rapport : docs/plan-1217/audit/AUDIT-06.md. Ajout seulement : zeit/zahlen.js et modell/messung.js ne changent pas.
//   · A06-1 (6.2, ERREUR) messwertVoll62 : une estimation montre « ≈, méthode, intervalle SI DISPONIBLE » ; l'intervalle
//     absent n'est donc pas un manque (messwertVoll l'exige). Un intervalle donné reste contrôlé.
//   · A06-2 (6.3, MANQUE) gewinnMarginalVoll : le gain marginal inclut aussi « les réserves consommées et les effets sur le
//     lendemain » ; gewinnMarginal ne rend que les pertes déplacées. Non lu → « nicht gelesen », jamais 0.
//   · A06-3 (6.4, MANQUE) bedarfsDeckungLuecke : sans source indépendante, « Basis Plan » ET la couverture manquante en Std.
//   · A06-4 (6.4, MANQUE) verlustMitKorrekturen : « Perte établie … Conserver les corrections » — l'état courant compte,
//     chaque correction reste listée.
//  Clé : concept:v2_wahrheit06_1219 (modell/wahrheit06Schalter.js), livrée AUS ; ce module est PUR et ne la lit pas.
//  PUR : importe seulement zeit/zahlen.js et modell/messung.js. Aucune horloge, aucun montant de paie.
// ============================================================
import { gewinnMarginal, bedarfsDeckung, verlustFestgestellt } from "../zeit/zahlen.js";
import { messwertVoll } from "./messung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => R1(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const vz = (x) => (x > 0 ? `+${de(x)}` : x < 0 ? `−${de(Math.abs(x))}` : "0");

// ------------------------------------------------------------
//  A06-1 · 6.2 : intervalle « si disponible »
// ------------------------------------------------------------
export function messwertVoll62(o = {}) {
  const v = messwertVoll(o);
  if (v.art !== "geschaetzt" || o.intervall != null) return { ...v, ohneIntervall: false };
  const fehlt = v.fehlt.filter((f) => f !== "Intervall");
  return { ...v, fehlt, vollstaendig: fehlt.length === 0, ohneIntervall: true };
}

// ------------------------------------------------------------
//  A06-2 · 6.3 : gain marginal complet
// ------------------------------------------------------------
/**
 * `rechne(aktionen)` → { [ort]: { bereit: Std., fest?: Std., reserve?: Personen, morgen?: Std. bereit am Folgetag } }.
 * @returns gewinnMarginal(...) + { reserve: { gelesen, verbraucht, jeOrt }, folgetag: { gelesen, differenz },
 *           nettoMitFolgetag (null si le lendemain n'est pas lu), text }
 */
export function gewinnMarginalVoll(rechne, basis = [], aktion) {
  const g = gewinnMarginal(rechne, basis, aktion);
  const vor = rechne([...basis]) || {}, nach = rechne([...basis, aktion]) || {};
  const orte = [...new Set([...Object.keys(vor), ...Object.keys(nach)])].sort();
  const feld = (m, o, k) => (m[o] && zahl(m[o][k]) ? m[o][k] : null);
  const resGelesen = orte.length > 0 && orte.every((o) => feld(vor, o, "reserve") != null && feld(nach, o, "reserve") != null);
  const resJeOrt = resGelesen ? orte.map((o) => ({ ort: o, verbraucht: Math.max(0, feld(vor, o, "reserve") - feld(nach, o, "reserve")) })).filter((x) => x.verbraucht > 0) : [];
  const verbraucht = resJeOrt.reduce((a, x) => a + x.verbraucht, 0);
  const morGelesen = orte.length > 0 && orte.every((o) => feld(vor, o, "morgen") != null && feld(nach, o, "morgen") != null);
  const differenz = morGelesen ? R1(orte.reduce((a, o) => a + feld(nach, o, "morgen") - feld(vor, o, "morgen"), 0)) : null;
  const nettoMitFolgetag = morGelesen ? R1(g.netto + differenz) : null;
  const teile = [
    `heute ${vz(g.netto)} Std.`,
    resGelesen ? `Reserve verbraucht: ${verbraucht} ${verbraucht === 1 ? "Person" : "Personen"}${resJeOrt.length ? ` (${resJeOrt.map((x) => `${x.ort} ${x.verbraucht}`).join(", ")})` : ""}` : "Reserve: nicht gelesen",
    morGelesen ? `Folgetag ${vz(differenz)} Std. · zusammen ${vz(nettoMitFolgetag)} Std.` : "Folgetag: nicht gelesen",
  ];
  if (g.verworfen) teile.push(`verworfen: ${g.grund}`);
  return { ...g, reserve: { gelesen: resGelesen, verbraucht: resGelesen ? verbraucht : null, jeOrt: resJeOrt },
    folgetag: { gelesen: morGelesen, differenz }, nettoMitFolgetag, text: teile.join(" · ") };
}

// ------------------------------------------------------------
//  A06-3 · 6.4 : « base planning » et la couverture manquante
// ------------------------------------------------------------
export function bedarfsDeckungLuecke({ zugeteiltZulaessig, festBestellt, quelleUnabhaengig = false } = {}) {
  const b = bedarfsDeckung({ zugeteiltZulaessig, festBestellt, quelleUnabhaengig });
  const ok = zahl(zugeteiltZulaessig) && zahl(festBestellt);
  const fehlend = ok ? R1(Math.max(0, festBestellt - zugeteiltZulaessig)) : null;
  const luecke = fehlend == null ? "fehlende Deckung: nicht gemessen" : `fehlende Deckung: ${de(fehlend)} Std.`;
  return { ...b, fehlendStunden: fehlend, text: `${b.quote.text} · ${b.basis} · ${luecke}` };
}

// ------------------------------------------------------------
//  A06-4 · 6.4 : perte établie, corrections conservées
// ------------------------------------------------------------
/**
 * @param einheiten [{ id, stunden, verlauf: [{ am (minutes), zustand, durch? }] }] — l'entrée la plus récente fait foi.
 * @returns verlustFestgestellt(états courants) + { korrekturen: [{ id, von, nach, am, durch }], text }
 */
export function verlustMitKorrekturen(einheiten = []) {
  const korrekturen = [];
  const aktuell = (Array.isArray(einheiten) ? einheiten : []).filter(Boolean).map((e) => {
    const v = (Array.isArray(e.verlauf) ? e.verlauf : []).filter((x) => x && zahl(x.am) && txt(x.zustand)).sort((a, b) => a.am - b.am);
    for (let i = 1; i < v.length; i += 1) {
      if (v[i].zustand !== v[i - 1].zustand) korrekturen.push({ id: txt(e.id), von: v[i - 1].zustand, nach: v[i].zustand, am: v[i].am, durch: txt(v[i].durch) || null });
    }
    return { id: txt(e.id), stunden: e.stunden, zustand: v.length ? v[v.length - 1].zustand : "nicht_erfasst" };
  });
  const r = verlustFestgestellt(aktuell);
  const n = korrekturen.length;
  return { ...r, korrekturen, text: `${r.text} · ${n} ${n === 1 ? "Korrektur" : "Korrekturen"} erhalten` };
}
