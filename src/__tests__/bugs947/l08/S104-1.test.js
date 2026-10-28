// ============================================================
//  BUGS-947 · L08 · S104-1 — LE CAS DE COUVERTURE EST ECRIT UNE FOIS ET
//  N'EST JAMAIS REVU. CE QUE LE RAPPORT EN CONCLUAIT N'EST PAS
//  REPRODUCTIBLE, ET CE BANC LE PROUVE.
//
//  CONSTAT DU RAPPORT (76b259d1c, deckungLage.js l.161 et l.209) : le cas se
//  cree sur la premiere vacation decouverte, et les suivantes n'ajoutent que
//  leur ligne a `schichten` —
//
//    jeFall.get(key).schichten.push({ tag, baustelle, funktion, einsatzId, ergebnis });
//
//  donc `ergebnis`, `blockierend` et `frist` restent ceux du premier jour. Le
//  rapport en concluait qu'une vacation qui bloque PLUS TARD pour le meme
//  code « est ecartee du radar sans erreur », parce que `radarAusLage` saute
//  le cas quand `!f.blockierend`.
//
//  LA PREMISSE EST VRAIE — les trois champs ne sont jamais revus. LA
//  CONSEQUENCE NE L'EST PAS sur ce moteur, et le premier describe ci-dessous
//  la mesure sur cinq mondes : pour un (homme, code) donne, toutes les
//  vacations d'un cas s'accordent FORCEMENT. Trois raisons qui tiennent
//  ensemble :
//   ① `deckungLage` ne passe JAMAIS `bekanntAm` a `deckungAusLesung`, donc
//      `bekanntZum` rend `true` partout et l'ensemble des pieces candidates
//      ne depend pas du jour juge : « fehlt », « abgelehnt » et « konflikt »
//      sont les memes tous les jours de la fenetre ;
//   ② `anforderungenAusTypen` (deckung.js l.173) pose `blockierend: true` sur
//      CHAQUE exigence, donc le blocage d'une vacation ne depend que de son
//      resultat, jamais de son jour ;
//   ③ le seul resultat qui bouge avec le jour est « abgelaufen », et son
//      voisin « gedeckt » n'ouvre AUCUN cas (il n'est pas dans
//      OEFFNET_VOR_EINSATZ) : les jours d'un cas sont donc tous
//      « abgelaufen », avec la meme echeance.
//
//  CE QUI EST TOUT DE MEME REPARE, et pourquoi. L'invariant ci-dessus n'est
//  ecrit NULLE PART dans `deckungLage.js` : il suffirait d'un `bekanntAm`
//  passe au moteur, d'un regime par fonction ou d'une exigence non bloquante
//  pour que le cas se mette a mentir. Et `radarAusLage` posait deux mesures de
//  DEUX OBJETS DIFFERENTS — `f.blockierend` (le cas) puis une vacation au jour
//  dit (le jour) : un cas n'a pas de jour. Chaque vacation porte donc son
//  propre `blockierend`, et le radar juge LE JOUR par la vacation de ce jour.
//  Le dernier describe mesure que ce geste ne change RIEN aujourd'hui.
//
//  PORTE REELLE : `personenDeckungsLage` nourri par le vrai moteur
//  (`deckungAusLesung` via `leseDatencenter`), et `radarAusLage`, fonction
//  pure exportee, appelee sur une lage posee a la main — c'est la seule facon
//  de lui presenter la forme que le moteur ne produit pas.
//  Fixtures reprises du banc voisin `k2-die-file-liest-die-deckung`.
//  Donnees inventees : « … Muster », « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { personenDeckungsLage, radarAusLage } from "../../../modules/datencenter/deckungLage.js";
import { DECKUNG, anforderungenAusTypen } from "../../../lib/dokument/deckung.js";

const MONTAG = "2026-10-12T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = leerPers();
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}

const WEEKS = [{ tag: "12.10-18.10.26", monday: MONTAG, blocks: [
  kasten("Musterstadt", [0, 1, 2, 3, 4, 5, 6], [{ name: "H. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3, 4, 5, 6] }]),
] }];
const MITARBEITER = [{ id: "m-h", name: "H. Muster" }];
const TYPEN = [{ id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] }];
const gp = { status: "geprueft", von: "Verwaltung Muster", am: "2026-09-02" };
const abgelehnt = { status: "abgelehnt", von: "Verwaltung Muster", am: "2026-09-02", grund: "Muster-Grund" };
const JETZT = new Date("2026-10-12T08:00:00");

const lage = (maDokumente, regime = "nur_abgelaufen") => personenDeckungsLage({
  verwaltung: { dokumentTypen: TYPEN, maDokumente }, mitarbeiter: MITARBEITER, weeks: WEEKS,
  stammdaten: { mitarbeiter: MITARBEITER, dokumentRegel: regime }, jetzt: JETZT });

const dok = (id, ablaufAm, pruefung = gp) => ({ id, mitarbeiterId: "m-h", typId: "t-med",
  dateiId: "f-" + id, fname: id + ".pdf", ablaufAm, pruefung, createdAt: "2026-09-01" });

// Cinq mondes qui couvrent les quatre resultats ouvrants et les deux regimes.
const MONDES = [
  ["une piece echue avant la fenetre", [dok("d1", "2026-10-01")]],
  ["une piece qui expire DANS la fenetre", [dok("d1", "2026-10-14")]],
  ["deux pieces, deux echeances", [dok("d1", "2026-10-13"), dok("d2", "2026-10-15")]],
  ["aucune piece du tout", []],
  ["la seule piece est refusee", [dok("d1", "2027-01-01", abgelehnt)]],
];

describe("S104-1 · L'INVARIANT — les vacations d'un cas s'accordent forcement", () => {
  it("① le moteur n'est jamais interroge sur ce qui etait CONNU a telle date", () => {
    // On lit l'APPEL, pas le fichier : les commentaires de ce depot nomment
    // volontiers l'argument pour expliquer qu'il n'est pas passe.
    const src = fs.readFileSync(
      new URL("../../../modules/datencenter/deckungLage.js", import.meta.url), "utf8");
    const appel = /deckungAusLesung\(\{[\s\S]*?\}\);/.exec(src);
    expect(appel, "l'appel au moteur est bien la").toBeTruthy();
    expect(appel[0], "aucun `bekanntAm` ne part d'ici").not.toContain("bekanntAm");
    expect(appel[0], "en revanche le jour juge, oui").toContain("stichtag: e.tag");
  });

  it("② chaque exigence tiree des types de la maison est bloquante", () => {
    const aus = anforderungenAusTypen([...TYPEN, { id: "t-p", name: "Pflicht Muster", pflicht: true }]);
    expect(aus.length).toBe(2);
    expect(aus.map((a) => a.blockierend), "donc le blocage ne depend que du resultat").toEqual([true, true]);
  });

  it("③ sur cinq mondes et deux regimes, un cas ne porte JAMAIS deux resultats ni deux blocages", () => {
    for (const [nom, docs] of MONDES) {
      for (const regime of ["nur_abgelaufen", "auch_fehlend"]) {
        const f = (lage(docs, regime).faelle || []).find((x) => x.maId === "m-h");
        if (!f) continue; // ce monde n'ouvre aucun cas : rien a mesurer
        const ergebnisse = [...new Set(f.schichten.map((s) => s.ergebnis))];
        const blockaden = [...new Set(f.schichten.map((s) => s.blockierend))];
        expect(ergebnisse, `${nom} / ${regime} : un seul resultat`).toHaveLength(1);
        expect(blockaden, `${nom} / ${regime} : un seul blocage`).toHaveLength(1);
        expect(f.ergebnis, `${nom} / ${regime} : et le cas dit ce que ses jours disent`).toBe(ergebnisse[0]);
        expect(f.blockierend).toBe(blockaden[0]);
      }
    }
  });

  it("et c'est bien le RESULTAT, non le jour, qui decide du blocage", () => {
    // « fehlt » ne bloque que sous `auch_fehlend` — c'est la seule bascule.
    expect(lage([], "nur_abgelaufen").faelle[0]).toMatchObject({ ergebnis: DECKUNG.FEHLT, blockierend: false });
    expect(lage([], "auch_fehlend").faelle[0]).toMatchObject({ ergebnis: DECKUNG.FEHLT, blockierend: true });
    // « abgelaufen » bloque sous les deux.
    expect(lage([dok("d1", "2026-10-01")], "nur_abgelaufen").faelle[0].blockierend).toBe(true);
  });
});

describe("S104-1 · CE QUI EST REPARE — chaque vacation porte son propre blocage", () => {
  it("la ligne d'une vacation nomme son blocage, elle ne le fait plus dire au cas", () => {
    const f = lage([dok("d1", "2026-10-14")]).faelle[0];
    expect(f.schichten.length).toBeGreaterThan(1);
    for (const s of f.schichten) {
      expect(typeof s.blockierend, "le champ existe sur CHAQUE vacation").toBe("boolean");
      expect(s.blockierend).toBe(true);
    }
  });

  it("le radar juge LE JOUR par la vacation de ce jour — un cas n'a pas de jour", () => {
    // La forme que le moteur ne produit pas (voir l'invariant ci-dessus), posee
    // a la main : le cas ne bloque pas, mais la vacation D'AUJOURD'HUI bloque.
    const bancal = { heute: "2026-10-12", faelle: [{
      maId: "m-h", blockierend: false, ergebnis: DECKUNG.FEHLT,
      schichten: [
        { tag: "2026-10-12", blockierend: true, ergebnis: DECKUNG.ABGELAUFEN },
        { tag: "2026-10-13", blockierend: false, ergebnis: DECKUNG.FEHLT },
      ],
    }] };
    expect(radarAusLage(bancal), "une porte fermee aujourd'hui se compte").toBe(1);
  });

  it("et l'inverse : un cas qui bloque un AUTRE jour ne compte pas pour aujourd'hui", () => {
    const bancal = { heute: "2026-10-12", faelle: [{
      maId: "m-h", blockierend: true, ergebnis: DECKUNG.ABGELAUFEN,
      schichten: [
        { tag: "2026-10-12", blockierend: false, ergebnis: DECKUNG.FEHLT },
        { tag: "2026-10-16", blockierend: true, ergebnis: DECKUNG.ABGELAUFEN },
      ],
    }] };
    expect(radarAusLage(bancal), "le radar dit « aujourd'hui », pas « cette semaine »").toBe(0);
  });

  it("une lage non mesuree rend null — une source muette ne rend jamais zero", () => {
    expect(radarAusLage(null)).toBe(null);
    expect(radarAusLage({ faelle: null, heute: "2026-10-12" })).toBe(null);
    expect(radarAusLage({ faelle: [], heute: null })).toBe(null);
  });
});

describe("S104-1 · et le geste ne change RIEN sur les mondes que le moteur produit", () => {
  it("le radar rend le meme nombre qu'avant sur les cinq mondes", () => {
    // Avant : `f.blockierend` + une vacation aujourd'hui. Apres : la vacation
    // d'aujourd'hui bloque. L'invariant rend les deux lectures egales, et
    // c'est ce qu'on mesure ici plutot que de l'affirmer.
    for (const [nom, docs] of MONDES) {
      for (const regime of ["nur_abgelaufen", "auch_fehlend"]) {
        const l = lage(docs, regime);
        const alt = new Set();
        for (const f of l.faelle || []) {
          if (!f.blockierend) continue;
          if (f.schichten.some((s) => s.tag === l.heute)) alt.add(f.maId);
        }
        // 28.10.2026 · EXT-10b — LE RADAR COMPTE AUSSI LA PIÈCE EN ATTENTE DE
        // CONTRÔLE (`pruefungOffen`). Mesuré : sur « la seule piece est
        // refusee », `abgelehnt` n'est pas un statut de contrôle connu, la
        // pièce vaut donc « ungeprueft » et la porte du plan (`maPlanbar`)
        // ferme H. Muster chaque jour ; le radar disait 0. Ordre Koordinator
        // (PR #21, « ein Grund, ein Fall ») : pas de cas de plus, mais la
        // personne n'est pas einsatzbereit. L'invariant mesuré ici ne change
        // pas — le radar = les vacations d'aujourd'hui qui ferment — il porte
        // désormais les deux listes de la lage.
        for (const f of l.pruefungOffen || []) {
          if (f.schichten.some((s) => s.tag === l.heute)) alt.add(f.maId);
        }
        expect(radarAusLage(l), `${nom} / ${regime}`).toBe(alt.size);
      }
    }
  });
});
