// JOSAN HANDELN 12 (24.12.2026) — Kraftstoff : « Ordne einen Beleg seiner Fahrt zu. » et « Schlag eine Einbehaltung vor. », par les portes du Leitstand.
import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js"; import { ausfall } from "./rsLesen.js"; import { txt, klein, nein, stand, darf, RUECKNAHME, orteImSatz } from "../handelnBueroHilfe.js";
import { eine, euro, betragIm, tagVoll, tagWort, kurz, wer } from "./geldHilfe.js"; import { tagVorbei } from "./rsKraftBelege.js";

export const KRAFT_TUER = Object.freeze({ BELEG: "tankbelegZuordnen", ABZUG: "einbehaltungVorschlagen" });
const FUEL = "state:fuelreq"; const ZUORDNUNG = "state:tankbelegzuordnung";
const NICHT = "Kraftstoff und Belege sind nicht gelesen. Es wird nichts geändert.";
const repo = async () => (await import("../../kraftstoff/repository.js")).kraftstoffRepository;

/** Le Leitstand, lu pour de vrai ; une lecture tombée rend `null`. */
async function leitstand() {
  const [roh, zuordnung] = await Promise.all([stand(FUEL, {}), stand(ZUORDNUNG, {})]); if (!roh || !zuordnung) return null;
  const l = await (await repo()).leitstand(); return l && Array.isArray(l.anfragen) ? { ...l, zuordnung } : null;
}
const lesenVon = async (o) => (await selbstLesen(() => (o.lesen.leitstand ? o.lesen.leitstand() : leitstand()), o.lesen.rsPause != null ? { pause: o.lesen.rsPause } : undefined)).wert;   // N3 : lu une seconde fois tout seul

// ---- 1. un Tankbeleg → le chantier de sa Fahrt ------------------------------------------
const BSP1 = "Zum Beispiel: Ordne den Beleg von Max Muster vom 12.12.2026 seiner Fahrt zu";
const tagDes = (b) => txt(b.datum).slice(0, 10);
const nenn = (b) => [b.maName, tagDes(b) ? tagWort(tagDes(b)) : "", euro(b.belegBetrag ?? b.betrag)].filter(Boolean).join(", ");
async function belegLesen(o) {
  if (!darf(["dateien"], o.kontext)) return { halt: "Das gehört nicht zu deinem Bereich." }; const l = await lesenVon(o); const weeks = ((o.welt && o.welt.data) || {}).weeks; if (!l) return ausfall("r_kraftstoff", o.satz); if (!Array.isArray(weeks)) return { halt: NICHT };
  const p = eine(o.satz.replace(/\bBeleg\p{L}*/gu, "beleg"), o); if (p.halt) return p; const { tankbelegeLeitstand, baustellenkaesten } = await import("../../kraftstoff/logic.js"); const kaesten = baustellenkaesten(weeks);
  const alle = tankbelegeLeitstand({ anfragen: l.anfragen, zuordnung: l.zuordnung, kaesten }).map((b) => ({ ...b, maId: txt((l.anfragen.find((a) => a.id === b.anfrageId) || {}).maId) })); const tag = tagVoll(o.satz) || tagVorbei(o.satz, o.jetzt); const betrag = betragIm(o.satz);
  const passt = (b) => (!p.person || (b.maId ? b.maId === p.person.maId : klein(b.maName) === klein(p.person.name))) && (!tag || tagDes(b) === tag) && (!betrag || Number(b.belegBetrag) === betrag || Number(b.betrag) === betrag);
  const treffer = alle.filter(passt); const offen = treffer.filter((b) => b.status !== "manuell"); const genau = !!(p.person || tag || betrag);
  if (!offen.length) return treffer.length === 1 && genau ? { halt: "Dieser Beleg ist schon zugeordnet. Ändern kannst du das beim Kraftstoff.", zeilen: [["Beleg", nenn(treffer[0])], ["Baustelle", treffer[0].baustelle]] } : { halt: genau ? "Dazu findet Wily keinen offenen Beleg." : "Es gibt keinen Beleg, der noch zugeordnet werden muss." };
  if (offen.length > 1) return { halt: `Welcher Beleg? Nenn bitte die Person und den Tag. ${BSP1}`, zeilen: [["Offene Belege", offen.slice(0, 8).map(nenn).join(" · ") + (offen.length > 8 ? ` · und ${offen.length - 8} weitere` : "")]] };
  const b = offen[0]; const zeilen = [["Beleg", nenn(b)], ["Fahrt", txt(b.fahrt) || "nicht genannt"]]; const ort = orteImSatz(o.satz, o.welt)[0] || null; let k = null;
  if (ort) {
    const l2 = kaesten.filter((x) => klein(x.title) === klein(ort)); const wo = (x) => weeks.find((w) => w && w.tag === x.weekTag); const { berlinTag, dayDate } = await import("../../../lib/dates.js");
    const inWoche = l2.filter((x) => { const w = wo(x); return w && tagDes(b) >= berlinTag(dayDate(w.monday, 0)) && tagDes(b) <= berlinTag(dayDate(w.monday, 6)); });
    if (inWoche.length !== 1) return { halt: `${inWoche.length ? "Diese Baustelle steht in der Woche des Belegs mehrfach im Plan." : "Diese Baustelle steht in der Woche des Belegs nicht im Plan."} Bitte beim Kraftstoff auswählen.`, zeilen };
    k = { key: inWoche[0].key, baustelle: inWoche[0].title };
  } else if (b.autoKey) k = { key: b.autoKey, baustelle: b.autoBaustelle };
  if (!k) return { halt: "Zu dieser Fahrt findet Wily keine Baustelle im Plan. Nenn sie bitte dazu. Zum Beispiel: Ordne den Beleg von Max Muster der Baustelle Hanau zu", zeilen };
  const alt = l.zuordnung[b.belegId] || null; const kw = weeks.find((w) => w && w.tag === k.key.slice(0, k.key.lastIndexOf("|")));
  return { zeilen: [...zeilen, ["Baustelle", k.baustelle], ...(kw ? [["Woche ab", tagWort(txt((await import("../../../lib/dates.js")).berlinTag((await import("../../../lib/dates.js")).dayDate(kw.monday, 0))))]] : [])], offen: ["Die Kosten zählen danach zu dieser Baustelle. Am Geld der Person ändert sich nichts.", ...(alt ? ["Der Vorschlag der App wird damit ersetzt."] : [])],
    schritt: { porte: KRAFT_TUER.BELEG, args: { belegId: b.belegId, baustelleKey: k.key, baustelle: k.baustelle, vorher: alt ? alt.ts || alt.baustelleKey || "da" : null, ...wer(o) }, text: `Den Beleg der Baustelle ${k.baustelle} zuordnen` } };
}

// ---- 2. une retenue proposée : toute la différence ouverte, la Lohnbuchhaltung décide -------------
const BSP2 = "Zum Beispiel: Schlag eine Einbehaltung für Max Muster vor";
const offenBei = (l, maId) => (l.lohnabzuege || []).find((x) => x && x.maId === maId && x.status === "vorgeschlagen") || null;
const schulden = async (l) => (await import("../../kraftstoff/logic.js")).saldenListe(l).filter((s) => s && s.saldo < 0).map((s) => ({ maId: txt(s.maId), name: txt(s.name) || txt(s.maId), betrag: Math.round(-s.saldo * 100) / 100 }));
async function abzugLesen(o) {
  const l = await lesenVon(o); if (!l) return ausfall("r_kraftstoff", o.satz); const p = eine(o.satz, o); if (p.halt) return p; const alle = await schulden(l); const frei = alle.filter((s) => !offenBei(l, s.maId));
  const s = p.person ? alle.find((x) => x.maId === p.person.maId) : null; const liste = [["Offene Beträge", frei.length ? kurz(frei.map((x) => `${x.name} ${euro(x.betrag)}`), 8) : "keine"]];
  const zu = (await import("../../kraftstoff/logic.js")).saldenListe(l).filter((x) => x && x.verborgen); if (p.person ? zu.some((x) => txt(x.maId) === p.person.maId) : zu.length && !frei.length) return { halt: "Die Beträge sind für dein Profil nicht sichtbar. Es wird nichts vorgeschlagen." };
  if (!p.person) return { halt: frei.length ? `Für wen? ${BSP2.replace("Max Muster", frei[0].name)}` : "Niemand hat beim Kraftstoff einen offenen Betrag. Es gibt nichts einzubehalten.", zeilen: liste };
  if (!s) return { halt: `${p.person.name} hat beim Kraftstoff keinen offenen Betrag. Es gibt nichts einzubehalten.` }; if (offenBei(l, s.maId)) return { halt: `Für ${p.person.name} ist schon eine Einbehaltung vorgeschlagen. Die Lohnbuchhaltung prüft sie.` };
  const grund = txt((/\b(?:wegen|grund:?)\s+(.+?)(?:\s+vor)?[.!]*$/iu.exec(o.satz) || [])[1]) || "Tankbeleg-Differenz"; const betrag = betragIm(o.satz); const zeilen = [["Person", p.person.name], ["Betrag", euro(s.betrag)], ["Grund", grund], ["Monat", "der erste Monat, der noch nicht abgeschlossen ist"]];
  if (betrag != null && betrag !== s.betrag) return { halt: `Vorgeschlagen wird immer der ganze offene Betrag: ${euro(s.betrag)}. Bitte ohne anderen Betrag sagen.`, zeilen };
  return { zeilen, offen: ["Das ist nur ein Vorschlag. Vom Lohn geht erst etwas ab, wenn die Lohnbuchhaltung zustimmt.", `${p.person.name} und die Lohnbuchhaltung bekommen eine Nachricht.`, ...(darf(["lohn_abzuege"], o.kontext) ? [] : ["Zurücknehmen kann das nur die Lohnbuchhaltung, nicht dein Profil."])],
    schritt: { porte: KRAFT_TUER.ABZUG, args: { maId: s.maId, name: p.person.name, betrag: s.betrag, grund, ...wer(o) }, text: `${euro(s.betrag)} für ${p.person.name} der Lohnbuchhaltung zur Einbehaltung vorschlagen` } };
}

/** « Setz den Beleg auf die Baustelle … » : avant les gestes du plan (handelnRessourcen.js), sinon « Setz Sverre auf … » le prendrait. */
export const BELEG_SETZEN = Object.freeze({ id: "tankbeleg-setzen", titel: "Tankbeleg zuordnen", auftrag: "aufgabe-zuweisen", ansichten: ["fuel"], recht: ["tankbeleg_zuordnung"], re: /(?:^|\s)(?:tank)?(?:beleg|bon|quittung)(?!\p{L}).*\s(?:auf|zu|zur|nach|für)\s/iu, passt: (s, welt) => !/\?\s*$/u.test(s) && /^(?:bitte\s+)?(?:setz|leg|buch|pack|häng|verschieb|änder|korrigier)\p{L}*(?!\p{L})|(?:setzen|buchen|zuordnen|verschieben|umhängen|umbuchen)[.!]*$|\sgehört\s/iu.test(s) && orteImSatz(s, welt).length === 1, lesen: belegLesen });
export const KRAFT_GESTEN = Object.freeze([
  { id: "tankbeleg-zuordnen", titel: "Tankbeleg zuordnen", auftrag: "aufgabe-zuweisen", ansichten: ["fuel"], recht: ["tankbeleg_zuordnung"], re: /^(?:bitte\s+)?(?:ordne?|weis|weise)\b.*\b(?:tank)?belege?\b.*\bzu\b/iu, lesen: belegLesen },
  { id: "einbehaltung", titel: "Einbehaltung vorschlagen", auftrag: "aufgabe-zuweisen", ansichten: ["fuel"], recht: ["kraftstoff"], re: /^(?:bitte\s+)?(?:schlag|schlage|bereite)\b.*(?:\beinbehalt|\blohnabzug|\babzug\b).*\bvor\b/iu, lesen: abzugLesen },
]);

const lnRepo = async () => (await import("../../ln/managementRepository.js")).lnManagementRepository;
export const kraftTueren = () => ({
  [KRAFT_TUER.BELEG]: async ({ belegId, baustelleKey, baustelle, vorher, von } = {}) => {
    const l = await leitstand(); if (!l) return nein("nicht_gelesen", NICHT); if (!l.anfragen.some((a) => a && a.beleg && a.beleg.id === belegId)) return nein("weg", "Diesen Beleg gibt es nicht mehr.");
    const da = l.zuordnung[belegId] || null; if (da && !da.automatisch && da.baustelleKey === baustelleKey && !Array.isArray(da.ziele)) return { ok: true, neu: false, hinweis: "Dieser Beleg ist schon so zugeordnet." };
    if ((da ? da.ts || da.baustelleKey || "da" : null) !== vorher) return nein("geaendert", "Der Beleg wurde inzwischen zugeordnet. Es wird nichts überschrieben.");
    const r = await (await lnRepo()).tankbelegZuordnen({ belegId, baustelleKey, baustelle, note: "", akteur: von }); return { ok: true, neu: true, ts: r.rec && r.rec.ts };
  },
  tankbelegZurueck: async ({ belegId, baustelle, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Beleg war schon zugeordnet."); const z = await stand(ZUORDNUNG, {}); if (!z) return nein("nicht_gelesen", NICHT);
    if (!z[belegId] || z[belegId].ts !== ergebnis.ts) return nein("geaendert", "Der Beleg wurde inzwischen anders zugeordnet. Es wird nichts überschrieben."); await (await lnRepo()).tankbelegAufheben({ belegId, baustelle, akteur: von, grund: RUECKNAHME }); return { ok: true };
  },
  [KRAFT_TUER.ABZUG]: async ({ maId, name, betrag, grund, profil, schreibRechte, von } = {}) => {
    const l = await leitstand(); if (!l) return nein("nicht_gelesen", NICHT); if (offenBei(l, maId)) return { ok: true, neu: false, hinweis: "Diese Einbehaltung ist schon vorgeschlagen." };
    const s = (await schulden(l)).find((x) => x.maId === maId); if (!s || s.betrag !== betrag) return nein("geaendert", "Der offene Betrag hat sich inzwischen geändert. Es wurde nichts vorgeschlagen.");
    const r = await (await repo()).lohnabzugVorschlagen({ maId, maName: name, bearbeiter: von, grund, rolle: profil, schreibRechte }); const { monatText } = await import("./geldHilfe.js"); return { ok: true, neu: true, id: r.id, hinweis: `Vorgeschlagen für ${monatText(r.monat)}: ${euro(r.betrag)}` };
  },
  einbehaltungZurueck: async ({ profil, schreibRechte, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Einbehaltung war schon vorgeschlagen."); if (!darf(["lohn_abzuege"], { drole: profil, schreibRechte })) return nein("recht", "Zurücknehmen kann das nur die Lohnbuchhaltung.");
    const l = await leitstand(); if (!l) return nein("nicht_gelesen", NICHT); const x = (l.lohnabzuege || []).find((y) => y && y.id === ergebnis.id); if (!x || x.status !== "vorgeschlagen") return nein("begonnen", "Die Lohnbuchhaltung hat schon entschieden. Es wird nichts geändert.");
    await (await repo()).lohnabzugAblehnen({ id: ergebnis.id, grund: RUECKNAHME, bearbeiter: von }); return { ok: true };
  },
});
