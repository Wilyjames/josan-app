// ============================================================
//  PROJEKTIERUNG · LA LIAISON COMPLÈTE DOSSIER ↔ SCHICHTEN (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « le concept de connexion avec le
//  Wochenplan doit être encore optimisé, mieux établi, poussé à une nouvelle
//  dimension. »
//
//  `wochenplan.js` sait retrouver les Schichten qui citent un plan. Ce fichier
//  en fait une liaison que l'on peut CONTRÔLER, dans les deux sens :
//
//    bindung()  dossier → Schichten : chaque Schicht qui cite le plan, avec
//               ses écarts — validité (jour ET heure), état du dossier quand la
//               Schicht approche, heures contre l'Abschnitt 1.4, km / voie /
//               lieu contre le plan, Betra contre la Betra du plan, personnel
//               posé contre le besoin de la Projektierung — et ce que le
//               dossier peut écrire dans la Schicht sans rien écraser ;
//
//    tafel()    Wochenplan → dossiers : toutes les Schichten à venir classées
//               (sans numéro alors que le travail en demande un, numéro sans
//               dossier, Entwurf, zur Planprüfung, geprüft, plan expiré ou qui
//               expire, plan relu), les compteurs des tuiles, et l'urgence par
//               la date de la prochaine Schicht.
//
//  Deux espèces de constat, jamais mélangées :
//    abweichung  un écart établi par les données (à corriger) ;
//    hinweis     ce qui ne peut pas être décidé d'ici (à regarder).
//  Les phrases d'écran vivent dans hinweisTextWochenplan.js.
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { ZUSTAND, modellMitKorrekturen, planVon } from "./dossier.js";
import { FELD_STATUS, geltung, schichtSchluessel, schichtenLesen, vorschlagFuerSchicht, wochenplanPatch, zusatzAbgleich } from "./wochenplan.js";
import { SICHERUNGS_CODES, STUFE, bedarfVon, besetzungPruefen } from "./besetzung.js";
import { nummerKanon } from "./siplaNummer.js"; import { keinWerktag } from "./werktag1224.js";

export { STUFE };

/**
 * Les seuils de la liaison. Aucun n'est une règle officielle : ce sont des
 * réglages, chacun avec sa source, et l'appelant peut les remplacer.
 */
export const BINDUNG_PARAMETER = Object.freeze({
  /** Une Schicht qui commence dans ce délai sur un dossier non contrôlé est un écart. */
  pruefFristTage: { wert: 1, einheit: "Tage", min: 0, max: 30, quelle: "Vorgabe des Eigentümers (16.11.2026): eine Schicht, die morgen läuft, auf einem nicht geprüften Dossier ist eine Abweichung" },
  /** Un plan qui cesse de valoir dans ce délai est annoncé. */
  ablaufWarnTage: { wert: 7, einheit: "Tage", min: 0, max: 60, quelle: "Vorgabe des Hauses (einstellbar); keine amtliche Frist" },
  /** Les paliers d'urgence, en jours jusqu'à la prochaine Schicht : sofort, hoch, mittel. */
  dringlichTage: { wert: Object.freeze([1, 3, 7]), einheit: "Tage", quelle: "Vorgabe des Hauses (einstellbar)" },
});
/** D'où vient la règle « ce travail demande un Sicherungsplan » du tableau de bord. */
export const QUELLE_SIPLA_NOETIG = "Vordruck 132.0118V10: die Sicherungsmaßnahmen (2.1, 2.2) und die Planung der Warnsignalgeber (3.5) stehen im Sicherungsplan";

const werteVon = (parameter = {}) => {
  const aus = {};
  for (const [k, p] of Object.entries(BINDUNG_PARAMETER)) aus[k] = parameter[k] ?? p.wert;
  return aus;
};

export const DRINGLICHKEIT = Object.freeze({ UEBERFAELLIG: "ueberfaellig", SOFORT: "sofort", HOCH: "hoch", MITTEL: "mittel", NORMAL: "normal", OHNE_TERMIN: "ohne_termin" });
const RANG = { ueberfaellig: 0, sofort: 1, hoch: 2, mittel: 3, normal: 4, ohne_termin: 5 };

/** L'urgence par le nombre de jours jusqu'à la prochaine Schicht. */
export function dringlichkeit(tage, grenzen = BINDUNG_PARAMETER.dringlichTage.wert) {
  if (tage == null) return DRINGLICHKEIT.OHNE_TERMIN;
  if (tage < 0) return DRINGLICHKEIT.UEBERFAELLIG;
  if (tage <= grenzen[0]) return DRINGLICHKEIT.SOFORT;
  if (tage <= grenzen[1]) return DRINGLICHKEIT.HOCH;
  if (tage <= grenzen[2]) return DRINGLICHKEIT.MITTEL;
  return DRINGLICHKEIT.NORMAL;
}

// ── Jours et heures : des jours ISO, des minutes, aucun fuseau ─────────
const tagZahl = (iso) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
  return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null;
};
/** Nombre de jours de `a` à `b` (jours ISO) ; null quand l'un manque. */
export function tageZwischen(a, b) {
  const x = tagZahl(a), y = tagZahl(b);
  return x == null || y == null ? null : y - x;
}
const minVon = (hhmm) => {
  const m = /^(\d{1,2})[:.](\d\d)$/.exec(String(hhmm || "").trim());
  return m && +m[1] <= 24 && +m[2] <= 59 ? +m[1] * 60 + +m[2] : null;
};
const zeitpunkt = (iso, hhmm) => {
  const t = tagZahl(iso), m = minVon(hhmm);
  return t == null || m == null ? null : t * 1440 + m;
};
const isoVonDe = (tt, mm, jjjj) => `${jjjj}-${mm}-${tt}`;
const zweistellig = (hhmm) => { const m = minVon(hhmm); return m == null ? null : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

/** Le début et la fin d'une Schicht en minutes ; une fin avant le début passe minuit. */
function schichtIntervall(s) {
  const a = zeitpunkt(s.datum, s.von), b = zeitpunkt(s.datum, s.bis);
  if (a == null || b == null) return null;
  return [a, b <= a ? b + 1440 : b];
}

// ── L'Abschnitt 1.4 : « Dauer der Arbeiten (am/von – bis, Datum, Uhrzeit) » ──
const DATUM = "(\\d\\d)\\.(\\d\\d)\\.(\\d{4})";
const ZEIT = "(\\d{1,2}[:.]\\d\\d)";
const BIS = "\\s*(?:Uhr)?\\s*(?:[-–]|bis)\\s*";
const RE_ZEITRAUM = new RegExp(`${DATUM}\\s*[/,]?\\s*(?:um\\s*)?${ZEIT}${BIS}${DATUM}\\s*[/,]?\\s*(?:um\\s*)?${ZEIT}`);
const RE_TAEGLICH = new RegExp(`(?:täglich|jeweils|nachts|tagsüber|werktags)[^0-9]{0,24}${ZEIT}${BIS}${ZEIT}`, "i");
const RE_TAGE = new RegExp(`${DATUM}${BIS}${DATUM}`);

/**
 * Les heures de travail que le plan dit lui-même (Abschnitt 1.4), quand elles
 * se lisent. Deux formes sont reconnues, et rien d'autre :
 *   zeitraum  « 09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr » ;
 *   taeglich  « 09.03.2026 - 20.03.2026, jeweils 22:00 - 05:00 Uhr ».
 * Un texte présent mais d'une autre forme ressort dans `unlesbar`.
 */
export function arbeitszeiten(modell) {
  const fenster = [];
  const unlesbar = [];
  for (const a of (modell && modell.abschnitte1) || []) {
    const text = String(a.dauer || "").trim();
    if (!text) continue;
    const t = RE_TAEGLICH.exec(text);
    if (t) {
      const werktags = /^werktags/i.test(t[0]);
      const tage = RE_TAGE.exec(text);
      fenster.push({
        art: "taeglich", ...(werktags ? { werktags: true } : {}), vonZeit: zweistellig(t[1]), bisZeit: zweistellig(t[2]), text,
        vonTag: tage ? isoVonDe(tage[1], tage[2], tage[3]) : null, bisTag: tage ? isoVonDe(tage[4], tage[5], tage[6]) : null,
      });
      continue;
    }
    const z = RE_ZEITRAUM.exec(text);
    if (z) {
      fenster.push({ art: "zeitraum", vonTag: isoVonDe(z[1], z[2], z[3]), vonZeit: zweistellig(z[4]), bisTag: isoVonDe(z[5], z[6], z[7]), bisZeit: zweistellig(z[8]), text });
      continue;
    }
    unlesbar.push(text);
  }
  return { fenster: fenster.filter((f) => f.vonZeit && f.bisZeit), unlesbar };
}

const ueberlappt = (a, b) => a[0] < b[1] && b[0] < a[1];
const innerhalb = (a, b) => a[0] >= b[0] && a[1] <= b[1];
const ueberhang = (a, b) => Math.max(0, b[0] - a[0]) + Math.max(0, a[1] - b[1]);

/** La Schicht contre UNE fenêtre du plan : innerhalb, ueberragt (minutes), tageszeit, ausserhalb. */
function gegenFenster(iv, s, f, stammdaten) {
  if (f.art === "taeglich") {
    if ((f.vonTag && s.datum < f.vonTag) || (f.bisTag && s.datum > f.bisTag)) return { urteil: "ausserhalb" };
    // « werktags » : lundi à samedi, sans les jours fériés légaux du Bundesland de la Baustelle (werktag1224.js).
    const frei = f.werktags ? keinWerktag(s.datum, { stammdaten, namen: [s.baustelle, s.adresse] }) : null; if (frei) return { urteil: "ausserhalb", frei };
    const a = minVon(f.vonZeit), b = minVon(f.bisZeit);
    const basis = tagZahl(s.datum) * 1440;
    // La fenêtre du jour, et celle de la veille quand elle passe minuit.
    const kandidaten = [basis, basis - 1440].map((t) => [t + a, t + (b <= a ? b + 1440 : b)]);
    if (kandidaten.some((k) => innerhalb(iv, k))) return { urteil: "innerhalb" };
    const k = kandidaten.find((x) => ueberlappt(iv, x));
    return k ? { urteil: "ueberragt", minuten: ueberhang(iv, k) } : { urteil: "ausserhalb" };
  }
  const ganz = [zeitpunkt(f.vonTag, f.vonZeit), zeitpunkt(f.bisTag, f.bisZeit)];
  if (ganz[0] == null || ganz[1] == null) return { urteil: null };
  if (!ueberlappt(iv, ganz)) return { urteil: "ausserhalb" };
  if (!innerhalb(iv, ganz)) return { urteil: "ueberragt", minuten: ueberhang(iv, ganz) };
  // « 08:00 … 17:00 » aux deux bouts d'une période de plusieurs jours : le
  // formulaire ne dit pas si c'est une plage continue ou un horaire de jour.
  // Une Schicht entièrement hors de cet horaire se signale, sans plus.
  const a = minVon(f.vonZeit), b = minVon(f.bisZeit);
  if (f.vonTag !== f.bisTag && a < b) {
    const basis = tagZahl(s.datum) * 1440;
    if (![basis, basis + 1440].some((t) => ueberlappt(iv, [t + a, t + b]))) return { urteil: "tageszeit" };
  }
  return { urteil: "innerhalb" };
}
const GUETE = { innerhalb: 0, ueberragt: 1, tageszeit: 2, ausserhalb: 3 };

// ── Lieu : km, voie, noms de lieu ──────────────────────────────────────
const RE_KM = /\bkm:?\s*(\d{1,3}[.,]\d{1,3})\b/gi;
const RE_GLEIS = /\bGl(?:eis|\.)\s*(\d{1,3}[a-z]?)\b/gi;
/** Des mots qui ne nomment aucun lieu. */
const KEIN_ORT = new Set(["bahnhof", "strecke", "gleis", "gleise", "weiche", "weichen", "signal", "signale", "nach", "zwischen", "richtungsgleis", "sicherung", "sicherungsplan", "baustelle", "freie", "sipla", "betra"]);
const kmZahl = (t) => Number(String(t).replace(",", "."));
const funde = (re, text) => [...String(text || "").matchAll(re)].map((m) => m[1]);
const worte = (text) => new Set(String(text || "").toLowerCase().split(/[^a-zäöüß]+/).filter((w) => w.length >= 4 && !KEIN_ORT.has(w)));

/** Ce que le plan dit de son lieu : l'enveloppe des km (Annäherungsstrecken comprises), les voies nommées, les noms de lieu. */
export function planOrt(modell, plan) {
  const kms = [];
  const texte = [];
  for (const g of (modell && modell.gleise) || []) { kms.push(g.kmVon, g.kmBis); texte.push(g.name); }
  for (const a of (modell && modell.abschnitte1) || []) { kms.push(a.kmVon, a.kmBis); texte.push(a.gleis); }
  // Les postes et les points de déclenchement se tiennent au Beginn der Annäherungsstrecke.
  for (const b of (plan && plan.blaetter) || []) kms.push(b.links && b.links.beginnKm, b.rechts && b.rechts.beginnKm);
  const zahlen = kms.filter((x) => typeof x === "number" && Number.isFinite(x));
  const ortTexte = ((modell && modell.abschnitte1) || []).flatMap((a) => [a.betriebsstelle, String(a.strecke || "").replace(/^.*VzG-Strecke:/, "")]);
  return {
    kmKlein: zahlen.length ? Math.min(...zahlen) : null, kmGross: zahlen.length ? Math.max(...zahlen) : null,
    gleise: [...new Set(texte.flatMap((t) => funde(RE_GLEIS, t)).map((x) => x.toLowerCase()))],
    worte: worte(ortTexte.filter(Boolean).join(" ")), text: [...new Set(ortTexte.filter(Boolean).map((t) => String(t).trim()))].join(" · "),
  };
}

/** Ce que la Schicht dit de son lieu, dans ses textes libres. */
export function schichtOrt(s) {
  const z = s.z || {};
  const alles = [s.baustelle, s.adresse, s.treffpunkt, z.artDerArbeit, z.sipla, z.unterlagen].filter(Boolean).join(" \n ");
  return {
    km: funde(RE_KM, alles).map(kmZahl).filter((x) => Number.isFinite(x)),
    gleise: [...new Set(funde(RE_GLEIS, alles).map((x) => x.toLowerCase()))],
    worte: worte([s.baustelle, s.adresse].filter(Boolean).join(" ")),
  };
}

const betraKern = (t) => String(t || "").toLowerCase().replace(/betra|nr\.?|[^a-z0-9]/g, "");

const GEPRUEFT = new Set([ZUSTAND.GEPRUEFT, ZUSTAND.EXPORTIERT]);
const SPUR_ZUSTAND = {
  angelegt: ZUSTAND.ENTWURF, zur_pruefung: ZUSTAND.ZUR_PRUEFUNG, geprueft: ZUSTAND.GEPRUEFT, exportiert: ZUSTAND.EXPORTIERT,
  zurueckgegeben: ZUSTAND.ENTWURF, wieder_geoeffnet: ZUSTAND.ENTWURF,
};

/**
 * L'état du dossier à la fin d'un jour donné, relu dans son fil (`spur`).
 * `null` : le dossier n'existait pas encore, ou son fil ne permet pas de le dire.
 */
export function zustandAm(dossier, datum) {
  const spur = (dossier && dossier.spur) || [];
  let zustand = null;
  let gelesen = false;
  for (const e of spur) {
    const tag = e && e.zeit ? berlinTag(e.zeit) : "";
    if (!tag) continue;
    gelesen = true;
    if (tag > datum) break;
    if (SPUR_ZUSTAND[e.aktion]) zustand = SPUR_ZUSTAND[e.aktion];
  }
  return gelesen ? zustand : undefined;
}

/** Les constats d'UNE Schicht contre le plan (hors personnel). */
function schichtBefunde(s, k) {
  const aus = [];
  const melde = (code, stufe, mehr = {}) => aus.push({ code, stufe, ...mehr });
  if (s.entfaellt) { melde("schicht_entfaellt", STUFE.HINWEIS, { status: s.status }); return { befunde: aus, lage: null }; }
  const iv = schichtIntervall(s);
  const g = k.geltung;

  // ── Validité : le jour, puis l'heure aux deux jours de bord ──
  let lage = null;
  if (g && s.datum) {
    lage = "innerhalb";
    if (s.datum < g.von) { lage = "vor"; melde("schicht_vor_geltung", STUFE.ABWEICHUNG, { datum: s.datum, von: g.von }); }
    else if (s.datum > g.bis) { lage = "nach"; melde("schicht_nach_geltung", STUFE.ABWEICHUNG, { datum: s.datum, bis: g.bis }); }
    else {
      const ab = zeitpunkt(g.von, g.vonZeit), ende = zeitpunkt(g.bis, g.bisZeit);
      if (iv && ab != null && iv[0] < ab) { lage = "rand_vor"; melde("schicht_beginn_vor_inkrafttreten", STUFE.ABWEICHUNG, { beginn: s.von, inKraft: g.vonZeit }); }
      if (iv && ende != null && iv[1] > ende) { lage = "rand_nach"; melde("schicht_ende_nach_ausserkrafttreten", STUFE.ABWEICHUNG, { ende: s.bis, ausserKraft: g.bisZeit }); }
      if (!iv && ((s.datum === g.von && g.vonZeit) || (s.datum === g.bis && g.bisZeit))) melde("randtag_ohne_schichtzeit", STUFE.HINWEIS, { datum: s.datum });
    }
  }

  // ── Heures de la Schicht contre l'Abschnitt 1.4 ──
  if (k.zeiten.fenster.length && lage !== "vor" && lage !== "nach") {
    if (!iv) melde("schichtzeit_fehlt", STUFE.HINWEIS, { uhrzeit: s.uhrzeit });
    else {
      const urteile = k.zeiten.fenster.map((f) => ({ ...gegenFenster(iv, s, f, k.stammdaten), fenster: f })).filter((u) => u.urteil);
      const bestes = urteile.sort((a, b) => GUETE[a.urteil] - GUETE[b.urteil])[0];
      const dazu = bestes ? { schicht: `${s.von}–${s.bis}`, plan: bestes.fenster.text } : null;
      if (bestes && bestes.urteil === "ausserhalb") { const tag = bestes.frei && bestes.frei.grund === "feiertag"; melde(tag ? "schicht_an_feiertag" : "schicht_ausserhalb_arbeitszeit", STUFE.ABWEICHUNG, tag ? { ...dazu, datum: s.datum, land: bestes.frei.land || null } : dazu); }
      if (bestes && bestes.urteil === "ueberragt") melde("schicht_ueberragt_arbeitszeit", STUFE.HINWEIS, { ...dazu, minuten: bestes.minuten });
      if (bestes && bestes.urteil === "tageszeit") melde("schicht_ausserhalb_tageszeit_des_plans", STUFE.HINWEIS, dazu);
    }
  }

  // ── État du dossier quand la Schicht approche (ou a déjà tourné) ──
  if (s.vergangen) {
    const damals = zustandAm(k.dossier, s.datum);
    if (damals !== undefined && !GEPRUEFT.has(damals)) melde("schicht_lief_ohne_gepruefte_projektierung", STUFE.ABWEICHUNG, { datum: s.datum, zustand: damals || "ohne_dossier" });
  } else if (!GEPRUEFT.has(k.zustand)) {
    const nah = s.tageBis != null && s.tageBis <= k.werte.pruefFristTage;
    melde(nah ? "dossier_nicht_geprueft_schicht_steht_an" : "dossier_nicht_geprueft", nah ? STUFE.ABWEICHUNG : STUFE.HINWEIS, { zustand: k.zustand, tage: s.tageBis });
  }

  // ── Betra ──
  const betraSchicht = String((s.z && s.z.betra) || "").trim();
  if (betraSchicht && k.betra) {
    const a = betraKern(betraSchicht), b = betraKern(k.betra);
    if (a && b && !a.includes(b) && !b.includes(a)) melde("betra_weicht_ab", STUFE.ABWEICHUNG, { schicht: betraSchicht, plan: k.betra });
  } else if (betraSchicht && !k.betra) melde("plan_ohne_betra", STUFE.HINWEIS, { schicht: betraSchicht });

  // ── km, voie, lieu : seulement ce que la Schicht porte ──
  const ort = schichtOrt(s);
  if (k.ort.kmKlein != null) {
    const draussen = ort.km.filter((x) => x < k.ort.kmKlein - 1e-9 || x > k.ort.kmGross + 1e-9);
    if (draussen.length) melde("km_ausserhalb_plan", STUFE.ABWEICHUNG, { km: draussen, kmVon: k.ort.kmKlein, kmBis: k.ort.kmGross });
  }
  if (ort.gleise.length && k.ort.gleise.length && !ort.gleise.some((x) => k.ort.gleise.includes(x))) melde("gleis_nicht_im_plan", STUFE.ABWEICHUNG, { schicht: ort.gleise, plan: k.ort.gleise });
  if (k.ort.worte.size && ort.worte.size && ![...ort.worte].some((w) => k.ort.worte.has(w))) melde("ort_nicht_wiedergefunden", STUFE.HINWEIS, { schicht: s.baustelle, plan: k.ort.text });

  if (s.nummern.length > 1) melde("mehrere_sipla_in_schicht", STUFE.HINWEIS, { nummern: s.nummern });
  return { befunde: aus, lage };
}

const schlimmste = (befunde) => (befunde.some((b) => b.stufe === STUFE.ABWEICHUNG) ? STUFE.ABWEICHUNG : befunde.length ? STUFE.HINWEIS : "ok");

/**
 * La liaison d'un dossier avec le Wochenplan.
 *
 * @param {object} p
 *   dossier     le dossier ouvert (dossier.js) ;
 *   plan        son calcul (planVon) — refait ici s'il manque ;
 *   weeks       `data.weeks` ;
 *   heute       jour ISO « AAAA-MM-JJ » (Berlin) ; sans lui, rien n'est « à venir » ni « passé » ;
 *   qualis      le registre des titres (`null` = pas encore lu) ;
 *   stammdaten  `data.stammdaten` (pour retrouver l'identifiant d'une personne) ;
 *   parameter   remplacements de BINDUNG_PARAMETER ; haus : réglages de la maison pour planVon.
 * @returns {{nummer:string|null, zustand:string, geprueft:boolean, geltung:object|null, schichten:Array, naechste:object|null,
 *   dringlichkeit:string, bedarf:object, vorschlag:object, zaehler:object, hinweise:Array}}
 */
export function bindung({ dossier, plan = null, weeks = [], heute = null, qualis = null, stammdaten = null, parameter = {}, haus = undefined } = {}) {
  if (!dossier || !dossier.modell || !dossier.modell.kopf || !dossier.modell.kopf.nummer) {
    return { nummer: null, zustand: null, geprueft: false, geltung: null, schichten: [], naechste: null, dringlichkeit: DRINGLICHKEIT.OHNE_TERMIN, bedarf: bedarfVon(null), vorschlag: null, zaehler: zaehlerVon([]), hinweise: [{ code: "kein_sicherungsplan", stufe: STUFE.HINWEIS }] };
  }
  const werte = werteVon(parameter);
  const modell = modellMitKorrekturen(dossier.modell, dossier.korrekturen || {});
  const rechnung = plan || planVon(dossier, { haus });
  const nummer = nummerKanon(modell.kopf.nummer);
  const g = geltung(modell.kopf);
  const bedarf = bedarfVon(rechnung);
  const vorschlag = vorschlagFuerSchicht(modell, rechnung, { zustand: dossier.zustand, bedarf });
  const zeiten = arbeitszeiten(modell);
  const k = { dossier, stammdaten, zustand: dossier.zustand, geltung: g, zeiten, werte, betra: modell.kopf.betra || "", ort: planOrt(modell, rechnung) };

  const schichten = schichtenLesen(weeks, nummer).filter((s) => s.nummern.includes(nummer)).map((roh) => {
    const tageBis = heute && roh.datum ? tageZwischen(heute, roh.datum) : null;
    const s = { ...roh, schluessel: schichtSchluessel(roh), tageBis, vergangen: tageBis != null && tageBis < 0 };
    const { befunde, lage } = schichtBefunde(s, k);
    // Le personnel se juge sur ce qui vient : une Schicht passée ou annulée n'a plus rien à pourvoir.
    const besetzung = s.entfaellt || s.vergangen ? null : besetzungPruefen(bedarf, s.personal, { datum: s.datum, qualis, stammdaten });
    if (besetzung) befunde.push(...besetzung.befunde);
    const abgleich = zusatzAbgleich(s.z, vorschlag);
    const uebernehmbar = !s.entfaellt && !s.vergangen && abgleich.gesetzt.length > 0;
    return {
      ...s, lage, imZeitraum: lage == null ? null : lage === "innerhalb", befunde, stufe: schlimmste(befunde), besetzung,
      uebernahme: { felder: abgleich.felder, gesetzt: abgleich.gesetzt, belegt: abgleich.belegt, konflikte: abgleich.konflikte, uebernehmbar },
      ziel: { view: "plan", weekTag: s.weekTag, bi: s.bi },
    };
  }).sort((a, b) => String(a.datum || "9").localeCompare(String(b.datum || "9")) || a.wi - b.wi || a.bi - b.bi);

  const kommend = schichten.filter((s) => !s.vergangen && !s.entfaellt);
  const naechste = kommend[0] || null;
  const hinweise = [];
  const melde = (code, mehr = {}, stufe = STUFE.HINWEIS) => hinweise.push({ code, stufe, ...mehr });
  if (!schichten.length) melde("keine_schicht_im_wochenplan");
  if (!g) melde("geltung_unbekannt");
  if (zeiten.unlesbar.length) melde("arbeitszeit_nicht_lesbar", { text: zeiten.unlesbar.join(" · ") });
  if (g && heute) {
    const rest = tageZwischen(heute, g.bis);
    if (rest < 0) melde("plan_abgelaufen", { bis: g.bis }, kommend.length ? STUFE.ABWEICHUNG : STUFE.HINWEIS);
    else if (rest <= werte.ablaufWarnTage) melde("plan_laeuft_ab", { bis: g.bis, tage: rest });
  }
  for (const h of vorschlag.hinweise) melde(h.code);
  for (const h of bedarf.hinweise) if (h.code !== "bedarf_offen") melde(h.code, { ...h });

  return {
    nummer, zustand: dossier.zustand, version: dossier.version, geprueft: GEPRUEFT.has(dossier.zustand), geltung: g,
    schichten, naechste, dringlichkeit: dringlichkeit(naechste ? naechste.tageBis : null, werte.dringlichTage),
    bedarf, vorschlag, zaehler: zaehlerVon(schichten), hinweise,
  };
}

function zaehlerVon(schichten) {
  const kommend = schichten.filter((s) => !s.vergangen && !s.entfaellt);
  const hat = (s, code) => s.befunde.some((b) => b.code === code);
  return {
    schichten: schichten.length, kommend: kommend.length, vergangen: schichten.filter((s) => s.vergangen).length,
    entfallen: schichten.filter((s) => s.entfaellt).length,
    abweichungen: kommend.filter((s) => s.stufe === STUFE.ABWEICHUNG).length,
    hinweise: kommend.filter((s) => s.stufe === STUFE.HINWEIS).length,
    ohneBefund: kommend.filter((s) => s.stufe === "ok").length,
    ausserhalbGeltung: schichten.filter((s) => !s.entfaellt && s.lage && s.lage !== "innerhalb").length,
    besetzungFehlt: kommend.filter((s) => hat(s, "besetzung_fehlt")).length,
    qualifikationAbgelaufen: kommend.filter((s) => hat(s, "qualifikation_abgelaufen")).length,
    uebernehmbar: kommend.filter((s) => s.uebernahme.uebernehmbar).length,
    konflikte: kommend.filter((s) => s.uebernahme.konflikte.length > 0).length,
    vergangenAbweichungen: schichten.filter((s) => s.vergangen && s.stufe === STUFE.ABWEICHUNG).length,
  };
}

/**
 * Ce que le bouton « In den Wochenplan übernehmen » remet au Wochenplan :
 * les Schichten à venir où un champ vide peut être rempli. `auswahl` : des
 * clefs de Schicht ; absent = toutes.
 */
export function bindungPatch(b, { auswahl = null } = {}) {
  if (!b || !b.vorschlag) return { nummer: null, felder: {}, wochen: [], eintraege: [] };
  return wochenplanPatch(b.vorschlag, b.schichten.filter((s) => s.uebernahme.uebernehmbar), { auswahl });
}

// ============================================================
//  LE TABLEAU DE BORD : Wochenplan → dossiers
// ============================================================

/** La validité d'un dossier, sous la forme que `tafel()` lit dans `geltungen`. */
export const geltungVonDossier = (dossier) => geltung(dossier && dossier.modell && dossier.modell.kopf);

/** Pourquoi cette Schicht sans numéro de plan en demande un (codes), ou liste vide. */
export function siplaNoetigGruende(s) {
  const gruende = [];
  if (String((s.z && s.z.sipla) || "").trim()) gruende.push("sipla_text_ohne_nummer");
  const codes = new Set([...s.personal.personen.map((p) => p.code), ...s.personal.offenePositionen.map((o) => o.code)]);
  if (codes.has("400") || codes.has("425")) gruende.push("warnsystem_im_personal");
  else if (SICHERUNGS_CODES.some((c) => codes.has(c))) gruende.push("sicherungspersonal_gesetzt");
  if (s.atwsMaterial) gruende.push("atws_material_am_kasten");
  return gruende;
}

const KLASSE_RANG = { ohne_dossier: 0, entwurf: 1, zur_pruefung: 2, geprueft: 3 };
const klasseVon = (zustand) => (zustand === ZUSTAND.EXPORTIERT || zustand === ZUSTAND.GEPRUEFT ? "geprueft" : zustand === ZUSTAND.ZUR_PRUEFUNG ? "zur_pruefung" : zustand === ZUSTAND.ENTWURF ? "entwurf" : "ohne_dossier");

/**
 * Le tableau de bord du module : toutes les Schichten à venir, classées.
 *
 * @param {object} p
 *   weeks       `data.weeks` ;
 *   eintraege   l'index des dossiers (repository.auflisten().eintraege) ;
 *   heute       jour ISO (Berlin) ;
 *   geltungen   { [id du dossier ou numéro du plan]: {von, bis} } pour les lignes d'index qui ne portent
 *               pas leur validité (l'index d'aujourd'hui ne la porte pas ; `geltungVonDossier`) ;
 *   parameter   remplacements de BINDUNG_PARAMETER.
 * @returns {{zeilen:Array, ohneSipla:Array, kpis:object, hinweise:Array}}
 */
export function tafel({ weeks = [], eintraege = [], heute = null, geltungen = {}, parameter = {} } = {}) {
  const werte = werteVon(parameter);
  const hinweise = [];
  if (!heute) hinweise.push({ code: "heute_fehlt", stufe: STUFE.HINWEIS });
  const tage = (datum) => (heute && datum ? tageZwischen(heute, datum) : null);
  const kommend = schichtenLesen(weeks).filter((s) => !s.entfaellt && s.datum && (!heute || s.datum >= heute));

  // ── Les dossiers par numéro : le plus récemment LU fait foi, les autres sont d'anciennes lectures ──
  const jeNummer = new Map();
  for (const e of eintraege || []) {
    if (!e || !e.nummer) continue;
    const n = nummerKanon(e.nummer);
    jeNummer.set(n, [...(jeNummer.get(n) || []), e]);
  }
  for (const liste of jeNummer.values()) liste.sort((a, b) => String(b.angelegt || b.geaendert || "").localeCompare(String(a.angelegt || a.geaendert || "")));
  const geltungVon = (e) => (e && (e.geltung || geltung({ inKraft: e.inKraft, ausserKraft: e.ausserKraft }) || geltungen[e.id] || geltungen[nummerKanon(e.nummer)])) || null;

  // ── Les Schichten par numéro cité ──
  const jeZitat = new Map();
  const ohneSipla = [];
  for (const s of kommend) {
    if (!s.nummern.length) {
      const gruende = siplaNoetigGruende(s);
      if (gruende.length) ohneSipla.push({ schluessel: schichtSchluessel(s), wi: s.wi, weekTag: s.weekTag, bi: s.bi, tag: s.tag, datum: s.datum, baustelle: s.baustelle, uhrzeit: s.uhrzeit, gruende, tageBis: tage(s.datum), dringlichkeit: dringlichkeit(tage(s.datum), werte.dringlichTage), ziel: { view: "plan", weekTag: s.weekTag, bi: s.bi } });
      continue;
    }
    for (const n of s.nummern) jeZitat.set(n, [...(jeZitat.get(n) || []), s]);
  }
  ohneSipla.sort((a, b) => a.datum.localeCompare(b.datum) || a.baustelle.localeCompare(b.baustelle));

  const zeile = (nummer, schichten, dossiers) => {
    const sortiert = [...schichten].sort((a, b) => a.datum.localeCompare(b.datum));
    const erste = sortiert[0] || null;
    const letzte = sortiert[sortiert.length - 1] || null;
    const aktuell = dossiers[0] || null;
    const klasse = klasseVon(aktuell && aktuell.zustand);
    const g = geltungVon(aktuell);
    const tageBis = erste ? tage(erste.datum) : null;
    const marken = [];
    let ablaufInTagen = null;
    if (aktuell && !g) marken.push("geltung_unbekannt");
    if (g && heute) {
      ablaufInTagen = tageZwischen(heute, g.bis);
      if (ablaufInTagen < 0) marken.push("abgelaufen");
      else if (ablaufInTagen <= werte.ablaufWarnTage) marken.push("laeuft_ab");
    }
    const nachAblauf = g ? sortiert.filter((s) => s.datum > g.bis).length : 0;
    const vorBeginn = g ? sortiert.filter((s) => s.datum < g.von).length : 0;
    if (nachAblauf && !marken.includes("abgelaufen")) marken.push("schichten_nach_ablauf");
    if (vorBeginn) marken.push("schichten_vor_beginn");
    if (dossiers.length > 1) marken.push("neue_fassung");
    if (aktuell && klasse === "entwurf" && aktuell.version > 1) marken.push("wieder_geoeffnet");
    const frist = klasse !== "geprueft" && tageBis != null && tageBis <= werte.pruefFristTage;
    if (frist) marken.push("frist");
    if (!erste) marken.push("ohne_schicht");
    const aufgabe = klasse === "ohne_dossier" ? "lesen"
      : marken.includes("abgelaufen") && erste ? "plan_erneuern"
        : klasse === "entwurf" ? "projektieren"
          : klasse === "zur_pruefung" ? "pruefen"
            : nachAblauf ? "plan_erneuern" : marken.includes("laeuft_ab") && erste ? "ablauf_beachten" : null;
    return {
      nummer, id: aktuell ? aktuell.id : null, eintrag: aktuell, aeltere: dossiers.slice(1), zustand: aktuell ? aktuell.zustand : null, klasse, marken, aufgabe,
      baustelle: erste ? erste.baustelle : "", naechste: erste ? erste.datum : null, letzte: letzte ? letzte.datum : null, tageBis,
      dringlichkeit: aufgabe ? dringlichkeit(tageBis, werte.dringlichTage) : DRINGLICHKEIT.NORMAL,
      schichtenZahl: sortiert.length, nachAblauf, vorBeginn, geltung: g, ablaufInTagen,
      schichten: sortiert.map((s) => ({ schluessel: schichtSchluessel(s), wi: s.wi, weekTag: s.weekTag, bi: s.bi, tag: s.tag, datum: s.datum, baustelle: s.baustelle })),
      ziel: erste ? { view: "plan", weekTag: erste.weekTag, bi: erste.bi } : null,
    };
  };

  const zeilen = [...jeZitat.entries()].map(([nummer, schichten]) => zeile(nummer, schichten, jeNummer.get(nummer) || []));
  // Un dossier pas encore contrôlé reste une tâche même sans Schicht au plan.
  for (const [nummer, dossiers] of jeNummer) {
    if (jeZitat.has(nummer) || klasseVon(dossiers[0].zustand) === "geprueft") continue;
    zeilen.push(zeile(nummer, [], dossiers));
  }
  // L'urgence d'abord : ce qui demande un geste, par date de la prochaine Schicht ; le reste ensuite.
  zeilen.sort((a, b) => (a.aufgabe ? 0 : 1) - (b.aufgabe ? 0 : 1)
    || RANG[a.dringlichkeit] - RANG[b.dringlichkeit]
    || String(a.naechste || "9").localeCompare(String(b.naechste || "9"))
    || KLASSE_RANG[a.klasse] - KLASSE_RANG[b.klasse] || a.nummer.localeCompare(b.nummer));

  const mitSchicht = zeilen.filter((z) => z.schichtenZahl > 0);
  const zahl = (klasse) => zeilen.filter((z) => z.klasse === klasse).length;
  const schichtenIn = (klasse) => mitSchicht.filter((z) => z.klasse === klasse).reduce((s, z) => s + z.schichtenZahl, 0);
  const mit = (marke) => zeilen.filter((z) => z.marken.includes(marke)).length;
  if (zeilen.some((z) => z.marken.includes("geltung_unbekannt"))) hinweise.push({ code: "geltung_im_index_fehlt", stufe: STUFE.HINWEIS });
  return {
    zeilen, ohneSipla, hinweise,
    kpis: {
      schichtenKommend: kommend.length, schichtenMitSipla: kommend.filter((s) => s.nummern.length).length, plaene: mitSchicht.length,
      ohneSipla: ohneSipla.length, ohneDossier: zahl("ohne_dossier"), entwurf: zahl("entwurf"), zurPruefung: zahl("zur_pruefung"), geprueft: zahl("geprueft"),
      abgelaufen: mit("abgelaufen"), laeuftAb: mit("laeuft_ab") + mit("schichten_nach_ablauf"), neueFassung: mit("neue_fassung"), frist: mit("frist"),
      aufgaben: zeilen.filter((z) => z.aufgabe).length,
      schichten: { ohneDossier: schichtenIn("ohne_dossier"), entwurf: schichtenIn("entwurf"), zurPruefung: schichtenIn("zur_pruefung"), geprueft: schichtenIn("geprueft") },
    },
  };
}

export { FELD_STATUS };

/**
 * L'entrée unique du calcul (contrat des modules de section) : la liaison du
 * dossier ouvert. `umfeld` porte ce que le calcul ne peut pas inventer.
 * @param {object} modell   plan lu corrigé (non utilisé seul : le dossier fait foi)
 * @param {object} plan     calcul de logic.js
 * @param {object} eigene   optionen.wochenplan (aucune saisie gardée aujourd'hui)
 * @param {object} umfeld   { haus, dossier, weeks, heute, qualis, stammdaten, parameter }
 */
export function wochenplanVon(modell, plan, eigene, umfeld = {}) {
  const dossier = umfeld.dossier || (modell && modell.kopf ? { modell, zustand: ZUSTAND.ENTWURF, korrekturen: {}, optionen: {}, spur: [] } : null);
  return bindung({ ...umfeld, dossier, plan, parameter: { ...(eigene || {}), ...(umfeld.parameter || {}) } });
}
