// ============================================================
//  VERNETZUNG V6.reprise · komm (17.12.2026) — recadrage de la Chefin : messages, brouillon au 2, envoi au 4.
//   ① envoi ≤ 4 : « An alle » (kommServer.alleSenden ↔ teamServer.alleZurueckziehen), Gruppe (gruppenServer.senden ↔
//     zurueckziehen) ; l'id est tirée une fois dans le brouillon ; texte vide : refus, rien d'envoyé
//   ② Ordnen ≤ 4 (archivieren, merken, stumm, anheften, Mitglieder) ; Aufgaben (Koordination) ; löschen/beenden ≤ 3
//   ③ les plafonds restants disent une raison technique ou légale
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, porte } = vi.hoisted(() => { const R = { rufe: [] };
  const porte = (praefix, namen, rueck = {}) => Object.fromEntries(namen.map((n) => [n, async (...a) => { R.rufe.push([`${praefix}.${n}`, ...a]); return rueck[n] || {}; }]));
  return { R, porte }; });
vi.mock("../../../modules/chat/rueckweg1224.js", () => ({ kommRueckweg: { mit: async (art, id) => { R.rufe.push(["weg.mit", art, id]); return "nr-1"; }, gruppeAngelegt: async () => "nr-2", zurueck: async (nr) => { R.rufe.push(["weg.zurueck", nr]); } } }));   // la vraie porte : src/__tests__/jumeau2-1224/komm-rueckweg*
vi.mock("../../../modules/dispoteam/kommServer.js", async (orig) => ({ ...(await orig()), kommServer: porte("komm", ["alleSenden", "alleReagieren", "alleErledigt", "gruppeErledigt", "anheften", "umfrageAnlegen", "umfrageSchliessen"]) }));
vi.mock("../../../modules/chat/teamRechte.js", async (orig) => ({ ...(await orig()), teamServer: porte("team", ["alleZurueckziehen", "alleEntfernen"]) }));
vi.mock("../../../modules/chat/gruppen.js", async (orig) => ({ ...(await orig()), gruppenServer: porte("gruppe", ["senden", "zurueckziehen", "anlegen", "verlassen", "mitgliederSetzen"]) }));
vi.mock("../../../modules/dispoteam/komm/chatArchiv.js", async (orig) => ({ ...(await orig()), chatArchiv: porte("archiv", ["setzen"]) }));
vi.mock("../../../modules/dispoteam/komm/dmStumm.js", async (orig) => ({ ...(await orig()), dmStumm: porte("stumm", ["setzen"]) }));
vi.mock("../../../modules/koordination/repository.js", async (orig) => ({ ...(await orig()), koordinationRepository: porte("ko", ["todoSpeichern", "todoStatus", "todoLoeschen", "todoPruefungAufheben"], { todoSpeichern: { id: "t9" } }) }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, KOMM_GESTEN } from "../wirkung/komm.js";
import { KOMM_REPRISE, KOMM_GRUENDE } from "../wirkung/kommReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · komm · ① envoi ≤ 4", () => {
  it("An alle : envoyé puis retiré ; même id au rejeu ; texte vide refusé", async () => {
    const a = await lauf("km.dispoteam.alleMitarbeiter.alleSenden", { text: "Morgen Start 6 Uhr" });
    expect(letzter()[0]).toBe("komm.alleSenden"); expect(letzter()[1]).toBe(a.e.id); expect(letzter()[2].text).toBe("Morgen Start 6 Uhr");
    expect(a.e.id).toBeTruthy();
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()).toEqual(["team.alleZurueckziehen", a.e.id]);
    R.rufe = []; await expect(lauf("km.dispoteam.alleMitarbeiter.alleSenden", { text: "  " })).rejects.toThrow(/Text/); expect(R.rufe).toEqual([]);
    const gr = await lauf("km.dispoteam.teamGruppe.teamGruppeSenden", { gruppe: "g1", text: "Bitte bestätigen" });
    expect(letzter()).toEqual(["gruppe.senden", "g1", gr.e.id, "Bitte bestätigen", false]);
    await gr.x.rueckgaengig(gr.e, {}, gr.erg); expect(letzter()).toEqual(["gruppe.zurueckziehen", gr.e.id]);
    expect([gesteDeckel(a.x), gesteDeckel(gr.x), gesteDeckel(g("km.chat.gruppeUnterweisung.gruppeSenden"))]).toEqual([4, 4, 4]);
  });
});

describe("V6.reprise · komm · ② Ordnen, Aufgaben", () => {
  it("an ↔ aus ; Mitglieder hinzu ↔ weg ; Aufgabe neu ↔ löschen ; prüfen ↔ aufheben ; löschen ≤ 3", async () => {
    const ar = await lauf("km.dispoteam.chatOrdnen.chatArchivieren", { zeile: "z1" }); expect(letzter()).toEqual(["archiv.setzen", "z1", true]);
    await ar.x.rueckgaengig(ar.e, {}, ar.erg); expect(letzter()).toEqual(["archiv.setzen", "z1", false]);
    const st = await lauf("km.dispoteam.chatOrdnen.dmStummSchalten", { partner: "k2", an: true }); await st.x.rueckgaengig(st.e, {}, st.erg); expect(letzter()).toEqual(["stumm.setzen", "k2", false]);
    const m = await lauf("km.chat.gruppeUnterweisung.gruppeVerwalten", { gruppe: "g1", hinzu: "a, b", weg: "c" });
    expect(letzter()).toEqual(["gruppe.mitgliederSetzen", "g1", ["a", "b"], ["c"]]);
    await m.x.rueckgaengig(m.e, {}, m.erg); expect(letzter()).toEqual(["gruppe.mitgliederSetzen", "g1", ["c"], ["a", "b"]]);
    const t = await lauf("km.todo.selbstAufgabe.selbstAufgabeAnlegen", { titel: "Belege sortieren" }); expect(letzter()[1]).toMatchObject({ titel: "Belege sortieren", quelle: "selbst" });
    await t.x.rueckgaengig(t.e, {}, t.erg); expect(letzter()).toEqual(["ko.todoLoeschen", "t9", "Rückgängig (Zwilling)"]);
    const p = await lauf("km.todo.aufgabePruefen.aufgabePruefen", { id: "t1" }); await p.x.rueckgaengig(p.e, {}, p.erg); expect(letzter()[0]).toBe("ko.todoPruefungAufheben");
    const lo = await lauf("km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen", { id: "n1" }); expect(letzter()).toEqual(["weg.mit", "alle_geloescht", "n1"]);
    await lo.x.rueckgaengig(lo.e, {}, lo.erg); expect(letzter()).toEqual(["weg.zurueck", "nr-1"]);
    await expect(lauf("km.dispoteam.umfrage.umfrageAnlegen", { faden: "f", frage: "Wann?", optionen: "Mo" })).rejects.toThrow(/zwei/);
    expect(KOMM_GESTEN.filter((x) => gesteDeckel(x, {}) === 3).every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
    expect(KOMM_GESTEN.filter((x) => gesteDeckel(x, {}) === 4).every((x) => typeof x.rueckgaengig === "function")).toBe(true);
  });
});

describe("V6.reprise · komm · ③ raisons", () => {
  it("chaque plafond sans exécuteur a sa raison nommée ; plus aucune raison de prudence", () => {
    for (const [id, r] of Object.entries(KOMM_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(KOMM_GRUENDE)).toContain(x.deckelGrund); }
    const erlaubt = new Set([...Object.values(KOMM_GRUENDE), "Die Nachricht ist dann schon bei den Leuten und lässt sich nicht zurückholen: nur nach Ja", "Handlung des Mitarbeiters selbst", "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an"]);
    expect(KOMM_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
  });
});
