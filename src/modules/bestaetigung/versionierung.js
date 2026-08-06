// ============================================================
//  BESTÄTIGUNG VERSIONNÉE + RELANCES — Konzept Optimierung 08.08 §3.4.
//  Logique PURE.
//
//  « Nouvelle confirmation exigée quand change date/heure/Baustelle/
//    fonction/durée/départ/condition importante ; une correction
//    administrative sans impact n'annule pas. »
//
//  Les deux moitiés de cette phrase comptent autant. Redemander une
//  confirmation pour un espace en trop dans « 07:00 - 15:00 » apprend au
//  Mitarbeiter à cliquer sans lire — et le jour où l'horaire change
//  vraiment, il clique sans lire.
// ============================================================
import { clean } from "../../lib/format.js";

// ---------- ce qui compte, et comment on le lit ----------
/** Une heure se lit pareil écrite « 7:00-15:00 », « 07:00 - 15:00 »
 *  ou « 07.00–15.00 ». Ce n'est pas un changement de Schicht. */
export function normZeit(v) {
  return String(v || "").replace(/\s+/g, "").replace(/[.]/g, ":").replace(/[–—]/g, "-")
    .replace(/\b(\d):/g, "0$1:").toLowerCase();
}
/** Un lieu ne change pas parce qu'on corrige une majuscule ou un double
 *  espace. Il change quand c'est un AUTRE lieu. */
export function normOrt(v) {
  return clean(v).replace(/\s+/g, " ").toLowerCase();
}
export function normFeld(feld, wert) {
  if (feld === "u") return normZeit(wert);
  if (feld === "b" || feld === "t" || feld === "f") return normOrt(wert);
  return clean(wert).toLowerCase();
}

/** Deux empreintes désignent-elles la MÊME Schicht ? La comparaison passe
 *  des deux côtés par la normalisation : les empreintes déjà enregistrées
 *  restent valables — on n'invalide pas tout le monde en déployant. */
export function gleicherFingerprint(a, b) {
  const teile = (fp) => String(fp || "").split("|");
  const [ad, au, ab, at] = teile(a), [bd, bu, bb, bt] = teile(b);
  return clean(ad) === clean(bd) && normZeit(au) === normZeit(bu)
    && normOrt(ab) === normOrt(bb) && normOrt(at) === normOrt(bt);
}

const FELD_WORT = { d: "Datum", u: "Uhrzeit", b: "Baustelle", t: "Treffpunkt",
  f: "Funktion", bed: "wichtige Bedingung" };

/**
 * §3.4 — FAUT-IL REDEMANDER UNE CONFIRMATION ?
 *  alt / neu : { d, u, b, t, f?, bed? } — l'instantané confirmé et l'actuel.
 *  Rend { noetig, gruende: [{feld, wort, alt, neu}], unwesentlich: [wort] }.
 *  `unwesentlich` sert à l'expliquer : « oui, ça a bougé — non, ça ne
 *  change rien pour toi ».
 */
export function bestaetigungErneutNoetig({ alt, neu } = {}) {
  if (!alt || !neu) return { noetig: false, gruende: [], unwesentlich: [] };
  const gruende = [], unwesentlich = [];
  for (const feld of ["d", "u", "b", "t", "f", "bed"]) {
    const a = alt[feld], n = neu[feld];
    if (a === undefined && n === undefined) continue;
    if (String(a ?? "") === String(n ?? "")) continue;
    if (normFeld(feld, a) === normFeld(feld, n)) { unwesentlich.push(FELD_WORT[feld]); continue; }
    gruende.push({ feld, wort: FELD_WORT[feld], alt: a ?? "", neu: n ?? "" });
  }
  return { noetig: gruende.length > 0, gruende, unwesentlich };
}

// ============================================================
//  §3.4 LES RELANCES : simple → prioritaire → alerte EL → remplacement
// ============================================================
export const RELANCE_STUFEN = ["keine", "einfach", "prioritaer", "el_alarm", "ersatz"];
export const RELANCE_WORT = {
  keine: "keine Erinnerung nötig",
  einfach: "Erinnerung",
  prioritaer: "dringende Erinnerung",
  el_alarm: "Einsatzleiter alarmieren",
  ersatz: "Ersatz vorschlagen",
};
export const RELANCE_REGELN_STANDARD = {
  einfachAb: 96,     // h avant le départ : première relance
  prioritaerAb: 48,
  elAlarmAb: 24,
  ersatzAb: 8,       // imminente : on ne relance plus, on remplace
};
export const relanceRegelnMitStandard = (r) => ({ ...RELANCE_REGELN_STANDARD, ...(r || {}) });

/**
 * §3.4 — l'escalade. Elle ne dépend PAS du nombre de rappels déjà
 * envoyés mais du temps qui reste : à 6 h du départ, un premier silence
 * est plus grave que trois silences à deux semaines.
 *  { stundenBisStart, bestaetigt, abgelehnt?, ersatzKandidaten? }
 */
export function relanceStufe({ stundenBisStart = null, bestaetigt = false,
  abgelehnt = false, ersatzKandidaten = [] } = {}, regeln = null) {
  const R = relanceRegelnMitStandard(regeln);
  if (bestaetigt) return { stufe: "keine", wort: RELANCE_WORT.keine, text: "bestätigt", aktion: null };
  const h = stundenBisStart;
  // un refus explicite ne se relance pas : il se remplace
  if (abgelehnt) return { stufe: "ersatz", wort: RELANCE_WORT.ersatz,
    text: "abgelehnt — Ersatz nötig",
    aktion: ersatzKandidaten.length ? `verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}` : null };
  if (h == null) return { stufe: "einfach", wort: RELANCE_WORT.einfach,
    text: "noch nicht bestätigt", aktion: null };
  if (h < 0) return { stufe: "keine", wort: RELANCE_WORT.keine,
    text: "Schicht liegt in der Vergangenheit — nur der Einsatzleiter kann noch nachtragen",
    aktion: null };
  if (h <= R.ersatzAb) return { stufe: "ersatz", wort: RELANCE_WORT.ersatz,
    text: `noch ${Math.round(h)} h bis zum Start — ohne Bestätigung`,
    aktion: ersatzKandidaten.length ? `verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}`
      : "kein Ersatz bekannt — Einsatzleiter entscheiden lassen" };
  if (h <= R.elAlarmAb) return { stufe: "el_alarm", wort: RELANCE_WORT.el_alarm,
    text: `noch ${Math.round(h)} h — Einsatzleiter muss es wissen`, aktion: null };
  if (h <= R.prioritaerAb) return { stufe: "prioritaer", wort: RELANCE_WORT.prioritaer,
    text: `noch ${Math.round(h)} h bis zum Start`, aktion: null };
  if (h <= R.einfachAb) return { stufe: "einfach", wort: RELANCE_WORT.einfach,
    text: "bitte kurz bestätigen", aktion: null };
  return { stufe: "keine", wort: RELANCE_WORT.keine, text: "noch früh genug", aktion: null };
}

/** L'ordre de gravité, pour trier un tableau de relances. */
export const relanceRang = (stufe) => RELANCE_STUFEN.indexOf(stufe);

// ============================================================
//  §3.4 CONFIRMATION GROUPÉE : elle ne couvre QUE ce qui existait
// ============================================================
/**
 * « Ne couvre que les Schichten présentes au moment de la confirmation. »
 * Une Schicht ajoutée après coup n'est pas confirmée par un clic
 * antérieur — sinon « toute la semaine » signerait un blanc-seing pour
 * ce que la Disposition ajoutera demain.
 *  bestaetigung : { am: iso, schluessel?: [sKey] }
 *  schichten    : [{ sKey, angelegtAm?: iso }]
 */
export function bestaetigungDeckt(bestaetigung, schichten = []) {
  const b = bestaetigung || {};
  const bekannt = b.schluessel ? new Set(b.schluessel) : null;
  const am = String(b.am || "");
  const gedeckt = [], offen = [];
  for (const s of schichten || []) {
    if (!s) continue;
    // la liste explicite prime ; sinon la date de création fait foi
    const drin = bekannt ? bekannt.has(s.sKey)
      : !!(am && s.angelegtAm && String(s.angelegtAm) <= am);
    (drin ? gedeckt : offen).push(s.sKey);
  }
  return { gedeckt, offen, vollstaendig: offen.length === 0 };
}

// ============================================================
//  §3.4 APRÈS LA SCHICHT : plus le Mitarbeiter, mais l'Einsatzleiter
// ============================================================
export const BESTAETIGUNG_QUELLEN = ["app", "whatsapp", "telefon", "manuell"];
export const QUELLE_WORT = { app: "App", whatsapp: "WhatsApp", telefon: "Telefon",
  manuell: "manuell erfasst" };

/**
 * §3.4 — « MA ne confirme plus lui-même ; EL rétroactivement avec motif ;
 * source enregistrée. » Rend null si c'est recevable, sinon le refus.
 */
export function rueckwirkendFehler({ istEinsatzleiter = false, grund = "", quelle = "" } = {}) {
  if (!istEinsatzleiter)
    return "nach Schichtende kann nur der Einsatzleiter nachtragen";
  if (!clean(grund)) return "Grund ist Pflicht — eine nachträgliche Bestätigung ohne Grund ist nicht nachvollziehbar";
  if (!BESTAETIGUNG_QUELLEN.includes(quelle))
    return "Quelle fehlt (App, WhatsApp, Telefon oder manuell)";
  return null;
}
