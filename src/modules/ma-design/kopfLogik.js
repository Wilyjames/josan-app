import { uebergabeNochUnterwegs } from "../material/logic.js";
// Le salut et les initiales de l'en-tête MA (MaKopf).
// Salut : après la Schicht « Gute Arbeit » (heute-nach.png), sinon selon l'heure — les mots déjà
// traduits de la maison (Schöne Nacht / Guten Morgen / Guten Tag / Guten Abend) ; « Hallo » de 11 à 14 h retiré le 23.12.2026 : les autres écrans disaient « Guten Tag » à la même minute.
export function kopfGruss(jetzt = new Date(), phase = null) {
  if (phase === "nach") return "Gute Arbeit";
  const h = jetzt.getHours();
  return h < 5 ? "Schöne Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
}

/** « MA-13 » → « 13 » (palette) ; « Mitarbeiter 114 » → « FN » ; « Dorian » → « D ». */
export function initialen(name = "") {
  const n = String(name || "").trim();
  const ziffern = /-(\d{1,3})$/.exec(n);
  if (ziffern) return ziffern[1];
  const t = n.split(/\s+/).filter(Boolean);   // revue 11.11 : initiale = caractère ENTIER (émoji), jamais une demi-paire UTF-16
  const erst = (w) => Array.from(w || "")[0] || ""; return erst(t[0]).toUpperCase() + (t.length > 1 ? erst(t[t.length - 1]) : "").toUpperCase();
}

// Hors Heute, la palette dit le TITRE de l'écran sous « date · KW » (dk-plan.png « Mo., 09.11.2026 / Plan ») ;
// le salut ne vit que sur Heute (A 04:38Z). Un onglet inconnu garde le salut.
const TITEL = { plan: "Plan", stunden: "Stunden", chat: "Team", team: "Team", tank: "Tank", material: "Material", profil: "Profil", antr: "Anträge" };   // l'onglet Team s'appelle « chat » dans l'app
export function kopfTitel(tab) { return tab && tab !== "heute" ? TITEL[tab] || null : null; }

// Material (Alles zur Schicht) : la pastille dit ce qui demande un geste — les Übergaben am Einsatzort
// encore à confirmer (heute-vor.png « 1 », rouge), la même règle que MaterialMaBereich
// (uebergabeNochUnterwegs + destinataire = moi, par id ou par nom). Pas de geste → pas de pastille.
export function offeneUebergaben(bewegungen, meId = "", name = "") {
  if (!Array.isArray(bewegungen)) return 0;
  const id = String(meId || "").trim(), nm = String(name || "").trim().toLowerCase();
  const mir = (b) => (!!id && String(b.empfaengerId || "").trim() === id) || (!!nm && String(b.empfaenger || "").trim().toLowerCase() === nm);
  return bewegungen.filter((b) => b && mir(b) && uebergabeNochUnterwegs(b, bewegungen)).length;
}

// Les images : hors Heute, la date SANS « · KW » (plan.png « Mo., 09.11.2026 »).
// FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 5) : Team porte la MÊME coque que Plan/Stunden — date, cloche, avatar —
// plus son geste à droite ; fini l'en-tête « titre seul » de team.png (écart voulu, consigné ROUGE à la porte pixel).
export const kopfOhneKw = (datum) => String(datum || "").replace(/\s*·\s*KW\s*\d+.*$/, "");

// « Nicht stören » dans l'en-tête : lu SEULEMENT pour le MA lui-même. Sous viewAs (nurLesen) ou en repli (alt),
// aucune lecture — le réglage serait celui de l'appareil qui regarde (C.rel-k4, M1). Rend la promesse, ou null.
export function nichtStoerenAbfrage({ alt = false, nurLesen = false, lesen } = {}) {
  if (alt || nurLesen || typeof lesen !== "function") return null;
  return lesen();
}

/** Le prénom à dire dans un salut (A 13:34Z) : le premier mot du nom, jamais un identifiant (« MA-13 », « ma-13 »,
 *  un e-mail, un nombre). Sans prénom lisible : "" — le salut n'a alors aucun suffixe. */
export function grussVorname(name = "") {
  const v = String(name || "").trim().split(/\s+/)[0] || "";
  if (!v || /^[A-Za-z]{1,4}-?\d+$/.test(v) || /\d/.test(v) || v.includes("@")) return "";
  return v;
}
