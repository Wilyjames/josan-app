// JUMEAU-2 (24.12.2026) — « Meine Signale » de la Geschäftsführung : trois faits différents sur les mêmes Schichten donnaient trois
// lignes « Frist erreicht, Ergebnis nicht geprüft · <mêmes lieux> » ; seule la fin (« seit … ») changeait. Sous concept:v2_terrain_l1_1218
// (allumée en production), la ligne dit quel fait n'est pas vérifié (titre du catalogue §12.1). Santé : toujours sans contenu.
import { it, expect } from "vitest";
import { meineV2Signale } from "../../modules/v2/anschluss/signale.js";

const welt = (gesundheit = false) => ({
  dossiers: [
    { id: "dossier:a", engagements: ["e1"], ursachen: [{ typ: "fahrer_fehlt" }], gesundheit },
    { id: "dossier:b", engagements: ["e1"], ursachen: [{ typ: "nicht_verfuegbar" }], gesundheit },
  ],
  baustelle: { e1: { baustelle: "Probeheim", zeit: "Mo 21.12., 7–15 Uhr" } },
  signale: ["a", "b"].map((k, i) => ({ id: `s-${k}`, dossierId: `dossier:${k}`, an: { profil: "einsatzleiter" }, zustand: "neu", handeln: "einsatzleiter", bis: 600 + i, anzahl: 1,
    eskalation: { an: { profil: "chefin" }, ab: 600 + i * 1440, grund: "Frist erreicht, Ergebnis nicht geprüft", ohneInhalt: gesundheit } })),
});
const namen = (w, opt) => meineV2Signale(w, "chefin", opt).map((z) => z.signalName);

it("avec le titre du catalogue : deux faits, deux lignes différentes ; chacune garde son lieu", () => {
  const n = namen(welt(), { l1: true });
  expect(n).toEqual(["Frist erreicht, Ergebnis nicht geprüft · Fahrer fällt aus · Probeheim · Mo 21.12., 7–15 Uhr", "Frist erreicht, Ergebnis nicht geprüft · Schicht ohne Besetzung · Probeheim · Mo 21.12., 7–15 Uhr"]);
  expect(new Set(n).size).toBe(2);
});
it("sans la clé du titre : la même ligne deux fois n'en fait qu'une, et dit combien (A1, 24.12)", () => {
  const z = meineV2Signale(welt(), "chefin", {});
  expect(z.map((x) => x.signalName)).toEqual(["Frist erreicht, Ergebnis nicht geprüft · Probeheim · Mo 21.12., 7–15 Uhr"]);
  expect(z[0].funktion).toMatch(/zuständig: Einsatzleitung · Eskalation an dich · seit .* · 2 Fristen vorbei$/); expect(z[0]).not.toHaveProperty("eskalationAb");
});
it("santé : ni fait, ni lieu, avec ou sans la clé", () => {
  for (const o of [{ l1: true }, {}]) expect(namen(welt(true), o)).toEqual(["Frist erreicht, Ergebnis nicht geprüft"]);
});
