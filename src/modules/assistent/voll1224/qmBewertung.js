// WILY UND DIE BEWERTUNG (Z3, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js (QM_VOR).
// Chaque bouton de l'écran « Notation » a sa phrase : Vorfall erfassen (Stellungnahme), erledigt, löschen, Schuldfrage, Vorschlag annehmen oder ablehnen, Punkt eintragen, Punkt zurücknehmen.
// Ici se prépare la carte ; la porte est celle de l'écran (modules/notation/repository.js) : elle juge le droit, le motif et le mois clos. Un magasin non lu : rien ne se prépare.
import { txt, klein, nein, rufNeu, RUECKNAHME, maVon, homonym, ortGenannt } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js";
import { anzeigeTag, berlinTag, isoDay, dayDate } from "../../../lib/dates.js"; import { allEinsaetze } from "../../../lib/woche.js"; import { tageIm } from "./planFrei.js"; import { kurz, teilen, ohneEnde, enthaelt, lies } from "./projektHilfe.js";

export const BW_TUER = Object.freeze({ NEU: "vorfallErfassen", ERLEDIGT: "vorfallErledigt", ANTWORT: "vorfallAntwort", LOESCHEN: "vorfallLoeschen", SCHULD: "schuldfrageEntscheiden", VORSCHLAG: "notenVorschlagEntscheiden", PUNKT: "notenPunktEintragen", PUNKT_WEG: "notenPunktZurueck" });
const L = (x) => (Array.isArray(x) ? x : []), KEY = "state:notation", UNGELESEN = "Die Bewertungen sind nicht gelesen. Es wird nichts geändert.", BLEIBT = "Das lässt sich nicht zurückholen.";
const repo = async () => (await import("../../notation/repository.js")).notationRepository, logik = () => import("../../notation/logic.js");
const tagVon = (iso) => anzeigeTag(berlinTag(iso) || txt(iso).slice(0, 10)), schritt = (porte, args, text) => ({ porte, args, text });
export const BEWERTUNG_LESEN = Object.freeze({ bwNotation: () => lies(KEY, { stellungnahmen: [], bewertungEreignisse: [], notenVorschlaege: [] }) });

const nameVon = (o, id) => txt((maVon(o.welt).find((m) => m && txt(m.id) === txt(id)) || {}).name) || "Person nicht mehr in der Liste";
/** Qui est nommé : une personne, sinon la phrase d'arrêt. `frei` : personne n'est nommé, ce n'est pas une erreur. */
function person(o, kopf) { const { personen, mehrdeutig } = personenImSatz(kopf, maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : { p: personen.length === 1 ? personen[0] : null, alle: personen }; }
const fall = (s) => [txt(s.baustelle), txt(s.betreff)].filter(Boolean).join(": "), NUMMER = /\b(?:nummer|nr\.?)\s*(\d{1,2})\b/iu;
const LEER = /^(?:die|der|das|den|dem|zur|zum|von|vom|mit|bei|auf|und|ist|wird|bitte|stellungnahme|stellungnahmen|vorfall|vorfalls|erledigt|fertig|schuldfrage|schuld|verschulden|verschuldet|unverschuldet|kein|keine|keinen|nicht|trägt|hat|setz\p{L}*|schließ\p{L}*|lösch\p{L}*|entscheid\p{L}*|nummer|fall|baustelle|antwort|trag|eintragen|schreib|erfass|notier|ein)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !LEER.test(w));
/** Un seul Vorfall : la personne nommée, puis la Baustelle ou les mots du Betreff ; « Nummer 2 » dans la liste montrée. */
async function vorfall(o, kopf, bsp, { p = null, passt = () => true, leer }) {
  const S = await o.lesen.bwNotation(); if (!S) return { halt: UNGELESEN };
  const l = L(S.stellungnahmen).filter((s) => s && passt(s, S) && (!p || L(s.verursacher).includes(p.maId))); if (!l.length) return { halt: leer };
  const ohne = p ? worte(kopf).filter((w) => !enthaelt(p.name, w)) : worte(kopf), z = l.map((s) => ({ s, n: ohne.filter((w) => enthaelt(fall(s), w)).length })), max = Math.max(...z.map((x) => x.n)), t = z.filter((x) => x.n === max).map((x) => x.s), nr = NUMMER.exec(kopf);
  if (nr && t[Number(nr[1]) - 1]) return { s: t[Number(nr[1]) - 1], S }; if (t.length === 1 && (max > 0 || p || !ohne.length)) return { s: t[0], S };
  return { halt: `${max > 0 ? "Mehrere Vorfälle passen. Nenn die Nummer." : "Welchen Vorfall meinst du?"} ${bsp}`, zeilen: (max > 0 ? t : l).slice(0, 5).map((s, i) => [`Nummer ${i + 1}`, fall(s)]) };
}

// ---- 1. un Vorfall ------------------------------------------------------------------------------------------------------
/** Keine Baustelle gesagt, aber eine Person und ein Tag : im Plan steht, wo sie da war (S2 25.12). Zwei Orte : Wily fragt. */
function ortAmTag(o, kopf, alle) {
  if (alle.length !== 1) return null; const tage = tageIm(kopf, o.jetzt), tag = tage.length === 1 ? tage[0] : tage.length ? null : berlinTag(o.jetzt), data = (o.welt || {}).data; if (!tag || !data || !Array.isArray(data.weeks)) return null;
  const l = [...new Set(allEinsaetze(data).filter((e) => { const d = dayDate(e.monday, e.tag); return d && isoDay(d) === tag && (e.maId ? txt(e.maId) === txt(alle[0].maId) : klein(e.name) === klein(alle[0].name)); }).map((e) => txt(e.baustelle)).filter(Boolean))]; return l.length === 1 ? l[0] : null;
}
async function neuLesenGeste(o) {
  const bsp = "Zum Beispiel: Erfasse einen Vorfall in Hanau: Warnweste nicht getragen, Max Muster"; const { kopf, text } = teilen(o.satz); const w = person(o, `${kopf} ${text}`); if (w.halt) return w; if (!(await o.lesen.bwNotation())) return { halt: UNGELESEN };
  const ort = ortGenannt(kopf, o.welt) || ortAmTag(o, kopf, w.alle), namen = w.alle.map((x) => x.name); let was = text; for (const n of namen) was = was.replace(new RegExp(`(?:,\\s*|\\s+(?:und|von|bei|durch)\\s+)?${n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}`, "iu"), ""); was = ohneEnde(was);
  const zeilen = [["Baustelle", ort || "fehlt"], ["Vorfall", was || "fehlt"], ["Betroffen", namen.length ? kurz(namen) : "niemand genannt"]]; const am = tageIm(kopf, o.jetzt); if (am.length === 1) { zeilen.push(["Tag", anzeigeTag(am[0])]); if (was) was = `${was}, am ${anzeigeTag(am[0])}`; }   /* 25.12. : der Vorfall hat kein eigenes Feld für den Tag, er steht im Text */ if (!ort || !was) return { halt: `Wily braucht die Baustelle und was passiert ist. ${bsp}`, zeilen };
  return { zeilen, offen: [namen.length ? `${namen.length === 1 ? `${namen[0]} wird` : "Alle Genannten werden"} um eine Stellungnahme gebeten. Die Bewertung ändert sich dadurch nicht.` : "Niemand wird gefragt, solange niemand genannt ist."], schritt: schritt(BW_TUER.NEU, { baustelle: ort, betreff: was, verursacher: w.alle.map((x) => x.maId), ruf: rufNeu() }, "Den Vorfall eintragen") };
}
async function erledigtLesen(o) {
  const w = person(o, o.satz); if (w.halt) return w; const v = await vorfall(o, o.satz, "Zum Beispiel: Die Stellungnahme zu Hanau ist erledigt", { p: w.p, passt: (s) => s.status !== "erledigt", leer: w.p ? `Zu ${w.p.name} gibt es keinen offenen Vorfall.` : "Es gibt keinen offenen Vorfall." }); if (v.halt) return v;
  const { unbeantwortetVon } = await logik(), stumm = L(unbeantwortetVon(v.s)).map((id) => nameVon(o, id)); return { zeilen: [["Vorfall", fall(v.s)], ["Noch ohne Antwort", stumm.length ? kurz(stumm) : "niemand"]], offen: stumm.length ? ["Danach wird niemand mehr nach einer Antwort gefragt."] : [], schritt: schritt(BW_TUER.ERLEDIGT, { id: v.s.id, status: "erledigt" }, "Den Vorfall auf erledigt setzen") };
}
async function antwortLesen(o) {
  const bsp = "Zum Beispiel: Trag die Antwort von Max Muster zum Vorfall in Hanau ein: Weste lag im Auto"; const { kopf, text } = teilen(o.satz), w = person(o, kopf); if (w.halt) return w; if (!w.p) return { halt: `Wily braucht genau eine Person. ${bsp}` }; const v = await vorfall(o, kopf, bsp, { p: w.p, leer: `${w.p.name} ist in keinem Vorfall genannt.` }); if (v.halt) return v;
  const alt = txt(((v.s.antworten || {})[w.p.maId] || {}).text), zeilen = [["Vorfall", fall(v.s)], ["Person", w.p.name], ["Antwort", text || "fehlt"], ...(alt ? [["Bisher", alt]] : [])]; if (!text) return { halt: `Was hat ${w.p.name} gesagt? ${bsp}`, zeilen };
  return { zeilen, offen: [alt ? "Die frühere Antwort bleibt im Vorfall stehen." : "Wenn alle geantwortet haben, ist der Vorfall erledigt.", BLEIBT], schritt: schritt(BW_TUER.ANTWORT, { id: v.s.id, mitarbeiterId: w.p.maId, text }, "Die Antwort eintragen") };
}
async function loeschenLesen(o) {
  const bsp = "Zum Beispiel: Lösche den Vorfall in Hanau: doppelt erfasst"; const { kopf, text } = teilen(o.satz), w = person(o, kopf); if (w.halt) return w; const v = await vorfall(o, kopf, bsp, { p: w.p, leer: w.p ? `Zu ${w.p.name} ist kein Vorfall erfasst.` : "Es ist kein Vorfall erfasst." }); if (v.halt) return v;
  const grund = ohneEnde(text), n = L(v.S.bewertungEreignisse).filter((e) => e && e.quelle === "stellungnahme" && e.refId === v.s.id).length, zeilen = [["Vorfall", fall(v.s)], ...(w.p ? [["Person", w.p.name]] : []), ["Grund", grund || "fehlt"], ...(n ? [["Mit gelöscht", n === 1 ? "1 Abzug in der Bewertung" : `${n} Abzüge in der Bewertung`]] : [])];
  return grund ? { zeilen, offen: [BLEIBT], schritt: schritt(BW_TUER.LOESCHEN, { id: v.s.id, grund }, "Den Vorfall löschen") } : { halt: `Warum wird der Vorfall gelöscht? ${bsp}`, zeilen };
}
// ---- 2. la Schuldfrage, une personne à la fois --------------------------------------------------------------------------
async function schuldLesen(o) {
  const bsp = "Zum Beispiel: Max Muster hat den Vorfall in Hanau verschuldet: Warnweste lag im Auto"; const { kopf, text } = teilen(o.satz), w = person(o, kopf); if (w.halt) return w; if (!w.p) return { halt: `Wily braucht genau eine Person. ${bsp}` };
  const v = await vorfall(o, kopf, bsp, { p: w.p, leer: `${w.p.name} ist in keinem Vorfall genannt.` }); if (v.halt) return v;
  const nurWort = /^(?:es\s+(?:ist|war)\s+)?(?:kein(?:e|en)?\s+(?:schuld|verschulden)|nicht\s+(?:schuld|verschuldet)|unverschuldet|unschuldig)$/u.test(klein(ohneEnde(text)));   /* « Entscheide die Schuldfrage …: kein Verschulden » : die Entscheidung steht hinter dem Doppelpunkt */
  const k = nurWort ? "unverschuldet" : klein(kopf), e = /\b(?:kein(?:e|en)?\s+(?:schuld|verschulden)|nicht\s+(?:schuld|verschuldet)|unverschuldet|unschuldig)\b/u.test(k) ? "kein_verschulden" : /\b(?:schuld|verschulden|verschuldet)\b/u.test(k) ? "verschuldet" : null, grund = nurWort ? "" : ohneEnde(text), { schuldStand, SCHULD_WORT, deltaFuer } = await logik(), jetzt = schuldStand(v.s, w.p.maId, v.S.bewertungEreignisse);
  const zeilen = [["Vorfall", fall(v.s)], ["Person", w.p.name], ["Bisher", SCHULD_WORT[jetzt.status]], ["Neu", e ? SCHULD_WORT[e] : "fehlt"], ["Begründung", grund || (e === "verschuldet" ? "fehlt" : "keine")]]; if (e && e === jetzt.status) return { halt: "So ist es schon entschieden.", zeilen };
  if (!e || (e === "verschuldet" && !grund)) return { halt: `Wily braucht die Entscheidung und bei Verschulden die Begründung. ${bsp}`, zeilen }; const d = deltaFuer("stellungnahme", v.S.regeln || undefined);
  return { zeilen, offen: [e === "verschuldet" ? (d ? `Die Bewertung sinkt um ${Math.abs(d)} Punkte. ${w.p.name} sieht die Bewertung nicht.` : `${w.p.name} sieht die Bewertung nicht.`) : jetzt.bestraft ? "Der Abzug in der Bewertung fällt weg." : "Die Bewertung bleibt, wie sie ist."], schritt: schritt(BW_TUER.SCHULD, { id: v.s.id, mitarbeiterId: w.p.maId, entscheidung: e, begruendung: grund, vorher: jetzt.status, vorherGrund: txt(jetzt.begruendung) }, "Die Schuldfrage entscheiden") };
}
// ---- 3. les points : la proposition, le point posé, le point repris ------------------------------------------------------
async function vorschlagLesen(o) {
  const bsp = "Zum Beispiel: Nimm den Notenvorschlag für Max Muster an: kam ohne Anruf zu spät"; const { kopf, text } = teilen(o.satz), w = person(o, kopf); if (w.halt) return w; const S = await o.lesen.bwNotation(); if (!S) return { halt: UNGELESEN };
  const { offeneVorschlaege, quelleLabel } = await logik(), l = offeneVorschlaege(S.notenVorschlaege, w.p ? w.p.maId : null), nr = NUMMER.exec(kopf), was = (v) => `${nameVon(o, v.mitarbeiterId)}, ${quelleLabel(v.quelle || "puenktlichkeit")}${v.am || v.createdAt ? ` am ${tagVon(v.am || v.createdAt)}` : ""}`;
  if (!l.length) return { halt: w.p ? `Für ${w.p.name} wartet kein Vorschlag.` : "Es wartet kein Vorschlag zur Bewertung." }; const v = nr ? l[Number(nr[1]) - 1] : l.length === 1 ? l[0] : null; if (!v) return { halt: `Mehrere Vorschläge warten. Nenn die Person oder die Nummer. ${bsp}`, zeilen: l.slice(0, 5).map((x, i) => [`Nummer ${i + 1}`, was(x)]) };
  const e = /\blehn\p{L}*\b|\bablehnen\b|\bverwirf\b/iu.test(kopf) ? "abgelehnt" : "angenommen", grund = ohneEnde(text), zeilen = [["Vorschlag", was(v)], ...(txt(v.notiz) ? [["Gemessen", txt(v.notiz)]] : []), ["Entscheidung", e], ["Begründung", grund || (e === "angenommen" ? "fehlt" : "keine")]];
  if (e === "angenommen" && !grund) return { halt: `Warum zählt das für die Bewertung? ${bsp}`, zeilen }; return { zeilen, offen: [e === "angenommen" ? `Die Bewertung ändert sich um ${v.delta} Punkte.` : "Die Bewertung bleibt, wie sie ist."], schritt: schritt(BW_TUER.VORSCHLAG, { id: v.id, entscheidung: e, begruendung: grund }, e === "angenommen" ? "Den Vorschlag annehmen" : "Den Vorschlag ablehnen") };
}
const GRUND_WORT = [["ln_verspaetung", /\b(?:ln|leistungsnachweis\p{L}*)\b.*\b(?:spät|verspätet|zu spät)\b/iu], ["tankbeleg_fehlt", /\btank(?:beleg|quittung)\p{L}*\b/iu], ["dokument_verspaetung", /\b(?:dokument\p{L}*|papiere|unterlagen)\b.*\b(?:spät|verspätet|zu spät)\b/iu]];
async function punktLesen(o) {
  const bsp = "Zum Beispiel: Trag in die Bewertung von Max Muster ein: Tankbeleg fehlt"; const w = person(o, o.satz); if (w.halt) return w; const S = await o.lesen.bwNotation(); if (!S) return { halt: UNGELESEN };
  const { objektivAktionen, quelleLabel } = await logik(), da = objektivAktionen(S.regeln), q = (GRUND_WORT.find(([, re]) => re.test(o.satz)) || [])[0], a = da.find((x) => x.quelle === q), zeilen = [["Person", w.p ? w.p.name : "fehlt"], ["Eintrag", a ? quelleLabel(a.quelle) : "fehlt"]];
  if (!w.p || !a) return { halt: `Wily braucht eine Person und einen dieser Gründe: ${da.map((x) => x.label).join(", ")}. ${bsp}`, zeilen };
  return { zeilen, offen: [`Die Bewertung sinkt um ${Math.abs(a.delta)} Punkte. ${w.p.name} sieht die Bewertung nicht.`], schritt: schritt(BW_TUER.PUNKT, { mitarbeiterId: w.p.maId, quelle: a.quelle, delta: a.delta, notiz: quelleLabel(a.quelle), drole: o.kontext.drole, ruf: rufNeu() }, "Den Eintrag in die Bewertung setzen") };
}
async function punktWegLesen(o) {
  const bsp = "Zum Beispiel: Nimm den Abzug in der Bewertung von Max Muster zurück: Beleg ist da"; const { kopf, text } = teilen(o.satz), w = person(o, kopf); if (w.halt) return w; if (!w.p) return { halt: `Wily braucht genau eine Person. ${bsp}` }; const S = await o.lesen.bwNotation(); if (!S) return { halt: UNGELESEN };
  const { quelleLabel } = await logik(), l = L(S.bewertungEreignisse).filter((e) => e && e.mitarbeiterId === w.p.maId && e.quelle !== "stellungnahme").sort((a, b) => txt(b.createdAt).localeCompare(txt(a.createdAt))), nr = NUMMER.exec(kopf), q = (GRUND_WORT.find(([, re]) => re.test(kopf)) || [])[0], t = q ? l.filter((e) => e.quelle === q) : l, was = (e) => `${quelleLabel(e.quelle)}, ${tagVon(e.createdAt)}, ${e.delta} Punkte`;
  if (!t.length) return { halt: `In der Bewertung von ${w.p.name} steht kein solcher Eintrag.` }; const e = nr ? t[Number(nr[1]) - 1] : t.length === 1 || /\bletzte\p{L}*\b/iu.test(kopf) ? t[0] : null; if (!e) return { halt: `Mehrere Einträge passen. Nenn die Nummer. ${bsp}`, zeilen: t.slice(0, 5).map((x, i) => [`Nummer ${i + 1}`, was(x)]) };
  const grund = ohneEnde(text), zeilen = [["Person", w.p.name], ["Eintrag", was(e)], ["Grund", grund || "fehlt"]]; return grund ? { zeilen, offen: [BLEIBT], schritt: schritt(BW_TUER.PUNKT_WEG, { bewertungId: e.id, grund, drole: o.kontext.drole }, "Den Eintrag aus der Bewertung nehmen") } : { halt: `Warum wird der Eintrag zurückgenommen? ${bsp}`, zeilen };
}

const FRAGE = /\?$|^(?:wer|was|wie|wo|wann|welche\w*|warum|wieso|weshalb|gibt|ist|sind|hat|haben|zeig\w*)\b/iu, VOR = "(?:stellungnahme|vorfall)", G = (id, titel, re, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["notation"], recht: ["notation"], re: { test: (s) => !FRAGE.test(txt(s)) && re.test(s) }, lesen });
export const BEWERTUNG_GESTEN = Object.freeze([
  G("bw-vorschlag", "Vorschlag zur Bewertung entscheiden", /^(?:bitte\s+)?(?:nimm|lehn\p{L}*|akzeptier\p{L}*|verwirf)\s+.*\b(?:notenvorschlag|bewertungsvorschlag|vorschlag\s+(?:zur|für\s+die)\s+(?:bewertung|note|pünktlichkeit))\b/iu, vorschlagLesen),
  G("bw-schuld", "Schuldfrage entscheiden", new RegExp(`\\bschuldfrage\\b|\\b(?:verschuldet|unverschuldet|verschulden|schuld)\\b.*\\b${VOR}\\b|\\b${VOR}\\b.*\\b(?:verschuldet|unverschuldet|verschulden|schuld)\\b`, "iu"), schuldLesen),
  G("bw-antwort", "Antwort zum Vorfall eintragen", new RegExp(`^(?:bitte\\s+)?(?:trag|schreib|erfass|notier)\\p{L}*\\s+(?:die\\s+)?antwort\\b.*\\b${VOR}\\b|^(?:bitte\\s+)?(?:trag|schreib|erfass|notier)\\p{L}*\\s+(?:die\\s+)?stellungnahme\\s+von\\b`, "iu"), antwortLesen),
  G("bw-erledigt", "Vorfall erledigt", new RegExp(`^(?:bitte\\s+)?(?:(?:der|die)\\s+)?${VOR}\\b.*\\b(?:erledigt|abgeschlossen)[.!]*$|^(?:bitte\\s+)?(?:schließ|schliess|setz|hak)\\p{L}*\\s+.*\\b${VOR}\\b`, "iu"), erledigtLesen),
  G("bw-loeschen", "Vorfall löschen", new RegExp(`^(?:bitte\\s+)?(?:lösch|entfern)\\p{L}*\\s+.*\\b${VOR}\\b`, "iu"), loeschenLesen),
  G("bw-neu", "Vorfall erfassen", new RegExp(`^(?:bitte\\s+)?(?:erfass|öffne|leg|schreib|trag|notier|halt)\\p{L}*\\s+.*\\b${VOR}\\b`, "iu"), neuLesenGeste),
  G("bw-punkt-weg", "Eintrag der Bewertung zurücknehmen", /^(?:bitte\s+)?(?:nimm|zieh|lösch|entfern)\p{L}*\s+.*\b(?:notenpunkt\p{L}*|bewertungspunkt\p{L}*|(?:abzug|eintrag|punkt)\s+(?:in|aus|bei)\s+der\s+bewertung|(?:aus|in)\s+der\s+bewertung)\b/iu, punktWegLesen),
  G("bw-punkt", "Eintrag in die Bewertung", /^(?:bitte\s+)?(?:trag|schreib|setz|buch)\p{L}*\s+.*\b(?:in|zur)\s+(?:die\s+|der\s+)?bewertung\b/iu, punktLesen),
]);

/** La porte de l'écran lève avec la phrase à lire ; Wily la rend telle quelle. */
const mit = (f) => async (a = {}) => { try { return { ok: true, id: txt((await f(await repo(), a)) || a.id) || undefined }; } catch (e) { return nein("nein", txt(e && e.message) || "Die Bewertung hat das nicht angenommen."); } };
export const bewertungTueren = () => ({
  [BW_TUER.NEU]: mit(async (r, { baustelle, betreff, verursacher, ruf, von }) => (await r.stellungnahmeSpeichern({ baustelle, betreff, verursacher, erstelltVon: von, clientRequestId: ruf })).id),
  vorfallErfassenWeg: mit((r, { ergebnis }) => r.stellungnahmeLoeschen((ergebnis || {}).id, RUECKNAHME).then((x) => x.id)),
  [BW_TUER.ERLEDIGT]: mit(async (r, { id, status, von }) => (await r.stellungnahmeStatus({ id, status, wer: von })).id), vorfallErledigtWeg: mit(async (r, { id, von }) => (await r.stellungnahmeStatus({ id, status: "offen", wer: von })).id),
  [BW_TUER.ANTWORT]: mit(async (r, { id, mitarbeiterId, text, von }) => { await r.stellungnahmeAntworten({ id, mitarbeiterId, text, wer: von }); return id; }),
  [BW_TUER.LOESCHEN]: mit(async (r, { id, grund }) => (await r.stellungnahmeLoeschen(id, grund)).id),
  [BW_TUER.SCHULD]: mit(async (r, { id, mitarbeiterId, entscheidung, begruendung, von }) => { await r.schuldEntscheiden({ id, mitarbeiterId, entscheidung, begruendung, entschiedenVon: von }); return id; }),
  schuldfrageZurueck: mit(async (r, { id, mitarbeiterId, vorher, vorherGrund, von }) => { await r.schuldEntscheiden({ id, mitarbeiterId, entscheidung: vorher || "offen", begruendung: vorherGrund || RUECKNAHME, entschiedenVon: von }); return id; }),
  [BW_TUER.VORSCHLAG]: mit(async (r, { id, entscheidung, begruendung, von }) => (await r.ereignisEntscheiden({ id, entscheidung, begruendung, wer: von })).id),
  [BW_TUER.PUNKT]: mit(async (r, { mitarbeiterId, quelle, delta, notiz, ruf, von }) => (await r.bewertungHinzufuegen({ mitarbeiterId, quelle, delta, notiz, erstelltVon: von, clientRequestId: ruf })).id),
  notenPunktWeg: mit(async (r, { ergebnis, drole, von }) => { await r.bewertungLoeschen({ bewertungId: (ergebnis || {}).id, grund: RUECKNAHME, akteur: von, drole }); return (ergebnis || {}).id; }),
  [BW_TUER.PUNKT_WEG]: mit(async (r, { bewertungId, grund, drole, von }) => { await r.bewertungLoeschen({ bewertungId, grund, akteur: von, drole }); return bewertungId; }),
});
