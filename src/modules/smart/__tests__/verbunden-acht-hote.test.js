// Banc du PATCH CH5 pour A.chef-uniques — à poser en
// src/modules/smart/__tests__/verbunden-acht-hote.test.js avec le patch.
// ROUGE avant le patch (l'hôte ne passe pas le monde), VERT après.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const app = readFileSync(resolve(__dirname, "../../../legacy/App.jsx"), "utf8");
describe("CH5 · l'hôte du dossier passe le monde au volet Verbunden", () => {
  it("<DossierSchirm … verbundenWelt={menueWelt} profil={drole}>", () => {
    const i = app.indexOf("<DossierSchirm dossier=");
    expect(i).toBeGreaterThan(0);
    const tag = app.slice(i, app.indexOf("/>", i));
    expect(tag).toMatch(/verbundenWelt=\{menueWelt\}/);
    expect(tag).toMatch(/profil=\{drole\}/);
  });
});
