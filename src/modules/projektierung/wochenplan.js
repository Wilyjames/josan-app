// ============================================================
//  PROJEKTIERUNG · LE LIEN AVEC LE WOCHENPLAN (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « tout le module doit bien sûr être
//  connecté au Wochenplan. »
//
//  Le Wochenplan porte déjà le SiPla d'une Schicht : c'est le champ texte
//  `z.sipla` de la cellule de jour (einsatzsteuerung/zusatz.js), à côté de
//  `z.betra`, `z.artDerArbeit` et `z.unterlagen`. Le lien passe par là, dans
//  les deux sens, et par rien d'autre :
//
//    Wochenplan → Projektierung : un numéro de Sicherungsplan écrit dans une
//      Schicht et sans dossier ici, c'est une Projektierung à faire ;
//    Projektierung → Wochenplan : un dossier sait quelles Schichten le citent,
//      lesquelles tombent hors de sa validité, et propose le texte du SiPla,
//      la Betra et l'Art der Arbeit pour ces Schichten.
//
//  Ce fichier n'écrit nulle part. Il rend le Zusatz neuf ; c'est le
//  Wochenplan qui enregistre, par son chemin habituel. Et il ne remplace
//  JAMAIS un texte déjà saisi : un champ occupé ressort comme conflit.
// ============================================================
import { ZUSATZ_TEXTFELDER, textFeldSetzen } from "../einsatzsteuerung/zusatz.js";
import { dayDate, isoDay } from "../../lib/dates.js";

/** Numéro de Sicherungsplan du SiPla-Workflow : deux lettres et un chiffre, l'année, cinq chiffres (AB1-26-00001) */
const NUMMER = /(?<![A-Za-z0-9])([A-Za-z]{2}\d)-(\d{2})-(\d{5})(?!\d)/g;

/** Tous les numéros de Sicherungsplan cités dans un texte, en majuscules, sans doublon. */
export function siplaNummern(text) {
  const aus = [];
  for (const m of String(text || "").matchAll(NUMMER)) {
    const n = `${m[1].toUpperCase()}-${m[2]}-${m[3]}`;
    if (!aus.includes(n)) aus.push(n);
  }
  return aus;
}

const isoVon = (datum) => {
  const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(String(datum || ""));
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};

/** La validité du plan (« In Kraft ab » / « Außer Kraft ab ») en jours ISO. */
export function geltung(kopf) {
  const von = kopf && kopf.inKraft ? isoVon(kopf.inKraft.datum) : null;
  const bis = kopf && kopf.ausserKraft ? isoVon(kopf.ausserKraft.datum) : null;
  if (!von || !bis) return null;
  return { von, bis, vonZeit: kopf.inKraft.uhrzeit || null, bisZeit: kopf.ausserKraft.uhrzeit || null };
}

/** Chaque cellule de jour du Wochenplan qui cite au moins un Sicherungsplan. */
function zitate(weeks) {
  const aus = [];
  (weeks || []).forEach((week, wi) => {
    ((week && week.blocks) || []).forEach((block, bi) => {
      ((block && block.days) || []).forEach((tag, d) => {
        const z = tag && tag.z;
        if (!z) return;
        const nummern = siplaNummern(ZUSATZ_TEXTFELDER.map((f) => z[f] || "").join("\n"));
        if (!nummern.length) return;
        aus.push({ wi, bi, tag: d, datum: isoDay(dayDate(week.monday, d)) || null, baustelle: block.addr || "", nummern });
      });
    });
  });
  return aus;
}

/**
 * Les Schichten du Wochenplan qui citent ce plan, avec leur place dans sa
 * validité. `imZeitraum` vaut null quand la date ou la validité manque.
 */
export function schichtenZumPlan(weeks, kopf) {
  const nummer = kopf && kopf.nummer ? String(kopf.nummer).toUpperCase() : null;
  if (!nummer) return { schichten: [], hinweise: [{ code: "kein_sicherungsplan" }] };
  const g = geltung(kopf);
  const schichten = zitate(weeks).filter((s) => s.nummern.includes(nummer)).map((s) => ({
    wi: s.wi, bi: s.bi, tag: s.tag, datum: s.datum, baustelle: s.baustelle,
    imZeitraum: g && s.datum ? s.datum >= g.von && s.datum <= g.bis : null,
  }));
  const hinweise = [];
  if (!schichten.length) hinweise.push({ code: "keine_schicht_im_wochenplan" });
  for (const s of schichten) if (s.imZeitraum === false) hinweise.push({ code: "schicht_ausserhalb_geltung", datum: s.datum, baustelle: s.baustelle });
  return { schichten, hinweise };
}

/**
 * Les Sicherungspläne cités dans le Wochenplan et sans dossier de
 * Projektierung : la liste de ce qui reste à faire, la plus proche d'abord.
 * @param {Array} weeks
 * @param {Iterable<string>} bekannte  numéros qui ont déjà un dossier
 */
export function offeneSipla(weeks, bekannte = []) {
  const da = new Set([...bekannte].map((n) => String(n).toUpperCase()));
  const nach = new Map();
  for (const s of zitate(weeks)) {
    for (const nummer of s.nummern) {
      if (da.has(nummer)) continue;
      if (!nach.has(nummer)) nach.set(nummer, { nummer, baustelle: s.baustelle, ersterTag: s.datum, schichten: [] });
      const e = nach.get(nummer);
      e.schichten.push({ wi: s.wi, bi: s.bi, tag: s.tag, datum: s.datum });
      if (s.datum && (!e.ersterTag || s.datum < e.ersterTag)) e.ersterTag = s.datum;
    }
  }
  return [...nach.values()].sort((a, b) => String(a.ersterTag || "9").localeCompare(String(b.ersterTag || "9")) || a.nummer.localeCompare(b.nummer));
}

const meter = (b) => (b.links.annaeherungsstreckeM === b.rechts.annaeherungsstreckeM
  ? `${b.links.annaeherungsstreckeM} m` : `${b.links.annaeherungsstreckeM} m / ${b.rechts.annaeherungsstreckeM} m`);

/**
 * Ce que le dossier propose d'écrire dans la Schicht, et ce qu'il faut
 * emporter. Les textes tiennent en une ligne : la cellule du Wochenplan
 * est petite, le détail reste dans le dossier.
 * @param {object} modell  rendu par siplaModell()
 * @param {object} plan    rendu par planen()
 */
export function wochenplanVorschlag(modell, plan) {
  const k = modell.kopf;
  const g = geltung(k);
  const teile = [`SiPla ${k.nummer}`];
  if (plan.projektierungNoetig && plan.blaetter.length) {
    teile.push("Sicherungsposten mit Handschalter (HFE)");
    teile.push(`Annäherungsstrecke ${plan.blaetter.map(meter).join(" · ")}`);
  } else if (plan.tabelle31.some((s) => s.festeAbsperrung === "Ja")) teile.push("Feste Absperrung");
  else if (plan.abschnitt3["3.7"]) teile.push("Absperrposten");
  else if (plan.tabelle31.length && plan.tabelle31.every((s) => s.sperrung === "Ja")) teile.push("Sperrung aller Gleise");
  if (g) teile.push(`gültig ${k.inKraft.datum}${g.vonZeit ? ` ${g.vonZeit}` : ""} – ${k.ausserKraft.datum}${g.bisZeit ? ` ${g.bisZeit}` : ""}`);
  const erstes = modell.abschnitte1[0] || {};
  return {
    nummer: k.nummer,
    geltung: g,
    felder: { sipla: teile.join(" — "), betra: k.betra || "", artDerArbeit: erstes.arbeiten || "" },
    // Par feuille : ce que le dessin de la maison montre — une centrale, un
    // poste à Handschalter de chaque côté, et les Warngeber calculés.
    bedarf: plan.blaetter.map((b) => ({
      schutzgleise: b.schutzgleise, zentrale: 1, postenMitHandschalter: 2,
      warngeber: b.warngeber.gesamt, abstandWarngeberM: b.warngeber.abstandM,
    })),
  };
}

/**
 * Pose la proposition dans le Zusatz d'une Schicht. Un champ vide est rempli ;
 * un champ qui dit déjà la même chose, ou qui cite déjà ce plan, reste tel
 * quel ; tout autre texte présent est un conflit, laissé intact.
 * @returns {{z: object, gesetzt: string[], konflikte: Array<{feld:string, vorhanden:string, vorschlag:string}>}}
 */
export function zusatzMitPlan(z, vorschlag) {
  let neu = z && typeof z === "object" ? z : {};
  const gesetzt = [];
  const konflikte = [];
  for (const feld of Object.keys(vorschlag.felder)) {
    const wert = String(vorschlag.felder[feld] || "").trim();
    if (!wert) continue;
    const vorhanden = String((z && z[feld]) || "").trim();
    if (!vorhanden) { neu = textFeldSetzen(neu, feld, wert); gesetzt.push(feld); continue; }
    if (vorhanden === wert) continue;
    if (feld === "sipla" && siplaNummern(vorhanden).includes(vorschlag.nummer)) continue;
    konflikte.push({ feld, vorhanden, vorschlag: wert });
  }
  return { z: neu, gesetzt, konflikte };
}
