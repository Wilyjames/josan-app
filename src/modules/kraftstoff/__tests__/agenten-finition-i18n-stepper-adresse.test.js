// ============================================================
//  FINITION i18n — 03.09.2026 (17 h 30) · LES TROIS REFUS D'ADRESSE (n°76)
//
//  CE QUI ÉTAIT MESURÉ (R15/A8) : les trois refus de l'entrée 76 étaient des
//  BLOCS d'un seul morceau — « Straße + Ort » ET l'adresse d'EXEMPLE dedans.
//  Le catalogue devait recopier cinq fois une longue phrase, exemple allemand
//  compris, et « Straße + Ort », qui revient trois fois, se traduisait trois
//  fois. Le Stepper est un écran de fourgon : ses refus doivent parler la
//  langue de celui qui tient le téléphone.
//
//  CE QUI EST MESURÉ ICI : les parties FIXES passent par `tt()` une par une,
//  l'adresse d'exemple vit à côté (`ADRESS_BEISPIEL` — une adresse allemande
//  reste allemande dans les six langues), et l'assemblage porte les plis que
//  `tt()` sait couper (« : » et une parenthèse finale). L'allemand sort au
//  caractère comme avant.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schrittFehler, ADRESS_BEISPIEL } from "../logic.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const SRC = readFileSync(fileURLToPath(new URL("../logic.js", import.meta.url)), "utf8");
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const NUR_STADT = "Mannheim, Deutschland";
const GENAU = "Bahnhofstr. 5, 67346 Speyer";

afterEach(() => setActiveLang("de"));

describe("finition i18n · les refus d'adresse du Stepper (n°76)", () => {
  it("① les CINQ parties fixes sont des clefs, et l'exemple est une DONNÉE nommée", () => {
    for (const clef of ["Startadresse muss genau sein", "Ziel-Adresse angeben",
      "Ziel-Adresse muss genau sein", "Straße + Ort", "z. B."])
      expect(SRC, `« ${clef} » doit être une clef de tt()`).toContain(`tt("${clef}")`);
    expect(ADRESS_BEISPIEL, "l'exemple est exporté, donc nommé une seule fois")
      .toBe(GENAU);
    expect(SRC, "et il est posé À CÔTÉ de la phrase, pas dedans")
      .toContain("${ADRESS_BEISPIEL}");
    // « Straße + Ort » revient trois fois dans les trois refus : UNE clef, et
    // le catalogue ne la paie qu'une fois.
    expect([...SRC.matchAll(/tt\("Straße \+ Ort"\)/g)].length,
      "la partie qui revient est réutilisée, pas recopiée").toBe(3);
  });

  it("② l'ALLEMAND ne bouge pas d'un caractère — les trois refus, joués", () => {
    expect(schrittFehler(2, { startAdresse: NUR_STADT }))
      .toBe("Startadresse muss genau sein: Straße + Ort (z. B. Bahnhofstr. 5, 67346 Speyer)");
    expect(schrittFehler(2, { startAdresse: GENAU }))
      .toBe("Ziel-Adresse angeben (Straße + Ort)");
    expect(schrittFehler(2, { startAdresse: GENAU, zielAdresse: NUR_STADT }))
      .toBe("Ziel-Adresse muss genau sein: Straße + Ort");
    expect(schrittFehler(2, { startAdresse: GENAU, zielAdresse: GENAU }),
      "et deux adresses exactes passent").toBe(null);
  });

  it("③ l'assemblage porte les PLIS que tt() sait couper — « : » et parenthèse finale", () => {
    expect(schrittFehler(2, { startAdresse: NUR_STADT }),
      "tête : queue (exemple)").toMatch(/^[^:]+: [^(]+ \(.+\)$/);
    expect(schrittFehler(2, { startAdresse: GENAU }),
      "tête (précision)").toMatch(/^[^(]+ \(.+\)$/);
    expect(schrittFehler(2, { startAdresse: GENAU, zielAdresse: NUR_STADT }),
      "tête : queue").toMatch(/^[^:]+: .+$/);
  });

  it("④ PREUVE DE BOUT EN BOUT — un refus dont la clef EST au catalogue sort traduit", () => {
    // « Startadresse angeben » est déjà au dictionnaire : il prouve que la
    // traduction a bien lieu DANS le magasin logique, et pas seulement à
    // l'écran. Les cinq clefs neuves suivront le même chemin dès qu'elles y
    // seront (registre `i18n_manquant`).
    for (const l of SPRACHEN) {
      setActiveLang(l);
      expect(schrittFehler(2, {}), `${l} — traduit dans la logique`)
        .toBe(ttFor(l, "Startadresse angeben"));
      expect(schrittFehler(2, {}), `${l} — et plus l'allemand`)
        .not.toBe("Startadresse angeben");
    }
  });

  it("⑤ AUCUN refus du Stepper n'est plus une chaîne allemande NUE", () => {
    const bloc = SRC.slice(SRC.indexOf("export function schrittFehler"),
      SRC.indexOf("export function ersteOffeneStufe"));
    expect(bloc, "un refus allemand nu est revenu")
      .not.toMatch(/return (\?|null :)?\s*"[^"]*[A-ZÄÖÜ]/);
    expect([...bloc.matchAll(/tt\("/g)].length,
      "les neuf parties fixes des cinq étapes").toBeGreaterThanOrEqual(9);
  });
});
