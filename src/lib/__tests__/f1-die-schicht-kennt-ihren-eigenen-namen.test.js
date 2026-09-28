// ============================================================
//  F1 · 28.09.2026 — LA SCHICHT CONNAÎT ENFIN SON PROPRE NOM.
//
//  Ce que le concept ferme (diagnostic, phrase deux) : « L'identité d'une
//  Schicht et d'un chantier est positionnelle. La clé des LN, des photos, des
//  affectations de facture et des contrôles est `semaine|index du bloc|jour`. »
//  `docs/UPDATES-13/ECART-updates-9-13.md` le mesure : la suppression
//  réindexe, la duplication ne réindexe pas, et un bloc déplacé emmène les LN
//  de ses voisins.
//
//  DEUX ÉTAGES, comme la maison l'exige.
//    UNITÉ  — `lib/schichtId.js` : la fabrique, le pont de migration, la
//             traduction des clés dans les deux sens.
//    CHAÎNE — `packWeek` / `unpackWeek` : l'identité traverse le magasin, la
//             copie de semaine, la duplication d'un Kasten, et une semaine
//             ancienne ne perd rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  neueSid, abgeleiteteSid, istAbgeleiteteSid, sidFuer, schichtSchluessel, schluesselTeile,
  schichtVonSchluessel, schluesselVonSchicht, sidIndex, blockMitNeuenSids, wocheMitNeuenSids,
  SID_NEU_PRAEFIX, SID_ABGELEITET_PRAEFIX,
} from "../schichtId.js";
import { packWeek, unpackWeek, emptyBlock, leererTag } from "../woche.js";

const TAG = "14.09-20.09.26";
const MONTAG = new Date(2026, 8, 14).toISOString();

/** Une semaine de deux Kästen, chacun avec un jour planifié. */
function welt() {
  const b0 = emptyBlock();
  b0.titles[0] = "B01 · Köln Süd";
  b0.days[0] = { ...b0.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-4103" };
  const b1 = emptyBlock();
  b1.titles[1] = "B02 · Bonn West";
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00 - 15:00", kunde: "SPITZKE", anr: "A-4104" };
  return { tag: TAG, monday: MONTAG, blocks: [b0, b1] };
}

describe("UNITÉ · l'identifiant lui-même", () => {
  it("① un sid neuf ne dérive de rien — deux appels ne se ressemblent pas", () => {
    const a = neueSid(), b = neueSid();
    expect(a).not.toBe(b);
    expect(a.startsWith(SID_NEU_PRAEFIX)).toBe(true);
    expect(istAbgeleiteteSid(a)).toBe(false);
  });

  it("② le pont de migration est déterministe, et se dit comme tel", () => {
    const x = abgeleiteteSid(TAG, 1, 3);
    expect(abgeleiteteSid(TAG, 1, 3)).toBe(x);
    expect(x.startsWith(SID_ABGELEITET_PRAEFIX)).toBe(true);
    expect(istAbgeleiteteSid(x)).toBe(true);
    // Deux positions différentes ne partagent pas un identifiant : sinon deux
    // Schichten seraient la même pendant toute la bascule.
    expect(abgeleiteteSid(TAG, 1, 4)).not.toBe(x);
    expect(abgeleiteteSid(TAG, 2, 3)).not.toBe(x);
    expect(abgeleiteteSid("21.09-27.09.26", 1, 3)).not.toBe(x);
  });

  it("③ le sid du magasin gagne toujours sur le pont", () => {
    expect(sidFuer("s1-abc", TAG, 0, 0)).toBe("s1-abc");
    expect(sidFuer("", TAG, 0, 0)).toBe(abgeleiteteSid(TAG, 0, 0));
    expect(sidFuer(null, TAG, 0, 0)).toBe(abgeleiteteSid(TAG, 0, 0));
  });

  it("④ une clé de semaine porte des points et des tirets : on découpe par la droite", () => {
    expect(schichtSchluessel(TAG, 2, 5)).toBe("14.09-20.09.26|2|5");
    expect(schluesselTeile("14.09-20.09.26|2|5")).toEqual({ weekTag: TAG, bi: 2, d: 5 });
    expect(schluesselTeile("14.09-20.09.26|2")).toBeNull();
    expect(schluesselTeile("")).toBeNull();
  });
});

describe("UNITÉ · la traduction des anciennes clés, dans les deux sens", () => {
  it("⑤ une clé `tag|bi|d` rend le sid, et le sid rend la clé", () => {
    const w = unpackWeek(packWeek(welt()));
    const sid = schichtVonSchluessel([w], schichtSchluessel(TAG, 1, 1));
    expect(sid).toBe(w.blocks[1].days[1].sid);
    expect(schluesselVonSchicht([w], sid)).toBe(schichtSchluessel(TAG, 1, 1));
  });

  it("⑥ un sid inconnu ne rend AUCUNE position — on ne devine pas", () => {
    const w = unpackWeek(packWeek(welt()));
    expect(schluesselVonSchicht([w], "s1-jamais-vu")).toBe("");
    expect(schluesselVonSchicht([w], "")).toBe("");
    expect(schichtVonSchluessel([w], schichtSchluessel(TAG, 9, 0))).toBe("");
    expect(schichtVonSchluessel([w], "pas une clé")).toBe("");
  });

  it("⑦ l'index rend la position de chaque cellule en une traversée", () => {
    const w = unpackWeek(packWeek(welt()));
    const idx = sidIndex([w]);
    expect(idx.size).toBe(14); // deux Kästen × sept jours
    expect(idx.get(w.blocks[0].days[0].sid)).toEqual({ weekTag: TAG, bi: 0, d: 0 });
    expect(idx.get(w.blocks[1].days[1].sid)).toEqual({ weekTag: TAG, bi: 1, d: 1 });
  });
});

describe("CHAÎNE · l'identité traverse le magasin", () => {
  it("⑧ aller-retour sans perte : le sid posé est le sid relu", () => {
    const w = welt();
    const sid = w.blocks[0].days[0].sid;
    expect(unpackWeek(packWeek(w))).toEqual(w);
    expect(unpackWeek(packWeek(w)).blocks[0].days[0].sid).toBe(sid);
  });

  it("⑨ LE GESTE : le Kasten B01 est DÉPLACÉ, le sid de B02 ne bouge pas", () => {
    const w = unpackWeek(packWeek(welt()));
    const sidB02 = w.blocks[1].days[1].sid;
    // Le déplacement tel que l'écran le fait : on réordonne `blocks`.
    const bewegt = { ...w, blocks: [w.blocks[1], w.blocks[0]] };
    const relu = unpackWeek(packWeek(bewegt));
    expect(relu.blocks[0].days[1].sid, "B02 est passé en tête et se reconnaît").toBe(sidB02);
    // …et la clé POSITIONNELLE, elle, désigne maintenant autre chose — c'est
    // exactement le défaut que le sid rend visible au lieu de le subir.
    expect(schluesselVonSchicht([relu], sidB02)).toBe(schichtSchluessel(TAG, 0, 1));
  });

  it("⑩ une semaine ancienne SANS sid se relit, et son pont est stable", () => {
    const alt = { tag: TAG, monday: MONTAG, blocks: [{ a: "", rn: "", t: ["Alt"],
      d: [["06:00 - 14:30", "DB", "A-1", "", "", "", "", "", "", "", "", "", ""]], p: [], m: [] }] };
    const a = unpackWeek(alt), b = unpackWeek(alt);
    expect(a.blocks[0].days[0].sid).toBe(b.blocks[0].days[0].sid);
    expect(istAbgeleiteteSid(a.blocks[0].days[0].sid)).toBe(true);
    // …et la première écriture le FIGE : l'identité cesse d'être la position.
    const gefroren = packWeek(a);
    expect(gefroren.blocks[0].d[0][13]).toBe(a.blocks[0].days[0].sid);
    expect(unpackWeek(gefroren).blocks[0].days[0].sid).toBe(a.blocks[0].days[0].sid);
  });

  it("⑪ une copie de semaine crée de NOUVELLES Schichten", () => {
    const w = unpackWeek(packWeek(welt()));
    const kopie = wocheMitNeuenSids({ ...w, tag: "21.09-27.09.26" });
    for (let bi = 0; bi < 2; bi++) for (let d = 0; d < 7; d++) {
      expect(kopie.blocks[bi].days[d].sid).not.toBe(w.blocks[bi].days[d].sid);
      expect(istAbgeleiteteSid(kopie.blocks[bi].days[d].sid)).toBe(false);
    }
    // Le contenu, lui, est bien le même : on copie le travail, pas l'identité.
    expect(kopie.blocks[0].days[0].uhrzeit).toBe("06:00 - 14:30");
  });

  it("⑫ la duplication d'un Kasten donne à la copie de NOUVEAUX sid", () => {
    const w = unpackWeek(packWeek(welt()));
    const kopie = blockMitNeuenSids(w.blocks[0]);
    expect(kopie.days[0].sid).not.toBe(w.blocks[0].days[0].sid);
    expect(kopie.days[0].uhrzeit).toBe("06:00 - 14:30");
    // L'original n'est pas touché : la fonction est pure.
    expect(w.blocks[0].days[0].sid).toBe(unpackWeek(packWeek(w)).blocks[0].days[0].sid);
    // Insérée en bi+1, la copie ne prend l'identité de personne.
    const dupliziert = { ...w, blocks: [w.blocks[0], kopie, w.blocks[1]] };
    const alle = [...sidIndex([dupliziert]).keys()];
    expect(new Set(alle).size, "aucun identifiant en double").toBe(alle.length);
  });

  it("⑬ une cellule qui NAÎT porte un identifiant neuf, jamais un pont", () => {
    expect(istAbgeleiteteSid(leererTag().sid)).toBe(false);
    const b = emptyBlock();
    const sids = b.days.map((D) => D.sid);
    expect(new Set(sids).size, "sept cellules, sept identités").toBe(7);
    expect(sids.every((s) => !istAbgeleiteteSid(s))).toBe(true);
  });
});
