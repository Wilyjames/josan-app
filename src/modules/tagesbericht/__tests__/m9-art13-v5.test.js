// ============================================================
//  TAGESBERICHT · Art. 13 Textfassung 5 (décision de la propriétaire du 28.11 : le texte mentionne les pièces jointes ;
//  migration 20261128301000). Le texte seul, sans écran :
//   ① HINWEIS_TEXT_FASSUNG = 5 ; le paragraphe « Anhänge » mot pour mot, une fois, JUSTE APRÈS « Übergabe und
//      Rückgabe » ; il dit quoi, pourquoi, qui lit, la conservation du Bericht, le retrait (« Entfernen ») et
//      l'effacement immédiat (Art. 17), la trace sans contenu ;
//   ② le reste ne bouge pas : le paragraphe retiré redonne la Textfassung 4 au même sha256 (mesuré sur cc0c183f08) ;
//   ③ aucune bascule par clé : ni le texte ni la carte ne lisent la clé tagesbericht:anhang (« Sobald … eingeschaltet »).
//  Le serveur (constante = fonction = 5) et la carte qui revient chez qui a confirmé la v4 : hinweis-angaben-pglite
//  ⑧bis et ⑧sexies.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { HINWEIS_TEXT as TEXT_HEUTE, HINWEIS_TEXT_FASSUNG } from "../konstanten.js";
import { V5R2_ZURUECK } from "./_art13-v5r2.js";

// DSGVO2 (20261128413000, m9-art13-v5r2.test.js) corrige la v5 avant toute confirmation : défaite d'abord.
const HINWEIS_TEXT = V5R2_ZURUECK(TEXT_HEUTE);

const ABSATZ = "Anhänge: Sobald diese Funktion eingeschaltet ist, kannst du an deinen Bericht eines Tages Dateien anhängen "
  + "(PDF, Foto, Word oder Excel; höchstens 10 MB je Datei und 10 je Tag). Gespeichert werden die Datei, ihr Name, Typ "
  + "und Größe und wann sie angehängt wurde. Sie dienen wie dein Bericht der Dokumentation deiner Büroarbeit und der "
  + "Abstimmung im Büro. Lesen können sie du, die Geschäftsführung und die Administration; wer dich vertritt, sieht sie "
  + "nie. Sie stehen in „Meine Daten“. Aufbewahrung: wie dein Bericht, bis zum Ende des dritten Kalenderjahres nach dem "
  + "Berichtstag; danach werden Datei und Angaben gelöscht. Mit „Entfernen“ kannst du einen Anhang jederzeit "
  + "zurückziehen: Datei und Angaben werden sofort und endgültig gelöscht (Art. 17 DSGVO); es bleibt nur ein Vermerk "
  + "ohne Inhalt — wer wann einen Anhang welcher Größe gelöscht hat, nie der Dateiname. Rechtsgrundlage: wie oben, "
  + "Art. 6 Abs. 1 lit. b DSGVO.";
const SHA_TEXTFASSUNG_4 = "0eeff86ab8d7ce9a449dbfa684f3308687ad84aa2d2a73b21c03e7eedb23b0e5";   // HINWEIS_TEXT de cc0c183f08
const sha = (x) => createHash("sha256").update(x).digest("hex");
const absaetze = () => HINWEIS_TEXT.split(/\n\s*\n/);

describe("Art. 13 Textfassung 5 · Anhänge", () => {
  it("① Fassung 5 ; le paragraphe « Anhänge » juste après « Übergabe und Rückgabe », avec ce que la propriétaire demande", () => {
    expect(HINWEIS_TEXT_FASSUNG).toBe(5);
    const a = absaetze();
    expect(a).toHaveLength(14);
    expect(a.filter((x) => x === ABSATZ)).toHaveLength(1);
    const i = a.indexOf(ABSATZ);
    expect(a[i - 1].startsWith("Übergabe und Rückgabe: ")).toBe(true);
    expect(a[i + 1].startsWith("Wie lange: ")).toBe(true);
    for (const muss of ["Dateien anhängen", "Name, Typ und Größe", "Dokumentation deiner Büroarbeit",
      "Aufbewahrung: wie dein Bericht", "„Entfernen“", "sofort und endgültig gelöscht", "Art. 17 DSGVO", "nie der Dateiname"]) {
      expect(ABSATZ, muss).toContain(muss);
    }
    expect(ABSATZ).not.toMatch(/\[|\]/);                   // aucun trou à remplir
  });
  it("② le reste ne bouge pas : le paragraphe retiré redonne la Textfassung 4 à l'octet", () => {
    expect(sha(HINWEIS_TEXT.replace("\n\n" + ABSATZ, ""))).toBe(SHA_TEXTFASSUNG_4);
  });
  it("③ aucune bascule par clé : le texte et la carte ne lisent pas la clé tagesbericht:anhang", () => {
    for (const f of ["konstanten.js", "hinweisAngaben.js", "components/DatenschutzHinweis.jsx"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
      expect(src, f).not.toMatch(/tagesberichtAnhangAn|"tagesbericht:anhang"/);
    }
  });
});
