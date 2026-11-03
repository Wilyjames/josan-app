// 04.11.2026 · Inhaber : « l'app doit ignorer les systèmes de traduction
// automatique parce que ça déforme l'app et les css … la seule langue sur
// l'app c'est l'allemand ». Chaque page servie se déclare allemande ET
// intraduisible : translate="no" (norme HTML, Safari/Edge/Chrome), la classe
// et la meta « notranslate » (Google Translate, Samsung Internet).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SEITEN = ["index.html", "public/datenschutz.html", "public/impressum.html"];

describe("keine maschinelle Übersetzung — die App spricht nur Deutsch", () => {
  for (const datei of SEITEN) {
    it(datei + " verbietet die automatische Übersetzung", () => {
      const s = fs.readFileSync(path.join(process.cwd(), datei), "utf8");
      expect(s).toMatch(/<html lang="de" translate="no" class="notranslate">/);
      expect(s).toContain('<meta name="google" content="notranslate">');
      expect(s).toContain('<meta http-equiv="Content-Language" content="de">');
      expect(s).toMatch(/<body translate="no" class="notranslate">/);
    });
  }
});
