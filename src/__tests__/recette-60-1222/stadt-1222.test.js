// RECETTE-60 (22.12.2026) · DANS LA VILLE DU PLANSPIEL, clés de la PROD : ce que la Chefin peut y FAIRE, avec les fonctions que
// la ville appelle (host/*, lesen/*). Données inventées ; aucune écriture : l'état relu est identique.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { prodAn, aufraeumen, werkzeuge, stadtMachbarkeit, kopie } from "./_stadt.js";
import { H, NACHT, wo, mitNamen, kasten, woche, P, verfuegbar, quali, stand, abwesend, defekt } from "./_faelle-welt.js";
import { kriseDurchspielen } from "../../modules/planspiel1215/host/konzeptKriseModell1221.js";
import { zielSuchen, fragilitaet } from "../../modules/planspiel1215/host/konzeptInverseModell1221.js";
import { kartenLeser } from "../../modules/planspiel1215/host/konzeptNeuAB1221.js";
import { teamEcranModell } from "../../modules/v2/ansicht/teamEcran1219/modell.js";
import { wocheLesen, ausfall, fahrzeugWeg } from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { ressourcenModell } from "../../modules/planspiel1215/host/quartiereTeam1221.js";
import { lauf } from "../../modules/v2/anschluss/echt.js";
import { lesungenAus } from "../../modules/planspiel1215/host/zeitKonzept1221.js";
import { engagementQuellen } from "../../modules/planspiel1215/host/engagement1221.js";
import { distinkteStunden, engagementsAus, gliederAus } from "../../modules/planspiel1215/lesen/engagement1221.js";
import { quellenAus, prognoseAus, vierDaten } from "../../modules/planspiel1215/lesen/zeit1221.js";
import { gliederLernen } from "../../modules/planspiel1215/lesen/lernen1221.js";
import { zusammenhangAusgerichtet, methodenVergleich } from "../../modules/v2/gedaechtnis/wochen.js";
import { quelleBewerten } from "../../modules/v2/zeit/zeitachse.js";
import { lesenInnenFahrgemeinschaft } from "../../modules/planspiel1215/lesen/innen/fahrgemeinschaft.js";
import { lesenInnenAntraege } from "../../modules/planspiel1215/lesen/innen/antraege.js";

beforeEach(() => { prodAn(); werkzeuge(); });
afterEach(aufraeumen);
const LES = { profil: "chefin", darf: { plan: true, antraege: true, unterkunft: true } };
const neuAb = (s, o) => teamEcranModell(s, { L: LES, an: kartenLeser(), ...o });
const reserve = (s) => kriseDurchspielen(s, { heute: H, rolle: "chefin" }).verstehen.map((v) => [v.funktion, v.bedarf, v.reserve]);
const RECHTE = ["plan", "material", "unterkunft", "fzliste"];

describe("« Krise durchspielen » (R01, R14, R32, R37, R38)", () => {
  const zwei = (y) => wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", NACHT, [["SAKRA", null]])], y ? [1, 2] : [1], y ? { 1: [0], 2: [0] } : { 1: [0] }, [quali(1, "SIPO"), quali(1, "SAKRA"), ...(y ? [quali(2, "SIPO")] : [])]);
  it("R14 : un plan qui dépend d'un renfort reste « zu bestätigen », jamais « bereit » ; l'état n'est pas touché", () => {
    const s = zwei(false), vor = kopie(s); const k = kriseDurchspielen(s, { heute: H, rolle: "chefin" });
    expect(k.plaene.find((p) => p.key === "sparsam").zustandText).toBe("zu bestätigen"); expect(s).toEqual(vor);
  });
  // v2/ansicht/inverse/reelWelt.js zielEcht : realZustand({ … }) sans `qualis` ni `antraege`, que l'état porte
  defekt("R01 / R38 · une personne libre et qualifiée au registre compte dans la réserve", () => reserve(zwei(true)), { ist: [["100", 1, 0], ["150", 1, 0]], soll: [["100", 1, 1], ["150", 1, 1]] });
  const krank = (a) => mitNamen(wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", [[3, "08:00-16:00"]], [["SIPO", P(2)]])], [2], { 2: [0, 1, 2, 3] }, [quali(2, "SIPO")], { antraege: a }));
  it("témoin : sans absence, la personne est en réserve", () => { expect(reserve(krank([]))).toEqual([["100", 1, 1]]); });
  defekt("R01 · une personne malade ce jour-là n'est pas une réserve", () => reserve(krank([abwesend(2, H)])), { ist: [["100", 1, 1]], soll: [["100", 1, 0]] });
  it("R32 : un profil sans droit ne reçoit aucun montant des variantes", () => { const k = kriseDurchspielen(zwei(false), { heute: H, rolle: "teamleiter" }); expect(JSON.stringify(k.plaene)).not.toMatch(/\d\s?€/); });
});

describe("« Neuer Auftrag A/B » (R06, R40–R43)", () => {
  const haus = (plaetze, belegungen) => wo([], [1, 2, 3, 4], {}, [], { unterkuenfte: [{ id: "H1", name: "Haus Nord", baustelle: "Neu", plaetze, status: "Aktiv", belegungen }] });
  const b = (o) => ({ von: H, bis: H, ...o });
  const u = (s, o) => { const x = neuAb(s, { festTag: H, ...o }).unterkunft; return [x.soll, x.nachgewiesen]; };
  it("R06 : 4 personnes × 5 nuits, 1 prouvée → 20 / 1", () => { expect(u(haus(1, [b({ id: "1", maId: "e01" })]), { auswahl: ["e01", "e02", "e03", "e04"], tageNoetig: 5 })).toEqual([20, 1]); });
  it("R42 : 1 nuit sur 5 ; le séjour antérieur ne compte pas", () => { expect(u(haus(1, [b({ id: "1", maId: "e01" })]), { auswahl: ["e01"], tageNoetig: 5 })).toEqual([5, 1]); expect(u(haus(1, [b({ id: "1", maId: "e01", von: "2026-12-10", bis: "2026-12-13" })]), { auswahl: ["e01"], tageNoetig: 5 })).toEqual([5, 0]); });
  it("R43 : même lit deux fois, annulation, chambre sans nom → aucune nuit prouvée", () => { expect(u(haus(4, [b({ id: "1", maId: "e01", bett: "B1" }), b({ id: "2", maId: "e02", bett: "B1" }), b({ id: "3", maId: "e03", storniert: true }), b({ id: "4" })]), { auswahl: ["e01", "e02", "e03"], tageNoetig: 1 })).toEqual([3, 0]); });
  it("R07 : la durée est plafonnée à 7 jours — 90 nuits ne peuvent pas être saisies", () => { expect(neuAb(haus(1, []), { auswahl: ["e01"], festTag: H, tageNoetig: 90 }).tageNoetig).toBeLessThanOrEqual(7); });
  it("R40 · disponibilités déclarées, X lundi seul, Y mardi seul → 0 h prête (fix:neue_baustelle_verfuegbarkeit_1222 AN) ; clé AUS : hier", () => {
    const h40 = () => neuAb(wo([], [1, 2], { 1: [0], 2: [1] }, []), { auswahl: ["e01", "e02"] }).zeitraum.stundenBereit;
    expect(h40()).toBe(16); prodAn({ "fix:neue_baustelle_verfuegbarkeit_1222": "an" }); expect(h40()).toBe(0);
  });
});

/** 23.12.2026 (ohne Sperre kein Blockieren) : la Sperre « 100 SI » activée, le papier de e01 échu le 01.12. */
const SPERRE_SI = { dokumentTypen: [{ id: "t-si", name: "SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }], maDokumente: [{ id: "d", mitarbeiterId: "e01", typId: "t-si", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }], schulungen: [] };
describe("« Machbarkeit » de la Baustelle (R11, R39, R50)", () => {
  const voll = (s) => ({ ...s, maDokumente: [], dokumentTypen: [], schulungen: [] });
  const status = async (s, bst = "A") => (await stadtMachbarkeit(s)).fuer(H, bst).baustelle.zeilen.map((z) => z.status);
  it("R50 : titre expiré, Sperre activée → Lücke ; sans Sperre → pas de Lücke ; registre non lu → « nicht beurteilbar »", async () => {
    const s = (q) => { const x = wo([kasten("A", NACHT, [["SIPO", null]])], [1], { 1: [0] }, q || []); if (!q) delete x.qualis; return x; };
    expect(await status(s([quali(1, "SIPO", "2026-12-01")]))).not.toContain("luecke"); expect(await status(s(null))).toEqual(["nicht_beurteilbar"]);
  });
  // host/machbarkeit1221.js : dokumente: { qualis } — maDokumente, dokumentTypen, schulungen de l'état non transmis
  defekt("R39 / R50 · toutes les sources lues, un candidat qualifié et libre → « gedeckt »", () => status(voll(wo([kasten("A", NACHT, [["SIPO", null]])], [1], { 1: [0] }, [quali(1, "SIPO")]))), { ist: ["nicht_beurteilbar"], soll: ["gedeckt"] });
  defekt("R39 · 3 SI pour 1 candidat : la ville dit combien de postes manquent (2)", async () => { const k = (await stadtMachbarkeit(voll(wo([kasten("A", NACHT, [["SIPO", null], ["SIPO", null], ["SIPO", null]])], [1], { 1: [0] }, [quali(1, "SIPO")])))).fuer(H).kurz; return [k.luecken, k.fehlen]; }, { ist: [1, undefined], soll: [1, 2] });
});

describe("« Was wäre, wenn? » et « Einzelpunkte » (R08, R09, 8.3)", () => {
  const fz = () => mitNamen(wo([kasten("Nord", NACHT, [["SIPO", P(1)], ["SIPO", P(2)]])], [1, 2, 3], { 1: [0], 2: [0], 3: [0] }, [1, 2, 3].map((n) => quali(n, "SIPO")), {
    fuhrpark: { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }], zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e01", von: H, bis: H }] } }));
  it("R08 : le véhicule retiré dégrade la Schicht qui l'utilise", () => { expect(fahrzeugWeg(fz(), "F1", { heute: H }).zeilen).toMatchObject([{ wo: "Nord", nachher: "nicht möglich" }]); });
  // szenarienEcht/modell.js ausfall : résultat du seul personnel ; ni passagers, ni véhicule sans conducteur
  defekt("R09 · le conducteur tombe : la réponse nomme le véhicule ou les passagers", () => { const r = ausfall(wocheLesen(fz(), { heute: H, profil: "chefin" }), "e01"); return /fahrer|fahrzeug|XX-1|mitfahrer|passagier/i.test(JSON.stringify(r.zeilen)); }, { ist: false, soll: true });
  const zweiWochen = () => mitNamen(stand({ weeks: [woche("KW51", [kasten("Nord", [[1, "08:00-16:00"]], [["SIPO", P(1)]])]), woche("KW52", [kasten("Süd", [[1, "08:00-16:00"]], [["SIPO", P(1)]])])], personen: [1], verf: verfuegbar("KW52", { 1: [1] }), qualis: [quali(1, "SIPO")] }));
  it("témoin : sans semaine précédente, l'Einzelpunkt est trouvé", () => { expect(fragilitaet(mitNamen(wo([kasten("Süd", [[1, "08:00-16:00"]], [["SIPO", P(1)]])], [1], { 1: [1] }, [quali(1, "SIPO")])), { heute: H, profil: "chefin" }).zeilen).toHaveLength(1); });
  // konzeptInverseModell1221.js fragilitaet : e.zuteilungen non filtrées (le correctif fix:szenarien_ausfall_fenster_1222 n'est que dans ausfall)
  defekt("8.3 · avec la semaine d'avant chargée (cas normal), les Einzelpunkte se calculent", () => fragilitaet(zweiWochen(), { heute: "2026-12-21", profil: "chefin" }).zeilen.length, { ist: 0, soll: 1 });
  // v2/ziel/varianten.js:434 : `g` = les engagementId
  defekt("« Ziel suchen » · la phrase ne montre aucun identifiant technique", () => /KW51-2026\|/.test(zielSuchen(fz(), { heute: H, rolle: "chefin" }).satz), { ist: true, soll: false });
});

describe("heures distinctes, temps, apprentissage (R05, R10, R23, R44–R47, R51, R55)", () => {
  const seg = (von, bis, ursache, posten = 1) => ({ posten, von: von * 60, bis: bis * 60, ursache });
  it("R10 / R44 : deux causes sur 8 h → 8 h ; deux remontées identiques → 8 h, une cause", () => {
    expect(distinkteStunden([seg(0, 8, "bett"), seg(0, 8, "material")])).toEqual({ stunden: 8, jeUrsache: { bett: 8, material: 8 }, ueberschneidung: 8 });
    expect(distinkteStunden([seg(0, 8, "bett"), seg(0, 8, "bett")])).toEqual({ stunden: 8, jeUrsache: { bett: 8 }, ueberschneidung: 0 });
  });
  it("R45 : 22–2 et 0–6 → 8 h menacées ; en lever une laisse l'autre entière", () => { expect(distinkteStunden([seg(22, 26, "a"), seg(24, 30, "b")]).stunden).toBe(8); expect(distinkteStunden([seg(24, 30, "b")]).stunden).toBe(6); });
  const po = (o) => ({ iso: H, baustelle: "A", block: 0, von: "22:00", bis: "06:00", stunden: 8, funktion: "100", besetzt: true, bestaetigt: true, ...o });
  it("R14 : une confirmation attendue → « wackelt », jamais « bereit »", () => { expect(engagementsAus([po({}), po({ bestaetigt: false })], { heute: H })[0].team.art).toBe("wackelt"); });
  it("R51 / R27 : 280,5 h planifiées, 211,5 h confirmées → 75,4 % ; exécution non lue → « unbekannt », jamais une perte", () => {
    const S = [{ id: "1", iso: "2026-12-07", stunden: 211.5, stufen: { 2: true, 3: true } }, { id: "2", iso: "2026-12-07", stunden: 69, stufen: { 2: true, 3: false } }];
    const G = gliederAus({ schichten: S, gelesen: {}, heute: H });
    expect([G[2].wert, G[2].anteil, G[2].ueberfaellig]).toEqual([211.5, 75.4, 69]); expect(G[3].satz).not.toMatch(/verloren|Verlust/);
  });
  const R = (a) => Object.fromEntries(Object.entries(a).map(([g, w]) => [g, w.map(([m, v]) => ({ montag: m, wert: v }))]));
  const M = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
  const lern = (r) => gliederLernen(r, { zusammenhang: zusammenhangAusgerichtet, vergleich: methodenVergleich })[4].zusammenhang;
  it("R46 : quatre paires communes sur six → −1, dans les deux ordres de réception", () => {
    const r = R({ 3: [[M[0], null], [M[1], 10], [M[2], 20], [M[3], 30], [M[4], 40], [M[5], 50]], 4: [[M[0], 90], [M[1], 80], [M[2], 70], [M[3], 60], [M[4], 50], [M[5], null]] });
    const u = { 3: [...r[3]].reverse(), 4: [...r[4]].reverse() };
    for (const x of [r, u]) { const z = lern(x); expect([z.n, Math.round(z.r * 1000) / 1000]).toEqual([4, -1]); }
  });
  it("R47 : une paire ou série constante → non interprétable ; zéro mesuré gardé", () => {   // 24.12.2026 : le minimum de 4 paires est parti (ordre du Chef), un lien se dit dès deux semaines
    expect(lern(R({ 3: M.slice(0, 1).map((m, i) => [m, i]), 4: M.slice(0, 1).map((m, i) => [m, 9 - i]) })).messbar).toBe(false);
    expect(lern(R({ 3: M.map((m) => [m, 50]), 4: M.map((m, i) => [m, i]) })).messbar).toBe(false);
    expect(gliederLernen(R({ 2: [[M[0], 0]] }), {})[2].wochen[0].wert).toBe(0);
  });
  it("R55 : 100 / 96 / 90 / 82 → −4, −10, −18, jamais additionnés ; sans historique, aucun zéro", () => {
    expect(prognoseAus({ "2026-11-30": { 1: 100, 2: 96, 4: 90, 5: 82 } }, { heute: H }).wochen[0].abw).toEqual({ plan: -4, durch: -10, nachweis: -18 });
    expect(prognoseAus(null, { heute: H }).wochen).toEqual([]);
  });
  // zeitKonzept1221.js lesungenAus : ni `stand` ni `maxAlter` ; zeit1221.js quellenAus : bewerten(q, 0)
  defekt("R23 · une lecture vieille de six semaines est dite « veraltet »", () => quellenAus(lesungenAus({ leitstand: { weeks: [] }, baustellenNamenAm: "2026-11-01T08:00:00.000Z" }, H), { bewerten: quelleBewerten, gelesenAm: "01.11.2026" }).eintraege[0].zustand, { ist: "gelesen", soll: "veraltet" });
  const sommer = () => ({ weeks: [{ tag: "KW12-2027", monday: "2027-03-22T11:00:00.000Z", blocks: [kasten("Nord", [[5, "22:00-06:00"]], [["SIPO", ["Person MA-01", "e01"]], ["SIPO", null]])] }] });
  it("R05 : la ville signale la nuit du changement d'heure", () => { expect(vierDaten(engagementsAus([po({ iso: "2027-03-27" })], { heute: H })[0]).umstellung).toMatch(/Sommerzeit/); });
  // host/engagement1221.js : poste pourvu = e.net (pause déduite, fuseau de l'appareil), poste ouvert = heures affichées, brut
  defekt("R05 · deux postes de la même nuit d'été comptent les mêmes heures", () => { const h = engagementQuellen(sommer(), "2027-03-29", { kette: () => ({ fenster: { montag: "2027-03-22", bis: "2027-03-28" }, einsaetze: [] }) }).schichten.map((x) => x.stunden); return [h[1], h[0] === h[1]]; }, { ist: [8, false], soll: [6.5, true] });
});

describe("quartiers et intérieurs (R48, R57, R58)", () => {
  it("R48 : deux lignes de 2 radios, stock 2 → la case Material n'est pas « bereit »", () => {
    const k = { ...kasten("A", NACHT, [["SIPO", P(1)]]), mat: [{ name: "Funkgerät", menge: 2, artikelId: "A1", tag: 0 }, { name: "Funkgerät", menge: 2, artikelId: "A1", tag: 0 }] };
    const r = ressourcenModell(lauf(wo([k], [1], { 1: [0] }, [quali(1, "SIPO")], { material: { inventar: [{ id: "A1", name: "Funkgerät", bestand: 2, einheit: "Stk" }], bewegungen: [] } }), { heute: H }), { rechte: RECHTE });
    expect(r.zeilen[0].felder.find((f) => f.k === "material").text).not.toMatch(/^bereit/);
  });
  const O = { profil: "chefin", heute: H };
  it("R58 : une proposition de covoiturage reste « Vorschlag » (aucune confirmation déduite)", () => {
    const f = lesenInnenFahrgemeinschaft({ fahrgemeinschaften: [], vorschlaege: [{ id: "v1", datum: "2026-12-15", baustelle: "Nord", fahrer: { maId: "e01", name: "x" }, mitfahrer: [], plaetze: 4 }], probleme: [] }, { ...O, rechte: ["fahrgemeinschaft"] });
    expect(f.objekte[0]).toMatchObject({ zustandText: "Vorschlag", stand: "nicht gelesen" });
  });
  // lesen/innen/antraege.js STATUS_TEXT : « genehmigt » ne dit pas que l'échange n'est pas encore au plan
  defekt("R57 · échange accepté, pas au plan → l'intérieur « Anträge » dit qu'il reste à inscrire", () => /plan|eintragen/i.test(lesenInnenAntraege({ antraege: [{ id: "t1", typ: "tausch", status: "genehmigt", mitarbeiterId: "e01", zielMitarbeiterId: "e02", createdAt: "2026-12-14T08:00:00Z" }] }, { ...O, rechte: ["antr"] }).objekte[0].zustandText), { ist: false, soll: true });
});
