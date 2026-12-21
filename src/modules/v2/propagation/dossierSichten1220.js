// ============================================================
//  V2 · PROPAGATION · dossierSichten1220.js (compte 3, 20.12.2026) — §12.2 l. 906 : « Le collaborateur voit sa mission, le parc
//  voit le véhicule, la coordination voit le groupe et le projet voit les heures exposées. Le système les relie à une origine
//  commune sans effacer leurs états propres. » Clé concept:v2_dossier_vier_sichten_1220 (AUS : rien n'est appelé).
//  Fichier voisin NEUF (dossier.js et sichtbarkeit.js gardent leur compte de lignes : règle REPLI).
//
//  · ORIGINE COMMUNE : deux dossiers (un par objet source, dossier.js) qui touchent au moins un même engagement (une Schicht)
//    forment UNE Akte (union par engagements partagés). Rien n'est fusionné : chaque fait garde SON dossier et SON état
//    (l'état de ses signaux, benachrichtigung.js ; plusieurs signaux : le moins avancé, ce qui reste ouvert).
//  · CHAQUE PROFIL VOIT SA PART, par les MÊMES droits que le Verlauf (anschluss/sicht.js `leserAus().darf`) — aucun droit créé :
//      Schicht (droit plan)        → la coordination : le groupe entier des faits qu'elle peut lire, et les heures exposées ;
//      Fahrzeug (droit fuhrpark)   → le parc : le véhicule ;
//      Unterkunft / Material       → leurs domaines ; Büro (droit verwaltung) ;
//      un fait d'un domaine que le lecteur ne lit pas : ABSENT (pas même son existence, sichtbarkeit.js GESCHUETZT) ;
//      Mitarbeiter (aucun droit) : rien de l'Akte — « Meine Signale » ne lui adresse aucune ligne V2 (inchangé).
//  · Jamais : un lieu, un nom, un id, un motif (un fait de santé reste « Schicht »), un montant. Les heures en « Std. ».
//  PUR : aucun import, aucune horloge, aucune lecture, aucune écriture.
// ============================================================

/** objektArt d'un dossier → [libellé, domaine du Verlauf (leserAus().darf)]. */
export const FAKT_ART = Object.freeze({
  schicht: Object.freeze(["Schicht", "plan"]),
  fahrzeug: Object.freeze(["Fahrzeug", "fuhrpark"]),
  unterkunft: Object.freeze(["Unterkunft", "unterkunft"]),
  material: Object.freeze(["Material", "material"]),
  funktion: Object.freeze(["Büro", "verwaltung"]),
  dokument: Object.freeze(["Büro", "verwaltung"]),
});
const REIHE = Object.freeze(["neu", "gelesen", "uebernommen", "ausgefuehrt", "ergebnis_geprueft"]);
const txt = (v) => (v == null ? "" : String(v)).trim();
const artVon = (d) => FAKT_ART[txt(d && d.quelle).split(":")[0]] || ["Schicht", "plan"];

/** Les Akten : dossiers reliés par au moins un engagement commun. → Map dossierId → { dossiers: [d…] } (ordre d'entrée). */
export function aktenBilden(dossiers = []) {
  const l = (Array.isArray(dossiers) ? dossiers : []).filter((d) => d && txt(d.id));
  const vater = new Map(l.map((d) => [d.id, d.id]));
  const wurzel = (x) => { while (vater.get(x) !== x) x = vater.get(x); return x; };
  const jeEng = new Map();
  for (const d of l) for (const e of d.engagements || []) {
    const k = txt(e);
    if (!k) continue;
    if (jeEng.has(k)) { const a = wurzel(jeEng.get(k)), b = wurzel(d.id); if (a !== b) vater.set(b, a); } else jeEng.set(k, d.id);
  }
  const gruppen = new Map();
  for (const d of l) { const w = wurzel(d.id); if (!gruppen.has(w)) gruppen.set(w, []); gruppen.get(w).push(d); }
  const out = new Map();
  for (const g of gruppen.values()) { const akte = Object.freeze({ dossiers: Object.freeze(g) }); for (const d of g) out.set(d.id, akte); }
  return out;
}

/** L'état PROPRE d'un fait : le moins avancé de ses signaux ; aucun signal lu : null (« nicht gelesen »). */
export function faktZustand(dossierId, signale = []) {
  const z = (Array.isArray(signale) ? signale : []).filter((s) => s && s.dossierId === dossierId).map((s) => REIHE.indexOf(s.zustand)).filter((i) => i >= 0);
  return z.length ? REIHE[Math.min(...z)] : null;
}

/**
 * La part d'une Akte qu'un lecteur voit, pour la ligne du dossier `dossierId`.
 * @param L     le lecteur (anschluss/sicht.js leserAus) : { profil, gelesen, darf: { plan, fuhrpark, unterkunft, material, verwaltung… } }
 * @param wort  mots des états (anschluss/marken.js ZUSTAND_WORT), passés par l'appelant
 * → null (rien à ajouter : Akte d'un seul fait lisible, ou lecteur sans droit) | { fakten: [{ art, zustand }], stunden: string|null }
 */
export function akteSicht(dossierId, { dossiers = [], signale = [] } = {}, L, wort = {}) {
  if (!L || !L.profil || !L.gelesen || !L.darf) return null;
  const akte = aktenBilden(dossiers).get(dossierId);
  if (!akte || akte.dossiers.length < 2) return null;   // un seul fait : rien de commun à montrer (la ligne d'hier)
  const lesbar = akte.dossiers.filter((d) => L.darf[artVon(d)[1]] === true);
  if (lesbar.length < 2 || !lesbar.some((d) => d.id === dossierId)) return null;
  const fakten = lesbar.map((d) => { const z = faktZustand(d.id, signale); return { art: artVon(d)[0], zustand: z ? wort[z] || z : "nicht gelesen" }; });
  const eigen = akte.dossiers.find((d) => d.id === dossierId);
  return { fakten, stunden: L.darf.plan === true && eigen && txt(eigen.stunden) ? txt(eigen.stunden) : null };
}

/** Le texte ajouté à la fonction d'une ligne : « Akte: n Fakten gemeinsamen Ursprungs (Fahrzeug: neu; Schicht: übernommen) · betroffen: 8 Std. ». */
export function akteText(s) {
  if (!s) return "";
  return ` · Akte: ${s.fakten.length} Fakten gemeinsamen Ursprungs (${s.fakten.map((f) => `${f.art}: ${f.zustand}`).join("; ")})${s.stunden ? ` · betroffen: ${s.stunden}` : ""}`;
}

/** Une ligne de « Meine Signale » complétée par la part de son Akte ; rien à ajouter → la MÊME ligne (identité). */
export function akteZeile(z, sg, L, wort = {}) {
  if (!z || !sg || typeof z.typ !== "string" || !Array.isArray(sg.signale)) return z;
  const m = /^v2:(.+)$/.exec(z.typ);
  const s = m && !/:eskalation$/.test(m[1]) ? sg.signale.find((x) => x && x.id === m[1]) : null;
  const t = s ? akteText(akteSicht(s.dossierId, sg, L, wort)) : "";
  return t ? { ...z, funktion: `${z.funktion}${t}` } : z;
}
