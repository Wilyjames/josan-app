// RECETTE-60 (22.12.2026) · L'APP D'AUJOURD'HUI avec la carte des clés de la PROD (concept V2, ch. 18) — données inventées.
// Les vraies fonctions : lecture réelle V2 (anschluss/echt.js), Wochenplan (wochePruefen), Machbarkeit (lib/zwilling), carte
// « Neue Baustelle ». Les cas que d'autres bancs prouvent déjà sont cités dans tabelle.js, pas recopiés ici.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { prodAn, aufraeumen, werkzeuge, kopie } from "./_stadt.js";
import { H, NACHT, wo, mitNamen, kasten, woche, P, verfuegbar, quali, stand, abwesend, defekt } from "./_faelle-welt.js";
import { wochePruefen } from "../../modules/einsatzsteuerung/wochePruefen.js";
import { lauf } from "../../modules/v2/anschluss/echt.js";
import { v2Signale } from "../../modules/v2/anschluss/signale.js";
import { kopieGesperrt } from "../../modules/v2/anschluss/OhneKopie.jsx";
import { quelleBewerten } from "../../modules/v2/zeit/zeitachse.js";
import { berlinMinuten } from "../../modules/v2/kern/zeit.js";
import { machbarkeit } from "../../lib/zwilling/machbarkeit.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { teamEcranModell } from "../../modules/v2/ansicht/teamEcran1219/modell.js";
import { schalterAn } from "../../lib/schalterKarte.js";

beforeEach(() => { prodAn(); werkzeuge(); });
afterEach(aufraeumen);

const v1 = (s) => { const r = wochePruefen({ week: s.weeks[s.weeks.length - 1], weeks: s.weeks, sd: s.sd, verf: s.verf, antraege: s.antraege, jetzt: "2026-12-10T09:00:00.000Z",
  dokumente: { qualis: s.qualis, maDokumente: s.maDokumente || [], dokumentTypen: s.dokumentTypen || [], schulungen: [] } }); return { posten: r.posten, fehlen: r.fehlen, luecken: r.luecken }; };
const v2 = (s, heute = H) => lauf(s, { heute }).r.verdikte.map((v) => [v.baustelle, v.zustand, v.fehlend.reduce((n, f) => n + f.anzahl, 0)]);
const fehltV2 = (s, heute) => v2(s, heute).reduce((n, v) => n + v[2], 0);
const L = { profil: "chefin", darf: { plan: true, antraege: true, unterkunft: true } };
const karte = (s, o) => teamEcranModell(s, { L, an: schalterAn, ...o });

/** 23.12.2026 (ohne Sperre kein Blockieren) : la Sperre « 100 SI » activée, le papier de e01 échu le 01.12. */
const SPERRE_SI = { dokumentTypen: [{ id: "t-si", name: "SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }], maDokumente: [{ id: "d", mitarbeiterId: "e01", typId: "t-si", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }], schulungen: [] };
describe("personnel (R01–R04, R11, R37–R41, R50)", () => {
  const einSi = () => wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", NACHT, [["SIPO", null]])], [1], { 1: [0] }, [quali(1, "SIPO")]);
  it("R01 : deux chantiers, un seul SI → 1 poste manquant (Wochenplan et V2)", () => {
    expect(v1(einSi())).toEqual({ posten: 2, fehlen: 1, luecken: 1 });
    expect(fehltV2(einSi())).toBe(1);
  });
  it("R02 : réunis, séparés, inversés → le même minimum ; même départage à chaque appel", () => {
    const z = (n) => [["SIPO", null]].concat(n > 1 ? [["SIPO", null]] : []);
    const formen = [[kasten("A", NACHT, z(2))], [kasten("A", NACHT, z(1)), kasten("B", NACHT, z(1))], [kasten("B", NACHT, z(1)), kasten("A", NACHT, z(1))]].map((b) => wo(b, [1], { 1: [0] }, [quali(1, "SIPO")]));
    for (const s of formen) { expect(v1(s).fehlen).toBe(1); expect(fehltV2(s)).toBe(1); expect(v2(s)).toEqual(v2(kopie(s))); }
  });
  it("R03 : une personne libre 4 jours, 4 postes le même jour → 1 affectation, 3 manquent", () => {
    const s = wo(["N", "S", "O", "W"].map((t) => kasten(t, [[0, "08:00-16:00"]], [["SIPO", null]])), [1], { 1: [0, 1, 2, 3] }, [quali(1, "SIPO")]);
    expect(v1(s).fehlen).toBe(3); expect(fehltV2(s)).toBe(3);
  });
  const ruheGrenze = () => mitNamen(stand({ weeks: [woche("KW51", [kasten("Nord", [[6, "14:00-22:00"]], [["SIPO", P(1)]])]), woche("KW52", [kasten("Süd", [[0, "06:00-14:00"]], [["SIPO", null]])])],
    personen: [1], verf: { e01: { "2026-12-20": "ja", "2026-12-21": "ja" } }, qualis: [quali(1, "SIPO")] }));
  const ruheMitte = () => mitNamen(wo([kasten("Nord", [[1, "14:00-22:00"]], [["SIPO", P(1)]]), kasten("Süd", [[2, "06:00-14:00"]], [["SIPO", null]])], [1], { 1: [1, 2] }, [quali(1, "SIPO")]));
  it("R04 : dimanche–lundi = milieu de semaine, le repos de 8 h refuse (Wochenplan et V2)", () => {
    expect(v1(ruheGrenze()).fehlen).toBe(1); expect(v1(ruheMitte()).fehlen).toBe(1);
    expect(v2(ruheGrenze(), "2026-12-21").find((x) => x[0] === "Süd")).toEqual(["Süd", "nicht_moeglich", 1]);
    expect(v2(ruheMitte()).find((x) => x[0] === "Süd")).toEqual(["Süd", "nicht_moeglich", 1]);
  });
  const nachNacht = () => mitNamen(stand({ weeks: [woche("KW51", [kasten("A", [[6, "22:00-06:00"]], [["SIPO", P(1)]])]), woche("KW52", [])], personen: [1], verf: verfuegbar("KW52", { 1: [0, 1, 2, 3, 4, 5, 6] }), qualis: [quali(1, "SIPO")] }));
  // D4, corrigé sous fix:neue_baustelle_ruhe_1222 (livrée AUS)
  const montagNachNacht = () => karte(nachNacht(), { auswahl: ["e01"] }).zeitraum.tage[0].gemeinsam;
  it("R04 · carte « Neue Baustelle » : après une nuit dimanche 22–6, lundi n'est pas « frei » ; clé AUS : hier", () => { expect(montagNachNacht()).toBe(true); prodAn({ "fix:neue_baustelle_ruhe_1222": "an" }); expect(montagNachNacht()).toBe(false); });

  const homonym = () => {
    const s = wo([kasten("A", NACHT, [["SIPO", ["Alex Muster", "e01"]]]), kasten("B", NACHT, [["SIPO", null]])], [1, 2], { 1: [0], 2: [0] }, [quali(1, "SIPO"), quali(2, "SIPO")]);
    s.sd.mitarbeiter = [{ id: "e01", name: "Alex Muster", kuerzel: "AM1" }, { id: "e02", name: "Alex Muster", kuerzel: "AM2" }]; return s;
  };
  it("R11 : la V2 sépare deux homonymes par l'identifiant", () => { expect(fehltV2(homonym())).toBe(0); });
  // D6, corrigé sous fix:homonyme_1222 (livrée AUS)
  it("R11 · Wochenplan : l'homonyme libre et qualifié couvre le poste ; clé AUS : hier", () => { expect(v1(homonym()).fehlen).toBe(1); prodAn({ "fix:homonyme_1222": "an" }); expect(v1(homonym()).fehlen).toBe(0); });

  const xy = (y) => wo([kasten("A", NACHT, [["SIPO", null]]), kasten("B", NACHT, [["SAKRA", null]])], y ? [1, 2] : [1], y ? { 1: [0], 2: [0] } : { 1: [0] }, [quali(1, "SIPO"), quali(1, "SAKRA"), ...(y ? [quali(2, "SIPO")] : [])]);
  it("R37 : X seul, qualifié SI et SA → 1 poste manque", () => { expect(v1(xy(false)).fehlen).toBe(1); expect(fehltV2(xy(false))).toBe(1); });
  it("R38 : Y qualifié SI → les deux pourvus, quel que soit l'ordre", () => {
    const um = xy(true); um.weeks[0].blocks.reverse(); um.sd.mitarbeiter.reverse(); um.qualis.reverse();
    for (const s of [xy(true), um]) { expect(v1(s).fehlen).toBe(0); expect(fehltV2(s)).toBe(0); }
  });
  it("R39 : 3 SI pour 1 candidat, un bloc ou trois → 2 manquent ; blocs en défaut comptés à part ; clé AN et AUS", () => {
    const ein = () => wo([kasten("A", NACHT, [["SIPO", null], ["SIPO", null], ["SIPO", null]])], [1], { 1: [0] }, [quali(1, "SIPO")]);
    const drei = () => wo(["A", "B", "C"].map((t) => kasten(t, NACHT, [["SIPO", null]])), [1], { 1: [0] }, [quali(1, "SIPO")]);
    for (const extra of [{}, { "hotfix:abdeckung_1214": "aus" }]) {
      prodAn(extra);
      expect(v1(ein())).toEqual({ posten: 3, fehlen: 2, luecken: 1 }); expect(v1(drei())).toEqual({ posten: 3, fehlen: 2, luecken: 2 });
      expect(fehltV2(ein())).toBe(2); expect(fehltV2(drei())).toBe(2);
    }
  });
  const getrennt = () => wo([], [1, 2], { 1: [0], 2: [1] }, [quali(1, "SIPO"), quali(2, "SIPO")]);
  // D2, corrigé sous fix:neue_baustelle_verfuegbarkeit_1222 (livrée AUS)
  const VERF_AN = { "fix:neue_baustelle_verfuegbarkeit_1222": "an" };
  it("R40 · carte « Neue Baustelle » : X « ja » lundi seul, Y mardi seul → 0 h prête, aucun jour commun ; clé AUS : hier", () => {
    const z40 = () => { const z = karte(getrennt(), { auswahl: ["e01", "e02"] }).zeitraum; return [z.stundenBereit, z.stundenGefragt, z.tage.filter((t) => t.gemeinsam).length]; };
    expect(z40()).toEqual([16, 16, 7]); prodAn(VERF_AN); expect(z40()).toEqual([0, 16, 0]);
  });
  it("R41 · carte « Neue Baustelle » : X et Y libres lundi, projet limité au mardi → sans solution ; clé AUS : hier", () => {
    const h41 = (festTag) => karte(wo([], [1, 2], { 1: [0], 2: [0] }, [quali(1, "SIPO"), quali(2, "SIPO")]), { auswahl: ["e01", "e02"], festTag }).zeitraum.stundenBereit;
    expect(h41("2026-12-15")).toBe(16); prodAn(VERF_AN); expect([h41("2026-12-15"), h41("2026-12-14")]).toEqual([0, 16]);
  });
  it("R40 / R41 : les mêmes indisponibilités saisies comme absences acceptées sont, elles, respectées ; le plan ne change pas", () => {
    const s = wo([], [1, 2], {}, [], { antraege: [abwesend(1, "2026-12-15", "2026-12-20"), { ...abwesend(2, "2026-12-14"), id: "x" }, abwesend(2, "2026-12-16", "2026-12-20")] });
    const vor = JSON.stringify(s); const z = karte(s, { auswahl: ["e01", "e02"] }).zeitraum;
    expect([z.stundenBereit, z.stundenGefragt]).toEqual([0, 16]); expect(JSON.stringify(s)).toBe(vor);
  });
  it("R50 : titre expiré, registre vide, registre non lu → jamais « bereit »", () => {
    const f = (q) => { const s = wo([kasten("A", NACHT, [["SIPO", null]])], [1], { 1: [0] }, q || []); if (!q) delete s.qualis; return s; };
    expect(v1({ ...f([quali(1, "SIPO", "2026-12-01")]), ...SPERRE_SI }).fehlen).toBe(1); expect(v1(f([quali(1, "SIPO", "2026-12-01")])).fehlen).toBe(0);   // sans Sperre : un rappel
    for (const [q, code] of [[[quali(1, "SIPO", "2026-12-01")], "NACHWEIS_ABGELAUFEN_OFFEN"], [[], "BESTAETIGUNG_OFFEN"], [null, "BESTAETIGUNG_OFFEN"]]) { const l = lauf(f(q), { heute: H }).r.verdikte[0]; expect(l.zustand).toBe("zu_bestaetigen"); expect(l.gruende.map((g) => g.code)).toContain(code); }   // ordre du Chef du 23.12. : sans Sperre, le titre échu est rappelé, plus confirmé ; un registre vide ou non lu reste à confirmer
  });
});

describe("temps, argent, moyens (R05, R07–R09, R22, R23, R42, R43, R48, R49)", () => {
  const nacht = (montag, tag) => ({ weeks: [{ tag: "t", monday: montag, blocks: [kasten("Nord", [[5, "22:00-06:00"]], [["SIPO", ["Person MA-01", "e01"]]])] }], sd: { mitarbeiter: [{ id: "e01", name: "Person MA-01", kuerzel: "MA-01" }] }, verf: { e01: { [tag]: "ja" } }, antraege: [], qualis: [quali(1, "SIPO", "2028-01-01")] });
  const SOMMER = ["2027-03-22T11:00:00.000Z", "2027-03-27"], WINTER = ["2026-10-19T11:00:00.000Z", "2026-10-24"];
  it("R05 : la V2 compte 7 h la nuit d'été, 9 h la nuit d'hiver", () => {
    const min = ([m, t]) => { const b = lauf(nacht(m, t), { heute: t }).a.eingabe.bedarfe[0]; return b.segment.bis - b.segment.von; };
    expect([min(SOMMER), min(WINTER)]).toEqual([420, 540]);
  });
  // La carte de la recette exclut les clés « lohn: ». Deux d'entre elles, AN en prod, décident ces heures : elles sont posées ici (D5 levé).
  const BERLIN = { "lohn:minuten_seit_basis_berlin": "an" }, UHRZEIT = { "lohn:entscheide_1111_uhrzeit": "an" };
  const netto = () => [SOMMER, WINTER].map(([m, t]) => weekEinsaetze(nacht(m, t).weeks[0])[0].net);
  it("R05 : Wochenplan, heure de Berlin sur tout appareil → 6,5 h et 8,5 h nettes vécues", () => { prodAn(BERLIN); expect(netto()).toEqual([390, 510]); });
  it("R05 : Wochenplan comme en prod → 7,5 h nettes les deux nuits, sur tout appareil (décision du propriétaire : l'heure affichée compte)", () => { prodAn({ ...BERLIN, ...UHRZEIT }); expect(netto()).toEqual([450, 450]); });

  const auftrag = (bis) => machbarkeit({ auftrag: { baustelle: "A", von: "2027-01-04", bis, uhrzeit: "22:00-06:00", funktionen: [{ code: "100", anzahl: 1 }], wirtschaft: { entfernungKm: 100, preisProNachtEuro: 50, kostenOhneMobilitaetEuro: 0 } },
    weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: [], dokumente: null, unterkuenfte: { entscheidungen: [], regeln: {} } });
  it("R07 : témoin, 60 nuits à 50 € → 60 nuits comptées", () => { expect(auftrag("2027-03-04").wirtschaft.naechteJeKopf).toBe(60); });
  // D1, corrigé sous fix:naechte_voll_1222 (livrée AUS) : la borne muette de 62 jours d'unterkunft/entscheidung.js
  const r07 = () => { const r = auftrag("2027-04-03"); const z = r.wirtschaft.spalten.unterkunft.zeilen.map((x) => x.formel).filter(Boolean).join(" "); return [r.wirtschaft.naechteJeKopf, r.wirtschaft.spalten.unterkunft.zeilen.find((x) => x.feld === "uebernachtung").posten.wert, /62 × 50,00/.test(z)]; };
  it("R07 · 90 nuits à 50 € → 4 500 €, clé AN", () => { prodAn({ "fix:naechte_voll_1222": "an" }); expect(r07()).toEqual([90, 4500, false]); });
  it("R07 · clé AUS : hier, 62 nuits et 3 100 €", () => { expect(r07()).toEqual([62, 3100, true]); });

  const FZ = (zu, extra) => ({ fuhrpark: { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5, ...extra }], zuordnungen: zu } });
  const Z = (id, ma, von = H, bis = von) => ({ id, fahrzeugId: "F1", mitarbeiterId: ma, von, bis });
  const alle = { 1: [0, 1, 2], 2: [0, 1, 2], 3: [0, 1, 2], 4: [0, 1, 2] }, Q = [1, 2, 3, 4].map((n) => quali(n, "SIPO"));
  const dom = (l, d) => (l.g[d].verdikte || []).map((v) => [v.zustand, v.gruende.map((g) => g.code)]);
  const radios = (blocks, bestand) => wo(blocks, [1, 2], alle, Q.slice(0, 2), { material: { inventar: [{ id: "A1", name: "Funkgerät", bestand, einheit: "Stk" }], bewegungen: [] } });
  const mitRadio = (t, tag, p, menge = [2]) => ({ ...kasten(t, [[tag, "22:00-06:00"]], [["SIPO", P(p)]]), mat: menge.map((m) => ({ name: "Funkgerät", menge: m, artikelId: "A1", tag })) });
  it("R08 : même véhicule sur deux sites la même nuit → refusé aux deux ; même article → un seul servi", () => {
    const s = wo([kasten("A", NACHT, [["SIPO", P(1)], ["SIPO", P(3)]]), kasten("B", NACHT, [["SIPO", P(2)], ["SIPO", P(4)]])], [1, 2, 3, 4], alle, Q, FZ([Z("z1", "e01"), Z("z2", "e02")]));
    const f = dom(lauf(s, { heute: H }), "fahrzeug"); expect(f).toHaveLength(2);
    for (const [z, g] of f) { expect(z).toBe("nicht_moeglich"); expect(g).toContain("FZ_BELEGT"); }
    expect(dom(lauf(radios([mitRadio("A", 0, 1), mitRadio("B", 0, 2)], 2), { heute: H }), "material").map((x) => x[0]).sort()).toEqual(["bereit", "nicht_moeglich"]);
  });
  const zweiOrte = (uhr) => dom(lauf(radios([mitRadio("A", 0, 1), { ...mitRadio("B", 1, 2), days: Array.from({ length: 7 }, (_, i) => (i === 1 ? { uhrzeit: uhr } : {})) }], 2), { heute: H }), "material").map((x) => x[0]);
  it("R49 : la même radio sur un autre site 16 h plus tard est servie ; deux heures qui se recouvrent, non", () => {
    expect(zweiOrte("22:00-06:00")).toEqual(["bereit", "bereit"]); expect(zweiOrte("05:00-13:00").filter((z) => z === "bereit")).toHaveLength(1);
  });
  // v2/ressourcen/material.js:96-108 : seul le recouvrement des Schichten compte ; ni retour, ni contrôle, ni trajet entre deux sites
  defekt("R49 · radio rendue à 6 h sur A, demandée à 6 h sur B : pas « bereit » sans temps de transfert", () => zweiOrte("06:00-14:00").filter((z) => z === "bereit").length, { ist: 2, soll: 1 });
  it("R08 : le véhicule rendu à 6 h sur A et demandé à 6 h sur B est refusé (temps de retour compté)", () => {
    const s = wo([kasten("A", NACHT, [["SIPO", P(1)], ["SIPO", P(3)]]), kasten("B", [[1, "06:00-14:00"]], [["SIPO", P(2)], ["SIPO", P(4)]])], [1, 2, 3, 4], alle, Q, FZ([Z("z1", "e01"), Z("z2", "e02", "2026-12-15")]));
    const f = dom(lauf(s, { heute: H }), "fahrzeug"); expect(f.some((x) => x[0] === "nicht_moeglich" && x[1].includes("FZ_BELEGT"))).toBe(true); expect(f.filter((x) => x[0] === "bereit")).toEqual([]);
  });
  it("R48 : deux lignes de 2 radios, stock 2 → 2 manquent, doublon signalé", () => {
    const v = lauf(radios([mitRadio("A", 0, 1, [2, 2])], 2), { heute: H }).g.material.verdikte[0];
    expect(v.fehlend.reduce((n, f) => n + f.anzahl, 0)).toBe(2); expect(v.gruende.map((g) => g.code)).toEqual(expect.arrayContaining(["MAT_FEHLT", "MAT_DOPPELT"]));
  });
  const ohneFahrer = (jedenTag) => mitNamen(wo([kasten("Nord", [[0, "22:00-06:00"], [1, "22:00-06:00"]], [["SIPO", (i) => (i === 0 || jedenTag ? P(1) : null)], ["SIPO", P(2)], ["SIPO", P(3)]])], [1, 2, 3], alle, Q.slice(0, 3), { ...FZ([Z("z1", "e01", H, "2026-12-15")]), fuehrerscheine: [] }));
  it("R09 : le conducteur quitte le mardi, le véhicule reste affecté → la nuit de mardi garde son besoin de véhicule, « zu bestätigen »", () => {
    const f = dom(lauf(ohneFahrer(false), { heute: H }), "fahrzeug"); expect(f).toHaveLength(2);
    expect(f[1][0]).toBe("zu_bestaetigen"); expect(f[1][1]).toContain("FAHRER_UNSICHER");
  });
  it("R22 : une panne qui touche deux nuits → un seul dossier", () => {
    const s = wo([kasten("Nord", [[0, "22:00-06:00"], [1, "22:00-06:00"]], [["SIPO", P(1)], ["SIPO", P(2)]])], [1, 2], alle, Q.slice(0, 2), FZ([Z("z1", "e01", H, "2026-12-15")], { status: "werkstatt" }));
    const r = v2Signale(s, { jetzt: berlinMinuten(H, "08:00"), heute: H, karte: {} });
    expect(r.dossiers).toHaveLength(1); expect(r.dossiers[0].ursachen.map((u) => u.typ)).toEqual(["panne"]);
  });
  it("R23 : une source plus vieille que son âge maximal est « veraltet » et ne compte plus comme lue", () => {
    expect(quelleBewerten({ name: "x", gelesen: true, zeilen: 3, stand: 0, maxAlter: 60 }, 100)).toMatchObject({ zustand: "veraltet", fuerVerdikt: "nicht gelesen" });
  });
  const haus = (plaetze, belegungen) => wo([], [1, 2, 3, 4], {}, [], { unterkuenfte: [{ id: "H1", name: "Haus Nord", baustelle: "Neu", plaetze, status: "Aktiv", belegungen }] });
  const bett = (o) => ({ von: H, bis: H, ...o });
  it("R06 / R42 / R43 : nuits prouvées, séjour antérieur, lit double, annulation, chambre sans nom", () => {
    const u = (s, o) => { const x = karte(s, { festTag: H, ...o }).unterkunft; return [x.soll, x.nachgewiesen]; };
    expect(u(haus(1, [bett({ id: "1", maId: "e01" })]), { auswahl: ["e01", "e02", "e03", "e04"], tageNoetig: 5 })).toEqual([20, 1]);
    expect(u(haus(1, [bett({ id: "1", maId: "e01" })]), { auswahl: ["e01"], tageNoetig: 5 })).toEqual([5, 1]);
    expect(u(haus(1, [bett({ id: "1", maId: "e01", von: "2026-12-10", bis: "2026-12-13" })]), { auswahl: ["e01"], tageNoetig: 5 })).toEqual([5, 0]);
    expect(u(haus(4, [bett({ id: "1", maId: "e01", bett: "B1" }), bett({ id: "2", maId: "e02", bett: "B1" }), bett({ id: "3", maId: "e03", storniert: true }), bett({ id: "4" })]), { auswahl: ["e01", "e02", "e03"], tageNoetig: 1 })).toEqual([3, 0]);
  });
});

describe("chapitre 9 en prod", () => {
  it("R12, R13, R19, R60 : « echte Daten » AN ferme les exercices chiffrés (320, 465, 545, 480 €) dans tous les écrans V2", () => { expect(kopieGesperrt()).toBe(true); });
});
