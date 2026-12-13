// P007-4 (mineur, jumeau App.jsx) — hors ligne, le toast d'un message à la Disposition disait
// « … die zuständige Stelle sieht es sofort ». Attendu : « Gespeichert ({thema}) — wird gesendet, sobald wieder Netz da ist ».
// (Le texte allemand reste à valider par le propriétaire.)
// J2 · 13.12 (couche Z1MACHAT, docs/tagesbericht/Z1MACHAT-APP-PATCH.md) : le toast attend désormais le verdict de
// l'écriture (`rueckmeldung(zusage,"state:msgs")`) — réseau mort alors que le téléphone se croit en ligne, le message
// n'était que DÉPOSÉ dans la file et le toast disait déjà « Gesendet ». L'extracteur suit la nouvelle forme de la
// ligne (le `.then` du verdict) ; les deux cas d'hier restent pesés tels quels, deux cas s'ajoutent (file, refus).
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import * as themen from "../../modules/schale/mitteilung-themen.js";

const z = zeile("themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic])");
const m = /setTxt\(""\);(rueckmeldung\(zusage,"state:msgs"\)\.then\(.*\);)\};\s*$/.exec(z);
/** La vraie instruction d'App.jsx, jouée avec un vrai `rueckmeldung` (W1-f) et une file de banc. */
const text = async ({ onLine = true, verdict = true, file = [] } = {}) => {
  const gesagt = [];
  const rueckmeldung = async (zusage, keys) => {
    const e = await zusage;
    if (e === false) return { ok: false, wartet: false };
    return { ok: true, wartet: file.includes(keys) };
  };
  await ausfuehren(`return ${m[1].replace(/;$/, "")};`, { navigator: { onLine }, themenSatz: (v, t) => String(v).replace("{thema}", t),
    GESENDET_AN_STELLE: themen.GESENDET_AN_STELLE, GESPEICHERT_OHNE_NETZ: themen.GESPEICHERT_OHNE_NETZ, TOPICS: { allg: "Allgemein" }, dtopic: "allg",
    rueckmeldung, zusage: Promise.resolve(verdict), toast: (t) => gesagt.push(t) });
  return gesagt;
};

describe("LOT C · P007-4 — le toast d'envoi dit la vérité hors ligne", () => {
  it("la ligne a la forme attendue (le toast attend le verdict de state:msgs)", () => {
    expect(m, z).not.toBe(null);
  });
  it("hors ligne : « Gespeichert … wird gesendet, sobald wieder Netz da ist »", async () => {
    expect(await text({ onLine: false })).toEqual(["Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist"]);
  });
  it("en ligne : la phrase d'avant, inchangée", async () => {
    expect(await text({ onLine: true })).toEqual(["Gesendet (Allgemein) — die zuständige Stelle sieht es sofort"]);
  });
  it("Z1MACHAT : « en ligne » mais le message attend dans la file → « Gespeichert … », jamais « Gesendet … sieht es sofort »", async () => {
    expect(await text({ onLine: true, file: ["state:msgs"] })).toEqual(["Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist"]);
  });
  it("Z1MACHAT : refus de la porte (false) → aucun toast de succès (le refus a déjà sa phrase)", async () => {
    expect(await text({ onLine: true, verdict: false })).toEqual([]);
  });
});
