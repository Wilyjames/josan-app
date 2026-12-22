// AU-6.20 (audit du Chef §6, contrôle 5) : la même commande dans les deux sens, la première contrainte, le plus petit changement recalculé.
import { describe, it, expect, vi } from "vitest";
import { stand, gelesen } from "./_woche.js";
import { auftragGang } from "../auftragGang.js";
import { auftragBlock } from "../malenAuftrag.js";
import { kleinsteZuerst, nachNaehe, wasWiegtMehr } from "../beideWege.js";

// Fonction 100 : deux personnes ; « Nord » en tient une le mardi 22.
const KANN = { "100 SI": [0, 1], "150 SA": [2, 3] };
const NORD = ["Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", 2]]];
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
async function spiele(s, tate, { vertrag = null, vertragAn = () => false, holen = null } = {}) {
  const L = [], h = gelesen(s), g = auftragGang({ holen: holen || (() => h), spaeter: (f) => L.push(f), neu: vi.fn(), vertragHolen: async () => vertrag, vertragAn });
  g.sicht(h); g.tat(["fahrzeug"]); for (const t of tate) g.tat(t); g.tat(["rechnen"]);
  for (let i = 0; i < 400; i += 1) { await Promise.resolve(); if (L.length) L.shift()(); }
  return { g, h, W: g.A.wege, html: auftragBlock(g.sicht(h), new Set()) };
}

describe("les deux sens sur la même commande", () => {
  it("impossible le mardi : A donne le jour voisin avec la même équipe, B garde le mardi et nomme le renfort qui suffit", async () => {
    const s = stand([NORD], KANN), avant = JSON.stringify(s);
    const { g, W, html } = await spiele(s, [["mehr", "100"], ["fest", "2026-12-22"]]);
    expect(g.A.eingabe.posten).toEqual({ 100: 2, 150: 1 }); expect(g.A.antwort.art).toBe("nein");
    expect(W.a).toMatchObject({ gefunden: true, aenderung: "Beginn 1 Tag früher als gewünscht" }); expect(W.a.start.iso).toBe("2026-12-21");
    expect(W.b.gefunden).toBe(true); expect(W.b.schranke.text).toMatch(/^Di 22\.12\.2026: 1 × .+ fehlt\. Mit Nachweis: 2, davon 1 schon eingeplant, 1 schon in diesem Team$/);
    expect(W.b.aenderung).toMatch(/^Von außen dazu: 1 × /);
    const t = text(html); expect(t).toContain("Zwei Wege für Di 22.12.2026"); expect(t).toContain("A: Team behalten, Termin suchen"); expect(t).toContain("B: Termin behalten, Team und Mittel suchen"); expect(t).toContain("Was zuerst blockiert"); expect(html).not.toMatch(/undefined|NaN|\[object|ma-\d/);
    expect(JSON.stringify(s)).toBe(avant);   // rien n'est réservé
  });
  it("le renfort annoncé suffit vraiment : avec lui, le même calcul tient ; une personne de moins, non", async () => {
    const { W, g } = await spiele(stand([NORD], { "100 SI": [0, 1], "150 SA": [2] }), [["mehr", "100"], ["fest", "2026-12-22"]]);
    expect(W.b.aenderung).toMatch(/1 × .*und 1 × /); expect(g.A.antwort.art).toBe("nein");
  });
  it("personne n'a le titre : la contrainte le dit, aucun jour ne va, B reste possible seulement de l'extérieur", async () => {
    const { W } = await spiele(stand([["Nord", 1, "07:00-15:00", [["100 SI", null], ["150 SA", 2]]]], { "150 SA": [2, 3] }), [["fest", "2026-12-23"]]);
    expect(W.a).toMatchObject({ gefunden: false, aenderung: null }); expect(W.a.schranke.text).toMatch(/Niemand hat dafür einen gültigen Nachweis$/); expect(W.a.geprueft).toBe(W.a.alle - 1);
    expect(W.b.aenderung).toMatch(/^Von außen dazu/);
  });
  it("la date du client va : aucun changement ; sans date choisie, l'écran la demande", async () => {
    const { W } = await spiele(stand([NORD], KANN), [["fest", "2026-12-23"]]); expect(W.a.aenderung).toBe("Keine Änderung nötig"); expect(W.b.aenderung).toBe("Keine Änderung nötig");
    const { W: ohne, html } = await spiele(stand([NORD], KANN), []); expect(ohne).toBeNull(); expect(text(html)).toContain("Wähle bei „Termin“ den Tag");
  });
  it("une saisie changée pendant la recherche annule les deux sens", async () => {
    const L = [], h = gelesen(stand([NORD], KANN)), g = auftragGang({ holen: () => h, spaeter: (f) => L.push(f), neu: vi.fn(), vertragHolen: async () => null, vertragAn: () => false });
    g.sicht(h); g.tat(["fest", "2026-12-22"]); g.tat(["rechnen"]); L.shift()(); await Promise.resolve(); expect(g.A.wegeLaeuft).toBe(true);
    g.tat(["frist", "2026-12-22"]); expect(g.A.wegeLaeuft).toBe(false); expect(g.A.wege).toBeNull();
  });
});

describe("l'ordre et le contrat", () => {
  it("les heures du client d'abord, puis le moins d'aide extérieure ; les dates de la plus proche à la plus lointaine", () => {
    expect(kleinsteZuerst([null, { minutenWeniger: 480, extern: 0, k: 1 }, { minutenWeniger: 0, extern: 2, k: 2 }, { minutenWeniger: 0, extern: 0, k: 3 }]).map((x) => x.k)).toEqual([3, 2, 1]);
    expect(nachNaehe([{ iso: "2026-12-30" }, { iso: "2026-12-24" }, { iso: "2026-12-22" }, { iso: "2026-12-23" }], "2026-12-23").map((x) => x.iso)).toEqual(["2026-12-22", "2026-12-24", "2026-12-30"]);
  });
  it("un service promis qui souffrirait : on compare Art et Priorität ; contrat non lu : rien n'est dit", () => {
    const s = { schlechter: ["Nord"], schlechterIds: [{ id: "t|0|1", baustelle: "Nord" }] }, V = { gelesen: true, weeks: [], zeilen: [{ projekt_kv_id: "p", baustellen: ["Nord"], auftragsart: "fest", vertragsprioritaet: 1 }] };
    expect(wasWiegtMehr(s, { art: "angefragt", prio: 2 }, V)).toBe("Schon versprochen: feste Bestellung, Priorität 1. Neuer Auftrag: angefragt, Priorität 2. Das Versprochene geht vor.");
    expect(wasWiegtMehr(s, { art: "fest", prio: 1 }, V)).toMatch(/entscheidet ein Mensch/); expect(wasWiegtMehr(s, { art: "fest" }, null)).toBe(""); expect(wasWiegtMehr({ schlechter: [] }, { art: "fest" }, V)).toBe("");
  });
  it("Art, Priorität et Los se choisissent par bouton, seulement clé AN ; vide = nicht hinterlegt", async () => {
    const aus = await spiele(stand([NORD], KANN), [["fest", "2026-12-23"]]); expect(text(aus.html)).not.toMatch(/Vertragspriorität|Stand des Loses/);
    const { html, g } = await spiele(stand([NORD], KANN), [["art", "angefragt"], ["prio", "2"], ["los", "in_arbeit"], ["fest", "2026-12-23"]], { vertragAn: () => true });
    expect(g.A.eingabe).toMatchObject({ art: "angefragt", prio: 2, los: "in_arbeit" }); const t = text(html); expect(t).toContain("Art: angefragt. Priorität 2. Los: in Arbeit. Nur für diese Rechnung"); expect(html).not.toMatch(/<select|\dpx/);
    g.tat(["prio", ""]); expect(g.A.eingabe.prio).toBeNull();
  });
});
