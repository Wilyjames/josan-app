// ============================================================
//  14.08 · DÉFAUT n°132 — DEUX DATES POUR LE MÊME DROIT, SUR LE MÊME ÉCRAN.
//
//  Trouvé au TEST 20 (reset des Urlaubstage). L'écran du Mitarbeiter portait,
//  à quatre lignes d'écart :
//
//      Übertrag aus 2025 (verfällt 31.03.2026)     ← la ligne du report
//      Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der …
//
//  La logique, elle, ne connaît qu'une date :
//
//      uebertragGueltig → now < `${jahr}-03-30T00:00:00`
//
//  Le report expire donc le 30 mars AU MATIN : le 29 est le dernier jour où il
//  compte. Un Mitarbeiter qui lit « 31.03 » sur SON écran peut poser un jour le
//  30 en croyant son report encore valable, et le voir décompté de son droit
//  courant. **Sur un solde de congés, un jour d'écart est un litige, pas une
//  coquille.**
//
//  Le projet le savait déjà : `logic.js` porte « CORRECTION 04.08 : le code
//  disait 31.03 — le Wortlaut fait foi (30.03) ». La LOGIQUE a été corrigée
//  ce jour-là ; l'affichage du Mitarbeiter ne l'a pas suivi, et deux
//  commentaires ont continué de propager l'ancienne date.
//
//  Même famille que le n°107 et le S-087 : le libellé et la règle divergent.
//  Ici c'est le libellé qui promet un jour de plus que la règle n'accorde.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { uebertragGueltig, urlaubRest } from "../logic.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const konto = { uebertrag: 5, anspruch: 24, genommen: 0, jahr: 2026 };

describe("n°132 · une seule date, et c'est le 30.03", () => {
  it("① le 29.03 le report compte encore", () => {
    expect(uebertragGueltig(konto, new Date("2026-03-29T12:00:00"))).toBe(true);
    expect(urlaubRest(konto, new Date("2026-03-29T12:00:00"))).toBe(29);
  });

  it("② le 30.03 AU MATIN il est échu — la bascule est là, pas le 31", () => {
    expect(uebertragGueltig(konto, new Date("2026-03-30T00:00:00"))).toBe(false);
    expect(urlaubRest(konto, new Date("2026-03-30T09:00:00")),
      "24 jours de droit courant, sans le report").toBe(24);
  });

  it("③ le 31.03 aussi, évidemment — mais ce n'est PAS la date de bascule", () => {
    expect(uebertragGueltig(konto, new Date("2026-03-31T12:00:00"))).toBe(false);
  });

  it("④ l'écran du Mitarbeiter n'annonce plus 31.03", () => {
    const ligne = (APP.match(/\{tt\("Übertrag aus"\)\}[^\n]*/) || [""])[0];
    expect(ligne, "la ligne du report").toContain("30.03");
    expect(ligne).not.toContain("31.03");
  });

  it("⑤ …et il dit la même chose que la note en dessous", () => {
    expect(APP).toMatch(/Resturlaub aus dem Vorjahr verfällt am 30\.03\./);
    // Les deux textes sont à quatre lignes l'un de l'autre : c'est ce
    // voisinage qui rendait la contradiction indéfendable.
    const i = APP.indexOf('{tt("Übertrag aus")}');
    const j = APP.indexOf("Resturlaub aus dem Vorjahr verfällt am 30.03.");
    expect(j - i, "les deux mentions sont bien sur le même écran").toBeLessThan(1200);
  });

  it("⑥ aucune date 31.03 ne subsiste ailleurs qu'en récit de la correction", () => {
    // On tolère les mentions qui RACONTENT le défaut (elles portent 30.03
    // dans la même phrase) ; on refuse une date 31.03 servie comme règle.
    for (const l of APP.split("\n")) {
      if (!l.includes("31.03")) continue;
      expect(l, `ligne suspecte : ${l.trim().slice(0, 90)}`)
        .toMatch(/30\.03|disait|tombait|annonçait|Cahier|SON écran/);
    }
  });
});

// ------------------------------------------------------------
//  TEST 20 — ce que le scénario demandait vraiment.
// ------------------------------------------------------------
describe("n°132 bis · le reset ne peut pas s'exécuter deux fois", () => {
  it("⑦ il n'y a rien à « exécuter » : le verfall est DÉRIVÉ à la lecture", () => {
    // C'est la réponse structurelle à « absence de double exécution » : une
    // valeur calculée ne se calcule pas « deux fois de travers ». Appeler
    // urlaubRest mille fois rend mille fois le même nombre.
    const t = new Date("2026-06-01T10:00:00");
    const a = urlaubRest(konto, t), b = urlaubRest(konto, t), c = urlaubRest(konto, t);
    expect([a, b, c]).toEqual([24, 24, 24]);
  });

  it("⑧ le konto n'est jamais muté par la lecture", () => {
    const avant = JSON.stringify(konto);
    urlaubRest(konto, new Date("2026-12-31T23:59:59"));
    expect(JSON.stringify(konto), "aucune écriture cachée").toBe(avant);
  });

  it("⑨ un report à zéro ne devient jamais négatif ni « valide »", () => {
    expect(uebertragGueltig({ uebertrag: 0, jahr: 2026 }, new Date("2026-01-01"))).toBe(false);
    expect(urlaubRest({ uebertrag: 0, anspruch: 10, genommen: 3 }, new Date("2026-01-01"))).toBe(7);
  });
});
