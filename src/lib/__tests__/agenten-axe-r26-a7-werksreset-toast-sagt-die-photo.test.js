// ============================================================
//  R26 · A7 « LA PANNE » + A13 « LA TRACE » — CE QUE L'ÉCRAN DIT DE LA PHOTO.
//
//  Joué en machine le 03.09.2026. Défaut nommé par un autre agent dans la
//  vague de rejeu du 03.09, à la ligne :
//  `src/modules/diagnose/components/DiagnoseView.jsx:558` —
//  `toast(tt("Werksreset ausgeführt ✓ — Backup:") + " " + r.backup)`.
//
//  CE QUE LA MESURE DONNE (jouée ci-dessous, cas ①) : `werksReset()` rend
//  `{ backup: "backup:werksreset:latest" }`, une CONSTANTE — le nom d'une clé
//  du magasin, écrit avant même de savoir ce qui s'y trouve. Le toast disait
//  donc exactement la même phrase :
//   · quand la photo d'aujourd'hui A été prise ;
//   · quand la règle R26 ⒜ a GARDÉ celle d'hier (la plus pleine reste), et
//     que l'état effacé aujourd'hui n'est donc dans AUCUNE photo ;
//   · quand rien du tout ne se trouve sous cette clé.
//  Dans les deux derniers cas, l'écran promet un retour en arrière qui
//  n'existe pas — sur l'acte le moins réversible de l'app.
//
//  LA RÉPARATION (`src/lib/resetMeldung.js`, logique pure hors de l'écran,
//  Wortlaut 44) : la ligne nomme la DATE de la photo qui fait foi, et porte
//  son avertissement quand cette date n'est pas celle du geste. Aucune phrase
//  allemande neuve n'entre dans la maison : les deux clés employées sont déjà
//  traduites dans les six langues (`i18n.auto.js`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../storage.js";
import { werksReset } from "../../modules/demo/global.js";
import { WERKSRESET_BACKUP_KEY, backupGewicht } from "../backup.js";
import { werksresetToastZeile } from "../resetMeldung.js";

async function remplirAvec(projektName) {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("state:projekte", [{ id: "pr1", name: projektName }]);
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: "2026-08-10", blocks: [{ id: "b1" }] });
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
}

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await remplirAvec("Kaiserslautern Hbf");
});
afterEach(() => { setGlobalDemo(false); });

describe("R26 · A7 — le toast du Werksreset nomme la photo, pas la clé", () => {
  it("① LA MESURE — `werksReset()` ne rend qu'un NOM DE CLÉ, constant : l'écran ne pouvait rien en déduire", async () => {
    const r1 = await werksReset("Wilfrid", "master");
    await remplirAvec("Trier Hbf");
    const r2 = await werksReset("Wilfrid", "master");
    // 12.09.2026 — CE BANC GARDE LE NOM DE CLEF, PAS LA LISTE DES CHAMPS. Le
    //  geste a gagné un champ ce jour-là, « tabellen », parce que la donnée
    //  vit désormais aussi dans des tables et que la sortie d'usine doit dire
    //  ce qu'elle y a fait, ou pourquoi elle n'y a rien fait. Ce que ce banc
    //  existe pour tenir n'a pas bougé d'un pouce : `backup` est un NOM DE
    //  CLEF, il est CONSTANT d'un geste à l'autre, et l'écran ne peut donc
    //  rien en déduire sur ce qui vient d'être photographié. Comparer la liste
    //  entière des champs aurait fait rougir ce banc à chaque enrichissement
    //  légitime du retour, et un banc qui crie à tort finit désarmé.
    expect(r1.backup, "la première fois").toBe(WERKSRESET_BACKUP_KEY);
    expect(r2.backup, "et la seconde, mot pour mot la même chose").toBe(r1.backup);
    expect(Object.keys(r1), "aucun champ ne disparaît").toEqual(expect.arrayContaining(["backup"]));
    // Ce que l'ancienne ligne affichait, deux fois de suite :
    expect("Werksreset ausgeführt ✓ — Backup: " + r2.backup)
      .toBe("Werksreset ausgeführt ✓ — Backup: backup:werksreset:latest");
  });

  it("② …alors que le geste peut ne RIEN photographier : « Trier Hbf » n'est dans aucune photo", async () => {
    // LE SCÉNARIO, tel qu'il se vit : la sortie d'usine a été jouée hier sur la
    // vraie base (69 hommes, 28 semaines) — la photo d'hier est GROSSE. Aujourd'hui
    // l'app ne porte presque rien, et l'administrateur reclique. La règle R26 ⒜
    // (« la plus pleine reste ») garde la photo d'hier — elle a raison — mais
    // l'état d'aujourd'hui n'est alors sauvegardé NULLE PART.
    const hier = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const gestern = { app: "josan-cockpit", typ: "backup", version: 2, welt: "demo", erstelltAm: hier,
      wochen: 28, schluessel: 60,
      keys: { "state:projekte": Array.from({ length: 40 }, (_, i) => ({ id: "pr" + i, name: "Baustelle " + i })) } };
    await sSet(WERKSRESET_BACKUP_KEY, gestern);

    // Aujourd'hui : une seule entreprise, saisie ce matin.
    for (const k of Object.keys(MEM)) if (k !== "backup:werksreset:latest" && !k.startsWith("demo:backup:")) delete MEM[k];
    await sSet("state:projekte", [{ id: "pr2", name: "Trier Hbf" }]);

    const seit = new Date(Date.now() + 5).toISOString();
    await werksReset("Wilfrid", "master");
    const photo2 = await sGet(WERKSRESET_BACKUP_KEY, null);
    expect(photo2.erstelltAm, "c'est la photo d'HIER qui est restée").toBe(hier);
    expect(backupGewicht(photo2)).toBeGreaterThan(0);
    const noms = JSON.stringify(photo2.keys["state:projekte"] || []);
    expect(noms, "« Trier Hbf », effacé à l'instant, n'est dans aucune photo").not.toContain("Trier Hbf");
    expect(await sGet("state:projekte", null), "…et il n'est plus dans l'app non plus").toEqual([]);

    // LA RÉPARATION : la ligne le DIT — date d'avant le geste, avertissement.
    const zeile = werksresetToastZeile(photo2, seit);
    expect(zeile.art, "l'écran passe en rouge").toBe("err");
    expect(zeile.text, "et la ligne ne contient plus le nom de la clé").not.toContain(WERKSRESET_BACKUP_KEY);
    expect(zeile.text).toContain("⚠");
  });

  it("③ le geste NORMAL : la ligne nomme la date de la photo qui vient d'être prise, sans alarme", async () => {
    const seit = new Date(Date.now() - 5).toISOString();
    await werksReset("Wilfrid", "master");
    const photo = await sGet(WERKSRESET_BACKUP_KEY, null);
    const zeile = werksresetToastZeile(photo, seit);
    expect(zeile.art, "rien d'anormal").toBeUndefined();
    expect(zeile.text).toContain("Werksreset ausgeführt ✓ — Backup:");
    expect(zeile.text, "la clé technique a disparu de l'écran").not.toContain("backup:werksreset:latest");
    // `tsLabel` (la règle d'horodatage de la maison, format.js l.13) rend
    // l'heure de Berlin pour aujourd'hui, la date complète pour un autre jour.
    expect(zeile.text, "et un horodatage lisible a pris sa place").toMatch(/\d{2}:\d{2}/);
  });

  it("④ rien sous la clé — le cas nommé le 03.09 : la ligne ne promet plus un backup vide", () => {
    for (const rien of [null, undefined, "", [], {}, { erstelltAm: null }, { erstelltAm: "pas une date" }]) {
      const zeile = werksresetToastZeile(rien, new Date().toISOString());
      expect(zeile.art, `photo=${JSON.stringify(rien)}`).toBe("err");
      expect(zeile.text).toContain("Backup fehlgeschlagen");
      expect(zeile.text, "jamais une ligne qui s'arrête sur « Backup: » suivi de rien").not.toMatch(/Backup:\s*$/);
    }
  });

  it("⑤ la ligne ne fabrique aucune phrase allemande neuve : ses deux morceaux sont déjà traduits six fois", async () => {
    // Le garde des six langues (A8) ne peut pas être payé par ce Revier : les
    // dictionnaires sont hors de sa propriété. La ligne est donc composée de
    // clés qui EXISTENT déjà — ce test rougit si quelqu'un y glisse un mot neuf.
    const { default: auto } = await import("../../i18n.auto.js");
    for (const clef of ["Werksreset ausgeführt ✓ — Backup:", "Backup fehlgeschlagen"]) {
      for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
        expect(auto[lang] && auto[lang][clef], `${clef} · ${lang}`).toBeTruthy();
      }
    }
  });
});
