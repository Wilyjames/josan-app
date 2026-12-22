// ============================================================
//  C2-SIM-KERN 22.12.2026 — UNE PERSONNE = UN SEUL ID. Le défaut trouvé dans l'app montée : une case sans maId, et la personne qui
//  tombe malade est proposée comme son propre Ersatz. Reproduit d'abord avec la lecture d'hier, puis avec la correction.
//  Semaine inventée (simkern/_woche.js) : Nord Mo+Di nuit (SIPO p1, SAKRA p2), Süd Mi (p3, p4), West Do (p1, p2) ; réserve p5, p6, p7.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { personenEindeutig, vielleichtDa, NICHT_EINDEUTIG } from "../../modules/v2/anschluss/personEindeutig1222.js";
import { wocheLesen, ausfall, personenDerWoche } from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { lauf } from "../../modules/v2/anschluss/echt.js";
import { entfernen } from "../../modules/v2/resilienz/fragilitaet.js";
import { rechnen } from "../../modules/planspiel1215/host/plan1222/simkern/index.js";
import { stand, bloecke, kasten, KARTE, MO, TAG } from "../../modules/planspiel1215/host/plan1222/simkern/__tests__/_woche.js";

const AN = { ...KARTE, "fix:ersatz_echte_personen_1222": "an", "fix:szenarien_ausfall_fenster_1222": "an" };
afterEach(() => _readFromFuerBank({}));
/** La même semaine, mais les cases de `ids` ont perdu leur maId (seul le nom est écrit, avec une majuscule et un espace de trop). */
const ohneId = (ids, mehr = {}) => stand({ blocks: bloecke().map((b) => ({ ...b, pers: b.pers.map((p) => ({ perDay: p.perDay.map((z) => (ids.includes(z.maId) ? { ...z, maId: "", gemeldet: ` PERSON  ${z.maId}` } : z)) })) })), ...mehr });
const wer = (r) => r.zeilen.map((z) => z.ersatz);

describe("① le défaut d'hier", () => {
  it("sans la correction : p1 retiré sous son nom reste libre sous son id, et le moteur le propose", () => {
    _readFromFuerBank(AN);
    const e = lauf(ohneId(["p1"]), { heute: MO }).a.eingabe, da = new Set(e.bedarfe.map((b) => b.engagementId));
    const r = entfernen({ bedarfe: e.bedarfe, ressourcen: e.ressourcen, quellen: e.quellen }, { zuteilungen: e.zuteilungen.filter((z) => da.has(z.engagementId)) }, { ohne: ["name:person p1"] });
    expect(r.betroffen.flatMap((b) => (b.ersatz ? b.ersatz.neu : [])).some((z) => z.ressourceId === "p1")).toBe(true);
  });
});

describe("② une case sans maId = la personne des Stammdaten", () => {
  it("« Jemand fällt aus » : jamais la personne elle-même ; le même résultat que si l'id était écrit", () => {
    _readFromFuerBank(AN);
    const opt = { heute: MO, profil: "chefin" }, w = wocheLesen(ohneId(["p1", "p2", "p3"]), opt), v = wocheLesen(stand(), opt);
    expect(personenDerWoche(w)).toEqual(personenDerWoche(v));
    const r = ausfall(w, "p1", { jetzt: null });
    expect(r).toEqual(ausfall(v, "p1", { jetzt: null }));
    for (const t of wer(r)) expect(t).not.toMatch(/möglich: .*Person p1.* statt/);
  });
  it("moteur unique : même calcul, à la minute, avec et sans id écrit ; personne n'est à deux endroits", () => {
    _readFromFuerBank(KARTE);
    const e = [{ art: "krank", personId: "p1", von: MO }], a = rechnen({ stand: ohneId(["p1", "p2", "p3", "p4"]), heute: MO }, e), b = rechnen({ stand: stand(), heute: MO }, e);
    expect([a.lage, a.kette, a.optionen.map((o) => [o.minutenGerettet, o.schritte.map((s) => s.personId)])]).toEqual([b.lage, b.kette, b.optionen.map((o) => [o.minutenGerettet, o.schritte.map((s) => s.personId)])]);
    expect(a.optionen.flatMap((o) => o.schritte.map((s) => s.personId))).not.toContain("p1");
  });
  it("clé AUS : la lecture d'hier, le même objet", () => {
    _readFromFuerBank(KARTE);
    const w = wocheLesen(ohneId(["p1"]), { heute: MO });
    expect("mehrdeutig" in w).toBe(false);
    expect(w.l.a.eingabe.zuteilungen.some((z) => z.ressourceId === "name:person p1")).toBe(true);
  });
});

describe("③ deux personnes du même nom : rien n'est deviné", () => {
  const zwei = (mehr) => { const s = ohneId(["p1"], mehr); s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => (m.id === "p7" ? { ...m, name: "Person p1" } : m)) }; return s; };
  it("« Jemand fällt aus » le dit et ne propose personne", () => {
    _readFromFuerBank(AN);
    const r = ausfall(wocheLesen(zwei(), { heute: MO, profil: "chefin" }), "name:person p1", { jetzt: null });
    expect([r.zeilen, r.fehler]).toEqual([[], NICHT_EINDEUTIG]);
  });
  it("aucun des deux n'est proposé au moment où le nom travaille ; ailleurs, si", () => {
    _readFromFuerBank(KARTE);
    const frei = (von) => { const l = [...zwei().weeks[0].blocks, kasten("Ost", [[0, von]], [["SIPO", null]], [{ funktion: "SIPO", anzahl: 1 }])]; return rechnen({ stand: { ...zwei(), weeks: [{ ...zwei().weeks[0], blocks: l }], antraege: ["p3", "p5"].map((id) => ({ id, typ: "urlaub", status: "genehmigt", mitarbeiterId: id, maId: id, von: MO, bis: MO })) }, heute: MO }, [], { umfang: "alle" }); };
    const ost = `${TAG}|3|0`, wann = (r) => r.optionen.flatMap((o) => o.schritte.filter((s) => s.schichtId === ost).map((s) => s.personId));
    expect(wann(frei("22:00-06:00"))).toEqual([]);
    expect(new Set(wann(frei("06:00-10:00")))).toEqual(new Set(["p1", "p7"]));   // 12 Std. avant la nuit : les deux ont leur repos, qui que ce soit la nuit
    expect(frei("22:00-06:00").nichtGelesen).toContain("1 Name im Wochenplan ist nicht eindeutig");
  });
});

describe("③b ce que tient déjà un homonyme ne bouge pas", () => {
  it("p7 a sa propre Schicht mardi matin, 4 Std. après la nuit du même nom : elle reste tenue, dans toutes les options", () => {
    _readFromFuerBank(KARTE);
    const s = ohneId(["p1"]); s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => (m.id === "p7" ? { ...m, name: "Person p1" } : m)) };
    s.weeks = [{ ...s.weeks[0], blocks: [...s.weeks[0].blocks, kasten("Ost", [[1, "10:00-18:00"]], [["SIPO", "p7"]], [{ funktion: "SIPO", anzahl: 1 }])] }];
    const r = rechnen({ stand: s, heute: MO }, [{ art: "krank", personId: "p3", von: MO }]);
    for (const w of [r.woche, ...r.optionen.map((o) => o.woche)]) expect(w.find((x) => x.baustelle === "Ost").minutenOffen).toBe(0);
    expect(r.optionen.length).toBeGreaterThan(0);
  });
});

describe("③c quelqu'un qui n'est pas dans les Stammdaten (Fremdfirma)", () => {
  const fremd = () => { const b = bloecke(); b[1].pers[0].perDay[2] = { funktion: "SIPO", gemeldet: "Fremd Firma" }; return stand({ blocks: b }); };
  const F = (e = [], opt = {}) => { _readFromFuerBank(KARTE); return rechnen({ stand: fremd(), heute: MO }, e, opt); };
  it("sa place est tenue, à confirmer ; elle n'est ni vide ni à remplacer", () => {
    const r = F([], { umfang: "alle" });
    expect([r.lage.vorher.minutenOffen, r.woche.find((w) => w.baustelle === "Süd").zustand, r.optionen]).toEqual([0, "zu_bestaetigen", []]);
  });
  it("sa Schicht bouge : il y reste ; il n'est jamais proposé ailleurs", () => {
    expect(F([{ art: "plan_aenderung", schichtId: `${TAG}|1|2`, von: "10:00", bis: "18:00" }]).lage.danach.minutenOffen).toBe(0);
    const r = F([{ art: "krank", personId: "p1", von: MO }]);
    expect(r.optionen.flatMap((o) => o.schritte.map((s) => s.personId)).filter((x) => x.startsWith("name:"))).toEqual([]);
  });
  it("« Jemand fällt aus » pour son collègue : aucune deuxième place vide n'est inventée", () => {
    _readFromFuerBank(AN);
    const r = ausfall(wocheLesen(fremd(), { heute: MO, profil: "chefin" }), "p4", { jetzt: null });
    expect([r.zeilen.length, r.zeilen[0].umbau, /^Ersatz möglich: /.test(r.zeilen[0].ersatz)]).toEqual([1, null, true]);
  });
});

describe("④ la copie", () => {
  it("rien à compléter : le même objet ; l'état reçu n'est jamais modifié ; deux lectures, les mêmes références", () => {
    const s = stand(); expect(personenEindeutig(s).stand).toBe(s);
    const o = ohneId(["p1"]), davor = JSON.stringify(o), a = personenEindeutig(o).stand, b = personenEindeutig({ ...o }).stand;
    expect(JSON.stringify(o)).toBe(davor);
    expect(a.weeks[0].blocks[0].pers[0].perDay[0].maId).toBe("p1");
    expect([a.weeks === b.weeks, a.weeks[0].blocks[1] === o.weeks[0].blocks[1]]).toEqual([true, true]);
  });
  it("semaine compactée : mêmes places ; « abgerechnet » complète abMaId, pas maId ; un nom inconnu reste tel quel", () => {
    const s = { ...stand(), weeks: [{ tag: TAG, monday: "2026-12-21T11:00:00.000Z", blocks: [{ t: ["Nord"], d: [["22:00-06:00"]], p: [[["SIPO", "Person p1"]], [["SAKRA", "Person p1", "Person p2", "", "p1", ""]], [["SIPO", "Fremd"]]] }] }] };
    expect(personenEindeutig(s).stand.weeks[0].blocks[0].p).toEqual([[["SIPO", "Person p1", "", "", "p1"].slice(0, 2).concat(["", "", "p1"])], [["SAKRA", "Person p1", "Person p2", "", "p1", "p2"]], [["SIPO", "Fremd"]]]);
  });
  it("vielleichtDa : une personne dont on sait qu'elle est ailleurs n'est pas comptée deux fois", () => {
    const seg = { von: 0, bis: 480 }, m = new Map([["name:x", ["a", "b"]]]);
    expect(vielleichtDa([{ ressourceId: "name:x", segment: seg }, { ressourceId: "a", segment: seg }], m).map((z) => z.ressourceId)).toEqual(["b"]);
    expect(vielleichtDa([{ ressourceId: "a", segment: seg }], new Map())).toEqual([]);
  });
});
