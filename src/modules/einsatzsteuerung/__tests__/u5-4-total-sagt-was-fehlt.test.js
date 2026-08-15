// ============================================================
//  E5 · U5.4 — UN TOTAL QUI IGNORE QUELQUE CHOSE LE DIT.
//
//  Contrat, verbatim :
//
//      « Un coût total comportant une donnée inconnue doit le dire
//        explicitement, par exemple : `ca. 274 EUR, ohne Unterkunft —
//        Adresse fehlt`. »
//
//  CETTE UNITÉ N'AJOUTE PRESQUE RIEN, ET C'EST LE POINT. `lageText` (U0.3)
//  écrivait déjà cette phrase, et `schichtKosten` (U5.1) lui donnait déjà la
//  structure attendue. Ce qui manquait n'était pas du code : c'était que
//  CHAQUE MORCEAU DU TEXTE SOIT TRADUISIBLE. Un total qui s'explique en
//  allemand à un Mitarbeiter roumain ne s'explique pas.
//
//  Vérifié plutôt que supposé : sur les onze fragments que cette phrase peut
//  contenir, HUIT n'avaient aucune traduction — et le banc `i18n.logik` ne
//  les avait PAS signalés.
//
//  > Une garde qui passe ne prouve pas que la règle tient. Elle prouve
//  > qu'elle n'a pas regardé là.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la phrase du contrat, au format du contrat.
//   F2  un total complet ne porte PAS le « ca. ».
//   F3  chaque fragment passe par `tt` — nom du poste ET motif.
//   F4  un total dont rien n'est connu dit `unbekannt`, jamais 0.
//   F5  le détail ligne à ligne porte l'état de chaque poste…
//   F6  …et dit lesquels ont le droit de départager (`darfRanken`).
//   F7  les onze fragments possibles ont leurs cinq traductions.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  kostenText, kostenZeilen, schichtKosten, KOSTEN_ART, KOSTEN_LABEL, LAGE,
} from "../logic.js";

const tt = (x) => x;
const b = (betrag, lage = LAGE.BERECHNET) => ({ betrag, lage, grund: "" });
const COMPLET = {
  [KOSTEN_ART.LOHN]: b(184.5), [KOSTEN_ART.FAHRZEUG]: b(45),
  [KOSTEN_ART.UNTERKUNFT]: b(32.5), [KOSTEN_ART.VMA]: b(14),
  [KOSTEN_ART.KRAFTSTOFF]: b(28, LAGE.GEMESSEN),
};

describe("U5.4 — le total dit ce qu'il ignore", () => {
  it("F1 · la phrase du contrat, au format du contrat", () => {
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const txt = kostenText(schichtKosten(troue), { tt });
    // « ca. 274 EUR, ohne Unterkunft — Adresse fehlt »
    expect(txt).toMatch(/^ca\. /);
    expect(txt).toContain("EUR");
    expect(txt).toContain("ohne");
    expect(txt).toContain(KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(txt).toMatch(/—/);
    expect(txt).toMatch(/271[.,]50/);        // 184,5 + 45 + 14 + 28
  });

  it("F2 · un total complet ne porte PAS le « ca. »", () => {
    // Un marqueur qui s'affiche partout cesse d'avertir de quoi que ce soit.
    const txt = kostenText(schichtKosten(COMPLET), { tt });
    expect(txt).not.toMatch(/^ca\. /);
    expect(txt).not.toContain("ohne");
  });

  it("F3 · chaque fragment passe par `tt`", () => {
    // Nom du poste ET motif : traduire l'un sans l'autre donne une phrase
    // moitie francaise moitie allemande, qui n'explique rien.
    const vus = [];
    const espion = (x) => { vus.push(x); return `«${x}»`; };
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const txt = kostenText(schichtKosten(troue), { tt: espion });
    expect(vus).toContain(KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(vus.some((v) => /Unterkunft zugeordnet/.test(v)), "le motif aussi").toBe(true);
    expect(txt).toContain("«");
  });

  it("F4 · rien de connu → `unbekannt`, jamais 0", () => {
    const txt = kostenText(schichtKosten({}), { tt });
    expect(txt).toMatch(/unbekannt/);
    expect(txt).not.toMatch(/\b0[.,]00\b/);
  });

  it("F5 · le détail porte l'état de chaque poste", () => {
    const troue = { ...COMPLET }; delete troue[KOSTEN_ART.UNTERKUNFT];
    const z = kostenZeilen(schichtKosten(troue), { tt });
    expect(z).toHaveLength(5);
    const uk = z.find((x) => x.name === KOSTEN_LABEL[KOSTEN_ART.UNTERKUNFT]);
    expect(uk.betrag).toBe(null);
    expect(uk.text).toBe("unbekannt");
    expect(uk.lage).toBe(LAGE.UNBEKANNT);
    expect(uk.grund).toBeTruthy();
  });

  it("F6 · le détail dit qui a le droit de départager", () => {
    const z = kostenZeilen(schichtKosten({
      ...COMPLET, [KOSTEN_ART.VMA]: b(14, LAGE.GESCHAETZT),
    }), { tt });
    const par = (art) => z.find((x) => x.name === KOSTEN_LABEL[art]);
    expect(par(KOSTEN_ART.KRAFTSTOFF).darfRanken, "mesure").toBe(true);
    expect(par(KOSTEN_ART.LOHN).darfRanken, "calcule").toBe(true);
    expect(par(KOSTEN_ART.VMA).darfRanken, "estime -> ne departage pas").toBe(false);
  });

  it("F7 · les onze fragments possibles ont leurs cinq traductions", () => {
    // C'est CE banc qui remplace l'angle mort de `i18n.logik` : il enumere
    // les fragments au lieu de les deviner par balayage.
    const src = readFileSync("src/i18n.auto.js", "utf8");
    const FRAGMENTS = [
      "Lohn + Zuschläge", "Fahrzeuganteil", "Unterkunft",
      "Verpflegungsmehraufwand", "Kraftstoff",
      "Kein Stundensatz hinterlegt", "Kein Kostenmodell für diese Funktion",
      "Keine Unterkunft zugeordnet", "Arbeitszeit unbekannt",
      "Entfernung nicht berechnet", "Kein Literpreis hinterlegt",
    ];
    for (const f of FRAGMENTS) {
      const n = src.split(`"${f}"`).length - 1;
      expect(n, `« ${f} » : ${n} langue(s) au lieu de 5`).toBe(5);
    }
  });

  it("F8 - gruende:false retire les MOTIFS, jamais les NOMS", () => {
    // Ne pas TOUT ecrire n'est pas le meme geste que ne pas ecrire ce qui
    // manque. La puce du Kasten a `white-space:nowrap` : en y mettant les
    // cinq motifs, le navigateur tronquait la phrase AVANT ses noms, et
    // l'ecran perdait justement la partie qui porte la regle. Ce banc fixe
    // ou passe la coupe -- et interdit qu'elle glisse plus loin.
    const k = schichtKosten({ lohn: { betrag: 165, lage: LAGE.BERECHNET } });
    const court = kostenText(k, { gruende: false });
    const long = kostenText(k, {});

    for (const nom of ["Fahrzeuganteil", "Unterkunft", "Kraftstoff"]) {
      expect(court, `« ${nom} » a disparu du texte court`).toContain(nom);
    }
    expect(court, "le motif ne doit PAS survivre").not.toContain("Kein Kostenmodell");
    expect(court).not.toContain(" - ");
    expect(long, "sans l'option, rien ne change").toContain("Kein Kostenmodell");
    expect(court.length, "le court doit etre plus court").toBeLessThan(long.length);

    // Et le total lui-meme reste intact : on coupe le commentaire, pas le nombre.
    expect(court).toContain("165.00");
    expect(court).toContain("ohne");
  });
});
