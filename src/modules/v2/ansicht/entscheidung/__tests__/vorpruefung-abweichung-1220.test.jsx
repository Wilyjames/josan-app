// ============================================================
//  LOT concept:v2_vorpruefung_abweichung_1220 (20.12.2026, compte 3) — concept 14.3 point 3 (l. 1035) : montrer les écarts de la
//  pré-vérification et garder les actions valides ; sans effet opérationnel, pas de nouvelle étude.
//  ① pur : les écarts (vorher → jetzt), les sources non lues, les sources restées identiques ; l'effet sur les options = « nicht gelesen » ;
//  ② clé AUS : l'écran est identique à la base du lot — référence CALCULÉE à l'exécution (EntscheidungAnlegen.jsx de la base relu par
//  git, rendu avec le même parcours) : texte et arbre ; aucune empreinte figée ; ③ clé AN : le bloc des écarts + « Optionen übernehmen »
//  (remplit le formulaire, n'écrit rien) ; aucun appel en plus. Données inventées pour le banc seulement. UTC et Europe/Berlin.
// ============================================================
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach, afterAll } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { VERNETZUNG_SCHALTER } from "../../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "../../../../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER } from "../../../dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { EntscheidungAnlegen } from "../EntscheidungAnlegen.jsx";
import { ABWEICHUNG_SCHALTER, abweichungAn, abweichungZeilen, optionenUebernehmen, abweichungMehr } from "../abweichung1220.jsx";

const HIER = dirname(fileURLToPath(import.meta.url));
const BASIS_SHA = "25b885d07d";   // la tête du lot 1 (dossier-folge) : EntscheidungAnlegen.jsx y est tel qu'en prod 437ee538df
const REF = join(HIER, "..", "EntscheidungAnlegen.vor-abweichung-1220.jsx");
let Vorher;
beforeAll(async () => {
  const t = execFileSync("git", ["show", `${BASIS_SHA}:src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx`], { encoding: "utf8", maxBuffer: 1 << 24 });
  if (!t.includes("export function EntscheidungAnlegen")) throw new Error("référence « avant » illisible");
  writeFileSync(REF, t);
  Vorher = (await import(/* @vite-ignore */ REF)).EntscheidungAnlegen;
});
afterAll(() => { if (existsSync(REF)) unlinkSync(REF); });

const BASIS = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const LESUNG = { stand: [{ quelle: "Wochenplan", stand: "gelesen", version: "v1" }, { quelle: "Fahrzeuge", stand: "gelesen", version: "v7" }] };
const ANTWORTEN = {
  gleich: { gueltig: true, geaendert: [], nicht_gelesen: [], ohne_quellen: false },
  anders: { gueltig: false, geaendert: [{ quelle: "Wochenplan", alt: "v1", neu: "v2" }], nicht_gelesen: [], ohne_quellen: false },
  ungelesen: { gueltig: false, geaendert: [], nicht_gelesen: ["Fahrzeuge"], ohne_quellen: false },
  hash: { gueltig: false, geaendert: [{ quelle: "Wochenplan", alt: "a3f9c2d41b7e88aa", neu: "0123456789abcdef" }], nicht_gelesen: [], ohne_quellen: false },
  ohne: { gueltig: false, geaendert: [], nicht_gelesen: [], ohne_quellen: true },
  panne: { fehler: true, code: "42883" },
};
function server(antwort) {
  const dossiers = new Map();
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidung_speichern") {
      if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" });
      return { ...dossiers.get(a.p_id) };
    }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].map((d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) }));
    if (name === "zwilling_entscheidung_vorpruefen") return ANTWORTEN[antwort];
    return { fehler: true, code: "42883" };
  });
  return { dossiers, rpc };
}
const porten = { anlegen: async () => ({ id: "a1" }), nein: async () => ({}) };
const dienste = (S) => ({ rpc: S.rpc, gesten: () => gestenAlle(), lesung: async () => LESUNG,
  handeln: (a) => stufeHandeln(a, { ablauf: { "D9.e.zeuge": 3 } }, porten), nein: (a, g) => neinSagen(a, g, porten),
  jetzt: () => Date.UTC(2026, 11, 19, 9, 30), buero: () => true, bueroProfile: ["master"] });
beforeEach(() => {
  _bancGestenLeeren();
  gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

const abdruck = (z) => crypto.createHash("sha256").update(JSON.stringify(z.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([n, v]) => n !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), z.text(k)]))).digest("hex");
/** Parcours : liste vide → un dossier (2 options) → « Quellen neu prüfen ». Rend l'arbre à 3 stades, le texte, les appels. */
async function parcours(Ecran, k, antwort, { uebernehmen = false } = {}) {
  const S = server(antwort);
  const el = createElement(Ecran, { dienste: dienste(S), karte: k });
  zeichnen(el); await ruhe(); await ruhe();
  let z = zeichnen(el); const a = [abdruck(z)];
  const neu = () => { z = zeichnen(el); return z; };
  const feld = (n) => z.finde((x) => x.tag === "input" && x.props["data-feld"] === n)[0];
  feld("objekt").props.onChange({ target: { value: "Baustelle B-7: Fahrer fehlt" } }); neu();
  feld("option-0").props.onChange({ target: { value: "Erinnern" } }); neu();
  z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "e.erinnern")[0].props.onClick(); neu();
  feld("option-1").props.onChange({ target: { value: "Abwarten" } }); neu();
  await z.finde((x) => x.tag === "button" && x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); neu();
  a.push(abdruck(z));
  await z.finde((x) => x.tag === "button" && x.props["data-v2a"] === "pruefen")[0].props.onClick(); await ruhe(); await ruhe(); neu();
  a.push(abdruck(z));
  const vor = z.allesText();
  let nach = null, gespeichert = null;
  if (uebernehmen) {
    const b = z.finde((x) => x.tag === "button" && x.props["data-v2a"] === "uebernehmen");
    if (b.length) { const vorSpeichern = S.rpc.mock.calls.filter((c) => c[0] === "zwilling_entscheidung_speichern").length; b[0].props.onClick(); await ruhe(); neu();
      nach = { objekt: feld("objekt").props.value, o0: feld("option-0").props.value, o1: feld("option-1").props.value,
        gesteGewaehlt: z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "e.erinnern" && x.props["aria-pressed"] === true).length,
        text: z.allesText() };
      gespeichert = S.rpc.mock.calls.filter((c) => c[0] === "zwilling_entscheidung_speichern").length - vorSpeichern; }
  }
  return { a, vor, z, aufrufe: S.rpc.mock.calls.map((c) => c[0]), nach, gespeichert };
}

describe("① pur : die Abweichungen", () => {
  const D = { id: "ent-0000000000000001", objekt: "Baustelle B-7", diagnose: { quellen: { Wochenplan: "gelesen", Fahrzeuge: "gelesen", Lager: "nicht gelesen" } },
    optionen: [{ id: "v1", name: "Erinnern", geste: "e.erinnern" }, { id: "v2", name: "Abwarten", geste: null }, { id: "v3", name: "Alt", geste: "e.weg" }] };
  const V = (o) => ({ lief: true, gueltig: false, geaendert: [], nichtGelesen: [], ohneQuellen: false, ...o });
  it("Änderung mit lesbarer Version, unverändert bleibt gültig, die Wirkung auf die Optionen = nicht gelesen", () => {
    const r = abweichungZeilen(D, V({ geaendert: [{ quelle: "Wochenplan", alt: "v1", neu: "v2" }] }));
    expect(r.stand).toBe("abweichung");
    expect(r.zeilen).toEqual(["Geändert seit der Diagnose: Wochenplan (v1 → v2)", "Unverändert, diese Lesungen bleiben gültig: Fahrzeuge",
      "Wirkung der Abweichung auf die Optionen: nicht gelesen"]);
  });
  it("kein Hash, keine Kennung ; nicht gelesene Quelle ; Quelle ohne Lesung in der Diagnose zählt nicht als unverändert", () => {
    expect(abweichungZeilen(D, V({ geaendert: [{ quelle: "Wochenplan", alt: "a3f9c2d41b7e88aa", neu: "0123456789abcdef" }] })).zeilen[0]).toBe("Geändert seit der Diagnose: Wochenplan (Version geändert)");
    const r = abweichungZeilen(D, V({ nichtGelesen: ["Fahrzeuge"] }));
    expect(r.zeilen).toContain("Nicht gelesen: Fahrzeuge. Erst neu lesen.");
    expect(r.zeilen).toContain("Unverändert, diese Lesungen bleiben gültig: Wochenplan");
    expect(abweichungZeilen({ id: "x" }, V({ nichtGelesen: ["A"] })).zeilen).toContain("Unverändert: nicht gelesen");
  });
  it("gültig / ohne Quellen / Panne / nichts geprüft", () => {
    expect(abweichungZeilen(D, V({ gueltig: true })).zeilen).toEqual(["Keine Abweichung: die Freigabe bleibt, keine neue Prüfung nötig."]);
    expect(abweichungZeilen(D, V({ ohneQuellen: true })).stand).toBe("ohne_quellen");
    expect(abweichungZeilen(D, { lief: false, grund: "server" }).stand).toBe("nicht_gelesen");
    expect(abweichungZeilen(D, null)).toBe(null); expect(abweichungZeilen(D, undefined)).toBe(null);
    const alle = JSON.stringify(abweichungZeilen(D, V({ geaendert: [{ quelle: "Wochenplan", alt: "v1", neu: "v2" }], nichtGelesen: ["Lager"] })));
    expect(alle).not.toMatch(/ent-[0-9a-f]{16}|€|EUR/);
  });
  it("Optionen übernehmen : Objekt und Namen bleiben, ein verschwundener Geste wird « Nur lesen », höchstens 6, mindestens 2 Felder", () => {
    expect(optionenUebernehmen(D, ["e.erinnern"])).toEqual({ objekt: "Baustelle B-7", optionen: [{ name: "Erinnern", geste: "e.erinnern" }, { name: "Abwarten", geste: null }, { name: "Alt", geste: null }] });
    expect(optionenUebernehmen({ objekt: "O", optionen: [{ name: "Eine", geste: null }] }, []).optionen).toEqual([{ name: "Eine", geste: null }, { name: "", geste: null }]);
    expect(optionenUebernehmen({ objekt: "O", optionen: Array.from({ length: 9 }, (_, i) => ({ name: `o${i}` })) }, []).optionen.length).toBe(6);
    expect(optionenUebernehmen({ objekt: "O", optionen: [] }, [])).toBe(null); expect(optionenUebernehmen(null, [])).toBe(null);
  });
  it("die Klausel, und AUS gibt das übergebene Element zurück (Identität)", () => {
    expect(abweichungAn(karte([]))).toBe(false); expect(abweichungAn()).toBe(false);
    expect(abweichungAn(() => { throw new Error("x"); })).toBe(false);
    expect(abweichungAn((k) => (k === ABWEICHUNG_SCHALTER ? "an" : false))).toBe(false);
    expect(abweichungAn(karte([ABWEICHUNG_SCHALTER]))).toBe(true);
    const rest = { rest: true };
    expect(abweichungMehr({}, { lief: true, gueltig: false }, karte([]), rest)).toBe(rest);
    expect(abweichungMehr({}, null, karte([ABWEICHUNG_SCHALTER]), rest)).toBe(rest);   // AN, aber nichts geprüft : auch unverändert
  });
});

describe("② ③ der Bildschirm", () => {
  it("AUS (fehlt, « an » als Text, wirft) : Arbeitsstufen, Text und Appelle identisch zur Referenz — für jede Antwort des Servers", async () => {
    for (const antwort of Object.keys(ANTWORTEN)) {
      const vorher = await parcours(Vorher, karte(BASIS), antwort);
      expect(vorher.vor.length).toBeGreaterThan(100);
      const wirft = (k) => { if (k === ABWEICHUNG_SCHALTER) throw new Error("x"); return BASIS.includes(k); };
      const alsText = (k) => (k === ABWEICHUNG_SCHALTER ? "an" : BASIS.includes(k));
      for (const k of [karte(BASIS), alsText, wirft]) {
        abbauen();
        const jetzt = await parcours(EntscheidungAnlegen, k, antwort);
        expect(jetzt.a).toEqual(vorher.a);
        expect(jetzt.vor).toBe(vorher.vor);
        expect(jetzt.aufrufe).toEqual(vorher.aufrufe);
        expect(jetzt.z.finde((x) => x.props["data-v2a"] === "abweichung").length).toBe(0);
        abbauen();
      }
    }
  });
  it("AN, Abweichung : die Zeilen stehen im Bildschirm, nichts sonst ändert sich, kein Aufruf mehr", async () => {
    const aus = await parcours(EntscheidungAnlegen, karte(BASIS), "anders"); abbauen();
    const an = await parcours(EntscheidungAnlegen, karte([...BASIS, ABWEICHUNG_SCHALTER]), "anders");
    const b = an.z.finde((x) => x.props["data-v2a"] === "abweichung");
    expect(b.length).toBe(1);
    const t = an.z.text(b[0]);
    expect(t).toContain("Geändert seit der Diagnose: Wochenplan (v1 → v2)");
    expect(t).toContain("Unverändert, diese Lesungen bleiben gültig: Fahrzeuge");
    expect(t).toContain("Wirkung der Abweichung auf die Optionen: nicht gelesen");
    expect(t).not.toMatch(/ent-[0-9a-f]{16}|€|EUR/);
    expect(an.aufrufe).toEqual(aus.aufrufe);
    expect(an.a.slice(0, 2)).toEqual(aus.a.slice(0, 2));   // vor der Prüfung: gleicher Baum
    expect(an.a[2]).not.toBe(aus.a[2]);
  });
  it("AN, Quellen unverändert : Zeile « Keine Abweichung », kein Knopf ; ohne Prüfung nichts", async () => {
    const gl = await parcours(EntscheidungAnlegen, karte([...BASIS, ABWEICHUNG_SCHALTER]), "gleich", { uebernehmen: true });
    expect(gl.z.text(gl.z.finde((x) => x.props["data-v2a"] === "abweichung")[0])).toContain("Keine Abweichung: die Freigabe bleibt, keine neue Prüfung nötig.");
    expect(gl.nach).toBe(null);   // kein « Optionen übernehmen »
    abbauen();
    for (const [antwort, stand] of [["ungelesen", "abweichung"], ["ohne", "ohne_quellen"], ["panne", "nicht_gelesen"]]) {
      const r = await parcours(EntscheidungAnlegen, karte([...BASIS, ABWEICHUNG_SCHALTER]), antwort);
      expect(r.z.finde((x) => x.props["data-v2a"] === "abweichung")[0].props["data-stand"]).toBe(stand);
      abbauen();
    }
  });
  it("AN : « Optionen übernehmen » füllt das Formular, schreibt nichts", async () => {
    const r = await parcours(EntscheidungAnlegen, karte([...BASIS, ABWEICHUNG_SCHALTER]), "anders", { uebernehmen: true });
    expect(r.nach.objekt).toBe("Baustelle B-7: Fahrer fehlt");
    expect(r.nach.o0).toBe("Erinnern"); expect(r.nach.o1).toBe("Abwarten");
    expect(r.nach.gesteGewaehlt).toBe(1);
    expect(r.nach.text).toContain("Optionen übernommen. Bitte prüfen und speichern.");
    expect(r.gespeichert).toBe(0);   // aucune écriture déclenchée par le bouton
  });
});
