// ============================================================
//  JOSAN HANDELN 6 (S2-HANDELN, 23.12.2026) — LES GESTES QUOTIDIENS DU BUREAU : clé `josan:zwilling_eins_1223` (AUS : `null`, rien n'est lu).
//
//  Hier ces phrases du catalogue ouvraient seulement un écran. Ici chacune a son geste : Josan lit ce qui manque et chez qui, la carte
//  montre noms, texte et délai, le oui passe par la porte que l'écran du module utilise déjà (elle juge le droit), et le retour existe.
//  Pas lu n'est pas « rien » : c'est dit, et rien ne part. L'échelle d'autonomie reste devant : sous sa Stufe, Josan prépare seulement.
//  Le plan : Josan passe la phrase au Planungsassistent (planenSmart), qui calcule, montre et demande le oui ; pas de second moteur ici.
// ============================================================
import { kannPassen, satzAnfang } from "../../lib/assistent/anfang1226.js"; import { anlauf } from "../../lib/assistent/anlauf1226.js"; import { merk } from "../../lib/assistent/lauf1226.js";
import { bleibtSatz } from "../../lib/assistent/widerruf1224/ma.js"; import { fest } from "./fest1225.js"; import { angabeFehlt, angabeText } from "./voll1224/fehltAngabe1225.js"; import { zweiteChance } from "./voll1224/zweiteChance1225.js"; import { glattDann } from "./voll1224/ganzesWort1225.js";
import { FESTE_KARTEN, festeFormen } from "./voll1224/fuhrWortKarten1225.js"; import { richtigRum } from "./voll1224/gegenteil1225.js"; import { werteKlar, werteKommenMit } from "./voll1224/werteKlar1225.js";
import { nurMitKonto } from "./voll1224/kontoDa1225.js"; import { einmalLesen } from "./fehltKnopf1225.js"; import { gehoertIhm } from "./voll1224/gestenSperre1225.js"; import { ausNebensatz } from "./ausNebensatz1225.js"; import { ersatzFragen } from "./voll1224/planWorte.js";
import { dasMerken, dasBekannt } from "../../lib/assistent/dasBezug1224.js";
import { kontoHandelnAn } from "./handelnKonto.js";
import { personenImSatz, wocheFinden } from "./handelnEmpfaenger.js";
import { STUFE } from "../../lib/assistent/auftraege.js";
import { vollBefehl } from "../../lib/assistent/wissen/vollHandeln.js";
import { ansichtenVon, DROLE_LABEL } from "../../lib/roles.js"; import { planDarf } from "./voll1224/planRecht1225.js";
import { satzAufDeutsch, maSatzAufDeutsch } from "../../lib/assistent/handelnSprachen.js"; import { FAHRZEUG_GEBEN, fahrzeugGeben, werIstNeu } from "./handelnRessourcen.js"; import { fahrzeugeImSatz, fahrzeugWort } from "../../lib/assistent/fahrzeugImSatz.js";
import { isoDay, dayDate, berlinTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js"; import { planSatz } from "../../lib/planung/planSatz.js";
import { maByName } from "../../lib/lohn.js";
import { urteil, ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../lib/antwortSpur.js";
import { SELBST_GESTEN, selbstTueren } from "./voll1224/selbst.js"; import { LAGE_GESTEN, lageTueren } from "./voll1224/lageGesten.js"; import { NACHT_GESTEN, nachtTueren } from "./voll1224/zwillingNacht.js"; import { weitergeben, fragenStatt, PLAN_GESTE } from "./voll1224/werMacht.js"; import { txt, datumZahlen, klein, rufNeu, VERLAUF, homonym, ICH, NICHT_GELESEN, nein, RUECKNAHME, darf, abteilungIm, TAGWORT, tagLesen, kwIm, kwVon, sdVon, maVon, wochenLesen, orteIm, unbekannt, unbekanntText, wochenWort, stand, periodeLesen, nachrichten, orteImSatz, mitZitat } from "./handelnBueroHilfe.js";
import { GESTEN_MEHR, LESEN_MEHR, MEHR_ZURUECK, mehrTueren } from "./handelnBueroMehr.js"; import { GESTEN_DRITTE, LESEN_DRITTE, DRITTE_ZURUECK, dritteTueren } from "./handelnBueroDritte.js"; import { HAUS_GESTEN, HAUS_LESEN, hausTueren } from "./voll1224/haus.js"; import { gibtNicht } from "./voll1224/drei1225.js"; import { VORNE1225_GESTEN, PROJEKT_GESTEN, QM_VOR, PROJEKT_LESEN, projektTueren } from "./voll1224/projekt.js"; import { GELD_GESTEN, GELD_LESEN, geldTueren } from "./voll1224/geld.js"; import { MA_GESTEN, MA_LESEN, maBefehl } from "./voll1224/ma.js"; import { maTueren } from "./voll1224/maTueren.js";
export { abteilungIm, periodeLesen } from "./handelnBueroHilfe.js";
import { mitQuelle } from "./voll1224/rsLesen.js"; import { korbFrage } from "./voll1224/korb1224.js"; import { reglerFrage } from "./voll1224/regler1225.js"; import { RESSOURCEN_LESEN, ressourcenTueren } from "./handelnRessourcen.js";   // N3 : Fuhrpark, Kraftstoff, Material
import { PERSONAL_GESTEN, PERSONAL_VOR, personalTueren } from "./voll1224/personal.js"; import { schriftdeutsch } from "./voll1224/klartextWorte.js"; import { GRUPPEN1225_GESTEN } from "./voll1224/gruppen1225.js";
import { TEAM_GESTEN } from "./voll1224/teamBescheid.js"; import { PO_GESTEN, freiFuerAndere, werFreiFrage } from "./voll1224/planOrdres.js";

export const BUERO_TUER = Object.freeze({ BITTEN: "bittenStellen", LN: "lnAnmahnen", AUFGABE: "aufgabeAnlegen", FRIST: "aufgabeFrist", FRAGEN: "abteilungFragen", FAHRZEUG: "fahrzeugPeriode", PLAN: "planSatz" });
/** Porte de l'aller → porte du retour (auftragLauf.js, WIDERRUF). */
export const BUERO_ZURUECK = Object.freeze({ bittenStellen: "bittenZurueck", lnAnmahnen: "lnAnmahnenZurueck", aufgabeAnlegen: "aufgabeWeg", aufgabeFrist: "aufgabeFristZurueck", abteilungFragen: "abteilungFragenZurueck", fahrzeugPeriode: "fahrzeugPeriodeWeg", ...MEHR_ZURUECK, ...DRITTE_ZURUECK });

// ---- les gestes --------------------------------------------------------------
/** Demandes par personne : le moteur de S6 (`bittenBauen`), la porte des Anforderungen. */
async function bitten(art, personen, { satz, welt, jetzt, zeilen: vorher, leer, zahl, lesen }) {
  const gefragt = personenImSatz(satz, maVon(welt));
  if (gefragt.mehrdeutig.length) return { halt: homonym(gefragt.mehrdeutig), zeilen: vorher };
  const nur = gefragt.personen.length ? personen.filter((p) => gefragt.personen.some((g) => g.maId === txt(p.maId) || klein(g.name) === klein(p.name))) : personen; const zeilen = [...vorher, zahl(nur)];          // le nombre de ces personnes-là, pas de toutes
  if (!nur.length) return { halt: leer, zeilen };
  const { bittenBauen, BITTE } = await import("../planenSmart/gemeinsam/bitte.js");
  // Qui n'a pas de compte ne reçoit rien : dit AVANT le oui (push_erreichbarkeit, droit du plan). Pas lu : dit aussi, et le serveur juge à l'envoi.
  const keins = lesen && lesen.ohneKonto ? await lesen.ohneKonto(nur.map((p) => txt(p.maId)).filter(Boolean)).catch(() => null) : null; const ohne = Array.isArray(keins) ? nur.filter((p) => txt(p.maId) && keins.includes(txt(p.maId))) : []; const ohneText = ohne.length ? `Ohne Konto in der App, bitte selbst ansprechen: ${ohne.map((p) => p.name).join(", ")}` : "";
  if (ohne.length === nur.length) return { halt: `${ohneText}. Es wird nichts gesendet.`, zeilen };
  const b = bittenBauen({ art, personen: nur.filter((p) => !ohne.includes(p)), jetztMs: jetzt.getTime() });
  const an = b.bitten.map((x) => x.name);
  return {
    zeilen: [...zeilen, [`An (${an.length})`, an.join(", ")], ["Text", BITTE[art].text.replace(/:$/u, ".")], ...(art === "beleg" ? [] : [["Dazu", "die eigenen Schichten, mit Tag und Baustelle"]]), ["Antwort bis", b.frist.text]],
    offen: [ohneText, Array.isArray(keins) ? "" : "Ob jede Person ein Konto hat, ist nicht gelesen. Wer keins hat, steht nach dem Senden hier.", b.ohneAkte.length ? `Bekommt nichts, weil keine eindeutige Person gefunden ist: ${b.ohneAkte.join(", ")}` : ""].filter(Boolean),
    schritt: b.bitten.length ? { porte: BUERO_TUER.BITTEN, args: { bitten: b.bitten }, text: an.length === 1 ? `Eine Anfrage an ${an[0]} stellen` : `Je eine Anfrage an ${an.length} Personen stellen` } : null,
    halt: b.bitten.length ? null : "Keine dieser Personen ist eindeutig gefunden. Es wird nichts gesendet.",
  };
}

async function istLesen(o) {
  const wochen = wochenLesen(o.satz, o.welt, o.jetzt); if (!wochen) return { halt: "Diese Woche ist im Plan nicht geladen." };
  const [ist, antraege, anwesen, durchfuehrung, { istLuecken }, { befundKarte }] = await Promise.all([o.lesen.ist(), o.lesen.antraege(), o.lesen.anwesen(), o.lesen.durchfuehrung(), import("../planenSmart/planung/luecken.js"), import("../zeitbefund/leser.js")]);
  if (!ist) return { halt: "Die Ist-Zeiten sind nicht gelesen. Es wird nichts gesendet." };
  const befund = befundKarte({ ist, antraege, anwesen, durchfuehrung });          // wer krank oder abwesend war, bekommt keine Frage nach Arbeitszeiten
  const orte = orteImSatz(o.satz, o.welt);
  const l = istLuecken({ einsaetze: wochen.flatMap((w) => weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) }))).filter((e) => !orte.length || orte.some((x) => x === txt(e.baustelle))), ist, maIdVon: (n) => { const m = maByName(sdVon(o.welt) || { mitarbeiter: [] }, n); return m ? m.id : null; }, jetztMs: o.jetzt.getTime(), befund });
  const r = await bitten("ist", l.personen, { ...o, zeilen: [["Woche", wochenWort(wochen)], ...(orte.length ? [["Baustelle", orte.join(", ")]] : [])], zahl: (p) => ["Beendete Schichten ohne Ist-Zeiten", String(p.reduce((n, x) => n + x.schichten.length, 0))], leer: "Zu jeder beendeten Schicht sind die Ist-Zeiten da." });
  return antraege && anwesen && durchfuehrung ? r : { ...r, offen: [...(r.offen || []), "Die Abwesenheiten sind nicht vollständig gelesen. Bitte prüf selbst, ob jemand gefehlt hat."] };
}

async function belegLesen(o) {
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_kraftstoff : null;
  if (!q || !Array.isArray(q.anfragen)) return { halt: "Die Tankbelege sind nicht gelesen. Es wird nichts gesendet." };
  const { belegFehlt } = await import("../kraftstoff/logic.js"); const je = new Map(); const ma = maVon(o.welt);
  for (const a of q.anfragen) {
    if (!belegFehlt(a, o.jetzt)) continue;
    const name = txt(a.name || a.maName) || txt((ma.find((m) => txt(m.id) === txt(a.maId || a.mitarbeiterId)) || {}).name); const maId = txt(a.maId || a.mitarbeiterId);
    if (name || maId) je.set(maId || klein(name), { maId: maId || txt((maByName({ mitarbeiter: ma }, name) || {}).id), name, schichten: [] });
  }
  return bitten("beleg", [...je.values()], { ...o, zeilen: [], zahl: (p) => ["Personen mit fehlendem Tankbeleg", String(p.length)], leer: "Kein Tankbeleg fehlt." });
}

async function lnLesen(o) {
  const wochen = wochenLesen(o.satz, o.welt, o.jetzt); if (!wochen) return { halt: "Diese Woche ist im Plan nicht geladen." };
  const [ln, { lnBaustellenboxen, verantwortlicheDerBox }, { lnStandVon }, { lnVorhanden }] = await Promise.all([o.lesen.ln(), import("../ln/management.js"), import("../ln/lnZahlen1223.js"), import("../ln/logic.js")]); let liegt = 0;
  if (!ln) return { halt: "Die Leistungsnachweise sind nicht gelesen. Es wird nichts gesendet." };
  const heute = berlinTag(o.jetzt); const boxen = []; const ohne = []; const k = klein(o.satz);
  for (const w of wochen) for (const b of lnBaustellenboxen(w, ln, sdVon(o.welt), null)) {
    const bis = b.bis ? isoDay(b.bis) : ""; if (!b.needsLn || !bis || bis >= heute) continue;            // le chantier court encore : rien à réclamer
    const fehlt = (b.tage || []).filter((x) => b.zaehlendTage.includes(x.d) && lnStandVon({ ...x, needsLn: !lnVorhanden(x.lnStatus) }, o.jetzt) === "fehlt").map((x) => isoDay(x.dd)); if ((b.tage || []).length && !fehlt.length) { liegt += 1; continue; }   // Z0 25.12 : alles schon abgegeben, es wartet nur auf die Prüfung ; niemand wird gemahnt
    const v = verantwortlicheDerBox(w, b.bi, sdVon(o.welt)); const empfaenger = v.personen.filter((p) => p.id);
    (empfaenger.length ? boxen : ohne).push({ key: b.key, tag: w.tag, bi: b.bi, titel: b.title, anr: b.anr, von: b.von ? isoDay(b.von) : null, bis, empfaenger: empfaenger.map(({ id, name }) => ({ id, name })), ganzesTeam: v.ganzesTeam, fehlt });
  }
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const kurzOrt = orteImSatz(o.satz, o.welt).map(klein); const genannt = boxen.filter((b) => k.includes(klein(b.titel)) || kurzOrt.includes(klein(b.titel))); const gemeint = (e) => personen.some((p) => p.maId === txt(e.id)), nur = (genannt.length ? genannt : boxen).filter((b) => !personen.length || b.empfaenger.some(gemeint)).map((b) => (personen.length && b.empfaenger.some((e) => !gemeint(e)) ? { ...b, empfaenger: b.empfaenger.filter(gemeint), ganzesTeam: false } : b));   // Z2 26.12 : genannt sind Joris und Cleo, dann bekommt es nicht das ganze Team
  const leer = personen.filter((p) => !nur.some((b) => b.empfaenger.some((e) => p.maId === txt(e.id)))).map((p) => txt(p.name));
  const zeilen = [["Woche", wochenWort(wochen)]]; const offen = ohne.length ? [`Bekommt nichts, weil keine eindeutige Person gefunden ist: ${ohne.map((b) => b.titel).join(", ")}`] : []; if (liegt) offen.push(liegt === 1 ? "Eine Baustelle ist nicht dabei: Dort ist alles abgegeben und wartet auf die Prüfung." : `${liegt} Baustellen sind nicht dabei: Dort ist alles abgegeben und wartet auf die Prüfung.`);
  if (!nur.length) return { halt: leer.length ? `Bei ${leer.join(" und ")} fehlt kein Leistungsnachweis, den ich in diesen Wochen anmahnen kann.` : offen.length ? offen[0] : "In diesen Wochen fehlt kein Leistungsnachweis.", zeilen };
  if (leer.length) zeilen.push(["Bekommt nichts", `${leer.join(", ")}: dort fehlt nichts`]);
  return { offen, zeilen: [...zeilen, ...nur.map((b) => [`${b.titel}, ${anzeigeTag(b.von)} bis ${anzeigeTag(b.bis)}`, `${b.empfaenger.map((p) => p.name).join(", ")}${b.ganzesTeam ? " (ganzes Team)" : ""}${(b.fehlt || []).length ? `; fehlt: ${b.fehlt.map((x) => `${x.slice(8, 10)}.${x.slice(5, 7)}.`).join(", ")}` : ""}`])],
    schritt: { porte: BUERO_TUER.LN, args: { boxen: nur.map(({ fehlt: _f, ...b }) => b) }, text: nur.length === 1 ? `Den Leistungsnachweis für ${nur[0].titel} anfordern` : `${nur.length} Leistungsnachweise anfordern` } };
}

/** « Erinnere die Verwaltung an die offene Miete » : une Abteilung, pas une personne → une Aufgabe pour elle (A5, 24.12.). */
const ERINNERE_ABT = /^(?:bitte\s+)?erinner\S*\s+(?:bitte\s+)?(?:(?:der|die|das|den|dem)\s+)?(\p{Lu}[\p{L}-]+)\s+(?:bitte\s+)?(?:an\s+|daran,?\s+)(.+)$/iu;
/** « Fordere die Unterschrift des Kunden für … an » : le client n'est pas dans l'app ; la demande va à qui porte le Leistungsnachweis sur place. */
async function unterschriftLesen(o) {
  const wochen = wochenLesen(o.satz, o.welt, o.jetzt); if (!wochen) return { halt: "Diese Woche ist im Plan nicht geladen." };
  const [ln, { lnBaustellenboxen, verantwortlicheDerBox }] = await Promise.all([o.lesen.ln(), import("../ln/management.js")]); if (!ln) return { halt: "Die Leistungsnachweise sind nicht gelesen. Es wird nichts gesendet." };
  const k = klein(o.satz), gemeint = new Set(orteImSatz(o.satz, o.welt).map(klein)), leute = new Map(), orte = new Set(), alle = new Set();   // « Musterstadt » meint « Musterstadt Gbf » (S2 25.12)
  for (const w of wochen) for (const b of lnBaustellenboxen(w, ln, sdVon(o.welt), null)) { if (!b.needsLn || !txt(b.title)) continue; alle.add(b.title); if (!k.includes(klein(b.title)) && !gemeint.has(klein(b.title))) continue; orte.add(b.title);
    for (const p of verantwortlicheDerBox(w, b.bi, sdVon(o.welt)).personen) leute.set(txt(p.id) || klein(p.name), { maId: p.id, name: p.name, text: `Bitte hol für ${b.title} die Unterschrift des Kunden auf dem Leistungsnachweis ein.` }); }
  const zeilen = [["Woche", wochenWort(wochen)], ...(orte.size ? [["Baustelle", [...orte].join(", ")]] : [])];
  if (!orte.size) return { halt: alle.size ? `Für welche Baustelle? Zum Beispiel: Fordere die Unterschrift des Kunden für ${[...alle][0]} an` : "In diesen Wochen braucht keine Baustelle einen Leistungsnachweis.", zeilen: alle.size ? [...zeilen, ["Baustellen", [...alle].slice(0, 8).join(" · ")]] : zeilen };
  return nachrichten([...leute.values()], { kontext: o.kontext, welt: o.welt, erinnern: true, zeilen });
}

const AUFGABE = /^(?:bitte\s+)?(?:(?:weise|gib|erteile|stell\S*|leg\S*)\s+.*?\baufgabe\b|(?:neue\s+)?aufgabe\s+(?:für|an)\b)/iu;
const AM_ENDE = new RegExp(`[,;]?\\s*(?:bis\\s+(?:zum\\s+|am\\s+)?|fällig\\s+(?:am\\s+)?)(${TAGWORT})\\s*[.!]*$`, "iu");
const BRAUCHT_TITEL = "Es fehlt, was zu tun ist. Schreib es nach einem Doppelpunkt, zum Beispiel: Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag";
async function aufgabeLesen(o0) {
  const o = { ...o0, satz: mitZitat(o0.satz) }; const i = o.satz.indexOf(":"); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; let an = abteilungIm(kopf); const p = an ? null : await (await import("./voll1224/aufgabePerson.js")).aufgabeAnPerson(kopf, i > 0 ? txt(o.satz.slice(i + 1)) : "", o); if (p && p.halt) return p; if (p) an = p.rolle; const wem = p ? `${p.person.name}, ${DROLE_LABEL[an]}` : DROLE_LABEL[an], zeilen = an ? [["An", wem]] : [];
  if (!an) return { halt: "Es fehlt die Abteilung oder die Person, oder es sind zwei genannt. Zum Beispiel: Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Freitag" };
  const rest = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const m = AM_ENDE.exec(rest); const titel = txt((m ? rest.slice(0, m.index) : rest).replace(/^["„“»«]+|["“”»«.!]+$/gu, "")); const bis = m ? tagLesen(m[1], o.jetzt) : null;
  if (!titel) return { halt: BRAUCHT_TITEL, zeilen };
  if (m && !bis) return { halt: "Dieser Tag ist schon vorbei.", zeilen: [...zeilen, ["Aufgabe", titel]] };
  const { darfAufgabeZuweisen } = await import("../koordination/logic.js");
  if (!darfAufgabeZuweisen(o.kontext.drole)) return { halt: "Dein Profil schlägt Aufgaben vor, es weist keine zu.", zeilen, weiter: fragenStatt(an, titel, bis) };
  const { fristPflichtFuerAuftrag } = await import("../koordination/logic.js");
  if (!bis && fristPflichtFuerAuftrag({ quelle: "zugewiesen", zugewiesenVon: o.kontext.drole, besitzerRolle: an })) return { halt: `Eine zugewiesene Aufgabe braucht einen Termin. Sag zum Beispiel: Weise ${p ? p.person.name : `der ${DROLE_LABEL[an]}`} eine Aufgabe zu: ${titel}, bis Freitag`, zeilen: [...zeilen, ["Aufgabe", titel]], weiter: (await import("./aufgabeSache1225.js")).terminWahl(o.satz) };   // la même règle que la porte (K23.9, sous sa clé) : dite avant le « Ja », pas après
  return { zeilen: [...zeilen, ["Aufgabe", titel], ["Bis", bis ? anzeigeTag(bis) : "ohne Frist"]], ...(bis ? {} : { offen: ["Du hast keinen Termin genannt. Mit „bis Freitag“ am Ende bekommt die Aufgabe eine Frist."] }), schritt: { porte: BUERO_TUER.AUFGABE, args: { an, titel, bis, ruf: rufNeu(), profil: o.kontext.drole, ...(p ? { person: p.person } : {}) }, text: `Die Aufgabe an ${p ? p.person.name : DROLE_LABEL[an]} geben` } };
}

const FRIST = new RegExp(`^(?:bitte\\s+)?versch(?:ieb|ieben)\\S*\\s+(?:die\\s+)?aufgabe\\s+(.+?)\\s+auf\\s+(?:den\\s+)?(${TAGWORT})\\s*[.!]*$`, "iu");
/** « Verschieb das auf Freitag » : nur wenn « das » bekannt ist (lib/assistent/dasBezug1224.js). */
const FRIST_DAS = new RegExp(`^(?:bitte\\s+)?(?:versch(?:ieb|ieben)|verleg|vertag)\\S*\\s+(?:das|es|sie|die|diese\\s+aufgabe|die\\s+aufgabe)\\s+(?:bitte\\s+)?auf\\s+(?:den\\s+)?(${TAGWORT})\\s*[.!]*$`, "iu");
/** « Verschieb eine Aufgabe » : erst welche, dann auf welchen Tag (A5 25.12, voll1224/aufgabeWahl1225.js). */
async function fristWahl(o) {
  const n = /^(?:bitte\s+)?versch(?:ieb|ieben)\S*\s+(?:die\s+|eine\s+)?aufgabe(?:\s+(\S.*?))?[\s.!]*$/iu.exec(o.satz); if (!n) return null; const nurTag = new RegExp(`^auf\\s+(?:den\\s+)?(${TAGWORT})$`, "iu").exec(txt(n[1])), aufTag = nurTag ? tagLesen(nurTag[1], o.jetzt) : null; if (nurTag && !aufTag) return null; const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return null; const ich = o.kontext.drole, { istEndzustand } = await import("../koordination/logic.js"), { aufgabeWahl, aufgabeTag, aufgabeFremd } = await import("./voll1224/aufgabeWahl1225.js");
  const wort = nurTag ? "" : klein(txt(n[1]).replace(/["„“”»«]/gu, "")), l = todos.filter((t) => t && !istEndzustand(t) && (t.zugewiesenVon ? t.zugewiesenVon === ich : t.besitzerRolle === ich)), da = wort ? l.filter((t) => klein(t.titel).includes(wort)) : l, genau = da.filter((t) => klein(t.titel) === wort), eins = genau.length === 1 ? genau : da;
  const weiter = wort && eins.length === 1 ? aufgabeTag(eins[0].titel, eins[0].deadline ? berlinTag(new Date(eins[0].deadline)) : null, o.jetzt) : wort && !eins.length ? null : l.length ? aufgabeWahl(eins.map((t) => t.titel), "verschieben", aufTag ? anzeigeTag(aufTag) : "") : aufgabeFremd(); return weiter ? { halt: "Welche Aufgabe, und auf welchen Tag?", zeilen: [], weiter } : null;
}
async function fristLesen(o) {
  const m = FRIST.exec(o.satz); if (!m) { const w = await fristWahl(o); if (w) return w; } if (!m) return { halt: "Zum Beispiel: Verschieb die Aufgabe „Vertrag prüfen“ auf Freitag." };
  const wort = klein(m[1].replace(/["„“”»«]/gu, "")); const bis = tagLesen(m[2], o.jetzt); if (!bis) return { halt: "Dieser Tag ist schon vorbei." };
  const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts geändert." };
  const ich = o.kontext.drole; const { istEndzustand } = await import("../koordination/logic.js");
  // Déplacer un délai donné par quelqu'un d'autre appartient à celui qui l'a donné : ici seulement ses propres tâches et celles qu'on a données.
  const l = todos.filter((t) => t && !istEndzustand(t) && klein(t.titel).includes(wort) && (t.zugewiesenVon ? t.zugewiesenVon === ich : t.besitzerRolle === ich)); const genau = l.filter((t) => klein(t.titel) === wort); const eins = genau.length === 1 ? genau : l;
  if (!eins.length) return { halt: "Diese Aufgabe ist nicht bei deinen Aufgaben, oder jemand anderes hat ihre Frist gesetzt." };
  if (eins.length > 1) return { halt: `Mehrere Aufgaben passen: ${eins.slice(0, 5).map((t) => t.titel).join(" · ")}. Bitte den ganzen Titel nennen.` };
  const t = eins[0]; const alt = t.deadline ? berlinTag(new Date(t.deadline)) : null;
  if (alt === bis) return { halt: "Die Aufgabe steht schon auf diesem Tag.", zeilen: [["Aufgabe", t.titel]] };
  return { zeilen: [["Aufgabe", t.titel], ["Bisher", alt ? anzeigeTag(alt) : "ohne Frist"], ["Neu", anzeigeTag(bis)]], schritt: { porte: BUERO_TUER.FRIST, args: { id: t.id, bis, vorher: t.deadline || null, profil: ich }, text: `Die Frist auf den ${anzeigeTag(bis)} setzen` } };
}

const FRAGEN = /^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:mal\s+)?(?:(?:bei\s+)?(?:der|die|das|den|dem|beim|im|in\s+der)\s+)?(\S+(?:\s+\S+)?)(?:\s+für\s+mich)?(?::\s*|,\s*)(.+)$/iu;
/** « Frag die Einsatzleitung nach den fehlenden Bestätigungen » : la même question, dite sans deux-points. */
const FRAG_NACH = /^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:mal\s+)?(?:(?:bei\s+)?(?:der|die|das|den|dem|beim|im|in\s+der)\s+)?(\S+(?:\s+\S+)?)\s+(?:nach|wegen)\s+([^:?]+?)[.!]*$/iu;
/** « Frag die Verwaltung für mich » : die Abteilung steht, die Frage fehlt noch. */
const FRAG_LEER = /^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:mal\s+)?(?:(?:bei\s+)?(?:der|die|das|den|dem|beim|im)\s+)?(\S+)(?:\s+(?:für\s+mich|mal|bitte|etwas|was))*[.!]*$/iu;
const nurAbteilung = (s) => { const m = FRAG_LEER.exec(s); return m ? abteilungIm(m[1]) : null; };
const fragTeile = (s) => { const m = FRAGEN.exec(s); if (m && abteilungIm(m[1])) return m; const n = FRAG_NACH.exec(s); return n && abteilungIm(n[1]) ? [n[0], n[1], `Wie steht es mit ${txt(n[2])}?`] : m; };
async function fragenLesen(o) {
  const m = fragTeile(o.satz); const an = m ? abteilungIm(m[1]) : null;
  const leer = nurAbteilung(o.satz); if ((!m || !an) && leer) return { zeilen: [["An", DROLE_LABEL[leer]], ["Frage", "fehlt"]], halt: `Was möchtest du fragen? Zum Beispiel: Frag die ${DROLE_LABEL[leer]}: Sind alle Zeiten der KW 51 da?` };
  if (!m || !an) return { halt: "Welche Abteilung, und welche Frage? Es fehlt die Abteilung. Zum Beispiel: Frag die Lohnbuchhaltung: Sind alle Zeiten der KW 51 da?" };
  if (an === o.kontext.drole) return { halt: "Das ist dein eigenes Profil." };
  const { josanRelaisAn } = await import("../smart/relaisRepository.js"); if (!josanRelaisAn()) return { halt: "Fragen an andere Abteilungen sind auf diesem Server noch nicht eingeschaltet." };
  const frage = txt(m[2]); const satz = frage[0].toUpperCase() + frage.slice(1);
  return { zeilen: [["An", DROLE_LABEL[an]], ["Frage", satz]], schritt: { porte: BUERO_TUER.FRAGEN, args: { an, frage: satz, profil: o.kontext.drole }, text: `Die Frage an ${DROLE_LABEL[an]} senden; die Antwort kommt zu dir zurück` } };
}

/** « …, weil seins in der Werkstatt ist » : der Grund, den der Schirm « Zuordnung » verlangt, wenn das Auto vergeben ist (S2 25.12). */
const FZ_GRUND = /(?:,|\s)\s*(?:weil|denn|grund:?)\s+(\S.{2,})$/iu;
export async function fahrzeugLesen(roh) {
  const gm = FZ_GRUND.exec(roh.satz), grund = gm ? txt(gm[1]).replace(/[.!]+$/u, "") : "", o = gm ? { ...roh, satz: roh.satz.slice(0, gm.index) } : roh;
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_fuhrpark : null; if (!q || !Array.isArray(q.fahrzeuge)) return { halt: "Die Fahrzeuge sind nicht gelesen. Es wird nichts geändert." };
  const f = fahrzeugeImSatz(o.satz, q.fahrzeuge); const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); const tagOderZeit = periodeLesen(o.satz, o.jetzt), wann = tagOderZeit && tagOderZeit.von === tagOderZeit.bis && /(?:^|\s)ab\s+(?:dem\s+)?(?:\d|heute|morgen|übermorgen|\p{L}+tag|mittwoch)/iu.test(o.satz) ? { von: tagOderZeit.von, bis: null } : tagOderZeit;   // « ab Montag » : bis auf Weiteres, nicht nur dieser Tag
  const zeilen = [...(personen.length === 1 ? [["Person", personen[0].name]] : []), ...(f.length === 1 ? [["Fahrzeug", fahrzeugWort(f[0])]] : []), ...(wann ? [["Zeitraum", !wann.bis ? `ab ${anzeigeTag(wann.von)}, bis auf Weiteres` : wann.von === wann.bis ? anzeigeTag(wann.von) : `${anzeigeTag(wann.von)} bis ${anzeigeTag(wann.bis)}`]] : [])];
  if (mehrdeutig.length) return { halt: homonym(mehrdeutig), zeilen };
  if (f.length > 1) return { halt: `Mehrere Fahrzeuge passen: ${f.slice(0, 5).map(fahrzeugWort).join(" · ")}. Nenn bitte das Kennzeichen.`, zeilen };
  if (personen.length === 1 && personen[0].maId && !f.length) {   // A5 25.12 : ohne Führerschein hilft kein Fahrzeug, das steht da, bevor jemand eins aussucht
    const { fuehrerscheinSperrTextFuerZeitraum: sperre } = await import("../fuhrpark/logic.js"), t = berlinTag(o.jetzt), ohne = q.fuehrerscheine ? sperre(q.fuehrerscheine[personen[0].maId], personen[0].name, wann ? wann.von : t, wann ? wann.bis : t) : null; if (ohne) return { halt: ohne, zeilen };
  }
  if (personen.length !== 1 || !personen[0].maId || f.length !== 1 || !wann) {   // seulement ce qui manque, avec une phrase qui reprend ce qui est déjà dit
    const fehlt = [personen.length !== 1 || !personen[0].maId ? "eine Person" : "", f.length !== 1 ? "ein Fahrzeug" : "", !wann ? "den Zeitraum" : ""].filter(Boolean); const neu = personen.length ? null : werIstNeu(o.satz), zu = (x) => !!wann && (q.zuordnungen || []).some((z) => z && !z.deletedAt && z.fahrzeugId === x.id && txt(z.von).slice(0, 10) <= wann.bis && (!z.bis || txt(z.bis).slice(0, 10) >= wann.von)), wahl = f.length || personen.length !== 1 || !wann ? [] : q.fahrzeuge.filter((x) => x && !x.deletedAt && txt(x.kennzeichen) && !zu(x)).map((x) => txt(x.kennzeichen));
    return { halt: `${neu ? `${neu} ` : ""}Wily braucht ${fehlt.length > 1 ? `${fehlt.slice(0, -1).join(", ")} und ${fehlt.at(-1)}` : fehlt[0]}. Zum Beispiel: Weise ${personen.length === 1 ? personen[0].name : "Max Muster"} das Fahrzeug ${f.length === 1 ? txt(f[0].kennzeichen) || fahrzeugWort(f[0]) : "B-AB 123"} zu, von Montag bis Freitag`, zeilen: wahl.length ? [...zeilen, ["Noch ohne Fahrer", wahl.length > 8 ? `${wahl.slice(0, 8).join(" · ")} · und ${wahl.length - 8} weitere` : wahl.join(" · ")]] : zeilen };
  }
  const { zuordnungPeriodeFehler, fuehrerscheinSperrTextFuerZeitraum, fahrzeugNutzungssperre, fahrzeugWarnung } = await import("../fuhrpark/logic.js");
  // Les mêmes règles que la porte, dites avant le oui ; la porte les rejoue sur l'état du moment.
  const nein = fuehrerscheinSperrTextFuerZeitraum((q.fuehrerscheine || {})[personen[0].maId], personen[0].name, wann.von, wann.bis) || fahrzeugNutzungssperre(f[0], new Date(wann.von)) || fahrzeugNutzungssperre(f[0], new Date(wann.bis || wann.von)) || zuordnungPeriodeFehler({ mitarbeiterId: personen[0].maId, von: wann.von, bis: wann.bis, fahrzeugId: f[0].id, grund, zuordnungen: q.zuordnungen });
  if (nein) return { halt: /Grund angeben$/u.test(nein) ? `${nein.replace(/\s*[—–;,]?\s*(?:dort zuerst freigeben oder\s+)?Grund angeben$/u, "")}. Mit einem Grund trage ich es trotzdem ein. Häng ihn an, zum Beispiel: …, weil sein Auto in der Werkstatt ist` : nein, zeilen }; if (grund) zeilen.push(["Grund", grund]);
  const warnung = fahrzeugWarnung(f[0]);   // Werkstatt, stillgelegt : la phrase de l'écran « Zuordnung », mot pour mot (un avertissement, pas un refus)
  return { zeilen, offen: warnung ? [warnung] : [], schritt: { porte: BUERO_TUER.FAHRZEUG, args: { fahrzeugId: f[0].id, mitarbeiterId: personen[0].maId, mitarbeiterName: personen[0].name, zeitVon: wann.von, bis: wann.bis, ...(grund ? { grund } : {}), ruf: rufNeu(), profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null }, text: `${personen[0].name} für diesen Zeitraum als Fahrer eintragen` } };
}

async function rueckgabeLesen(o) {
  const m = o.welt && o.welt.wissen ? o.welt.wissen.r_material : null; if (!m || !Array.isArray(m.inventar)) return { halt: "Das Material ist nicht gelesen. Es wird nichts gesendet." };
  const [{ materialRueckgabeQuelle }, { traegerAnteile }] = await Promise.all([import("../../lib/vorschau/material.js"), import("../material/logic.js")]);
  const ueber = materialRueckgabeQuelle({ inventar: m.inventar, bewegungen: m.bewegungen, weeks: (o.welt.data && o.welt.data.weeks) || [], rueckgaben: m.rueckgaben || [], jetzt: o.jetzt }); if (!ueber) return { halt: "Das Material ist nicht gelesen. Es wird nichts gesendet." };
  const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const je = new Map();
  for (const x of ueber) for (const a of traegerAnteile(m.bewegungen, { artikelId: x.id.split("|")[0], baustelle: x.baustelle || "—", menge: 1e9 }).anteile) {
    if (!txt(a.name) || (personen.length && !personen.some((p) => klein(p.name) === klein(a.name)))) continue;
    const k = klein(a.name); if (!je.has(k)) je.set(k, { name: txt(a.name), maId: txt(a.bewegung && a.bewegung.empfaengerId), dinge: [] }); je.get(k).dinge.push(`${a.menge} × ${x.name}${x.baustelle ? ` (${x.baustelle})` : ""}`);
  }
  if (!je.size) return { halt: ueber.length ? "Zu den überfälligen Rückgaben steht keine passende Person im Material." : "Keine Rückgabe ist überfällig." };
  return nachrichten([...je.values()].map((p) => ({ ...p, text: `Bitte zurückgeben: ${p.dinge.join(", ")}` })), { ...o, erinnern: true, zeilen: [], mitText: false });
}

async function besatzungLesen(o) {
  const q = o.welt && o.welt.wissen ? o.welt.wissen.r_fahrgemeinschaften : null; if (!Array.isArray(q)) return { halt: "Die Fahrgemeinschaften sind nicht gelesen. Es wird nichts gesendet." };
  const d = /^(.*?),?\s+(dass\s+.+)$/iu.exec(o.satz), i = o.satz.search(/:\s/u);   // A5 24.12 : « Schreib den Mitfahrern, dass es morgen um fünf losgeht » : le texte est dit, il part tel quel
  const kopf = i > 0 ? o.satz.slice(0, i) : d ? `${d[1]} ${(/(?:\b|\B(?=[äöüÄÖÜ]))(?:(?:heute|morgen|übermorgen)(?!\p{L})|am\s+\p{Lu}\p{L}+|am\s+\d{1,2}\.\d{1,2}\.)/iu.exec(d[2]) || [""])[0]}` : o.satz; const roh = i > 0 ? txt(o.satz.slice(i + 1)) : d ? ausNebensatz(d[2]) : ""; const eigen = roh ? roh.charAt(0).toUpperCase() + roh.slice(1) : ""; const p = periodeLesen(kopf, o.jetzt); const heute = berlinTag(o.jetzt);
  const { personen, mehrdeutig } = personenImSatz(kopf, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) };
  const leute = (f) => [f.fahrer, ...(f.mitfahrer || [])].filter((x) => x && txt(x.name)); const tag = (f) => txt(f.datum).slice(0, 10);
  const l = q.filter((f) => f && !f.deletedAt && ["Bestätigt", "Problem", "Änderung erforderlich"].includes(f.status || "Bestätigt") && tag(f) >= heute && (!p || (tag(f) >= p.von && tag(f) <= p.bis)) && (personen.length ? personen.every((x) => leute(f).some((y) => klein(y.name) === klein(x.name))) : txt(f.baustelle) && klein(kopf).includes(klein(f.baustelle)))).sort((a, b) => tag(a).localeCompare(tag(b)));
  if (!personen.length && !l.length && p && p.von === p.bis) {   // A5 24.12 : « Informiere die Besatzung von morgen » : tous les autos de ce jour, chacun avec SA Fahrt
    const alle = q.filter((f) => f && !f.deletedAt && ["Bestätigt", "Problem", "Änderung erforderlich"].includes(f.status || "Bestätigt") && tag(f) === p.von); if (!alle.length) return { halt: `Am ${anzeigeTag(p.von)} steht keine Fahrgemeinschaft im Plan.` };
    const fuer = (f) => eigen || [`Deine Fahrt am ${anzeigeTag(tag(f))} nach ${txt(f.baustelle)}`, f.abfahrtZeit ? `Abfahrt ${txt(f.abfahrtZeit)} Uhr` : "", f.treffpunkt ? `Treffpunkt ${txt(f.treffpunkt)}` : "", (f.fahrer || {}).name ? `Fahrer ${txt(f.fahrer.name)}` : ""].filter(Boolean).join(", ");
    return nachrichten(alle.flatMap((f) => leute(f).map((x) => ({ name: txt(x.name), maId: txt(x.maId), text: fuer(f) }))), { ...o, zeilen: [["Tag", anzeigeTag(p.von)], ["Autos", String(alle.length)]], mitText: false });
  }
  if (!personen.length && !l.length) return { halt: "Nenn eine Person aus dem Auto oder die Baustelle. Zum Beispiel: Informiere die Besatzung von Max Muster am Montag: Treffpunkt ist um 5 Uhr" };
  if (!l.length) { const naechste = q.filter((f) => f && !f.deletedAt && ["Bestätigt", "Problem", "Änderung erforderlich"].includes(f.status || "Bestätigt") && tag(f) >= heute).sort((a, b) => tag(a).localeCompare(tag(b))).slice(0, 4), wer = personen.map((x) => x.name).join(" und "); return { halt: `${wer ? `${wer} ${personen.length > 1 ? "sitzen" : "sitzt"} ${p ? (p.von === p.bis ? `am ${anzeigeTag(p.von)}` : "in dieser Zeit") : "ab heute"} in keinem Auto.` : "Für diesen Tag steht keine Fahrgemeinschaft im Plan."}${naechste.length ? ` Eingetragen sind: ${naechste.map((f) => `${anzeigeTag(tag(f))}, ${txt((f.fahrer || {}).name) || "Fahrer offen"}`).join(" · ")}.` : " Ab heute ist noch keine Fahrt eingetragen."}` }; }
  if (l.length > 1 && (!p || tag(l[1]) === tag(l[0]) || p.von !== p.bis)) return { halt: `Mehrere Autos passen: ${l.slice(0, 4).map((f) => `${anzeigeTag(tag(f))}, ${txt((f.fahrer || {}).name) || "Fahrer offen"}`).join(" · ")}. Nenn bitte den Tag und eine Person.`, ...(eigen ? { zeilen: [["Nachricht", eigen]] } : {}) };
  const f = l[0]; const standard = [`Deine Fahrt am ${anzeigeTag(tag(f))} nach ${txt(f.baustelle)}`, f.abfahrtZeit ? `Abfahrt ${txt(f.abfahrtZeit)} Uhr` : "", f.treffpunkt ? `Treffpunkt ${txt(f.treffpunkt)}` : "", (f.fahrer || {}).name ? `Fahrer ${txt(f.fahrer.name)}` : ""].filter(Boolean).join(", ");
  return nachrichten(leute(f).map((x) => ({ name: txt(x.name), maId: txt(x.maId), text: eigen || standard })), { ...o, zeilen: [["Fahrt", `${anzeigeTag(tag(f))}, ${txt(f.baustelle)}`]] });
}

const PLAN_WAS = [[/^(?!.*(?:fahrgemeinschaft|\bfahrten|\bautos\b|material|unterk[uü]nft))(?:bitte\s+)?(?:kopier|übernimm)\S*\b.*\b(?:woche|kw)\b/iu, "Woche kopieren"], [/^(?!.*(?:fahrgemeinschaft|\bfahrten|\bautos\b|\brollen?\b|\brechte\b|\bauftrag|\bprojekt|vorlage|template|checkliste|\bvertrag))(?:bitte\s+)?(?:kopier|duplizier)/iu, "Tag kopieren"], [/^(?:bitte\s+)?(?:füll|besetz)\S*\b.*\b(?:posten|offene|woche|kw|lücken)\b/iu, "Offene Posten füllen"], [/^(?!.*\bund\s+(?:plan|setz|trag|teil)\S*\s.*\b(?:ein|rein)\b)(?:bitte\s+)?(?:such|find)\S*\b.*\bersatz\b/iu, "Ersatz suchen"],
  // Z0 24.12 (V5 §7.4.3, §7.4.4, §7.4.8) : ce que le Planungsassistent lit déjà (planenSmart/planung/saetze.js) part chez lui, au lieu de « Diese Frage kenne ich nicht ».
  [/^wie weit\b(?!.*\b(?:unterkunft|haus|bett|hotel|pension)).*\bvon\b/iu, "Entfernung zeigen"], [/^wer\b.*\b(?:am nächsten|am nähesten|in der nähe)\b/iu, "Wer am nächsten wohnt"], [/^welche\s+(?:strecken|entfernungen)\b.*\b(?:nicht berechnet|fehlen)\b/iu, "Fehlende Strecken zeigen"],
  [/^warum\b.+\bund nicht\b/iu, "Vorschlag erklären"], [/^(?:bitte\s+)?bevorzug\S*\b|^zurück auf\b/iu, "Reihenfolge der Vorschläge ändern"], [/^(?:bitte\s+)?vergleich\S*\b.*\bvarianten?\b|^(?:bitte\s+)?vergleich\S*\b.*\b(?:günstig\S*|ausgewogen|kurze wege|wenigste änderungen)\b/iu, "Varianten vergleichen"],
  [/^(?:bitte\s+)?(?:speicher|merk|behalt)\S*\b(?!.*(?::\s|\bfür\b|\bweil\b|\bdiese\b)).*\bvariante\b/iu, "Variante merken"]   /* la variante d'un PROJET (« … diese Variante », « … für Hanau: … weil … ») reste le geste « Variante speichern » */, [/^was fehlt\b.*\b(?:optimierbar|bewertbar)\b/iu, "Was der Woche fehlt"]];
const PLAN_MIT_JA = new Set(["Woche kopieren", "Tag kopieren", "Offene Posten füllen", "Ersatz suchen", "Baustelle planen"]);
/** « Plane Max … », « Tausche Max und Erika … » : le plan, sauf quand la phrase planifie autre chose (une Schulung, un Termin, un Auto). */
const NICHT_PLAN = /(?:schulung|unterweisung|termin|werkstatt|fahrzeug|\bautos?\b|\bbus|fahrt|fahrgemeinschaft|urlaub|material|unterkunft|zimmer|\bbett|besprechung|aufgabe|audit|reifen|wohnung)/iu;
function planHand(s, welt) {
  const m = /^(?:bitte\s+)?(plan|tausch)e?\b/iu.exec(s); if (!m || NICHT_PLAN.test(s) || GESTEN.some((g) => g.re.test(s) && (!g.passt || g.passt(s, welt, {})))) return null;
  const leute = personenImSatz(s, maVon(welt)).personen.length, tausch = /^tausch/iu.test(m[1]); return leute >= (tausch ? 2 : 1) || /\b(?:personen?|leute|schicht(?:en)?|besetzung)\b/iu.test(s) ? (tausch ? "Im Plan tauschen" : "Im Plan schreiben") : null;
}
const planFremd = (titel, satz) => ({ titel, fehlt: [], lesart: { roh: satz }, buero: { id: "plan-fremd", satz, unklar: null, fremd: true }, wartetAufJa: true, blockiert: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [{ art: "buero", stand: "offen", laeuft: true, text: "Wily liest nach …" }],
  auftrag: { id: "oeffnen", titel, stufe: STUFE.ZEIGEN, schritte: [{ porte: "", args: {}, text: titel }], vorschau: [titel, VERLAUF] } });
const planWas = (s) => (ersatzFragen(s) || gibtNicht(s) || /\b(?:kopier|duplizier)\S*\s.*(?:\bln\b|leistungsnachweis|checkliste)/iu.test(s) || /\bleistungszeitr[aä]um/iu.test(s) ? null : (PLAN_WAS.find(([re]) => re.test(s)) || [])[1] || null);
/** « Plane Hanau vom 28.12. bis 30.12. … mit einer SA und zwei SI » : une Besetzung comptée, sans nom de personne : le Planungsassistent pose la Baustelle. */
const bedarfSatz = (s, welt) => { if (!/^(?:bitte\s+)?plan/iu.test(s)) return false; const r = planSatz(s); return !!(r.erkannt && r.werte && r.werte.posten.some((x) => !x.anzahlAngenommen) && !personenImSatz(s, maVon(welt)).personen.length); };
/** A4 26.12 : « ⇢qm-f20 … wer hat den letzten Mangel aufgeschrieben » ist schon als Frage eines anderen Bereichs erkannt. Hier wurde sie wieder ein Auftrag, und « Abweichung erfassen » stand bereit. */
const FREMDE_FRAGE = /^\s*⇢(?!g:|plan-)[a-z]+-f\d/u;
/** Z0 24.12 : « Wer wohnt am nächsten …? », « Warum A und nicht B? » sont des questions, mais c'est le Planungsassistent qui les lit : pour qui écrit le plan, elles ne restent pas chez le catalogue. */
export const planFrage = (roh, kontext) => { try { return kontoHandelnAn() && !!(kontext && kontext.drole) && (korbFrage(roh) || reglerFrage(roh) || (!FREMDE_FRAGE.test(txt(roh)) && (!!planWas(txt(roh)) || werFreiFrage(roh)) && (ansichtenVon(kontext.drole) || []).includes("plan") && darf(["plan"], kontext))); } catch { return false; } };

/** `auftrag` : la ligne du catalogue d'autonomie (vollHandeln.js) ; `ansichten` : l'un de ces écrans doit être dans le menu du profil ; `recht` : et l'un de ces droits d'écriture. */
const GESTEN = Object.freeze([
  ...FESTE_KARTEN, ...festeFormen(GESTEN_MEHR), ...PERSONAL_VOR,   // A6 25.12 : für den Urlaub freigeben, eine Funktion eintragen (voll1224/personalMehr1224.js)
  ...PO_GESTEN,   // A1 24.12 : die Plan-Aufträge, wie man sie sagt (voll1224/planOrdres.js)
  ...VORNE1225_GESTEN, ...GRUPPEN1225_GESTEN, ...PERSONAL_GESTEN,   // A6 24.12 : genehmigen, ablehnen, stornieren, eintragen, Vertrag (voll1224/personal.js)
  { id: "ist", titel: "Ist-Zeiten anfordern", auftrag: "erinnern", ansichten: ["plan", "lohnauto"], recht: ["plan", "lohn"], re: /^(?:bitte\s+)?(?:fordere|mahne|erinnere)\b.*(?:\bist-?zeit|\barbeitszeit|\bstundenzettel)/iu, lesen: istLesen },
  { id: "beleg", titel: "Tankbelege anfordern", auftrag: "erinnern", ansichten: ["fuel"], recht: ["kraftstoff", "lohn"], re: /^(?:bitte\s+)?(?:fordere|mahne)\b.*(?:\btankbeleg|\b(?:fehlenden?|offenen?)\s+belege?\b)/iu, lesen: mitQuelle("r_kraftstoff", belegLesen) },
  { id: "unterschrift", titel: "Unterschrift des Kunden anfordern", auftrag: "erinnern", ansichten: ["ln"], recht: ["ln", "ln_anforderung"], re: /^(?:bitte\s+)?(?:fordere|hol\S*|besorg\S*)\b.*\bunterschrift\b.*\b(?:kunde\S*|auftraggeber\S*)/iu, lesen: unterschriftLesen },
  { id: "ln", titel: "Leistungsnachweise anmahnen", auftrag: "erinnern", ansichten: ["ln"], recht: ["ln", "ln_anforderung"], re: /^(?:bitte\s+)?(?:fordere\b(?!.*unterschrift).*(?:\bfehlend|\boffen|\balle\b)|mahne?\b).*(?:\bleistungsnachweis|\blns?\b)/iu, lesen: lnLesen },
  { id: "abteilung-erinnern", titel: "Abteilung erinnern", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: ERINNERE_ABT, passt: (s) => { const m = ERINNERE_ABT.exec(s); return !!m && !!abteilungIm(m[1]); }, lesen: (o) => { const m = ERINNERE_ABT.exec(o.satz); return aufgabeLesen({ ...o, satz: `${m[1]}: Erinnerung: ${txt(m[2]).replace(/[.!]+$/u, "")}${/\bbis\s+\S/iu.test(m[2]) ? "" : `, bis ${anzeigeTag(berlinTagPlus(berlinTag(o.jetzt), 3))}`}` }); } },
  { id: "aufgabe", titel: "Aufgabe zuweisen", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: AUFGABE, passt: (s) => !/^(?:bitte\s+)?gib\S*\b[^:]*\bzurück\b|^(?:bitte\s+)?\S+\s+(?:mir|für\s+mich)\s+(?:bitte\s+)?(?:eine?\s+)?(?:neue\s+)?aufgabe\b|\baufgabe\s+(?:für|an)\s+mich(?!\p{L})|\baufgabe\s+zum\s+befund\b[^:]*$|\baus\s+dem\s+befund\b/iu.test(s), lesen: aufgabeLesen },
  { id: "frist", titel: "Aufgabe verschieben", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: /^(?:bitte\s+)?verschieb\S*\s+(?:die\s+|eine\s+)?aufgabe\b/iu, lesen: fristLesen },
  { id: "frist-das", titel: "Aufgabe verschieben", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: FRIST_DAS, passt: () => !!dasBekannt(), lesen: (o) => { const m = FRIST_DAS.exec(o.satz), t = dasBekannt(); return m && t ? fristLesen({ ...o, satz: `Verschieb die Aufgabe ${t} auf ${m[1]}` }) : { halt: "Welche Aufgabe meinst du? Zum Beispiel: Verschieb die Aufgabe „Vertrag prüfen“ auf Freitag." }; } },   // Z0 24.12 (COORD) : « das » = die eine Aufgabe, die das Gespräch gerade genannt hat ; sonst greift diese Zeile nicht
  { id: "fragen", titel: "Andere Abteilung fragen", auftrag: "nachricht-senden", ansichten: null, re: /^(?:bitte\s+)?frage?\b.*\babteilung\b|^(?:bitte\s+)?frage?\s+(?:bitte\s+)?(?:die|den|das|bei|beim|im)\b/iu, passt: (s) => /\bandere\s+abteilung\b/iu.test(s) || !!nurAbteilung(s) || !!(fragTeile(s) && abteilungIm(fragTeile(s)[1])), lesen: fragenLesen },
  { id: "fahrzeug", titel: "Fahrzeug zuweisen", auftrag: "fahrzeug-zuweisen", ansichten: ["fzzuord", "fzliste"], recht: ["fuhrpark"], re: FAHRZEUG_GEBEN, passt: fahrzeugGeben, lesen: mitQuelle("r_fuhrpark", fahrzeugLesen) },
  { id: "rueckgabe", titel: "Rückgabe anmahnen", auftrag: "erinnern", ansichten: ["matverfolgung", "material"], recht: ["material"], re: /^(?:bitte\s+)?(?:mahne|erinnere|fordere)\b.*\brückgaben?\b/iu, lesen: mitQuelle("r_material", rueckgabeLesen) },
  { id: "besatzung", titel: "Besatzung informieren", auftrag: "nachricht-senden", ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], re: /^(?:bitte\s+)?(?:informiere?|benachrichtige?|schick\S*|sag\S*|schreib\S*)\b.*\b(?:besatzung|mitfahrern?|fahrgemeinschaft)\b/iu, passt: (s) => !/\bzwischen(?:stopp|halt)\b/iu.test(s) && !/,\s*(?:wann|wo|um\s+wie\s+viel\s+uhr)\s+(?:er|sie|es|die\s+fahrt)\b[^:]*$/iu.test(s), lesen: mitQuelle("r_fahrgemeinschaften", besatzungLesen) },
  ...TEAM_GESTEN, ...SELBST_GESTEN, ...LAGE_GESTEN, ...NACHT_GESTEN,   // Wily über sich selbst : Verlauf, Favoriten, Daueraufträge, KI, Wörterbuch (voll1224/selbst.js)
    // « Sag allen in … Bescheid: … », « Schick dem Team die Adresse » (voll1224/teamBescheid.js)
  ...QM_VOR, ...GESTEN_MEHR, ...GESTEN_DRITTE, ...HAUS_GESTEN, ...PROJEKT_GESTEN, ...GELD_GESTEN,
]);

/** Alle Aufträge des Büros und wer sie darf, für die Tabelle Auftrag × Profil (scripts/wily-tafel-1225). */
export const gestenListe = (rollen) => [...new Map(GESTEN.map((g) => [g.id, g])).values()].map((g) => ({ id: g.id, titel: g.titel, darf: rollen.filter((drole) => { const menue = ansichtenVon(drole) || [], schirme = g.ansichten || null; return !((schirme && !schirme.some((a) => menue.includes(a))) || (g.recht && !darf(g.recht, { drole })) || (g.wer && !g.wer(drole))); }) }));
/** « Kopiere Montag, den 28.12. … » : le Plan s'ouvre sur la semaine du premier jour dit, pas sur la semaine en cours. */
function wocheDesTags(satz, welt, jetzt) {
  const m = /(?:^|\s)(\d{1,2}\.\d{1,2}\.\d{4})(?!\d)/u.exec(satz) || new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(satz), iso = m ? tagLesen(m[1], jetzt) : null; if (!iso) return null;
  return (((welt && welt.data && welt.data.weeks) || []).find((w) => w && Array.from({ length: 7 }, (_, d) => isoDay(dayDate(w.monday, d))).includes(iso))) || null;
}
/** Le Planungsassistent lit des jours (« Montag bis Mittwoch »), pas des dates : les dates de la semaine qui s'ouvre deviennent leur jour ; une date d'une autre semaine reste telle quelle. */
const WOCHENTAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
export function planSatzFuer(satz, w) {
  if (!w || !w.monday) return satz; const tage = Array.from({ length: 7 }, (_, d) => isoDay(dayDate(w.monday, d)));
  return satz.replace(new RegExp(`(?:\\b(?:${WOCHENTAGE.join("|")}),?\\s+(?:den|dem)\\s+)?(\\d{1,2})\\.(\\d{1,2})\\.(?:\\d{4}|\\d{2}(?!\\d))?`, "giu"), (m, t, mo) => { const d = tage.findIndex((x) => x.slice(5) === `${mo.padStart(2, "0")}-${t.padStart(2, "0")}`); return d < 0 ? m : WOCHENTAGE[d]; })
    .replace(new RegExp(`\\bvom\\s+(${WOCHENTAGE.join("|")})\\b`, "gu"), "$1");
}
/** « Valable dans tous les profils » (Chef, 24.12.) : dans l'app du Mitarbeiter, un ordre du bureau (un geste qui a son écran ou son droit au bureau, ou un ordre du plan) se refuse AVANT tout « Ja », en une phrase calme qui dit ce que la personne peut faire elle-même. */
const MA_NICHT = "Das ist ein Auftrag für das Büro. In deiner App machst du deine eigenen Dinge: dich krank melden, Urlaub beantragen, deine Ist-Zeiten melden, Material melden, der Disposition schreiben.";
function bueroFuerMa(satz) {
  if (ICH.test(satz)) return null; const g = GESTEN.find((x) => (x.ansichten || x.recht) && x.re && x.re.test(satz) && (!x.passt || (() => { try { return x.passt(satz, null, { drole: null }); } catch { return true; } })())); const was = g ? g.titel : planWas(satz) || (/^(?:bitte\s+)?plan/iu.test(satz) && bedarfSatz(satz, null) ? "Baustelle planen" : null) || (freiFuerAndere(satz) ? "Aus dem Plan nehmen" : null); if (!was) return null;
  return { titel: was, fehlt: [], lesart: { roh: satz }, buero: { id: "ma-buero", satz, unklar: null, fremd: false, zu: MA_NICHT }, wartetAufJa: true, blockiert: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [{ art: "buero", stand: "offen", laeuft: true, text: "Wily liest nach …" }],
    auftrag: { id: "oeffnen", titel: was, stufe: STUFE.ZEIGEN, schritte: [{ porte: "", args: {}, text: was }], vorschau: [was, VERLAUF] } };
}
/** Sans nom, ces gestes écrivent à toutes les personnes concernées : un nom pas reconnu y arrête l'ordre. */
const EMPFAENGER = new Set(["ist", "beleg", "ln", "rueckgabe"]);
/** « … aus dem Plan. » se lit comme « … aus dem Plan » ; le point d'une date (« am 28.12. ») et la fin d'un texte après « : » restent. */
const ohneSchlusspunkt = (s) => (/:\s/u.test(s) || /\d\.\s*$/u.test(s) ? s : s.replace(/[\s.!]+$/u, ""));
/** « Kopier die KW 52 nach KW 53 », « Kopiere die Woche 52 auf die nächste » : der Plan kopiert um sieben Tage (`copyWeek`), und nie in eine Woche, die es schon gibt. Rend die KW, die schon da ist, sonst `null`. */
function kopieZielDa(satz, w, welt) { const n = [...satz.matchAll(/\b(?:kw|woche)\s*(\d{1,2})\b/giu)].map((m) => Number(m[1])), i = (x) => Date.parse(String(x && x.monday)) / 864e5, da = w && ((welt && welt.data && welt.data.weeks) || []).find((x) => Math.abs(i(x) - i(w) - 7) < 0.2); return da && (n.length < 2 || n[1] === Number(kwVon(da))) ? kwVon(da) : null; }
/** COORD 25.12 : « ⇢g:<Karte> <gesagter Satz> » — der trainierte Leser nennt die Karte, sie liest den gesagten Satz selbst. Kein Umweg über eine Wendung, die eine Regel kennt ; Rechte, Kartenwache und « Ja » bleiben davor. */
const DIREKT = /^\s*⇢g:(\S+)\s+(\S[\s\S]*)$/u;
export const direktKennt = (id) => GESTEN.some((x) => x.id === id) || MA_GESTEN.some((x) => x.id === id);
function direktBefehl(id0, gesagt, { welt, kontext, jetzt }) {
  const da = richtigRum(id0, gesagt), id = da !== id0 && direktKennt(da) ? da : id0;   // S5 25.12 : « Rückgabe Schutzbrille » ist nie die Ausgabe (voll1224/gegenteil1225.js)
  if (!kontext.drole) return welt && welt.ma ? maBefehl(werteKlar(gesagt, { jetzt, welt }), { welt, id }, { STUFE, VERLAUF }) : null;
  const g = GESTEN.find((x) => x.id === id); if (!g) return null; const satz = ohneSchlusspunkt(datumZahlen(werteKlar(schriftdeutsch(gesagt, jetzt), { jetzt, welt }))); let menue = []; try { menue = ansichtenVon(kontext.drole) || []; } catch { /* kein Menü */ }
  return gestenKarte(g, { satz, roh: gesagt, welt, kontext, menue });
}
/** Première passe, synchrone. `null` : une autre phrase, ou AUS. */
/** S5 25.12 : der Satz des Katalogs an der Stelle des gesagten (« Einbehaltung für Alba vorschlagen » → « Schlag eine Einbehaltung vor »), mit der Person und dem Tag, die gesagt sind. */
export function katalogBefehl(satz, roh, o = {}) { const id = (s) => ((bueroBefehl(s, o) || {}).buero || {}).id || null; return bueroBefehl(werteKommenMit(werteKlar(roh, o), satz, { ...o, karte: id }), o); }
export function bueroBefehl(...a) { return merk("bueroBefehl", a, () => bueroBefehlEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function bueroBefehlEinmal(roh, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  const direkt = kontoHandelnAn() && kontext ? DIREKT.exec(String(roh || "")) : null; if (direkt) return direktBefehl(direkt[1], direkt[2], { welt, kontext, jetzt });
  if (!kontoHandelnAn() || !kontext || /^\s*⇢/u.test(String(roh || ""))) return null; if (!kontext.drole) { if (!welt || !welt.ma) return null; const m = maSatzAufDeutsch(roh), sm = datumZahlen(m || roh); return maBefehl(sm, { welt }, { STUFE, VERLAUF }) || bueroFuerMa(sm); }   // l'app du Mitarbeiter : ses gestes à lui, pour lui
  const d = satzAufDeutsch(roh, { namen: maVon(welt).map((m) => m && m.name), orte: orteIm(welt) });   // fr, en, tr, pl, ro : la même phrase en allemand, puis les mêmes règles
  const satz = ohneSchlusspunkt(datumZahlen(d ? d.satz : roh)); if (ICH.test(satz)) return null; const was = planWas(satz) || (bedarfSatz(satz, welt) ? "Baustelle planen" : null); const menue = (() => { try { return ansichtenVon(kontext.drole) || []; } catch { return []; } })();
  const hand = was || planDarf(kontext) ? null : planHand(satz, welt);   // S1 24.12 : « Plane Max … », « Tausche … » demandaient d'abord des détails à qui n'écrit pas le plan
  if (hand) return planFremd(hand, satz);
  if (was) {
    if (!planDarf(kontext)) {   // un ordre du plan chez qui ne l'écrit pas : Wily dit qui le fait et propose de le lui donner (S2 24.12 ; avant, un écran s'ouvrait sans un mot)
      if (!PLAN_MIT_JA.has(was)) return null;   // une question du plan : le chemin d'hier
      return planFremd(was, satz);
    }
    const kw = kwIm(satz) ?? (/\bwoche\s+(\d{1,2})\b/iu.exec(satz) || [])[1]; const w = kw == null ? wocheDesTags(satz, welt, jetzt) : wocheFinden(welt, { kw: Number(kw) }, jetzt);
    const voll = was === "Woche kopieren" ? kopieZielDa(satz, w, welt) : null; if (voll) { const zu = `KW ${voll} gibt es im Wochenplan schon. Kopiert wird nur in eine Woche, die noch nicht angelegt ist, damit nichts überschrieben wird. Es wird nichts geändert.`; return { titel: was, fehlt: [], lesart: { roh: satz }, buero: { id: "kopie-da", satz, unklar: null, fremd: false, zu }, wartetAufJa: true, blockiert: true, pruefungen: [{ art: "buero", stand: "fehlt", text: zu }], entwurf: { art: "plan-satz", zeilen: [["Von", `KW ${kwVon(w)}`], ["Nach", `KW ${voll}, ist schon angelegt`]] }, auftrag: { id: "oeffnen", titel: was, stufe: STUFE.ZEIGEN, schritte: [{ porte: "", args: {}, text: was }], vorschau: [was, VERLAUF] } }; }   // 25.12. ZWILLING-SMART-4 : bisher sagte es der Plan erst nach dem « Ja »
    const ja = PLAN_MIT_JA.has(was), titel = ja ? "Im Plan ausführen" : "Im Plan vorbereiten";   // un geste : ton Ja ici suffit ; une question : le plan répond là-bas
    const t = ja ? "Im Plan ausführen, mit den Prüfungen des Plans. Braucht er noch eine Entscheidung, fragt er dort" : "Den Satz an den Planungsassistenten geben: dort steht die Vorschau, und dort sagst du Ja";
    return { titel, fehlt: [], lesart: { roh: satz }, wartetAufJa: true, pruefungen: [], entwurf: { art: "plan-satz", zeilen: [["Was", was], ["Satz", satz], ...(orteImSatz(satz, welt).length ? [["Baustelle", orteImSatz(satz, welt).join(", ")]] : []), ...(was === "Tag kopieren" && (satz.match(/\d{2}\.\d{2}\.\d{4}/gu) || []).length > 1 ? [["Von", satz.match(/\d{2}\.\d{2}\.\d{4}/gu)[0]], ["Auf", satz.match(/\d{2}\.\d{2}\.\d{4}/gu).slice(1).join(", ")]] : []), ...(w ? [["Woche", `KW ${kwVon(w)}`]] : [])] },
      auftrag: { id: "oeffnen", titel, stufe: STUFE.ZEIGEN, schritte: [{ porte: BUERO_TUER.PLAN, args: { satz: planSatzFuer(satz, w), weekTag: w ? w.tag : null, ...(ja ? { ja: true } : {}) }, text: t }], vorschau: [t, VERLAUF] } };
  }
  const vorn = satzAnfang(satz), g = GESTEN.find((x) => kannPassen(x.re, vorn) && x.re.test(satz) && (!x.passt || fest(`karte:${x.id}`, x.passt, false)(satz, welt, kontext)) && gehoertIhm(x.id, satz)); if (!g) return null;
  return gestenKarte(g, { satz, unklar: d && d.unklar[0], roh, welt, kontext, menue });
}
/** Die Karte einer Geste : wer darf, was fehlt, noch nichts gelesen. */
function gestenKarte(g, { satz, unklar = null, roh, welt, kontext, menue }) {
  const schirm = (g.ansichten || g.schirme || []).find((a) => menue.includes(a)) || null;
  const platz = `${g.titel}: was passiert, steht auf der Karte`;
  const b = { titel: g.titel, fehlt: [], lesart: { roh: satz }, buero: { id: g.id, satz, unklar: unklar || ((EMPFAENGER.has(g.id) || g.alle) ? unbekannt(satz, welt) : null), fremd: (!!g.ansichten && !schirm) || (!!g.recht && !darf(g.recht, kontext)) || (!!g.wer && !g.wer(kontext.drole)) }, wartetAufJa: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [],
    auftrag: { id: g.auftrag, titel: g.titel, stufe: g.stufe || STUFE.AUSFUEHREN, schritte: [{ porte: "", args: {}, text: platz }], vorschau: [platz, VERLAUF] } };
  const v = vollBefehl(b, { welt, schirm });
  return { ...v, blockiert: true, entwurf: b.entwurf, pruefungen: [...(v.pruefungen || []).filter((p) => p.art === "autonomie"), { art: "buero", stand: "offen", laeuft: true, text: "Wily liest nach …" }] };
}

/** Ce profil peut-il cet ordre ? Pour l'écran « Was kann ich dich fragen? » : la même porte que la carte, sans rien lire. `null` : aucun geste d'ici ne lit la phrase. */
export function ordreDarf(satz, kontext) { const b = bueroBefehl(satz, { welt: { data: { weeks: [] } }, kontext }); return !b ? null : !(b.buero && b.buero.fremd); }

/** Deuxième passe : ce qui manque, chez qui ; l'ordre s'ouvre au oui. Rien n'est écrit. `lesen` : bancs. */
export async function bueroLesen(befehl, { welt = null, kontext = null, jetzt = new Date(), lesen = null } = {}) {
  const b = befehl && befehl.buero; if (!b) return befehl;
  const g = GESTEN.find((x) => x.id === b.id) || MA_GESTEN.find((x) => x.id === b.id) || (b.id === "plan-fremd" ? PLAN_GESTE : undefined); const autonomie = (befehl.pruefungen || []).filter((p) => p && p.art === "autonomie");
  const nurVorbereitet = !befehl.auftrag || /:vorbereitet$/.test(txt(befehl.auftrag.id));
  let r;
  if (b.fremd) r = { halt: "Das gehört nicht zu deinem Bereich.", weiter: weitergeben(g, { satz: b.satz, kontext, jetzt }) };
  else if (b.unklar || b.zu) { r = { halt: b.zu || unbekanntText(b.unklar) };
    if (b.unklar) for (const satz of glattDann(b.satz, { welt, kontext, jetzt })) { if (unbekannt(satz, welt)) continue; try { const x = await g.lesen({ satz, welt, kontext, jetzt, lesen: { ...STANDARD_LESEN, ...(lesen || {}) } }); if (x) { r = x; break; } } catch { /* die erste Frage bleibt */ } }   // S5 25.12 : « Tunnel » ist Übungstal Tunnel, « Testdorfer » Testdorf
  } else {
    const lies = async (satz = b.satz) => { try { return await g.lesen({ satz, welt, kontext, jetzt, lesen: { ...STANDARD_LESEN, ...(lesen || {}) } }); } catch (err) { return { halt: angabeFehlt(err) ? angabeText(b.id) : NICHT_GELESEN }; } }; r = await lies();
    // S2 24.12 : une lecture tombée se refait UNE fois avant d'arrêter l'ordre (rien n'est écrit ici) ; les sources de mitQuelle l'ont déjà fait (« ausfall »).
    if (r.halt && !r.ausfall && /\bnicht (?:vollständig )?gelesen\b(?!: Der Server hat zweimal)/u.test(r.halt)) { const p = lesen ? lesen.rsPause || 0 : 900; if (p) await new Promise((f) => setTimeout(f, p)); r = await lies(); }
    if (r.halt) r = (await zweiteChance(b.id, r, { satz: b.satz, welt, kontext, jetzt, lesen: { ...STANDARD_LESEN, ...(lesen || {}) } }, lies)) || r;   // S5 25.12 : was im Satz schon steht, fragt die Karte nicht noch einmal
  }
  // Un profil qui propose sans attribuer (QM) : tout geste qui finirait par donner une tâche le dit AVANT le « Ja », pas après un envoi à moitié fait.
  if (!r.halt && [...(r.schritte || []), ...(r.schritt ? [r.schritt] : [])].some((x) => x && x.porte === "aufgabeAnlegen")) { const { darfAufgabeZuweisen } = await import("../koordination/logic.js"); if (!darfAufgabeZuweisen(kontext && kontext.drole)) { const x = [...(r.schritte || []), ...(r.schritt ? [r.schritt] : [])].find((y) => y && y.porte === "aufgabeAnlegen"), a = (x && x.args) || {}; r = { halt: "Dein Profil schlägt Aufgaben vor, es weist keine zu.", zeilen: r.zeilen, weiter: fragenStatt(a.an, txt(a.titel), a.bis) }; } }
  for (const x of r.halt ? [] : [...(r.schritte || []), ...(r.schritt ? [r.schritt] : [])]) if (x && x.porte === "aufgabeAnlegen" && x.args && !x.args.sachen) { const S = await import("./aufgabeSache1225.js"), l = await S.sacheFinden({ titel: x.args.titel, an: x.args.an, drole: kontext && kontext.drole, jetzt }); if (l.length) { x.args.sachen = l; r.zeilen = [...(r.zeilen || []), ["Betrifft", S.sacheWort(l)]]; } }   // V7 25.12. : die Aufgabe trägt ihre Sache, der Dienst findet dort die Knöpfe
  { const a = (r.zeilen || []).find((z) => Array.isArray(z) && z[0] === "Aufgabe"); if (a) dasMerken(a[1]); }   // Z0 24.12 : die Aufgabe dieser Karte ist ab jetzt « das »
  const pruefungen = [...(r.halt && !nurVorbereitet ? [] : autonomie), ...(r.offen || []).map((text) => ({ art: "offen", stand: "offen", text })), ...(r.halt ? [{ art: "halt", stand: nurVorbereitet && !b.fremd ? "offen" : "verweigert", text: r.halt, ...(r.fertig ? { fertig: true } : {}) }] : [])];
  const entwurf = { art: "buero", zeilen: r.zeilen || [] }; if (r.antwort) return { ...befehl, blockiert: true, entwurf, pruefungen: [], antwort: r.antwort };   // un calcul : la réponse remplace la carte, rien n'attend un « Ja »
  if (nurVorbereitet) return { ...befehl, blockiert: !befehl.auftrag || b.fremd, entwurf, pruefungen, ...(r.weiter ? { antwort: r.weiter } : {}) };
  if (r.weiter) return { ...befehl, blockiert: true, entwurf, pruefungen, antwort: r.weiter };
  const schritte = r.schritte || (r.schritt ? [r.schritt] : []);
  if (r.halt || !schritte.length) return { ...befehl, blockiert: true, entwurf, pruefungen, ...((r.wahl || []).length ? { wahl: r.wahl } : {}) }; { const text = bleibtSatz(schritte, r.offen); if (text) pruefungen.push({ art: "offen", stand: "offen", text }); }
  return nurMitKonto({ ...befehl, blockiert: false, entwurf, pruefungen, auftrag: { ...befehl.auftrag, schritte, vorschau: [...schritte.map((x) => x.text), VERLAUF] } }, { welt, ...(lesen && lesen.konto ? { konto: lesen.konto } : {}) });   // 25.12. : wer kein Konto hat, liest nichts
}
const STANDARD_LESEN = Object.freeze({ ...LESEN_MEHR, ...LESEN_DRITTE, ...HAUS_LESEN, ...PROJEKT_LESEN, ...GELD_LESEN, ...MA_LESEN, ...RESSOURCEN_LESEN,
  ohneKonto: async (ids = []) => {   // d'abord la règle de l'envoi lui-même (20261223306000), pour qui a le droit d'envoyer ; sinon la lecture d'hier, avec le droit du plan
    try { const [{ supabase }, { DEMO }] = await Promise.all([import("../../supabase.js"), import("../../lib/storage.js")]); if (DEMO) return null; const { data, error } = await supabase.rpc("team_anforderung_ohne_konto", { p_an: ids.slice(0, 200).map((x) => `ma:${x}`) }); if (!error && Array.isArray(data) && ids.length <= 200) return data.map((x) => txt(x).replace(/^ma:/, "")); } catch { /* la lecture d'hier suit */ }
    const { erreichbarkeitLesen } = await import("../notifications/erreichbarkeit.js"); const d = await erreichbarkeitLesen(); return d && d.aktiv > 0 && Array.isArray(d.ohne_konto) ? d.ohne_konto.map((x) => txt(x && x.ma)) : null; },
  ist: () => stand("state:ist"), anwesen: () => stand("state:anwesen", {}), durchfuehrung: () => stand("state:durchfuehrung", {}), ln: () => stand("state:ln"),
  todos: async (drole) => { const { koordinationRepository } = await import("../koordination/repository.js"); const s = await koordinationRepository.uebersicht({ drole }); return s && !s.leseFehler && Array.isArray(s.todos) ? s.todos : null; },
});

/** S5 25.12 (fehltKnopf1225.js) : les mêmes sources, chacune lue une seule fois pour toutes les valeurs à essayer. */
export const quellenEinmal = () => einmalLesen(STANDARD_LESEN);

// ---- les portes ---------------------------------------------------------------
/** AUS : `tueren` lui-même. Chaque porte est l'écriture que l'écran du module fait déjà. */
export function mitBueroTueren(tueren) {
  if (!tueren || typeof tueren !== "object" || !kontoHandelnAn()) return tueren;
  tueren = { ...tueren, ...personalTueren() };
  const anf = async () => (await import("../anforderungen/anforderungen.js")).anforderungenRepository;
  const lnR = async () => (await import("../ln/anfrageRepository.js")).lnAnfrageRepository;
  const koord = async () => (await import("../koordination/repository.js")).koordinationRepository;
  const fuhr = async () => (await import("../fuhrpark/repository.js")).fuhrparkRepository;
  return {
    ...tueren, ...selbstTueren(), ...lageTueren(), ...nachtTueren(), ...mehrTueren(), ...dritteTueren(), ...hausTueren(tueren), ...projektTueren(tueren), ...geldTueren(tueren), ...ressourcenTueren(), ...(tueren && tueren.maKern ? maTueren(tueren.maKern) : {}),
    [BUERO_TUER.BITTEN]: async ({ bitten: l = [] } = {}) => {
      const { bittenSenden } = await import("../planenSmart/gemeinsam/bitte.js"); const repo = await anf(); const neu = [];
      const r = await bittenSenden(l, async (a) => { const x = await repo.stellen(a); if (!(x && x.neu === false)) neu.push(a.id); return x; });
      const hinweis = [r.schon.length ? `Heute schon gefragt: ${r.schon.join(", ")}` : "", r.ohneKonto.length ? `Ohne Konto in der App, nicht erreicht: ${r.ohneKonto.join(", ")}` : "", r.fehler.length ? `Nicht gesendet: ${r.fehler.map((f) => f.name).join(", ")} (${[...new Set(r.fehler.map((f) => f.text))].join(", ")})` : ""].filter(Boolean).join(" · ") || null;
      if (r.unklar.length) return { ...nein(ANTWORT_FEHLT.code, `${[r.gesendet.length ? `Gesendet: ${r.gesendet.join(", ")}` : "", `Nicht bestätigt: ${r.unklar.join(", ")}`, hinweis || ""].filter(Boolean).join(" · ")}. ${ANTWORT_FEHLT.text}`), ids: neu, teil: neu.length > 0 };
      return r.gesendet.length || (r.schon.length && !r.fehler.length) ? { ok: true, ids: neu, hinweis } : nein("nicht_gesendet", hinweis || "Es wurde nichts gesendet.");
    },
    bittenZurueck: async ({ ergebnis } = {}) => {
      const ids = (ergebnis && ergebnis.ids) || []; if (!ids.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Anfragen waren schon vorher gestellt.");
      const repo = await anf(); let offen = 0; for (const id of ids) { try { await repo.zurueckziehen(id); } catch { offen += 1; } }
      return offen ? nein("teilweise", `${offen} von ${ids.length} Anfragen ließen sich nicht zurückziehen.`) : { ok: true };
    },
    [BUERO_TUER.LN]: async ({ boxen = [], von: wer = null } = {}) => {
      const repo = await lnR(); const vorher = new Set((await repo.list()).filter((a) => a && a.status === "offen").map((a) => a.key)); const neu = []; const weg = []; const offen = []; let grund = null;
      for (const { von, ...b } of boxen) { const ab = spurJetzt(); try { await repo.anfordern({ ...b, von, wer, clientRequestId: `josan:${b.key}:${berlinTag(new Date())}` }); if (!vorher.has(b.key)) neu.push(b.key); } catch (e) { if (urteil(e, ab).art !== "nein") { offen.push(b.titel); continue; } weg.push(b.titel); grund = txt(e && e.message) || null; } }
      if (offen.length) return { ...nein(ANTWORT_FEHLT.code, `Nicht bestätigt: ${offen.join(", ")}${weg.length ? ` · Nicht gesendet: ${weg.join(", ")}` : ""}. ${ANTWORT_FEHLT.text}`), keys: neu, teil: neu.length > 0 };
      if (weg.length === boxen.length) return nein("nicht_gesendet", grund || "Es wurde nichts gesendet.");
      const erinnert = boxen.filter((b) => vorher.has(b.key) && !weg.includes(b.titel)).map((b) => b.titel);
      return { ok: true, keys: neu, hinweis: [erinnert.length ? `War schon angefordert, jetzt erinnert: ${erinnert.join(", ")}` : "", weg.length ? `Nicht gesendet: ${weg.join(", ")}` : ""].filter(Boolean).join(" · ") || null };
    },
    lnAnmahnenZurueck: async ({ ergebnis } = {}) => {
      const keys = (ergebnis && ergebnis.keys) || []; if (!keys.length) return nein("nichts", "Eine Erinnerung an eine ältere Anforderung lässt sich nicht zurücknehmen.");
      const repo = await lnR(); for (const key of keys) await repo.erledigen({ key, grund: RUECKNAHME }); return { ok: true };
    },
    [BUERO_TUER.AUFGABE]: async ({ an, titel, bis, profil, ruf, person, sachen } = {}) => {
      const t = await (await koord()).todoSpeichern({ titel, ...(sachen && sachen.length ? (await import("./aufgabeSache1225.js")).sacheFeld(sachen) : {}), besitzerRolle: an, ...(person ? { besitzerName: person.name, ...(person.kontoId ? { besitzerId: person.kontoId } : {}), status: "zugewiesen" } : {}), deadline: bis, prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: profil, gesetztVon: profil, clientRequestId: ruf || null });
      return { ok: true, id: t.id, hinweis: t.glockeFehler ? "Die Aufgabe steht, aber die Abteilung ist noch nicht benachrichtigt." : null };
    },
    aufgabeWeg: async ({ profil, ergebnis } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); if (s.leseFehler) return nein("nicht_gelesen", "Die Aufgaben sind nicht gelesen. Es wird nichts geändert.");
      const t = s.todos.find((x) => x.id === (ergebnis && ergebnis.id)); if (!t) return nein("weg", "Diese Aufgabe gibt es nicht mehr.");
      if (!["offen", "zugewiesen"].includes(t.status)) return nein("begonnen", "Diese Aufgabe wird schon bearbeitet. Sprich bitte mit der Abteilung.");
      await repo.todoLoeschen(t.id, RUECKNAHME, { rolle: profil }); return { ok: true };
    },
    [BUERO_TUER.FRIST]: async ({ id, bis } = {}) => { await (await koord()).todoSpeichern({ id, deadline: bis }); return { ok: true }; },
    aufgabeFristZurueck: async ({ id, bis, vorher, profil } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); const t = s.leseFehler ? null : s.todos.find((x) => x.id === id);
      if (!t || t.deadline !== bis) return nein("geaendert", "Die Frist wurde inzwischen geändert. Es wird nichts überschrieben.");
      await repo.todoSpeichern({ id, deadline: vorher }); return { ok: true };
    },
    [BUERO_TUER.FRAGEN]: async ({ an, frage, profil, von: wer } = {}) => {
      const [{ josanRelaisStellen }, { relaisId }] = await Promise.all([import("../smart/relaisRepository.js"), import("../../lib/assistent/staffelstab.js")]); const id = relaisId(profil, an, frage);
      await josanRelaisStellen({ id, an: `dispo:${an}`, text: frage, vonLabel: wer }); return { ok: true, id };
    },
    abteilungFragenZurueck: async ({ ergebnis } = {}) => {
      const { josanRelaisZurueckziehen } = await import("../smart/relaisRepository.js");
      return (await josanRelaisZurueckziehen(ergebnis && ergebnis.id)) ? { ok: true } : nein("beantwortet", "Diese Frage ist schon beantwortet oder zurückgenommen.");
    },
    [BUERO_TUER.FAHRZEUG]: async ({ fahrzeugId, mitarbeiterId, mitarbeiterName, zeitVon, bis, grund, profil, schreibRechte, ruf } = {}) => {
      const repo = await fuhr(), liste = async () => ((await repo.uebersicht()) || {}).zuordnungen || [], vor = new Map((await liste()).filter((z) => z && z.fahrzeugId === fahrzeugId).map((z) => [z.id, z]));
      await repo.zuordnungPeriodeSpeichern({ fahrzeugId, mitarbeiterId, mitarbeiterName, von: zeitVon, bis, ...(grund ? { grund } : {}), akteur: profil, rolle: profil, schreibRechte, clientRequestId: ruf });
      const beendet = (await liste()).filter((z) => z && vor.has(z.id) && (vor.get(z.id).bis || null) !== (z.bis || null)).map((z) => ({ id: z.id, bis: vor.get(z.id).bis || "", jetzt: z.bis || "" }));   // wessen Zeitraum dafür endete : « Rückgängig » gibt ihn zurück
      return { ok: true, ruf, beendet };
    },
    fahrzeugPeriodeWeg: async ({ profil, schreibRechte, ergebnis } = {}) => {
      const repo = await fuhr(); const d = await repo.uebersicht(); const z = ((d && d.zuordnungen) || []).find((x) => x && x.clientRequestId && x.clientRequestId === (ergebnis && ergebnis.ruf));
      if (!z) return nein("weg", "Dieser Eintrag ist nicht mehr da."); await repo.zuordnungPeriodeLoeschen({ id: z.id, rolle: profil, schreibRechte, grund: RUECKNAHME }); for (const b of (ergebnis && ergebnis.beendet) || []) await repo.zuordnungPeriodeBearbeiten({ id: b.id, bis: b.bis, rolle: profil, schreibRechte }); return { ok: true };
    },
    // 24.12 (ordre du Chef : « un seul Ja suffit dans Josan ») : `ja` → la phrase part avec le Ja déjà donné ; le Planungsassistent lance le geste par les portes
    // de l'écran (dupAusfuehren, copyWeek, setP, kastenAngelegt) et rend ce qu'il est devenu. Sans retour (panneau fermé, clé éteinte) : le plan est ouvert, comme hier.
    [BUERO_TUER.PLAN]: async ({ satz, weekTag, ja = false } = {}) => {
      const { satzAblegen, planErgebnisAbwarten } = await import("../../lib/planung/satzPost.js");
      const warten = ja ? planErgebnisAbwarten(tueren.planWarten || 15000) : null;
      if (typeof tueren.gehZu !== "function" || !satzAblegen(satz, { ja })) return nein("ohne_tuer", "Der Plan lässt sich von hier nicht öffnen.");
      if (tueren.gehZu({ view: "plan", ...(weekTag ? { weekTag } : {}) }) === false) return nein("ohne_tuer", "Der Plan lässt sich von hier nicht öffnen.");
      const e = warten ? await warten : null; if (!e) return { ok: true };
      return e.getan ? { ok: true, dort: true, hinweis: e.text } : nein("plan_offen", e.text || "Der Plan braucht dort noch eine Angabe.");
    },
  };
}
anlauf([GESTEN]);   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
