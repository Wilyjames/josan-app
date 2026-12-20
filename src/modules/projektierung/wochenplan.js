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
import { splitUhrzeit } from "../../lib/format.js";
import { markeSetzen, tagGeplant } from "../../lib/tagMarken.js";
import { emptyBlock } from "../../lib/woche.js";
import { istAtws } from "../../lib/atws.js";
import { ROLLE, bedarfKurz, bedarfVon, personalDerSchicht } from "./besetzung.js";

/** Numéro de Sicherungsplan du SiPla-Workflow : deux lettres et un chiffre, l'année, cinq chiffres (AB1-26-00001) */
const NUMMER = /(?:^|[^A-Za-z0-9])([A-Za-z]{2}\d)-(\d{2})-(\d{5})(?!\d)/g;   // HF-IOS 30.11 : sans lookbehind (iOS < 16.4), mêmes groupes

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

// ============================================================
//  LA SUITE (16.11.2026) — « le concept de connexion avec le Wochenplan doit
//  être encore optimisé, mieux établi, poussé à une nouvelle dimension. »
//
//  Ce qui précède reste tel quel (d'autres fichiers s'en servent). Ce qui suit
//  l'élargit, sans rien changer à ses réponses :
//    · schichtenLesen : chaque Schicht du Wochenplan, avec ses heures, son
//      état, son personnel et les plans qu'elle cite ;
//    · projektierungKurz : la Projektierung en une ligne de cellule ;
//    · vorschlagFuerSchicht / zusatzAbgleich : la proposition complète (SiPla,
//      Betra, Art der Arbeit, Unterlagen), champ par champ, sans écraser ;
//    · wochenplanPatch / wochenplanMutator : ce que l'écran remet au
//      Wochenplan, qui enregistre par son chemin habituel (`updateWeek`).
// ============================================================

/** Les statuts d'une Schicht qui ne se tient pas (catalogue STATUS de lib/woche.js). */
const ENTFAELLT = /^(storniert|ausfallschicht)/i;

/** La clef d'une Schicht dans le Wochenplan : semaine, Kasten, jour. */
export const schichtSchluessel = (s) => `${s.weekTag}|${s.bi}|${s.tag}`;

/**
 * Chaque Schicht du Wochenplan : un jour de Kasten planifié, ou qui cite un plan.
 * @returns {Array<{wi:number, weekTag:string, bi:number, tag:number, sid:string|null, datum:string|null, baustelle:string, adresse:string,
 *   uhrzeit:string, von:string|null, bis:string|null, status:string, entfaellt:boolean, z:object|null, nummern:string[],
 *   personal:object, atwsMaterial:boolean, treffpunkt:string}>}
 */
export function schichtenLesen(weeks) {
  const aus = [];
  (weeks || []).forEach((week, wi) => {
    ((week && week.blocks) || []).forEach((block, bi) => {
      if (!block) return;
      const titel = Array.isArray(block.titles) ? block.titles : [];
      const atwsMaterial = (block.mat || []).some((m) => m && istAtws(m));
      for (let d = 0; d < 7; d += 1) {
        const D = block.days && block.days[d];
        if (!D) continue;
        const z = D.z && typeof D.z === "object" ? D.z : null;
        const nummern = z ? siplaNummern(ZUSATZ_TEXTFELDER.map((f) => z[f] || "").join("\n")) : [];
        const personal = personalDerSchicht(block, d);
        // Du personnel posé sur un jour qui n'est pas planifié n'est pas une Schicht.
        if (!tagGeplant(D) && !nummern.length) continue;
        const [von, bis] = splitUhrzeit(D.uhrzeit);
        const status = String(D.status || "").trim();
        aus.push({
          wi, weekTag: week.tag, bi, tag: d, sid: D.sid || null, datum: isoDay(dayDate(week.monday, d)) || null,
          baustelle: titel[d] || titel.find(Boolean) || block.addr || "", adresse: block.addr || "",
          uhrzeit: String(D.uhrzeit || ""), von, bis, status, entfaellt: ENTFAELLT.test(status),
          z, nummern, personal, atwsMaterial, treffpunkt: String(D.tp || ""),
        });
      }
    });
  });
  return aus;
}

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/** « Gleis 2 » quand le nom de la voie le dit, sinon « Ngl 1 » / « Agl 1 ». */
function gleisKurz(name, schluessel) {
  const m = /\bGleis\s*(\d+[a-z]?)\b/i.exec(String(name || ""));
  if (m) return `Gleis ${m[1]}`;
  const k = /^(agl|ngl)(\d+)$/.exec(String(schluessel || ""));
  return k ? `${k[1] === "agl" ? "Agl" : "Ngl"} ${k[2]}` : String(name || schluessel || "");
}

/**
 * La Projektierung en une ligne, pour une cellule du Wochenplan :
 * « ATWS, 1 ATWS BED, AS 850 m, 4 WG, FA Gleis 2 ». Rien que ce que le plan
 * calculé contient ; un nombre ouvert n'y figure pas.
 * @returns {{teile: string[], text: string}}
 */
export function projektierungKurz(plan, bedarf = bedarfVon(plan)) {
  const teile = [];
  const blaetter = (plan && plan.blaetter) || [];
  const warn = blaetter.filter((b) => b.blattArt === "warnsystem");
  const arten = new Set(warn.map((b) => b.einschaltArt));
  if (arten.has("technisch")) teile.push("ATWS");
  if (arten.has("handschalter")) teile.push("Warnsystem mit Handschalter (HFE)");
  if (blaetter.some((b) => b.blattArt === "postenplan")) teile.push("Sicherungsposten ohne Warnsystem");
  // La Sicherungsaufsicht va de soi dans une cellule : elle n'allonge pas la ligne.
  teile.push(...bedarfKurz(bedarf, { ohne: [ROLLE.AUFSICHT] }));
  const as = blaetter.flatMap((b) => [b.links && b.links.annaeherungsstreckeM, b.rechts && b.rechts.annaeherungsstreckeM]).filter(istZahl);
  if (as.length) teile.push(Math.min(...as) === Math.max(...as) ? `AS ${Math.max(...as)} m` : `AS ${Math.min(...as)}–${Math.max(...as)} m`);
  const wg = warn.reduce((s, b) => s + (b.warngeber && istZahl(b.warngeber.gesamt) ? b.warngeber.gesamt : 0), 0);
  if (wg) teile.push(`${wg} WG`);
  for (const f of (plan && plan.festeAbsperrungen) || []) teile.push(`FA ${gleisKurz(f.name, f.gleis)}${istZahl(f.gesamtM) ? ` (${f.gesamtM} m)` : ""}`);
  const t31 = (plan && plan.tabelle31) || [];
  if (!teile.length && t31.length && t31.every((s) => s.sperrung === "Ja")) teile.push("Sperrung aller Gleise");
  return { teile, text: teile.join(", ") };
}

const GEPRUEFT = new Set(["geprueft", "exportiert"]);

/**
 * La proposition complète pour une Schicht. La ligne calculée (système,
 * postes, Annäherungsstrecke) n'est proposée que d'un dossier CONTRÔLÉ : ce
 * qui n'a pas passé la Planprüfung ne part pas sur un chantier. Avant le
 * contrôle, seuls les faits lus dans le plan (numéro, validité, Betra, Art
 * der Arbeiten) sont proposés, et un Hinweis le dit.
 *
 * @param {object} modell   rendu par siplaModell() (corrections posées)
 * @param {object} plan     rendu par planVon()
 * @param {object} optionen { zustand: état du dossier, bedarf: bedarfVon(plan) }
 * @returns {{nummer:string, geltung:object|null, geprueft:boolean, kurz:{teile:string[], text:string},
 *   felder:{sipla:string, betra:string, artDerArbeit:string, unterlagen:string}, hinweise:Array<{code:string}>}}
 */
export function vorschlagFuerSchicht(modell, plan, optionen = {}) {
  const k = (modell && modell.kopf) || {};
  const g = geltung(k);
  const geprueft = GEPRUEFT.has(optionen.zustand);
  const kurz = projektierungKurz(plan, optionen.bedarf || bedarfVon(plan));
  const hinweise = [];
  const sipla = [`SiPla ${k.nummer}`];
  if (geprueft && kurz.text) sipla.push(kurz.text);
  if (!geprueft && kurz.text) hinweise.push({ code: "kurzfassung_erst_nach_pruefung" });
  if (g) sipla.push(`gültig ${k.inKraft.datum}${g.vonZeit ? ` ${g.vonZeit}` : ""} – ${k.ausserKraft.datum}${g.bisZeit ? ` ${g.bisZeit}` : ""}`);
  const unterlagen = [`Sicherungsplan ${k.nummer}`];
  const blaetter = ((plan && plan.blaetter) || []).length;
  if (geprueft && blaetter) unterlagen.push(`Projektierungsblatt (${blaetter})`);
  if (k.betra) unterlagen.push(`Betra ${k.betra}`);
  if (geprueft && plan && plan.abschnitt3 && plan.abschnitt3.anlage3) unterlagen.push("Anlage 3");
  const erstes = (modell && modell.abschnitte1 && modell.abschnitte1[0]) || {};
  return {
    nummer: k.nummer || null, geltung: g, geprueft, kurz,
    felder: { sipla: k.nummer ? sipla.join(" — ") : "", betra: k.betra || "", artDerArbeit: erstes.arbeiten || "", unterlagen: k.nummer ? unterlagen.join(", ") : "" },
    hinweise,
  };
}

const flach = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9äöüß]+/g, "");

export const FELD_STATUS = Object.freeze({ FREI: "frei", GLEICH: "gleich", NENNT_PLAN: "nennt_plan", ENTHAELT: "enthaelt", KONFLIKT: "konflikt" });

/**
 * La proposition contre le Zusatz d'une Schicht, champ par champ :
 *   frei        le champ est vide, la proposition s'y pose ;
 *   gleich      il dit déjà la même chose ;
 *   nennt_plan  il est occupé et cite ce plan (champ SiPla) : laissé tel quel ;
 *   enthaelt    il est occupé et contient déjà la proposition : laissé tel quel ;
 *   konflikt    il est occupé par un autre texte : laissé tel quel, et montré.
 * Un champ occupé n'est JAMAIS remplacé.
 * @returns {{z:object, felder:object, gesetzt:string[], belegt:string[], konflikte:Array<{feld:string, vorhanden:string, vorschlag:string}>}}
 */
export function zusatzAbgleich(z, vorschlag) {
  let neu = z && typeof z === "object" ? z : {};
  const felder = {};
  const gesetzt = [];
  const belegt = [];
  const konflikte = [];
  for (const feld of ZUSATZ_TEXTFELDER) {
    const wert = String((vorschlag.felder && vorschlag.felder[feld]) || "").trim();
    if (!wert) continue;
    const vorhanden = String((z && z[feld]) || "").trim();
    let status;
    if (!vorhanden) { status = FELD_STATUS.FREI; neu = textFeldSetzen(neu, feld, wert); gesetzt.push(feld); }
    else if (vorhanden === wert) status = FELD_STATUS.GLEICH;
    else if (feld === "sipla" && vorschlag.nummer && siplaNummern(vorhanden).includes(vorschlag.nummer)) status = FELD_STATUS.NENNT_PLAN;
    else if (flach(wert) && flach(vorhanden).includes(flach(wert))) status = FELD_STATUS.ENTHAELT;
    else { status = FELD_STATUS.KONFLIKT; konflikte.push({ feld, vorhanden, vorschlag: wert }); }
    if (status === FELD_STATUS.NENNT_PLAN || status === FELD_STATUS.ENTHAELT) belegt.push(feld);
    felder[feld] = { status, vorhanden, vorschlag: wert };
  }
  return { z: neu, felder, gesetzt, belegt, konflikte };
}

/**
 * Ce que l'écran remet au Wochenplan : pour chaque Schicht où un champ vide
 * peut être rempli, sa place et ce qui s'y poserait. `auswahl` : les clefs
 * (`schichtSchluessel`) des Schichten voulues ; absent = toutes celles données.
 * Le patch ne porte pas le Zusatz neuf : il est refait au moment d'écrire,
 * sur la cellule telle qu'elle est ALORS (`wochenplanMutator`).
 *
 * @param {object} vorschlag  rendu par vorschlagFuerSchicht()
 * @param {Array} schichten   rendues par schichtenLesen() (ou la liaison d'un dossier)
 * @returns {{nummer:string, felder:object, wochen:string[], eintraege:Array<{weekTag:string, wi:number, bi:number, tag:number, sid:string|null,
 *   datum:string|null, monat:string|null, baustelle:string, gesetzt:string[], konflikte:Array}>}}
 */
export function wochenplanPatch(vorschlag, schichten, { auswahl = null } = {}) {
  const will = auswahl ? new Set(auswahl) : null;
  const eintraege = [];
  for (const s of schichten || []) {
    if (will && !will.has(schichtSchluessel(s))) continue;
    const r = zusatzAbgleich(s.z, vorschlag);
    if (!r.gesetzt.length) continue;
    eintraege.push({
      weekTag: s.weekTag, wi: s.wi, bi: s.bi, tag: s.tag, sid: s.sid || null, datum: s.datum, monat: s.datum ? s.datum.slice(0, 7) : null,
      baustelle: s.baustelle, gesetzt: r.gesetzt, konflikte: r.konflikte,
    });
  }
  return { nummer: vorschlag.nummer, felder: { ...vorschlag.felder }, wochen: [...new Set(eintraege.map((e) => e.weekTag))], eintraege };
}

/**
 * Le geste d'écriture d'une semaine, à remettre à `updateWeek(weekTag, …)` :
 * il refait la comparaison sur la cellule telle qu'elle est au moment d'écrire
 * (un champ rempli entre-temps par quelqu'un d'autre n'est pas écrasé) et ne
 * touche pas une cellule qui n'est plus la même Schicht (`sid`).
 * `bericht`, s'il est donné, reçoit une ligne par Schicht : ce qui a été écrit
 * ou pourquoi rien ne l'a été.
 */
export function wochenplanMutator(patch, weekTag, bericht = null) {
  return (week) => {
    for (const e of (patch && patch.eintraege) || []) {
      if (e.weekTag !== weekTag) continue;
      const zelle = week && week.blocks && week.blocks[e.bi] && week.blocks[e.bi].days && week.blocks[e.bi].days[e.tag];
      const melden = (mehr) => { if (bericht) bericht.push({ weekTag: e.weekTag, bi: e.bi, tag: e.tag, datum: e.datum, ...mehr }); };
      if (!zelle) { melden({ geschrieben: [], grund: "schicht_nicht_gefunden" }); continue; }
      if (e.sid && zelle.sid && zelle.sid !== e.sid) { melden({ geschrieben: [], grund: "schicht_verschoben" }); continue; }
      const r = zusatzAbgleich(zelle.z, { nummer: patch.nummer, felder: patch.felder });
      if (!r.gesetzt.length) { melden({ geschrieben: [], grund: "inzwischen_belegt", konflikte: r.konflikte }); continue; }
      zelle.z = r.z;
      melden({ geschrieben: r.gesetzt, konflikte: r.konflikte });
    }
  };
}

// ============================================================
//  « CHAQUE PLANIFICATION COMMENCE PAR LE SIPLA » (16.11.2026)
//
//  Une Schicht neuve, née du plan : un Kasten de la maison (`emptyBlock`,
//  le même que le bouton « + » du Wochenplan), le jour marqué « geplant »
//  (`markeSetzen`, comme `addForDay`), le Zusatz rempli des champs du plan
//  (SiPla, Betra, Art der Arbeit, Unterlagen), l'adresse du Kasten = lieu et
//  km du plan, l'heure seulement quand l'Abschnitt 1.4 la dit sans doute.
//  AUCUNE personne n'est posée : le planificateur les pose dans le Wochenplan,
//  et le contrôle (planKontrolle.js) lui dit ce qui manque.
// ============================================================

/**
 * Le geste d'écriture, refusé avec sa raison quand il ne doit pas se faire.
 * @param {object} p
 *   soll      rendu par planKontrolle.js `sollvorgaben()` / `planKontrolle().soll` ;
 *   datum     jour ISO voulu ; heute : jour ISO (Berlin) ; weeks : `data.weeks` ;
 *   darf      le profil écrit le Wochenplan (`darfSchreiben("plan", …)`) ;
 *   beispiel  le dossier est un exemple ; akteur : qui agit.
 * @returns {{fehler:string}|{weekTag:string, tag:number, datum:string, uhrzeit:string, mutator:Function}}
 */
export function schichtAusPlan({ soll, datum, heute = null, weeks = [], darf = false, beispiel = false, akteur = null } = {}) {
  if (!soll || !soll.nummer) return { fehler: "anlegen_ohne_nummer" };
  if (beispiel) return { fehler: "anlegen_beispiel" };
  if (!darf) return { fehler: "anlegen_kein_recht" };
  if (!akteur) return { fehler: "anlegen_akteur_fehlt" };
  if (!/^\d{4}-\d\d-\d\d$/.test(String(datum || ""))) return { fehler: "anlegen_datum_fehlt" };
  if (soll.geltung && (datum < soll.geltung.von || datum > soll.geltung.bis)) return { fehler: "anlegen_ausserhalb_geltung" };
  if (heute && datum < heute) return { fehler: "anlegen_vergangen" };
  let ziel = null;
  for (const w of weeks || []) {
    for (let d = 0; d < 7 && !ziel; d += 1) if (w && w.tag && isoDay(dayDate(w.monday, d)) === datum) ziel = { weekTag: w.tag, tag: d };
    if (ziel) break;
  }
  if (!ziel) return { fehler: "anlegen_woche_fehlt" };
  const uhrzeit = (soll.arbeitszeit && soll.arbeitszeit.uhrzeit) || "";
  return { ...ziel, datum, uhrzeit, mutator: kastenAusPlan(soll, [ziel.tag]) };
}

/**
 * Le Kasten né du plan, pour un ou plusieurs jours de la même semaine : UN bloc (une Baustelle),
 * chaque jour marqué « geplant » et rempli des champs du plan. Aucune personne n'est posée.
 * @param {object} soll      `sollvorgaben()`
 * @param {number[]} tage    les jours de la semaine, 0 = lundi
 * @returns {(week:object)=>void}  le mutateur de `updateWeek`
 */
export function kastenAusPlan(soll, tage) {
  const uhrzeit = (soll && soll.arbeitszeit && soll.arbeitszeit.uhrzeit) || "";
  const felder = (soll && soll.felder) || {};
  const adresse = (soll && soll.ort && soll.ort.adresse) || "";
  const liste = [...new Set((Array.isArray(tage) ? tage : []).filter((d) => Number.isInteger(d) && d >= 0 && d < 7))].sort((a, b) => a - b);
  return (week) => {
    if (!week || !Array.isArray(week.blocks) || !liste.length) return;
    const nb = emptyBlock();
    nb.addr = adresse;
    for (const d of liste) {
      const D = nb.days[d];
      markeSetzen(D, "geplant", true);
      if (uhrzeit) D.uhrzeit = uhrzeit;
      let z = {};
      for (const feld of ZUSATZ_TEXTFELDER) if (String(felder[feld] || "").trim()) z = textFeldSetzen(z, feld, felder[feld]);
      D.z = z;
    }
    week.blocks.push(nb);
  };
}
