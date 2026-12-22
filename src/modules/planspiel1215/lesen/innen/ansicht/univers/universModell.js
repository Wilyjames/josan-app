// ============================================================
//  P-INNEN-UNIVERS · 20.12.2026 — LE MODÈLE DE LA VUE DESSINÉE (PUR : ni React, ni lecture, ni écriture).
//  Entrée : l'intérieur DÉJÀ LU (le même objet que InnenAnsicht reçoit en `innen`). Sortie : ce que UniversBild dessine.
//  Règle n°92 : aucun objet inventé — une maison = un objet lu ; pas de donnée, pas de dessin. Vide : « Keine Einträge. » au centre ;
//  source des objets non lue : « Objekte: nicht gelesen. » (même sens que la Liste).
//  ADAPTER[domaene](innen) → la liste d'objets { id, art, titel, zustand, zustandText, werte, innen } ; défaut = innen.objekte.
//  Une fenêtre qui ajoute Baustelle ou Mitarbeiter (objekte non-tableau) écrit ICI son adaptateur, rien d'autre dans le socle.
// ============================================================
import { ART_TEXT, WERT_TEXT, label, umlautText, form1220 } from "../InnenAnsicht.jsx";   import { gruppenName } from "../../../../../../lib/planspielGruppen1222.js";
import { istPaieView } from "../../../../../../lib/hotfixTexte1214.js";
import { tonVon } from "./karte.jsx";
import { zustandKlar } from "../../../../../../lib/fixPlanspielInnenTexte1219.js";
import { keineEintraege1220, OBJEKT_QUELLEN, KEINE_EINTRAEGE } from "../../../../../../lib/fixPlanspielInnenQuellen1220.js";
import { schirmeNeutral, kraftstoffZeilen, echterZustand, domaeneText, innenRealAn, TEXT as REAL_TEXT } from "../../../../../../lib/fixInnenReal1220.js";
import { bildQuellenAn, baustelleBild1221, mitarbeiterBild1221, profilObjekte1221, profilDomaenenText, ART_TITEL_1221 } from "../../../../../../lib/fixPlanspielInnenBild1221.js";   // C2-INNEN2 1221 (fix:planspiel_innen_bild_quellen_1221, AUS : rien ne change)   // K-INNEN-REAL (fix:innen_real_1220, AUS : champ real1220 absent, rien ne change)

import { leerKurz } from "../../../../host/plan1222/innen/leer.js";
export const NG = "nicht gelesen";
export const OBJEKTE_NG = "Objekte: nicht gelesen.";
export { KEINE_EINTRAEGE };
/** Au plus HAEUSER_MAX maisons par quartier ; le reste est compté (« +n weitere », ouvre la Liste). */
export const HAEUSER_MAX = 12;

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const txt = (v) => (v == null ? "" : String(v).trim());

const standard = (I) => (Array.isArray(I.objekte) ? I.objekte.filter(istObj) : null);
// Mitarbeiter : objekte = une entrée par personne (déjà filtrée par le lecteur : un Mitarbeiter ne voit que lui-même). Une maison = un
// fait réellement lu de cette personne (une Tankanfrage, un Antrag) ; la personne elle-même, son nom, ses Schichten et toute source
// « nicht gelesen » (Tagesberichte, Leistungsnachweise, Nachrichten) ne sont PAS dessinées. Jamais de paie (le lecteur la retire).
const tagLang = (d) => { const s = typeof d === "string" ? d.slice(0, 10) : ""; return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : ""; };
const mitarbeiter = (I) => {
  if (!Array.isArray(I.objekte)) return null;
  const aus = [];
  I.objekte.filter(istObj).forEach((p, pi) => {
    const lies = (k, art, wort) => { if (!Array.isArray(p[k])) return; p[k].filter(istObj).forEach((z, i) => {
      const status = txt(z.status);
      const datum = tagLang(z.datum);
      aus.push({ id: `${pi}:${art}:${i}`, art, titel: [wort(z), datum].filter(Boolean).join(" · "), zustand: status || undefined, zustandText: status || undefined });
    }); };
    lies("kraftstoff", "anfrage", () => "Tankanfrage");
    lies("antraege", "antrag", (z) => txt(z.art) || "Antrag");
  });
  return aus;
};
// Baustelle (P-INNEN-UNIVERS-BAU) : avec un ziel, `objekte` = { adresse, schichten, unterkunft, tagesberichte, ln } (sortie de lesenInnenBaustelle) ;
// sans ziel (aperçu), c'est déjà un tableau. Une maison = une entrée lue ; une source « nicht gelesen » ne donne AUCUNE maison.
// Aucun nom de personne : seulement des nombres (Personen), jamais le motif d'une absence.
const tagText = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof d === "string" ? d : ""); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const bauListe = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
export function baustelleObjekte(I) {
  if (Array.isArray(I.objekte)) return standard(I);
  if (!istObj(I.objekte)) return null;
  const o = I.objekte, out = [];
  for (const s of bauListe(o.schichten)) {
    const personen = Array.isArray(s.mitarbeiter) ? s.mitarbeiter.filter(istObj) : [];
    const abw = personen.some((p) => p.abwesend === true);
    const d = tagText(s.datum), zeit = s.von || s.bis ? `${s.von || "—"}–${s.bis || "—"}` : null;
    out.push({ id: `schicht:${s.datum}-${s.kasten == null ? "x" : s.kasten}`, art: "schicht",
      titel: ["Schicht", d, s.kasten != null ? `Kasten ${s.kasten}` : null, zeit].filter(Boolean).join(" · "),
      zustand: personen.length === 0 ? "offen" : abw ? "wartet" : "bereit", zustandText: personen.length === 0 ? "nicht besetzt" : abw ? "mit Abwesenheit" : "besetzt",
      werte: { von: s.von || null, bis: s.bis || null, kasten: s.kasten == null ? null : s.kasten, personen: personen.length }, innen: null });
  }
  bauListe(o.unterkunft).forEach((u, i) => {
    const von = tagText(u.von), bis = tagText(u.bis);
    out.push({ id: `unterkunft:${u.von || i}:${i}`, art: "unterkunft", titel: ["Unterkunft", von && bis ? `${von}–${bis}` : von ? `ab ${von}` : bis ? `bis ${bis}` : null].filter(Boolean).join(" "),
      zustand: "belegt", zustandText: "belegt", werte: { von: u.von || null, bis: u.bis || null }, innen: null });
  });
  for (const [art, wort, quelle] of [["tagesbericht", "Tagesbericht", o.tagesberichte], ["ln", "Leistungsnachweis", o.ln]]) {
    bauListe(quelle).forEach((z, i) => {
      const d = tagText(z.datum), st = txt(z.status);
      out.push({ id: `${art}:${i}`, art, titel: d ? `${wort} ${d}` : wort, zustand: st || "ohne Status", zustandText: st || "ohne Status", werte: { datum: z.datum || null }, innen: null });
    });
  }
  return out;
}
// Profil (P-INNEN-UNIVERS-2) : `objekte` = { arbeit, austausch, schirme, schwerpunkt, + une partie de paie }. Le dessin ne lit QUE
// `austausch` (avec quels profils il échange, et combien) et `schirme` (les écrans qu'il voit) ; il ne lit JAMAIS `arbeit` (qui porte
// les pas de paie) ni la partie de paie ; un écran ou un profil de paie (hotfixTexte1214.js#istPaieView) n'est pas dessiné.
// Une source « nicht gelesen » (chaîne) : aucune maison.
// K-INNEN-REAL 1220 (ordre n°136) : `real1220` (posé par host/innenReal1220.js, clé fix:innen_real_1220 AN seulement) → les maisons
// sont la RÉALITÉ lue (Kraftstoff : Tankanfragen, Tankbelege, Rückzahlungen, Papierkorb, Fahrzeuge ; tout profil : ses Vorgänge de la
// semaine) puis ses écrans, NEUTRES ; les liens du catalogue (austausch) ne sont plus des maisons (bloc texte, UniversAnsicht).
const profilReal = (I) => {
  const R = I.real1220, O = istObj(I.objekte) ? I.objekte : {};
  const k = istObj(R.kraftstoff) && Array.isArray(R.kraftstoff.objekte) ? R.kraftstoff.objekte.filter(istObj) : [];
  return [...k, ...(Array.isArray(R.vorgaenge) ? R.vorgaenge.filter(istObj) : []), ...schirmeNeutral(O.schirme, (v) => label(WERT_TEXT, v))];
};
export const REAL_ART_TEXT = Object.freeze({ anfrage: "Tankanfragen", beleg: "Tankbelege", rueckzahlung: "Rückzahlungen", papierkorb: "Papierkorb",
  fahrzeug: "Fahrzeuge", vorgang: "Vorgänge dieser Woche", schirm: "Bildschirme des Profils" });
const profil = (I) => {
  if (istObj(I.real1220)) return profilReal(I);
  const O = istObj(I.objekte) ? I.objekte : null;
  if (!O) return Array.isArray(I.objekte) ? standard(I) : null;
  const out = [];
  if (Array.isArray(O.austausch)) for (const x of O.austausch.filter(istObj)) {
    const mit = txt(x.mit); if (!mit || istPaieView(mit)) continue;
    const n = [x.gibt, x.bekommt, x.meldet].reduce((a, v) => a + (istZahl(v) ? v : 0), 0);
    out.push({ id: `austausch:${mit}`, art: "profil", titel: txt(x.name) || mit, zustand: n > 0 ? "aktiv" : "ruhend", zustandText: n > 0 ? "im Austausch" : "kein Austausch",
      werte: { gibt: istZahl(x.gibt) ? x.gibt : NG, bekommt: istZahl(x.bekommt) ? x.bekommt : NG, meldet: istZahl(x.meldet) ? x.meldet : NG }, innen: null });
  }
  if (Array.isArray(O.schirme)) for (const v of O.schirme.map(txt).filter(Boolean)) {
    if (istPaieView(v)) continue;
    out.push({ id: `schirm:${v}`, art: "schirm", titel: label(WERT_TEXT, v), zustand: "frei", zustandText: "sichtbar", werte: {}, innen: null });
  }
  return out;
};
export const ADAPTER = Object.freeze({
  kraftstoff: standard,
  mitarbeiter,
  baustelle: baustelleObjekte,
  profil,
});

/** Le texte d'état d'un objet, comme la Liste l'écrit (mot, jamais la clé brute). */
export function zustandWort(o) {
  return umlautText(zustandKlar(o && o.zustandText) || (o && o.zustand) || NG);
}

/** Les sources d'où viennent les maisons d'un domaine quand son adaptateur ne dessine qu'une partie des sources de la Liste (le dessin
 *  seul ; la Liste garde lib/fixPlanspielInnenQuellen1220.js#OBJEKT_QUELLEN, non touché ici). Mitarbeiter : l'adaptateur ne dessine que
 *  les Tankanfragen et les Anträge → vide « Keine Einträge. » si ces deux-là sont lues, même si Tagesberichte, LN ou Nachrichten ne le sont pas. */
export const BILD_QUELLEN = Object.freeze({
  mitarbeiter: Object.freeze(["tankanfragen", "antraege"]),
  baustelle: Object.freeze(["schichten", "unterkunft", "tagesberichte", "ln"]),   // l'adaptateur ne dessine que ces quatre sources
  // P-INNEN-UNIVERS-2, lot 1 : la source d'où le lecteur tire TOUS ses objets (lu dans lesen/innen/<domaine>.js)
  fuhrpark: Object.freeze(["uebersicht"]),
  material: Object.freeze(["uebersicht"]),
  unterkunft: Object.freeze(["unterkuenfte"]),
  fahrgemeinschaft: Object.freeze(["fahrgemeinschaften", "vorschlaege", "probleme"]),
  antraege: Object.freeze(["antraege"]),
  // P-INNEN-UNIVERS-2, lot 2
  finanzen: Object.freeze(["rechnreg"]),
  berichte: Object.freeze(["tbStand", "weeks"]),
  qm: Object.freeze(["nichtkonformitaeten", "auditmappen", "schulungen", "einweisungen", "unfaelle"]),
  verwaltung: Object.freeze(["verwaltung", "mitarbeiter"]),   // Eintritt / Austritt viennent des Mitarbeiter
  kommunikation: Object.freeze(["nachrichten", "faeden"]),
  signale: Object.freeze(["karte", "meldungen"]),
  zwilling: Object.freeze(["profilNamen"]),
  wochenplan: Object.freeze(["weeks", "sperren"]),
  profil: Object.freeze(["dossiers", "schirme"]),   // austausch (dossiers) et schirme seulement
});

// P-INNEN-NUR-BILD (ordre n°96) : Projekte, dessiné seulement clés planspiel:innen_projekte_1218 ET univers AN. Les maisons viennent des
// deux sources d'objets que lit déjà lesen/innen/projekte.js (projekte, nachtraege) ; à part de BILD_QUELLEN (la table des 17 reste exacte).
export const PROJEKTE_BILD_QUELLEN = Object.freeze(["projekte", "nachtraege"]);

/** K-INNEN-REAL : le texte autour du dessin (sans ✓ ni couleur) et les tons réellement présents (la légende ne montre qu'eux). */
function realText(R, gruppen, d) {
  const toene = [];
  for (const g of gruppen) for (const h of g.alle) if (!toene.includes(h.ton)) toene.push(h.ton);
  const toeneDa = ["ok", "warn", "gefahr", "neutral"].filter((t) => toene.includes(t));
  const kraftstoffBlock = istObj(R.kraftstoff) ? { titel: REAL_TEXT.kraftstoffTitel, zeilen: kraftstoffZeilen(R.kraftstoff),
    nichtGelesen: Array.isArray(R.kraftstoff.nichtGelesen) ? R.kraftstoff.nichtGelesen.filter((t) => t === REAL_TEXT.verweigert) : [] } : null;   // le reste est déjà dans les lignes
  if (d !== "profil") return { kraftstoff: kraftstoffBlock, vorgaenge: domaeneText(R), zusammenarbeit: null, toene: toeneDa };
  return {
    kraftstoff: kraftstoffBlock,
    vorgaenge: R.vorgaengeGelesen ? null : "Vorgänge dieser Woche: nicht gelesen.",
    zusammenarbeit: { titel: REAL_TEXT.zusammenarbeitTitel, hinweis: REAL_TEXT.zusammenarbeitHinweis,
      zeilen: Array.isArray(R.zusammenarbeit) ? R.zusammenarbeit.map((z) => z.text) : null, leer: REAL_TEXT.keineZusammenarbeit },
    toene: ["ok", "warn", "gefahr", "neutral"].filter((t) => toene.includes(t)),
  };
}

/** Vide : « Keine Einträge. » si la source des objets est lue (ou rien n'est dit non lu) ; « Objekte: nicht gelesen. » sinon. */
export function leerText(I, domaene) {
  const k = keineEintraege1220(I, []);
  if (k) return k;
  const ng = (Array.isArray(I.nichtGelesen) ? I.nichtGelesen : []).map((n) => n && n.id).filter(Boolean);
  const st = istObj(I.stand) && istObj(I.stand.quellen) ? I.stand.quellen : null;
  const qs = (Object.prototype.hasOwnProperty.call(BILD_QUELLEN, domaene) && BILD_QUELLEN[domaene]) || (domaene === "projekte" ? PROJEKTE_BILD_QUELLEN : null) || OBJEKT_QUELLEN[domaene];
  if (istObj(I.quellenGrund)) return leerKurz(I, qs || null);   // C2-PLAN-QUELLEN 1222 (fix:planspiel_innen_grund_1222 ; AUS : quellenGrund absent)
  const unlesbar = qs ? qs.some((q) => ng.includes(q) || !st || st[q] !== "gelesen") : ng.length > 0;
  return unlesbar ? OBJEKTE_NG : KEINE_EINTRAEGE;
}

/**
 * Le modèle dessiné. `null` si l'intérieur n'a pas de liste d'objets que le socle sache lire (alors : la Liste seule).
 * gruppen : une par sorte d'objet, dans l'ordre de lecture ; chaque maison porte l'objet lu (`o`) tel quel.
 */
export function universModell(innen, { domaene = null, adapter = ADAPTER, alle = false } = {}) {
  const I = istObj(innen) ? innen : null;
  if (!I || I.verweigert) return null;
  const d = txt(domaene) || txt(I.domaene);
  const lesen = (Object.prototype.hasOwnProperty.call(adapter, d) && adapter[d]) || standard;
  const bild = adapter === ADAPTER && bildQuellenAn();   // C2-INNEN2 1221 : les sources lues que le dessin jetait (AUS : l'adaptateur d'hier)
  const lesen1221 = !bild ? lesen : d === "baustelle" ? (x) => baustelleBild1221(x, baustelleObjekte(x)) : d === "mitarbeiter" ? (x) => mitarbeiterBild1221(x, mitarbeiter(x))
    : d === "profil" && istObj(I.bild1221) ? (x) => { const O = istObj(x.objekte) ? x.objekte : {}; const R = istObj(x.real1220) ? x.real1220 : {};
      const k = istObj(R.kraftstoff) && Array.isArray(R.kraftstoff.objekte) ? R.kraftstoff.objekte.filter(istObj) : [];
      return [...k, ...(Array.isArray(R.vorgaenge) ? R.vorgaenge.filter(istObj) : []), ...profilObjekte1221(x, schirmeNeutral(O.schirme, (v) => label(WERT_TEXT, v)))]; } : lesen;
  let objekte = null;
  try { objekte = lesen1221(I); } catch { objekte = null; }
  if (!Array.isArray(objekte)) return null;
  const real = d === "projekte" ? null : istObj(I.real1220) ? I.real1220 : innenRealAn() ? {} : null;   // Projekte : jamais (refusé au compte 3)
  // K-INNEN-REAL : marque de l'hôte, sinon la clé (AUS : null, le modèle d'hier champ pour champ)
  const gruppen = [];
  for (const o0 of objekte) {
    if (!istObj(o0)) continue;
    const o = real ? echterZustand(o0) : o0;   // n°137 : aucun ✓ sans vérification (Mitarbeiter, Baustelle : maisons faites ici)
    const art = typeof o.art === "string" && o.art ? o.art : "objekt";
    let g = gruppen.find((x) => x.art === art);
    if (!g) { g = { art, titel: bild && (txt(o.bereichTitel) || ART_TITEL_1221[art]) ? txt(o.bereichTitel) || ART_TITEL_1221[art] : real && REAL_ART_TEXT[art] ? REAL_ART_TEXT[art] : gruppenName(art) || label(ART_TEXT, art), alle: [] }; gruppen.push(g); }
    g.alle.push({ id: txt(o.id) || null, titel: form1220(umlautText(txt(o.titel) || txt(o.anzeige) || label(ART_TEXT, art))), ton: tonVon(o.zustand), zustandText: zustandWort(o), o });
  }
  // `alle` (P-INNEN-NUR-BILD) : garde aussi la liste ENTIÈRE de chaque quartier (g.alle, ablaeufeAlle, signaleAlle) pour le panneau
  // d'un quartier ; sans `alle`, le modèle est celui d'hier, champ pour champ.
  const realInfo = real ? realText(real, gruppen, d) : null;
  const bereiche = bild && d === "profil" ? profilDomaenenText(I) : null;   // C2-INNEN2 1221 : un mot par domaine du profil ; le tableau du catalogue n'est plus montré
  if (realInfo && bereiche) { realInfo.vorgaenge = [realInfo.vorgaenge, `Aus den Bereichen: ${bereiche.join(" · ")}.`].filter(Boolean).join(" "); realInfo.zusammenarbeit = null; }
  for (const g of gruppen) { g.anzahl = g.alle.length; g.objekte = g.alle.slice(0, HAEUSER_MAX); g.mehr = Math.max(0, g.anzahl - HAEUSER_MAX); if (!alle) delete g.alle; }
  const ablaeufe = (Array.isArray(I.ablaeufe) ? I.ablaeufe : []).filter((a) => istObj(a) && istZahl(a.laufend) && a.laufend > 0)
    .map((a) => ({ id: txt(a.ablaufId || a.id) || null, titel: umlautText(txt(a.name) || txt(a.ablaufId) || "Ablauf"), laufend: a.laufend, a }));
  const signale = (Array.isArray(I.signale) ? I.signale : []).filter((s) => istObj(s) && istZahl(s.anzahl) && s.anzahl > 0)
    .map((s) => ({ id: txt(s.code || s.id) || null, titel: form1220(umlautText(txt(s.titel) || txt(s.code) || "Signal")), anzahl: s.anzahl, s }));
  const stand = istObj(I.stand) ? I.stand : {};
  return {
    domaene: d || null,
    titel: txt(I.titel) || "Innen",
    heute: typeof stand.heute === "string" ? stand.heute : NG,
    kw: typeof stand.kw === "string" ? stand.kw : NG,
    gruppen,
    ablaeufe: ablaeufe.slice(0, HAEUSER_MAX), ablaeufeMehr: Math.max(0, ablaeufe.length - HAEUSER_MAX),
    signale: signale.slice(0, HAEUSER_MAX), signaleMehr: Math.max(0, signale.length - HAEUSER_MAX),
    objekteZahl: gruppen.reduce((s, g) => s + g.anzahl, 0),
    leer: gruppen.length === 0 ? leerText(I, d) : null, ...(Array.isArray(I.quellenTexte) && I.quellenTexte.length ? { quellenTexte: I.quellenTexte } : {}), ...(Array.isArray(I.belege1222) ? { belege1222: I.belege1222 } : {}),
    ...(alle ? { ablaeufeAlle: ablaeufe, signaleAlle: signale } : {}),
    ...(realInfo ? { real: realInfo } : {}),
  };
}
