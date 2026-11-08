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

// 27.10.2026 · R3.2 F3 — DÉCISION DU PROPRIÉTAIRE (QCM, via le coordinateur) : le
// report vaut JUSQU'AU 31.03 inclus et tombe le 01.04 (avant : le 30.03 à 00:00).
// Le n°132 reste la même règle — UNE date, la même à l'écran et dans la logique —
// seule la date a changé.
describe("n°132 · une seule date, et c'est le 31.03 (bascule le 01.04)", () => {
  it("① le 31.03 le report compte encore", () => {
    expect(uebertragGueltig(konto, new Date("2026-03-31T12:00:00"))).toBe(true);
    expect(urlaubRest(konto, new Date("2026-03-31T12:00:00"))).toBe(29);
  });

  it("② le 01.04 AU MATIN il est échu — la bascule est là", () => {
    expect(uebertragGueltig(konto, new Date("2026-04-01T00:00:00"))).toBe(false);
    expect(urlaubRest(konto, new Date("2026-04-01T09:00:00")),
      "24 jours de droit courant, sans le report").toBe(24);
  });

  it("③ le 30.03 n'est plus une date de bascule", () => {
    expect(uebertragGueltig(konto, new Date("2026-03-30T12:00:00"))).toBe(true);
  });

  it("④ l'écran du Mitarbeiter annonce le dernier jour : 31.03", () => {
    const ligne = (APP.match(/\{tt\("Übertrag aus"\)\}[^\n]*/) || [""])[0];
    expect(ligne, "la ligne du report").toContain("31.03");
    expect(ligne).not.toContain("30.03");
  });

  it("⑤ …et il dit la même chose que la note en dessous", () => {
    expect(APP).toMatch(/Resturlaub aus dem Vorjahr gilt bis 31\.03\./);
    const i = APP.indexOf('{tt("Übertrag aus")}');
    const j = APP.indexOf("Resturlaub aus dem Vorjahr gilt bis 31.03.");
    expect(j - i, "les deux mentions sont bien sur le même écran").toBeLessThan(1200);
  });

  it("⑥ aucune date 30.03 n'est plus servie comme règle à l'écran", () => {
    // Les commentaires qui RACONTENT l'histoire (n°132, 04.08) restent ; un
    // texte d'écran (tt) ne porte plus 30.03.
    for (const l of APP.split("\n")) {
      if (!l.includes("30.03") || l.trim().startsWith("//")) continue;
      expect(l, `ligne suspecte : ${l.trim().slice(0, 90)}`).not.toMatch(/tt\("[^"]*30\.03/);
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
