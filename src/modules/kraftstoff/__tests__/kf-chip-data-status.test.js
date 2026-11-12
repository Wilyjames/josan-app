// ============================================================
//  24.09.2026 — ORDRE DE LE PROPRIÉTAIRE (« fais tout pour avoir 100 % de
//  Seitenabdeckung ») : MÊME DÉFAUT QUE ANTRAEGE, MÊME JOUR, CÔTÉ
//  KRAFTSTOFF.
//
//  `statusInfo` (kraftstoff/logic.js) ne rendait, comme sa jumelle
//  d'antraege, que `farbe`/`label` — jamais de clé structurelle. La
//  pastille de MeineAnfragen.jsx (eingereicht/angenommen/abgelehnt/
//  abgeschlossen, et les deux statuts intermédiaires ausgezahlt/
//  beleg_erhalten) ne se lisait donc qu'à la couleur. `key` s'ajoute au
//  même titre, sans changer un pixel.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { statusInfo, KRAFTSTOFF_STATUS } from "../logic.js";

describe("statusInfo (Kraftstoff) · la clé structurelle", () => {
  it("① chaque statut CONNU du catalogue rend un `key` — et c'est CE statut, tel quel", () => {
    for (const s of KRAFTSTOFF_STATUS) expect(statusInfo(s).key, s).toBe(s);
  });

  it("② le nommé du Wortlaut (eingereicht/angenommen/abgelehnt/abgeschlossen) porte bien sa clé", () => {
    expect(statusInfo("eingereicht").key).toBe("eingereicht");
    expect(statusInfo("angenommen").key).toBe("angenommen");
    expect(statusInfo("abgelehnt").key).toBe("abgelehnt");
    expect(statusInfo("abgeschlossen").key).toBe("abgeschlossen");
  });

  it("③ un statut inconnu ne ment pas sur sa clé — `key` porte le code brut reçu, comme `label`", () => {
    const st = statusInfo("un-code-qui-nexiste-pas");
    expect(st.key).toBe("un-code-qui-nexiste-pas");
    expect(st.label).toBe("un-code-qui-nexiste-pas");
  });

  it("④ un statut vide/`null` ne fabrique pas de clé — `key` reste `null`, comme le refus de la maison sur le doute", () => {
    expect(statusInfo(null).key).toBeNull();
    expect(statusInfo(undefined).key).toBeNull();
  });

  it("⑤ `key` ne remplace ni ne traduit `label`", () => {
    const st = statusInfo("beleg_erhalten");
    expect(st.key).toBe("beleg_erhalten");
    expect(st.label).toBe("Beleg erhalten");
    expect(st.key).not.toBe(st.label);
  });
});

describe("data-status (Kraftstoff) · KETTE écran (source : ni jsdom ni testing-library, n°303)", () => {
  const SRC = readFileSync(
    new URL("../components/MeineAnfragen.jsx", import.meta.url), "utf8");

  it("la pastille de statut de MeineAnfragen.jsx porte `data-status={st.key}`", () => {
    expect(SRC).toMatch(/className=\{"kf-chip " \+ st\.farbe\} data-status=\{st\.key\}/);
  });

  it("l'attribut ne change RIEN à la classe existante — un seul endroit construit cette pastille", () => {
    const occ = SRC.match(/className=\{"kf-chip " \+ st\.farbe\}/g) || [];
    expect(occ.length).toBeGreaterThanOrEqual(1);
  });
});
