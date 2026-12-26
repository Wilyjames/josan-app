// ============================================================
//  PLANSPIEL 1222 · K1 (compte 4) — ce que le Zwilling fait dans chaque module, Planung et Terrain (V1 ch. 6, recette 9.1).
//  Un module = { id, bereich, name, ordner[], haus, orte[], ansicht, ansichten[], tut, wege[], lesen(k), befund(daten) } ; k = { basis, rechte, profil, heute }.
//  `ordner` : les dossiers src/modules/ du jour qu'il couvre (un banc rougit si un dossier neuf de ces deux domaines n'est à personne).
//  `ansichten` : le profil doit avoir AU MOINS un de ces écrans dans son menu, sinon rien n'est lu (droits existants, aucun neuf).
//  `wege` : ce que le chapitre 6 promet et que le Zwilling fait au moment d'un geste, dans l'écran (rien à compter ici) : dit avec son lieu.
//  Les règles : zwillingRegler/verhalten, appelées telles quelles. Rien n'écrit.
// ============================================================
import { ansichtenVon, themenVon, ROLE_TOPICS, TOPICS, msgTopic } from "../../../../../lib/roles.js";
import { berlinTag, dayDate, isoDay, revDate } from "../../../../../lib/dates.js";
import { weekEinsaetze } from "../../../../../lib/woche.js";
import { porten as standardPorten, NichtGelesen } from "./quellen.js";
import { planFlach, vereinen, abwesenheitVorschau, zeitMeldungBefund, einreichungenBefund, heuteBefund, behinderungBefund, anforderungenBefund, neueBaustelleBefund, n1 } from "./befunde.js";

const f = Object.freeze;
const arr = (v) => (Array.isArray(v) ? v : []);
const ma = (sd) => arr(sd && sd.mitarbeiter).filter((m) => m && !m.deletedAt);
const montagIso = (w) => { const d = revDate(w && w.monday); return d ? isoDay(d) : ""; };
export const wocheAb = (weeks) => arr(weeks).map((w) => ({ w, mo: montagIso(w) })).filter((x) => x.mo).sort((a, b) => (a.mo < b.mo ? -1 : 1));
/** La semaine jugée pour les confirmations : la prochaine du plan, sinon celle d'aujourd'hui (règle de PersonalZwilling). */
export function naechsteWoche(weeks, heute) { const l = wocheAb(weeks); return (l.find((x) => x.mo > heute) || [...l].reverse().find((x) => x.mo <= heute) || { w: null }).w; }
/** Les semaines commencées, la plus récente d'abord. */
export const laufende = (weeks, heute, n = 2) => [...wocheAb(weeks)].reverse().filter((x) => x.mo <= heute).slice(0, n).map((x) => x.w);

/** Une partie d'un module : son Befund, ou « nicht gelesen » avec la source. Une partie tombée ne fait jamais tomber les autres. */
async function teil(name, rechnen) {
  try { const befund = await rechnen(); return befund ? { name, befund } : { name, nichtGelesen: "nicht gelesen" }; }
  catch (e) { return { name, nichtGelesen: e instanceof NichtGelesen ? e.message : "nicht berechnet" }; }
}
/** Toutes tombées : le module lève (l'affichage dit « nicht gelesen »). */
const alle = async (...teile) => {
  const l = (await Promise.all(teile)).filter(Boolean);
  if (l.length && l.every((t) => !t.befund)) throw new NichtGelesen(l.map((t) => t.name).join(", "));
  return { teile: l };
};
const vonTeilen = (d) => (d.teile.length === 1 && d.teile[0].befund ? d.teile[0].befund : vereinen(d.teile));

const jetztVon = (k) => (k.basis && k.basis.jetzt ? new Date(k.basis.jetzt) : new Date());
const P = (k) => (k.basis && k.basis.porten) || standardPorten();

// ---------------------------------------------------------------- les lectures partagées par plusieurs modules
async function nachweisQuellen(p) {
  const v = await p.verwaltung();
  return { maDokumente: arr(v.maDokumente), dokumentTypen: arr(v.dokumentTypen), schulungen: arr(v.schulungen), maFunktionen: v.maFunktionen && typeof v.maFunktionen === "object" ? v.maFunktionen : {} };
}
async function bestaetigung(p, heute) {
  const [weeks, conf, conf2, wa, erinner] = await Promise.all([p.wochen(heute), p.conf(), p.conf2(), p.wa(), p.erinner()]);
  const week = naechsteWoche(weeks, heute);
  const L = await import("../../../../bestaetigung/logic.js");
  const status = week ? L.wochenStatus(week, conf, conf2) : new Map();
  return { weeks, week, conf, conf2, wa, erinner, status };
}
async function abwesendPruefer(p) {
  const [antraege, freigaben] = await Promise.all([p.antraege(), p.freigaben().catch(() => null)]);
  const { abwesenheitsPruefer } = await import("../../../../abwesenheit/deckung.js");
  return abwesenheitsPruefer({ antraege, freigaben: Array.isArray(freigaben) ? Object.fromEntries(freigaben.filter((x) => x && x.antragId).map((x) => [x.antragId, x])) : null, monday: null });
}
async function ersatz(p, heute) {
  const [weeks, sd, n, abwesend, lnState, fg, uk] = await Promise.all([p.wochen(heute), p.stammdaten(), nachweisQuellen(p), abwesendPruefer(p), p.ln().catch(() => null), p.fahrgemeinschaften().catch(() => null), p.unterkuenfte().catch(() => null)]);
  const { ersatzBefund } = await import("../../../../zwillingRegler/verhalten/alarmZwilling.js");
  return ersatzBefund({ schichten: planFlach(weeks).filter((s) => s.geplant), abwesend, mitarbeiter: ma(sd), ...n, einstellungen: sd, heute, lnState, fahrgemeinschaften: fg, unterkuenfte: uk });
}
const aushang = async (p, heute, jetzt) => {
  const [anschlaege, lesungen, sd, weeks, uw] = await Promise.all([p.anschlaege(), p.lesungen(), p.stammdaten(), p.wochen(heute), p.unterweisungenOffen().catch(() => null)]);
  const [{ aushangVorSchicht }, { isSakraFn }] = await Promise.all([import("../../../../zwillingRegler/verhalten/aushangVorSchicht.js"), import("../../../../../lib/lohn.js")]);
  return { liste: aushangVorSchicht({ anschlaege, lesungen, mitarbeiter: ma(sd), data: { weeks, stammdaten: sd }, istSakra: (m) => isSakraFn(m && m.funktion), unterweisungen: uw, jetzt }), uwGelesen: Array.isArray(uw), mitarbeiter: ma(sd) };
};
const checklisten = async (p, heute, jetzt) => {
  const [lesung, weeks] = await Promise.all([p.anforderungen(), p.wochen(heute)]);
  const { checklisteVorSchicht } = await import("../../../../anforderungen/checklisteVorSchicht.js");
  return arr(lesung && lesung.anforderungen).flatMap((a) => arr(checklisteVorSchicht(a, { weeks }, jetzt)));
};
const listeBefund = (liste, { eins, viele, ruhig, art, sub }) => ({
  titel: liste.length ? n1(liste.length, eins, viele) : ruhig, ruhig: !liste.length, ruhigText: ruhig, sub,
  zahlen: [{ n: liste.length, text: "vor der Schicht offen", ton: liste.some((x) => x.rot) ? "rot" : liste.length ? "orange" : "ok" }],
  zeilen: liste.map((x, i) => ({ key: `${x.name}|${x.tag}|${i}`, tag: x.tag, klein: x.rot ? "unter 24 Std." : "", wer: x.name, was: x.baustelle, grund: `${x.art || art} noch offen`, warum: [x.rot ? "Die Schicht beginnt in weniger als 24 Stunden, oder die Frist ist vorbei." : "Vor der Schicht erledigen lassen."], ton: x.rot ? "rot" : "orange" })),
});
async function widersprueche(p, heute, jetzt) {
  const [weeks, durch, ist, anwesen] = await Promise.all([p.wochen(heute), p.durchfuehrung(), p.ist(), p.anwesen()]);
  const [D, A] = await Promise.all([import("../../../../durchfuehrung/logic.js"), import("../../../../zwillingRegler/verhalten/planIstAbgleich.js")]);
  const zeilen = laufende(weeks, heute).flatMap((w) => D.arbeitsliste(w, durch, jetzt, weekEinsaetze(w)).map((z) => ({ ...z, weekTag: z.weekTag || w.tag })));
  return A.durchfuehrungAbgleich({ zeilen, ist, anwesen });
}
/** Les demandes que CE profil voit dans la liste de l'écran Anträge (App.jsx seesAntrag : la même règle). */
async function sichtbareAntraege(p, profil) {
  const [l, A, Zm] = await Promise.all([p.antraege(), import("../../../../antraege/logic.js"), import("../../../../zeitMeldung/logic.js")]);
  return l.filter((a) => a && (Zm.istZeitMeldung(a.typ) ? Zm.darfZeitMeldungEntscheiden(profil, a.typ) : A.siehtAltAntrag(profil, a.typ)));
}
const datumKurz = (t) => { const d = t instanceof Date ? isoDay(t) : String(t || ""); return /^\d{4}-\d{2}-\d{2}/.test(d) ? `${d.slice(8, 10)}.${d.slice(5, 7)}.` : ""; };

// ---------------------------------------------------------------- les modules
const PLANUNG = [
  { id: "einsatzsteuerung", name: "Einsatzsteuerung und Wochenplan", ordner: ["einsatzsteuerung", "wochenplan", "autopilotPlanung"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "g2"], ansicht: "plan", ansichten: ["plan"],
    tut: "Rechnet die Abdeckung der nächsten Wochen, sucht Ersatz für jeden Ausfall, prüft, ob die nächste Woche rechtzeitig fertig wird, und nennt freie Personen für eine neue Baustelle.",
    wege: [{ was: "Zeigt die Wirkung einer Änderung, bevor du sie speicherst", ansicht: "plan" }],
    lesen: (k) => { const p = P(k), heute = k.heute, jetzt = jetztVon(k); return alle(
      teil("Ersatz", () => ersatz(p, heute)),
      teil("Abdeckung", async () => {
        const [weeks, sd, verf, antraege, qualis, n] = await Promise.all([p.wochen(heute), p.stammdaten(), p.verf(), p.antraege(), p.qualis(), nachweisQuellen(p)]);
        const [{ bedarfsprognose }, { abdeckung4Wochen }, { abdeckungBefund }, { mitMangel }] = await Promise.all([import("../../../../../lib/bedarfsprognose.js"), import("../../../../zwillingRegler/etape6/vorausblick.js"), import("../../../../zwillingRegler/verhalten/appZwilling.js"), import("../../../../zwillingRegler/verhalten/mangelSicht1226.js")]);
        const daten = { abdeckung: abdeckung4Wochen(bedarfsprognose({ weeks, sd, verf, antraege, qualis, schulungen: n.schulungen, maDokumente: n.maDokumente, dokumentTypen: n.dokumentTypen, maFunktionen: n.maFunktionen, projekte: null, jetzt })) }; return mitMangel(abdeckungBefund(daten), daten);
      }),
      teil("Nächste Woche", async () => {
        const b = await bestaetigung(p, heute);
        const [{ planAblaufBefund }, { fristenStand }] = await Promise.all([import("../../../../zwillingRegler/verhalten/planZwilling.js"), import("../../../../zwillingRegler/leitstand/fristenWirken.js")]);
        return planAblaufBefund({ weeks: b.weeks, heute, jetzt: jetzt.getTime(), statusMap: b.status, waState: b.wa, fristen: fristenStand() });
      }),
      teil("Gewohnheit", async () => { const weeks = await p.wochen(heute); const { planAuffaelligBefund } = await import("../../../../zwillingRegler/verhalten/planZwilling.js"); return planAuffaelligBefund({ weeks, week: naechsteWoche(weeks, heute) }); }),
      teil("Neue Baustelle", async () => { const weeks = await p.wochen(heute); const w = naechsteWoche(weeks, heute); const { vorplanNeueBaustelle } = await import("../../../../zwillingRegler/conceptReste/vorplan.js"); return neueBaustelleBefund({ vorplan: w ? vorplanNeueBaustelle(weeks, { ab: montagIso(w) }) : null }); }),
    ); } },
  { id: "bestaetigung", name: "Bestätigung", ordner: ["bestaetigung"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "g3"], ansicht: "unbest", ansichten: ["unbest", "bestaetigungen", "wa"],
    tut: "Stellt Bestätigungen mit Risiko nach vorn, nennt die Schichten, die bis Montag nicht halten, und den richtigen Zeitpunkt für die Erinnerung.",
    lesen: (k) => { const p = P(k), heute = k.heute, jetzt = jetztVon(k); return alle(
      teil("Risiko", async () => {
        const b = await bestaetigung(p, heute);
        const [{ unbestaetigteZeilen }, { risikoBild }, { bestaetigungBefund }] = await Promise.all([import("../../../../bestaetigung/rueck.js"), import("../../../../zwillingRegler/verhalten/bestaetigungRisiko.js"), import("../../../../zwillingRegler/verhalten/personalZwilling.js")]);
        const zeilen = b.week ? unbestaetigteZeilen(b.week, b.status, { waState: b.wa, erinnerungen: b.erinner, jetzt }) : [];
        return bestaetigungBefund({ bild: risikoBild({ zeilen, conf2: b.conf2, waState: b.wa, monday: b.week && b.week.monday, jetzt }), monday: b.week ? montagIso(b.week) : "" });
      }),
      teil("Erinnerung", async () => {
        const b = await bestaetigung(p, heute);
        const { erinnerungsPlan, ohnePlan } = await import("../../../../zwillingRegler/verhalten/erinnerungZeitpunkt.js");
        const frage = b.week && { eins: weekEinsaetze(b.week), statusVon: (e) => b.status.get(e.id), conf2: b.conf2, waState: b.wa, monday: b.week.monday, jetzt }, l = frage ? erinnerungsPlan(frage) : [], ohne = frage ? ohnePlan(frage) : [];
        const erstSenden = ohne.length ? `${n1(ohne.length, "Person hat", "Personen haben")} den Plan noch nicht bekommen: erst senden, dann erinnern.` : "";
        const nun = l.filter((x) => x.jetzt).length;
        const wann = (ms) => new Date(ms).toLocaleString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
        return { titel: nun ? `${n1(nun, "Person", "Personen")} jetzt erinnern` : l.length ? `${n1(l.length, "Erinnerung", "Erinnerungen")} geplant, keine jetzt fällig` : "Keine Erinnerung nötig", ruhig: !l.length, ruhigText: erstSenden || "Keine Erinnerung nötig",
          sub: ["Der Zeitpunkt folgt der Antwortgewohnheit jeder Person.", erstSenden].filter(Boolean).join(" "), zahlen: [{ n: nun, text: "jetzt erinnern", ton: nun ? "orange" : "ok" }],
          zeilen: l.map((x) => ({ key: x.maId || x.name, tag: x.jetzt ? "jetzt" : wann(x.zeitpunktMs), klein: n1(x.offen, "Schicht offen", "Schichten offen"), wer: x.name, was: `erste Schicht ${wann(x.ersteMs)}`,
            grund: x.jetzt ? "Jetzt erinnern" : `Erinnern am ${wann(x.zeitpunktMs)}`, warum: [x.art === "langsam" ? "Antwortet meist spät: früher erinnern." : x.art === "vorlauf" ? "Antwortet meist rechtzeitig: 48 Stunden vor der Schicht reicht." : "Keine früheren Antworten bekannt: 48 Stunden vor der Schicht."], ton: x.jetzt ? "orange" : "info" })) };
      }),
    ); } },
  { id: "durchfuehrung", name: "Durchführung", ordner: ["durchfuehrung"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "g4"], ansicht: "durchfuehrung", ansichten: ["durchfuehrung"],
    tut: "Vergleicht Plan und Ist, zeigt nur die Widersprüche und bereitet den Rest zur gemeinsamen Feststellung vor.",
    lesen: async (k) => ({ a: await widersprueche(P(k), k.heute, jetztVon(k)) }),
    befund: ({ a }) => { const w = a.widerspruch.length, s = a.stimmt.length, o = a.ohneBeleg.length; return {
      titel: w ? n1(w, "Widerspruch zwischen Plan und Ist", "Widersprüche zwischen Plan und Ist") : s ? `${n1(s, "Schicht stimmt", "Schichten stimmen")} überein und ${s === 1 ? "kann" : "können"} festgestellt werden` : o ? `${n1(o, "Schicht", "Schichten")} ohne Präsenz oder Ist-Zeit` : "Alle beendeten Schichten sind festgestellt",
      ruhig: !w && !s && !o, ruhigText: "Alle beendeten Schichten sind festgestellt", sub: "Beendete Schichten dieser und der letzten Woche: Präsenz, Ist-Zeit, Bestätigung und Abwesenheit verglichen.",
      zahlen: [{ n: w, text: "Widersprüche", ton: w ? "orange" : "ok" }, { n: s, text: "bereit zur Feststellung", ton: s ? "info" : "ok" }, { n: o, text: "ohne Beleg", ton: o ? "info" : "ok" }],
      zeilen: a.widerspruch.map(({ z, gruende }, i) => ({ key: `w|${z.id || i}`, tag: datumKurz(z.datum), klein: z.uhrzeit || "", wer: z.name, was: z.baustelle || "", grund: gruende[0] || "Widerspruch", warum: gruende.slice(1), ton: "orange" })) }; } },
  { id: "zeitbefund", name: "Zeitbefund", ordner: ["zeitbefund"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "g6"], ansicht: "durchfuehrung", ansichten: ["durchfuehrung"],
    tut: "Gleicht Plan, Präsenz, Check-in, Leistungsnachweis und gemeldete Stunden ab und schlägt die Freigabe vor, wenn alles übereinstimmt.",
    lesen: async (k) => {
      const p = P(k), heute = k.heute;
      const [weeks, durchfuehrung, ist, anwesen, antraege, conf2] = await Promise.all([p.wochen(heute), p.durchfuehrung(), p.ist(), p.anwesen(), p.antraege(), p.conf2()]);
      const [so, ln] = await Promise.all([p.sonstige().catch(() => null), p.ln().catch(() => null)]);
      const [{ zeitbefundAus }, { zeilenAus }, { zeitbefundAbgleich }] = await Promise.all([import("../../../../zeitbefund/adapter.js"), import("../../../../zeitbefund/zeiterfassung.js"), import("../../../../zwillingRegler/verhalten/planIstAbgleich.js")]);
      const zb = laufende(weeks, heute).flatMap((week) => zeitbefundAus({ anwesen, ist, durchfuehrung, antraege, conf: conf2, week }));
      const zeilen = arr(zeilenAus({ zeitbefunde: zb, sicht: "durchfuehrung", heute })).filter((z) => z.tag && z.tag <= heute);
      return { a: zeitbefundAbgleich({ zeilen, checkins: so && so.checkins, ln }), fehlt: [!so && "Check-in", !ln && "Leistungsnachweise"].filter(Boolean) };
    },
    befund: ({ a, fehlt }) => { const w = a.abweichungen.length, fr = a.freigeben.length; return {
      titel: w ? n1(w, "Abweichung zu klären", "Abweichungen zu klären") : fehlt.length ? `Freigabe wartet: ${fehlt.join(" und ")} nicht gelesen` : fr ? `${n1(fr, "Ist-Zeit stimmt", "Ist-Zeiten stimmen")} überein und ${fr === 1 ? "kann" : "können"} freigegeben werden` : "Keine Abweichung und nichts freizugeben",
      ruhig: !w && !fr && !fehlt.length, ruhigText: "Keine Abweichung und nichts freizugeben", sub: "Tage bis heute aus dieser und der letzten Woche.",
      zahlen: [{ n: w, text: "Abweichungen", ton: w ? "orange" : "ok" }, { n: fr, text: "bereit zur Freigabe", ton: fr ? "info" : "ok" }, { n: a.ohneBeleg.length, text: "ohne Ist-Zeit", ton: a.ohneBeleg.length ? "info" : "ok" }],
      zeilen: a.abweichungen.map(({ z, gruende }, i) => ({ key: `z|${z.id || i}`, tag: datumKurz(z.tag), klein: z.plan && z.plan.von ? `${z.plan.von}–${z.plan.bis}` : "", wer: (z.person && z.person.name) || "Person", was: z.baustelle || "", grund: gruende[0] || "Abweichung", warum: gruende.slice(1), ton: "orange" })) }; } },
  { id: "zeitMeldung", name: "Zeitmeldung", ordner: ["zeitMeldung"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "g6"], ansicht: "antr", ansichten: ["antr"],
    tut: "Vergleicht jede gemeldete Zeit mit dem Plan des Tages und verfolgt sie, bis sie eingetragen ist.",
    lesen: async (k) => { const p = P(k); const [antraege, weeks] = await Promise.all([sichtbareAntraege(p, k.profil), p.wochen(k.heute)]); return { antraege, schichten: planFlach(weeks), heute: k.heute }; }, befund: zeitMeldungBefund },
  { id: "abwesenheit", name: "Abwesenheit", ordner: ["abwesenheit"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "bed.person_regel"], ansicht: "abwesenheiten", ansichten: ["abwesenheiten", "urlaubverw"],
    tut: "Zeigt zu jedem Antrag die betroffenen Schichten, die Stunden und mögliche Vertretungen, sucht Ersatz nach einer Krankmeldung und blickt vier Wochen voraus.",
    lesen: (k) => { const p = P(k), heute = k.heute; return alle(
      teil("Offene Anträge", async () => { const [antraege, sd, n, weeks] = await Promise.all([sichtbareAntraege(p, k.profil), p.stammdaten(), nachweisQuellen(p), p.wochen(heute)]); const { urlaubBefund } = await import("../../../../zwillingRegler/verhalten/personalZwilling.js"); return urlaubBefund({ antraege, mitarbeiter: ma(sd), maFunktionen: n.maFunktionen, schichten: planFlach(weeks).filter((s) => s.geplant), heute }); }),
      teil("Ersatz", () => ersatz(p, heute)),
      teil("Vorschau", async () => { const [antraege, weeks] = await Promise.all([p.antraege(), p.wochen(heute)]); return abwesenheitVorschau({ antraege, schichten: planFlach(weeks), heute }); }),
    ); } },
  { id: "antraege", name: "Anträge: Tausch und Vorschuss", ordner: ["antraege"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter"], ansicht: "antr", ansichten: ["antr"],
    tut: "Prüft bei einem Tausch Qualifikation, Einweisung und Wirkung vor der Entscheidung. Ein Vorschuss geht zum richtigen Profil, ohne Betrag.",
    lesen: async (k) => {
      const p = P(k); const [so, weeks, sd, n] = await Promise.all([p.sonstige(), p.wochen(k.heute), p.stammdaten(), nachweisQuellen(p).catch(() => null)]);
      const [{ antraegeFuer }, V] = await Promise.all([import("../../../../antraege/logic.js"), import("../../../../verwaltung/logic.js")]);
      return { antraege: antraegeFuer(arr(so.antraege), k.profil), weeks, mitarbeiter: ma(sd), drole: k.profil, welt: null, funktionenVon: (m) => V.funktionenWirksam(m, n ? n.maFunktionen : null),
        pruefe: n ? (maId, fn, iso) => V.maPlanbar(n.maDokumente.filter((d) => d && !d.deletedAt && String(d.mitarbeiterId || "") === String(maId)), n.dokumentTypen, [fn], new Date(`${iso}T12:00:00`), sd, { maId }) : null, _b: (await import("../../../../zwillingRegler/verhalten/appZwilling.js")).antrBefund };
    }, // chaque ligne attend une décision humaine : un Tausch « geprüft » attend encore, il ne passe pas la barrière
    befund: ({ _b, ...d }) => { const b = _b(d); return { ...b, zeilen: arr(b.zeilen).map((z) => ({ ...z, ton: z.ton === "rot" ? "rot" : "orange" })) }; } },
  { id: "dispoteam", name: "Dispo-Team und Nachrichten", ordner: ["dispoteam"], haus: "prof.einsatzleiter", orte: ["prof.einsatzleiter", "ort.kanal"], ansicht: "msgs", ansichten: ["msgs"],
    tut: "Hängt jede offene Anfrage an ihre nächste Schicht und stellt die dringendste nach vorn.",
    wege: [{ was: "Macht aus einer Nachricht auf Klick eine Aufgabe", ansicht: "msgs" }],
    lesen: async (k) => {
      const p = P(k); const [msgs, sd, weeks] = await Promise.all([p.msgs(), p.stammdaten(), p.wochen(k.heute)]);
      const themen = ROLE_TOPICS[k.profil] ? themenVon(k.profil) : Object.keys(TOPICS);   // la règle de l'écran Mitteilungen (App.jsx)
      const jetzt = jetztVon(k).getTime();
      const [{ msgsBefund }, D] = await Promise.all([import("../../../../zwillingRegler/verhalten/msgsZwilling.js"), import("../../../../zwillingRegler/verhalten/dispoNachStunden.js")]);
      const b = msgsBefund({ msgs, mitarbeiter: ma(sd), weeks, sichtbar: (m) => themen.includes(msgTopic(m)), heute: k.heute, jetzt });
      const je = D.einsaetzeJePerson(weeks, k.heute);
      return { b: { ...b, zeilen: arr(b.zeilen).map((z) => { const h = D.anfrageStunden({ maId: z.maId, maName: z.wer }, je); return h == null ? z : { ...z, stunden: h, warum: [...arr(z.warum), `${String(Math.round(h * 10) / 10).replace(".", ",")} Std. dieser Person stehen in 14 Tagen im Plan.`] }; }) } };
    }, befund: ({ b }) => b },
];

const TERRAIN = [
  { id: "ma_heute", name: "Heute und Mein Zwilling", ordner: ["ma", "maHeute", "maDesign2", "zwillingMa", "ma-design", "maTabbar", "ma-suche"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter"], ansicht: "unbest", ansichten: ["unbest"],
    tut: "Geht für jede Person die Schritte vor der nächsten Schicht durch und nennt nur den einen nächsten.",
    lesen: async (k) => {
      const p = P(k), heute = k.heute, jetzt = jetztVon(k), ungelesen = [], punkte = [];
      const weeks = await p.wochen(heute);
      const hol = async (name, fn) => { try { await fn(); } catch { ungelesen.push(name); } };
      await hol("Bestätigungen", async () => {
        const [conf, conf2] = await Promise.all([p.conf(), p.conf2()]); const L = await import("../../../../bestaetigung/logic.js");
        for (const w of weeks) { const st = L.wochenStatus(w, conf, conf2); for (const e of weekEinsaetze(w)) { const d = dayDate(w.monday, e.tag), iso = d ? isoDay(d) : ""; const s = (st.get(e.id) || {}).st || "offen"; if (iso >= heute && s !== "bestaetigt") punkte.push({ maId: e.maId || "", name: e.name, datum: iso, art: "Schicht bestätigen", text: `Schicht am ${datumKurz(iso)} ohne Zusage` }); } }
      });
      await hol("Checklisten", async () => { for (const x of await checklisten(p, heute, jetzt)) punkte.push({ name: x.name, art: "Checkliste erledigen", text: `Checkliste vor ${x.tag}` }); });
      await hol("Aushänge", async () => { const a = await aushang(p, heute, jetzt); if (!a.liste) throw new NichtGelesen("Aushänge"); if (!a.uwGelesen) ungelesen.push("Unterweisungen im Team"); for (const x of a.liste) punkte.push({ name: x.name, art: "Unterweisung oder Aushang lesen", text: `${x.art} vor ${x.tag}` }); });
      const flach = planFlach(weeks);
      await hol("Nachweise", async () => { const [sd, n] = await Promise.all([p.stammdaten(), nachweisQuellen(p)]); const { nachweisZeilen } = await import("../../../../zwillingRegler/verhalten/personalZwilling.js"); for (const z of nachweisZeilen({ art: "dokumente", mitarbeiter: ma(sd), ...n, einstellungen: sd, schichten: flach.filter((s) => s.geplant), heute, horizont: 3 })) if (z.ton === "rot") punkte.push({ maId: z.maId || "", name: z.wer, art: "Nachweis erneuern", text: z.grund }); });
      await hol("Fahrgemeinschaften", async () => { for (const g of await p.fahrgemeinschaften()) if (g && g.datum >= heute && g.absagen) for (const [wer, a] of Object.entries(g.absagen)) punkte.push({ maId: wer, name: (a && a.name) || wer, art: "Fahrt klären", text: `kann am ${datumKurz(g.datum)} nicht mitfahren` }); });
      // une confirmation ne compte que pour les trois jours regardés
      const grenze = new Date(`${heute}T12:00:00Z`); grenze.setUTCDate(grenze.getUTCDate() + 2); const bis = grenze.toISOString().slice(0, 10);
      return { schichten: flach, punkte: punkte.filter((x) => !x.datum || x.datum <= bis), ungelesen, heute };
    }, befund: heuteBefund },
  { id: "ma_einreichen", name: "Einreichen: Abwesenheit, Urlaub, Zeit", ordner: ["ma-einreichen"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter"], ansicht: "antr", ansichten: ["antr"],
    tut: "Nennt zu jeder Einreichung, wer sie bearbeitet, seit wann sie wartet und welche Schichten sie berührt.",
    lesen: async (k) => { const p = P(k); const [antraege, so, weeks] = await Promise.all([sichtbareAntraege(p, k.profil), p.sonstige(), p.wochen(k.heute)]); const { antraegeFuer } = await import("../../../../antraege/logic.js"); return { antraege, sonstige: antraegeFuer(arr(so.antraege), k.profil), schichten: planFlach(weeks), heute: k.heute, jetzt: jetztVon(k).getTime() }; }, befund: einreichungenBefund },
  { id: "ma_profil", name: "Profil und Nachweise", ordner: ["ma-profil"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter", "bed.person_regel"], ansicht: "dokumente", ansichten: ["dokumente", "stamm"],
    tut: "Warnt, bevor ein Nachweis abläuft, und nennt die Schichten, die daran hängen.",
    lesen: async (k) => { const p = P(k); const [sd, n, weeks] = await Promise.all([p.stammdaten(), nachweisQuellen(p), p.wochen(k.heute)]); return { d: { art: "dokumente", mitarbeiter: ma(sd), ...n, einstellungen: sd, schichten: planFlach(weeks).filter((s) => s.geplant), heute: k.heute }, _b: (await import("../../../../zwillingRegler/verhalten/personalZwilling.js")).nachweisBefund }; }, befund: ({ d, _b }) => _b(d) },
  { id: "ma_kraftstoff", name: "Kraftstoff-Anfrage", ordner: ["maB3"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter", "bed.kraftstoff"], ansicht: "fuel", ansichten: ["fuel"],
    tut: "Rechnet den Betrag aus der geplanten Fahrt. Begründet werden muss nur eine Abweichung.",
    lesen: async (k) => {
      const p = P(k), heute = k.heute;
      const [weeks, sd, L, matrix, fahrzeuge, regeln, uk] = await Promise.all([p.wochen(heute), p.stammdaten(), p.kraftstoff(), p.distanzen(), p.fahrzeuge(), p.verbrauchRegeln(), p.unterkuenfte().catch(() => null)]);
      const [{ verbrauchsWochen }, { kraftstoffBefund, anfrageGegenPlan }] = await Promise.all([import("../../../../kraftstoff/schaetzLauf.js"), import("../../../../zwillingRegler/verhalten/kraftstoffZwilling.js")]);
      const wochen = verbrauchsWochen({ weeks: wocheAb(weeks).filter((x) => x.mo >= laufende(weeks, heute, 3).map(montagIso).sort()[0]).map((x) => x.w), mitarbeiter: ma(sd), preisEurL: +sd.preis || null, anfragen: L.anfragen, matrix, unterkuenfte: uk, fahrzeuge, regeln });
      return { d: { anfragen: L.anfragen, wochen, schwelleProzent: regeln.schwelleProzent }, _b: kraftstoffBefund, _g: anfrageGegenPlan };
    }, // la règle ne liste que les écarts ; une demande déposée attend pourtant toujours sa décision : elle s'arrête aussi devant la barrière
    befund: ({ d, _b, _g }) => {
      const b = _b(d), da = new Set(arr(b.zeilen).map((z) => z.key)), fahrten = arr(d.wochen).flatMap((w) => arr(w && w.zeilen).flatMap((z) => arr(z.fahrten)));
      const offen = arr(d.anfragen).filter((a) => a && !a.geloescht && a.status === "eingereicht" && !da.has(a.id)).map((a) => {
        const passt = _g(a, fahrten, +d.schwelleProzent > 0 ? +d.schwelleProzent : undefined).stand === "passt", s = a.schichtInfo || {};
        return { key: a.id, tag: datumKurz(s.datum), klein: "", wer: a.name || "Mitarbeiter", was: s.baustelle || "", grund: passt ? "Passt zum geplanten Weg, wartet nur auf die Entscheidung" : "Kein Betrag aus dem Plan: bitte von Hand prüfen", warum: [], ton: "orange" };
      });
      return offen.length ? { ...b, ruhig: false, titel: b.ruhig ? n1(offen.length, "Anfrage wartet auf die Entscheidung", "Anfragen warten auf die Entscheidung") : b.titel, zeilen: [...arr(b.zeilen), ...offen] } : b;
    } },
  { id: "ma_fahrgemeinschaft", name: "Fahrgemeinschaft aus Sicht der Mitfahrer", ordner: [], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter", "bed.fahrt"], ansicht: "fahrgemeinschaft", ansichten: ["fahrgemeinschaft"],
    tut: "Setzt die Gruppe neu zusammen, wenn jemand nicht mitfahren kann, und nennt, wer Bescheid wissen muss.",
    lesen: async (k) => { const p = P(k); const [weeks, fahrgemeinschaften, vorschlaege] = await Promise.all([p.wochen(k.heute), p.fahrgemeinschaften(), p.fgVorschlaege().catch(() => [])]); return { d: { weeks, fahrgemeinschaften, vorschlaege, heute: k.heute }, _b: (await import("../../../../zwillingRegler/verhalten/fahrgemeinschaftZwilling.js")).fahrgemeinschaftBefund }; }, befund: ({ d, _b }) => _b(d) },
  { id: "ma_lesen", name: "Checkliste, Unterweisung, Aushang", ordner: ["maTeamB1", "maTeamB2", "mitteilungen"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter", "bed.einweisung"], ansicht: "unbest", ansichten: ["unbest", "schulungen"],
    tut: "Macht aus jedem ungelesenen Aushang, jeder offenen Checkliste und jeder abgelaufenen Unterweisung eine rote Bedingung vor der Schicht.",
    lesen: (k) => { const p = P(k), heute = k.heute, jetzt = jetztVon(k); return alle(
      teil("Checklisten", async () => listeBefund(await checklisten(p, heute, jetzt), { eins: "Checkliste vor einer Schicht offen", viele: "Checklisten vor einer Schicht offen", ruhig: "Keine Checkliste vor einer Schicht offen", art: "Checkliste", sub: "Offene Checklisten gegen die Schichten der nächsten 14 Tage." })),
      teil("Aushang und Team", async () => { const a = await aushang(p, heute, jetzt); if (!a.liste) return null; const b = listeBefund(a.liste, { eins: "Person hat vor der Schicht nicht alles gelesen", viele: "Personen haben vor der Schicht nicht alles gelesen", ruhig: "Jeder Aushang ist vor der Schicht gelesen", art: "Aushang", sub: "Aushang und Unterweisung gegen die nächste Schicht." }); return a.uwGelesen ? b : { ...b, sub: `${b.sub} Unterweisungen im Team-Chat: nicht gelesen.`, ruhigText: `${b.ruhigText}; Unterweisungen im Team-Chat nicht gelesen` }; }),
      teil("Unterweisung", async () => { const [sd, n, weeks] = await Promise.all([p.stammdaten(), nachweisQuellen(p), p.wochen(heute)]); const { unterweisungBefund } = await import("../../../../zwillingRegler/verhalten/personalZwilling.js"); return unterweisungBefund({ mitarbeiter: ma(sd), schulungen: n.schulungen, schichten: planFlach(weeks).filter((s) => s.geplant), heute }); }),
    ); } },
  { id: "anforderungen", name: "Anforderungen", ordner: ["anforderungen"], haus: "prof.mitarbeiter", orte: ["prof.mitarbeiter"], ansicht: "msgs", ansichten: ["msgs"],
    tut: "Verfolgt jede Anforderung an Mitarbeiter, bis alle geantwortet haben.", lesen: async (k) => ({ lesung: (await P(k).anforderungen()).anforderungen }), befund: anforderungenBefund },
  { id: "arbeitsunfall", name: "Arbeitsunfall", ordner: ["arbeitsunfall"], haus: "prof.chefin", orte: ["prof.chefin"], ansicht: "gfcockpit", ansichten: ["gfcockpit"], nurProfile: ["chefin", "master"],
    tut: "Meldet einen Arbeitsunfall direkt an die Geschäftsführung: nur Tag und Baustelle, nie die Verletzung.",
    lesen: async (k) => ({ d: { eintraege: await P(k).unfaelle(), heute: k.heute }, _b: (await import("../../../../zwillingRegler/verhalten/alarmZwilling.js")).unfallBefund }), befund: ({ d, _b }) => _b(d) },
  { id: "bautagebuch", name: "Bautagebuch", ordner: ["bautagebuch"], haus: "prof.projektmanager", orte: ["prof.projektmanager", "g4"], ansicht: "dokumentation", ansichten: ["dokumentation", "projekte"],
    tut: "Bringt jede gemeldete Behinderung zum Projekt, damit Mehrleistung oder Nachtrag rechtzeitig geprüft wird.",
    lesen: async (k) => ({ eintraege: await P(k).bautagebuch(k.heute) }), befund: behinderungBefund },
];

/** Les dossiers techniques de ces deux domaines : aucune décision métier, dits et non cachés. */
export const TECHNISCH = f({ geraet: "Fragt Standort, Kamera und Mitteilungen des Geräts ab.", maTabbarB2: "Liefert nur Beispieldaten." });

/** Le droit : au moins un écran du module dans le menu du profil. */
export function darf(m, k = {}) {
  if (m.nurProfile && !m.nurProfile.includes(k.profil)) return false;
  let s = null; try { s = k.ansichten || ansichtenVon(k.profil) || []; } catch { s = []; }
  return m.ansichten.some((v) => s.includes(v));
}

function fertig(m, bereich) {
  return f({ bereich, wege: f([]), befund: vonTeilen, ...m, orte: f([...m.orte, ...m.ansichten.map((v) => `mod.${v}`)]), // la rue est aussi dans le bâtiment de son propre écran (comme K2)
    lesen: async (k = {}) => { const kk = { ...k, heute: k.heute || berlinTag(new Date()) }; if (!darf(m, kk)) throw new NichtGelesen(m.name, "recht"); return m.lesen(kk); } });
}
export const MODULE_PLANUNG = f(PLANUNG.map((m) => fertig(m, "Planung")));
export const MODULE_TERRAIN = f(TERRAIN.map((m) => fertig(m, "Terrain")));
export const MODULE = f([...MODULE_PLANUNG, ...MODULE_TERRAIN]);
