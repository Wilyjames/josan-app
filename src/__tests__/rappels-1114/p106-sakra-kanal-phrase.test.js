// ============================================================
//  P3 P106 (part 1/2) · couloir RAPPELS, 14.11.2026 — LA PHRASE DU SAKRA-KANAL
//  DIT QUI ÉCRIT, ET ELLE LE DIT COMME L'ÉCRAN DU LN LE DIT DÉJÀ.
//
//  LE DÉFAUT, MESURÉ. Deux endroits décrivent le MÊME canal :
//   · l'écran du LN (modules/ln/components/SakraKanal.jsx:103, son sous-titre) :
//     « Gemeinsamer Kanal des LN-Managements mit allen, die einen
//     Leistungsnachweis tragen — Sakras UND BÜPs (325/350). Geschäftsführung,
//     Administrator und Teamleitung sind Mitglieder und können mitschreiben. »
//   · la phrase côté MA (chat/maKanaele/kanaele.js, SAKRA_KANAL_TEXT.hinweis) :
//     « LN-Management schreibt hier allen Sakras. … »
//  La seconde est FAUSSE sur deux points : elle laisse croire que seul le
//  LN-Management écrit, et elle oublie les BÜPs. Un Mitarbeiter qui lit la
//  phrase MA ne sait donc pas que la Geschäftsführung, l'Administrateur et la
//  Teamleitung écrivent là aussi — c'est ce que P106 demande de corriger.
//
//  CE BANC TIENT LES DEUX CÔTÉS ENSEMBLE : si l'un change, il rougit. Une
//  phrase n'est vraie que tant que l'autre dit la même chose.
//  Je ne touche PAS SakraKanal.jsx (module ln, hors de mon couloir) : c'est la
//  phrase MA, dans MON fichier, qui s'aligne sur elle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SAKRA_KANAL_TEXT } from "../../modules/chat/maKanaele/kanaele.js";

import { SAKRA_HINWEIS } from "../../modules/maTeamB2/maSakraAnsicht.js";

const LN = readFileSync(
  new URL("../../modules/ln/components/SakraKanal.jsx", import.meta.url), "utf8");

describe("P106 ① la phrase MA nomme tous ceux qui écrivent", () => {
  it("elle nomme la Geschäftsführung, l'Administrator et la Teamleitung", () => {
    const h = SAKRA_KANAL_TEXT.hinweis;
    expect(h).toMatch(/Geschäftsführung/);
    expect(h).toMatch(/Administrator/);
    expect(h).toMatch(/Teamleitung/);
  });

  it("elle nomme les BÜPs à côté des Sakras — le canal porte les deux", () => {
    expect(SAKRA_KANAL_TEXT.hinweis).toMatch(/BÜP/);
    expect(SAKRA_KANAL_TEXT.hinweis).toMatch(/Sakra/);
  });

  it("elle dit encore au Mitarbeiter sa propre part : il porte le LN de la Schicht", () => {
    // Ce qui était vrai dans l'ancienne phrase ne se perd pas.
    expect(SAKRA_KANAL_TEXT.hinweis).toMatch(/Leistungsnachweis/);
    expect(SAKRA_KANAL_TEXT.hinweis).toMatch(/LN-Management/);
  });
});

describe("P106 ① les deux côtés disent la même chose", () => {
  it("l'écran du LN nomme bien ces trois rôles (la source de la phrase MA)", () => {
    // Si ce jour-là l'écran du LN change d'avis, ce banc le dit AVANT que les
    // deux phrases divergent de nouveau.
    expect(LN).toMatch(/Geschäftsführung, Administrator und Teamleitung sind Mitglieder und können mitschreiben/);
    expect(LN).toMatch(/Sakras UND BÜPs/);
  });

  it("aucun des deux ne promet que seul le LN-Management écrit", () => {
    for (const [wo, txt] of [["MA", SAKRA_KANAL_TEXT.hinweis], ["LN", LN]])
      expect(txt, wo).not.toMatch(/nur das LN-Management|schreibt hier allen Sakras\./);
  });
});

describe("P106 ② l'écran monté aujourd'hui (maTeamB2) dit la même phrase que l'ancien", () => {
  it("le début est le même, mot pour mot ; il ne reste que « Du bist Sakra … »", () => {
    expect(SAKRA_KANAL_TEXT.hinweis.startsWith(SAKRA_HINWEIS + " ")).toBe(true);
    expect(SAKRA_KANAL_TEXT.hinweis.slice(SAKRA_HINWEIS.length + 1)).toMatch(/^Du bist Sakra/);
  });
});
