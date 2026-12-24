// JUMEAU-2 (24.12.2026) — la cloche « Aufgabe eskaliert — keine Rückmeldung » dit « Einsatzleitung », pas « einsatzleiter ».
// Le texte en base reste celui de l'émetteur (écran et serveur écrivent le même caractère) ; seule la lecture est mise au propre.
import { it, expect } from "vitest";
import { eskalationKlartext } from "../../modules/notifications/eskalationKlartext.js";
import { zeileAlsMeldung } from "../../modules/notifications/repository.js";
import { aufgabeEskalationNotifikationen, AUFGABE_ESKALATION_TYP } from "../../modules/notifications/ereignisse.js";
import { KOORD_ROLLEN } from "../../modules/koordination/logic.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const satz = (wer) => `Material bestellen — ${wer} hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt. Frist: 25.12.2026.`;

it("chaque métier qui peut porter une Aufgabe a son nom", () => {
  for (const r of KOORD_ROLLEN) {
    expect(Object.hasOwn(DROLE_LABEL, r), r).toBe(true);
    expect(eskalationKlartext(AUFGABE_ESKALATION_TYP, satz(r))).toBe(satz(DROLE_LABEL[r]));
  }
});
it("le texte que l'émetteur écrit aujourd'hui a bien la forme attendue (sinon rien ne serait remplacé, sans bruit)", () => {
  const t = { id: "t1", titel: "Material bestellen", besitzerRolle: "material", zugewiesenVon: "chefin", status: "offen", createdAt: "2026-12-20T08:00:00.000Z", deadline: "2026-12-25" };
  const l = aufgabeEskalationNotifikationen([t], { jetzt: new Date("2026-12-24T10:00:00Z") });
  expect(l.length).toBeGreaterThan(0);
  expect(l[0].typ).toBe(AUFGABE_ESKALATION_TYP);
  expect(l[0].text).toContain(" — material hat seit über 24 Stunden nicht reagiert");
  expect(eskalationKlartext(l[0].typ, l[0].text)).toContain(" — Materialwirtschaft hat seit über 24 Stunden nicht reagiert");
});
it("rien d'autre ne change : autre type, code inconnu, repli « die zuständige Abteilung », texte vide", () => {
  expect(eskalationKlartext("fz_tuev", satz("lnb"))).toBe(satz("lnb"));
  expect(eskalationKlartext(AUFGABE_ESKALATION_TYP, satz("xyz"))).toBe(satz("xyz"));
  expect(eskalationKlartext(AUFGABE_ESKALATION_TYP, satz("die zuständige Abteilung"))).toBe(satz("die zuständige Abteilung"));
  expect(eskalationKlartext(AUFGABE_ESKALATION_TYP, "")).toBe("");
  expect(eskalationKlartext(AUFGABE_ESKALATION_TYP, undefined)).toBe(undefined);
});
it("une ligne lue dans la table sort au propre ; les autres lignes sortent comme hier", () => {
  const z = (typ, text) => ({ id: "x", quelle_id: "q", typ, prioritaet: "wichtig", titel: "T", text, daten: {} });
  expect(zeileAlsMeldung(z(AUFGABE_ESKALATION_TYP, satz("lnb"))).text).toBe(satz("LN-Management"));
  expect(zeileAlsMeldung(z("fz_tuev", satz("lnb"))).text).toBe(satz("lnb"));
  expect(zeileAlsMeldung(z("fz_tuev", null)).text).toBe("");
});
