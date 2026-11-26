// ============================================================
//  TAGESBERICHT · C1-d — LE RÉFÉRENTIEL « SIGNALE » DE LA GF, LOGIQUE PURE (clé tagesbericht:signale).
//  Concept v7 §4 « C » (C1-d : référentiel « Signale » + tuile GF) ; axe T2 §3 (écran GF) et §4.3 (la table).
//  Aucun import React, aucune I/O : le Stamm (tagesbericht_stamm_lesen, qui rend déjà `signale`) entre, des lignes
//  à montrer et des ops à envoyer sortent. Le banc : __tests__/signale.test.js.
//
//  · LES PROPOSITIONS : la table validée de T2 §4.3 (VORRAT_STANDARD de vorrat.js, jumelle du serveur) PUIS les
//    correspondances que les fiches C2 écrivent en clair (docs/schalter/entscheidungen-*.md, lot C2 : six familles
//    de règles neuves dans la file). Ce ne sont QUE des propositions : elles pré-remplissent l'écran, la GF les valide
//    une à une (ou « Alle Vorschläge übernehmen ») — RIEN n'est écrit sans son clic.
//  · L'ÉCRITURE : l'op « signal » EXISTANTE de tagesbericht_stamm_schreiben (20261125210000 : typ, fonction existante,
//    tâche facultative de cette fonction, aktiv ; upsert sur typ ; jamais de DELETE : aktiv = false). Le serveur juge
//    (clé tagesbericht:vorrat, garde paie) ; ici, aucun code de paie n'est jamais proposé ni envoyé (istLohnRegel).
//  · LA TUILE (R2 du k97p : T2 §3 fait foi) : par fonction, le nombre de FAITS OUVERTS de la file des décisions de la GF
//    (entscheidungenFuer, la lecture de la réserve KW), rattachés à la fonction par la table EFFECTIVE (ligne active de
//    la GF, sinon la table validée — comme tagesbericht_vorrat_lesen), comptés par wochenvorrat() de vorrat.js (mêmes
//    règles : dédoublonnage par id, paie exclue, « nicht gemessen » jamais un zéro) ; « unbesetzt » si personne n'est
//    titulaire ce jour. Jamais par personne : aucun nom, aucun id de profil n'en sort.
// ============================================================
import { VORRAT_STANDARD, istLohnRegel, wochenvorrat } from "./vorrat.js";

/** Les correspondances des fiches C2 (origin/m3/tb-c2c4, docs/schalter/entscheidungen-*.md, § « Zuordnung Signal →
 *  Funktion → Aufgabe ») : la proposition de T2 §4.3 pour les règles neuves. Liste fermée, aucune règle de paie. */
export const SIGNALE_C2 = Object.freeze([
  ["anforderung_ueberfaellig_bestaetigung", "disposition", "Anforderungen nachfassen"],
  ["anforderung_ueberfaellig_ln", "ln", "Anforderungen nachfassen"],
  ["anforderung_ueberfaellig_kraftstoff", "tank", "Anforderungen nachfassen"],
  ["anforderung_ueberfaellig_verfuegbarkeit", "disposition", "Anforderungen nachfassen"],
  ["anforderung_ueberfaellig_anschlaege", "disposition", "Anforderungen nachfassen"],
  ["anforderung_ueberfaellig_checkliste", "disposition", "Anforderungen nachfassen"],
  ["tausch_offen", "disposition", "Tauschanträge entscheiden"],
  ["lv_alarm", "projekte", "Nachträge / LV-Budget nachfassen"],
  ["bestand_niedrig", "material", "Nachbestellen"],
  ["fahrzeug_bedarf", "fuhrpark", "Fahrzeuge zuteilen"],
  ["rechnung_fehlt", "ln", "Rechnungen zuordnen"],
].map(([typ, funktion_id, aufgabe]) => Object.freeze({ typ, funktion_id, aufgabe })));

/** Toutes les propositions, dans l'ordre : T2 §4.3 (validée), puis C2. `quelle` dit d'où vient la ligne. */
export const SIGNAL_VORSCHLAEGE = Object.freeze([
  ...VORRAT_STANDARD.map((x) => Object.freeze({ ...x, quelle: "standard" })),
  ...SIGNALE_C2.map((x) => Object.freeze({ ...x, quelle: "c2" })),
].filter((x) => !istLohnRegel(x.typ)));

const TYP_RE = /^[a-z0-9_]{2,60}$/;
const liste = (v) => (Array.isArray(v) ? v : []);
const text = (v) => (v == null ? "" : String(v).trim());

/** Les fonctions vivantes du Stamm (non archivées), dans l'ordre du Stamm. */
export function aktiveFunktionen(stamm) {
  return liste(stamm && stamm.funktionen).filter((f) => f && text(f.id) && f.archiviert !== true);
}

/** Les tâches qu'on peut lier à un signal de la fonction `funktionId` : non archivées, encore en vigueur le `heute`
 *  (gueltig_bis vide ou ≥ heute), une seule par titre (la plus récente), dans l'ordre du Stamm. */
export function signalAufgaben(stamm, funktionId, heute = "") {
  const out = [];
  const titel = new Map();
  for (const t of liste(stamm && stamm.themen)) {
    if (!t || t.funktion_id !== funktionId || t.archiviert === true || !text(t.id)) continue;
    if (heute && t.gueltig_bis && t.gueltig_bis < heute) continue;
    const k = text(t.titel);
    if (titel.has(k)) {
      const alt = out[titel.get(k)];
      if (String(t.gueltig_ab || "") > String(alt.gueltig_ab || "")) out[titel.get(k)] = t;
      continue;
    }
    titel.set(k, out.length);
    out.push(t);
  }
  return out;
}

/**
 * Les lignes de l'écran : une par proposition (T2 §4.3 puis C2), puis une par ligne de la GF hors propositions.
 *  { typ, quelle, vorschlag:{funktion_id, aufgabe}|null, gesetzt:{funktion_id, thema_id, aktiv}|null,
 *    funktionDa:bool, wahl:{funktion_id, thema_id, aktiv}, warnung:null|"funktion_fehlt"|"aufgabe_fehlt"|"aufgabe_archiviert" }
 *  · `wahl` = ce que l'écran pré-remplit : la ligne de la GF si elle existe ; sinon la proposition (fonction si elle
 *    existe au Stamm, tâche par titre EXACT, sinon « Ohne feste Aufgabe »), aktiv. Rien n'est écrit par ce calcul.
 *  · Jamais un code de paie (ni proposé, ni montré s'il traînait dans la table).
 */
export function signaleTabelle(stamm, heute = "") {
  const funk = new Map(aktiveFunktionen(stamm).map((f) => [f.id, f]));
  const themen = new Map(liste(stamm && stamm.themen).filter((t) => t && text(t.id)).map((t) => [t.id, t]));
  const gesetzt = new Map(liste(stamm && stamm.signale).filter((s) => s && TYP_RE.test(text(s.typ)) && !istLohnRegel(s.typ))
    .map((s) => [s.typ, { funktion_id: text(s.funktion_id), thema_id: text(s.thema_id) || null, aktiv: s.aktiv !== false }]));
  const zeile = (typ, quelle, vorschlag) => {
    const g = gesetzt.get(typ) || null;
    let wahl, warnung = null;
    if (g) {
      const t = g.thema_id ? themen.get(g.thema_id) : null;
      if (!funk.has(g.funktion_id)) warnung = "funktion_fehlt";
      else if (g.thema_id && (!t || t.archiviert === true)) warnung = "aufgabe_archiviert";
      wahl = { funktion_id: g.funktion_id, thema_id: g.thema_id && t && t.archiviert !== true ? g.thema_id : null, aktiv: g.aktiv };
    } else {
      const fDa = funk.has(vorschlag.funktion_id);
      const t = fDa ? signalAufgaben(stamm, vorschlag.funktion_id, heute).find((x) => text(x.titel) === vorschlag.aufgabe) : null;
      if (!fDa) warnung = "funktion_fehlt";
      else if (!t) warnung = "aufgabe_fehlt";
      wahl = { funktion_id: fDa ? vorschlag.funktion_id : "", thema_id: t ? t.id : null, aktiv: true };
    }
    return { typ, quelle, vorschlag: vorschlag ? { funktion_id: vorschlag.funktion_id, aufgabe: vorschlag.aufgabe } : null,
      gesetzt: g, funktionDa: funk.has(wahl.funktion_id), wahl, warnung };
  };
  const zeilen = SIGNAL_VORSCHLAEGE.map((v) => zeile(v.typ, v.quelle, v));
  const bekannt = new Set(zeilen.map((z) => z.typ));
  for (const typ of [...gesetzt.keys()].sort()) if (!bekannt.has(typ)) zeilen.push(zeile(typ, "gf", null));
  return zeilen;
}

/** L'op « signal » de tagesbericht_stamm_schreiben pour une ligne, ou null (code invalide, de paie, sans fonction). */
export function signalOp({ typ, funktion_id, thema_id = null, aktiv = true } = {}) {
  const t = text(typ), f = text(funktion_id);
  if (!TYP_RE.test(t) || istLohnRegel(t) || !f) return null;
  return { art: "signal", typ: t, funktion_id: f, thema_id: text(thema_id) || null, aktiv: aktiv !== false };
}

/** La ligne a-t-elle changé par rapport à ce que la GF a déjà posé ? (une ligne non posée : toujours « neu ») */
export function signalGeaendert(z, wahl) {
  if (!z || !z.gesetzt) return true;
  const g = z.gesetzt;
  return g.funktion_id !== text(wahl.funktion_id) || (g.thema_id || null) !== (text(wahl.thema_id) || null) || g.aktiv !== (wahl.aktiv !== false);
}

/** « Alle Vorschläge übernehmen » : les ops des propositions NON posées dont la fonction existe (ordre de la table). */
export function vorschlaegeOps(zeilen) {
  return liste(zeilen).filter((z) => z && !z.gesetzt && z.vorschlag && z.funktionDa)
    .map((z) => signalOp({ typ: z.typ, ...z.wahl })).filter(Boolean);
}

/** La table EFFECTIVE signal → fonction → tâche, comme tagesbericht_vorrat_lesen (20261125210000) : les lignes ACTIVES
 *  de la GF, puis la table validée pour un typ que la GF n'a pas posé (une ligne éteinte l'emporte : rien) ; seulement
 *  vers une fonction vivante ; jamais un code de paie. [{ typ, funktion_id, thema_id, standard }] */
export function wirksameSignale(stamm) {
  const funk = new Set(aktiveFunktionen(stamm).map((f) => f.id));
  const gf = liste(stamm && stamm.signale).filter((s) => s && TYP_RE.test(text(s.typ)) && !istLohnRegel(s.typ));
  const gesetzt = new Set(gf.map((s) => s.typ));
  const themen = liste(stamm && stamm.themen);
  const titel = (f, a) => { const t = themen.find((x) => x && x.funktion_id === f && x.archiviert !== true && text(x.titel) === a); return t ? t.id : null; };
  return [
    ...gf.filter((s) => s.aktiv !== false && funk.has(s.funktion_id)).map((s) => ({ typ: s.typ, funktion_id: s.funktion_id, thema_id: text(s.thema_id) || null, standard: false })),
    ...VORRAT_STANDARD.filter((x) => !gesetzt.has(x.typ) && funk.has(x.funktion_id) && !istLohnRegel(x.typ))
      .map((x) => ({ typ: x.typ, funktion_id: x.funktion_id, thema_id: titel(x.funktion_id, x.aufgabe), standard: true })),
  ];
}

/** Une fonction a-t-elle un titulaire (« haupt ») en vigueur le `heute` ? (le Stamm de la leitung ; jamais qui) */
function besetzt(stamm, funktionId, heute) {
  return liste(stamm && stamm.zuordnungen).some((z) => z && z.funktion_id === funktionId && z.art === "haupt" && z.archiviert !== true
    && (!z.gueltig_ab || z.gueltig_ab <= heute) && (!z.gueltig_bis || z.gueltig_bis >= heute));
}

/**
 * La tuile GF (T2 §3) : par fonction vivante, les FAITS OUVERTS de la file de la GF. `file` = entscheidungenFuer(profil
 * de la GF, menueWelt) — null = pas lu : « nicht gemessen » pour toute la tuile (jamais un zéro).
 * → { gemessen, gesamt, funktionen:[{ funktion_id, name, anzahl, faelle, nichtGemessen, besetzt }] } — anzahl = la somme
 *   des faits mesurés (comme la réserve KW), nichtGemessen = nombre de sources muettes ; JAMAIS une personne.
 */
export function faelleJeFunktion({ stamm, file, heute }) {
  const funktionen = aktiveFunktionen(stamm);
  const gemessen = Array.isArray(file);
  const je = new Map();
  if (gemessen && funktionen.length) {
    // la réserve KW elle-même (vorrat.js) : toute fonction vivante est « portée » ce jour, la table effective rattache
    const vorrat = { traeger: funktionen.map((f) => ({ funktion_id: f.id, datum: heute, art: "haupt", rang: null })), signale: wirksameSignale(stamm) };
    const r = wochenvorrat({ vorrat, bericht: { funktionen, themen: [] }, file, heute, datum: heute });
    for (const f of r.funktionen) {
      const faelle = f.themen.flatMap((t) => t.faelle);
      je.set(f.funktion_id, {
        anzahl: faelle.filter((x) => !x.nichtGemessen).reduce((n, x) => n + (x.anzahl || 1), 0),
        faelle: faelle.filter((x) => !x.nichtGemessen).length,
        nichtGemessen: faelle.filter((x) => x.nichtGemessen).length,
      });
    }
  }
  const zeilen = funktionen.map((f) => ({ funktion_id: f.id, name: text(f.name) || f.id, anzahl: 0, faelle: 0, nichtGemessen: 0,
    ...(je.get(f.id) || {}), besetzt: besetzt(stamm, f.id, heute) }));
  return { gemessen, gesamt: zeilen.reduce((n, f) => n + f.anzahl, 0), funktionen: zeilen };
}
