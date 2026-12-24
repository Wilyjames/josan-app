// MA-3 24.12.2026 (F2) — « gesendet » seulement quand tout est parti et que rien n'a été refusé (lib/gesendet1224.js) ; l'écran de connexion (lib/wartetHier1224.js).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { schritt } from "../lib/gesendet1224.js";
import { wartetVorAnmeldung } from "../lib/wartetHier1224.js";
import { schalterLeserSetzen } from "../lib/schalterKarte.js";

describe("das Wort am Ende", () => {
  it("wartet länger, dann alles weg und online: gesendet", () => {
    let [z, f] = schritt(null, { offen: 2, nein: 0 }, 1000, true); expect(f).toBe(false);
    [z, f] = schritt(z, { offen: 0, nein: 0 }, 5000, false); expect(f).toBe(false);
    [z, f] = schritt(z, { offen: 0, nein: 0 }, 6000, true); expect([z, f]).toEqual([null, true]);
  });
  it("normales Senden unter 2,5 s: kein Wort", () => { const [z] = schritt(null, { offen: 1, nein: 0 }, 1000, true); expect(schritt(z, { offen: 0, nein: 0 }, 2000, true)[1]).toBe(false); });
  it("abgelehnt, beiseite gelegt oder verworfen: kein « gesendet »", () => { const [z] = schritt(null, { offen: 1, nein: 1 }, 0, true); expect(schritt(z, { offen: 0, nein: 2 }, 9000, true)[1]).toBe(false); });
  it("App neu geöffnet, es lag noch etwas da: das Wort kommt auch nach kurzer Zeit", () => { const [z] = schritt(null, { offen: 1, nein: 0 }, 50000, true, true); expect(schritt(z, { offen: 0, nein: 0 }, 50400, true)[1]).toBe(true); });
});

describe("vor der Anmeldung", () => {
  const platte = new Map();
  beforeEach(() => {
    platte.clear(); schalterLeserSetzen(() => ({ "ma:zwei_geraete_1224": "an" }));
    vi.stubGlobal("localStorage", { getItem: (k) => (platte.has(k) ? platte.get(k) : null), setItem: (k, v) => platte.set(k, v), removeItem: (k) => platte.delete(k), key: (i) => [...platte.keys()][i], get length() { return platte.size; } });
  });
  it("nichts da: kein Satz", () => { expect(wartetVorAnmeldung()).toBe(false); platte.set("ausstand:schreiben", "{}"); expect(wartetVorAnmeldung()).toBe(false); });
  it.each([["ausstand:schreiben", '{"state:antraege":{"json":"[]"}}'], ["ausstand:fremd", '{"k":{"state:x":{}}}'], ["josan:ma:status_wartet", '[{"konto":"k","ref":"r","status":"vorort"}]'], ["v2:beleg-ausgang", '{"a":{"konto":"k"}}'], ["josan:psa:unterschrift:warten:k", '[{"id":1}]']])("%s: Satz", (k, v) => { platte.set(k, v); expect(wartetVorAnmeldung()).toBe(true); });
  it("nur ein Eingang-Hinweis oder eine Ablehnung: kein Satz; Schalter aus: kein Satz", () => {
    platte.set("josan:chat:eingang:warten:k", '[{"id":1}]'); platte.set("v2:beleg-ausgang", '{"a":{"refus":"zu"}}'); expect(wartetVorAnmeldung()).toBe(false);
    platte.set("ausstand:schreiben", '{"state:fileindex":{"json":"[]","geparkt":{"ursache":"konto_unbekannt"}}}'); expect(wartetVorAnmeldung()).toBe(false);
    platte.set("ausstand:schreiben", '{"x":{}}'); expect(wartetVorAnmeldung()).toBe(true); schalterLeserSetzen(() => ({})); expect(wartetVorAnmeldung()).toBe(false);
  });
});
