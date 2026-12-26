// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — BANC DE L'ONGLET « SMART » (daten/smart*.js) : le nombre du moteur, les phrases de la maison.
//   ① la carte de nuit : mieux, déjà le meilleur, tout couvert, pas comptable, pas lu ;
//   ② le fil : un geste sur plusieurs jours n'en fait qu'un, trois au plus ; « Geprüft » ne dit que ce qui est jugé et lu ; le reste tient en
//      une ligne, dont chaque nombre est celui de la liste qu'elle ouvre (BesterPlanZeile) ;
//   ③ « Auch bereit » : les plans de rechange, les décisions, ce qui est fait seul ; un nombre ou une phrase, jamais un 0 inventé ;
//      l'heure jusqu'à laquelle on peut dire non : avec son jour, et jamais une heure passée ;
//   ④ l'onglet entier : le nombre = les propositions montrées ; une pièce calcule encore : aucun nombre ;
//   ⑤ la mémoire de la session : une pièce après l'autre, clés et droits, un autre compte n'hérite de rien, le plan change.
//  Mondes INVENTÉS, aucun vrai nom. PUR : ni écran ni réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { besterPlanSicht, fahrzeugeAus, gesteAus, namenAus } from "../../einsatzsteuerung/besterPlan/sicht.js";
import { wahlLesen } from "../../planspielFassung/geste/vertrag.js";
import { berichtSicht, berichtVon } from "../../zwillingBericht/bericht.js";
import { berichtLesen } from "../../zwillingBericht/lesen.js";
import { probeSatz } from "../../zwillingNacht/probe.js";
import { probe as autopilotProbe, JETZT as JETZT_AP } from "../../planspiel1215/host/plan1222/ville-autopilot/__tests__/_probe.js";
import { geprueft, planKarte, planWeg, SCHRITTE_MAX, stundenGross, tageWort } from "../daten/smartPlan.js";
import { ersteFrist, leserMitFristen, mitTag } from "../daten/smartFrist.js";
import { berichtKarte, einspruchSatz, entscheidungKarte, nachtKarte } from "../daten/smartKarten.js";
import { smartBild } from "../daten/smart.js";
import { uhrVon, wannWort } from "../daten/quellen.js";
import { entscheidungStand } from "../daten/smartEntscheid.js";
import { FRISCH_MS, naechsteFrist, nochGueltig, RUHE_MS, smartStandNeu, STILL_MS } from "../daten/smartStand.js";

const JETZT = Date.parse("2026-12-24T17:42:00Z"), WT = "21.12-27.12.26", kasten = (tag) => `${WT}|1|${tag}`;
const um = (uhr, tag = "2026-12-24") => Date.parse(`${tag}T${uhr}:00+01:00`);
/** L'heure ne se coupe pas en fin de ligne : espaces insécables entre le jour, l'heure et « Uhr ». */
const fest = (t) => t.replace(/(\d{2}:\d{2}) Uhr/g, "$1\u00a0Uhr").replace(/(morgen|\d{4}), (?=\d{2}:\d{2})/g, "$1,\u00a0");
const stand = { weeks: [], sd: { mitarbeiter: [{ id: "m7", name: "Ida Beispiel" }, { id: "m9", name: "Linus Muster" }] }, fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101" }], zuordnungen: [] } };
const hilf = (tag, datum, rest = {}) => ({ schichtId: kasten(tag), personId: "m7", text: `200 HELFER auf „Beispielhausen Bf“, ${datum}2026, 07:00–15:00 Uhr`, zuBestaetigen: [], ...rest });
const option = (mehr = {}) => ({ id: "option-1", rang: 1, titel: "1 Person springt ein, 1 Fahrzeug wechselt", minutenGerettet: 1350, minutenOffen: 0, stunden: { gerettet: "22,5 Std.", sicher: "0 Std.", offen: "0 Std." },
  woche: [4, 5, 6].map((t) => ({ schichtId: kasten(t), baustelle: "Beispielhausen Bf", segment: { von: 1000, bis: 1480 } })),
  schritte: [hilf(4, "Fr 25.12."), hilf(5, "Sa 26.12."), hilf(6, "So 27.12."), { schichtId: kasten(4), fahrzeugId: "f1", personId: "m9", text: "Fahrzeug für „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: [] }], handarbeit: [], ...mehr });
const V = (o = option(), mehr = {}) => ({ gelesen: true, lage: { danach: { minutenOffen: 1350, stunden: { offen: "22,5 Std." } } }, optionen: o ? [o] : [], ueberblick: "22,5 Std. sind offen.", nichtGelesen: [], ...mehr });
const karte = (v, s = stand) => planKarte({ V: v, stand: s, titelVon: (o) => o.titel }, { jetzt: JETZT });

describe("① la carte de nuit", () => {
  it("mieux : le nombre du moteur, le même que la ligne de « Plan senden », et ce qui reste", () => {
    const k = karte(V()), sicht = besterPlanSicht(V(), { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) });
    expect([k.art, k.zahl, k.einheit]).toEqual(["besser", "+22,5", "Stunden mehr möglich"]); expect(sicht.zahl).toBe("+22,5 Std.");
    expect([k.satz, k.danach]).toEqual(["1 Person könnte einspringen, 1 Fahrzeug würde wechseln.", "Danach ist diese Woche keine Schicht mehr offen."]);   // deux phrases, deux lignes
    const o = option({ minutenOffen: 450, stunden: { gerettet: "22,5 Std.", offen: "7,5 Std." } }); expect(karte(V(o)).danach).toBe("7,5 Std. blieben offen.");
    expect(karte(V({ ...o, titel: "" }))).toMatchObject({ satz: "7,5 Std. blieben offen.", danach: "" });
  });
  it("« Ja » n'est proposé que si l'app sait inscrire ce plan ; son message est celui de la feuille", () => {
    const k = karte(V()), r = wahlLesen(gesteAus(V(), k.sicht, { ruf: "essai-1" }));
    expect(k.uebernehmbar).toBe(true); expect(r.ok).toBe(true); expect(r.wahl.schichten).toHaveLength(3);
    expect(karte(V(option({ schritte: [{ schichtId: "sans-place", personId: "m7", text: "Umsetzung von Hand", zuBestaetigen: [] }] }))).uebernehmbar).toBe(false);
  });
  it("déjà le meilleur, tout est couvert, pas lu : la phrase de la maison, jamais un « +0 »", () => {
    const b = karte(V(null)); expect([b.art, b.zahl, b.einheit, b.satz]).toEqual(["bester", "22,5", "Stunden bleiben offen", "Dein Plan ist der beste, der heute geht."]);
    const v = karte(V(null, { lage: { danach: { minutenOffen: 0 } }, ueberblick: "Diese Woche ist jede Stunde besetzt. Nichts zu tun." })); expect([v.art, v.zahl, v.satz]).toEqual(["voll", null, "Diese Woche ist jede Stunde besetzt. Nichts zu tun."]);
    const n = planKarte({ V: { gelesen: false, grund: "Der Wochenplan ist nicht gelesen.", optionen: [] }, stand }, { jetzt: JETZT }); expect([n.art, n.zahl, n.satz]).toEqual(["nicht", null, "Der Wochenplan ist nicht gelesen."]);
    expect([planKarte(null).art, planKarte(null).satz]).toEqual(["nicht", "Nicht gelesen: Wochenplan"]);
    for (const k of [b, v, n]) { expect(k.sicht).toBe(null); expect(k.uebernehmbar).toBe(false); }
  });
  it("l'heure et ses mots", () => {
    expect([stundenGross("+22,5 Std."), stundenGross("+1 Std."), stundenGross("8 Std."), stundenGross("bald")]).toEqual([["+22,5", "Stunden"], ["+1", "Stunde"], ["8", "Stunden"], ["bald", ""]]);
  });
});

describe("② les nœuds du fil", () => {
  it("la même personne, trois jours de suite : un seul nœud ; puis le véhicule ; puis ce qui est vérifié", () => {
    const k = karte(V()); expect(k.schritte.map((s) => [s.wann, s.was, s.wo, s.gut])).toEqual([
      ["Fr 25. bis So 27. Dez.", "Ida Beispiel könnte einspringen", "Helfer · Beispielhausen Bf · 07–15 Uhr", false],
      ["Fr 25. Dez.", "Linus Muster könnte XX-UE 101 fahren", "Beispielhausen Bf · 07–15 Uhr", false],
      ["Geprüft", "Nachweise, Ruhezeit, Fahrzeug, Bett", "", true]]);
  });
  it("ce qui n'est pas lu ou reste à confirmer n'est pas dit « Geprüft »", () => {
    const o = option({ schritte: [hilf(4, "Fr 25.12.", { zuBestaetigen: ["noch kein Bett gefunden"] })] }), s = besterPlanSicht(V(o), { name: namenAus(stand), fahrzeug: fahrzeugeAus(stand) });
    expect(geprueft(V(o), s)).toEqual(["Nachweise", "Ruhezeit", "Fahrzeug"]);
    expect(geprueft(V(o, { nichtGelesen: ["Mitarbeiter-Dokumente", "Fahrzeuge", "Unterkünfte"] }), s)).toEqual(["Ruhezeit"]);
    const w = planWeg(V(o), s, { jetzt: JETZT }); expect(w.liste).toBe("Noch zu klären: 1"); expect(s.klaeren.map((k) => k.text)).toEqual(["Für Ida Beispiel ist noch kein Bett gefunden."]);
  });
  it("un lit à chercher : jamais une deuxième fois à côté de « springt ein » ; seul, il est le geste", () => {
    const bett = { schichtId: kasten(4), personId: "m7", text: "Bett suchen für „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: ["noch kein Bett gefunden"] };
    const k = karte(V(option({ schritte: [hilf(4, "Fr 25.12."), bett] }))); expect(k.schritte[0]).toMatchObject({ was: "Ida Beispiel könnte einspringen", wo: "Helfer · Beispielhausen Bf · 07–15 Uhr" }); expect(k.liste).toBe("Noch zu klären: 1");
    expect(karte(V(option({ schritte: [bett] }))).schritte[0]).toMatchObject({ was: "Ida Beispiel: Bett suchen", wo: "Beispielhausen Bf · 07–15 Uhr" });
  });
  it("beaucoup de gestes : trois sur le fil ; la ligne dit combien la liste en montre — aucun n'est perdu", () => {
    const viele = Array.from({ length: 6 }, (_, i) => ({ id: `z${i}`, nrs: [i], tag: "Fr 25.12.", zeit: "07–15 Uhr", ort: `Probedorf ${i}`, wer: `Person ${i}`, tut: ["springt ein als Helfer"] }));
    const w = planWeg(V(), { zeilen: viele, klaeren: [{ text: "a" }, { text: "b" }] }, { jetzt: JETZT }); expect(SCHRITTE_MAX).toBe(3);
    expect(w.schritte.map((s) => s.was)).toEqual(["Person 0 könnte einspringen", "Person 1 könnte einspringen", "Person 2 könnte einspringen", "Nachweise, Ruhezeit, Fahrzeug, Bett"]); expect(w.liste).toBe("Alle 6 Schritte · Noch zu klären: 2");
    expect(planWeg(V(), { zeilen: viele.slice(0, 3), klaeren: [] }, { jetzt: JETZT }).liste).toBe("");   // tout est sur le fil : pas de ligne
  });
  it("les jours, courts, dans l'ordre", () => {
    const t = (l) => tageWort(l, JETZT);
    expect([t([]), t(["Fr 25.12."]), t(["Sa 26.12.", "Fr 25.12."]), t(["Fr 25.12.", "So 27.12."]), t(["Mi 30.12.", "Do 31.12.", "Fr 01.01."]), t(["Mo 21.12.", "Mi 23.12.", "Fr 25.12."]), t(["irgendwann"])])
      .toEqual(["", "Fr 25. Dez.", "Fr 25. und Sa 26. Dez.", "Fr 25. und So 27. Dez.", "Mi 30. Dez. bis Fr 1. Jan.", "3 Tage ab Mo 21. Dez.", "irgendwann"]);
  });
});

describe("③ « Auch bereit »", () => {
  const P = (zahl, von = 4) => ({ gelesen: true, zahl: { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0, ...zahl }, satz: probeSatz({ zahl: { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0, ...zahl }, von, tag: "2026-12-25", heute: "2026-12-24" }) });
  it("la nuit : le nombre de plans prêts, et ce qui n'en a pas", () => {
    expect(nachtKarte(P({ bereit: 3 }))).toMatchObject({ ueber: "Falls morgen jemand ausfällt", zahl: 3, wort: "Ersatzpläne", zeile: "Für jede Schicht von morgen steht der Ersatz." });
    expect(nachtKarte(P({ bereit: 1, ohne: 2 }))).toMatchObject({ zahl: 1, wort: "Ersatzplan", zeile: "2 Ausfälle noch ohne Lösung." });
    expect(nachtKarte(P({ bereit: 4, hand: 1 }))).toMatchObject({ zahl: 4, zeile: "1 Ausfall von Hand zu regeln." });
    expect(nachtKarte(P({ bereit: 4, hand: 2, ohne: 1, teil: 1 }))).toMatchObject({ zahl: 4, zeile: "1 Ausfall noch ohne Lösung, 1 nur mit einer Teillösung, 2 von Hand zu regeln." });
    expect(nachtKarte(P({ ohne: 1 }))).toMatchObject({ zahl: null, zeile: "1 Ausfall noch ohne Lösung." });
    expect(nachtKarte(P({}, 0))).toMatchObject({ zahl: null, zeile: "Für morgen ist niemand eingeplant. Nichts zu proben." });
    expect(nachtKarte(P({ ruhig: 4 }))).toMatchObject({ zahl: null, zeile: "Morgen öffnet kein einzelner Ausfall eine Schicht." });
    expect(nachtKarte({ gelesen: false })).toMatchObject({ zahl: null, stand: "ungelesen", zeile: "Nicht gelesen: Wochenplan" });
  });
  it("les décisions : autant que la page en montre ouvertes ; on lit encore : rien ; pas lu : dit", () => {
    const e = (x) => ({ id: Math.random(), meine: false, vorbei: false, dringend: false, ...x }), E = (offen, mehr = {}) => ({ offen, vorlaeufig: false, nichtGelesen: [], ...mehr });
    expect(entscheidungKarte(E([e({ meine: true }), e({ meine: true, vorbei: true, dringend: true }), e({})]))).toMatchObject({ zahl: 3, wort: "offen", zeile: "2 davon bei dir, 1 überfällig." });
    expect(entscheidungKarte(E([e({ dringend: true }), e({ dringend: true }), e({})]))).toMatchObject({ zahl: 3, zeile: "2 davon in den nächsten 24 Stunden." });   // rien à elle : cela ne se dit pas « 0 »
    expect(entscheidungKarte(E([e({ meine: true, dringend: true })]))).toMatchObject({ zahl: 1, zeile: "Bei dir, in den nächsten 24 Stunden." });
    expect(entscheidungKarte(E([e({ meine: true, dringend: true }), e({ meine: true, dringend: true })]))).toMatchObject({ zahl: 2, zeile: "Alle bei dir, alle in den nächsten 24 Stunden." });
    expect(entscheidungKarte(E([e({}), e({})]))).toMatchObject({ zahl: 2, zeile: "Dir selbst ist nichts zugeteilt." });
    expect([entscheidungKarte(E([])), entscheidungKarte(undefined), entscheidungKarte(E([e({})], { vorlaeufig: true }))]).toEqual([null, null, null]);
    expect(entscheidungKarte(E([], { nichtGelesen: ["Wochenplan"] }))).toMatchObject({ zahl: null, stand: "ungelesen", zeile: "Nicht gelesen: Wochenplan" });
    expect(entscheidungKarte(null)).toMatchObject({ zahl: null, stand: "ungelesen" });
  });
  it("fait seul : le nombre du compte rendu de la Lage ; rien de lisible ou rien à dire : pas de carte", () => {
    const b = berichtSicht(berichtVon(autopilotProbe(), { jetzt: JETZT_AP })), k = berichtKarte(b);
    expect(b.zahl.allein).toBeGreaterThan(0); expect(k).toMatchObject({ ueber: "Heute allein erledigt", zahl: b.zahl.allein, wort: b.zahl.allein === 1 ? "Schritt" : "Schritte" }); expect(k.zeile).toMatch(/angekündigt/);
    const nur = (zahl, gruppen = [], fristen = null) => berichtKarte({ zahl: { allein: 0, nachJa: 0, angekuendigt: 0, zurueck: 0, fehler: 0, ...zahl }, gruppen }, { fristen, jetzt: JETZT });
    expect([berichtKarte(null), nur({}), nur({ nachJa: 2 })]).toEqual([null, null, null]);
    expect(nur({ angekuendigt: 1 }, [], [um("20:00")])).toMatchObject({ ueber: "Angekündigt", zahl: 1, wort: "Schritt", zeile: fest("Einspruch bis 20:00 Uhr.") });
    expect(nur({ allein: 3, angekuendigt: 1 }, [], [um("20:00")]).zeile).toBe(fest("1 ist angekündigt, Einspruch bis 20:00 Uhr."));
    expect(nur({ angekuendigt: 1 }, [{ k: "angekuendigt", zeilen: [{ bis: "20:00 Uhr" }] }]).zeile).toBe("Einspruch ist noch möglich.");   // l'instant n'est pas lu : une heure sans son jour ne se répète pas
    expect(nur({ fehler: 1 }, [{ k: "fehler", zeilen: [{ um: "14:05 Uhr", name: "Erinnerung senden" }] }])).toMatchObject({ ueber: "Heute nicht gelungen", zahl: 1, zeile: "14:05 Uhr · Erinnerung senden" });
  });
  it("jusqu'à quand dire non : avant, l'heure, avec son jour ; après, jamais une heure passée", () => {
    const heute = um("21:45"), morgen = um("21:45", "2026-12-25"), jetzt = (t) => um(t);
    expect(einspruchSatz([heute], jetzt("21:44"))).toBe(fest("Einspruch bis 21:45 Uhr."));
    expect([einspruchSatz([heute], jetzt("21:45")), einspruchSatz([heute], jetzt("21:46"))]).toEqual(["Frist vorbei.", "Frist vorbei."]);   // la fin exacte aussi, comme au serveur (spuren.js)
    expect(einspruchSatz([morgen], jetzt("21:46"))).toBe(fest("Einspruch bis morgen, 21:45 Uhr."));                                                // une Frist de 24 heures, lue une minute après son heure
    expect(einspruchSatz([um("09:00", "2027-01-04")], jetzt("21:46"))).toBe(fest("Einspruch bis 04.01.2027, 09:00 Uhr."));
    expect([einspruchSatz([heute, heute], jetzt("20:00")), einspruchSatz([heute, morgen], jetzt("20:00")), einspruchSatz([heute, morgen], jetzt("21:46"))]).toEqual(["Einspruch bis 21:45 Uhr.", "Einspruch ist noch möglich.", "Einspruch bis morgen, 21:45 Uhr."].map(fest));
    expect([einspruchSatz([null], jetzt("21:46")), einspruchSatz([heute, null], jetzt("21:46")), einspruchSatz(null, jetzt("21:46"))]).toEqual(Array(3).fill("Einspruch ist noch möglich."));   // la fin n'est pas lue
  });
  it("les instants viennent des mêmes lignes que le compte rendu : un par pas annoncé, dans son ordre, sans une lecture de plus", async () => {
    let n = 0; const welt = autopilotProbe(), L = leserMitFristen({ netzVerlauf: async () => { n += 1; return welt.netzVerlauf; }, auftraege: async () => { n += 1; return welt.auftraege; } });
    const roh = await berichtLesen({ profil: "chefin", jetzt: JETZT_AP, leser: L.leser, leitung: true }), fristen = L.fristen(JETZT_AP), uhr = (t) => `${uhrVon(t)} Uhr`;
    expect(n).toBe(2); expect(roh.angekuendigt.length).toBeGreaterThan(1); expect(roh.angekuendigt.map((z) => z.bis)).toEqual(fristen.map(uhr));
    expect(ersteFrist(fristen)).toBe(Math.min(...fristen)); expect(fristen.every((t) => t > JETZT_AP)).toBe(true); expect([ersteFrist([]), ersteFrist([null]), ersteFrist(null)]).toEqual([null, null, null]);
    const nachts = fristen[0] - 12 * 3600000, blatt = mitTag(roh, fristen, nachts), zeile = berichtSicht(blatt).gruppen.find((g) => g.k === "angekuendigt").zeilen[0];   // la feuille ouverte dit la même heure que la carte
    expect(zeile.bis).toBe(wannWort(fristen[0], nachts)); expect(blatt.angekuendigt.map((z) => z.id)).toEqual(roh.angekuendigt.map((z) => z.id)); expect([mitTag(roh, [], nachts), mitTag(null, [], nachts)]).toEqual([roh, null]);
    const spaeter = Math.max(...fristen); expect(L.fristen(spaeter)).toEqual([]); expect(berichtVon(welt, { jetzt: spaeter }).angekuendigt).toEqual([]);   // passée : le compte rendu ne l'annonce plus, relire suffit
    const zu = leserMitFristen({ netzVerlauf: async () => null, auftraege: async () => null }); expect(berichtSicht(await berichtLesen({ profil: "chefin", jetzt: JETZT_AP, leser: zu.leser, leitung: true }))).toBe(null); expect(zu.fristen(JETZT_AP)).toEqual([]);
  });
  it("les décisions du calcul partagé : en route, pas lu", () => {
    const o = { profil: "chefin", jetzt: JETZT, geld: true };
    expect(entscheidungStand({ FAELLE: null, rechnet: true }, o).stand).toBe("laedt"); expect(entscheidungStand({ FAELLE: null, rechnet: false }, o)).toEqual({ stand: "nicht", wert: null }); expect(entscheidungStand(null, o).stand).toBe("laedt");
    expect(entscheidungStand({ FAELLE: { faelle: [], nichtGelesen: [] }, DRAN: null, rechnet: false }, o)).toMatchObject({ stand: "da", wert: { offen: [] } });
  });
});

describe("④ l'onglet entier", () => {
  const da = (wert, um = JETZT) => ({ stand: "da", wert, um }), P = { gelesen: true, zahl: { bereit: 3 }, satz: "Für morgen liegen 3 Ersatzpläne bereit." }, plan = da({ karte: karte(V()) }), nacht = da({ probe: P });
  it("le nombre de l'onglet = les propositions montrées avec un nombre", () => {
    const b = smartBild({ plan, nacht, entscheidungen: da({ offen: [{ meine: true }], nichtGelesen: [] }) });
    expect(b.zahl).toBe(3); expect(b.karten.map((k) => k.id)).toEqual(["nacht", "entscheidungen"]); expect(b.nacht.um).toBe("18:42");
    expect(smartBild({ plan: da({ karte: karte(V(null)) }), nacht }).zahl).toBe(1);   // « Dein Plan ist der beste » n'est pas une proposition
  });
  it("une pièce calcule encore : aucun nombre, et c'est dit ; aucune pièce : rien, jamais 0", () => {
    const b = smartBild({ plan: { stand: "laedt", wert: null, um: null }, nacht }); expect([b.zahl, b.laedt, b.nacht.art, b.nacht.satz, b.nacht.zahl]).toEqual([null, true, "laedt", "Die Woche wird gerechnet …", null]);
    expect(smartBild({})).toEqual({ nacht: null, karten: [], zahl: null, laedt: false });
    expect(smartBild({ plan: { stand: "nicht", wert: null, um: JETZT } }).nacht).toMatchObject({ art: "nicht", satz: "Nicht gelesen: Wochenplan", zahl: null });
  });
  it("un pas annoncé se dit d'après l'heure de l'écran, pas d'après celle de la lecture", () => {
    const bericht = da({ sicht: { zahl: { allein: 0, nachJa: 0, angekuendigt: 1, zurueck: 0, fehler: 0 }, gruppen: [] }, fristen: [um("21:45")] }, um("21:40")), zeile = (t) => smartBild({ bericht }, { jetzt: um(t) }).karten[0].zeile;
    expect([zeile("21:40"), zeile("21:46")]).toEqual([fest("Einspruch bis 21:45 Uhr."), "Frist vorbei."]);
  });
});

describe("⑤ la mémoire de la session", () => {
  let uhr = 0; const jetzt = () => uhr, O = (mehr = {}) => ({ wer: "a", profil: "chefin", plan: "p1", ...mehr }); let halte = () => {}; afterEach(() => { halte(); halte = () => {}; });
  const teil = (id, mehr = {}) => { const t = { id, an: () => true, n: 0, async holen() { t.n += 1; return { nr: t.n }; }, ...mehr }; return t; };
  it("l'une après l'autre ; tant qu'une manque, elle est « laedt » ; clé éteinte : absente", async () => {
    uhr = 1000; const folge = [], a = teil("a", { async holen() { folge.push("a an"); await null; folge.push("a aus"); return { ok: 1 }; } }), b = teil("b", { async holen() { folge.push("b an"); return null; } }), c = teil("c", { an: () => false });
    const s = smartStandNeu({ teile: [a, b, c], lebende: [], uhr: jetzt }), lauf = s.holen(O());
    expect(Object.fromEntries(Object.entries(s.stand().teile).map(([k, x]) => [k, x.stand]))).toEqual({ a: "laedt", b: "laedt" });
    await lauf; expect(folge).toEqual(["a an", "a aus", "b an"]); expect(s.stand().teile.a).toMatchObject({ stand: "da", wert: { ok: 1 }, um: 1000 }); expect(s.stand().teile.b).toMatchObject({ stand: "nicht", wert: null });
  });
  it("refait si c'est vieux, ou si le plan a changé (pas à chaque Kasten) ; sinon non", async () => {
    uhr = 0; const p = teil("plan", { vomPlan: true }), r = teil("ruhig"), s = smartStandNeu({ teile: [p, r], lebende: [], uhr: jetzt }); await s.holen(O()); await s.holen(O()); expect([p.n, r.n]).toEqual([1, 1]);
    uhr = RUHE_MS - 1; await s.holen(O({ plan: "p2" })); expect([p.n, r.n]).toEqual([1, 1]);
    uhr = RUHE_MS; await s.holen(O({ plan: "p2" })); expect([p.n, r.n]).toEqual([2, 1]);
    uhr = RUHE_MS + FRISCH_MS; await s.holen(O({ plan: "p2" })); expect([p.n, r.n]).toEqual([3, 2]);
    s.vergessen(); expect(s.stand().teile).toMatchObject({ plan: { stand: "laedt", wert: null, um: null }, ruhig: { stand: "da" } }); expect(nochGueltig(s.stand().teile, { plan: "p2", jetzt: uhr })).toEqual({});   // prise : ailleurs, plus aucun nombre
    await s.nochmal(["plan"]); expect(p.n).toBe(4); expect(s.stand().teile.plan.stand).toBe("da");
  });
  it("le calcul part du plan de maintenant : le dépôt est remis à jour une fois par passage ; pas relu : le plan de la coque passe à la main", async () => {
    uhr = 0; const w = [], halt = { holen: async ({ weeks }) => { w.push(weeks); return {}; } }, zieh = [], p2 = ["p2"]; let da = true;
    const s = smartStandNeu({ teile: [teil("a", halt), teil("plan", { vomPlan: true, ...halt }), teil("nacht", { vomPlan: true, ...halt })], lebende: [], uhr: jetzt, nachziehen: async (p) => { zieh.push(p); return da ? null : p; } });
    await s.holen(O({ plan: p2 })); expect(zieh).toEqual([p2]); expect(w).toEqual([null, null, null]);
    da = false; uhr = FRISCH_MS; await s.holen(O({ plan: p2 })); expect(zieh).toHaveLength(2); expect(w.slice(3)).toEqual([null, p2, p2]);
  });
  it("une Frist passe : relu tout de suite, même frais ; avant, non ; ailleurs, plus aucun nombre", async () => {
    uhr = 0; const t = { id: "bericht", an: () => true, n: 0, async holen() { t.n += 1; return { nr: t.n, bis: t.n === 1 ? 1000 : null }; } }, s = smartStandNeu({ teile: [t], lebende: [], uhr: jetzt }); await s.holen(O());
    expect(naechsteFrist(s.stand().teile)).toBe(1000); expect([naechsteFrist({}), naechsteFrist(null), naechsteFrist({ a: { wert: null }, b: { wert: { bis: 5 } }, c: { wert: { bis: 3 } } })]).toEqual([null, null, 3]);
    uhr = 999; await s.holen(O()); expect(t.n).toBe(1); expect(nochGueltig(s.stand().teile, { plan: "p1", jetzt: uhr })).toBe(s.stand().teile);
    uhr = 1000; expect(nochGueltig(s.stand().teile, { plan: "p1", jetzt: uhr })).toEqual({}); await s.holen(O()); expect(t.n).toBe(2);
    await s.holen(O()); expect(t.n).toBe(2); expect(naechsteFrist(s.stand().teile)).toBe(null);   // plus rien n'est annoncé : aucune boucle
  });
  it("la fenêtre du Wochenplan demande le plan seul : une fois tant qu'il vaut ; le reste est dit manquant, donc ailleurs aucun nombre ; l'onglet le complète sans refaire le plan", async () => {
    uhr = 0; let gefolgt = 0; const p = teil("plan", { vomPlan: true }), b = teil("bericht"), e = { id: "entscheidungen", an: () => true, folgen: async () => { gefolgt += 1; return () => {}; } }, s = smartStandNeu({ teile: [b, p], lebende: [e], uhr: jetzt }); halte = s.abonnieren(() => {});
    const N = (mehr) => O({ nur: ["plan"], frisch: STILL_MS, ...mehr }); await s.holen(N()); await s.holen(N()); expect([p.n, b.n, gefolgt]).toEqual([1, 0, 0]);
    expect(s.stand().teile).toMatchObject({ plan: { stand: "da" }, bericht: { stand: "laedt" }, entscheidungen: { stand: "laedt" } }); expect(nochGueltig(s.stand().teile, { plan: "p1", jetzt: 0 })).toEqual({});
    await s.holen(O()); await null; expect([p.n, b.n, gefolgt]).toEqual([1, 1, 1]);
    uhr = RUHE_MS; const lauf = s.holen(N({ plan: "p2" })); expect(s.stand().teile.plan).toMatchObject({ stand: "laedt", wert: null }); await lauf; expect([p.n, b.n]).toEqual([2, 1]);
  });
  it("un autre compte n'hérite de rien, même si l'ancien calcul finit après", async () => {
    let los; const warte = new Promise((ok) => { los = ok; }), t = teil("plan", { async holen({ wer }) { if (wer === "a") await warte; return { wer }; } }), s = smartStandNeu({ teile: [t], lebende: [], uhr: jetzt });
    const eins = s.holen(O()); s.holen(O({ wer: "b" })); expect(s.stand().wer).toBe("b"); los(); await eins; expect(s.stand().teile.plan.wert).toEqual({ wer: "b" });
    expect(s.holen({ wer: "", profil: "" })).toBe(null);
  });
  it("hors de l'onglet : seulement ce qui vaut encore en entier ; le plan a changé, une heure a passé, une pièce manque : rien", () => {
    const x = (mehr = {}) => ({ stand: "da", wert: {}, um: 0, plan: "p1", ...mehr }), t = { plan: x(), bericht: x({ plan: "alt" }) };
    expect(nochGueltig(t, { plan: "p1", jetzt: 1000 })).toBe(t);
    for (const [teile, o] of [[t, { plan: "p2", jetzt: 1000 }], [t, { plan: "p1", jetzt: STILL_MS }], [{ ...t, nacht: { stand: "laedt", wert: null, um: null } }, { plan: "p1", jetzt: 1000 }], [{}, { plan: "p1", jetzt: 0 }], [null, { jetzt: 0 }]]) expect(nochGueltig(teile, o)).toEqual({});
  });
  it("les décisions vivent tant que l'onglet est là ; un droit retiré les enlève", async () => {
    const ruhe = () => new Promise((ok) => { setTimeout(ok, 0); }); let darf = true, melde = null, zu = 0; const e = { id: "entscheidungen", an: () => darf, folgen: async (o) => { melde = o.melde; return () => { zu += 1; }; } }, s = smartStandNeu({ teile: [], lebende: [e], uhr: jetzt });
    halte = s.abonnieren(() => {}); await s.holen(O()); await ruhe(); expect(s.stand().teile.entscheidungen.stand).toBe("laedt");
    melde({ stand: "da", wert: { offen: [] } }); expect(s.stand().teile.entscheidungen).toMatchObject({ stand: "da" });
    s.still(); await ruhe(); expect(zu).toBe(1); expect(s.stand().teile.entscheidungen).toMatchObject({ stand: "da" });   // quitté : plus rien ne suit, la valeur reste
    await s.holen(O()); expect(s.stand().teile.entscheidungen.stand).toBe("da");   // rouvert : l'ancienne valeur, pas un « Wird gerechnet »
    await ruhe(); darf = false; await s.holen(O()); expect(s.stand().teile).toEqual({}); await ruhe(); expect(zu).toBe(2);
  });
});
