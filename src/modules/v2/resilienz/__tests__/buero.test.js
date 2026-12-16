// V2 · T-C · Suppléance de bureau : quatre listes (11.2), R29 (un titulaire, puis le profil complet ; aucune durée tirée d'un nombre de règles).
import { describe, it, expect } from "vitest";
import { bueroAbwesenheit as rohAbwesenheit } from "../index.js";

// Règle de suppléance minimale pour le banc (la vraie, traegerAm, est injectée par le lecteur : elle atteint la paie).
function traegerStub(fid, tag, w) {
  if (!(w.funktionen || []).some((f) => f.id === fid)) return null;
  const abw = (p) => (w.fenster || []).some((f) => f.profil_id === p && f.von <= tag && tag <= f.bis);
  const wd = [1, 2, 3, 4, 5].includes(new Date(`${tag}T12:00:00Z`).getUTCDay());
  if (!wd) return { art: "ungedeckt", werktag: false };
  const z = (w.zuordnungen || []).filter((x) => x.funktion_id === fid);
  const h = z.filter((x) => x.art === "haupt" && !abw(x.profil_id));
  if (h.length) return { art: "haupt", traeger: h[0].profil_id, werktag: true };
  const v = z.filter((x) => x.art === "vertretung" && !abw(x.profil_id)).sort((a, b) => a.rang - b.rang);
  if (v.length) return { art: "vertretung", traeger: v[0].profil_id, rang: v[0].rang, werktag: true };
  return { art: "ungedeckt", werktag: true };
}
const bueroAbwesenheit = (o) => rohAbwesenheit({ traeger: traegerStub, ...o });

const welt = {
  funktionen: [{ id: "einsatzleitung", geteilt: true }, { id: "fuhrpark" }],
  zuordnungen: [
    { id: "z1", profil_id: "EL-1", funktion_id: "einsatzleitung", art: "haupt", gueltig_ab: "2026-01-01" },
    { id: "z2", profil_id: "EL-2", funktion_id: "einsatzleitung", art: "haupt", gueltig_ab: "2026-01-01" },
    { id: "z3", profil_id: "V-1", funktion_id: "einsatzleitung", art: "vertretung", rang: 1, gueltig_ab: "2026-01-01" },
  ],
};
const aufgaben = [
  { id: "t1", titel: "Plan Mittwoch bestätigen", funktion_id: "einsatzleitung", frist: "2026-12-16T10:00", dauerMin: 30, baustelle: "A" },
  { id: "t2", titel: "Ersatz Nachtschicht", funktion_id: "einsatzleitung", frist: "2026-12-16T12:00", dauerMin: 30, baustelle: "B" },
  { id: "t3", titel: "Rückmeldungen nachfassen", funktion_id: "einsatzleitung", frist: "2026-12-16T15:00", dauerMin: 30 },
  { id: "t4", titel: "Katalogzeile Tagesbericht", funktion_id: "einsatzleitung", frist: "2026-12-17T09:00", nurKatalog: true },
  { id: "t5", titel: "Fahrzeug bestätigen", funktion_id: "fuhrpark", frist: "2026-12-15T08:00", dauerMin: 15, baustelle: "B" },
  { id: "t6", titel: "Nach der Abwesenheit", funktion_id: "einsatzleitung", frist: "2026-12-21T08:00", dauerMin: 10 },
];

describe("R29 — absence d'UN titulaire", () => {
  it("le titulaire restant reprend ; la fonction sans titulaire reste sans destinataire", () => {
    const r = bueroAbwesenheit({ aufgaben, welt, abwesend: ["EL-1"], von: "2026-12-14", bis: "2026-12-18", kapazitaet: { "EL-2": 240 } });
    expect(r.faellig.map((a) => a.id)).toEqual(["t5", "t1", "t2", "t3", "t4"]);
    expect(r.uebernommen.map((a) => [a.id, a.traeger, a.art])).toEqual([["t1", "EL-2", "haupt"], ["t2", "EL-2", "haupt"], ["t3", "EL-2", "haupt"]]);
    expect(r.kapazitaet.map((a) => [a.id, a.kapazitaet])).toEqual([["t4", "unbekannt"]]);
    expect(r.ohneEmpfaenger.map((a) => a.id)).toEqual(["t5"]);
    expect(r.ersteRisikoFrist).toEqual({ id: "t5", frist: "2026-12-15T08:00", liste: "ohneEmpfaenger" });
  });
});

describe("R29 — absence du profil complet", () => {
  const r = bueroAbwesenheit({ aufgaben, welt, abwesend: ["EL-1", "EL-2"], von: "2026-12-14", bis: "2026-12-18", kapazitaet: { "V-1": 60 } });
  it("le relais habilité reprend dans sa capacité, le reste est « unzureichend » ou « unbekannt »", () => {
    expect(r.uebernommen.map((a) => [a.id, a.traeger, a.art, a.rang])).toEqual([["t1", "V-1", "vertretung", 1], ["t2", "V-1", "vertretung", 1]]);
    expect(r.kapazitaet.map((a) => [a.id, a.kapazitaet])).toEqual([["t3", "unzureichend"], ["t4", "unbekannt"]]);
    expect(r.kapazitaet[0].grund).toBe("1,5 Std. nötig, 1 Std. verfügbar am 2026-12-16");
    expect(r.ohneEmpfaenger.map((a) => a.id)).toEqual(["t5"]);
  });
  it("capacité inconnue → liste ③, jamais une reprise supposée", () => {
    const s = bueroAbwesenheit({ aufgaben, welt, abwesend: ["EL-1", "EL-2"], von: "2026-12-14", bis: "2026-12-18" });
    expect(s.uebernommen).toEqual([]);
    expect(s.kapazitaet.every((a) => a.kapazitaet === "unbekannt")).toBe(true);
  });
  it("droit manquant → sans destinataire", () => {
    const s = bueroAbwesenheit({ aufgaben: [{ ...aufgaben[0], recht: "plan_senden" }], welt, abwesend: ["EL-1", "EL-2"], von: "2026-12-14", bis: "2026-12-18", kapazitaet: { "V-1": 60 }, rechte: { "V-1": [] } });
    expect(s.ohneEmpfaenger[0].grund).toBe("Vertretung ohne das Recht „plan_senden“");
  });
});

describe("R29 — une durée ne se déduit pas d'un nombre de règles", () => {
  it("dix lignes de catalogue : aucune durée, aucune capacité calculée", () => {
    const zehn = Array.from({ length: 10 }, (_, i) => ({ id: `k${i}`, funktion_id: "einsatzleitung", frist: "2026-12-16", nurKatalog: true }));
    const r = bueroAbwesenheit({ aufgaben: zehn, welt, abwesend: ["EL-1"], von: "2026-12-14", bis: "2026-12-18", kapazitaet: { "EL-2": 480 } });
    expect(r.uebernommen).toHaveLength(0);
    expect(r.kapazitaet).toHaveLength(10);
    expect(r.faellig.every((a) => a.dauer === "nicht gemessen")).toBe(true);
    expect(r.hinweis).toBe("Nur Katalogzeilen bekannt: daraus wird keine Dauer abgeleitet.");
  });
  it("règle de suppléance absente : Daten fehlen, jamais une reprise supposée", () => expect(rohAbwesenheit({ aufgaben, von: "2026-12-14", bis: "2026-12-18" })).toEqual({ fehler: true, text: "Daten fehlen: Vertretungsregel nicht gelesen" }));
  it("période absente : Daten fehlen", () => expect(bueroAbwesenheit({ aufgaben })).toEqual({ fehler: true, text: "Daten fehlen: Zeitraum der Abwesenheit" }));
});
