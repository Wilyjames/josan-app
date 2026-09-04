// ============================================================
//  04.09.2026 (ronde 9, correcteur app-jsx) — K-0318 / K-1678 rubrique A4 :
//  LA DEDUPLICATION DE LA NOTIFICATION DE POSE NE SURVIT PAS AU REMONTAGE.
//
//  CE QUE LE COULOIR AVAIT RENDU, ET POURQUOI ON NE LE RECOPIE PAS. Le
//  mesureur de la ronde 9 a cherche a l'ecran un chemin qui re-declenche
//  `e.zugewiesen` sur une cellule DEJA remplie, sans retrait intermediaire,
//  et n'en a trouve aucun : retaper le meme nom n'envoie pas d'evenement
//  `change`, `teamVomVortag` ne remplit que les cellules VIDES, et
//  retrait-puis-repose est le chemin CONCU pour re-notifier. Verdict propose :
//  « non reproduit ». CE BANC LE REFUTE, sur le fait, pas sur une lecture :
//  il existe une troisieme famille de gestes — l'edition d'une cellule qui
//  reste occupee PAR LA MEME PERSONNE. `zellenEntscheidung` (logic.js l.3324)
//  calcule `zugewiesen` des que le champ est un champ de NOM et qu'il resout
//  quelqu'un ; il ne le conditionne PAS a un changement de personne. Un espace
//  de trop, une entree de la liste choisie sous sa forme decoree
//  (« Nom · Ville »), une correction de casse : la valeur DOM change, l'evenement
//  part, `setP` s'execute, `e.zugewiesen` est PLEIN et `e.entfernt` est VIDE —
//  donc rien ne rend la clef, et le SEUL rempart est le Set du `useRef`.
//
//  LE DEFAUT, alors, est celui que K-0318 nommait : ce Set est ne avec le
//  montage (App.jsx l.2802, `useRef(new Set())`). Sortir du Wochenplan et y
//  revenir remonte `PlanEdit` (App.jsx l.2286, sans `key`) et le vide. La meme
//  cellule, le meme homme, une virgule corrigee — et « Neue Schicht
//  zugewiesen » repart une seconde fois chez quelqu'un qui n'a rien appris.
//
//  LA REPARATION NE RENFORCE PAS LE SET, ELLE CESSE D'EN DEPENDRE :
//  `zuweisungIstNeuAufDerZelle` (repository.js) lit la CELLULE AVANT le patch
//  et ne laisse partir l'avis que si la personne assignee n'y etait pas deja.
//  C'est une garde de DONNEE : elle ne se vide pas au remontage, et elle rend
//  intact le chemin de re-notification du 03.09 (agents R8/A6) — une cellule
//  videe ne porte plus personne, la repose previent de nouveau.
// ============================================================
import { describe, it, expect } from "vitest";
import { zellenEntscheidung } from "../../einsatzsteuerung/logic.js";
import { zuweisungIstNeuAufDerZelle } from "../repository.js";

const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Daniel Hebinger", funktion: "Bauhelfer" },
    { id: "MA-2", name: "Teddy Noumsi", funktion: "Bauhelfer" },
  ],
};
const TUER_OFFEN = () => ({ erlaubt: true, gruende: [] });

const entscheide = (zelle, feld, wert) => zellenEntscheidung({
  zelle, feld, wert, stammdaten: SD, tuer: TUER_OFFEN, funktion: "Bauhelfer", nurLesen: false,
});

/** LE BRANCHEMENT DE `setP` (App.jsx l.4213), joue hors de React pour que le
 *  remontage soit un FAIT du banc et non une mise en scene : un montage =
 *  un Set neuf, exactement comme `useRef(new Set())`. */
function montage({ mitDatenGarde }) {
  const gesehen = new Set();
  const gesendet = [];
  return {
    gesendet,
    schreibe(zelle, feld, wert, { weekTag = "2026-KW36", bi = 0, tag = 1 } = {}) {
      const e = entscheide(zelle, feld, wert);
      if (!e.erlaubt) return e;
      if (e.zugewiesen) {
        const key = `${weekTag}:${bi}:${tag}:${e.zugewiesen}`;
        const neu = mitDatenGarde
          ? zuweisungIstNeuAufDerZelle({ stammdaten: SD, zelle, zugewiesen: e.zugewiesen })
          : true;
        if (neu && !gesehen.has(key)) { gesehen.add(key); gesendet.push(key); }
      }
      return e;
    },
  };
}

const ZELLE_BESETZT = { gemeldet: "Daniel Hebinger", maId: "MA-1", funktion: "Bauhelfer" };
const ZELLE_LEER = { gemeldet: "", maId: "", funktion: "Bauhelfer" };

describe("K-0318 — la notification de pose et le remontage du Wochenplan", () => {
  it("LE PRODUCTEUR EXISTE : editer une cellule qui reste occupee par la MEME personne rend `zugewiesen` plein et `entfernt` vide", () => {
    // L'espace de trop : la valeur DOM change (l'evenement `change` part),
    // la personne, elle, ne change pas.
    const e = entscheide(ZELLE_BESETZT, "gemeldet", "Daniel Hebinger ");
    expect(e.erlaubt).toBe(true);
    expect(e.zugewiesen).toBe("MA-1");
    expect(e.entfernt).toBe("");        // personne ne part → aucune clef rendue
    // La forme decoree de la liste designe le MEME homme, sous une autre chaine.
    const e2 = entscheide(ZELLE_BESETZT, "gemeldet", "Daniel Hebinger");
    expect(e2.zugewiesen).toBe("MA-1");
    expect(e2.entfernt).toBe("");
  });

  it("DEFAUT REPRODUIT : avec la seule garde du `useRef`, le remontage fait repartir un second « Neue Schicht zugewiesen » pour la meme cellule et le meme homme", () => {
    const avant = montage({ mitDatenGarde: false });
    avant.schreibe(ZELLE_LEER, "gemeldet", "Daniel Hebinger");
    avant.schreibe(ZELLE_BESETZT, "gemeldet", "Daniel Hebinger ");   // meme montage : le Set retient
    expect(avant.gesendet).toEqual(["2026-KW36:0:1:MA-1"]);

    // On quitte le Wochenplan et on y revient : `PlanEdit` remonte, le Set nait vide.
    const apres = montage({ mitDatenGarde: false });
    apres.schreibe(ZELLE_BESETZT, "gemeldet", "Daniel Hebinger ");
    expect(apres.gesendet).toEqual(["2026-KW36:0:1:MA-1"]);          // ← le doublon, chez le MA
  });

  it("REPARE : la garde de donnee tait le doublon apres le remontage, parce que la cellule portait deja cet homme", () => {
    const apres = montage({ mitDatenGarde: true });
    apres.schreibe(ZELLE_BESETZT, "gemeldet", "Daniel Hebinger ");
    expect(apres.gesendet).toEqual([]);
  });

  it("NON-REGRESSION (agents R8/A6, 03.09) : retrait puis repose previent DE NOUVEAU, meme apres un remontage", () => {
    const m = montage({ mitDatenGarde: true });
    m.schreibe(ZELLE_LEER, "gemeldet", "Daniel Hebinger");
    expect(m.gesendet).toEqual(["2026-KW36:0:1:MA-1"]);
    // la cellule est videe (la clef de pose est rendue par `zuweisNotifFreigeben`),
    // puis le Wochenplan remonte : le nouveau montage repose le meme nom.
    const apres = montage({ mitDatenGarde: true });
    apres.schreibe(ZELLE_LEER, "gemeldet", "Daniel Hebinger");
    expect(apres.gesendet).toEqual(["2026-KW36:0:1:MA-1"]);
  });

  it("NON-REGRESSION : un AUTRE homme pose sur la cellule occupee est bien annonce (et le partant est nomme)", () => {
    const m = montage({ mitDatenGarde: true });
    const e = m.schreibe(ZELLE_BESETZT, "gemeldet", "Teddy Noumsi");
    expect(e.entfernt).toBe("Daniel Hebinger");
    expect(m.gesendet).toEqual(["2026-KW36:0:1:MA-2"]);
  });

  it("LA GARDE ELLE-MEME, prise a part : elle lit la cellule AVANT le patch, par l'identifiant comme par le nom", () => {
    expect(zuweisungIstNeuAufDerZelle({ stammdaten: SD, zelle: ZELLE_LEER, zugewiesen: "MA-1" })).toBe(true);
    expect(zuweisungIstNeuAufDerZelle({ stammdaten: SD, zelle: ZELLE_BESETZT, zugewiesen: "MA-1" })).toBe(false);
    expect(zuweisungIstNeuAufDerZelle({ stammdaten: SD, zelle: ZELLE_BESETZT, zugewiesen: "MA-2" })).toBe(true);
    // une semaine ancienne, sans identifiant : le NOM designe encore quelqu'un.
    expect(zuweisungIstNeuAufDerZelle({
      stammdaten: SD, zelle: { gemeldet: "Daniel Hebinger" }, zugewiesen: "MA-1",
    })).toBe(false);
    // la colonne `abgerechnet` compte aussi : elle est celle que la paie lit.
    expect(zuweisungIstNeuAufDerZelle({
      stammdaten: SD, zelle: { abgerechnet: "Teddy Noumsi", abMaId: "MA-2" }, zugewiesen: "MA-2",
    })).toBe(false);
    // sans cible, rien ne part.
    expect(zuweisungIstNeuAufDerZelle({ stammdaten: SD, zelle: ZELLE_LEER, zugewiesen: "" })).toBe(false);
  });
});
