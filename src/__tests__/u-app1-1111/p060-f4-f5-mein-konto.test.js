// P060-F4 (MAJEUR) / P060-F5 (mineur) — Mein Konto (App.jsx `saveInfo`). F4 : un refus d'écriture (409, un collègue
// a enregistré juste avant) donnait « NICHT gespeichert » ET « Gespeichert ». F5 : nom vide, nom de 400 caractères,
// téléphone « abc », anniversaire futur étaient enregistrés sans un mot. Ce banc EXÉCUTE les trois vraies lignes.
import { describe, it, expect } from "vitest";
import { APP, ausfuehren } from "./_app.js"; import { normTel } from "../../lib/format.js";   // u-app1-d : saveInfo lit normTel depuis P070-08
import { startWahlSetzen } from "../../modules/schale/startWahl.js";   // T44 · 41 P47b : voir le harnais, plus bas

// T44 · 41 P47b (correctif CTRL 0nzf) : MÊME GESTE QUE LE HARNAIS p050, même
// raison. `saveInfo` lit maintenant quatre noms de plus, ceux de la coche F15
// (QCM du 30.10.2026), posée sous la clé `schale:qcm_p1_schirm` — ÉTEINTE.
// Le harnais est COMPLÉTÉ, pas allégé : aucune assertion n'est touchée, et la
// clé est injectée ÉTEINTE, donc le corps mesuré est exactement celui d'avant
// (`kNeu` vaut `kBasis`). `startWahlSetzen` est la VRAIE fonction du module :
// si le code se mettait à écrire la coche sans sa clé, ce banc tomberait.
import { isoDay } from "../../lib/dates.js";   // rot-e 10.12 : saveInfo lit FIX4()/isoDay (app:fix_tranche4_1208 n° anniversaire en date locale) — harnais complété
import { nameLeerUrteil } from "../../modules/konto/nameLeerHinweis.js";   // T44 konto:name_leer_hinweis : harnais complété — les trois noms neufs de saveInfo, clé ÉTEINTE (nameLeerUrteil lit la carte, AUS au banc). Aucune assertion touchée.
// `stableJson` d'App.jsx, lu dans le fichier (l'importer monterait toute l'app).
const sj = APP.findIndex((l) => l.startsWith("export const stableJson=(v)=>{"));
const sjEnde = APP.findIndex((l, k) => k > sj && l === "};");
const stableJson = ausfuehren(`${APP.slice(sj, sjEnde + 1).join("\n").replace("export ", "")}\nreturn stableJson;`, {});

function saveInfo({ name = "Erfunden Eins", tel = "+49 170 000000", geb = "1990-01-01", antwort = Promise.resolve(true), profile = {}, fix4 = true } = {}) {
  const i = APP.findIndex((l) => l.includes("const saveInfo=()=>{"));
  const quelle = APP.slice(i, i + 3).join("\n");
  const toasts = [], schreib = [];
  const f = ausfuehren(`${quelle}\nreturn saveInfo;`, {
    nameLeerUrteil, setKNameHinweis: () => {}, nameRef: { current: null }, 
    em: "x@example.invalid", normTel, toast: (t, k) => toasts.push([t, k || "ok"]), tt: (s) => s, pName: name, pTel: tel, pGeb: geb,
    dispoProfiles: profile, account: { email: "x@example.invalid" }, drole: "einsatzleiter", stableJson,
    setDispoProfiles: (v) => { schreib.push(v); return antwort; },
    FIX4: () => fix4, isoDay,   // rot-e 10.12 : clé app:fix_tranche4_1208 ALLUMÉE par défaut (prod) ; le cas F5 « futur » est joué aussi ÉTEINT, plus bas
    qcmP1SchirmAn: () => false, startWahlSetzen, startPlanDa: false, pStartPlan: false,   // T44 · 41 P47b : la clé ÉTEINTE, la coche non offerte et non cochée — l'écran d'avant
  });
  f();
  return new Promise((r) => setTimeout(() => r({ toasts, schreib }), 0));
}

describe("P060-F4 — « Gespeichert » seulement au verdict", () => {
  it("refus (false) : aucun « Gespeichert »", async () => {
    const { toasts } = await saveInfo({ antwort: Promise.resolve(false) });
    expect(toasts.map((t) => t[0])).not.toContain("Gespeichert");
  });
  it("écrit (true) : « Gespeichert »", async () => {
    const { toasts } = await saveInfo();
    expect(toasts).toEqual([["Gespeichert", "ok"]]);
  });
  it("rien changé (false, mais égal) : « Gespeichert » comme avant", async () => {
    const p = { "x@example.invalid": { email: "x@example.invalid", drole: "einsatzleiter", name: "Erfunden Eins", tel: "+49 170 000000", geburtstag: "1990-01-01" } };
    const { toasts } = await saveInfo({ profile: p, antwort: false });
    expect(toasts).toEqual([["Gespeichert", "ok"]]);
  });
});

describe("P060-F5 — Mein Konto refuse ce qui est faux, et le nomme", () => {
  for (const [fall, args, wort] of [
    ["nom vide", { name: "   " }, "Name fehlt"],
    ["nom de 400 caractères", { name: "x".repeat(400) }, "Name zu lang"],
    ["téléphone « abc »", { tel: "abc" }, "Telefon"],
    ["anniversaire futur", { geb: "2999-01-01" }, "Geburtstag"],
    ["anniversaire futur (app:fix_tranche4_1208 ÉTEINTE)", { geb: "2999-01-01", fix4: false }, "Geburtstag"],
  ]) it(fall, async () => {
    const { toasts, schreib } = await saveInfo(args);
    expect(schreib).toHaveLength(0);
    expect(toasts).toHaveLength(1);
    expect(toasts[0][0]).toContain(wort);
    expect(toasts[0][1]).toBe("warn");
  });
});
