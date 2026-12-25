// ------------------------------------------------------------
//  DÉFAUTS n°413 et n°414 (K-0263, 29.08) — L'ARGENT QUI REMONTE.
//
//  MESURÉ EN PRODUCTION (r12-a11-argent-remontee-statistik-probe.mjs) : une
//  Reparatur de 99,90 € posée côté Fuhrpark (TEST 74) :
//    n°413  Statistik → Kostenmodell, section « REMONTÉES AUS DEN
//           ABTEILUNGEN » : AUCUNE ligne — useStatistik calculait bien
//           st.fuhrparkKosten, la section ne lisait que st.verwaltungKosten.
//    n°414  Statistik → Kosten-Zuordnung, VORSCHLÄGE : la ligne existe mais
//           porte « ↗ Verwaltung » — quelleLabel était un booléen à deux
//           issues (eigen ? Statistiker : Verwaltung).
//  Le dossier R12 (III, A11) l'écrit : « chaque coût a sa ligne et remonte
//  aux statistiques (frontière R19) ». Aucun montant, aucune règle ici : on
//  affiche ce qui est déjà calculé, et on nomme ce que le coût porte.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kostenQuelleLabel } from "../logic.js";

const JSX = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

describe("n°414 — la source d'un coût se lit sur ce qu'il porte", () => {
  it("① Fuhrpark, Verwaltung, Statistiker et les coûts dérivés sont nommés", () => {
    expect(kostenQuelleLabel({ erstelltRolle: "fuhrpark", quelle: "fuhrpark_kosten", eigen: false }), "K-0263 : la ligne disait Verwaltung").toBe("Fuhrpark");
    expect(kostenQuelleLabel({ erstelltRolle: "fuhrpark", quelle: "fuhrpark_versicherung", eigen: false })).toBe("Fuhrpark");
    expect(kostenQuelleLabel({ erstelltRolle: "verwaltung", quelle: null, eigen: false })).toBe("Verwaltung");
    expect(kostenQuelleLabel({ eigen: true, erstelltRolle: "fuhrpark" }), "le Statistiker d'abord").toBe("Statistiker (selbst)");
    expect(kostenQuelleLabel({ quelle: "kraftstoff_anfrage", eigen: false })).toBe("Kraftstoff");
    expect(kostenQuelleLabel({ quelle: "material_verbrauch", eigen: false })).toBe("Material");
    expect(kostenQuelleLabel({ quelle: "unterkunft_miete", eigen: false })).toBe("Unterkunft");
  });

  it("② sans rien, c'est la Verwaltung — exactement comme avant", () => {
    expect(kostenQuelleLabel({})).toBe("Verwaltung");
    expect(kostenQuelleLabel(null)).toBe("Verwaltung");
  });

  it("③ KETTE — l'écran lit la règle, plus le booléen", () => {
    expect(JSX).toContain("const quelleLabel = tt(kostenQuelleLabel(kp));");
    expect(JSX).not.toContain('kp.eigen ? tt("Statistiker (selbst)") : tt("Verwaltung")');
  });
});

describe("n°413 — les coûts Fuhrpark remontent au Kostenmodell", () => {
  it("④ KETTE — la section KOSTEN AUS DEN ABTEILUNGEN (ex-REMONTÉES) lit aussi st.fuhrparkKosten", () => {
    // 11.09.2026 (examen général) : le titre est devenu « KOSTEN AUS DEN ABTEILUNGEN » (une clé
    // i18n est du texte allemand) ; l'ancien mot ne survit que dans un commentaire, qui n'est pas la section.
    const i = JSX.indexOf('tt("KOSTEN AUS DEN ABTEILUNGEN")');
    expect(i).toBeGreaterThan(0);
    // TRAIN 3 wagon 4 (17.10.2026) : la fenêtre de 1600 caractères était une
    // largeur figée. La borne se dérive : la règle parle de CETTE section,
    // qui court de son titre à sa fermeture (`</section>`).
    const section = JSX.slice(i, JSX.indexOf("</section>", i));
    expect(section, "le compte les inclut").toContain("st.verwaltungKosten.length + (st.fuhrparkKosten || []).length");
    expect(section, "la liste les inclut").toContain("liste={[...st.verwaltungKosten, ...(st.fuhrparkKosten || [])]}>{(sicht) => sicht.map(");
  });
});
