// ============================================================
//  DÉCISION n°7 DE LE PROPRIÉTAIRE — 05.09.2026, ENTSCHEIDUNGEN-26 (§A, ligne 7) :
//
//    « Écart de 12,57 € sur un Beleg (S51) → GARDER LE KRAFTSTOFF-KONTO,
//      L'AFFICHER AUSSI DANS RÜCKZAHLUNGEN. »
//
//  LE TERRAIN (S51, « Ein Beleg, zweimal eingereicht ») : 100,00 € versés à
//  Kowalski, 87,43 € justifiés au ticket, 12,57 € d'écart. Le cahier veut lire
//  cet écart dans l'écran Rückzahlungen, au statut `offen`.
//
//  CE QUI ÉTAIT MESURÉ (51.fix.json, `offen` ①, question remontée à le propriétaire) :
//  l'app portait l'écart sur l'AUTRE canal — une `bewegung` « korrektur » au
//  Kraftstoff-Konto, datée, visible chez l'homme et chez le gestionnaire.
//  L'argent n'était donc pas encaissé en silence ; il n'apparaissait pas là où
//  le scénario le cherche. Le rendu nommait le DANGER de la voie facile :
//  câbler `belegPruefen → rueckzahlungAnfordern` ferait exister la même dette
//  DEUX fois (le Lohnabzug lit déjà `schuldVon(bewegungen)`, et
//  `rueckzahlungErledigen({art:"mit Lohn aufgerechnet"})` est un second chemin
//  vers la paie) — l'homme serait retenu deux fois pour un seul écart.
//
//  CE BANC MESURE DONC LES DEUX MOITIÉS DE LA DÉCISION :
//   · « GARDER LE KONTO »   → l'invariant : rien n'est écrit, le canal de
//     l'argent ne bouge pas d'un centime, aucune Rückzahlung ne naît.
//   · « L'AFFICHER AUSSI »  → l'écart se LIT, avec son montant, son mot
//     (« Belegdifferenz ») et son statut `offen`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import {
  belegdifferenzFaelle, kontoSchuld, BELEGDIFFERENZ_GRUND, saldoAus,
} from "../logic.js";

const MA = { id: "P-MA-KOWALSKI", name: "P-Piotr Kowalski" };

/** Le geste complet de S51, joué sur le VRAI dépôt : la demande, la décision
 *  du gestionnaire (100,00 €), puis le Tankbeleg à 87,43 €. */
async function belegVon(betragFreigegeben, belegBetrag) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, name: MA.name, besonderheit: true, besonderheitGrund: "P-Sonderfahrt",
    schichtId: null, fahrzeugTyp: "auto", fahrzeugId: null,
    startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Lindenweg 7, 30159 Hannover",
    betragVorschlag: 120,
  });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben,
    notiz: "P-Streckenlänge KW37", bearbeiter: "P-Sabine Krug" });
  const lt = await kraftstoffRepository.leitstand();
  const tx = lt.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id,
    dateiId: "p-datei-1", belegBetrag, tankstelle: "P-Aral Hildesheim" });
  return a;
}

const faelleJetzt = async () => {
  const lt = await kraftstoffRepository.leitstand();
  return { lt, faelle: belegdifferenzFaelle({ anfragen: lt.anfragen,
    bewegungen: lt.bewegungen, lohnabzuege: lt.lohnabzuege }) };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°7 · UNIT — l'écart se calcule, il ne s'invente pas", () => {
  it("① les CHIFFRES DU SCÉNARIO : 100,00 € versés, 87,43 € au ticket, 12,57 € d'écart", () => {
    const [f] = belegdifferenzFaelle({
      anfragen: [{ id: "A1", maId: MA.id, name: MA.name,
        beleg: { id: "B1", betragGesendet: 100, belegBetrag: 87.43, status: "eingereicht" } }],
      bewegungen: [{ maId: MA.id, betrag: -12.57, grund: "beleg" }],
    });
    expect(f.betrag, "l'écart, au centime").toBe(12.57);
    expect(f.gesendet).toBe(100);
    expect(f.belegBetrag).toBe(87.43);
    expect(f.grund, "et il porte le mot du scénario").toBe("Belegdifferenz");
    expect(BELEGDIFFERENZ_GRUND).toBe("Belegdifferenz");
    expect(f.status, "statut attendu par S51").toBe("offen");
  });

  it("② un Beleg PLUS ÉLEVÉ que l'avance n'est pas une dette de l'homme", () => {
    expect(belegdifferenzFaelle({
      anfragen: [{ id: "A1", maId: MA.id, beleg: { id: "B", betragGesendet: 100, belegBetrag: 111 } }],
      bewegungen: [],
    }), "il a payé de sa poche : ce n'est pas un remboursement à réclamer").toHaveLength(0);
  });

  it("③ après contrôle, c'est le montant VÉRIFIÉ qui compte (`verbuchtDifferenz`)", () => {
    const [f] = belegdifferenzFaelle({
      anfragen: [{ id: "A1", maId: MA.id,
        beleg: { id: "B", betragGesendet: 100, belegBetrag: 90, verbuchtDifferenz: -4,
          status: "geprueft" } }],
      bewegungen: [{ maId: MA.id, betrag: -4 }],
    });
    expect(f.betrag, "le contrôle a tranché à 96,00 € : l'écart est 4,00 €, pas 10,00 €").toBe(4);
    expect(f.geprueft).toBe(true);
  });

  it("④ LE STATUT SE LIT SUR LE COMPTE — remis à zéro, l'écart n'est plus offen", () => {
    const anfragen = [{ id: "A1", maId: MA.id, name: MA.name,
      beleg: { id: "B", betragGesendet: 100, belegBetrag: 87.43 } }];
    expect(belegdifferenzFaelle({ anfragen,
      bewegungen: [{ maId: MA.id, betrag: -12.57 }, { maId: MA.id, betrag: 12.57, grund: "ausgleich" }],
    })[0].status, "la retenue confirmée a soldé le compte").toBe("ausgeglichen");
    // Et la dette d'un AUTRE homme ne rend pas celle-ci offen.
    expect(belegdifferenzFaelle({ anfragen,
      bewegungen: [{ maId: "p-ma-autre", betrag: -50 }] })[0].status).toBe("ausgeglichen");
  });

  it("⑤ un Beleg retiré à la corbeille ne réclame plus rien", () => {
    expect(belegdifferenzFaelle({
      anfragen: [{ id: "A1", maId: MA.id,
        beleg: { id: "B", betragGesendet: 100, belegBetrag: 87.43, geloescht: true } }],
      bewegungen: [{ maId: MA.id, betrag: -12.57 }],
    })).toHaveLength(0);
  });

  it("⑥ `kontoSchuld` lit le compte comme le dépôt (§2.3, dérivé des bewegungen)", () => {
    const b = [{ maId: MA.id, betrag: -12.57 }, { maId: MA.id, betrag: -0.43 },
      { maId: "autre", betrag: -99 }];
    expect(kontoSchuld(b, MA.id)).toBe(13);
    expect(saldoAus(b.filter((x) => x.maId === MA.id)), "un solde négatif, une dette positive").toBe(-13);
    expect(kontoSchuld(b, "p-ma-sans-dette")).toBe(0);
    expect(kontoSchuld(null, MA.id)).toBe(0);
  });
});

describe("n°7 · KETTE — le vrai dépôt, de la demande au Leitstand", () => {
  it("⑦ LE CŒUR : l'écart de S51 apparaît dans les cas de Rückzahlung, au statut offen", async () => {
    await belegVon(100, 87.43);
    const { faelle } = await faelleJetzt();
    expect(faelle, "il paraît — c'est la moitié « afficher aussi » de la décision").toHaveLength(1);
    expect(faelle[0].betrag).toBe(12.57);
    expect(faelle[0].maName).toBe(MA.name);
    expect(faelle[0].status).toBe("offen");
    expect(faelle[0].grund).toBe(BELEGDIFFERENZ_GRUND);
  });

  it("⑧ « GARDER LE KONTO » : l'argent reste sur le compte, et RIEN n'est écrit à côté", async () => {
    await belegVon(100, 87.43);
    const { lt } = await faelleJetzt();
    // Le canal de l'argent, inchangé : la dette est UNE fois au compte.
    expect(kontoSchuld(lt.bewegungen, MA.id), "12,57 € au Kraftstoff-Konto, comme avant").toBe(12.57);
    // Et la moitié « afficher » n'a rien fabriqué : ni Rückzahlung, ni retenue.
    expect(lt.rueckzahlungen, "aucune créance neuve — sinon l'homme serait retenu deux fois")
      .toHaveLength(0);
    expect(lt.lohnabzuege).toHaveLength(0);
  });

  it("⑨ LA PREUVE DE LA NON-RÉGRESSION : afficher deux fois ne compte pas deux fois", async () => {
    await belegVon(100, 87.43);
    const a = await faelleJetzt();
    const b = await faelleJetzt();
    expect(b.faelle).toHaveLength(1);
    expect(kontoSchuld(b.lt.bewegungen, MA.id), "relire n'écrit rien").toBe(12.57);
    expect(a.faelle[0].betrag).toBe(b.faelle[0].betrag);
  });

  it("⑩ après le contrôle du gestionnaire, l'écran suit le montant retenu", async () => {
    await belegVon(100, 87.43);
    const lt0 = await kraftstoffRepository.leitstand();
    const beleg = lt0.anfragen.find((x) => x.beleg).beleg;
    // Le gestionnaire corrige à 92,00 € : l'écart tombe à 8,00 €.
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 92,
      bearbeiter: "P-Sabine Krug" });
    const { faelle, lt } = await faelleJetzt();
    expect(faelle[0].betrag, "l'écran dit ce que le contrôle a tranché").toBe(8);
    expect(faelle[0].geprueft).toBe(true);
    expect(kontoSchuld(lt.bewegungen, MA.id), "et le compte dit la même chose").toBe(8);
    expect(lt.rueckzahlungen, "toujours aucune créance parallèle").toHaveLength(0);
  });

  it("⑪ un Beleg qui couvre l'avance n'apparaît nulle part", async () => {
    await belegVon(100, 100);
    const { faelle, lt } = await faelleJetzt();
    expect(faelle).toHaveLength(0);
    expect(kontoSchuld(lt.bewegungen, MA.id)).toBe(0);
  });
});

describe("n°7 · L'ÉCRAN — la section montre, elle ne réclame pas", () => {
  const JSX = new URL("../components/LeitstandRueckzahlungen.jsx", import.meta.url);

  it("⑫ la section lit la fonction DÉRIVÉE, et n'ouvre aucune porte vers la paie", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(JSX, "utf8");
    expect(src, "l'écart se lit ici").toContain("belegdifferenzFaelle");
    expect(src).toContain("BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO");
    // La clause qui compte : aucun bouton de cette section n'appelle une
    // porte d'écriture. On mesure le BLOC de la section, pas le fichier.
    //
    // 06.09.2026 (K032) — L'ANCRE ÉTAIT DE LA PROSE, ET LA PROSE A MENTI.
    // `von`/`bis` cherchaient les deux TITRES en toutes lettres : un simple
    // commentaire nommant la section voisine renversait l'ordre et faisait
    // tomber le banc sur un fichier pourtant sain. On vise désormais
    // l'ÉLÉMENT — l'ancre `data-testid` de la section, puis la balise
    // `<section` suivante — que nulle phrase ne peut déplacer.
    const von = src.indexOf('data-testid="kf-belegdifferenzen"');
    expect(von, "la section existe, et porte son ancre").toBeGreaterThan(0);
    const bis = src.indexOf("<section", von);
    const block = src.slice(von, bis);
    expect(bis, "et elle se referme avant la section suivante").toBeGreaterThan(von);
    expect(block, "aucun bouton : rien à réclamer une seconde fois").not.toContain("<button");
    expect(block).not.toContain("rueckzahlungAnfordern");
    expect(block).not.toContain("lohnabzugVorschlagen");
  });
});
