// ============================================================
//  R22 · LES NACHWEISE D'UN HOMME RETIRÉ — TROIS CHAMPS QUI DISENT AUTRE
//  CHOSE QUE CE QU'ILS PROMETTENT, ET UNE CASCADE QUI NE PASSE PAS.
//
//  CE QUI L'A FAIT NAÎTRE. La rubrique A10 du dossier R22 : « LE retrait
//  d'un homme est LA cascade de la maison […] ce dossier compte le TOUT
//  (l'étalon n°168 est la sentinelle) ». Le n°430 a fait archiver les
//  `verwaltung.maDokumente` de l'homme retiré. Or la catégorie
//  « Mitarbeiter-Dokumente » du Datencenter est alimentée par DEUX sources,
//  pas une (datencenter/logic.js l. 215-223 et l. 239-246) : les
//  maDokumente de la Verwaltung, ET `state:qualis` — les Nachweise saisis
//  par ZertPflege (App.jsx l. 8111-8139) et par le Mitarbeiter lui-même
//  (App.jsx l. 9957).
//
//  CE QUI EST MESURÉ ICI : la forme EXACTE que ZertPflege écrit —
//      {id:uid(), maId, name:nn, ablauf:abl||"", fileId, fname, von:"Disposition"}
//  — passée telle quelle à `sammleDokumente`, plus le texte de
//  `verwaltungRepository.mitarbeiterEntfernt`. Aucune supposition sur un
//  rendu : les trois champs sont lus dans l'objet que la fonction rend.
//
//  CE QUE CE BANC NE TRANCHE PAS : si un Nachweis doit être archivé ou
//  gardé quand l'homme part. La doctrine du n°168 sépare les RÉGLAGES
//  (qui partent) des FAITS (qui restent) ; un certificat d'aptitude tient
//  des deux. Ce que le banc mesure, c'est que la pièce reste ATTEIGNABLE
//  et NOMMÉE — pas laissée dans l'angle mort décrit par le n°168 :
//  « invisible et indélébile par l'écran ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sammleDokumente, filtereDokumente, sortiereDokumente } from "../logic.js";
import { qualisVon, qualisMit } from "../../../lib/qualisStand.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const VERWALTUNG_REPO = readFileSync(
  new URL("../../verwaltung/repository.js", import.meta.url), "utf8");

/** La forme que ZertPflege écrit dans state:qualis — verbatim App.jsx l. 8118. */
const einNachweis = () => ({
  qualis: [{
    id: "q1", maId: "fv4sfx5", name: "Sehtest G25", ablauf: "2027-01-31",
    fileId: "f7", fname: "Sehtest.pdf", von: "Disposition",
  }],
});

describe("R22 · garde-fou du banc — la forme lue est bien celle qui est écrite", () => {
  it("ZertPflege écrit maId / name / ablauf / von, et rien d'autre", () => {
    // 01.10.2026 (mission B3, commit 04b96a64) : L'AJOUT PASSE PAR `qualisMit`,
    // qui REFUSE (rend null) sur un registre pas encore lu au lieu de
    // reecrire le magasin avec un seul element. L'objet ecrit, lui, est
    // inchange au caractere pres : c'est lui que ce garde-fou epingle.
    // 27.10.2026 (Dokumente & Befähigungen, décision du Inhaber) : ZertPflege
    // n'ÉCRIT plus — la saisie a déménagé sous Personal → Dokumente &
    // Befähigungen. Les entrées « von: Disposition » d'avant restent dans
    // `state:qualis` (rien n'est effacé) : c'est leur forme que ce banc garde.
    expect(APP).not.toContain('setQualis(qualisMit(qualis,{id:uid(),maId,name:nn,ablauf:abl||"",fileId,fname,von:"Disposition"}));');
    expect(APP).toContain("werden jetzt unter Personal → Dokumente & Befähigungen erfasst");
    expect(qualisMit([], { id: "q1", maId: "m1", name: "Sehtest G25", ablauf: "", von: "Disposition" }))
      .toEqual([{ id: "q1", maId: "m1", name: "Sehtest G25", ablauf: "", von: "Disposition" }]);
    expect(qualisMit(null, { id: "q1" }), "un registre pas lu ne recoit pas d'ajout").toBeNull();
    // Aucun champ `erstellt` n'est jamais posé sur un Nachweis.
    expect(APP).not.toContain("maId,name:nn,ablauf:abl||\"\",fileId,fname,erstellt");
  });

  it("le Nachweis devient bien un document du centre", () => {
    const d = sammleDokumente(einNachweis());
    expect(d).toHaveLength(1);
    expect(d[0].kategorie).toBe("ma_dokument");
    expect(d[0].name).toBe("Sehtest.pdf");
  });
});

// ------------------------------------------------------------
//  ① `wer` PORTE LE NOM DU CERTIFICAT, PAS CELUI DE QUELQU'UN.
//
//  logic.js l. 244 :  datum: q.erstellt, wer: q.name || "",
//  `dok()` documente `wer` l. 109 comme la personne du document, et l'écran
//  lui donne sa colonne. Or `q.name` est la BEZEICHNUNG du Nachweis
//  (« Sehtest G25 » — le placeholder de la saisie le dit, App.jsx l. 8125),
//  et l'auteur réel est `q.von`, celui-là même que ZertPflege affiche dans
//  sa propre ligne (l. 8136 : <span className="fns">{q.von||""}</span>).
//
//  SCÉNARIO : la colonne « Wer » du Datencenter affiche « Sehtest G25 »
//  comme s'il s'agissait d'une personne, et une recherche par auteur
//  (« Disposition ») ne ramène jamais la pièce. Le champ ne se trompe pas
//  d'homme : il n'en met aucun.
//
//  ÉTAT DEPUIS LE 02.09.2026 — RÉPARÉ (logic.js § 8) : `wer: q.von || ""`.
//  Les deux tests ci-dessous ne dénoncent plus, ils épinglent.
// ------------------------------------------------------------
describe("R22 · A9 — la colonne « Wer » nomme quelqu'un", () => {
  it("l'auteur existe bien dans la source (état constaté)", () => {
    expect(einNachweis().qualis[0].von).toBe("Disposition");
  });

  it("le document rend l'auteur du Nachweis, pas sa désignation", () => {
    const d = sammleDokumente(einNachweis());
    expect(d[0].wer, "wer porte la Bezeichnung du certificat").toBe("Disposition");
  });

  it("chercher l'auteur ramène la pièce", () => {
    const d = sammleDokumente(einNachweis());
    expect(filtereDokumente(d, { suche: "Disposition" })).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② `datum` LIT UN CHAMP QUI N'EXISTE PAS — LA PIÈCE N'A PAS DE DATE.
//
//  logic.js l. 244 :  datum: q.erstellt,
//  Aucun des deux écrivains de `state:qualis` (App.jsx l. 8118 et 9957) ne
//  pose `erstellt`. `iso(undefined)` rend `null` (l. 98-99).
//
//  SCÉNARIO : le tri par défaut du centre est « datum · desc »
//  (repository.js l. 30). Une chaîne vide se compare avant tout le reste :
//  en desc, TOUS les Nachweise du personnel tombent au bas de la liste,
//  derrière des pièces de 2024, et l'aperçu affiche une date vide. Le
//  Nachweis porte pourtant une date utile — son `ablauf`, celle qui décide
//  s'il est encore valable.
//
//  ÉTAT DEPUIS LE 02.09.2026 — RÉPARÉ (logic.js § 8) :
//  `datum: q.erstellt || q.ablauf` (Q40, décision de le propriétaire « bug franc »).
// ------------------------------------------------------------
describe("R22 · A12 — un document du centre porte une date", () => {
  it("le Nachweis a une date", () => {
    const d = sammleDokumente(einNachweis());
    expect(d[0].datum, "q.erstellt n'existe pas dans state:qualis").not.toBeNull();
  });

  it("… et il ne tombe donc pas systématiquement sous une pièce ancienne", () => {
    const d = sammleDokumente({
      ...einNachweis(),
      lohn: [{ id: "l1", fileId: "f1", fname: "Lohn 01/2024.pdf", ts: "2024-01-31T00:00:00Z" }],
    });
    const sichtbar = sortiereDokumente(d, { feld: "datum", richtung: "desc" });
    expect(sichtbar[0].kategorie, "le plus récent en tête").toBe("ma_dokument");
  });
});

// ------------------------------------------------------------
//  ③ LA CASCADE DU RETRAIT N'ATTEINT PAS `state:qualis`.
//
//  verwaltung/repository.js l. 321-338 : `mitarbeiterEntfernt` lit et
//  réécrit VERWALTUNG_KEY, et rien d'autre. `state:qualis` n'y est jamais
//  nommé. Côté écran, ZertPflege ne sait montrer que les Nachweise d'un
//  Mitarbeiter PRÉSENT dans la liste (App.jsx l. 8114 :
//  `qualis.filter(q=>q.maId===maId)` ; l. 8124 : le sélecteur est peuplé
//  par `sd.mitarbeiter.map`).
//
//  SCÉNARIO, la sentinelle du n°168 rejouée sur une autre table : le propriétaire
//  retire un Mitarbeiter. Ses maDokumente sont archivés (n°430) et
//  disparaissent du centre — c'est juste. Ses Nachweise, eux, restent :
//  la pièce s'affiche toujours dans « Mitarbeiter-Dokumente », sa
//  Zuordnung dit « Sehtest G25 » et non l'homme, son `maId` ne désigne
//  plus personne, et l'écran qui pourrait l'effacer n'affiche plus jamais
//  cette personne dans son sélecteur. Invisible à l'endroit où on
//  l'effacerait, visible à l'endroit où on ne peut rien en faire.
//
//  CE QUI A CHANGÉ, EN DEUX GESTES ET DEUX DATES.
//  · 02.09.2026, chez la Verwaltung : `mitarbeiterEntfernt` archive aussi les
//    Nachweise (`nachweiseArchivieren` — `deletedAt` + `archiviertGrund`, une
//    ligne de Verlauf par pièce). La cascade nomme enfin `state:qualis`.
//  · 03.09.2026, ICI, dans le centre (logic.js § 8) : le drapeau posé par cette
//    cascade était ÉCRIT mais pas LU — la pièce archivée restait affichée dans
//    « Mitarbeiter-Dokumente ». Le § 8 saute désormais un `deletedAt`, comme le
//    § 6 le fait des maDokumente depuis le n°430. Et tant qu'un Nachweis reste,
//    il porte son homme : `bezug` le nomme quand les Stammdaten le connaissent,
//    `herkunft.maId` garde la clé dans tous les cas.
// ------------------------------------------------------------
describe("R22 · A10 — le retrait atteint TOUTES les tables qui portent l'homme", () => {
  it("le geste de retrait ne touche aujourd'hui qu'une table (état constaté)", () => {
    // 05.09.2026, confirmation KONF2 (S33) : la cascade a pris un TROISIÈME
    // argument facultatif (le nom du partant — sans lui, une Ausgabe saisie
    // au nom libre restait dehors sans marque). La citation s'arrête donc
    // AVANT la parenthèse fermante ; le corps mesuré, lui, est le même.
    const i = VERWALTUNG_REPO.indexOf("async mitarbeiterEntfernt(mitarbeiterId, akteur");
    expect(i, "la porte de la cascade est bien à sa place").toBeGreaterThan(-1);
    const korps = VERWALTUNG_REPO.slice(i, VERWALTUNG_REPO.indexOf("\n  },", i));
    expect(korps).toContain("VERWALTUNG_KEY");
    expect(korps).toContain('archiviertGrund: "mitarbeiter_entfernt"');
  });

  it("l'écran des Nachweise ne montre que les hommes encore en liste", () => {
    // 01.10.2026 (mission B3, commit 04b96a64) : la liste passe par
    // `qualisVon(qualis,maId)` ; le filtre par `maId` vit desormais dans
    // lib/qualisStand.js. On epingle l'appel ET on joue le filtre : seul le
    // porteur choisi dans le selecteur (peuple par `sd.mitarbeiter`) a ses
    // pieces a l'ecran, et un registre pas lu rend null, jamais [].
    expect(APP).toContain("const list=qualisVon(qualis,maId);");
    const reg = [{ id: "a", maId: "m1" }, { id: "b", maId: "parti" }];
    expect(qualisVon(reg, "m1").map((q) => q.id)).toEqual(["a"]);
    expect(qualisVon(null, "m1")).toBeNull();
    expect(APP).toContain("{sd.mitarbeiter.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}");
  });

  // 02.09.2026 — réparé HORS de ce module : `verwaltungRepository`
  // (`mitarbeiterEntfernt`) archive désormais aussi les Nachweise, décision de
  // le propriétaire « les 245 ». La preuve est retournée ici parce que le banc vit
  // dans le Datencenter, mais le geste appartient à la Verwaltung.
  it("le retrait d'un homme atteint aussi ses Nachweise (state:qualis)", () => {
    expect(VERWALTUNG_REPO + APP, "aucun geste de retrait ne nomme state:qualis")
      .toMatch(/mitarbeiterEntfernt[\s\S]{0,1200}qualis/);
  });

  // 03.09.2026 — RÉPARÉ dans ce module (datencenter/logic.js § 8) : `maId` était
  // la seule trace de l'homme dans un Nachweis, et le document du centre ne la
  // reprenait nulle part — ni bezug, ni wer, ni herkunft. Elle vit maintenant
  // dans `herkunft.maId`, quoi que disent les Stammdaten.
  it("… et tant qu'ils restent, ils nomment au moins leur porteur", () => {
    const d = sammleDokumente(einNachweis());
    // Stammdaten absents : la Zuordnung retombe sur la désignation de la pièce
    // — mais la clé de l'homme, elle, n'est plus perdue à l'agrégation.
    expect(d[0].bezug).toBe("Sehtest G25");
    expect(JSON.stringify(d[0]), "maId perdu à l'agrégation").toContain("fv4sfx5");
    expect(d[0].herkunft.maId).toBe("fv4sfx5");
  });

  it("avec les Stammdaten, la Zuordnung nomme l'homme — et le chercher ramène son G25", () => {
    const d = sammleDokumente({
      ...einNachweis(),
      mitarbeiter: [{ id: "fv4sfx5", name: "Hans Müller" }],
    });
    expect(d[0].bezug).toBe("Hans Müller · Sehtest G25");
    // `filtereDokumente` ne lit que name/bezug/wer/label : sans le nom dans
    // `bezug`, chercher l'homme ne ramenait jamais son Nachweis.
    expect(filtereDokumente(d, { suche: "Hans Müller" })).toHaveLength(1);
    expect(filtereDokumente(d, { suche: "Sehtest" })).toHaveLength(1);
  });

  it("un Nachweis archivé par le retrait quitte le centre, comme un maDokument", () => {
    // La forme EXACTE que pose la cascade — verbatim verwaltung/repository.js.
    expect(VERWALTUNG_REPO)
      .toContain('{ ...q, deletedAt: jetzt, archiviertGrund: "mitarbeiter_entfernt" }');
    const q = einNachweis().qualis[0];
    const d = sammleDokumente({
      qualis: [{ ...q, deletedAt: "2026-09-02T22:10:00Z", archiviertGrund: "mitarbeiter_entfernt" }],
    });
    expect(d, "archivé chez la Verwaltung, encore affiché au centre").toHaveLength(0);
  });
});
