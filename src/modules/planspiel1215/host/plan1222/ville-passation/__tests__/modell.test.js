import { describe, it, expect } from "vitest";
import { passationenBauen, fuerProfil, rueckText, bisText } from "../modell.js";

const H = "2026-12-22";
const kette = (id, name, nr, profil, { frist = "2026-12-23", fertig = null } = {}) => ({
  kette: { id, kontext: { folge: { modell: { id, name }, schritte: [1, 2, 3].map((n) => ({ nr: n, titel: `Schritt ${n}`, profil: n === nr || fertig ? profil : "qm" })) } } },
  lage: [1, 2, 3].map((n) => ({ nr: n, titel: `Schritt ${n}`, stand: n < nr ? "erledigt" : n === nr ? "offen" : "spaeter",
    aufgabe: n === nr ? { besitzerRolle: profil, deadline: frist } : n < nr && fertig ? { besitzerRolle: profil, erledigtAm: fertig } : null })),
});
const konten = [{ id: "k-f", drole: "fuhrpark", aktiv: true }, { id: "k-m", drole: "material", aktiv: true }];
const regler = { matrix: [{ profil: "fuhrpark", vertretung: "material" }, { profil: "material", vertretung: "fuhrpark" }, { profil: "qm", vertretung: null }] };
const basis = (o = {}) => ({ heute: H, profil: "chefin", konten, regler, uebergabe: { eigene: [], fuer_mich: [], leitung: [] }, quittungen: { leitung: [] }, entscheidungen: [],
  plan: { fenster: [{ id: "w1", profil_id: "k-f", von: "2026-12-21", bis: "2026-12-24" }] },
  ketten: [kette("a", "Fahrzeug-Schaden", 2, "fuhrpark", { frist: "2026-12-21", fertig: "2026-12-21T09:00:00Z" }), kette("b", "Anderes", 2, "lnb")], ...o });

describe("ville-passation · modell", () => {
  it("une absence lue devient une passation qui court : relais, dossiers ouverts, pas terminés dans la fenêtre", () => {
    const { passationen: [p] } = passationenBauen(basis());
    expect(p).toMatchObject({ von: "fuhrpark", an: "material", phase: "laeuft", offen: 1 });
    expect(p.dossiers.map((d) => d.name)).toEqual(["Fahrzeug-Schaden"]);
    expect(p.erledigt.map((d) => d.schritt)).toEqual(["Schritt 1"]);
    expect(p.warnungen).toContain("1 Dossier ist über der Frist.");
    expect(bisText(p)).toBe("bis 24.12.2026");
    expect(rueckText(p)).toBe("1 Dossier offen · 1 Schritt erledigt · 0 Entscheidungen");
  });
  it("bornes en heure de Berlin : 23:30 la veille du départ ne compte pas, 00:30 le jour même compte", () => {
    const mit = (am) => passationenBauen(basis({ ketten: [kette("a", "X", 2, "fuhrpark", { fertig: am })] })).passationen[0].erledigt.length;
    expect(mit("2026-12-20T22:30:00Z")).toBe(0);
    expect(mit("2026-12-20T23:30:00Z")).toBe(1);
    expect(mit("2026-12-24T22:30:00Z")).toBe(1);
    expect(mit("2026-12-24T23:30:00Z")).toBe(0);
  });
  it("une décision du relais pendant la fenêtre entre au résumé ; hors fenêtre ou d'un autre compte : non", () => {
    const d = (id, wer, am) => ({ id, phase: "entschieden", entschieden_von: wer, entschieden_am: am, objekt: "Bus", gewaehlt: "o1", optionen: [{ id: "o1", name: "Ersatzbus" }] });
    const p = passationenBauen(basis({ entscheidungen: [d("1", "k-m", "2026-12-22T08:00:00Z"), d("2", "k-m", "2026-12-19T08:00:00Z"), d("3", "k-x", "2026-12-22T08:00:00Z")] })).passationen[0];
    expect(p.entschieden.map((x) => x.text)).toEqual(["Bus: Ersatzbus"]);
  });
  it("retour : la passation finie reste une semaine, puis disparaît", () => {
    const am = (heute) => passationenBauen(basis({ heute })).passationen;
    expect(am("2026-12-25")[0].phase).toBe("zurueck");
    expect(am("2026-12-25")[0].stationen[4].stand).toBe("hier");
    expect(am("2026-12-31")).toHaveLength(1);
    expect(am("2027-01-01")).toHaveLength(0);
  });
  it("personne en face, ou le relais absent lui-même : dit", () => {
    const ohne = passationenBauen(basis({ regler: { matrix: [{ profil: "fuhrpark", vertretung: null }] } })).passationen[0];
    expect(ohne.an).toBe(null); expect(ohne.warnungen[0]).toMatch(/Niemand/);
    const beide = passationenBauen(basis({ plan: { fenster: [{ id: "w1", profil_id: "k-f", von: "2026-12-21", bis: "2026-12-24" }, { id: "w2", profil_id: "k-m", von: "2026-12-22", bis: null }] } })).passationen[0];
    expect(beide.warnungen).toContain("Die Vertretung ist in dieser Zeit selbst abwesend.");
  });
  it("une source pas lue se dit, jamais un zéro", () => {
    const m = passationenBauen(basis({ ketten: null, regler: null, uebergabe: null, entscheidungen: null }));
    const p = m.passationen[0];
    expect(p.an).toBe(undefined); expect(p.offen).toBe(null); expect(rueckText(p)).toMatch(/Dossiers offen: nicht gelesen/);
    expect(p.stationen.slice(0, 3).map((s) => s.stand)).toEqual(["ungelesen", "ungelesen", "ungelesen"]);
    expect(m.ungelesen).toHaveLength(4);
  });
  it("Lohn : jamais transmis, aucun dossier compté", () => {
    const p = passationenBauen(basis({ konten: [{ id: "k-f", drole: "lohn" }], ketten: [kette("a", "Lohnlauf", 2, "lohn")] })).passationen[0];
    expect(p).toMatchObject({ lohn: true, dossiers: null, erledigt: null, offen: null });
    expect(JSON.stringify(p)).not.toMatch(/Lohnlauf/);
  });
  it("notes : écrite puis lue par le relais", () => {
    const n = { id: "n1", fenster_id: "w1", archiviert: false };
    const st = (am) => passationenBauen(basis({ uebergabe: { eigene: [], leitung: [n] }, quittungen: { leitung: [{ uebergabe_id: "n1", gelesen_am: am }] } })).passationen[0].stationen.map((s) => s.stand);
    expect(st(null).slice(0, 2)).toEqual(["fertig", "fehlt"]);
    expect(st("2026-12-21T10:00:00Z").slice(0, 2)).toEqual(["fertig", "fertig"]);
  });
  it("vue du relais (sans plan) : la fin réelle lue, le début dit inconnu", () => {
    const m = passationenBauen(basis({ profil: "material", plan: null, konten: null, vertretung: { ich_vertrete: [{ profil: "fuhrpark", durch: "material", datum: H }] }, bisListe: [{ profil: "fuhrpark", bis: "2026-12-25" }] }));
    expect(m.passationen[0]).toMatchObject({ von: "fuhrpark", an: "material", ende: "2026-12-24", beginnUnbekannt: true });
    const mit = (vertrete) => passationenBauen(basis({ profil: "material", plan: null, konten: null, vertretung: { ich_vertrete: vertrete.map((profil) => ({ profil, durch: "material" })) }, uebergabe: { eigene: [], fuer_mich: [{ id: "n", tage: [H] }] }, quittungen: { fuer_mich: [{ uebergabe_id: "n", quittiert_am: null }] } })).passationen[0].stationen.map((x) => x.stand);
    expect(mit(["fuhrpark"]).slice(0, 2)).toEqual(["fertig", "fehlt"]); expect(mit(["fuhrpark", "qm"])[0]).toBe("ungelesen");
    expect(fuerProfil(m, "material")).toHaveLength(1); expect(fuerProfil(m, "qm")).toHaveLength(0);
  });
});
