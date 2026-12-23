// C2-PS-INNEN-W3 · 22.12.2026 — SIGNALE : « Was braucht heute eine Hand? » (CONTRAT-INNEN-1222). PUR.
// Placement : le temps — la vraie file des Meldungen en attente, rangée par l'échéance qui découle du moment d'arrivée et du délai du signal.
// Seulement ce qui attend vraiment ; aucun type du catalogue sans Meldung. Jamais le texte d'une Meldung ; une absence est comptée, jamais reliée ;
// un signal de paie n'existe pas ici.
import { signalVon, neuVon, BUERO } from "../../../../../signale1216/signalPlan.js";
import { WEITERE, VIEW_GESTE, familienName, einordnung, PLAN_KLASSE } from "../../../../../signale1216/signalStandard.js";
import { istPaie } from "../../signale.js";
import { txt, liste, istObj, isoTag, deDatum, tageBis, tagPlus, kontext, objekt, bedingung, modellBauen } from "./_w3.js";

/** Les pièces, de l'entrée à la sortie : l'ordre du travail. */
export const STUFEN = Object.freeze([
  { id: "ohne_frist", name: "Ohne Frist", raum: { name: "Eingang", moebel: "postfach" } },
  { id: "spaeter", name: "In den nächsten Tagen", raum: { name: "Warteraum", moebel: "regal" } },
  { id: "heute", name: "Heute", raum: { name: "Leitstand", moebel: "pult" } },
  { id: "ueberfaellig", name: "Überfällig", raum: { name: "Krisenraum", moebel: "besprechung" } },
  // une Auskunft n'est pas une Störung : personne ne doit rien faire (signalStandard.js). À côté du chemin (`neben`) : la porte de l'Überfällig mène dehors, pas ici.
  { id: "auskunft", name: "Auskunft", neben: true, raum: { name: "Ablage", moebel: "regal" } },
]);
const NUR_WISSEN = "Nur zur Kenntnis, niemand muss etwas tun";
/** Le bâtiment suivant. */
export const AUSGANG = Object.freeze({ name: "Einsatzleitung", domaene: "profil/einsatzleiter" });
/** La pièce des contenus d'aujourd'hui (Abläufe, gestes, signaux, objets d'avant) : la première règle qui convient, sinon la dernière. */
export const INHALT_ORT = Object.freeze([[new RegExp(`signaltyp:(${Object.keys(PLAN_KLASSE).filter((t) => PLAN_KLASSE[t] === "auskunft").join("|")})(?![a-z_])`), "auskunft"], [/[üu]berf[äa]llig|eskal|notfall|panne/i, "ueberfaellig"], [/heute|entscheid|sofort/i, "heute"], [/frist|f[äa]llig|l[äa]uft ab|erinner/i, "spaeter"], [/./, "ohne_frist"]]);
const PAIE = /lohn|vorschuss|gehalt/i, ABWESEND = /abwesen|krank|urlaub|^au_|_au_/i;
const PROFIL_WORT = Object.freeze({ chefin: "Geschäftsführung", master: "Administration", teamleiter: "Teamleitung", einsatzleiter: "Einsatzleitung", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft",
  statistiker: "Statistik und Rechnung", projektmanager: "Projektleitung", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", material: "Material", lnb: "Leistungsnachweise", qm: "Qualitätsmanagement" });
/** Les noms trop techniques du plan des signaux, en mots simples. */
const NAME = Object.freeze({ kv_spiegel_fehler: "Fehler beim Speichern", v2_pilot_anhalten: "Probelauf der Planung angehalten", netz_motor: "Erinnerung", push_fehlt: "Benachrichtigungen nicht eingerichtet",
  quelle_veraltet: "Angaben veraltet", traeger_ohne_recht: "Zuständige Person ohne Recht", kette_woche_offen: "Abschluss der Woche offen", assistent_relais: "Weitergegebene Frage" });
/** Qui s'occupe d'une maison, quand la cloche ne nomme personne. */
const HAUS_WEM = Object.freeze({ antraege: "Teamleitung", wochenplan: "Einsatzleitung", verwaltung: "Verwaltung", berichte: "Leistungsnachweise", kraftstoff: "Kraftstoff", fahrgemeinschaft: "Fahrgemeinschaft", fuhrpark: "Fuhrpark", unterkunft: "Unterkunft", material: "Material", qm: "Qualitätsmanagement",
  projektmanager: "Projektleitung", finanzen: "Statistik und Rechnung", statistiker: "Statistik und Rechnung", teamleiter: "Teamleitung", chefin: "Geschäftsführung", administrator: "Administration" });

export function planTyp(typ) {
  const t = txt(typ);
  if (!t || PAIE.test(t)) return null;
  const s = signalVon(t) || neuVon(`glocke:${t}`);
  return s && !istPaie(s) ? s : null;
}
/** Une Meldung de la cloche que le plan des signaux ne connaît pas : la cloche la compte, la maison aussi. Son nom, sa maison et son geste sont dans
 *  signalStandard.js#WEITERE ; un type que personne n'a nommé porte le titre que la cloche montre à la même personne, jamais son code.
 *  Jamais la paie, jamais le titre d'un accident ou d'un sujet médical. */
export function freieMeldung(m) {
  const t = txt(m.typ), titel = txt(m.titel), W = Object.prototype.hasOwnProperty.call(WEITERE, t) ? WEITERE[t] : null;
  if (!t || signalVon(t) || neuVon(`glocke:${t}`) || PAIE.test(`${t} ${titel}`)) return null;
  const heikel = /unfall|mediz|krank/i.test(`${t} ${titel}`), titelOk = titel && !heikel && !/^[a-z0-9]+(_[a-z0-9]+)+$/.test(titel);
  return { typ: `frei:${t}`, name: W ? W.name : titelOk ? titel : heikel ? "Meldung" : familienName(t), frist: null, an: [], view: W ? W.view : "", haus: W ? W.haus : null };
}
const wochentag = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
/** Le jour dû : n jours ouvrés (la règle du moteur : lundi à vendredi, sans les jours fériés passés par l'hôte) après l'arrivée, ou les
 *  heures du délai ; null sans délai. */
export function faelligAm(erstellt, frist, feiertage = null) {
  const start = isoTag(erstellt);
  if (!start || !frist) return null;
  if (typeof frist.std === "number") { const d = new Date(txt(erstellt)); return Number.isFinite(d.getTime()) && /T/.test(txt(erstellt)) ? isoTag(new Date(d.getTime() + frist.std * 3600000).toISOString()) : start; }
  if (typeof frist.wt !== "number") return null;
  const frei = liste(feiertage).map(txt);
  let t = start, n = frist.wt;
  while (n > 0) { t = tagPlus(t, 1); if (wochentag(t) !== 0 && wochentag(t) !== 6 && !frei.includes(t)) n -= 1; }
  return t;
}
const fristWort = (f) => (!f ? null : typeof f.std === "number" ? `innerhalb von ${f.std} Stunden` : typeof f.wt === "number" ? `innerhalb von ${f.wt === 1 ? "1 Arbeitstag" : `${f.wt} Arbeitstagen`}` : null);

export function modell(ein = {}) {
  const k = kontext(ein), M = k.lies("meldungen");
  const gruppen = new Map();
  const abw = { offen: { ids: [], erste: null }, auskunft: { ids: [], erste: null } };
  for (const m of liste(M)) {
    if (!txt(m.id) || m.bestaetigt_am) continue;
    const s = planTyp(m.typ) || freieMeldung(m);
    if (!s) continue;
    const { auskunft } = einordnung(txt(m.typ), /^frei:/.test(s.typ) ? null : s);
    if (ABWESEND.test(s.typ) || ABWESEND.test(txt(m.typ))) { const a = abw[auskunft ? "auskunft" : "offen"], d = isoTag(m.created_at); a.ids.push(`signal:${txt(m.id)}`); if (d && (!a.erste || d < a.erste)) a.erste = d; continue; }
    const z = istObj(m.ziel) ? m.ziel : {}, o = istObj(z.objekt) ? z.objekt : z, bauName = txt(z.baustelleKey) || (txt(o.art) === "baustelle" ? txt(o.id) : "");
    const maId = txt(z.maId) || (txt(o.art) === "person" ? txt(o.id) : "") || (/^ma:(.+)$/.exec(txt(m.an)) || [])[1] || "";
    // la même alarme sur la même chose ne fait qu'un objet : c'est la plus ancienne qui fixe l'échéance
    const key = `${s.typ}|${bauName}|${maId}|${txt(z.wi)}|${bauName || maId ? "" : txt(m.id)}`, faellig = faelligAm(m.created_at, s.frist, k.q.feiertage);
    const g = gruppen.get(key);
    if (!g) gruppen.set(key, { m, s, auskunft, bauName, maId, faellig, ids: [txt(m.id)], n: 1, neu: m.gelesen_am ? 0 : 1, view: txt(z.view) || txt(s.view) });
    else { g.ids.push(txt(m.id)); g.n += 1; if (!m.gelesen_am) g.neu += 1; if (txt(m.created_at) < txt(g.m.created_at)) { g.m = m; g.faellig = faellig; } }
  }
  const objekte = [...gruppen.values()].map(({ m, s, auskunft, bauName, maId, faellig, ids, n, neu, view }) => {
    const rest = tageBis(k.tag, faellig), stufe = auskunft ? "auskunft" : rest == null ? "ohne_frist" : rest < 0 ? "ueberfaellig" : rest === 0 ? "heute" : "spaeter";
    const wer = maId ? k.wer(maId) : null, idx = bauName ? k.bau(bauName) || (liste(k.q.baustellen).some((b) => txt(b && b.id) === bauName) ? `baustelle:${bauName}` : null) : null;
    const ort = idx ? txt((liste(k.q.baustellen).find((b) => `baustelle:${txt(b && b.id)}` === idx) || {}).name) : "", an = /^dispo:(.+)$/.exec(txt(m.an));
    const wem = (an && PROFIL_WORT[an[1]]) || PROFIL_WORT[liste(s.an).find((p) => BUERO.includes(p))] || (maId ? wer || "Mitarbeiter" : HAUS_WEM[s.haus] || "wer die Meldung bekommen hat"), seit = tageBis(m.created_at, k.tag);
    return { auch: ids.map((x) => `signal:${x}`), ...objekt({
      id: `signal:${txt(m.id)}`, art: "signal", name: [NAME[s.typ] || txt(s.name), ort || wer].filter(Boolean).join(" – "), stufe, zustand: auskunft ? "ohne" : stufe === "ueberfaellig" ? "blockiert" : "offen",
      grund: [auskunft ? NUR_WISSEN : stufe === "ueberfaellig" ? `Seit ${rest === -1 ? "1 Tag" : `${-rest} Tagen`} überfällig` : stufe === "heute" ? "Heute fällig" : seit > 0 ? `Offen seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}` : isoTag(m.created_at) ? "Heute eingegangen" : "Ohne Datum", n > 1 && `${n} Meldungen dazu`],
      verantwortlich: wem, frist: faellig, links: [idx, wer && `mitarbeiter:${maId}`],
      bedingungen: [bedingung("gelesen", "Gelesen", neu === 0), !auskunft && bedingung("erledigt", "Erledigt", stufe === "ueberfaellig" ? "blockiert" : false)],
      fuenf: { geplant: fristWort(s.frist) && `Zu erledigen ${fristWort(s.frist)}`, getan: [deDatum(m.created_at) && `Gemeldet am ${deDatum(m.created_at)}`, neu === 0 && "gelesen"], fehlt: auskunft ? "Nichts" : "Bearbeitung" },
      gesten: [view && k.geste("oeffnen", VIEW_GESTE[view] || "An der Stelle öffnen", view)],
    }) };
  });
  for (const [art, a] of Object.entries(abw)) if (a.ids.length) { const wissen = art === "auskunft", n = a.ids.length; objekte.push({ auch: a.ids, ...objekt({
    id: wissen ? "signal:abwesenheit:auskunft" : "signal:abwesenheit", art: "signal", name: "Abwesenheit", stufe: wissen ? "auskunft" : "ohne_frist", zustand: wissen ? "ohne" : "offen",
    grund: wissen ? [NUR_WISSEN, n > 1 && `${n} Meldungen dazu`] : n === 1 ? "1 Meldung wartet" : `${n} Meldungen warten`, verantwortlich: "Einsatzleitung",
    fuenf: { getan: a.erste ? `Älteste Meldung vom ${deDatum(a.erste)}` : null, fehlt: wissen ? "Nichts" : "Bearbeitung" }, gesten: [k.geste("abwesenheit", "Abwesenheiten öffnen", "abwesenheiten")],
  }) }); }
  return modellBauen(k, { frage: "Was braucht heute eine Hand?", stufen: STUFEN, leer: "signale", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
