// ============================================================
//  SIMKERN 1222 · PAQUET 2 — les heures de la chaîne, les 117 signaux, les ~700 Abläufe, l'entreprise entière, la crise.
//  Même semaine à la main (_woche.js) : une Schicht = 900 min sans la Pause, la semaine = 3600.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import KATALOG from "../../../../lesen/ablaeufeKatalog1217.gen.json";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { netMinutes } from "../../../../../../lib/lohn.js";   // la durée nette de la chaîne ; aucun Lohn n'est calculé ici
import { SIGNALE as HEUTE } from "../../../../../signale1216/signalPlan.js";
import { rechnen, signalVerzeichnis, ablaufVerzeichnis, SIGNALE } from "../index.js";
import { WIRKUNG_117 } from "../signale117.js";
import { firmaRechnen } from "../firma.js";
import { kriseRechnen, kriseVerfolgen, dreiPlaene, restText } from "../krise.js";
import { aktionenNachspielen } from "../nachspielen.js";
import { reglerRechnen } from "../regler.js";
import { nettoMinuten } from "../lage.js";
import { voll, bloecke, kasten, KARTE, MO, DI, MI, DO, FR, NORD_MO, NORD_DI, SUED, WEST, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const E = (mehr = {}) => ({ stand: voll(), heute: MO, katalog: KATALOG, ...mehr });
const R = (e, mehr = {}, opt = {}) => rechnen(E(mehr), e, opt);
const FELD = { personId: "p1", von: MO, ab: MO, schichtIds: [SUED], schichtId: SUED, baustelle: "Süd", fahrzeugId: "F1", hausId: "H1", name: "Funkgerät" };
const mitBloecken = (l) => { const s = voll(); s.weeks = [{ ...s.weeks[0], blocks: l }]; return s; };

describe("① les heures sont celles de la chaîne (sans la Pause)", () => {
  it.each([["22:00", "06:00", 450], ["06:00", "12:00", 360], ["06:00", "15:00", 510], ["06:00", "15:30", 525], ["08:00", "18:00", 540]])("%s–%s = %i min, comme netMinutes", (von, bis, min) => {
    const a = berlinMinuten(MO, von), b = berlinMinuten(bis < von ? DI : MO, bis);
    expect([nettoMinuten({ von: a, bis: b }), netMinutes(von, bis, MO)]).toEqual([min, min]);
  });
  it("aucun texte ne porte plus une durée avec Pause (16 Std. pour deux fois 8)", () => {
    const o = R([{ art: "krank", personId: "p1", von: MO, bis: MO }]).optionen;
    expect(o[0].stunden.gerettet).toBe("15 Std.");
    expect(o[0].warum[0]).toBe("15 Std. werden frei.");
    expect(JSON.stringify(o)).not.toMatch(/\b(16|32|48) Std\./);
  });
  it("l'enveloppe du LV est comptée dans la même heure : 20 Std. − 15 Std. = 5 Std.", () => {
    const o = R([{ art: "krank", personId: "p1", von: DO, bis: DO }], { huellen: { West: { restMinuten: 1200, quelle: "LV" } } }).optionen[0];
    expect(o.effekte.find((x) => x.art === "LV_HUELLE")).toMatchObject({ minuten: 900, text: "Im Leistungsverzeichnis: 20 Std. übrig, danach 5 Std." });
  });
});

describe("② les 117 signaux d'aujourd'hui", () => {
  it("la table ne nomme que des signaux qui existent ; le Verzeichnis les porte tous, chacun une fois", () => {
    const typen = new Set(HEUTE.map((s) => s.typ)), v = signalVerzeichnis(), codes = v.map((x) => x.code);
    for (const t of Object.keys(WIRKUNG_117)) { expect(typen.has(t), t).toBe(true); expect(SIGNALE[t], `${t} : déjà dans les 46`).toBeUndefined(); }
    expect(HEUTE).toHaveLength(117);
    expect([codes.length, new Set([...typen, ...Object.keys(SIGNALE)]).size]).toEqual([new Set(codes).size, codes.length]);
  });
  it.each(HEUTE.map((s) => s.typ))("%s : calculé, ou dit", (code) => {
    const z = signalVerzeichnis().find((x) => x.code === code), r = R([{ art: "signal", code, ...FELD, ...(z.art === "fuehrerschein_ab" ? { personId: "p3" } : {}), ...(z.art === "plan_aenderung" ? { von: "06:00", bis: "14:00", faelltAus: true } : {}) }]);
    expect([r.abgelehnt, r.ereignisse.length, r.ereignisse[0].wirkt]).toEqual([[], 1, !!z.art]);
    expect(r.ereignisse[0].satz).not.toMatch(/undefined|null/);
    if (!z.art) expect(r.summe.minuten).toBe(0);
    if (z.art === "stunden_offen") expect(r.summe.minuten).toBe(900);
  });
  it("à la main : Panne F1 = Süd (900, maillon 4) ; Krankmeldung = la semaine de p1 (2700, maillon 3) ; Posten ohne Lösung = maillon 2", () => {
    const k = (code) => R([{ art: "signal", code, ...FELD }]).kette.map((g) => g.minuten);
    expect([k("fz_panne"), k("krankmeldung_neu"), k("team_posten_ohne_loesung")]).toEqual([[0, 0, 0, 900, 0, 0, 0], [0, 0, 2700, 0, 0, 0, 0], [0, 900, 0, 0, 0, 0, 0]]);
  });
  it("les champs à choisir : des objets de l'app, jamais un maillon", () => {
    const erlaubt = ["personId", "von", "ab", "fahrzeugId", "hausId", "schichtId", "schichtIds", "baustelle", "name"];
    for (const z of [...signalVerzeichnis(), ...ablaufVerzeichnis(KATALOG)]) for (const f of z.felder) expect(erlaubt, `${z.code || z.ablaufId}: ${f}`).toContain(f);
  });
  it("il manque un choix : refusé, et dit lequel", () => expect(R([{ art: "signal", code: "fz_panne" }]).abgelehnt[0].grund).toBe("Es fehlt: das Fahrzeug."));
});

describe("③ les Abläufe du catalogue d'aujourd'hui", () => {
  const V = ablaufVerzeichnis(KATALOG);
  it("chaque ligne du catalogue est jouable ou le dit ; Lohn et Lexoffice jamais", () => {
    expect(V).toHaveLength(KATALOG.ablaeufe.length);
    const alle = R(V.map((a) => ({ art: "ablauf", ablaufId: a.ablaufId })));   // sans aucun choix : rien n'est deviné
    expect(alle.summe.minuten).toBe(0);
    expect(alle.ereignisse.length + alle.abgelehnt.length).toBe(V.length);
    expect(alle.abgelehnt.every((x) => /^Es fehlt/.test(x.grund))).toBe(true);
    const nie = V.filter((a) => a.weg === "nie");
    expect(V.filter((a) => a.profil === "lohn").every((a) => a.weg === "nie")).toBe(true);
    expect(R(nie.map((a) => ({ art: "ablauf", ablaufId: a.ablaufId, ...FELD }))).summe.minuten).toBe(0);
  });
  it("« ereignis » : le signal de l'Ablauf décide ; « schichten » : la Schicht choisie pend à la place de son profil", () => {
    const e = V.filter((a) => a.weg === "ereignis"), s = V.filter((a) => a.weg === "schichten");
    expect([e.length > 25, s.length > 200]).toEqual([true, true]);
    for (const a of s) expect([a.ablaufId, R([{ art: "ablauf", ablaufId: a.ablaufId, schichtIds: [SUED] }]).summe.minuten]).toEqual([a.ablaufId, 900]);
    for (const a of e) expect([a.ablaufId, R([{ art: "ablauf", ablaufId: a.ablaufId, ...FELD, ...(a.art === "fuehrerschein_ab" ? { personId: "p3" } : {}) }]).abgelehnt]).toEqual([a.ablaufId, []]);
  });
  it("un id d'hier (passage) trouve sa ligne d'aujourd'hui ; sans catalogue, un id inconnu est refusé", () => {
    // 26.12. : la table nomme aussi les ids d'hier qui n'ont PLUS de ligne aujourd'hui (`nach: null`, avec la raison) ; depuis le Zug 64 le premier est de ceux-là (bestaetigung_roh)
    const paare = Object.entries(KATALOG.passage), mit = paare.filter(([, p]) => p.nach), ohne = paare.filter(([, p]) => !p.nach), [alt, z] = mit[0];
    expect([mit.length > 400, ohne.length > 0, ohne.every(([, p]) => !!p.grund)]).toEqual([true, true, true]);
    const nein = R(ohne.map(([id]) => ({ art: "ablauf", ablaufId: id }))); expect([nein.ereignisse.length, nein.summe.minuten]).toEqual([0, 0]); expect(nein.abgelehnt).toHaveLength(ohne.length);
    expect(nein.abgelehnt.every((x) => /kennt die App nicht/.test(x.grund))).toBe(true);
    const a = R([{ art: "ablauf", ablaufId: alt }]).ereignisse[0], b = R([{ art: "ablauf", ablaufId: z.nach }]).ereignisse[0];
    expect([a.titel, a.satz]).toEqual([b.titel, b.satz]);
    expect(R([{ art: "ablauf", ablaufId: z.nach }], { katalog: null }).abgelehnt[0].grund).toMatch(/kennt die App nicht/);
  });
});

describe("④ l'entreprise entière en un calcul", () => {
  const offen = (name, tag) => kasten(name, [[tag, "06:00-14:00"]], [["SIPO", null], ["SAKRA", "p6"]]);
  it("tout est tenu : « ja », aucune Baustelle ouverte", () => {
    const f = firmaRechnen(E());
    expect([f.antwort, f.satz, f.plan, f.engpaesse, f.doppelt]).toEqual(["ja", "Die Woche geht ab jetzt auf: 60 Std. sind besetzt.", null, [], []]);
    expect(f.baustellen.map((b) => [b.baustelle, b.minuten, b.zustand])).toEqual([["Nord", 1800, "gut"], ["Süd", 900, "gut"], ["West", 900, "gut"]]);
  });
  it("une place vide vendredi : « ja_mit_plan » ; le plan est rejoué par le même juge", () => {
    const f = firmaRechnen(E({ stand: mitBloecken([...bloecke(), offen("Ost", 4)]) }));
    expect([f.antwort, f.heute.minutenOffen, f.danach.minutenOffen]).toEqual(["ja_mit_plan", 900, 0]);
    expect(f.baustellen[0]).toMatchObject({ baustelle: "Ost", offenHeute: 900, offenDanach: 0, zustand: "loesbar" });
  });
  it("une seule personne libre pour deux Baustellen au même moment : elle n'est comptée qu'une fois", () => {
    // vendredi, deux Baustellen cherchent un SIPO ; p1, p3 et p5 sont absents : il ne reste que p7
    const weg = ["p1", "p3", "p5"].map((id, i) => ({ id: `a${i}`, typ: "urlaub", status: "genehmigt", mitarbeiterId: id, maId: id, von: FR, bis: FR }));
    const l = [...bloecke(), kasten("Ost", [[4, "06:00-14:00"]], [["SIPO", null]], [{ funktion: "SIPO", anzahl: 1 }]), kasten("Mitte", [[4, "06:00-14:00"]], [["SIPO", null]], [{ funktion: "SIPO", anzahl: 1 }])];
    const f = firmaRechnen(E({ stand: { ...mitBloecken(l), antraege: weg } }));
    expect([f.antwort, f.heute.minutenOffen, f.danach.minutenOffen, f.plan.minutenGerettet]).toEqual(["nein", 900, 450, 450]);
    expect(f.engpaesse).toEqual([{ art: "person", minuten: 450, schichten: 1, text: "Personen fehlen: 7,5 Std. in 1 Schicht.", profil: "einsatzleiter" }]);
    expect(new Set(f.plan.schritte.map((s) => s.personId))).toEqual(new Set(["p7"]));
  });
  it("personne + véhicule + maison ensemble : la somme des Engpässe est le reste ouvert, à la minute", () => {
    const f = firmaRechnen(E(), { ereignisse: [{ art: "panne", fahrzeugId: "F1" }, { art: "panne", fahrzeugId: "F2" }, ...["p1", "p3", "p5", "p7"].map((personId) => ({ art: "krank", personId, von: DO, bis: DO }))] });
    expect([f.antwort, f.danach.minutenOffen]).toEqual(["nein", 1800]);
    expect(f.engpaesse.map((x) => [x.art, x.minuten]).sort()).toEqual([["fahrzeug", 900], ["person", 900]]);
  });
  it("la même personne inscrite sur deux Baustellen au même moment est nommée par son id", () => {
    const f = firmaRechnen(E({ stand: mitBloecken([...bloecke(), kasten("Ost", [[2, "08:00-16:00"]], [["SIPO", "p3"]], [{ funktion: "SIPO", anzahl: 1 }])]) }));
    expect(f.doppelt).toEqual([{ personId: "p3", schichtIds: [SUED, "KW52-2026|3|2"] }]);
    expect(f.antwort).not.toBe("ja");
  });
  it("Wochenplan absent : « unklar », aucun chiffre", () => expect(firmaRechnen({ stand: null, heute: MO })).toMatchObject({ gelesen: false, antwort: "unklar", heute: null, baustellen: [] }));
});

describe("⑤ la crise réelle", () => {
  const jetzt = berlinMinuten(MO, "16:40"), K = (mehr = {}) => kriseRechnen(E({ jetzt, ...mehr }), [{ art: "krank", personId: "p1", von: MO }]);
  it("l'état, le temps qui reste avant chaque Schicht, la plus proche d'abord", () => {
    const k = K();
    expect(k.fristen.map((f) => [f.schichtId, f.restText, f.stufe])).toEqual([[NORD_MO, "noch 5 Std. 20 Min.", "heute"], [NORD_DI, "noch 1 Tag 5 Std.", "zeit"], [WEST, "noch 2 Tage 13 Std.", "zeit"]]);
    expect(k.satz).toBe("3 Schichten sind in Gefahr, zusammen 45 Std. Die nächste: „Nord“, noch 5 Std. 20 Min.");
    expect(k.ohneHandeln).toEqual({ minuten: 2700, text: "Ohne Handeln gehen 45 Std. verloren." });
  });
  it("trois cases ; une case sans plan propre donne sa raison, jamais une copie", () => {
    const k = K(), da = k.plaene.filter((p) => !p.fehlt);
    expect(k.plaene.map((p) => p.key)).toEqual(["bester", "sicher", "einfach"]);
    expect(new Set(da.map((p) => p.option.id)).size).toBe(da.length);
    for (const p of k.plaene) expect(p.fehlt ? p.grund.length > 10 : p.vergleich.schritte > 0).toBe(true);
    const o = (id, minutenGerettet, minutenSicher, n) => ({ id, minutenGerettet, minutenSicher, stunden: {}, schritte: [], aktionen: Array(n).fill({}), handarbeit: [] });
    expect(dreiPlaene([o("a", 900, 0, 5), o("b", 900, 450, 6), o("c", 450, 0, 1)]).map((p) => p.option.id)).toEqual(["a", "b", "c"]);
    expect(dreiPlaene([]).every((p) => p.fehlt)).toBe(true);
  });
  it("une Schicht en cours : « hat schon begonnen » ; finie : elle n'est plus une Frist", () => {
    // la règle de l'horloge : la nuit commencée finit normalement, la première Frist est celle du lendemain ; nommée exprès, elle s'ouvre
    expect(K({ jetzt: berlinMinuten(MO, "23:00") }).fristen[0]).toMatchObject({ schichtId: NORD_DI, stufe: "heute" });
    expect(kriseRechnen(E({ jetzt: berlinMinuten(MO, "23:00") }), [{ art: "ausfall", personId: "p1", von: MO, bis: MO, schichtId: NORD_MO }]).fristen[0]).toMatchObject({ schichtId: NORD_MO, restMinuten: 0, restText: "hat schon begonnen", stufe: "laeuft" });
    expect(K({ jetzt: berlinMinuten(MI, "10:00") }).fristen.map((f) => f.schichtId)).toEqual([WEST]);
    expect([restText(59), restText(60), restText(1500)]).toEqual(["noch 59 Min.", "noch 1 Std.", "noch 1 Tag 1 Std."]);
  });
  it("le suivi relit l'app : rien fait, puis fait ; ce que l'app ne range pas n'est jamais « erledigt »", () => {
    const k = K(), plan = k.plaene[0], ersatz = plan.option.aktionen.filter((a) => a.art === "plan.ersatz").length;
    expect(kriseVerfolgen(plan, voll(), { heute: MO })).toMatchObject({ erledigt: 0 });
    const danach = aktionenNachspielen(voll(), plan.option.aktionen, { heute: MO }).stand, v = kriseVerfolgen(plan, danach, { heute: MO });
    expect(v.erledigt).toBe(ersatz);
    expect(v.zeilen.find((z) => z.art === "plan.senden").stand).toBe("nicht_gelesen");
    expect(v.satz).toBe(`${ersatz} von ${ersatz + 1} Schritten erledigt, 1 hier nicht lesbar.`);
  });
  it("Arbeitsunfall : l'alarme est dans la crise", () => expect(kriseRechnen(E({ jetzt }), [{ art: "unfall", personId: "p2" }]).alarm.profil).toBe("chefin"));
});

describe("⑥ un réglage ne « gagne » jamais d'heures par lui-même", () => {
  const regler = { id: "soll.glied.3", name: "Ziel Bestätigt", wirktAuf: ["g3"] };
  it("Ziel plus haut : ce qu'il demande est dit, aucune heure perdue ni gagnée n'est affichée", async () => {
    const r = await reglerRechnen(regler, 90, { wirkung: async () => ({ berechenbar: true, satz: "S", saetze: ["S"], stunden: { differenz: 12, sinn: "ziel", art: "gerechnet" } }) });
    expect([r.summe, r.kette, r.hinweisStunden]).toEqual([null, null, { sinn: "ziel", minuten: 720, text: "Das Ziel verlangt 12 Std. mehr" }]);
    expect(r.marken[0]).toEqual({ an: "g3", zustand: "achtung", text: "Das Ziel verlangt 12 Std. mehr" });
  });
  it("Frist plus courte : « früher bemerkt »", async () => {
    const r = await reglerRechnen(regler, 2, { wirkung: async () => ({ berechenbar: true, satz: "S", stunden: { differenz: 8, sinn: "frueher_bemerkt", art: "gemessen" } }) });
    expect(r.hinweisStunden.text).toBe("8 Std. früher bemerkt");
  });
});

describe("⑦ un permis non saisi n'est pas un permis périmé", () => {
  const mit = (fuehrerscheine) => rechnen({ stand: voll({ fuehrerscheine }), heute: MO }, []);
  const sued = (r) => r.woche.find((s) => s.schichtId === SUED);
  const schein = { nummer: "N", klassen: ["B"], gueltigBis: "2030-01-01" }, alt = { ...schein, gueltigBis: "2020-01-01" };
  it("aucune fiche, ou une fiche sans numéro : la Schicht tient, à confirmer ; tous périmés : elle tombe", () => {
    for (const f of [{}, null, { p3: { klassen: ["B"] } }]) expect([sued(mit(f)).minutenOffen, sued(mit(f)).zustand]).toEqual([0, "zu_bestaetigen"]);
    expect(sued(mit({ p3: schein })).minutenOffen).toBe(0);
    expect(sued(mit({ p3: alt, p4: alt })).minutenOffen).toBe(900);
  });
});
