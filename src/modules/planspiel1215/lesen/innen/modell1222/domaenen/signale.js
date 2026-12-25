// C2-PS-INNEN-W3 · 22.12.2026 — SIGNALE : « Was braucht heute eine Hand? » (CONTRAT-INNEN-1222). PUR.
// Placement : le temps — la vraie file des Meldungen en attente, rangée par l'échéance qui découle du moment d'arrivée et du délai du signal.
// Seulement ce qui attend vraiment ; aucun type du catalogue sans Meldung. Jamais le texte d'une Meldung ; une absence est comptée, jamais reliée ;
// un signal de paie n'existe pas ici.
import { signalVon, neuVon, BUERO } from "../../../../../signale1216/signalPlan.js";
import { WEITERE, VIEW_GESTE, familienName, einordnung, PLAN_KLASSE } from "../../../../../signale1216/signalStandard.js";
import { EINFACH as NAME } from "../../../../../signale1216/signalName.js";
import { ablaufStand, ablaufSache, meldungName, fahrzeugId } from "../../../../../signale1216/signalAblauf.js";
import { istPaie } from "../../signale.js";
import { nurNochAuskunft, unbestaetigtVon, absageVon, notfallVon, erledigt, nurInfo, einsatzTag, vonSelbstSatz, antragDerGlocke } from "../../../../../signale1216/signalErledigt.js"; export { erledigt, einsatzTag };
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
  return { typ: `frei:${t}`, name: W ? W.name : titelOk ? titel : heikel ? "Meldung" : familienName(t), an: [], view: W ? W.view : "", haus: W ? W.haus : null };
}
/** TÜV et ADAC : le véhicule que la Meldung nomme en tête de son texte (« WI-AB 123 — TÜV läuft ab … ») ; rien d'autre n'en est lu. */
const fahrzeugWort = (m) => { if (!/^(fz_tuev|fahrzeug_tuev|fz_adac)$/.test(txt(m.typ))) return ""; const t = txt(m.text).split(" — "); return t.length > 1 && t[0].length <= 40 ? t[0] : ""; };
/** Absage et Notfall : chacun est un cas, devant, avec la Schicht touchée. */
const NOT = /^ma_(absage|kann_nicht|notfall)$/, absageWort = (m) => { const a = absageVon(m); return a ? `${a.baustelle}, ${deDatum(a.tag)}` : ""; };
/** De quel Antrag parle la Meldung : le mot que l'app met dans son titre (« Neu: Urlaubsantrag »). Liste fermée ; un autre titre : « Antrag ohne Angabe der Art ». Ni nom, ni motif. */
const ANTRAG_ART = [[/urlaub/i, "Urlaub"], [/krank/i, "Krankmeldung"], [/tausch/i, "Schichttausch"], [/gespräch/i, "Mitarbeitergespräch"], [/nachmeldung/i, "Tag nachmelden"], [/sonstig/i, "Sonstiges"]];
const antragWort = (m) => (txt(m.typ) !== "antrag_neu" ? "" : (ANTRAG_ART.find(([re]) => re.test(txt(m.titel))) || [])[1] || "");
/** Le nom du signal ; « abgelaufen » a le sien (signalAblauf.js). */
const nameVon = (m, s, tag) => { if (/^urlaub-aenderung:/.test(txt(m.id))) return "Urlaub soll geändert werden"; const a = ablaufStand(m, tag); return a && a.vorbei ? meldungName(m, tag) : NAME[s.typ] || txt(s.name); };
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
/** Le jour dû d'une Meldung selon le délai de signalStandard.js ; ce que son adresse ne dit pas se compte depuis son arrivée. */
export function faelligNach(m, mass, feiertage = null) {
  if (!mass) return null;
  const da = isoTag(m.created_at), z = istObj(m.ziel) ? m.ziel : {}, tag = einsatzTag(z);
  if (mass.vortag) { const v = tag && tagPlus(tag, -mass.vortag); return v && (!da || v >= da) ? v : da; }   // déjà la veille ou plus tard : tout de suite
  if (mass.ablauf) return (ablaufStand(m) || {}).bis || isoTag(z.ablauf || z.gueltigBis || z.frist) || (da && tagPlus(da, mass.ablauf[mass.ablauf.length - 1]));
  const ab = mass.abEnde && tag && (!da || tag > da) ? tag : m.created_at;
  return typeof mass.tage === "number" ? isoTag(ab) && tagPlus(isoTag(ab), mass.tage) : faelligAm(ab, mass, feiertage);
}
const fristWort = (f) => (!f ? null : typeof f.std === "number" ? `innerhalb von ${f.std} Stunden` : typeof f.wt === "number" ? `innerhalb von ${f.wt === 1 ? "1 Arbeitstag" : `${f.wt} Arbeitstagen`}` : null);

const stufeVon = (rest) => (rest == null ? "ohne_frist" : rest < 0 ? "ueberfaellig" : rest === 0 ? "heute" : "spaeter");
const spaetWort = (rest) => `Seit ${rest === -1 ? "1 Tag" : `${-rest} Tagen`} überfällig`;

export function modell(ein = {}) {
  const k = kontext(ein), M = k.lies("meldungen");
  const gruppen = new Map();
  const abw = { offen: { ids: [], erste: null, faellig: null }, auskunft: { ids: [], erste: null, faellig: null } };
  for (const m of liste(M)) {
    if (!txt(m.id) || erledigt(m, { tag: k.tag })) continue;   // une seule règle, signalErledigt.js : lire n'est pas régler
    const s = planTyp(m.typ) || freieMeldung(m);
    if (!s) continue;
    const antrag = txt(m.typ) === "antrag_neu" ? antragDerGlocke(m.id) : ""; if (antrag && k.q.antraegeWarten instanceof Set && !k.q.antraegeWarten.has(antrag)) continue;   // entschieden, gelöscht oder zurückgenommen : wartet nicht mehr
    const E = einordnung(txt(m.typ), /^frei:/.test(s.typ) ? null : s, k.q.signalFristen), auskunft = E.auskunft || nurNochAuskunft(m, k.tag), info = nurInfo(m), mass = info || auskunft ? null : E.mass;
    if (ABWESEND.test(s.typ) || ABWESEND.test(txt(m.typ))) { const a = abw[auskunft ? "auskunft" : "offen"], d = isoTag(m.created_at), f = faelligNach(m, mass, k.q.feiertage); a.ids.push(`signal:${txt(m.id)}`); if (d && (!a.erste || d < a.erste)) a.erste = d; if (f && (!a.faellig || f < a.faellig)) a.faellig = f; continue; }
    const z = istObj(m.ziel) ? m.ziel : {}, o = istObj(z.objekt) ? z.objekt : z, bauName = txt(z.baustelleKey) || (txt(o.art) === "baustelle" ? txt(o.id) : "");
    const name = notfallVon(m), treffer = name ? liste(k.q.mitarbeiter).filter((p) => txt(p && p.name) === name) : [];   // deux personnes du même nom : aucune n'est devinée
    const maId = txt(z.maId) || (txt(o.art) === "person" ? txt(o.id) : "") || (treffer.length === 1 ? txt(treffer[0].id) : "") || (/^ma:(.+)$/.exec(txt(m.an)) || [])[1] || "";
    // la même alarme sur la même chose ne fait qu'un objet : c'est la plus ancienne qui fixe l'échéance
    const A = ablaufStand(m, k.tag), key = antrag ? `antrag|${antrag}` : A ? `${A.vorbei}|${s.typ}|${ablaufSache(m)}` : `${s.typ}|${bauName}|${maId}|${txt(z.wi)}|${(bauName || maId) && !NOT.test(txt(m.typ)) ? "" : txt(m.id)}`, faellig = faelligNach(m, mass, k.q.feiertage);
    const g = gruppen.get(key);
    if (!g) gruppen.set(key, { m, s, E, A, info, auskunft, bauName, maId, faellig, ids: [txt(m.id)], n: 1, neu: m.gelesen_am ? 0 : 1, view: txt(z.view) || txt(s.view) });
    else { g.ids.push(txt(m.id)); g.n += 1; if (!m.gelesen_am) g.neu += 1; g.info = g.info && info; if (txt(m.created_at) < txt(g.m.created_at)) { g.m = m; g.s = s; g.E = E; } if (faellig && (!g.faellig || faellig < g.faellig)) g.faellig = faellig; }
  }
  const objekte = [...gruppen.values()].map(({ m, s, E, A, info, auskunft, bauName, maId, faellig, ids, n, neu, view }) => {
    const weg = !!(A && A.vorbei), rest = tageBis(k.tag, faellig), stufe = auskunft ? "auskunft" : weg ? "ueberfaellig" : stufeVon(rest), fz = fahrzeugId(m), U = unbestaetigtVon(m);
    const wer = maId ? k.wer(maId) : null, idx = bauName ? k.bau(bauName) || (liste(k.q.baustellen).some((b) => txt(b && b.id) === bauName) ? `baustelle:${bauName}` : null) : null;
    const ort = idx ? txt((liste(k.q.baustellen).find((b) => `baustelle:${txt(b && b.id)}` === idx) || {}).name) : "", an = /^dispo:(.+)$/.exec(txt(m.an));
    const wem = (an && PROFIL_WORT[an[1]]) || PROFIL_WORT[liste(s.an).find((p) => BUERO.includes(p))] || (maId ? wer || "Mitarbeiter" : HAUS_WEM[s.haus] || "wer die Meldung bekommen hat"), seit = tageBis(m.created_at, k.tag);
    return { auch: ids.map((x) => `signal:${x}`), ...(/nachricht$/.test(txt(m.typ)) ? { eingang: txt(m.created_at) } : null), ...(weg || NOT.test(txt(m.typ)) ? { vorn: true } : null), ...(NOT.test(txt(m.typ)) ? { einsatz: (absageVon(m) || {}).tag || isoTag(m.created_at) } : null), ...objekt({
      id: `signal:${txt(m.id)}`, art: "signal", name: [U ? "Schichten nicht bestätigt" : nameVon(m, s, k.tag), [U && U.baustelle || absageWort(m) || antragWort(m) || ort || wer || fahrzeugWort(m), A && A.bis && `${weg ? "seit" : "bis"} ${deDatum(A.bis)}`].filter(Boolean).join(", ")].filter(Boolean).join(" – "), stufe, zustand: auskunft ? "ohne" : stufe === "ueberfaellig" ? "blockiert" : "offen",
      grund: [auskunft ? NUR_WISSEN : U ? `${U.zahl === 1 ? "1 Schicht wartet" : `${U.zahl} Schichten warten`} auf eine Bestätigung` : weg ? (A.bis ? `Abgelaufen seit ${deDatum(A.bis)}` : "Schon abgelaufen") : A && A.bis ? `Gilt noch bis ${deDatum(A.bis)}` : stufe === "ueberfaellig" ? spaetWort(rest) : stufe === "heute" ? `Heute fällig${E.mass.uhr ? ` bis ${E.mass.uhr}:00 Uhr` : E.klasse === "sofort" ? ", sofort" : ""}` : seit > 0 ? `Offen seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}` : isoTag(m.created_at) ? "Heute eingegangen" : "Ohne Datum", n > 1 && `${n} Meldungen dazu`],
      verantwortlich: U ? "Einsatzleitung" : wem, frist: faellig, links: [idx, wer && `mitarbeiter:${maId}`, fz && `fahrzeug:${fz}`],
      bedingungen: [bedingung("gelesen", "Gelesen", neu === 0), !auskunft && bedingung("erledigt", "Erledigt", stufe === "ueberfaellig" ? "blockiert" : false)],
      fuenf: { geplant: auskunft ? null : info ? "Zu lesen, ohne Frist" : E.wort ? [`Zu erledigen ${E.wort}${E.standard ? " (Standard)" : ""}`, E.grund.replace(/\.$/, "")] : fristWort(E.mass) && `Zu erledigen ${fristWort(E.mass)}`, getan: [deDatum(m.created_at) && `Gemeldet am ${deDatum(m.created_at)}`, neu === 0 && "gelesen"], fehlt: auskunft ? "Nichts" : "Bearbeitung" },
      gesten: [U ? k.geste("oeffnen", VIEW_GESTE.unbest, "unbest") : view && k.geste("oeffnen", VIEW_GESTE[view] || "An der Stelle öffnen", view)],
    }) };
  });
  for (const [art, a] of Object.entries(abw)) if (a.ids.length) {
    const wissen = art === "auskunft", n = a.ids.length, rest = tageBis(k.tag, a.faellig), stufe = wissen ? "auskunft" : stufeVon(rest), warten = n === 1 ? "1 Meldung wartet" : `${n} Meldungen warten`;
    objekte.push({ auch: a.ids, ...objekt({
      id: wissen ? "signal:abwesenheit:auskunft" : "signal:abwesenheit", art: "signal", name: "Abwesenheit", stufe, zustand: wissen ? "ohne" : stufe === "ueberfaellig" ? "blockiert" : "offen",
      grund: wissen ? [NUR_WISSEN, n > 1 && `${n} Meldungen dazu`] : [stufe === "ueberfaellig" && spaetWort(rest), stufe === "heute" && "Heute fällig", warten], verantwortlich: "Einsatzleitung", frist: wissen ? null : a.faellig,
      fuenf: { getan: a.erste ? `Älteste Meldung vom ${deDatum(a.erste)}` : null, fehlt: wissen ? "Nichts" : "Bearbeitung" }, gesten: [k.geste("abwesenheit", "Abwesenheiten öffnen", "abwesenheiten")],
    }) });
  }
  // ce que le serveur a fermé aujourd'hui parce que l'affaire est réglée : la trace, à côté du chemin, avec l'heure et la raison
  for (const m of liste(k.q.selbstErledigt)) {
    const satz = vonSelbstSatz(m), s = satz && (planTyp(m.typ) || freieMeldung(m));
    if (!s || !txt(m.id)) continue;
    objekte.push(objekt({ id: `signal:${txt(m.id)}`, art: "signal", name: ABWESEND.test(txt(m.typ)) ? "Abwesenheit" : [nameVon(m, s, k.tag), fahrzeugWort(m)].filter(Boolean).join(" – "), stufe: "auskunft", zustand: "ok", grund: [satz], verantwortlich: null, frist: null,
      fuenf: { getan: [deDatum(m.created_at) && `Gemeldet am ${deDatum(m.created_at)}`, satz], fehlt: "Nichts" }, gesten: [] }));
  }
  return modellBauen(k, { frage: "Was braucht heute eine Hand?", stufen: STUFEN, leer: "signale", ausgang: AUSGANG, orte: INHALT_ORT, objekte });
}
