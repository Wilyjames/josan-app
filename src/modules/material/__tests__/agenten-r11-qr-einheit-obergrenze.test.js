// ============================================================
//  R11 · MESURE — L'ÉTIQUETTE IMPRIMÉE ET LA PORTE DU COMPTOIR.
//
//  CE QUI L'A FAIT NAÎTRE. Le n°287 a payé une fois déjà le fait que
//  « l'étiquette et le lecteur ne parlaient pas la même langue », et le
//  n°288 a posé la doctrine du magasin : le refus se voit AVANT le
//  formulaire, jamais après le dernier clic. Le n°394 l'a rejouée pour le
//  plafond de la Rückgabe — « la règle devient pure, et un SEUL juge sert
//  les deux bouts, exactement comme `einheitFehler` depuis n°288 ».
//
//  Reste une porte que ce juge ne connaît pas. `bewegungBuchen` refuse
//  aussi une unité dont le NUMÉRO dépasse le Bestand :
//
//      if (unit && unit > Math.floor(Number(artikel.bestand) || 0))
//        throw new Error("QR-Einheit liegt außerhalb des Bestands");
//
//  Cette phrase-là n'a pas de miroir pur. `einheitFehler` — le seul juge
//  que l'écran interroge avant le formulaire — ne raisonne QUE sur le
//  solde de l'unité (« déjà dehors » / « déjà au Lager ») et ne regarde
//  jamais le Bestand.
//
//  Et l'imprimeuse, elle, produit ces numéros-là : `qrEinheiten` lit
//  `qrAnzahl` (« 10 ordis → 10 étiquettes Nr. 1-10 auf einmal ») et ne
//  la compare à AUCUN moment au Bestand de l'article.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : ① ce que l'imprimeuse rend
//  pour un article `bestand: 3 · qrAnzahl: 10` ; ② ce que le juge de
//  l'écran répond sur l'unité n° 10 ; ③ ce que le comptoir fait de la
//  même unité n° 10. Les trois sont exercés pour de vrai, le comptoir
//  sur le backend mémoire — le chemin de la recette.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { qrEinheiten, matEinheitCode, einheitFehler, scanArtikel, artikelStand } from "../logic.js";

const ARTIKEL = { id: "p-r11-laptop", name: "P-R11 Laptop", kategorie: "buero_it",
  einheit: "Stück", bestand: 3, qrAnzahl: 10, mindest: 0, preis: 800 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = { inventar: [{ ...ARTIKEL }], bewegungen: [], rueckgaben: [],
    audit: [], vorschlagEntscheidungen: {} };
});

describe("R11 · l'étiquette imprimée et la porte du comptoir", () => {
  // ---- le fait nu, sans jugement : c'est ce que la maison imprime ----
  //  RÉPARÉ le 02.09.2026 (Q56, « bug franc » tranché par le propriétaire) : le
  //  Bestand est le plafond de l'imprimeuse — trois pièces, trois étiquettes.
  //  L'étiquette n° 10 n'est plus imprimée ; le code et la loupe, eux, savent
  //  toujours l'écrire et la relire (n°300), et c'est ce qui est mesuré ici.
  it("MESURE — l'imprimeuse s'arrête au Bestand : trois étiquettes, pas dix", () => {
    const nrs = qrEinheiten(ARTIKEL, {});
    expect(nrs).toEqual([1, 2, 3]);
    expect(matEinheitCode(ARTIKEL, 10)).toBe("M-LAPTOP-010");
    // et la loupe retrouve ce qu'elle vient d'écrire (n°300) — SAIN.
    const hit = scanArtikel(matEinheitCode(ARTIKEL, 10), [ARTIKEL]);
    expect(hit).toEqual({ artikelId: ARTIKEL.id, einheitNr: 10, mehrdeutig: [] });
  });

  // ---- DÉFAUT ① — le juge de l'écran ignore le plafond du comptoir ----
  //  Scénario : l'homme scanne l'étiquette « M-LAPTOP-010 » que l'app a
  //  imprimée elle-même. L'écran interroge son juge unique avant d'ouvrir
  //  le formulaire : rien. Il remplit Baustelle, Empfänger, Zustand,
  //  photo — et c'est le comptoir qui refuse, au dernier clic.
  //  C'est mot pour mot ce que le n°288 a fermé, sur une autre porte.
  //  RÉPARÉ le 02.09.2026 : `einheitFehler` reçoit l'ARTICLE et porte les
  //  DEUX règles. L'assertion suit la réparation à la racine — le juge ne
  //  peut connaître le Bestand que si on le lui donne, et c'est justement ce
  //  que le comptoir fait maintenant (repository.js, un seul juge).
  it("DÉFAUT — einheitFehler laisse passer une unité que bewegungBuchen refusera", async () => {
    const vorher = einheitFehler({ artikel: ARTIKEL, artikelId: ARTIKEL.id, einheitNr: 10, typ: "ausgabe" }, []);
    const nachher = await materialRepository.bewegungBuchen({
      artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: "P-R11-BAU", einheitNr: 10,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    }).then(() => null, (e) => e.message);

    // Le comptoir refuse — mesuré, pas supposé.
    expect(nachher).toBe("QR-Einheit liegt außerhalb des Bestands");
    // Le juge de l'écran doit dire la MÊME chose AVANT le formulaire.
    // Il rend `null` : c'est le défaut.
    expect(vorher).toBe(nachher);
  });

  // ---- DÉFAUT ② — l'imprimeuse produit des numéros inbookables ----
  //  Scénario : `qrAnzahl: 10` sur un article qui n'a que 3 pièces (dix
  //  étiquettes commandées d'avance, sept ordis pas encore livrés — le
  //  cas même que le commentaire de `qrEinheiten` décrit). Sept planches
  //  de QR partent à l'imprimante, sept objets les portent, et AUCUN des
  //  sept ne peut être sorti du Lager.
  //  RÈGLE MÉTIER : qui gagne, `qrAnzahl` (on imprime d'avance) ou
  //  `bestand` (on ne sort que ce qu'on possède) ? le propriétaire tranche.
  //  TRANCHÉ le 02.09.2026 — « bug franc » : le BESTAND est le plafond des
  //  deux branches. `qrAnzahl` dit toujours COMBIEN on tire (il prime sur le
  //  switch de catégorie), jamais au-dessus de ce que le magasin possède.
  //  L'assertion de mesure ([4..10]) est remplacée par la règle retenue.
  it("DÉFAUT — qrEinheiten imprime des numéros au-dessus du Bestand", () => {
    const stand = artikelStand(ARTIKEL, []);
    expect(stand.bestand).toBe(3);
    const nrs = qrEinheiten(ARTIKEL, {});
    const unbookbar = nrs.filter((n) => n > Math.floor(stand.bestand));
    // Plus une seule étiquette que le comptoir refuserait systématiquement.
    expect(unbookbar).toEqual([]);
    // …et `qrAnzahl` commande toujours le nombre sous ce plafond (2 sur 3).
    expect(qrEinheiten({ ...ARTIKEL, qrAnzahl: 2 }, {})).toEqual([1, 2]);
  });

  // ---- SAIN — la porte du comptoir, elle, tient ----
  it("SAIN — l'unité n° 3 (dans le Bestand) se sort, et le double scan est refusé", async () => {
    const b = await materialRepository.bewegungBuchen({
      artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: "P-R11-BAU", einheitNr: 3,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    });
    expect(b.einheitNr).toBe(3);
    expect(b.menge).toBe(1);
    const S = MEM[MATERIAL_KEY];
    // Le second scan de la MÊME unité est refusé par le juge pur…
    expect(einheitFehler({ artikelId: ARTIKEL.id, einheitNr: 3, typ: "ausgabe" }, S.bewegungen))
      .toBe("Diese QR-Einheit ist bereits ausgegeben");
    // …et par le comptoir, avec le même mot : UNE écriture, pas deux.
    await expect(materialRepository.bewegungBuchen({
      artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: "P-R11-BAU", einheitNr: 3,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    })).rejects.toThrow(/bereits ausgegeben/);
    expect(MEM[MATERIAL_KEY].bewegungen).toHaveLength(1);
  });
});
