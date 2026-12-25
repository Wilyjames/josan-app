// MA-TELEFON 24.12 — chaque chose qui attend le Mitarbeiter porte son bouton (knoepfe1224.js, LoesKnopf.jsx, knopfTun1224.js).
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const lauf = vi.hoisted(() => ({ auftraege: [], antwort: { ok: true } }));
vi.mock("../../../lib/assistent/auftragLauf.js", async (o) => ({ ...(await o()), auftragAusfuehren: async (a) => { lauf.auftraege.push(a); return lauf.antwort; } }));
import { KNOEPFE, knopfFuer, knopfFuerTyp, knopfHostSetzen, schichtVon, springen, themaVon } from "../knoepfe1224.js";
import { knopfTun } from "../knopfTun1224.js";
import { LoesZeile } from "../components/LoesKnopf.jsx";

const AN = { an: true }, tuer = () => {};
const IDS = ["bestaetigen", "unterschreiben", "ln", "nachweise", "psa-s1", "praesenz-s1", "ist-s1", "einweisung-s1", "unterweisung", "team-unterweisung", "fg", "tankbeleg", "verfuegbarkeit", "faden-ersatz", "faden-uebergabe", "faden-rueckfrage", "faden-bescheinigung", "faden-rueckzahlung", "k-p1", "glied-fahrt", "faden-ablauf"];
afterEach(() => { knopfHostSetzen(null); lauf.auftraege.length = 0; lauf.antwort = { ok: true }; });

describe("le bouton de chaque ligne", () => {
  it("aucune ligne sans bouton, avec ou sans « -ein »", () => { for (const id of IDS) for (const i of [id, `${id}-ein`]) expect(knopfFuer({ id: i, verb: "x", tuer }, AN)?.wort, i).toBeTruthy(); });
  it("clé éteinte ou app d'une autre personne : aucun", () => { expect(knopfFuer({ id: "fg", tuer }, { an: false })).toBeNull(); expect(knopfFuer({ id: "fg", tuer }, { an: true, nurLesen: true })).toBeNull(); expect(knopfFuerTyp("ln_anfordern", { an: true, nurLesen: true })).toBeNull(); });
  it("le mot dit l'effet, la Schicht est celle de la ligne", () => {
    expect(knopfFuer({ id: "bestaetigen", verb: "Schichten bestätigen", tuer }, AN).wort).toBe("Alle Schichten bestätigen"); expect(knopfFuer({ id: "bestaetigen", verb: "Schicht bestätigen", tuer }, AN).wort).toBe("Schicht bestätigen");
    expect(knopfFuer({ id: "psa-abc-ein", tuer }, AN).schicht).toBe("abc"); expect(schichtVon("fg")).toBeNull(); expect(themaVon("ist-abc-ein")).toBe("ist");
    expect(knopfFuer({ id: "ist-a", verb: "Zeiten neu erfassen", tuer }, AN).tun).toBeUndefined();   // refusée : jamais « wie geplant » en un appui
  });
  it("la demande du bureau mène au même geste que la ligne de Heute", () => { expect(knopfFuerTyp("tankbeleg_anfordern", AN).sprung).toBe(KNOEPFE.tankbeleg.sprung); expect(knopfFuerTyp("tankbeleg_mahnung", AN).wort).toBe("Tankbeleg fotografieren"); expect(knopfFuerTyp("schicht_bestaetigen", AN).tun).toBe("bestaetigen"); expect(knopfFuerTyp("dokument_anfordern", AN).wort).toBe("Dokument hochladen"); });
});

describe("l'appui", () => {
  const maKern = { name: "Enno Vogt", me: { id: "MA-1" }, nurLesen: false };
  const host = (x = {}) => knopfHostSetzen({ welt: () => ({ ma: {} }), tueren: { maKern }, psaq: { alt: 1 }, setPsaq: vi.fn(), name: "Enno Vogt", ...x });
  it("PSA : la même ligne que la case de la Schicht, sans toucher aux autres", async () => { const setPsaq = vi.fn(); host({ setPsaq }); const r = await knopfTun({ tun: "psa", schicht: "s1" }); expect(r.ok).toBe(true); expect(setPsaq.mock.calls[0][0]).toMatchObject({ alt: 1, s1: { name: "Enno Vogt" } }); });
  it("PSA pas lue : rien n'est écrit", async () => { const setPsaq = vi.fn(); host({ psaq: null, setPsaq }); expect((await knopfTun({ tun: "psa", schicht: "s1" })).ok).toBe(false); expect(setPsaq).not.toHaveBeenCalled(); });
  it("Fahrt : exactement celle que la ligne nomme ; sans numéro, rien ne part", async () => { host(); expect((await knopfTun({ tun: "fahrt", bezug: { fgId: "f7" } })).ok).toBe(true); expect(lauf.auftraege[0].schritte).toEqual([{ porte: "maMitfahrtJa", args: { fgId: "f7" }, text: "Die Mitfahrt bestätigen" }]); expect((await knopfTun({ tun: "fahrt", bezug: null })).ok).toBe(false); expect(lauf.auftraege).toHaveLength(1); });
  it("un refus se dit avec son motif ; en attente du réseau, jamais « fait »", async () => {
    host(); lauf.antwort = { ok: false, bericht: [{ stand: "gescheitert", refus: { text: "Die Fahrt ist weg." } }] }; expect(await knopfTun({ tun: "fahrt", bezug: { fgId: "f7" } })).toEqual({ ok: false, text: "Die Fahrt ist weg." });
    lauf.antwort = { ok: false, bericht: [{ stand: "wartet", refus: { text: "x" } }] }; const r = await knopfTun({ tun: "fahrt", bezug: { fgId: "f7" } }); expect(r).toMatchObject({ ok: true, wartet: true }); expect(r.text).toContain("Noch nicht gesendet");
  });
  it("sans app ouverte ou en vue empruntée : rien", async () => { expect((await knopfTun({ tun: "psa", schicht: "s" })).ok).toBe(false); host({ tueren: { maKern: { ...maKern, nurLesen: true } } }); expect((await knopfTun({ tun: "psa", schicht: "s" })).ok).toBe(false); });
});

describe("l'écran", () => {
  it("la ligne du 22.12. reste, le bouton est dessous, jamais un bouton dans un bouton", () => { const z = { id: "fg", verb: "Fahrgemeinschaft: Ich komme?", sub: "Di.", due: "bis heute", tuer }, h = renderToStaticMarkup(<LoesZeile z={z} k={knopfFuer(z, AN)} bild={null} fristKlasse="mx-due" />);
    expect(h).toMatch(/<button type="button" class="mx-task"[^>]*>(?:(?!<button).)*<\/button><div class="mx-loes-f"><span class="mx-due">bis heute<\/span><button [^>]*>Fahrt bestätigen<\/button><\/div>/); });
  it("l'endroit exact : l'onglet, puis chaque élément dès qu'il paraît ; la personne touche : on arrête", async () => {
    const da = {}, geklickt = []; let zeiger = null; const doc = { querySelector: (q) => da[q] || null, addEventListener: (a, f) => { zeiger = f; }, removeEventListener: () => {} }, el = (n, dann) => ({ click: () => { geklickt.push(n); if (dann) dann(); } });
    const tab = vi.fn(() => setTimeout(() => { da["#a"] = el("a", () => setTimeout(() => { da["#b"] = el("b"); }, 20)); }, 40));
    expect(await springen({ tab: "tank", tippe: ["#a", "#b"] }, { doc, tab, takt: 5 })).toBe(true); expect(tab).toHaveBeenCalledWith("tank"); expect(geklickt).toEqual(["a", "b"]);
    expect(await springen({ tippe: ["#fehlt"] }, { doc, tab, takt: 5, frist: 30 })).toBe(false); const p = springen({ tippe: ["#a"] }, { doc, tab, takt: 5 }); zeiger({ isTrusted: true }); expect(await p).toBe(false); expect(geklickt).toHaveLength(2);
  });
});
