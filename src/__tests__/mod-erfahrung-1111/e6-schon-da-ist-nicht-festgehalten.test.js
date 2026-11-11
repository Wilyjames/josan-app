// ============================================================
//  mod-erfahrung 6 — « FESTGEHALTEN » NE SE DIT QUE D'UNE LEÇON ÉCRITE.
//
//  Cas : la leçon « Schlüsselübergabe vorher telefonisch klären » (Unterkunft
//  « Pension Muster ») a été CLOSE en septembre. En novembre quelqu'un la
//  retape, mot pour mot. La porte la reconnaît (même id), n'écrit RIEN et rend
//  `{ neu: false }`. Avant : toast « Lehre festgehalten », champ vidé — et
//  aucune leçon dans la préparation, parce qu'elle est toujours close.
//  Attendu : le dire, garder la saisie, montrer le chemin (« wieder öffnen »).
//  Le banc joue la VRAIE porte (`_lehrenRepositoryRoh`) sur un magasin de banc.
//  Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { festhaltenAntwort, SCHON_DA_TEXT, SCHON_DA_GESCHLOSSEN_TEXT } from "../../modules/erfahrung/festhalten.js";

let alterWindow, alterLocal, daten, version;
beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); version = 1;
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, w) => { lokal.set(k, String(w)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const storage = {
    async get(key) { const r = daten.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { version += 1; daten.set(key, { value, version }); return { version }; },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, localStorage: globalThis.localStorage };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const LEHRE = { text: "Schlüsselübergabe vorher telefonisch klären", bereich: "unterkunft",
  geltung: { unterkunft: "Pension Muster" }, aktion: null, quelle: { verlaufIds: ["v1"] } };

describe("mod-erfahrung 6 — was die Karte von der Antwort der Tür sagt", () => {
  it("die echte Tür : neu → « Lehre festgehalten » ; dieselbe noch einmal → « gibt es schon » ; geschlossen → Weigerung, die Eingabe bleibt", async () => {
    const { _lehrenRepositoryRoh: tor } = await import("../../lib/erfahrung/repository.js");
    const erste = await tor.lehreSchreiben({ ...LEHRE, von: "Gerda Muster", drole: "master" });
    expect(erste.neu, JSON.stringify(erste)).toBe(true);
    expect(festhaltenAntwort(erste)).toEqual({ antwort: erste, ok: "Lehre festgehalten" });

    const zweite = await tor.lehreSchreiben({ ...LEHRE, von: "Gerda Muster", drole: "master" });
    expect(zweite.neu).toBe(false);
    const a2 = festhaltenAntwort(zweite);
    expect(a2.ok).toBe(SCHON_DA_TEXT);
    expect(a2.antwort.refus, "aktiv und schon da : keine Weigerung, das Feld darf sich leeren").toBeUndefined();

    const zu = await tor.lehreSchliessen({ id: erste.lehre.id, grund: "erledigt", von: "Gerda Muster", drole: "master" });
    expect(zu.art).toBe("geschlossen");
    const dritte = await tor.lehreSchreiben({ ...LEHRE, von: "Theo Muster", drole: "master" });
    expect(dritte.neu).toBe(false);
    expect((await tor.liste()).length, "nichts Neues geschrieben").toBe(1);
    const a3 = festhaltenAntwort(dritte);
    expect(a3.ok, "kein « festgehalten » für eine Lehre, die geschlossen bleibt").toBeNull();
    expect(a3.antwort.refus).toEqual({ code: "schon_da_geschlossen", text: SCHON_DA_GESCHLOSSEN_TEXT });
    expect(a3.antwort.lehre.id).toBe(erste.lehre.id);
  });
  it("eine Weigerung der Tür geht unverändert durch ; eine leere Antwort stürzt nicht ab", () => {
    const nein = { refus: { code: "ohne_text", text: "Ohne Text wird keine Lehre festgehalten." } };
    expect(festhaltenAntwort(nein).antwort).toBe(nein);
    expect(festhaltenAntwort(null)).toEqual({ antwort: null, ok: "Lehre festgehalten" });
  });
});
