// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, ordre de M2 07:20Z, ZÉRO ROUGE) : le corps de saveInfo
//  appelle désormais stableJson (App.jsx, export) et normTel (src/lib/format.js) ; le banc les donnait pas à
//  new Function → ReferenceError. Il les passe maintenant (stableJson lu tel quel dans App.jsx). Une assertion
//  ajoutée : stableJson est trouvé. Le reste ne change pas.
// ROUGE VOULU : « Mein Konto › Speichern » affiche « Gespeichert » même quand l'écriture de
// `state:dispoprofiles` est REFUSÉE (collision : un autre onglet / appareil a écrit avant) — l'écran dit
// alors en même temps « Gespeichert » et « „Disposition-Zugänge“: Ein anderes Gerät war schneller — deine
// Änderung wurde NICHT gespeichert » — à verdir par la correction dans src/legacy/App.jsx:17774-17776
// (KontoView.saveInfo : attendre le verdict de `setDispoProfiles`, comme le n°119 le fait pour setAntraege).
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local (r33 + PgRest) :
// onglet A et onglet B sur « Mein Konto » ; B enregistre « Vera Probe B » ; A (image périmée) enregistre
// « Vera Probe A » → les deux toasts ensemble, le nom saisi en A disparaît (B revient). Personnes inventées.
//
// Le banc exécute le VRAI corps de `saveInfo` (lu dans App.jsx, l'écran n'est pas exporté) avec des
// doublures : `setDispoProfiles` rend ce que le setter d'App rend (App.jsx:2205-2207) —
//   false (synchrone)        : contenu inchangé, rien n'est écrit ;
//   Promise<true>            : écrit ;
//   Promise<false>           : refusé (collision / droit) — spiegelSchreiben a déjà dit l'erreur.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normTel } from "../../lib/format.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const a = APP.indexOf("  const saveInfo=");
const b = APP.indexOf("  const upFoto=", a);
const KORPUS = APP.slice(a, b);
const sjA = APP.indexOf("export const stableJson=");
const stableJson = new Function(APP.slice(sjA, APP.indexOf("\n};\n", sjA) + 3).replace("export const stableJson=", "return "))();

function saveInfoBauen(setDispoProfiles, toasts) {
  const fabrik = new Function("em", "account", "drole", "pName", "pTel", "pGeb", "dispoProfiles", "setDispoProfiles", "toast", "tt", "stableJson", "normTel",
    KORPUS + "\nreturn saveInfo;");
  return fabrik("vera@bank.test", { email: "vera@bank.test" }, "verwaltung", "Vera Probe A", "", "", {},
    setDispoProfiles, (m, art) => toasts.push([m, art || "ok"]), (s) => s, stableJson, normTel);
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("PARCOURS 050 · Mein Konto : « Gespeichert » ne se dit que si c'est enregistré", () => {
  it("le corps de saveInfo est trouvé dans App.jsx", () => {
    expect(a).toBeGreaterThan(0);
    expect(KORPUS).toContain("setDispoProfiles");
    expect(typeof stableJson({ b: 1, a: 2 })).toBe("string");
  });
  it("écriture REFUSÉE (collision) → pas de « Gespeichert »", async () => {
    const toasts = [];
    await saveInfoBauen(() => Promise.resolve(false), toasts)();
    await ruhe(); await ruhe();
    expect(toasts.map(([m]) => m)).not.toContain("Gespeichert");
  });
  it("témoin : écriture acceptée → « Gespeichert »", async () => {
    const toasts = [];
    await saveInfoBauen(() => Promise.resolve(true), toasts)();
    await ruhe(); await ruhe();
    expect(toasts.map(([m]) => m)).toContain("Gespeichert");
  });
  it("témoin : rien de changé → aucun message d'erreur", async () => {
    const toasts = [];
    await saveInfoBauen(() => false, toasts)();
    await ruhe();
    expect(toasts.filter(([, art]) => art === "err")).toEqual([]);
  });
});
