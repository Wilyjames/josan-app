// Z1 / AUTO-RES (14.12.2026) — les mains (portes existantes), le passage, la carte. Données inventées, aucun nom réel.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aufgabeHand, psaHand, fgAnalyseHand, fgLage, fgAdressenGeladen } from "../haende.js";
import { ressourcenKarte, restStunden } from "../karte.js";
import RessourcenAutopilot, { RessourcenAutopilotAnsicht, ressourcenLauf } from "../RessourcenAutopilot.jsx";
import { autopilotRessourcenAn } from "../schalter.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);

function journal() {
  const z = new Map();
  const rpc = vi.fn(async (name, a) => {
    if (name === "ressourcen_autopilot_1214_beanspruchen") {
      if (!z.has(a.p_schluessel)) z.set(a.p_schluessel, { id: a.p_schluessel, zustand: "wartet", faellig: a.p_stunden === 0, faellig_ab: "x" });
      return { data: z.get(a.p_schluessel) };
    }
    const r = z.get(a.p_id);
    if (!r || r.zustand !== "wartet") return { data: { geaendert: false } };
    r.zustand = name.endsWith("ausgefuehrt") ? "ausgefuehrt" : "hinfaellig";
    return { data: { geaendert: true } };
  });
  return { rpc, z };
}

describe("① main Aufgabe (porte onAufgabe = todoSpeichern)", () => {
  it("crée par la porte avec la clé du fait ; tâche ouverte déjà là → hinfällig ; sans porte → pas de main", async () => {
    const onAufgabe = vi.fn(async () => ({ id: "t1" }));
    const hand = aufgabeHand({ onAufgabe, todos: [] });
    expect(await hand({ aufgabe: { refId: "f1", titel: "TÜV", clientRequestId: "f1" } })).toBe("ok");
    expect(onAufgabe).toHaveBeenCalledWith(expect.objectContaining({ refId: "f1", clientRequestId: "f1" }), expect.objectContaining({ id: "f1", automatisch: true }));
    const offen = [{ refTabelle: "entscheidungen", refId: "f1", status: "zugewiesen" }];
    const h2 = aufgabeHand({ onAufgabe, todos: offen });
    const vorher = onAufgabe.mock.calls.length;
    expect(await h2({ aufgabe: { refId: "f1" } })).toBe("hinfaellig");
    expect(onAufgabe.mock.calls.length).toBe(vorher);
    const zu = [{ refTabelle: "entscheidungen", refId: "f1", status: "erledigt" }];
    expect(await aufgabeHand({ onAufgabe, todos: zu })({ aufgabe: { refId: "f1" } })).toBe("ok");
    expect(onAufgabe).toHaveBeenLastCalledWith(expect.objectContaining({ clientRequestId: "f1#2" }), expect.anything());
    expect(aufgabeHand({ onAufgabe: null, todos: [] })).toBeNull();
    expect(await hand({ aufgabe: null })).toBe("hinfaellig");
  });
});

describe("② main PSA (porte psaBestellungSpeichern)", () => {
  it("brouillon « offen », clientRequestId = clé du journal ; plus sous le minimum → hinfällig", async () => {
    const speichern = vi.fn(async (b) => ({ id: "b1", ...b }));
    const artikel = [{ id: "a1", name: "Handschuhe", bestand: 1, mindest: 5 }, { id: "a2", name: "Helm", bestand: 9, mindest: 2 }];
    const hand = psaHand({ speichern, artikel });
    expect(await hand({ artikelId: "a1", menge: 4, schluessel: "res:psa:mindest:a1:2026-12-14" })).toBe("ok");
    expect(speichern).toHaveBeenCalledWith(expect.objectContaining({ artikelId: "a1", menge: 4, status: "offen", clientRequestId: "res:psa:mindest:a1:2026-12-14" }));
    expect(await hand({ artikelId: "a2", menge: 1, schluessel: "k" })).toBe("hinfaellig");
    expect(speichern).toHaveBeenCalledTimes(1);
  });
});

describe("③ main Fahrgemeinschaft (fonction du bouton « Analyse aktualisieren »)", () => {
  it("seulement la Baustelle et le jour affichés ; non enregistrée → erreur (le geste reste « wartet »)", async () => {
    const analysieren = vi.fn(async () => true);
    const hand = fgAnalyseHand({ analysieren, baustelle: "B1", datum: "2026-12-15" });
    expect(await hand({ baustelle: "B1", tag: "2026-12-15" })).toBe("ok");
    await expect(hand({ baustelle: "B2", tag: "2026-12-15" })).rejects.toThrow();
    const nein = fgAnalyseHand({ analysieren: async () => false, baustelle: "B1", datum: "2026-12-15" });
    await expect(nein({ baustelle: "B1", tag: "2026-12-15" })).rejects.toThrow();
    expect(analysieren).toHaveBeenCalledTimes(1);
  });
  it("fgLage : einsatz du jour affiché, analyse déjà là si une proposition existe ; adresses géocodées", () => {
    const l = fgLage({ datum: "2026-12-15", baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }], vorschlaege: [] });
    expect(l.einsaetze).toEqual([{ baustelle: "B1", tag: "2026-12-15", maIds: ["A", "B"] }]);
    expect(l.fgLetzteAnalyse).toEqual({});
    expect(fgLage({ datum: "2026-12-15", baustelle: "B1", eintraege: [], vorschlaege: [{ datum: "2026-12-15", baustelle: " b1 " }] }).fgLetzteAnalyse).toEqual({ "B1|2026-12-15": "da" });
    const gleich = (a, b) => a === b;
    const ma = [{ name: "A", start: "Ort 1" }];
    expect(fgAdressenGeladen({ eintraege: [{ name: "A" }], mitarbeiter: ma, koords: {}, gleich })).toBe(false);
    expect(fgAdressenGeladen({ eintraege: [{ name: "A" }], mitarbeiter: ma, koords: { "Ort 1": null }, gleich })).toBe(true);
  });
});

describe("le passage (planifier → mains de l'écran → journal)", () => {
  const jetzt = new Date("2026-12-14T10:00:00Z");
  it("clé AUS : rien appelé", async () => {
    const { rpc } = journal();
    const hand = vi.fn();
    expect(await ressourcenLauf({ lage: { fakten: [] }, haende: { aufgabe_anlegen: hand }, an: false, rpc, jetzt })).toEqual({ lauf: "aus", ergebnisse: [] });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("PSA : un brouillon par la porte, une seule fois (rejeu = rien), trace « automatisch »", async () => {
    const { rpc } = journal();
    const speichern = vi.fn(async (b) => b);
    const verlauf = vi.fn();
    const artikel = [{ id: "a1", name: "Handschuhe", bestand: 0, mindest: 3 }];
    const lage = { psaArtikel: artikel, psaBestellungen: [] };
    const haende = { psa_bestellentwurf: psaHand({ speichern, artikel }) };
    const r1 = await ressourcenLauf({ lage, haende, an: true, rpc, verlauf, jetzt });
    expect(r1.ausgefuehrt).toBe(1);
    await ressourcenLauf({ lage, haende, an: true, rpc, verlauf, jetzt });
    expect(speichern).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledTimes(1);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ akteur: "automatisch", rolle: "verwaltung" }));
  });
  it("ne réserve pas au journal un geste sans main sur cet écran", async () => {
    const { rpc } = journal();
    const r = await ressourcenLauf({ lage: { psaArtikel: [{ id: "a1", bestand: 0, mindest: 3 }], psaBestellungen: [] }, haende: {}, an: true, rpc, jetzt });
    expect(r.ergebnisse).toEqual([]);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("Fahrgemeinschaft : seulement le lendemain (Berlin)", async () => {
    const { rpc } = journal();
    const analysieren = vi.fn(async () => true);
    const mk = (datum) => ({ lage: fgLage({ datum, baustelle: "B1", eintraege: [{ name: "A" }, { name: "B" }], vorschlaege: [] }),
      haende: { fg_analyse: fgAnalyseHand({ analysieren, baustelle: "B1", datum }) } });
    await ressourcenLauf({ ...mk("2026-12-14"), an: true, rpc, jetzt });
    expect(analysieren).not.toHaveBeenCalled();
    const r = await ressourcenLauf({ ...mk("2026-12-15"), an: true, rpc, jetzt });
    expect(r.ausgefuehrt).toBe(1);
  });
});

describe("la carte", () => {
  it("logique : erledigt, par module, wartet = Einspruch en cours, heures en « Std. »", () => {
    const jetzt = Date.parse("2026-12-14T10:00:00Z");
    expect(restStunden("2026-12-15T09:30:00Z", jetzt)).toBe(24);
    expect(ressourcenKarte(null)).toBeNull();
    const k = ressourcenKarte({ erledigt: 3, je_modul: { psa: 2, fuhrpark: 1 },
      einspruch_laeuft: [{ id: "x", modul: "unterkunft", grund: "Automatisch: Auszug", faellig_ab: "2026-12-14T15:00:00Z" }] }, jetzt);
    expect(k.erledigt).toBe(3);
    expect(k.jeModul.map((m) => m.name)).toEqual(["Fuhrpark", "PSA"]);
    expect(k.wartet).toHaveLength(1);
    expect(k.satz).toContain("5 Std.");
    expect(ressourcenKarte({ erledigt: 0 }).satz).toBe("Nichts wartet auf dich — alles Weitere läuft von allein.");
  });
  it("clés AUS (défaut) : rien de monté, rien lu", () => {
    expect(autopilotRessourcenAn()).toBe(false);
    const rpc = vi.fn();
    expect(renderToStaticMarkup(<RessourcenAutopilot lage={{}} haende={{}} rpc={rpc} />)).toBe("");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("vue : textes allemands, Einspruch, « Std. »", () => {
    const k = ressourcenKarte({ erledigt: 2, je_modul: { material: 2 }, einspruch_laeuft: [{ id: "x", modul: "material", grund: "Miete beenden", faellig_ab: new Date(Date.now() + 3 * 3600000).toISOString() }] });
    const html = renderToStaticMarkup(<RessourcenAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    for (const w of ["Heute automatisch erledigt", "Wartet auf dich", "Material: 2", "Std.", "Einspruch", "Lohnbuchhaltung"]) expect(html).toContain(w);
    expect(html).toContain('data-res-auto="1214"');
  });
  it("feuille : pas de px sauf 1px, pas de #000 ; vue sans <select> ni input date/time", () => {
    const css = fs.readFileSync(path.join(HIER, "..", "ressourcen-autopilot-1214.css"), "utf8");
    expect(css.match(/\b(?!1px)\d+(\.\d+)?px\b/g)).toBeNull();
    expect(/#000\b|#000000\b/i.test(css)).toBe(false);
    const jsx = fs.readFileSync(path.join(HIER, "..", "RessourcenAutopilot.jsx"), "utf8");
    expect(/<select|type="(date|time)"/.test(jsx)).toBe(false);
  });
});
