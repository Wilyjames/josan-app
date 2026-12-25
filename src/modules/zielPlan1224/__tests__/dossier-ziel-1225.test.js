// ZWILLING-SMART-4 · 25.12 — le dossier en main devient le but des trois plans, et reçoit la preuve. DONNÉES INVENTÉES, dépôt en mémoire.
import { describe, it, expect } from "vitest";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { dossierOeffnen, dossierStand, dossierWahl } from "../../../lib/zwilling/dossier1225.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus, ZP_TUER } from "../uebernehmen.js";
import { kastenAus, zielPlanTueren } from "../uebernehmenTuer.js";
import { eingetragenText } from "../nachJa.js";
import { beweisNach, beweisWeg, dossierMarke, vomDossierGeloest, zielAusDossier } from "../dossierZiel.js";

const W = welt4Wochen({ wochen: 2 }), MONTAG = "2026-11-30", X = "Baustelle X", kopie = (x) => JSON.parse(JSON.stringify(x));
const kasten = (posten, tage, { titel = X, uhr = "06:00-14:00" } = {}) => kastenAus({ baustelle: titel, uhrzeit: uhr, tage, zeilen: posten.map((p) => ({ funktion: p.f, perDay: Object.fromEntries(tage.map((d) => [d, { name: p.wer || "", maId: p.wer ? "ma-999" : "" }])) })) });
function mit(...kaesten) { const weeks = W.wochen.map((w) => kopie(wocheEntpacken(w))), w = weeks[1], ab = w.blocks.length; w.blocks.push(...kaesten); return { stand: { weeks, sd: W.stammdaten, verf: null }, w, ab }; }
const id = (b, d, m = MONTAG) => `schicht:${m}:${b}-${d}`, dos = (ids, mehr = {}) => dossierOeffnen({ art: "person", titel: "Es fehlt jemand", dinge: ids.map((i) => ({ id: i })), ...mehr });
const rechne = (stand, d, mehr = {}) => dreiPlaene(stand, { heute: W.von, ziel: { baustelle: "Neue Baustelle", ...zielAusDossier(d), ...mehr }, rolle: "chefin" });
const SI = { f: "100 SI" }, SA = { f: "150 SA" }, DA = { f: "300 SAS", wer: "Testperson 999" };
function haus(woche) { const lager = { woche: kopie(woche) };
  const repo = async () => ({ readWeek: async () => kopie(lager.woche), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(kopie(lager.woche)); if (!x) return { gespeichert: false }; lager.woche = x; return { gespeichert: true, woche: kopie(x) }; } });
  return { lager, t: zielPlanTueren({ repo, verlauf: async () => {}, monatZu: async () => null, nachlesen: () => {} }) }; }

describe("le dossier → le but", () => {
  it("lieu, heure, jours et postes viennent du plan ; qui est déjà là se dit ; seuls les jours cochés sont cherchés", () => {
    const m = mit(kasten([SI, SA, DA], [0, 1, 2, 3])), d = dossierWahl(dos([id(m.ab, 0), id(m.ab, 1), id(m.ab, 2)]), { ding: { [id(m.ab, 1)]: false } }), R = rechne(m.stand, d);
    expect(R.ziel).toMatchObject({ baustelle: X, personenJeSchicht: 2, schicht: { von: "06:00", bis: "14:00" } }); expect(R.ziel.tage.map((t) => t.index)).toEqual([0, 2]);
    expect(R.ziel.dossier.satz).toBe("1 ist schon da, 2 werden gesucht."); expect(R.ziel.schonDa).toBeUndefined(); expect(R.plaene.length).toBeGreaterThan(0); expect(R.plaene[0].tage.every((t) => t.personen.length === 2)).toBe(true);
  });
  it("« 100 SI » et « 100 » : la même Funktion, des personnes de la maison conviennent", () => {
    const m = mit(kasten([SI], [0])), d = dos([id(m.ab, 0)]); expect(rechne(m.stand, d).plaene.some((p) => p.personen > 0 && !p.externPosten)).toBe(true);
    for (const f of ["100", "100 SI"]) expect(dreiPlaene(m.stand, { heute: W.von, ziel: { baustelle: "Baustelle Z", montag: MONTAG, von: "06:00", bis: "14:00", tage: [0], posten: [{ funktion: f, anzahl: 1 }] } }).plaene[0].personen, f).toBe(1);
  });
  it("un poste rempli entre-temps n'est pas cherché deux fois ; tout rempli : rien, et la page le dit", () => {
    const m = mit(kasten([SI, SA], [0])), d = dos([id(m.ab, 0)]); m.w.blocks[m.ab].pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Testperson 999", maId: "ma-999", abgerechnet: "" };
    expect(rechne(m.stand, d).ziel.team).toHaveLength(1); m.w.blocks[m.ab].pers[1].perDay[0].gemeldet = "Testperson 998";
    const R = rechne(m.stand, d); expect(R.plaene).toEqual([]); expect(R.satz).toContain("Hier fehlt niemand mehr");
  });
  it("autre lieu, autre heure, autre semaine : nommés, jamais mélangés", () => {
    const m = mit(kasten([SI], [0]), kasten([SI], [0], { titel: "Baustelle Y" }), kasten([SI], [1], { uhr: "22:00-06:00" })), R = rechne(m.stand, dos([id(m.ab, 0), id(m.ab + 1, 0), id(m.ab + 2, 1), id(0, 0, "2026-12-07")]));
    expect(R.ziel.baustelle).toBe(X); expect(R.ziel.personenJeSchicht).toBe(1); expect(R.ziel.dossier.satz).toContain("2 weitere Schichten im Dossier haben einen anderen Ort oder eine andere Uhrzeit und bleiben offen."); expect(R.ziel.dossier.satz).toContain("Eine weitere Schicht liegt in einer späteren Woche.");
  });
  it("pas d'heure, Schicht passée, deux Funktionen, Kasten disparu : une phrase juste, aucun plan inventé", () => {
    const a = mit(kasten([SI], [0], { uhr: "" })); expect(rechne(a.stand, dos([id(a.ab, 0)])).satz).toContain("Die Uhrzeit fehlt im Wochenplan");
    const b = mit(kasten([SI], [0])); expect(dreiPlaene(b.stand, { heute: "2026-12-02", ziel: zielAusDossier(dos([id(b.ab, 0)])) }).satz).toBe("Die gewählten Schichten sind schon vorbei.");
    b.w.blocks[b.ab].pers[0].perDay[0].zweitfunktion = "210 BB"; expect(rechne(b.stand, dos([id(b.ab, 0)])).satz).toContain("zwei Funktionen"); expect(rechne(b.stand, dos([id(999, 0)])).satz).toContain("Hier fehlt niemand mehr");
  });
  it("semaine pas lue : elle est demandée", () => expect(rechne(mit().stand, dos([id(0, 0, "2027-03-01")]))).toMatchObject({ gelesen: false, fehlt: ["2027-03-01"] }));
  it("autre sorte de dossier, rien de coché, fausse Kennung : aucun but ; Probe : marquée", () => {
    expect(zielAusDossier(dossierOeffnen({ art: "beleg", dinge: ["anfrage:1"] }))).toBe(null); expect(zielAusDossier(dossierWahl(dos([id(1, 0)]), { nur: [] }))).toBe(null); expect(zielAusDossier(dos(["schicht:1-1"]))).toBe(null); expect(zielAusDossier(null)).toBe(null);
    expect(zielAusDossier(dos([id(1, 0)], { modus: "simulation" })).probe).toBe(true); expect(zielAusDossier(dos([id(1, 0)])).probe).toBeUndefined(); expect(dossierMarke(dos([id(1, 0)]))).not.toBe(dossierMarke(dossierWahl(dos([id(1, 0)]), { nur: [] })));
  });
  it("changé à la main : un but ordinaire, avec ce qui était montré", () => {
    const m = mit(kasten([SI, DA], [0, 1])), d = dos([id(m.ab, 0), id(m.ab, 1)]), R = rechne(m.stand, d), z = vomDossierGeloest(zielAusDossier(d), R.ziel);
    expect(z).toMatchObject({ baustelle: X, von: "06:00", bis: "14:00", tage: [0, 1], zusaetzlich: true }); expect(z.kaesten).toBeUndefined(); expect(vomDossierGeloest({ baustelle: "A" }, R.ziel)).toEqual({ baustelle: "A" });
  });
});
describe("l'appui et la preuve", () => {
  it("après le oui, la phrase dit ce qui est fait", () => {
    expect(eingetragenText("füllt 8 offene Posten in Bf (Nord) X (Mo, Di)")).toBe("8 offene Posten in Bf (Nord) X besetzt (Mo, Di)"); expect(eingetragenText("neuer Eintrag")).toBe("Eingetragen: neuer Eintrag");
    expect(eingetragenText("füllt 1 offenen Posten in X (Mo); neuer Eintrag für 1 weiteren Posten (Di)")).toBe("1 offener Posten in X besetzt (Mo); neuer Eintrag für 1 weiteren Posten (Di)");
  });
  it("deux Kästen pareils : celui du dossier est rempli, pas l'autre ; preuve « eingetragen », « gesendet » si tous l'ont, jamais « geprueft » ; « Rückgängig » l'efface", async () => {
    const m = mit(kasten([SI], [0]), kasten([SI], [0])), ding = id(m.ab + 1, 0), d = dos([ding]), R = rechne(m.stand, d), a = auftragAus(R.plaene.find((p) => p.externPosten === 0) || R.plaene[0], R, m.stand), h = haus(m.w);
    const r = await h.t[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" }); expect(r).toMatchObject({ ok: true, neu: null }); expect(r.gefuellt.map((g) => g.block)).toEqual([m.ab + 1]); expect(h.lager.woche.blocks[m.ab].pers[0].perDay[0].gemeldet).toBe("");
    const AM = "2026-11-30T09:00:00.000Z", nur = beweisNach(d, m.w, r, AM); expect(nur.beweis.map((b) => b.stand)).toEqual(["eingetragen"]); expect(dossierStand(nur)).toBe("unterwegs");
    const mitTeam = beweisNach(d, m.w, { ...r, team: { an: [{ maId: r.gefuellt[0].maId }], ohne: [] } }, AM); expect(mitTeam.beweis.map((b) => b.stand)).toEqual(["eingetragen", "gesendet"]); expect(beweisWeg(mitTeam, AM).beweis).toEqual([]);
  });
  it("une place reste ouverte : aucune preuve pour cette Schicht", () => {
    const m = mit(kasten([SI, SA], [0])), d = dos([id(m.ab, 0)]); expect(beweisNach(d, m.w, { gefuellt: [{ block: m.ab, tag: 0, maId: "a" }] }, "2026-11-30T09:00:00.000Z").beweis).toEqual([]);
  });
});
