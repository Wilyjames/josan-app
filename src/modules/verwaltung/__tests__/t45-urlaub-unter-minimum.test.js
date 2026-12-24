// ============================================================
//  T45 · LE HINWEIS « SOUS LE MINIMUM LÉGAL » — ON LE DIT, ON NE TOUCHE À RIEN.
//
//  DEUX CONTRAINTES DURES (M3, M5 `2xnd` point 2) :
//   · on ne relève JAMAIS la valeur — la saisie garde la priorité (`6dh3`) ;
//   · on ne refuse JAMAIS la saisie — jamais par `urlaubFehler`.
//  Les bancs ⑥ et ⑦ sont là pour ça, et ce sont les deux qui comptent le plus.
//
//  LE MINIMUM (M5 `mq6g` point 1) : 4 semaines du décompte DE LA PERSONNE.
//  Écrit en semaines, le seuil suit P54d2 tout seul : 20 tant que les cases
//  dorment, 4 × cases cochées ensuite.
//
//  LE DÉFAUT COMPTE (M5 `mq6g` point 2) : la valeur EFFECTIVE est jugée, d'où
//  qu'elle vienne, et le Hinweis DIT d'où elle vient — sinon il envoie
//  corriger le mauvais écran.
//
//  Données FICTIVES. Aucun nom de personne, aucune donnée de paie.
//  ROUGE ATTENDU sur 2f2697d2fd : rien ne juge le minimum.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { URLAUB_REGEL_SCHALTER } from "../../../lib/urlaubRegel.js";
import { URLAUB_REGEL_TAGE_SCHALTER } from "../../../lib/arbeitstage.js";
import { urlaubAnspruchAnzeige, urlaubFehler } from "../logic.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import {
  urlaubUnterMinimum, urlaubMinimumTage, urlaubWertEffektiv, zaehlTageJeWoche,
  urlaubMinimumHinweisSetzen, URLAUB_MINIMUM_SCHALTER, UNTER_MINIMUM_CHIP,
  FELD_KONTO, FELD_FICHE, FELD_STANDARD, minimumStichtag,
} from "../urlaubMinimum.js";

const AN = () => urlaubMinimumHinweisSetzen(true);
//  Les cases de P54d2 : mardi, mercredi, jeudi = 3 jours de décompte.
const TROIS_JOURS = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));
afterEach(() => { urlaubMinimumHinweisSetzen(null); schalterLeserSetzen(null); });

const MA = { id: "ma-test", name: "MA-Test", vertrag: "vollzeit_168", urlaubTage: null };
const TEILZEIT = { ...MA, vertrag: "teilzeit_80" };
const konto = (p = {}) => ({ jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0, ...p });
const SCHIRM = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

describe("T45 · ① ÉTEINT : il n'y a pas de Hinweis, et rien à voir", () => {
  it("clé éteinte, saisie à 10 : rien", () => {
    expect(urlaubUnterMinimum(MA, konto({ anspruch: 10 }), 2026)).toBe(null);
  });
  it("le chip n'est rendu QUE si le Hinweis existe — l'écran ne juge rien lui-même", () => {
    expect(SCHIRM).toContain("{unterMin && <span className=\"kf-chip orange\" style={{ marginLeft: 6 }} data-anker=\"urlaub-unter-minimum\"");
    expect(SCHIRM).toContain("const unterMin = urlaubUnterMinimum(m, k, k.jahr);");
  });
});

describe("T45 · ② le minimum : 4 semaines DU DÉCOMPTE de la personne", () => {
  it("lun–ven : 20 jours, pour tout le monde", () => {
    expect(zaehlTageJeWoche(MA)).toBe(5);
    expect(urlaubMinimumTage(MA)).toBe(20);
    expect(urlaubMinimumTage({ ...MA, arbeitstage: [2, 3, 4] }), "les cases dorment").toBe(20);
  });
  it("avec les cases de P54d2 : 4 × les cases cochées", () => {
    TROIS_JOURS();
    expect(zaehlTageJeWoche({ ...MA, arbeitstage: [2, 3, 4] })).toBe(3);
    expect(urlaubMinimumTage({ ...MA, arbeitstage: [2, 3, 4] }), "4 × 3").toBe(12);
    expect(urlaubMinimumTage({ ...MA, arbeitstage: [1, 2, 3, 4, 5, 6] }), "4 × 6").toBe(24);
  });
  it("⑩ le seuil suit les jours de la personne, pas 20", () => {
    AN(); TROIS_JOURS();
    const trois = { ...MA, arbeitstage: [2, 3, 4] };
    expect(urlaubUnterMinimum(trois, konto({ anspruch: 15 }), 2026), "15 ≥ 12 : rien à dire").toBe(null);
    expect(urlaubUnterMinimum(trois, konto({ anspruch: 11 }), 2026).minimum, "11 < 12").toBe(12);
  });
  it("et sans les cases, le même 3 j/sem à 12 EST signalé — décomptés lun–ven, 12 jours font 2,4 semaines", () => {
    AN();
    const h = urlaubUnterMinimum({ ...MA, arbeitstage: [2, 3, 4] }, konto({ anspruch: 12 }), 2026);
    expect(h, "la décision de M5 (mq6g 1) : le Hinweis est JUSTE pour lui aussi").not.toBe(null);
    expect(h.minimum).toBe(20);
  });
});

describe("T45 · ③ la valeur jugée est l'EFFECTIVE, et sa source est nommée", () => {
  it("② la saisie du COMPTE : le Hinweis nomme le compte", () => {
    AN();
    const h = urlaubUnterMinimum(MA, konto({ anspruch: 15 }), 2026);
    expect(h.wert).toBe(15);
    expect(h.feld).toBe(FELD_KONTO);
    expect(h.satz).toContain("im Urlaubskonto");
  });
  it("③ la saisie de la FICHE : le Hinweis nomme « Urlaub/J. »", () => {
    AN();
    const h = urlaubUnterMinimum({ ...MA, urlaubTage: 18 }, konto(), 2026);
    expect(h.wert).toBe(18);
    expect(h.feld).toBe(FELD_FICHE);
    expect(h.satz).toContain("Urlaub/J.");
  });
  it("④ LE COMPTE GAGNE : fiche 15, compte 25 → AUCUN Hinweis", () => {
    AN();
    expect(urlaubUnterMinimum({ ...MA, urlaubTage: 15 }, konto({ anspruch: 25 }), 2026),
      "le Hinweis naïf qui ne lirait que `urlaubTage` tombe ici").toBe(null);
  });
  it("⑤ le DÉFAUT compte aussi (M5 mq6g 2) : Teilzeit sans saisie = 12 → Hinweis, et il dit le contrat", () => {
    AN();
    const h = urlaubUnterMinimum(TEILZEIT, konto(), 2026);
    expect(h.wert).toBe(12);
    expect(h.feld).toBe(FELD_STANDARD);
    expect(h.satz).toContain("Vertrag");
    expect(h.satz, "et il propose l'Untergrenze, au lieu de laisser sans issue").toContain("Untergrenze");
  });
  it("⑤ Vollzeit sans saisie = 24 : rien", () => {
    AN();
    expect(urlaubUnterMinimum(MA, konto(), 2026)).toBe(null);
  });
  it("aucune valeur du tout (« nicht erfasst ») : rien à comparer, donc rien", () => {
    AN();
    expect(urlaubWertEffektiv({ id: "x" }, konto(), 2026).wert, "ni fiche, ni compte, ni contrat").toBe(null);
    expect(urlaubUnterMinimum({ id: "x" }, konto(), 2026)).toBe(null);
  });
  it("le Hinweis juge LE chiffre que l'écran montre — jamais un autre", () => {
    AN();
    for (const [ma, k] of [[MA, konto({ anspruch: 15 })], [{ ...MA, urlaubTage: 18 }, konto()],
      [TEILZEIT, konto()], [{ ...MA, urlaubTage: 15 }, konto({ anspruch: 25 })]]) {
      const ecran = urlaubAnspruchAnzeige(k, urlaubAnspruchStandardFest(ma, k.jahr));
      expect(urlaubWertEffektiv(ma, k, k.jahr).wert, "même ordre de résolution que l'écran").toBe(ecran.wert);
    }
  });
});

describe("T45 · ⑥⑦⑧ les trois promesses dures", () => {
  it("⑧ le seuil est STRICTEMENT en dessous : 20 non, 19,5 oui", () => {
    AN();
    expect(urlaubUnterMinimum(MA, konto({ anspruch: 20 }), 2026), "20 = le minimum : rien à dire").toBe(null);
    expect(urlaubUnterMinimum(MA, konto({ anspruch: 19.5 }), 2026).wert).toBe(19.5);
  });
  it("⑥ LA VALEUR NE BOUGE JAMAIS — le Hinweis ne rend que des mots", () => {
    AN();
    const k = konto({ anspruch: 10 });
    const avant = JSON.stringify(k), maAvant = JSON.stringify(MA);
    const h = urlaubUnterMinimum(MA, k, 2026);
    expect(h.wert, "il dit 10").toBe(10);
    expect(JSON.stringify(k), "et le compte est intact, à l'octet").toBe(avant);
    expect(JSON.stringify(MA), "la fiche aussi").toBe(maAvant);
  });
  it("⑦ LA SAUVEGARDE N'EST JAMAIS BLOQUÉE — le minimum n'est pas dans `urlaubFehler`", () => {
    AN();
    expect(urlaubFehler({ anspruch: 10, genommen: 0, uebertrag: 0, jahr: 2026 }),
      "rouge si quelqu'un câble le minimum dans le canal de REFUS").toBeFalsy();
    expect(urlaubFehler({ anspruch: 0, genommen: 0, uebertrag: 0, jahr: 2026 })).toBeFalsy();
    const logic = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(logic, "et son texte ne connaît pas le minimum").not.toContain("urlaubMinimum");
  });
});

describe("T45 · ⑨ l'écran, la clé, les droits", () => {
  it("l'écran reste à 3114 lignes : on remplace, on n'insère jamais", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("le chip porte son ancre et son mot court ; la phrase est dans le `title`", () => {
    expect(SCHIRM).toContain('data-anker="urlaub-unter-minimum"');
    expect(SCHIRM).toContain("title={unterMin.satz}");
    expect(UNTER_MINIMUM_CHIP).toBe("unter 4 Wochen");
  });
  it("la clé porte son nom, et droits : aucun", () => {
    expect(URLAUB_MINIMUM_SCHALTER).toBe("verwaltung:urlaub_unter_minimum");
    const roles = readFileSync(new URL("../../../lib/roles.js", import.meta.url), "utf8");
    expect(roles).not.toContain("urlaub_unter_minimum");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

// ============================================================
//  DELTA M5 `h72w` — les deux notes posées avant CTRL.
// ============================================================

describe("T45 · ⑩ LA DATE : le plus petit entre aujourd'hui et le 31.12 de l'année", () => {
  //  Une personne passée de 5 cases à 3 au 01.07.2026. Son compte 2025 doit
  //  être jugé avec les cases EN VIGUEUR fin 2025 — 5 — donc 20, pas 12.
  const CHANGE = {
    ...MA,
    arbeitstage: [2, 3, 4],
    arbeitstageVerlauf: [{ bis: "2026-06-30", arbeitstage: [1, 2, 3, 4, 5] }],
  };

  it("année PASSÉE : les cases de la fin de cette année-là — 5 → minimum 20", () => {
    AN(); TROIS_JOURS();
    const h = urlaubUnterMinimum(CHANGE, konto({ jahr: 2025, anspruch: 15 }), 2025);
    expect(h, "15 jours sous 20 : le Hinweis est là").not.toBeNull();
    expect(h.tageJeWoche, "les cases d'alors, pas celles d'aujourd'hui").toBe(5);
    expect(h.minimum).toBe(20);
    expect(minimumStichtag(2025, "2026-11-17")).toBe("2025-12-31");
  });

  it("année passée : 15 jours ne tombent PAS sous le minimum de 12 d'aujourd'hui", () => {
    AN(); TROIS_JOURS();
    const faux = urlaubUnterMinimum(CHANGE, konto({ jahr: 2025, anspruch: 15 }), 2025, "2026-11-17");
    expect(faux, "jugé à la date d'aujourd'hui, 15 passerait : c'est l'erreur qu'on évite").toBeNull();
  });

  it("année EN COURS : les cases d'aujourd'hui, comme l'écran — 3 → minimum 12", () => {
    AN(); TROIS_JOURS();
    const h = urlaubUnterMinimum(CHANGE, konto({ jahr: 2026, anspruch: 10 }), 2026);
    expect(h.tageJeWoche).toBe(3);
    expect(h.minimum).toBe(12);
    expect(minimumStichtag(2026, "2026-11-17"), "on ne va pas chercher le 31.12 a venir").toBe("2026-11-17");
  });

  it("sans année : aujourd'hui ; année à venir : aujourd'hui aussi", () => {
    expect(minimumStichtag(null, "2026-11-17")).toBe("2026-11-17");
    expect(minimumStichtag(2027, "2026-11-17")).toBe("2026-11-17");
  });

  it("une date passée explicitement garde la priorité : l'appelant décide", () => {
    AN(); TROIS_JOURS();
    const h = urlaubUnterMinimum(CHANGE, konto({ jahr: 2026, anspruch: 10 }), 2026, "2026-01-15");
    expect(h.tageJeWoche, "15.01.2026 : les cases d'avant le 01.07").toBe(5);
  });
});

describe("T45 · ⑪ un anspruch ILLISIBLE au compte vaut 0, comme la cellule", () => {
  it("« abc » : la cellule montre 0, le Hinweis juge 0 et parle", () => {
    AN();
    const k = konto({ anspruch: "abc" });
    expect(urlaubAnspruchAnzeige(k, 30).wert, "la cellule montre bien 0").toBe(0);
    const e = urlaubWertEffektiv({ ...MA, urlaubTage: 30 }, k);
    expect(e.wert, "le Hinweis juge le même 0").toBe(0);
    expect(e.feld, "et il envoie au COMPTE, pas aux Stammdaten").toBe(FELD_KONTO);
    const h = urlaubUnterMinimum({ ...MA, urlaubTage: 30 }, k);
    expect(h, "0 est sous 20 : la donnée ancienne illisible est signalée").not.toBeNull();
    expect(h.wert).toBe(0);
  });

  it("on ne retombe NI sur la fiche NI sur le standard quand le compte est illisible", () => {
    AN();
    const e = urlaubWertEffektiv({ ...MA, urlaubTage: 30 }, konto({ anspruch: "k. A." }));
    expect(e.wert).toBe(0);
    expect(e.feld).not.toBe(FELD_FICHE);
    expect(e.feld).not.toBe(FELD_STANDARD);
  });

  it("l'égalité avec la cellule tient sur les quatre cas, illisible compris", () => {
    AN();
    const ma = { ...MA, urlaubTage: 24 };
    for (const [roh, nom] of [[18, "nombre"], ["18", "texte chiffré"], ["abc", "illisible"], ["", "vide"]]) {
      const k = konto({ anspruch: roh });
      const cellule = urlaubAnspruchAnzeige(k, 24).wert;
      expect(urlaubWertEffektiv(ma, k).wert, `cas ${nom} : le Hinweis juge LE chiffre de l'écran`).toBe(cellule);
    }
  });

  it("un compte VIDE continue de passer la main à la fiche", () => {
    AN();
    const e = urlaubWertEffektiv({ ...MA, urlaubTage: 12 }, konto({ anspruch: "" }));
    expect(e.wert).toBe(12);
    expect(e.feld).toBe(FELD_FICHE);
  });
});
