// ============================================================
//  NETZ — LE POSTE DE PILOTAGE, CÔTÉ CLIENT (concept Josan-Netz §9, Q-V ; M9 01.12, lot C).
//  Serveur : 20261201002000_netz_leitstand.sql (public.netz_leitstand, clé serveur netz:leitstand_1201). Le serveur FILTRE
//  (GF tout, Einsatzleitung la partie planning, chaque Abteilung ses fonctions) : ce fichier ne filtre RIEN, il met en mots
//  ce qu'il reçoit. Le résultat ne porte que des ids (dossier, Ablauf, fonction, Abteilung) et des nombres ; les libellés
//  viennent des modèles et des fonctions déjà lus par l'écran (comme aujourd'hui), l'Abteilung de DROLE_LABEL.
//  PUR : aucune I/O, aucune horloge, aucun React.
// ============================================================
import { DROLE_LABEL } from "../../lib/roles.js"; import { leitstandProfile } from "./meineSchritteV2.js"; import { duSatz } from "../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216) : le « du » ; AUS : tel quel */   // REPRISE 15.12 hotfix:meine_schritte_v2_1215 (H3 ; AUS : les lignes du serveur, hier)

export const LEITSTAND_NICHT = "Leitstand des Netzes nicht lesbar.";
export const MOTIVE = Object.freeze(["verspaetet", "kein_traeger", "wartet_mensch", "wartet_fakt"]);
export const MOTIV_TEXT = Object.freeze({
  verspaetet: "verspätet", kein_traeger: "heute ohne Träger", wartet_mensch: "wartet auf einen Menschen", wartet_fakt: "wartet auf ein Ereignis",
});
export const FARBE_TEXT = Object.freeze({ gruen: "läuft", orange: "verspätet", rot: "blockiert" });
export const PROFIL_TEXT = Object.freeze({
  get gf() { return duSatz("Sie sehen das ganze Netz."); },   // C4 (hotfix:du_std_1216) : lu à chaque fois ; AUS : le texte d'hier
  get einsatzleitung() { return duSatz("Sie sehen den Planungsteil: jeden Ablauf, in dem die Einsatzleitung einen Schritt hat."); },
  get abteilung() { return duSatz("Sie sehen die Schritte der Funktionen Ihrer Abteilung."); },
});

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (n) => (typeof n === "number" && Number.isFinite(n) ? n : Number.isFinite(Number(n)) && txt(n) !== "" ? Number(n) : 0);
const liste = (v) => (Array.isArray(v) ? v : []);
const nachId = (xs) => new Map(liste(xs).filter((x) => x && typeof x === "object").map((x) => [txt(x.id), txt(x.name) || txt(x.id)]));
const datumDe = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const komma = (n) => String(n).replace(".", ",");

/** Les compteurs d'une ligne en mots : « 2 laufend · 1 verspätet … » (les motifs à 0 sont tus). */
export function zaehlText(z) {
  const o = z && typeof z === "object" ? z : {};
  return [`${zahl(o.laufend)} laufend`, ...MOTIVE.filter((m) => zahl(o[m]) > 0).map((m) => `${zahl(o[m])} ${MOTIV_TEXT[m]}`)].join(" · ");
}
const farbeAus = (z) => (MOTIVE.slice(1).some((m) => zahl(z && z[m]) > 0) ? "rot" : zahl(z && z.verspaetet) > 0 ? "orange" : "gruen");

/**
 * La réponse du serveur → ce que l'écran montre, en allemand. null si la réponse n'est pas lisible (refus, erreur).
 * @param r  le résultat de netz_leitstand
 * @param opt { modelle: [{id, name}], funktionen: [{id, name}] }
 */
export function leitstandSicht(r, { modelle = [], funktionen = [] } = {}) {
  if (!r || typeof r !== "object" || Array.isArray(r) || r.fehler || !r.netz || !r.blockaden || !r.masse) return null;
  const mod = nachId(modelle); const fn = nachId(funktionen);
  const ablaufName = (id) => mod.get(txt(id)) || txt(id);
  const funktionName = (id) => fn.get(txt(id)) || txt(id);
  const abteilungName = (r0) => (txt(r0) ? DROLE_LABEL[txt(r0)] || txt(r0) : "ohne Abteilung");
  const laeufe = liste(r.netz.laeufe).map((l) => ({
    dossier: txt(l.dossier), ablauf: txt(l.ablauf_id), farbe: FARBE_TEXT[l.farbe] ? l.farbe : "gruen",
    text: `${ablaufName(l.ablauf_id)} · Schritt ${zahl(l.nr)} · ${funktionName(l.funktion_id)}`,
    grund: l.motiv && MOTIV_TEXT[l.motiv] ? MOTIV_TEXT[l.motiv] : FARBE_TEXT.gruen,
    frist: datumDe(l.frist),
  }));
  const B = r.blockaden;
  const M = r.masse;
  const dauer = (x) => `Ø ${x.mittel_werktage == null ? "–" : komma(zahl(x.mittel_werktage))} Werktage (${zahl(x.n)} erledigt`
    + (zahl(x.mit_frist) > 0 ? `, ${zahl(x.im_soll)} von ${zahl(x.mit_frist)} in der Frist)` : ")");
  return Object.freeze({
    stichtag: datumDe(r.stichtag),
    profil: PROFIL_TEXT[r.profil] || "",
    netz: `${zahl(r.netz.gruen)} ${FARBE_TEXT.gruen} · ${zahl(r.netz.orange)} ${FARBE_TEXT.orange} · ${zahl(r.netz.rot)} ${FARBE_TEXT.rot}`,
    gelesen: !(r.gelesen && (r.gelesen.dossiers === false || r.gelesen.aufgaben === false)),
    betrieb: zaehlText(B.betrieb),
    gruende: MOTIVE.map((m) => `${MOTIV_TEXT[m]}: ${zahl(B.betrieb && B.betrieb[m])}`).join(" · "),
    abteilungen: leitstandProfile(liste(B.abteilungen).map((a) => ({ key: txt(a.abteilung) || "-", text: `${abteilungName(a.abteilung)}: ${zaehlText(a)}`, farbe: farbeAus(a) })), r, zaehlText),   // H3 : AN, par profil de la v2
    funktionen: liste(r.netz.funktionen).map((f) => ({ key: txt(f.funktion_id), farbe: FARBE_TEXT[f.farbe] ? f.farbe : "gruen",
      text: `${funktionName(f.funktion_id)} (${abteilungName(f.abteilung)}): ${zaehlText(f)}` })),
    ablaeufe: liste(B.ablaeufe).map((a) => ({ key: txt(a.ablauf_id), farbe: farbeAus(a), text: `${ablaufName(a.ablauf_id)}: ${zaehlText(a)}`,
      schritte: liste(B.schritte).filter((s) => txt(s.ablauf_id) === txt(a.ablauf_id))
        .map((s) => ({ key: `${txt(s.ablauf_id)}#${zahl(s.nr)}`, text: `Schritt ${zahl(s.nr)} · ${funktionName(s.funktion_id)}: ${zaehlText(s)}` })),
      laeufe: laeufe.filter((l) => l.ablauf === txt(a.ablauf_id)) })),
    laeufe,
    imSoll: M.im_soll_anteil == null ? "–" : `${Math.round(zahl(M.im_soll_anteil) * 100)} %`,
    fensterTage: zahl(M.fenster_tage) || 90,
    dauerFunktion: liste(M.funktionen).map((x) => ({ key: txt(x.funktion_id), text: `${funktionName(x.funktion_id)}: ${dauer(x)}` })),
    dauerSchritt: liste(M.schritte).map((x) => ({ key: `${txt(x.ablauf_id)}#${zahl(x.nr)}`,
      text: `${ablaufName(x.ablauf_id)} · Schritt ${zahl(x.nr)} · ${funktionName(x.funktion_id)}: ${dauer(x)}`
        + (x.frist_werktage == null ? "" : ` · Frist ${komma(zahl(x.frist_werktage))} Werktage`) })),
    engpaesse: liste(M.engpaesse).map((e) => ({ key: txt(e.funktion_id),
      text: `${funktionName(e.funktion_id)}: ${zahl(e.blockiert)} blockiert · ${zahl(e.verspaetet)} verspätet · ${zahl(e.laufend)} laufend` })),
    signale: `offen ${zahl(M.signale && M.signale.offen)} · angenommen ${zahl(M.signale && M.signale.angenommen)} · verworfen ${zahl(M.signale && M.signale.verworfen)}`
      + ` · automatisch geschlossen ${zahl(M.signale && M.signale.automatisch_geschlossen)}`,
  });
}
