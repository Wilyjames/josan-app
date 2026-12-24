// ANCIENS LOTS (23.12.2026) — le déclencheur de GF-21 (K23.7). Données inventées, aucune base réelle.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { BEFUND_WIEDERKEHR_SCHALTER } from "../logic.js";
import { zustandSetzen } from "../../zwillingZustand/zustand.js";
import { WIEDERKEHR_MELDEN_SCHALTER as S, wiederkehrMeldenAn, wiederkehrTour, punkteJeRegel, nichtGelesen, _wiederkehrVergessen } from "../wiederkehrMelden1223.js";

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
      expect(await wiederkehrTour({ digest: digest(fakt("ln_fehlt", "a")), melden, geste: true, tag: "2026-12-21" })).toBe(null);
    }
    expect(melden).not.toHaveBeenCalled();
  });
  it("AN : rien sans geste, sans lecture, sans porte ; un fait non mesuré est dit « non lu »", async () => {
    const melden = vi.fn(); const d = digest(fakt("ln_fehlt", "a")); const tag = "2026-12-21";
    await wiederkehrTour({ digest: d, melden, geste: false, tag });
    await wiederkehrTour({ digest: { ...d, gelesen: false }, melden, geste: true, tag });
    await wiederkehrTour({ digest: d, melden: null, geste: true, tag });
    expect(melden).not.toHaveBeenCalled();
    await wiederkehrTour({ digest: digest({ ...fakt("ln_fehlt", "a"), nichtGemessen: true }), melden, geste: true, tag });
    expect(melden).toHaveBeenCalledExactlyOnceWith({ tag, fakten: [], ungelesen: ["regel:ln_fehlt"] });   // non mesuré : ni vu, ni réglé
  });
  it("dix objets d'une même règle font un seul point", () => {
    expect(punkteJeRegel([fakt("ln_fehlt", 1), fakt("ln_fehlt", 2), fakt("beleg_fehlt", 1)]).map((p) => p.id)).toEqual(["regel:ln_fehlt", "regel:beleg_fehlt"]);
  });
  it("le nom est celui de la sorte de problème : jamais un projet, un nom ou un fait médical", () => {
    const lv = (x) => ({ id: "lv:" + x, regel: "lv_waechter", text: `LV-Wächter · Projekt ${x} · Los 1: LV fast verbraucht`, ziel: "projekte" });
    expect(punkteJeRegel([lv("Übung Eins"), lv("Übung Zwei")])).toEqual([{ id: "regel:lv_waechter", text: "LV-Wächter", ziel: "projekte", anzahl: 2 }]);
    expect(punkteJeRegel([{ ...fakt("ln_fehlt", 1), medizinisch: true }, { id: "x:1", regel: "unbekannt_vom_server", text: "Übung Erika fehlt" }, { id: "ohne" }, null])).toEqual([]);
    expect(punkteJeRegel([{ ...fakt("ln_fehlt", 1), text: "LN fehlt: Musterstadt" }])[0].text).toBe("LN fehlt");
  });
  it("une fois par jour et par état ; un échec se réessaie ; la file ENTIÈRE est dite, même vide", async () => {
    const d = digest(fakt("ln_fehlt", "a")); const tag = "2026-12-21";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const faellt = vi.fn().mockRejectedValue(new Error("offline"));
    expect(await wiederkehrTour({ digest: d, melden: faellt, geste: true, tag })).toBe(null);
    const melden = vi.fn().mockResolvedValue({});
    expect(await wiederkehrTour({ digest: d, melden, geste: true, tag })).toBe(1);
    expect(await wiederkehrTour({ digest: d, melden, geste: true, tag })).toBe(null);
    expect(await wiederkehrTour({ digest: digest(fakt("ln_fehlt", "b"), fakt("beleg_fehlt", 1)), melden, geste: true, tag })).toBe(2);
    expect(await wiederkehrTour({ digest: digest(), melden, geste: true, tag })).toBe(0);
    expect(await wiederkehrTour({ digest: digest(), melden, geste: true, tag: "2026-12-22", ungelesen: true })).toBe(null);
    expect(melden.mock.calls.map((c) => c[0].fakten.map((f) => f.id))).toEqual([["regel:ln_fehlt"], ["regel:ln_fehlt", "regel:beleg_fehlt"], []]);
    warn.mockRestore();
  });
  it("ce qui n'est pas lu est dit : une source en route, la file du serveur, une règle « nicht gemessen »", () => {
    expect(nichtGelesen({ stumm: [{ regel: "b" }, { regel: "a" }, { regel: "a" }] }, {}, "chefin")).toEqual(["regel:a", "regel:b"]);
    expect(nichtGelesen({ stumm: [] }, { wirdGelesen: ["ln"] }, "chefin")).toBe(true);
    _readFromFuerBank({ ...an, "zwilling:ein_zustand_1213": "an" });
    zustandSetzen(null); expect(nichtGelesen({ stumm: [] }, {}, "chefin")).toBe(true);
    zustandSetzen({ ich: ["chefin"], fakten: [] }); expect(nichtGelesen({ stumm: [] }, {}, "chefin")).toEqual([]); expect(nichtGelesen({ stumm: [] }, {}, "master")).toBe(true); zustandSetzen(null);
  });
  it("le cockpit l'appelle, juste après son Digest", () => {
    const q = readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8");
    expect(q).toContain("const digest = digestSicht(akteur, welt, dg); useWiederkehrMelden(ko, digest, welt, akteur);");
  });
});

describe("K7 (24.12) · une seule Aufgabe par jour, qui nomme les sortes et leur nombre et se ferme d'elle-même", () => {
  const T = (n) => `2026-12-${String(n).padStart(2, "0")}`, REGELN = Array.from({ length: 22 }, (_, i) => `art_${String(i + 1).padStart(2, "0")}`);
  const f = (ids, n = 1) => ids.map((id) => ({ id: `regel:${id}`, text: `Art ${id}`, anzahl: n }));
  const sagen = (tag, fakten, ungelesen = []) => { vi.setSystemTime(new Date(`${tag}T08:00:00Z`)); return koordinationRepository.faktenGesehen({ tag, fakten, ungelesen }); };
  const auf = async () => ((await sGet(KOORD_KEY, null)) || { todos: [] }).todos.filter((t) => t.refTabelle === "koordination_wiederkehr");
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); }); afterEach(() => vi.useRealTimers());

  it("22 sortes au troisième jour : UNE Aufgabe, pas 22 ; les noms et le nombre y sont", async () => {
    await sagen(T(1), f(REGELN)); await sagen(T(2), f(REGELN)); expect(await auf()).toHaveLength(0);
    expect((await sagen(T(3), f(REGELN, 4))).neueAufgaben).toHaveLength(1);
    const [t] = await auf(); expect(await auf()).toHaveLength(1);
    expect(t).toMatchObject({ besitzerRolle: "teamleiter", quelle: "auto_vorschlag", prioritaet: "wichtig", refId: `sammel:${T(3)}`, status: "offen", titel: "22 organisatorische Probleme klären: Art art_01, Art art_02, Art art_03 und 19 weitere" });
    for (const r of REGELN) expect(t.beschreibung).toContain(`· Art ${r}: 4`);
    expect(t.beschreibung).toContain("an mindestens 3 Tagen in 4 Wochen. Stand 03.12.2026"); expect(t.titel + t.beschreibung).not.toMatch(/[—–]/);
  });
  it("une sorte neuve entre dans la même Aufgabe ; une sorte réglée en sort ; plus aucune : elle se ferme, signée « Automatisch »", async () => {
    for (const n of [1, 2, 3]) await sagen(T(n), f(["a"]));
    for (const n of [4, 5, 6]) await sagen(T(n), f(["a", "b"]));
    let [t, ...rest] = await auf(); expect(rest).toEqual([]); expect(t.titel).toBe("2 organisatorische Probleme klären: Art a, Art b");
    await sagen(T(6), f(["b"])); [t] = await auf(); expect(t.titel).toBe("Organisatorisches Problem klären: Art b"); expect(t.status).toBe("offen");
    expect((await sagen(T(6), [])).geschlossen).toBe(t.id);
    [t, ...rest] = await auf(); expect(rest).toEqual([]); expect(t).toMatchObject({ status: "erledigt", nachweis: "Keiner der genannten Punkte ist mehr da." }); expect(t.statusVerlauf.at(-1)).toMatchObject({ von: "offen", nach: "erledigt", wer: "Automatisch" });
  });
  it("ce qui n'est pas lu n'est jamais tenu pour réglé", async () => {
    for (const n of [1, 2, 3]) await sagen(T(n), f(["a", "b"]));
    await sagen(T(3), [], true); expect((await auf())[0].status).toBe("offen");
    await sagen(T(3), f(["b"]), ["regel:a"]); expect((await auf())[0].titel).toBe("2 organisatorische Probleme klären: Art a, Art b");
    await sagen(T(3), [], ["regel:a"]); expect((await auf())[0]).toMatchObject({ status: "offen", titel: "Organisatorisches Problem klären: Art a" });
  });
  it("fermée à la main : pas de seconde le même jour ; une sorte arrivée à trois jours attend le lendemain, sans perdre ses jours", async () => {
    await sagen(T(2), f(["b"])); for (const n of [3, 4]) await sagen(T(n), f(["a", "b"].slice(0, n === 3 ? 1 : 2)));
    await sagen(T(5), f(["a"])); const [t] = await auf(); await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    await sagen(T(5), f(["a", "b"])); expect(await auf()).toHaveLength(1);
    await sagen(T(6), f(["a", "b"])); const l = await auf(); expect(l).toHaveLength(2); expect(l[1].titel).toBe("Organisatorisches Problem klären: Art b");
  });
  it("deux passages du même état : aucune écriture de plus ; un titre inchangé reste", async () => {
    for (const n of [1, 2, 3]) await sagen(T(n), f(["a"])); const vor = JSON.stringify(await sGet(KOORD_KEY, null)); await sagen(T(3), f(["a"])); await sagen(T(3), f(["a"]));
    const S1 = JSON.parse(vor), S2 = await sGet(KOORD_KEY, null); expect(S2.todos).toEqual(S1.todos);
  });
  it("une Aufgabe d'une autre origine n'est jamais touchée", async () => {
    const fremd = await koordinationRepository.todoSpeichern({ titel: "Von Hand", besitzerRolle: "teamleiter" });
    for (const n of [1, 2, 3]) await sagen(T(n), f(["a"])); await sagen(T(3), []);
    const l = (await sGet(KOORD_KEY, null)).todos; expect(l.find((t) => t.id === fremd.id).status).toBe("offen"); expect(l).toHaveLength(2);
  });
});
