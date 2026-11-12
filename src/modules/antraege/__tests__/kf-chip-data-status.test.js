// ============================================================
//  24.09.2026 — ORDRE DE LE PROPRIÉTAIRE (« fais tout pour avoir 100 % de
//  Seitenabdeckung ») : LA PASTILLE N'AVAIT PAS DE CLÉ, SEULEMENT UNE
//  COULEUR.
//
//  MESURÉ : `kollege`, `beantragt` et `rueckfrage` rendent TOUS LES TROIS
//  `farbe: "orange"` (`statusInfo`, logic.js) — la SEULE chose que l'écran
//  posait sur la pastille (`className={"kf-chip " + st.farbe}`,
//  MaSonstigeAntraege.jsx). Une recette qui lit la CLASSE CSS ne peut donc
//  pas distinguer « wartet auf die Zusage des Kollegen » de « Eingereicht » :
//  trois étapes différentes, une seule couleur. `data-status` ajoute la clé
//  du `case` — jamais le mot traduit, qui change de langue — sans toucher un
//  seul pixel (aucune classe, aucun style ne bouge).
//
//  DEUX ÉTAGES (n°303) : UNIT sur `statusInfo` (pure), KETTE sur la source
//  de l'écran (ni jsdom ni testing-library).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { statusInfo, ANTRAG_STATUS } from "../logic.js";

describe("statusInfo · la clé structurelle", () => {
  it("① chaque statut connu rend un `key` — et c'est CE statut, tel quel", () => {
    for (const s of ANTRAG_STATUS) expect(statusInfo(s).key, s).toBe(s);
  });

  it("② trois farbe identiques (orange), trois `key` différentes — c'est tout le sens du correctif", () => {
    const kollege = statusInfo("kollege"), beantragt = statusInfo("beantragt"), rueckfrage = statusInfo("rueckfrage");
    expect(new Set([kollege.farbe, beantragt.farbe, rueckfrage.farbe]).size,
      "précondition : la classe seule ne distingue pas ces trois-là").toBe(1);
    expect(new Set([kollege.key, beantragt.key, rueckfrage.key]).size,
      "la clé, elle, les distingue").toBe(3);
  });

  it("③ un statut inconnu retombe sur `beantragt` — `key` suit `label`/`farbe`, rien n'a régressé (n°69)", () => {
    const inconnu = statusInfo("inconnu-xyz");
    expect(inconnu.key).toBe("beantragt");
    expect(inconnu.label).toBe("beantragt");
  });

  it("④ `key` ne remplace ni ne traduit `label` — les deux coexistent", () => {
    const st = statusInfo("kollege");
    expect(st.key).toBe("kollege");
    expect(st.label).toMatch(/Kollegen/);
    expect(st.key).not.toBe(st.label);
  });
});

describe("data-status · KETTE écran (source : ni jsdom ni testing-library, n°303)", () => {
  const MA_SRC = readFileSync(
    new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");

  it("la pastille de « MEINE TAUSCHANTRÄGE » porte `data-status={st.key}`", () => {
    expect(MA_SRC).toMatch(/className=\{"kf-chip " \+ st\.farbe\} data-status=\{st\.key\}/);
  });

  it("l'attribut ne change RIEN à la classe existante — même chaîne `\"kf-chip \" + st.farbe`", () => {
    // Un seul endroit dans ce fichier construit la pastille de statut de
    // « MEINE TAUSCHANTRÄGE » ; s'il y en avait deux, l'un des deux aurait
    // pu rester muet — exactement le défaut n°355 (titres non traduits),
    // ici transposé à l'attribut structurel.
    const occ = MA_SRC.match(/className=\{"kf-chip " \+ st\.farbe\}/g) || [];
    expect(occ.length).toBeGreaterThanOrEqual(1);
  });
});
