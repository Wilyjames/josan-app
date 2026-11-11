// ROUGE VOULU (audit transverse 11.11 ; ancien constat AUDIT-BUSINESS-2026-10-30 « 35 #6 », jamais repris) :
// src/components/OfflineLeiste.jsx ~l.405 dit « nichts geht verloren, sie werden automatisch
// gesendet » même quand la file n'a pas pu aller sur le disque (quota plein) :
// lib/storage.js:1431 rend alors `nurImSpeicher: true`, que seule la Diagnose lit. Un
// rechargement efface ces écritures, le bandeau du Mitarbeiter promet le contraire.
// À verdir : OfflineLeiste lit `nurImSpeicher` et avertit « nicht neu laden ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const lire = (f) => readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..", f), "utf8");

describe("T-10 · OfflineLeiste ne promet pas « nichts geht verloren » sur une file en mémoire seule", () => {
  it("témoin : storage.js expose nurImSpeicher", () => { expect(lire("lib/storage.js")).toMatch(/nurImSpeicher/); });
  it("le bandeau lit nurImSpeicher", () => { expect(lire("components/OfflineLeiste.jsx")).toMatch(/nurImSpeicher/); });
});
