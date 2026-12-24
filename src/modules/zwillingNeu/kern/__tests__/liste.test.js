// La liste commune « Was jetzt bei dir liegt », sur un monde inventé.
import { punktVon } from "../info.js";
import { describe, it, expect } from "vitest";
import { wasLiegtBei, zielVon, zielAusGeste, VORN } from "../liste.js";
import { BEISPIEL_JETZT as jetzt, BEISPIEL_TEILE as teile } from "../beispiel.js";
import { WORTE } from "../worte.js";
import { berlinInstant, isoTag, wannText } from "../zeit.js";
import { zwillingNeuAn } from "../schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { aufschubNeu } from "../../../../lib/smart/aufschub.js";
import * as EN from "../../../../lib/entscheidungen.js";
import { ansichtenVon, DROLE_LABEL } from "../../../../lib/roles.js";
import { ruheNeu, ruhigeVorn } from "../ruhig.js";

const el = (t = teile) => wasLiegtBei({ profil: "einsatzleiter", teile: t, jetzt });
const FELDER = ["id", "art", "was", "wo", "wann", "warumDu", "folge", "bis", "dringend", "ziel", "quelle"];

describe("die Form", () => {
  it("vier Teile, und jeder Eintrag mit allen Feldern des Vertrags", () => {
    const r = el(); for (const k of ["eintraege", "gruppen", "danach", "nichtGelesen"]) expect(Array.isArray(r[k])).toBe(true);
    for (const e of [...r.eintraege, ...r.danach]) { for (const k of FELDER) expect(e).toHaveProperty(k); expect(e.id).toBeTruthy(); expect(e.was).toBeTruthy(); expect(e.ziel.pfad).toMatch(/^\/[a-z]/); expect(typeof e.dringend).toBe("boolean"); }
    for (const g of r.gruppen) expect(g).toMatchObject({ thema: expect.any(String), anzahl: expect.any(Number), geste: expect.any(String), ziel: expect.any(Object) });
  });
  it("jedes der 15 Profile bekommt eine Antwort, auch ganz ohne Lesung: dann null, nie 0", () => {
    const P = Object.keys(DROLE_LABEL); expect(P.length).toBe(15);
    for (const p of [...P, "mitarbeiter"]) { const r = wasLiegtBei({ profil: p, teile: {}, jetzt }); expect(r.eintraege).toEqual([]); expect(r.zahlen.offen).toBe(null); expect(r.nichtGelesen.length).toBeGreaterThan(0); }
  });
  it("nie ein Code und nie seine Nummer: « ein Helfer fällt aus », « ein Sicherungsposten fehlt »", () => {
    const x = (id, titel, mehr = {}) => ({ id, sorte: "Stelle unbesetzt", zustaendig: "einsatzleiter", zustand: "blockiert", baustelle: "Musterstadt", fristIso: "2030-01-10T06:00", titel, was: "Verlangt ist eine 100 SI, eingeteilt ist niemand.", ...mehr });
    const F = [x("a", "Musterstadt: eine 200 HELFER fällt aus"), x("b", "Musterstadt: eine 100 SI fehlt", { lage: { warum: "Es fehlt: 1 × 150 SA.", fehlt: [] } }), x("c", "Musterstadt: zwei 200 HELFER fallen aus"), x("d", "Musterstadt: eine 425 WS HFE fehlt")], T = (p, D) => wasLiegtBei({ profil: p, jetzt, teile: { FAELLE: { faelle: F, nichtGelesen: [] }, DRAN: D } });
    const r = T("einsatzleiter"), was = Object.fromEntries(r.eintraege.map((e) => [e.id, e.was]));
    expect(was).toEqual({ a: "Musterstadt: ein Helfer fällt aus", b: "Musterstadt: ein Sicherungsposten fehlt", c: "Musterstadt: zwei Helfer fallen aus", d: "Musterstadt: ein Weichenschließer / HFE fehlt" });
    expect(r.eintraege[0].warum).toBe("Verlangt ist eine Person als Sicherungsposten, eingeteilt ist niemand."); expect(r.eintraege.find((e) => e.id === "b").lage.warum).toBe("Es fehlt: 1 × Sakra."); expect(JSON.stringify([...r.eintraege, ...r.danach])).not.toMatch(/HELFER|100 SI|150 SA|WS HFE/);
  });
  it("auch der Ort nennt keinen Code", () => {
    const r = wasLiegtBei({ profil: "einsatzleiter", jetzt, teile: { FAELLE: { faelle: [{ id: "a", sorte: "Stelle unbesetzt", zustaendig: "einsatzleiter", zustand: "offen", baustelle: "Projekt Muster · Funktion 200 HELFER", titel: "x" }], nichtGelesen: [] } } });
    expect(r.eintraege[0].wo).toBe("Projekt Muster · Funktion Helfer");
  });
  it("ohne Uhrzeit wird nichts geraten", () => { expect(() => wasLiegtBei({ profil: "qm", teile })).toThrow(/jetzt/); });
});

describe("die Reihenfolge und die Fälle", () => {
  it("die Schicht von heute Abend steht vor allem, was schon vorbei ist", () => {
    const r = el(), i = (id) => r.eintraege.findIndex((e) => e.ids.includes(id)); expect(r.eintraege[0].id).toBe("niemand-musterstadt-nord");
    expect(r.eintraege[0]).toMatchObject({ wo: "Musterstadt Nord", wann: "Mi 09.01.2030, 21:00 Uhr", bis: "heute, 21:00 Uhr", folge: "Die Schicht findet so nicht statt.", geste: "Schicht besetzen", dringend: true });
    expect(r.eintraege[0].ziel.pfad).toBe("/plan/kw02-2030/kasten-3"); expect(i("einweisung_fehlt:p7")).toBeLessThan(i("aufgabe_ueberfaellig:t1"));
  });
  it("ein Fall des Planspiels nimmt den Platz seiner Meldungen, keine Sache steht zweimal da", () => {
    const r = el(), ids = [...r.eintraege, ...r.danach].flatMap((e) => e.ids); expect(new Set(ids).size).toBe(ids.length);
    const z = r.eintraege.find((e) => e.id === "zusage-fehlt"); expect(z.anzahl).toBe(3); expect(r.eintraege.filter((e) => e.regel === "schicht_unbestaetigt").length).toBe(1);
    expect(ids).not.toContain("k9");   // der Schritt steht schon als Meldung da
    const f = wasLiegtBei({ profil: "fuhrpark", teile, jetzt }); expect([...f.eintraege, ...f.danach].map((e) => e.id).sort()).toEqual(["fahrzeug_tuev_laeuft_ab:f2", "tuev-mu-st-1"]);
  });
  it("Später auf einen Fall nimmt ihn und seine Meldungen weg ; sind seine Meldungen schon weg, kommt er nicht allein zurück", () => {
    const z = el().eintraege.find((e) => e.id === "zusage-fehlt"), auf = z.spaeter.map((a) => aufschubNeu({ aufgabe: a, art: "vertagt", grund: "Später", bis: "2030-01-10T05:00:00Z", jetzt: "2030-01-09T08:00:00Z" })); expect(auf.length).toBe(4);
    for (const S of [auf, auf.slice(1)]) { const r = el({ ...teile, SPAETER: S }); expect([...r.eintraege, ...r.danach].some((e) => e.regel === "schicht_unbestaetigt")).toBe(false); expect(r.vertagt.length).toBeGreaterThan(0); expect(r.zahlen.offen).toBe(5); }
    const nur = el({ ...teile, SPAETER: auf.slice(0, 1) }); expect(nur.eintraege.filter((e) => e.regel === "schicht_unbestaetigt").length).toBe(3);
  });
  it("jeder Knopf hat sein Wort", () => { const r = el(); for (const e of [...r.eintraege, ...r.danach]) expect(e.ziel.text).toBe(e.geste); });
  it("vorn: höchstens fünf, höchstens zwei vom selben Thema", () => {
    const viele = { FILES: { einsatzleiter: { faelle: [...Array(9)].map((_, i) => ({ id: `tausch_offen:b${i}`, regel: "tausch_offen", schwere: "rot", text: "Tausch", tag: "2030-01-09" })).concat(teile.FILES.einsatzleiter.faelle) } } };
    const r = el(viele); expect(r.vorn.length).toBe(VORN); expect(r.vorn.filter((e) => e.regel === "tausch_offen").length).toBe(2);
    expect(el({ FILES: { einsatzleiter: { faelle: viele.FILES.einsatzleiter.faelle.slice(0, 9) } } }).vorn.length).toBe(5);
  });
  it("was weit weg ist, kommt danach und bleibt gezählt", () => { const r = el(); expect(r.danach.map((e) => e.id)).toEqual(["t5", "nachweis_laeuft_ab:p8"]); expect(r.danach[0].warumDu).toBe("Du vertrittst heute Projektmanager."); });
});

// C4-ABNAHME-3, 23.12. : un Schritt disait « Deine Aufgabe » à des profils qui ne le portent pas ; la même facture manquante prenait trois des cinq places.
describe("was man trägt und was man nur mitsieht", () => {
  const schritt = { id: "netz:funktion_folge:fahrzeug_schaden:bus_x#2", regel: "kette_schritt_wartet", schwere: "info", text: "Fahrzeugausfall in der Einsatzplanung berücksichtigen", ursache: "Panne mit einem Fahrzeug (Ergänzung zur Kette) · Schritt 2/7", frist: "2030-01-09" };
  const re = (i) => ({ id: `rechnung_fehlt:w|${i}`, regel: "rechnung_fehlt", schwere: "orange", text: "Rechnung fehlt", baustelle: `Musterort ${i}`, tag: "2030-01-09", frist: `2030-01-${11 + i}`, anzahl: 1 });
  const lauf = (profil, dran, faelle = [schritt], v = {}) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle } }, FAELLE: { faelle: [], nichtGelesen: [] }, DRAN: dran === null ? null : { vorgaenge: [{ id: "funktion_folge:fahrzeug_schaden:bus_x", art: "ablauf", rolle: dran, dran, fuer: null, ...v }], vertretung: {}, nichtGelesen: [] } } });
  it("ein Schritt ist nur bei dem „Deine Aufgabe“, der ihn trägt, wie auf dem Schirm Abläufe; der Ablauf wird genannt", () => {
    expect(lauf("einsatzleiter", "einsatzleiter").vorn[0]).toMatchObject({ warumDu: "Deine Aufgabe als Einsatzleitung.", folge: "Der Ablauf bleibt bei dir stehen.", wo: "Panne mit einem Fahrzeug", meins: true });
    for (const p of ["material", "fuhrpark", "statistiker"]) expect(lauf(p, "einsatzleiter").vorn[0]).toMatchObject({ warumDu: `Zuständig ist Einsatzleitung. Du siehst es als ${DROLE_LABEL[p]}.`, folge: "Der Ablauf wartet auf Einsatzleitung.", meins: false });
    expect(lauf("fuhrpark", "fuhrpark", [schritt], { rolle: "einsatzleiter", fuer: "einsatzleiter" }).vorn[0]).toMatchObject({ warumDu: "Du vertrittst heute Einsatzleitung.", meins: true });
  });
  // JUMEAU-2 24.12 : le fait porte lui-même son porteur (daten.traeger, miroir du serveur 20261224008300) ; il est lu quand le calcul de l'écran n'a pas le dossier
  it("fehlt der Ablauf in der Rechnung des Schirms, nennt der Fakt selbst den Träger (aus der Datenbank), statt „nicht gelesen“", () => {
    const mit = (t) => [{ ...schritt, traeger: t }];
    for (const d of [null, ""]) {
      expect(lauf("fuhrpark", d, mit(["einsatzleiter"])).vorn[0]).toMatchObject({ warumDu: "Zuständig ist Einsatzleitung. Du siehst es als Fuhrpark.", folge: "Der Ablauf wartet auf Einsatzleitung.", meins: false });
      expect(lauf("einsatzleiter", d, mit(["einsatzleiter"])).vorn[0]).toMatchObject({ warumDu: "Deine Aufgabe als Einsatzleitung.", meins: true });
      expect(lauf("verwaltung", d, mit(["material", "verwaltung"])).vorn[0]).toMatchObject({ warumDu: "Deine Aufgabe als Verwaltung.", meins: true });
      expect(lauf("material", d, mit([])).vorn[0]).toMatchObject({ warumDu: "Wer dran ist: nicht gelesen." });
    }
    expect(lauf("fuhrpark", "einsatzleiter", mit(["material"])).vorn[0]).toMatchObject({ warumDu: "Zuständig ist Einsatzleitung. Du siehst es als Fuhrpark." });   // la lecture de l'écran, quand elle existe, passe devant
  });
  it("ist der Träger nicht gelesen, wird er nicht geraten", () => { for (const d of [null, ""]) expect(lauf("material", d).vorn[0]).toMatchObject({ warumDu: "Wer dran ist: nicht gelesen.", folge: "Der Ablauf geht nicht weiter." }); });
  it("sechs fremde Rechnungen nehmen einen Platz, die ganze Liste und die Zahlen bleiben; wer sie trägt, sieht sie einzeln", () => {
    const l = [0, 1, 2, 3, 4, 5].map(re), r = lauf("lohn", "einsatzleiter", l), eigen = lauf("lnb", "einsatzleiter", l);
    expect(r.vorn.length).toBe(1); expect(r.vorn[0]).toMatchObject({ was: "Fehlende Rechnungen: 6", wo: "Musterort 0 und 5 weitere Baustellen", anzahl: 6, meins: false }); expect(r.vorn[0].ids.length).toBe(6);
    expect(r.eintraege.map((e) => e.anzahl)).toEqual([1, 1, 1, 1, 1, 1]); expect(r.eintraege[0].ids.length).toBe(1); expect(r.zahlen.offen).toBe(6);
    expect(eigen.vorn.length).toBeGreaterThan(1); expect(eigen.vorn.every((e) => e.anzahl === 1 && e.meins)).toBe(true);
  });
});

describe("ein Knopf führt nie vor eine geschlossene Tür", () => {
  const alle = (p, T = teile) => { const r = wasLiegtBei({ profil: p, teile: T, jetzt }); return [...r.eintraege, ...r.danach, ...r.gruppen, ...(r.andere || [])]; };
  it("jedes Ziel jedes Profils ist eine Ansicht, die es öffnen darf", () => {
    const viele = EN.ENTSCHEIDUNG_REGELN ? EN.ENTSCHEIDUNG_REGELN.map((r) => r.regel) : Object.keys(WORTE);
    for (const p of Object.keys(DROLE_LABEL)) for (const e of alle(p, { ...teile, FILES: { [p]: { faelle: viele.map((r) => ({ id: `${r}:x`, regel: r, schwere: "orange", text: r, tag: "2030-01-09" })) } } })) expect([p, e.regel, ansichtenVon(p).includes(e.ziel.view)]).toEqual([p, e.regel, true]);
  });
  it("„Alle Aufgaben“ geschlossen: die eigenen Aufgaben ; sonst die Lage, und wer es öffnen kann", () => {
    const r = alle("lnb", { FILES: { lnb: { faelle: [{ id: "aufgabe_ueberfaellig:t9", regel: "aufgabe_ueberfaellig", schwere: "orange", text: "LN nachfordern", tag: "2030-01-08" }] } } })[0]; expect(r).toMatchObject({ geste: "Meine Aufgaben öffnen", ziel: { view: "todos", pfad: "/todos", text: "Meine Aufgaben öffnen" } });
    const f = alle("material", { FILES: { material: { faelle: [{ id: "fahrzeug_tuev_laeuft_ab:f1", regel: "fahrzeug_tuev_laeuft_ab", schwere: "rot", text: "TÜV", tag: "2030-01-09" }] } } })[0]; expect(f).toMatchObject({ geste: "Fall öffnen", ziel: { pfad: "/lage" } }); expect(f.warumDu).toMatch(/Öffnen kann es: (?!Geschäftsführung|Administrator)/);
  });
});

describe("zwei richtige Zahlen", () => {
  it("die Karte der Zusagen nennt Schichten und offene Zusagen", () => {
    const x = wasLiegtBei({ profil: "einsatzleiter", teile, jetzt }).eintraege.find((e) => e.regel === "schicht_unbestaetigt" && e.art === "fall"); expect(x.was).toMatch(/Schichten ohne Zusage/); expect(x.anzahl).toBeGreaterThan(1); expect(x.wo).toBe(`${x.anzahl} Zusagen offen`);
  });
});

describe("die Karten bleiben liegen", () => {
  const e = (id, ...mehr) => ({ id, ids: [id, ...mehr] }), l = (...x) => ({ vorn: x.slice(0, 5), eintraege: x });
  it("was kommt, geht darunter oder wird gezählt ; ein berechneter Fall nimmt den Platz seiner Meldung ; Erledigtes geht", () => {
    const A = ["a", "b", "c", "d", "e"].map((x) => e(x)), r = ruhigeVorn(A, l(e("neu1"), e("fall", "B"), e("neu2"), ...A.filter((x) => x.id !== "b")));
    expect(r.vorn.map((x) => x.id)).toEqual(["a", "fall", "c", "d", "e"]); expect(r.neue).toBe(2);
    expect(ruhigeVorn([e("a"), e("b")], l(e("neu"), e("a"), e("b")))).toMatchObject({ vorn: [{ id: "a" }, { id: "b" }, { id: "neu" }], neue: 0 });
    expect(ruhigeVorn([e("a"), e("b")], l(e("b"))).vorn.map((x) => x.id)).toEqual(["b"]);
    expect(ruhigeVorn([e("a"), e("b"), e("c")], l(e("a", "b", "c"))).vorn.length).toBe(1);   // drei fremde, jetzt eine Zeile
  });
  it("solange zum ersten Mal gerechnet wird: Eigenes zuerst, dann höchstens drei Karten anderer ; ein gemeinsamer Platz bleibt einer", () => {
    const re = (i) => ({ id: `rechnung_fehlt:w|${i}`, regel: "rechnung_fehlt", schwere: "orange", text: "Rechnung fehlt", baustelle: `Musterort ${i}`, tag: "2030-01-09", anzahl: 1 }), F = { FILES: { einsatzleiter: { faelle: [re(1), re(2), re(3), { id: "schicht_unbestaetigt:s1", regel: "schicht_unbestaetigt", schwere: "orange", text: "x", tag: "2030-01-09" }] } } };
    const erst = ruhigeVorn([], el({ ...F, BERECHNET: { gelesen: null, frisch: false, rechnet: true } })), dann = el({ ...F, FAELLE: teile.FAELLE, DRAN: teile.DRAN, BERECHNET: { gelesen: jetzt, frisch: true, rechnet: false } }), r = ruhigeVorn(erst.vorn, dann);
    expect(erst.vorn.map((x) => x.regel)).toEqual(["schicht_unbestaetigt", "rechnung_fehlt"]); expect(erst.vorn[1].meins).toBe(false); expect(erst).toMatchObject({ neue: 0, vorlaeufig: true }); expect(r.vorn[0].regel).toBe("schicht_unbestaetigt"); expect(r.vorn.length).toBeGreaterThan(1);
    const zu = el(F), z = ruhigeVorn([], zu).vorn.find((x) => x.regel === "rechnung_fehlt"); expect(z.anzahl).toBe(3); expect(ruhigeVorn([z], { ...zu, vorn: [] }).vorn[0].was).toBe("Fehlende Rechnungen: 3");
  });
  it("K11: was andere tragen, gibt den Platz frei, sobald die erste Rechnung da ist ; danach bleibt alles liegen", () => {
    const m = (id, meins) => ({ ...e(id), meins }), B = (rechnet, ...x) => ({ ...l(...x), vorn: x, stand: { rechnet, gelesen: rechnet ? null : 1 } }), fremd = ["f1", "f2", "f3", "f4"].map((x) => m(x, false)), eigen = ["a", "b", "c", "d"].map((x) => m(x, true)), ids = (r) => r.vorn.map((x) => x.id), R = ruheNeu();
    expect(ids(R.zeigen("teamleiter", B(true, ...fremd, m("offen", null))))).toEqual(["f1", "f2", "f3"]);   // höchstens drei ; wer dran ist, nicht gelesen: wartet
    const nach = R.zeigen("teamleiter", B(false, ...eigen, ...fremd)); expect(ids(nach)).toEqual(["f1", "a", "b", "c", "d"]); expect(nach.vorn.filter((x) => x.meins).length).toBe(4);
    const spaeter = R.zeigen("teamleiter", B(false, m("neu", true), ...eigen, ...fremd)); expect(ids(spaeter)).toEqual(["f1", "a", "b", "c", "d"]);   // ab jetzt rückt nichts mehr
  });
  it("eine Sammelkarte findet ihr Thema auch unter neuen Nummern ; eine einzelne Karte geht, wenn ihre Sache erledigt ist", () => {
    const z = (id, regel, anzahl) => ({ id, ids: [id], regel, anzahl, art: "meldung", fall: null });
    expect(ruhigeVorn([z("a", "ln_offen", 16), z("b", "panne", 1)], l(z("x", "rechnung", 1), z("n", "ln_offen", 14), z("p", "panne", 1))).vorn.map((x) => x.id)).toEqual(["n", "x", "p"]);
    expect(ruhigeVorn([z("a", "ln_offen", 16)], l(z("x", "rechnung", 1))).vorn.map((x) => x.id)).toEqual(["x"]);
  });
  it("die Direktion wartet nicht auf die Rechnung: höchstens drei dringende sofort, zwei Plätze bleiben frei", () => {
    const f = (id, dringend) => ({ ...e(id), dringend, meins: false }), wartet = { stand: { rechnet: true, gelesen: null } }, erst = { ...l(f("a", true), f("b", false), f("c", true), f("d", true), f("g", true)), ...wartet };
    const R = ruheNeu(); expect(R.zeigen("chefin", erst).vorn.map((x) => x.id)).toEqual(["a", "c", "d"]); expect(R.zeigen("chefin", l(f("neu", true), f("fall", true), ...erst.vorn)).vorn.map((x) => x.id)).toEqual(["a", "c", "d", "neu", "fall"]);
    expect(ruheNeu().zeigen("einsatzleiter", erst).vorn.map((x) => x.id)).toEqual(["a", "b", "c"]);   // K11: andere Profile ebenso, nach Rang
  });
  it("„neue anzeigen“ oder ein anderes Profil: die Reihenfolge von jetzt", () => {
    const R = ruheNeu(), A = ["a", "b", "c", "d", "e"].map((x) => e(x)), neu = l(e("n"), ...A); R.zeigen("qm", l(...A)); expect(R.zeigen("qm", neu)).toMatchObject({ neue: 1 }); expect(R.zeigen("qm", neu).vorn[0].id).toBe("a");
    R.neu(); expect(R.zeigen("qm", neu)).toMatchObject({ neue: 0, vorn: [{ id: "n" }, {}, {}, {}, {}] }); expect(R.zeigen("lohn", l(e("z"))).vorn.map((x) => x.id)).toEqual(["z"]);
  });
  it("hat dieses Gerät noch nicht mit dem Plan verglichen, sagt die Liste es", () => {
    const f = (abgeglichen, START) => wasLiegtBei({ profil: "qm", jetzt, teile: { START, FILES: { qm: { faelle: [], abgeglichen } } } });
    expect(f(false).nichtGelesen).toContain("Abgleich mit dem Wochenplan"); expect(f(false, true).laedt).toContain("Abgleich mit dem Wochenplan"); expect(f(true).nichtGelesen).not.toContain("Abgleich mit dem Wochenplan");
  });
});

describe("die Direktion und der Stand", () => {
  const T = { ...teile, FILES: { chefin: { faelle: teile.FILES.fuhrpark.faelle } } }, gf = (t = T) => wasLiegtBei({ profil: "chefin", teile: t, jetzt });
  it("Eilig bei anderen steht für sich, nicht unter den eigenen, und nichts steht zweimal", () => {
    const r = gf(); expect(r.andere.map((e) => e.id)).toEqual(["niemand-musterstadt-nord", "zusage-fehlt"]); expect(r.andere[0].warumDu).toBe("Zuständig ist Einsatzleitung. Noch niemand hat es übernommen."); expect(r.andere.every((e) => e.dran === e.bei)).toBe(true); expect(r.eintraege.some((e) => e.bei)).toBe(false); expect(r.andere.every((e) => e.ziel.text)).toBe(true);
    expect(el().andere).toBe(null); expect(gf({ FILES: T.FILES }).andere).toBe(null);
  });
  it("was jemand übernommen hat, ist nicht mehr dabei", () => {
    const F = { ...T.FAELLE, faelle: T.FAELLE.faelle.map((x) => (x.id === "niemand-musterstadt-nord" ? { ...x, aufgaben: [{ id: "t5" }] } : x)) }; expect(gf({ ...T, FAELLE: F }).andere.map((e) => e.id)).toEqual(["zusage-fehlt"]);
  });
  it("der Stand sagt seine Uhrzeit, und das Datum, wenn er von gestern ist ; Gruppen zählen offene Punkte", () => {
    const s = (b) => gf({ ...T, BERECHNET: b }).stand; expect(s({ gelesen: Date.parse("2030-01-09T07:52:00Z") }).text).toBe("Stand 08:52"); expect(s({ gelesen: Date.parse("2030-01-08T22:30:00Z") }).text).toBe("Stand 08.01.2030, 23:30"); expect(s({ gelesen: null, rechnet: true }).text).toBe("Weitere Fälle werden geladen"); expect(gf().stand).toBe(null);
    expect(el().gruppen.map((g) => g.einheit)).toEqual(["offene Punkte", "offene Punkte", ...Array(4).fill("offener Punkt")]);
  });
});

describe("der Mitarbeiter", () => {
  const ma = { schichten: [{ tag: "2030-01-10", von: "06:00", baustelle: "Musterstadt Nord", unbestaetigt: true }, { tag: "2030-01-11", von: "06:00", baustelle: "Beispielheim", unbestaetigt: false }], naechste: null,
    horizonte: [{ kompass: { gelesen: true, punkte: [{ id: "einweisung_fehlt:x", regel: "einweisung_fehlt", schwere: "rot", tag: "2030-01-10", baustelle: "Musterstadt Nord" }] }, nachweise: { gelesen: true, liste: [{ stueck: { name: "Ersthelfer", gueltigBis: "2030-01-02", stand: "abgelaufen" } }, { stueck: { name: "Führerschein", gueltigBis: "2030-02-01" } }] } }] };
  it("sieht seine Zusagen, seine Punkte und seine Nachweise, mit einem Weg zu jedem", () => {
    const r = wasLiegtBei({ profil: "mitarbeiter", personId: "p7", teile: { MA: ma }, jetzt });
    expect(r.eintraege.map((e) => e.regel)).toEqual(["einweisung_fehlt", "schicht_unbestaetigt", "nachweis_laeuft_ab"]); expect(r.danach.map((e) => e.was)).toEqual(["Führerschein: läuft am 01.02.2030 ab"]);
    expect(r.eintraege.every((e) => /^\/ma\/[a-z]+$/.test(e.ziel.pfad))).toBe(true); expect(r.nichtGelesen).toEqual([]); expect(r.zahlen).toMatchObject({ offen: 4, rot: 2 });
  });
});

describe("Zahlen, Rechte, nicht gelesen", () => {
  it("offen ohne Lohn, Lohn nur als Anzahl, Gruppen mit derselben Zählung wie das Planspiel", () => {
    const r = el(); expect(r.zahlen).toMatchObject({ offen: 8, rot: 2, lohn: 1 }); const g = Object.fromEntries(r.gruppen.map((x) => [x.regel, x.anzahl]));
    expect(g).toEqual({ schicht_unbestaetigt: 3, einweisung_fehlt: 1, aufgabe_ueberfaellig: 1, kette_schritt_wartet: 1, abwesenheit_offen: 2, nachweis_laeuft_ab: 1 });
  });
  it("Lohn und geschützte Fälle zeigen weder Person noch Grund", () => {
    const t = JSON.stringify(el()); expect(t).not.toMatch(/Max Muster|geheim|lohn_/); expect(JSON.stringify(wasLiegtBei({ profil: "lohn", teile, jetzt }).eintraege)).toBe("[]");
  });
  it("was fehlt, wird genannt ; eine gelesene leere Liste ist wirklich 0", () => {
    expect(el().nichtGelesen).toEqual(["Schichttausch"]); expect(wasLiegtBei({ profil: "unterkunft", teile, jetzt }).nichtGelesen).toContain("Unterkunft"); expect(wasLiegtBei({ profil: "qm", teile, jetzt }).zahlen.offen).toBe(0);
    const c = wasLiegtBei({ profil: "chefin", teile, jetzt }); expect(c.zahlen.offen).toBe(null); expect(c.nichtGelesen).toContain("Offene Fälle");
    expect(el({ FILES: teile.FILES }).nichtGelesen).toEqual(["Schichttausch", "Laufende Abläufe", "Aufgaben", "Berechnete Fälle der Woche"]);
  });
});

describe("gesehen in der montierten App (23.12.)", () => {
  const f = (regel, r = {}) => ({ id: `${regel}:x`, regel, schwere: "orange", text: "Titel", ...r }), liste = (faelle, profil = "einsatzleiter") => wasLiegtBei({ profil, teile: { FILES: { [profil]: { faelle } } }, jetzt });
  it("eine Demande bringt ihre Kennung mit : Tausch genau, eine Abwesenheit ohne Namen, eine Gruppe alle ihre", () => {
    const l = liste([f("tausch_offen", { id: "tausch_offen:t-1" }), f("tausch_offen", { id: "tausch_offen:t-2" }), f("abwesenheit_offen", { id: "abwesenheit_offen:gesamt", anzahl: 2, person: "P-1 Probe" }), f("tausch_offen", { id: "tausch_offen:gesamt" })]), e = (id) => [...l.eintraege, ...l.danach].find((x) => x.id === id);
    expect(e("tausch_offen:t-1").such).toEqual(["antrag:t-1"]); expect(e("tausch_offen:gesamt").such).toEqual([]);
    expect(e("abwesenheit_offen:gesamt")).toMatchObject({ such: ["einsatzleiter-antr-krank-decider"], person: null, wo: null }); expect(e("abwesenheit_offen:gesamt").ziel.pfad).toBe("/antr");
    expect(l.gruppen.find((g) => g.regel === "tausch_offen").such).toEqual(["antrag:t-1", "antrag:t-2"]); expect(zielVon({ regel: "abwesenheit_offen" }, "unterkunft").pfad).toBe("/abwesenheiten");
    expect(liste([f("kraftstoff_offen", { id: "kraftstoff_offen:gesamt", anzahl: 3 })]).eintraege[0].such).toEqual(["kraftstoff.anfrage.wartet"]);
    const fall = wasLiegtBei({ profil: "verwaltung", jetzt, teile: { FAELLE: [{ id: "antrag-offen", sorte: "Antrag offen", titel: "Abwesenheit ohne Antwort", objekt: "abwesenheit:u-7", person: "P-1 Probe", zustaendig: "verwaltung", zustand: "offen", gesten: [{ name: "Abwesenheit entscheiden", ziel: "/?ort=%2Fabwesenheiten" }] }] } }), x = [...fall.eintraege, ...fall.danach].find((y) => y.id === "antrag-offen"); expect(x).toMatchObject({ such: ["antrag:u-7"], geste: "Abwesenheit entscheiden", ziel: { pfad: "/antr" } });
  });
  it("Geld hat keine Abfahrt: eine Rechnung von heute steht nicht vor einer Zusage für morgen und hat keine Frist heute", () => {
    const r = liste([f("rechnung_fehlt", { tag: "2030-01-09", baustelle: "Musterstadt" }), f("schicht_unbestaetigt", { tag: "2030-01-10" })]); expect(r.eintraege.map((e) => e.regel)).toEqual(["schicht_unbestaetigt", "rechnung_fehlt"]); expect(r.eintraege[1]).toMatchObject({ bis: null, dringend: false });
  });
  it("Verwaltung: gleiche Baustelle, gleicher Tag = eine Zeile mit Anzahl; im Blatt jede Person mit ihrem Dokument, kein Fakt verloren", () => {
    const x = (id, person, dokument, baustelle = "Musterstadt", tag = "2030-01-09") => f("pflicht_vor_einsatz", { id: `pflicht_vor_einsatz:${id}`, person, objekte: [dokument], baustelle, tag });
    const fakten = [x(1, "Zoe Muster", "Schein B"), x(2, "Alba Test", "Schein A"), x(3, "Alba Test", "Schein C"), x(4, "Alba Test", "Schein A", "Testdorf"), x(5, "Alba Test", "Schein A", "Musterstadt", "2030-01-10")];
    const r = wasLiegtBei({ profil: "verwaltung", jetzt, teile: { FILES: { verwaltung: { faelle: fakten } } } });
    expect(r.zahlen.offen).toBe(5); expect(r.eintraege).toHaveLength(5); expect(r.karten).toHaveLength(3);
    const g = r.karten.find((e) => e.teile); expect(g).toMatchObject({ was: "3 Nachweise fehlen vor dem Einsatz", kurz: "3 Nachweise fehlen", wo: "Musterstadt", person: null, anzahl: 3 }); expect(g.ids).toHaveLength(3); expect(g.spaeter).toHaveLength(3);
    expect(g.teile.map((t) => [t.person, t.dokument])).toEqual([["Alba Test", "Schein A"], ["Alba Test", "Schein C"], ["Zoe Muster", "Schein B"]]); expect(r.karten.filter((e) => !e.teile).map((e) => e.kurz)).toEqual(["Fehlt: Schein A", "Fehlt: Schein A"]);
    expect(r.eintraege.every((e) => e.was === "Vor dem Einsatz fehlt ein Pflicht-Nachweis")).toBe(true);
    // der Name kann eine ärztliche Untersuchung sein: ohne das Recht steht er nirgends
    const med = [x(1, "Alba Test", "Bahnarzt-Untersuchung"), x(2, null, "Bahnarzt-Untersuchung", null)];
    for (const p of Object.keys(DROLE_LABEL)) { const t = JSON.stringify(wasLiegtBei({ profil: p, jetzt, teile: { FILES: { [p]: { faelle: med } } } })); expect([p, t.includes("Bahnarzt")]).toEqual([p, ["master", "chefin", "verwaltung"].includes(p)]); }
  });
  it("vorn steht zuerst, was die Person selbst trägt", () => { const r = liste([f("pflicht_vor_einsatz", { schwere: "rot", tag: "2030-01-09" }), f("tausch_offen")]); expect(r.eintraege[0].regel).toBe("pflicht_vor_einsatz"); expect(r.vorn.map((e) => e.regel)).toEqual(["tausch_offen", "pflicht_vor_einsatz"]); });
  it("wer heute vertreten wird, liest es, statt eine leere Liste für „nichts zu tun“ zu halten", () => {
    const D = { ...teile.DRAN, vertretung: { fuhrpark: "material" } }, r = (p) => wasLiegtBei({ profil: p, teile: { ...teile, FILES: { [p]: { faelle: [] } }, DRAN: D }, jetzt });
    expect(r("fuhrpark").eintraege).toEqual([]); expect(r("fuhrpark").hinweis).toBe("Heute vertritt dich Materialwirtschaft. Dort liegt 1 Sache von dir."); expect(r("material")).toMatchObject({ hinweis: null, eintraege: [{ id: "tuev-mu-st-1", warumDu: "Du vertrittst heute Fuhrpark. Öffnen kann es: Einsatzleitung oder Kraftstoff." }] });
  });
  it("R36 : TÜV bei Fuhrpark, heute vertreten: Einsatzleitung (sieht die Vertretung nicht) und Direktion lesen dasselbe Profil, die Direktion dazu die Vertretung", () => {
    const fall = { id: "tuev-r36", sorte: "TÜV läuft ab", titel: "TÜV Probe", zustand: "blockiert", zustaendig: "fuhrpark", fristIso: "2030-01-09", lage: {} };
    const r = (p, vertretung, verdeckt = []) => wasLiegtBei({ profil: p, teile: { FILES: { [p]: { faelle: [] } }, FAELLE: { faelle: [fall], nichtGelesen: [] }, DRAN: { ...teile.DRAN, vorgaenge: [], vertretung, verdeckt } }, jetzt }).andere;
    const mit = r("chefin", { fuhrpark: "material" })[0], ohne = r("chefin", {}, ["fuhrpark"])[0];
    expect([mit.dran, ohne.dran]).toEqual(["fuhrpark", "fuhrpark"]); expect(mit.warumDu).toBe("Zuständig ist Fuhrpark, heute vertreten durch Materialwirtschaft. Noch niemand hat es übernommen."); expect(ohne.warumDu).toBe("Zuständig ist Fuhrpark. Noch niemand hat es übernommen.");
    expect(punktVon(mit, jetzt).tun.dran).toBe("Fuhrpark, heute vertreten durch Materialwirtschaft"); expect(punktVon(ohne, jetzt).tun.dran).toBe("Fuhrpark");
  });
  it("nicht gelesen steht nur bei dem, den es betrifft, und bei der Direktion", () => { const F = { FAELLE: { faelle: [], nichtGelesen: [{ sorte: "Tankanfrage offen" }] }, DRAN: teile.DRAN }, ng = (p) => wasLiegtBei({ profil: p, teile: { ...F, FILES: { [p]: { faelle: [] } } }, jetzt }).nichtGelesen; expect(ng("kraftstoff")).toEqual(["Tankanfrage offen"]); expect(ng("chefin")).toEqual(["Tankanfrage offen"]); expect(ng("fuhrpark")).toEqual([]); });
  it("eine Regel, zwei Messungen: die Zahl der Woche und die bestätigten Schichten ohne Nachweis heißen nicht gleich", () => {
    const was = (...x) => wasLiegtBei({ profil: "chefin", jetzt, teile: { FILES: { chefin: { faelle: x } } } }).vorn[0].was, radar = (i, n) => f("ln_fehlt", { id: `ln_fehlt:baustelle:${i}`, baustelle: `Musterort ${i}`, anzahl: n });
    expect(was(f("ln_fehlt", { anzahl: 16 }))).toBe("Offene Leistungsnachweise der Woche: 16"); expect(was(radar(1, 2), radar(2, 1), radar(3, 1))).toBe("Bestätigte Schichten ohne Leistungsnachweis: 4");
    // la carte des 16 ne se change pas sous les yeux en carte des 4 : elle reste, l'autre vient dessous ; plus aucune des deux : elle part
    const L = (...x) => wasLiegtBei({ profil: "chefin", jetzt, teile: { FILES: { chefin: { faelle: x } }, FAELLE: { faelle: [], nichtGelesen: [] } } }), eins = ruhigeVorn([], L(f("ln_fehlt", { anzahl: 16 })), 5).vorn, zwei = ruhigeVorn(eins, L(radar(1, 2), radar(2, 1), radar(3, 1)), 5).vorn;
    expect(zwei.map((e) => e.was)).toEqual(["Offene Leistungsnachweise der Woche: 16", "Bestätigte Schichten ohne Leistungsnachweis: 4"]); expect(ruhigeVorn(eins, L(radar(1, 2), radar(2, 1)), 1).neue).toBe(1); expect(ruhigeVorn(zwei, L(), 5).vorn).toEqual([]);
  });
  it("mehrere sagen ihre Zahl, eine Frist sagt welche, ein fremder Titel wird kurz", () => {
    const t = Object.fromEntries(liste([f("ln_fehlt", { anzahl: 16 }), f("frist_droht", { text: "Frist morgen: TÜV" }), f("unbekannt_neu", { text: "LV-Wächter · Los 2: fast verbraucht — Nachtrag prüfen" })]).eintraege.map((e) => [e.regel, e.was]));
    expect(t).toEqual({ ln_fehlt: "Offene Leistungsnachweise der Woche: 16", frist_droht: "Frist morgen: TÜV", unbekannt_neu: "LV-Wächter, Los 2: fast verbraucht" });
  });
  it("jede Sorte, die nicht gelesen ist, hat ein Wort, auch im gebauten Code", async () => { const B = await import("../../../planspielFassung/direkt/teile/faelle_b.js"), F = await Promise.all(["betrieb", "nachlauf", "buero"].map((n) => import(`../../../planspielFassung/direkt/faelle/${n}.js`))); for (const fn of [...F[0].BETRIEB, ...F[1].NACHLAUF, ...F[2].BUERO]) expect(B.SORTE_WORT.get(fn), fn.name).toBeTruthy(); });
});

describe("Worte, Ziele, Zeit, Schlüssel", () => {
  it("jede Regel der App hat Thema, Satz und Knopf in einfachem Deutsch", () => {
    for (const n of ["ENTSCHEIDUNG_REGELN", "SCHALTER_REGELN", "C2_REGELN", "N3_REGELN", "Q2_REGELN"]) for (const r of EN[n]) { const w = WORTE[r.regel]; expect(w, r.regel).toBeTruthy(); expect(w.thema && w.was && w.geste, r.regel).toBeTruthy(); }
    for (const w of Object.values(WORTE)) expect(`${w.thema} ${w.was} ${w.folge} ${w.geste}`).not.toMatch(/[;—]|Netz|Radar|Kompass|Eskalation/);
  });
  it("der Knopf öffnet die Schicht selbst", () => {
    expect(zielVon({ regel: "nachweis_laeuft_ab", tag: "2027-01-04" }, "teamleiter").pfad).toBe("/plan/kw1-2027");   // une Schicht de la semaine prochaine n'ouvre pas la semaine en cours
    expect(zielVon({ regel: "schicht_problem", sid: "07.01-13.01.30_3_3_0", tag: "2030-01-10" }, "einsatzleiter").pfad).toMatch(/^\/plan\/kw0?2-2030\/kasten-3$/);
    expect(zielAusGeste({ ziel: "/?ort=%2Ffzzuord" }).view).toBe("fzzuord"); expect(zielAusGeste({ ziel: "https://x.invalid/?ort=//boese" })).toBe(null); expect(zielAusGeste(null)).toBe(null);
  });
  it("der Knopf öffnet die Sache selbst: Rechnung, Kasten, Woche der Anfrage, Rechte (MA-2, 23.12.)", () => {
    const re = { regel: "rechnung_ueberfaellig", ziel: "finanzen", baustelle: "Aort" }, eine = (p, f) => wasLiegtBei({ profil: p, teile: { FILES: { [p]: { faelle: [{ schwere: "rot", text: "x", ...f }] } } }, jetzt: "2030-01-09T10:00:00Z" }).eintraege[0];
    expect(zielVon(re, "chefin")).toMatchObject({ view: "ln", unteransicht: "rechnung" }); expect(eine("chefin", { id: "rechnung_ueberfaellig:1", ...re }).geste).toBe("Rechnung öffnen");
    expect(zielVon(re, "statistiker")).toMatchObject({ view: "rentab", anker: "pm-rentabilitaet" }); expect(eine("statistiker", { id: "rechnung_ueberfaellig:1", ...re }).geste).toBe("Baustelle ansehen");
    expect(zielVon({ regel: "rechnung_fehlt", id: "rechnung_fehlt:21.09-27.09.26|4", tag: "2026-09-23" }, "master").pfad).toBe("/plan/kw39-2026/kasten-4");
    expect(zielVon({ regel: "kraftstoff_offen" }, "kraftstoff", "2026-12-23").pfad).toBe("/fuel/kw52-2026"); expect(zielVon({ regel: "kraftstoff_offen", tag: "2026-09-23" }, "kraftstoff", "2026-12-23").pfad).toBe("/fuel/kw39-2026"); expect(zielVon({ regel: "kraftstoff_offen" }, "kraftstoff").pfad).toBe("/fuel");
    expect(zielVon({ regel: "traeger_ohne_recht" }, "master")).toMatchObject({ view: "stamm", anker: "stammdaten.alle_rechte" });
  });
  it("Datum in Berlin, TT.MM.JJJJ", () => { expect(wannText("2030-01-09T23:30:00.000Z")).toBe("Do 10.01.2030, 00:30 Uhr"); expect(wannText(null, "05.10.26")).toBe("Mo 05.10.2026"); expect(isoTag("unklar")).toBe(null);
    expect(berlinInstant("2030-01-09T21:00")).toBe("2030-01-09T20:00:00.000Z"); expect(berlinInstant("2030-07-09T21:00")).toBe("2030-07-09T19:00:00.000Z"); });
  it("die Clé ist aus, außer sie steht genau auf „an“", () => {
    for (const [v, an] of [[undefined, false], ["aus", false], ["ein", false], ["an", true]]) { schalterLeserSetzen(() => ({ "zwilling:nach_planspiel_1223": v })); expect(zwillingNeuAn()).toBe(an); } schalterLeserSetzen(null);
  });
});
describe("wird geladen", () => {
  const J = Date.parse("2030-01-09T09:00:00Z"), geh = (teile) => wasLiegtBei({ profil: "lnb", teile, jetzt: J });
  it("was noch unterwegs ist, heißt « laedt » und bleibt « nicht gelesen », bis es da ist ; nie eine 0", () => {
    const a = geh({ START: true, BERECHNET: { gelesen: null, frisch: false, rechnet: true } }); expect(a.laedt).toEqual(["Offene Fälle", "Laufende Abläufe", "Aufgaben", "Berechnete Fälle der Woche"]); expect(a.nichtGelesen).toEqual(expect.arrayContaining(a.laedt)); expect(a.zahlen.offen).toBe(null);
    const b = geh({ START: false, BERECHNET: { gelesen: null, frisch: false, rechnet: false } }); expect(b.laedt).toEqual([]); expect(b.nichtGelesen).toEqual(a.nichtGelesen);
    expect(geh({ START: true, FILES: { lnb: { faelle: null, grund: "keine Berechtigung" } } }).laedt).toEqual([]);   // un refus n'est pas un chargement
  });
});

describe("ein Tag nach der Schicht ist eine Frist, nicht die Schicht (RECETTE, 23.12.)", () => {
  const ln = (mehr) => ({ id: "ln-fehlt", sorte: "Leistungsnachweis fehlt", titel: "5 Leistungsnachweise dieser Woche fehlen", zustand: "offen", zustaendig: "lnb", baustelle: "Musterort", fristIso: "2026-12-24", gesten: [], folgen: [], optionen: [], ...mehr });
  const karte = (x) => wasLiegtBei({ profil: "lnb", teile: { FAELLE: { faelle: [x], nichtGelesen: [] } }, jetzt: new Date("2026-12-23T12:00:00+01:00") }).eintraege[0];
  it("„fehlen“ steht nie neben dem Tag von morgen ; „bis morgen“ bleibt", () => {
    expect(karte(ln({ fristText: "2 Werktage nach der Schicht" }))).toMatchObject({ wo: "Musterort", wann: null, bis: "morgen" });
    expect(karte(ln({ sorte: "Leistungsnachweis zu prüfen", fristText: "1 Werktag nach dem Eingang" })).wann).toBe(null);
  });
  it("ein Fall, dessen Tag die Schicht ist, behält ihn", () => { expect(karte(ln({ sorte: "Stelle unbesetzt" })).wann).toMatch(/24\.12\.2026/); });
});
