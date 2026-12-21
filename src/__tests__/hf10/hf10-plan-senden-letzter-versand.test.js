// ============================================================
//  HF10 (17.11.2026, ordre du propriétaire : « corriger en profondeur l'erreur sur le Plan senden » ;
//  « cette Änderung devait partir avec le Plan senden… c'est la deuxième fois »).
//
//  CE QUI TROMPAIT. Quand le bouton n'a personne à servir, la ligne « Plan senden » dit « Alle
//  Eingeplanten haben den Plan erhalten » et n'affiche AUCUN bouton (PlanSendenKnopf.jsx : le bouton
//  n'existe que si n > 0). Le seul « Plan senden » cliquable est alors le titre du volet, qui ne fait que
//  l'ouvrir : on peut croire avoir envoyé. Fait de production du 17.11 : dernière écriture de state:wa le
//  16.11 à 20:59:45Z, aucune le 17.11, alors que le planificateur disait avoir envoyé le matin.
//
//  LA CORRECTION. La ligne dit QUAND le dernier envoi de la semaine est parti (la plus récente heure
//  d'envoi de state:wa pour cette semaine), que le bouton soit là ou non. Un envoi de ce matin se voit ;
//  un envoi d'hier soir aussi. Rien d'autre ne change : ni le compte, ni le bouton, ni l'envoi.
//  Noms inventés.
// ============================================================
process.env.TZ = "Europe/Berlin";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { letzterVersand, versandWort } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const TAG = "16.11-22.11.26";
const WEEK = { tag: TAG, monday: "2026-11-16T00:00:00.000Z", blocks: [] };
const KNOPF = fs.readFileSync("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", "utf8");

describe("HF10 · la ligne « Plan senden » dit quand le dernier envoi est parti", () => {
  it("la plus récente heure d'envoi de CETTE semaine", () => {
    const wa = { [wKey(TAG, "Anna Beispiel")]: "2026-11-16T20:59:45.000Z", [wKey(TAG, "Bert Muster")]: "2026-11-15T18:00:00.000Z",
      [wKey("09.11-15.11.26", "Anna Beispiel")]: "2026-11-17T06:00:00.000Z" };
    expect(letzterVersand(WEEK, wa)).toBe("2026-11-16T20:59:45.000Z");
  });
  it("semaine jamais envoyée, état vide ou illisible : rien", () => {
    expect(letzterVersand(WEEK, {})).toBeNull();
    expect(letzterVersand(WEEK, null)).toBeNull();
    expect(letzterVersand(null, { x: "2026-11-16T20:59:45.000Z" })).toBeNull();
    expect(letzterVersand(WEEK, { [wKey(TAG, "Anna Beispiel")]: "kaputt" })).toBeNull();
  });
  it("les listes d'orphelines (« ohne:… ») ne sont pas des heures d'envoi", () => {
    expect(letzterVersand(WEEK, { ["ohne:" + wKey(TAG, "Anna Beispiel")]: "b0:t1:p0", [wKey(TAG, "Anna Beispiel")]: "2026-11-16T20:59:45.000Z" }))
      .toBe("2026-11-16T20:59:45.000Z");
  });
  it("deux heures se comparent par le temps, pas comme des textes", () => {
    const wa = { [wKey(TAG, "Anna Beispiel")]: "2026-11-16T22:30:00+02:00", [wKey(TAG, "Bert Muster")]: "2026-11-16T20:59:45.000Z" };
    expect(letzterVersand(WEEK, wa)).toBe("2026-11-16T20:59:45.000Z");
  });
  it("l'heure se dit à l'horloge de Berlin, avec le jour", () => {
    expect(versandWort("2026-11-16T20:59:45.000Z")).toBe("Mo., 16.11., 21:59");
    expect(versandWort("2026-11-17T08:05:00.000Z")).toBe("Di., 17.11., 09:05");
    expect(versandWort(null)).toBe("");
  });
  it("la ligne le montre, bouton ou non — et rien d'autre ne bouge", () => {
    expect(KNOPF).toContain('{letzter && <span className="fns" data-testid="plan-senden-letzter">{tt("Zuletzt gesendet")}: {versandWort(letzter)}</span>}');
    expect(KNOPF).toMatch(/const letzter = letzterVersand\(week, waState\);/);
    expect(KNOPF).toMatch(/\{n > 0 && <button className="linkbtn"(?: \{\.\.\.\(sendenHinweisAn\(\) \? \{ title: tt\("[^"]*"\) \} : \{\}\)\})? onClick=\{\(\) => \{/);   // 20.11 · OUI M3 wl1a : seul l attribut title de P39 (908662f371, clé AUS) est admis
    expect(KNOPF).toContain(': tt("Alle Eingeplanten haben den Plan erhalten")}</span>');
    expect(KNOPF.split("\n").length - 1).toBe(157);   // 20.11 · OUI M3 wl1a : épinglage EXACT remis à l état contrôlé — +40 lignes de P38 b768e5fc08 (CTRL 90l9 CONFORME) ; P39 et Projektierung a7b0198ea8 sur des lignes existantes
  });
});
