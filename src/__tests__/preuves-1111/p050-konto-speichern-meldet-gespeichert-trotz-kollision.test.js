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
import { startWahlSetzen } from "../../modules/schale/startWahl.js";   // T44 · 41 P47 : voir le harnais, plus bas
import { isoDay } from "../../lib/dates.js";   // rot-g 10.12 : saveInfo lit FIX4()/isoDay (app:fix_tranche4_1208) — harnais complété, clé ALLUMÉE comme en prod (même geste que P060-F4/F5, 5e4eb51d29)
import { nameLeerUrteil } from "../../modules/konto/nameLeerHinweis.js";   // T44 konto:name_leer_hinweis : voir le commentaire du harnais ci-dessous

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const a = APP.indexOf("  const saveInfo=");
const b = APP.indexOf("  const upFoto=", a);
const KORPUS = APP.slice(a, b);

// u-app1-g : harnais complété — saveInfo lit aussi stableJson (P060-F4, l'App) et normTel (P070-08) ; assertions inchangées.
// T44 · 41 P47 : MÊME GESTE, même raison. `saveInfo` lit maintenant quatre noms
// de plus, ceux de la coche F15 (QCM du 30.10.2026), posée sous la clé
// `schale:qcm_p1_schirm` — ÉTEINTE. Le harnais est complété, pas allégé :
// aucune assertion n'est touchée, et la clé est injectée ÉTEINTE, donc le
// corps mesuré est exactement celui d'avant (`kNeu` vaut `kBasis`). Si le
// code se mettait à écrire la coche sans sa clé, ce banc tomberait.
const sjA = APP.indexOf("export const stableJson=(v)=>{"); const sjB = APP.indexOf("\n};", sjA) + 3;
const stableJson = new Function(APP.slice(sjA, sjB).replace("export ", "") + "\nreturn stableJson;")();
function saveInfoBauen(setDispoProfiles, toasts) {
  //  T44 konto:name_leer_hinweis : harnais complété — les trois noms neufs de
  //  saveInfo, clé ÉTEINTE (`nameLeerUrteil` lit la carte, AUS au banc).
  //  Aucune assertion touchée.
  const fabrik = new Function("em", "account", "drole", "pName", "pTel", "pGeb", "dispoProfiles", "setDispoProfiles", "toast", "tt", "stableJson", "normTel",
    "qcmP1SchirmAn", "startWahlSetzen", "startPlanDa", "pStartPlan", "nameLeerUrteil", "setKNameHinweis", "nameRef",
    "FIX4", "isoDay",   // rot-g 10.12 : app:fix_tranche4_1208, AN en prod ; pGeb vide ici, la branche anniversaire ne change rien au verdict mesuré
    KORPUS + "\nreturn saveInfo;");
  return fabrik("vera@bank.test", { email: "vera@bank.test" }, "verwaltung", "Vera Probe A", "", "", {},
    setDispoProfiles, (m, art) => toasts.push([m, art || "ok"]), (s) => s, stableJson, normTel,
    () => false, startWahlSetzen, false, false, nameLeerUrteil, () => {}, { current: null },
    () => true, isoDay);   // T44 · 41 P47 : la clé ÉTEINTE, la coche non offerte et non cochée — l'écran d'avant
}
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("PARCOURS 050 · Mein Konto : « Gespeichert » ne se dit que si c'est enregistré", () => {
  it("le corps de saveInfo est trouvé dans App.jsx", () => {
    expect(a).toBeGreaterThan(0);
    expect(KORPUS).toContain("setDispoProfiles");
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
