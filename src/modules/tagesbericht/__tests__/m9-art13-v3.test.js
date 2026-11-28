// ============================================================
//  TAGESBERICHT · M9 — Art. 13 Textfassung 3 (docs/tagesbericht/ART13-TEXTFASSUNG-3.md, validée par la propriétaire
//  le 26.11 ; migration 20261126210000). Le texte seul, sans écran :
//   ① les 3 phrases NEU mot pour mot (Wozu, Wiederkehrende Aufgaben, Ziele), les ALT parties — elles restent en
//      Textfassung 4 (m9-art13-v4.test.js), qui ajoute un paragraphe et change une phrase de « Wer sieht was » ;
//   ② le reste ne bouge pas : la v4 défaite (V4_ZURUECK), puis NEU → ALT, redonne la Textfassung 2 au même sha256 ;
//   ③ aucune bascule par clé : ni le texte ni la carte ne lisent tagesbericht:kompakt (« je nach Einstellung »).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { HINWEIS_TEXT as TEXT_HEUTE, HINWEIS_TEXT_FASSUNG } from "../konstanten.js";
import { V5R2_ZURUECK } from "./_art13-v5r2.js";

// DSGVO2 (20261128413000, m9-art13-v5r2.test.js) corrige la v5 avant toute confirmation : défaite d'abord.
const HINWEIS_TEXT = V5R2_ZURUECK(TEXT_HEUTE);

// Les paires (ALT, NEU), telles qu'écrites dans ART13-TEXTFASSUNG-3.md §1–§3.
const PAARE = [
  ["Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt, Geplant, Zielbezug & Hindernisse), deinen Tagesstatus und deine Uhrzeiten.",
    "Der Tagesbericht dokumentiert deine Büroarbeit je Funktion und Aufgabe (Erledigt; je nach Einstellung auch Geplant, Zielbezug & Hindernisse je Aufgabe), was du für den Tag geplant hast („Geplant“ für den ganzen Tag), deinen Tagesstatus und deine Uhrzeiten."],
  ["sucht die App in den Texten „Erledigt“ und „Geplant“ der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, und schlägt sie der Geschäftsführung als feste Aufgabe dieser Funktion vor.",
    "sucht die App in den Texten „Erledigt“ und „Geplant“ einer Aufgabe der letzten 28 Tage nach Texten, die in einer Funktion an mindestens drei verschiedenen Tagen vorkommen, und schlägt sie der Geschäftsführung als feste Aufgabe dieser Funktion vor. Das „Geplant“ für den ganzen Tag gehört zu keiner Funktion und wird dafür nicht ausgewertet."],
  ["Zu einer Aufgabe deines Tages kannst du einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; beides gehört zu deinem Bericht.",
    "Je nach Einstellung kannst du zu einer Aufgabe deines Tages einen Bezug zu einem Ziel und ein Hindernis mit einer Art aus einer festen Liste angeben; schon gemachte Angaben bleiben sichtbar und gehören zu deinem Bericht, auch wenn sie nicht mehr angeboten werden."],
];
const SHA_TEXTFASSUNG_2 = "f95a9ebb0ad2b483411c1eee6fc705d7df0c663735eb02cd720c3ff15176a5cd";   // HINWEIS_TEXT de 6b10f739f6..37c92de777
/** La Textfassung 4 défaite (le paragraphe neuf retiré, la phrase de la Vertretung remise) : le texte v3. */
const V4_ZURUECK = (t) => t
  .replace(/\n\nAnhänge: [^\n]*/, "")   // la Textfassung 5 défaite d'abord (20261128301000, m9-art13-v5.test.js)
  .replace(/\n\nÜbergabe und Rückgabe: [^\n]*/, "")
  .replace("Wer deine Funktion vertritt, sieht, an welchen Tagen sie zu vertreten ist, und deine Übergabe-Notiz — nie den Grund.",
    "Wer deine Funktion vertritt, sieht nur, an welchen Tagen sie zu vertreten ist — nie den Grund.");
const sha = (x) => createHash("sha256").update(x).digest("hex");

describe("M9 · Art. 13 Textfassung 3", () => {
  it("① Fassung ≥ 3 ; les trois phrases NEU mot pour mot, aucune phrase ALT", () => {
    expect(HINWEIS_TEXT_FASSUNG).toBeGreaterThanOrEqual(3);
    for (const [alt, neu] of PAARE) {
      expect(HINWEIS_TEXT.split(neu).length - 1, neu.slice(0, 40)).toBe(1);
      expect(HINWEIS_TEXT.includes(alt), alt.slice(0, 40)).toBe(false);
    }
    expect(V4_ZURUECK(HINWEIS_TEXT).split(/\n\s*\n/)).toHaveLength(12);
  });
  it("② le reste ne bouge pas : NEU → ALT redonne la Textfassung 2 à l'octet", () => {
    let v2 = V4_ZURUECK(HINWEIS_TEXT);
    for (const [alt, neu] of PAARE) v2 = v2.replace(neu, alt);
    expect(sha(v2)).toBe(SHA_TEXTFASSUNG_2);
  });
  it("③ aucune bascule par clé : le texte et la carte ne lisent pas tagesbericht:kompakt", () => {
    for (const f of ["konstanten.js", "hinweisAngaben.js", "components/DatenschutzHinweis.jsx"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
      expect(src, f).not.toMatch(/tagesberichtKompaktAn|KOMPAKT_SCHALTER|"tagesbericht:kompakt"/);
    }
  });
});
