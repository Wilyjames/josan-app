// ============================================================
//  05.09.2026 · CONFIRMATION KONF2 — SCÉNARIO S33, « DER AUSTRITT ».
//
//  LE ROUGE QU'ON RÉPARE ICI. Le mesureur de la voie 1 a confirmé six des
//  sept lignes de `33.fix.json` À L'ÉCRAN, au geste, sur un témoin construit
//  pour ce lot. La septième — `repariert[2]`, la branche Material : « les
//  Ausgaben encore sorties sont marquées austrittOffen, rien ne se rend tout
//  seul » — est restée ROUGE, non pas parce qu'elle est fausse, mais parce
//  que la PRÉCONDITION n'a JAMAIS pu être posée : trois constructions
//  indépendantes, trois blocages, aucune Ausgabe jamais créée. Sa troisième
//  tentative nomme le blocage au mot près :
//
//     « la Baustelle du Kasten choisie explicitement, mais l'Empfänger
//       retombe encore dans le groupe "Andere" ».
//
//  EN LISANT LE CHEMIN QUE CE GESTE EMPRUNTE, deux défauts se tiennent l'un
//  derrière l'autre — et le second est celui qui casse la ligne réparée :
//
//   ① `geplanteAuf` (MaterialVerfolgung, bloc 20) ne lisait QUE le texte de
//      la cellule du plan (`abgerechnet` || `gemeldet`). La cellule porte
//      aussi l'IDENTIFIANT (`maId` / `abMaId`) — c'est lui qui fait foi
//      partout ailleurs (`personDerZelle`). Un homme réellement planifié
//      dont la cellule ne s'orthographie pas comme sa fiche tombait donc
//      dans « Andere (Grund Pflicht) ». C'est le blocage LU à l'écran.
//
//   ② et la conséquence lourde, qui atteint le fix lui-même : l'`<option>`
//      porte alors l'orthographe DU PLAN. `MaterialAktionSheet` cherche ce
//      nom dans les Stammdaten pour en tirer `empfaengerId` — ne le trouve
//      pas — et écrit l'Ausgabe avec `empfaengerId: null`. Or la porte du
//      S33 ne reconnaissait QUE `empfaengerId`. Une sortie faite AU NOM du
//      partant restait dehors sans marque, sans cloche, invisible sur
//      l'écran même qui devait la traiter. Le tableau d'impact du scénario
//      dit « AU NOM du partant » : la porte lisait un identifiant.
//
//  Le même trou vaut pour toute Ausgabe saisie par le champ libre
//  (`<input list="mat-empfaenger">`, l'écran qui ne connaît pas les
//  planifiés) : le nom est juste, l'identifiant est vide.
//
//  CE QUE CE BANC MESURE, et qu'aucun banc du 04.09 ne mesurait : la porte
//  au NOM, la garde de l'homonyme (un nom ne prend jamais le pas sur un
//  identifiant qui désigne quelqu'un d'autre), la cascade complète depuis la
//  porte que l'écran des Stammdaten appelle, la signature d'échec du
//  scénario (« le matériel qui rentre tout seul ») toujours tenue en
//  négatif, et la ligne du plan lue par son identifiant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { geplanteNamenAuf, offeneRueckgaben, empfaengerEntferntAuf } from "../logic.js";

const WEG = "p-konf2-s33-weg";       // celui qui part
const BLEIBT = "p-konf2-s33-bleibt"; // son homonyme : rien de ce qui est à lui ne bouge
const NAME = "P-KETTE-KONF2 Marek Wójcik";

/** Le décor, à la forme du magasin de production. Trois sorties, un seul
 *  partant — et les trois façons dont une Ausgabe peut porter un nom. */
async function sol() {
  await sSet(MATERIAL_KEY, {
    inventar: [
      { id: "MAT-K2-1", name: "Handlampe", einheit: "Stück", bestand: 6, draussen: 4 },
      { id: "MAT-K2-2", name: "Absperrgitter", einheit: "Stück", bestand: 10, draussen: 2 },
    ],
    bewegungen: [
      // (a) la sortie NORMALE : l'écran a retrouvé l'homme, l'identifiant est là.
      { id: "m-k2-id", artikelId: "MAT-K2-1", typ: "ausgabe", menge: 2, baustelle: "P-KETTE-K2-BAU",
        empfaengerId: WEG, empfaenger: NAME, wer: "Lager", ts: "2026-09-01T07:00:00.000Z" },
      // (b) LA LIGNE DU ROUGE : même homme, saisi au nom libre — pas d'identifiant.
      { id: "m-k2-name", artikelId: "MAT-K2-2", typ: "ausgabe", menge: 2, baustelle: "P-KETTE-K2-BAU",
        empfaengerId: null, empfaenger: "  p-kette-konf2   marek wójcik ", wer: "Lager",
        ts: "2026-09-02T07:00:00.000Z" },
      // (c) L'HOMONYME : le MÊME nom, mais l'identifiant désigne quelqu'un d'autre.
      //     Le nom ne doit JAMAIS emporter le matériel du voisin.
      { id: "m-k2-homonym", artikelId: "MAT-K2-1", typ: "ausgabe", menge: 2, baustelle: "P-KETTE-K2-BAU2",
        empfaengerId: BLEIBT, empfaenger: NAME, wer: "Lager", ts: "2026-09-03T07:00:00.000Z" },
    ],
    rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sol();
});

const lies = async () => (await sGet(MATERIAL_KEY, null)).bewegungen;
const zeile = (bs, id) => bs.find((b) => b.id === id);

describe("S33 · KONF2 — la marque suit le NOM du partant, pas seulement son identifiant", () => {
  it("① la sortie faite AU NOM du partant, sans identifiant, est enfin marquée", async () => {
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    expect(r.positionen, "deux positions : celle de l'identifiant ET celle du nom").toBe(2);
    expect(r.artikel).toBe(2);
    const bs = await lies();
    expect(zeile(bs, "m-k2-id").austrittOffen).toBe(true);
    // LA mesure du rouge : avant, cette ligne restait dehors sans marque.
    const n = zeile(bs, "m-k2-name");
    expect(n.austrittOffen, "sortie au nom du partant — elle porte la marque").toBe(true);
    expect(n.austrittGrund).toBe("Mitarbeiter entfernt — Material noch nicht zurück");
    expect(n.austrittMitarbeiterId).toBe(WEG);
    expect(n.austrittAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② l'HOMONYME est protégé : un nom ne prend jamais le pas sur un identifiant", async () => {
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const h = zeile(await lies(), "m-k2-homonym");
    expect(h.austrittOffen, "le matériel du voisin ne part pas avec le nom").toBeUndefined();
    expect(h.empfaengerId).toBe(BLEIBT);
  });

  it("③ sans nom transmis, la porte se comporte EXACTEMENT comme avant", async () => {
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", null, "Banc: Austritt");
    expect(r.positionen, "seule la ligne à l'identifiant").toBe(1);
    const bs = await lies();
    expect(zeile(bs, "m-k2-id").austrittOffen).toBe(true);
    expect(zeile(bs, "m-k2-name").austrittOffen).toBeUndefined();
  });

  it("④ la signature d'échec du scénario tient : RIEN ne rentre tout seul", async () => {
    const vorher = await lies();
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen, "aucun mouvement de retour ne s'invente").toHaveLength(vorher.length);
    expect(S.bewegungen.some((b) => b.typ === "rueckgabe")).toBe(false);
    expect(S.inventar[0].bestand, "le stock est un fait physique").toBe(6);
    expect(S.inventar[1].bestand).toBe(10);
    expect(zeile(S.bewegungen, "m-k2-name").menge, "les 2 Absperrgitter sont toujours dehors").toBe(2);
    expect(zeile(S.bewegungen, "m-k2-name").fehlgeschlagen,
      "un départ n'est pas un Fehlschlag décidé").toBeUndefined();
  });

  it("⑤ la position marquée est bien celle que l'écran affiche — le chip a une ligne à porter", async () => {
    await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const S = await sGet(MATERIAL_KEY, null);
    const offen = offeneRueckgaben(S.inventar, S.bewegungen, [], new Date(), []);
    // La condition EXACTE du chip « 🚪 Empfänger entfernt » (MaterialVerfolgung).
    // 05.09.2026, KONF2 2ᵉ passe — ADAPTATION, PAS DÉSARMEMENT : elle était
    // RECOPIÉE ici (`some()` sur austrittOffen + artikelId + baustelle brute) ;
    // elle est devenue une autorité du module que l'écran appelle lui-même
    // (`empfaengerEntferntAuf`). Aucune assertion de fond ne bouge — c'est la
    // MÊME question, posée au juge au lieu d'être rejouée à côté de lui.
    const mitChip = offen.filter((o) => empfaengerEntferntAuf(S.bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle }));
    const paare = mitChip.map((o) => o.artikelId + "|" + o.baustelle).sort();
    expect(paare, "les deux positions du partant portent le chip, celle du voisin non")
      .toEqual(["MAT-K2-1|P-KETTE-K2-BAU", "MAT-K2-2|P-KETTE-K2-BAU"]);
  });

  it("⑥ le rejeu ne double rien — la marque est posée une seule fois", async () => {
    const a = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const b = await materialRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    expect(a.positionen).toBe(2);
    expect(b.positionen, "la seconde cascade ne fabrique rien").toBe(0);
    const v = (await verlaufListe()).filter((e) => e.aktion === "ausgabe_offen_nach_austritt");
    expect(v, "une entrée par position, pas une de plus").toHaveLength(2);
  });
});

describe("S33 · KONF2 — la cascade que l'écran des Stammdaten appelle transporte le nom", () => {
  it("⑦ `verwaltungRepository.mitarbeiterEntfernt(id, akteur, nom)` atteint la ligne au nom", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    expect(r.material, "le compte rendu chiffre les DEUX positions").toBe(2);
    const bs = await lies();
    expect(zeile(bs, "m-k2-name").austrittOffen).toBe(true);
    expect(zeile(bs, "m-k2-homonym").austrittOffen).toBeUndefined();
  });

  it("⑧ le Verlauf nomme la conséquence, avec sa référence et son motif", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "le propriétaire", NAME, "Banc: Austritt");
    const v = (await verlaufListe()).filter((e) => e.aktion === "ausgabe_offen_nach_austritt");
    expect(v).toHaveLength(2);
    for (const e of v) {
      expect(e.akteur, "sans auteur").toBe("le propriétaire");
      expect(e.grund, "le motif du scénario, écrit").toBe("Mitarbeiter entfernt");
      expect(e.vorher).toBe("ausgegeben");
      expect(e.nachher).toBe("offen nach Austritt");
      expect(e.ref, "sans référence d'objet").toBeTruthy();
    }
    expect(v.map((e) => e.ref).sort(), "la ligne au nom a SA trace")
      .toEqual(["m-k2-id", "m-k2-name"]);
  });

  it("⑨ la cascade appelée SANS nom ne change pas de comportement", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(WEG, "le propriétaire", null, "Banc: Austritt");
    expect(r.material).toBe(1);
    expect(zeile(await lies(), "m-k2-name").austrittOffen).toBeUndefined();
  });
});

// ============================================================
//  L'AUTRE MOITIÉ DU BLOCAGE — la liste « eingeplant » de l'écran.
// ============================================================
const MITARBEITER = [
  { id: WEG, name: NAME },
  { id: BLEIBT, name: "P-KETTE-KONF2 Marek Wojcik-II" },
];

/** Un Kasten du plan, à la forme de `woche.js` : titre par jour, cellules
 *  `{funktion, gemeldet, abgerechnet, maId, abMaId}`. */
const woche = (zellen) => ({ blocks: [{
  titles: ["P-KETTE-K2-BAU", "P-KETTE-K2-BAU", "", "", "", "", ""],
  pers: zellen.map((z) => ({ perDay: [z, {}, {}, {}, {}, {}, {}] })),
}] });

describe("S33 · KONF2 — « eingeplant » se lit à l'IDENTIFIANT de la cellule", () => {
  it("⑩ la cellule qui porte un maId nomme l'homme des STAMMDATEN, pas son orthographe du plan", () => {
    // C'est EXACTEMENT le cas lu à l'écran : la cellule dit « Wójcik, M. »,
    // la fiche dit « P-KETTE-KONF2 Marek Wójcik ». Avant, la liste rendait
    // le texte du plan → introuvable dans les Stammdaten → « Andere ».
    const w = woche([{ funktion: "Bauhelfer", gemeldet: "Wójcik, M.", maId: WEG }]);
    const noms = geplanteNamenAuf([w], "P-KETTE-K2-BAU", MITARBEITER);
    expect(noms, "le nom rendu est celui de la fiche — celui que l'`<option>` compare")
      .toEqual([NAME]);
  });

  it("⑪ l'abgerechnet passe devant le gemeldet, et son identifiant est `abMaId`", () => {
    const w = woche([{ gemeldet: "Vertretung X", maId: BLEIBT,
      abgerechnet: "Wójcik", abMaId: WEG }]);
    expect(geplanteNamenAuf([w], "P-KETTE-K2-BAU", MITARBEITER)).toEqual([NAME]);
  });

  it("⑫ sans identifiant, le texte du plan reste — l'ancienne lecture n'est pas perdue", () => {
    const w = woche([{ gemeldet: "Ein Fremder ohne Fiche" }]);
    expect(geplanteNamenAuf([w], "P-KETTE-K2-BAU", MITARBEITER)).toEqual(["Ein Fremder ohne Fiche"]);
  });

  it("⑬ un identifiant qui ne désigne plus personne ne fait pas disparaître la ligne du plan", () => {
    const w = woche([{ gemeldet: "Wójcik, M.", maId: "p-existiert-nicht" }]);
    expect(geplanteNamenAuf([w], "P-KETTE-K2-BAU", MITARBEITER)).toEqual(["Wójcik, M."]);
  });

  it("⑭ une autre Baustelle, une cellule vide, un plan absent : rien ne se fabrique", () => {
    const w = woche([{ gemeldet: "Wójcik, M.", maId: WEG }]);
    expect(geplanteNamenAuf([w], "EINE-ANDERE-BAUSTELLE", MITARBEITER)).toEqual([]);
    expect(geplanteNamenAuf([w], "", MITARBEITER)).toEqual([]);
    expect(geplanteNamenAuf([], "P-KETTE-K2-BAU", MITARBEITER)).toEqual([]);
    expect(geplanteNamenAuf([woche([{}])], "P-KETTE-K2-BAU", MITARBEITER)).toEqual([]);
    // Sans liste de Mitarbeiter : la lecture d'avant, mot pour mot.
    expect(geplanteNamenAuf([w], "P-KETTE-K2-BAU")).toEqual(["Wójcik, M."]);
  });

  it("⑮ deux fois le même homme dans la semaine ne le compte qu'une fois", () => {
    const w = woche([{ gemeldet: "Wójcik, M.", maId: WEG }, { gemeldet: NAME }]);
    expect(geplanteNamenAuf([w], "P-KETTE-K2-BAU", MITARBEITER)).toEqual([NAME]);
  });
});
