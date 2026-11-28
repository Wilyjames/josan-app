// ============================================================
//  TAGESBERICHT · M9 — Art. 13 Textfassung 4 (validée par la propriétaire le 26.11 ; migration 20261126240000). Le
//  texte seul, sans écran :
//   ① HINWEIS_TEXT_FASSUNG = 4 ; le paragraphe « Übergabe und Rückgabe » mot pour mot, une fois, JUSTE APRÈS « Wer sieht
//      was » ; la phrase de la Vertretung remplacée (« …und deine Übergabe-Notiz — nie den Grund. »), l'ancienne partie ;
//   ② le reste ne bouge pas : NEU → ALT redonne la Textfassung 3 au même sha256 (mesuré sur la tête avant ce lot) ;
//   ③ aucune bascule par clé : ni le texte ni la carte ne lisent les clés de l'Übergabe (« Sobald … eingeschaltet »).
//   Textfassung 5 (20261128301000, m9-art13-v5.test.js) ajoute le paragraphe « Anhänge » : il est retiré (V5_ZURUECK)
//   avant de compter et de comparer ; la Fassung du code est ≥ 4.
//  Le serveur (constante = fonction = 4) et la carte qui revient chez qui a confirmé la v3 : hinweis-angaben-pglite
//  ⑧bis et ⑧quinquies.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { HINWEIS_TEXT, HINWEIS_TEXT_FASSUNG } from "../konstanten.js";
import { V5R2_ZURUECK } from "./_art13-v5r2.js";

const ABSATZ = "Übergabe und Rückgabe: Sobald diese Funktionen eingeschaltet sind, kannst du für deine Vertretung eine "
  + "Übergabe-Notiz schreiben, die sie, die Geschäftsführung und die Administration lesen; wer dich vertritt, bestätigt "
  + "sie mit „Gelesen und übernommen“ (gespeichert wird, wer welche Fassung wann gelesen hat; du siehst nur das Datum, "
  + "die Geschäftsführung und die Administration sehen es je Funktion, ohne Person) und kann dir bei deiner Rückkehr "
  + "eine Rückgabe-Notiz von höchstens 500 Zeichen schreiben, die nur du liest, ohne Namen der verfassenden Person. "
  + "Nenne in diesen Notizen keinen Grund der Abwesenheit; sie stehen in „Meine Daten“ der verfassenden Person und "
  + "werden bis zum Ende des dritten Kalenderjahres nach dem letzten Tag der Abwesenheit aufbewahrt; Rechtsgrundlage: "
  + "wie oben, Art. 6 Abs. 1 lit. b DSGVO.";
const SATZ_ALT = "Wer deine Funktion vertritt, sieht nur, an welchen Tagen sie zu vertreten ist — nie den Grund.";
const SATZ_NEU = "Wer deine Funktion vertritt, sieht, an welchen Tagen sie zu vertreten ist, und deine Übergabe-Notiz — nie den Grund.";
const SHA_TEXTFASSUNG_3 = "7573edd66a82325effc5dbc3ef7c831d12bcd7af106571e93147af530d6b0751";   // HINWEIS_TEXT de a97cd56abd
const sha = (x) => createHash("sha256").update(x).digest("hex");
/** La Textfassung 5 défaite (le paragraphe « Anhänge » retiré) : le texte v4. */
const V5_ZURUECK = (t) => t.replace(/\n\nAnhänge: [^\n]*/, "");
const V4 = V5_ZURUECK(V5R2_ZURUECK(HINWEIS_TEXT));   // DSGVO2 (20261128413000) défaite d'abord
const absaetze = () => V4.split(/\n\s*\n/);

describe("M9 · Art. 13 Textfassung 4", () => {
  it("① Fassung ≥ 4 ; le paragraphe neuf juste après « Wer sieht was » ; la phrase de la Vertretung remplacée", () => {
    expect(HINWEIS_TEXT_FASSUNG).toBeGreaterThanOrEqual(4);
    const a = absaetze();
    expect(a).toHaveLength(13);
    expect(a.filter((x) => x === ABSATZ)).toHaveLength(1);
    const i = a.indexOf(ABSATZ);
    expect(a[i - 1].startsWith("Wer sieht was: ")).toBe(true);
    expect(a[i - 1].split(SATZ_NEU).length - 1).toBe(1);
    expect(V4.includes(SATZ_ALT)).toBe(false);
    expect(V4.match(/nie den Grund/g)).toHaveLength(1);
  });
  it("② le reste ne bouge pas : NEU → ALT redonne la Textfassung 3 à l'octet", () => {
    const v3 = V4.replace("\n\n" + ABSATZ, "").replace(SATZ_NEU, SATZ_ALT);
    expect(sha(v3)).toBe(SHA_TEXTFASSUNG_3);
  });
  it("③ aucune bascule par clé : le texte et la carte ne lisent pas les clés de l'Übergabe", () => {
    for (const f of ["konstanten.js", "hinweisAngaben.js", "components/DatenschutzHinweis.jsx"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
      expect(src, f).not.toMatch(/uebergabe_quittung|"tagesbericht:rueckgabe"|tagesbericht:uebergabe/);
    }
  });
});
