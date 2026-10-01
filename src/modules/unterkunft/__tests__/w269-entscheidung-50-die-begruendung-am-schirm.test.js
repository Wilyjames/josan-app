// ============================================================
//  01.10.2026 — DÉCISION 50 : LA RAISON DU REPÈRE SORT DE L'INFOBULLE.
//
//  D'OÙ ELLE VIENT. Mesurée en production le 01.10 après la mise en ligne :
//  les raisons du repère ⛽ du Wochenplan vivaient UNIQUEMENT dans son
//  attribut `title`. Au bureau, la souris les montre. Sur un téléphone, un
//  `title` n'existe pas pour un doigt : le planificateur lisait
//  « Unterkunft prüfen » et jamais POURQUOI — or le pourquoi est tout l'objet
//  du repère. Remontée comme une question de conception, tranchée par
//  délégation (décisions 21 à 57, n° 50) : « Elles sortent de l'infobulle et
//  s'écrivent sous le repère, sur une ligne, au doigt comme à la souris. La
//  ligne est courte, elle nomme la raison, et le détail complet reste dans
//  l'infobulle au bureau. »
//
//  POURQUOI LA PHRASE VIT DANS LA COUCHE PURE ET NON DANS LE JSX. Une phrase
//  que l'homme lit se juge au banc comme un montant. Dans le JSX, elle ne
//  serait mesurable qu'à l'écran, donc une fois par tour de navigateur ;
//  ici, chaque cas se joue en millisecondes et un changement de mot rougit.
//
//  CE QUE LE BANC EXIGE, et c'est le cœur de la décision : la ligne porte le
//  CHIFFRE qui décide, pas le nom de la famille. « 500,00 € Tank für 5 Tage »
//  dit à celui qui planifie ce qu'il risque ; « Kosten » ne lui dit rien.
//
//  Aucune donnée personnelle.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { planSignal, tagesKosten } from "../tankgeld.js";

const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };
const BS_DORT = "Musterstadt Süd";
const lit = (baustelle) => ({ id: "u1", name: "Haus Muster", baustelle });

describe("La raison est NOMMÉE, et elle porte son chiffre", () => {
  it("coût seul : la ligne dit le montant et le nombre de jours", () => {
    // 150 € sur 2 jours atteint le seuil d'attention, pas celui du repos.
    const s = planSignal({ proTag: 90, planTage: 2, regeln: REGELN });
    expect(s.aktiv).toBe(true);
    expect(s.familien).toEqual(["kosten"]);
    expect(s.kurz).toMatch(/180,00 €/);
    expect(s.kurz).toMatch(/2 Tage/);
    // Ce que la ligne ne doit PAS être : le nom nu de la famille.
    expect(s.kurz).not.toBe("Kosten");
  });

  it("repos : la ligne dit les jours d'affilée AU VOLANT", () => {
    const s = planSignal({ proTag: 90, planTage: 5, regeln: REGELN });
    expect(s.familien).toContain("ruhe");
    expect(s.kurz).toMatch(/5 Tage in Folge am Steuer/);
  });

  it("les deux familles : la ligne porte les deux, séparées, sur UNE ligne", () => {
    const s = planSignal({ proTag: 90, planTage: 5, regeln: REGELN });
    expect(s.kurz.split(" · ").length).toBeGreaterThanOrEqual(2);
    expect(s.kurz).not.toMatch(/\n/);
  });

  it("un PASSAGER ne se voit pas prêter un volant qu'il n'a pas", () => {
    const k = tagesKosten({ kmEinfach: 250, regeln: REGELN, nurMitfahrer: true });
    // DIX jours et non cinq : la décision 47, prise le même soir, a doublé le
    // seuil du repos d'un passager. Ce cas-ci parle du MOT, pas du seuil, et
    // il le mesure donc là où la phrase existe.
    const s = planSignal({ proTag: k.proTag, planTage: 10, kostenQuelle: k.quelle, regeln: REGELN });
    expect(s.kurz).toMatch(/10 Tage in Folge unterwegs/);
    expect(s.kurz).not.toMatch(/am Steuer/);
    // Et le silence du coût se nomme aussi, puisque c'est une raison.
    expect(s.kurz).toMatch(/kein eigener Fahrtpreis/);
  });

  it("le lit d'un autre chantier se nomme sur la ligne, sans reproche", () => {
    const s = planSignal({ proTag: 90, planTage: 5, regeln: REGELN,
      unterkunftAndereBaustelle: lit(BS_DORT) });
    expect(s.kurz).toMatch(/Bett auf einer anderen Baustelle/);
    // Le mot du reproche n'entre pas dans la ligne courte.
    expect(s.kurz).not.toMatch(/trotzdem/);
  });

  it("aucun signal : aucune ligne — on n'écrit pas une raison sans raison", () => {
    const s = planSignal({ proTag: 10, planTage: 1, regeln: REGELN });
    expect(s.aktiv).toBe(false);
    expect(s.kurz).toBe("");
  });

  it("un lit ICI éteint tout, donc aucune ligne", () => {
    const s = planSignal({ proTag: 90, planTage: 5, regeln: REGELN,
      unterkunftVorhanden: lit("Musterstadt Nord") });
    expect(s.aktiv).toBe(false);
    expect(s.kurz).toBe("");
  });

  it("LE DÉTAIL COMPLET RESTE À PART : `kurz` est plus court que `gruende`", () => {
    const s = planSignal({ proTag: 90, planTage: 5, regeln: REGELN });
    const detail = s.gruende.join(" · ");
    expect(s.kurz.length).toBeLessThan(detail.length);
    // Les deux existent : la ligne pour l'écran, le détail pour l'infobulle.
    expect(s.gruende.length).toBeGreaterThan(0);
    expect(s.kurz.length).toBeGreaterThan(0);
  });
});

// ============================================================
//  L'ÉCRAN LE LIT, et la garde est la même que pour les trois corrections du
//  jour : le défaut vivait dans l'écran, pas dans le calcul.
// ============================================================
const lis = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("Le Wochenplan écrit la raison sous le repère", () => {
  const src = lis("../../../legacy/App.jsx");

  it("la raison est rendue dans son propre élément, sous le repère", () => {
    expect(src).toMatch(/data-anker="wochenplan\.unterkunft-pruefen\.grund"/);
    expect(src).toMatch(/sig\.kurz&&<span className="wp-uk-grund"/);
  });

  it("et le détail complet reste dans l'infobulle des DEUX éléments", () => {
    expect(src).toMatch(/const detail=\[tt\("Tankgeld oder Unterkunft prüfen"\),\.\.\.sig\.gruende\]/);
    // Le repère garde son title, et la ligne le porte aussi : au bureau, la
    // souris trouve le détail où qu'elle passe.
    expect(src.match(/title=\{detail\}/g) || []).toHaveLength(2);
  });

  it("la ligne a sa place en CSS, et elle se replie au lieu d'élargir la colonne", () => {
    const css = lis("../../../styles.js");
    expect(css).toMatch(/\.wp-uk-grund\{/);
    expect(css).toMatch(/\.wp-uk-sig\{[^}]*flex-direction:column/);
    expect(css).toMatch(/\.wp-uk-grund\{[^}]*overflow-wrap:break-word/);
  });
});
