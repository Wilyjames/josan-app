// ANCIENS LOTS (23.12.2026) — le déclencheur de GF-21 (K23.7). Données inventées, aucune base réelle.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { BEFUND_WIEDERKEHR_SCHALTER } from "../logic.js";
import { WIEDERKEHR_MELDEN_SCHALTER as S, wiederkehrMeldenAn, wiederkehrTour, punkteJeRegel, _wiederkehrVergessen } from "../wiederkehrMelden1223.js";

const an = { [S]: "an", [BEFUND_WIEDERKEHR_SCHALTER]: "an" };
const fakt = (regel, x) => ({ id: `${regel}:${x}`, regel, text: "LN fehlt", ziel: "ln" });
const digest = (...fakten) => ({ gelesen: true, fakten });
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _wiederkehrVergessen(); _readFromFuerBank(an); });
afterEach(() => { _readFromFuerBank(null); });

describe("la répétition d'un fait est notée par l'écran", () => {
  it("AUS : carte vide, ou une seule des deux clés : la porte n'est pas appelée", async () => {
    const melden = vi.fn();
    for (const k of [{}, { [S]: "an" }, { [BEFUND_WIEDERKEHR_SCHALTER]: "an" }]) {
      _readFromFuerBank(k); expect(wiederkehrMeldenAn()).toBe(false);
      expect(await wiederkehrTour({ digest: digest(fakt("ln_fehlt", "a")), melden, geste: true, tag: "2026-12-21" })).toBe(0);
    }
    expect(melden).not.toHaveBeenCalled();
  });
  it("AN : rien sans geste, sans lecture, sans fait mesuré, sans porte", async () => {
    const melden = vi.fn(); const d = digest(fakt("ln_fehlt", "a")); const tag = "2026-12-21";
    await wiederkehrTour({ digest: d, melden, geste: false, tag });
    await wiederkehrTour({ digest: { ...d, gelesen: false }, melden, geste: true, tag });
    await wiederkehrTour({ digest: digest({ ...fakt("ln_fehlt", "a"), nichtGemessen: true }), melden, geste: true, tag });
    await wiederkehrTour({ digest: d, melden: null, geste: true, tag });
    expect(melden).not.toHaveBeenCalled();
  });
  it("dix objets d'une même règle font un seul point", () => {
    expect(punkteJeRegel([fakt("ln_fehlt", 1), fakt("ln_fehlt", 2), fakt("beleg_fehlt", 1)]).map((p) => p.id)).toEqual(["regel:ln_fehlt", "regel:beleg_fehlt"]);
  });
  it("le nom est celui de la sorte de problème : jamais un projet, un nom ou un fait médical", () => {
    const lv = (x) => ({ id: "lv:" + x, regel: "lv_waechter", text: `LV-Wächter · Projekt ${x} · Los 1: LV fast verbraucht`, ziel: "projekte" });
    expect(punkteJeRegel([lv("Übung Eins"), lv("Übung Zwei")])).toEqual([{ id: "regel:lv_waechter", text: "LV-Wächter", ziel: "projekte" }]);
    expect(punkteJeRegel([{ ...fakt("ln_fehlt", 1), medizinisch: true }, { id: "x:1", regel: "unbekannt_vom_server", text: "Übung Erika fehlt" }, { id: "ohne" }, null])).toEqual([]);
    expect(punkteJeRegel([{ ...fakt("ln_fehlt", 1), text: "LN fehlt: Musterstadt" }])[0].text).toBe("LN fehlt");
  });
  it("une fois par jour et par chargement ; un échec se réessaie", async () => {
    const d = digest(fakt("ln_fehlt", "a")); const tag = "2026-12-21";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const faellt = vi.fn().mockRejectedValue(new Error("offline"));
    expect(await wiederkehrTour({ digest: d, melden: faellt, geste: true, tag })).toBe(0);
    const melden = vi.fn().mockResolvedValue({});
    expect(await wiederkehrTour({ digest: d, melden, geste: true, tag })).toBe(1);
    expect(await wiederkehrTour({ digest: d, melden, geste: true, tag })).toBe(0);
    expect(await wiederkehrTour({ digest: digest(fakt("ln_fehlt", "b"), fakt("beleg_fehlt", 1)), melden, geste: true, tag })).toBe(1);   // seul le point neuf
    expect(melden.mock.calls.map((c) => c[0].fakten.map((f) => f.id))).toEqual([["regel:ln_fehlt"], ["regel:beleg_fehlt"]]);
    warn.mockRestore();
  });
  it("la vraie porte : trois jours, dix chantiers, UNE Aufgabe au Teamleiter ; ouverte, elle n'est pas doublée", async () => {
    const heute = new Date(); const tagVor = (n) => new Date(heute.getTime() - n * 864e5).toISOString().slice(0, 10);
    const d = digest(...Array.from({ length: 10 }, (_, i) => fakt("ln_fehlt", i)));
    const melden = (a) => koordinationRepository.faktenGesehen(a);
    const auf = async () => ((await sGet(KOORD_KEY, null)) || { todos: [] }).todos.filter((t) => t.refId === "regel:ln_fehlt");
    for (const n of [6, 5]) await wiederkehrTour({ digest: d, melden, geste: true, tag: tagVor(n) });
    expect(await auf()).toHaveLength(0);
    for (const n of [4, 3, 2, 1]) await wiederkehrTour({ digest: d, melden, geste: true, tag: tagVor(n) });
    const t = await auf();
    expect(t).toHaveLength(1);
    expect(t[0]).toMatchObject({ titel: "Organisatorisches Problem klären: LN fehlt", besitzerRolle: "teamleiter" });
  });
  it("le cockpit l'appelle, juste après son Digest", () => {
    const q = readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8");
    expect(q).toContain("const digest = digestSicht(akteur, welt, dg); useWiederkehrMelden(ko, digest);");
  });
});
