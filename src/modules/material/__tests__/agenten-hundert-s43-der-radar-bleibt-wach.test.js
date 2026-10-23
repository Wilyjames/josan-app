// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC · S43.
//
//  « Schaden bleibt im Bestand » — LA LIGNE QUI N'AVAIT PAS DE BANC.
//  Le 43.fix.json porte sept lignes de `repariert` ; l'une d'elles est :
//
//    « LE RADAR DE RÉAPPRO SERAIT DEVENU SOURD AU SCHADEN.
//      `meldeNiedrigenBestand(artikelNeu)` comparait le PATRIMOINE au seuil ;
//      le Schaden ne touchant plus au patrimoine, le seuil n'aurait plus
//      jamais sonné. »
//
//  Son `beweis` : « eslint propre ; 62 fichiers / 853 tests du module material
//  verts ». Ces 853 tests étaient verts AVANT la ligne aussi : ils ne mesurent
//  pas le radar. C'est le cas exact que la règle du 05.09 vise — « le banc
//  passe pour une autre raison ». Le banc de scénario voisin
//  (`agenten-szenario-s43-schaden-bleibt-im-bestand`) mesure le Bestand et le
//  `defekt` ; il ne demande jamais à la cloche si elle a sonné.
//
//  POURQUOI CETTE LIGNE COMPTE. La décision du 05.09 fait qu'un Schaden ne
//  retire PLUS rien du `bestand` : la pièce cassée reste au patrimoine et
//  s'écrit dans `defekt`. Conséquence non voulue : le seuil de réapprovision-
//  nement, s'il continuait de lire le patrimoine, verrait 8 pièces là où le
//  magasinier n'en a plus que 5 d'utilisables. Une maison qui casse la moitié
//  de son matériel ne recommanderait jamais rien. Le radar lit donc le
//  DISPONIBLE — bestand − dehors − défectueux —, la même chose que l'homme
//  qui ouvre l'armoire.
//
//  À BLANC : la porte est jouée sur le magasin en mémoire, la cloche est
//  captée à sa source. Aucun écran, aucune sonde, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const CHEF = "P-S43-RITTER";
const MANN = "P-MA-KOWALSKI";
const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const RECHT = { rolle: "material" };

let glocken = [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
  glocken = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => {
    glocken.push(n); return n;
  });
});
afterEach(() => vi.restoreAllMocks());

/** Le sol : 8 pièces au patrimoine, seuil 6, `draussen` sorties chez Kowalski.
 *  Le seuil est posé à 6 pour que la casse de 3 le franchisse, et elle seule. */
async function achtStueck({ draussen = 0, mindest = 6 } = {}) {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-ART-ROTLICHT", kategorie: "absperrung", einheit: "Stück",
      bestand: 8, mindest, preis: 148.5 });
  if (draussen) {
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: draussen, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
      empfaengerId: "p-ma-kowalski", uebergabeArt: "direkt" });
  }
  glocken = [];   // ce qui précède est le SOL, pas le geste mesuré
  return art.id;
}
const schaden = (artId, menge, extra = {}) => materialRepository.verlustBuchen({
  artikelId: artId, art: "schaden", baustelle: BAUSTELLE, menge,
  grund: "Glas zerbrochen", wer: CHEF, empfaenger: MANN, ...RECHT, ...extra });

// Une casse se constate sur ce qui est DEHORS (la porte refuse « Auf dieser
// Baustelle liegt nicht so viel ») : le sol sort donc toujours d'abord les
// pièces sur le chantier, comme dans le scénario.
describe("S43 — le radar de réapprovisionnement reste éveillé au Schaden", () => {
  it("MESURE DE CONTRÔLE : un Schaden ne retire RIEN du patrimoine (décision du 05.09)", async () => {
    const artId = await achtStueck({ draussen: 3 });
    await schaden(artId, 3);
    const u = await materialRepository.uebersicht();
    const art = u.inventar.find((a) => a.id === artId);
    expect(art.bestand, "le patrimoine ne bouge pas — c'est tout le scénario").toBe(8);
  });

  it("LE DÉFAUT REJOUÉ : 8 pièces, seuil 6, 3 cassées ⇒ 5 disponibles ⇒ LA CLOCHE SONNE", async () => {
    // Avant la correction, le radar lisait 8 (le patrimoine) contre un seuil de
    // 6 : silence, alors que le magasinier n'a plus que 5 pièces utilisables.
    const artId = await achtStueck({ draussen: 3 });
    await schaden(artId, 3);
    expect(glocken.length, "une cloche de stock bas — le seuil est franchi").toBeGreaterThan(0);
  });

  it("le seuil n'est PAS franchi pour une casse qui laisse assez de pièces", async () => {
    // 8 − 0 dehors − 1 cassée = 7 disponibles pour un seuil de 6 : rien ne
    // sonne. Un radar qui sonne à chaque geste ne serait plus lu.
    const artId = await achtStueck({ draussen: 1 });
    await schaden(artId, 1);
    expect(glocken, "aucune alerte : il reste 7 pièces pour un seuil de 6").toHaveLength(0);
  });

  it("le DEHORS compte aussi : 2 encore sorties + 1 cassée ⇒ 5 disponibles ⇒ la cloche sonne", async () => {
    // Le disponible est bestand − dehors − défectueux. Sans le dehors, le radar
    // compterait des pièces qui sont sur un chantier à quarante kilomètres.
    const artId = await achtStueck({ draussen: 3 });
    await schaden(artId, 1);
    expect(glocken.length).toBeGreaterThan(0);
  });

  it("un article SANS seuil ne sonne jamais — on ne réclame pas ce qu'on n'a pas demandé", async () => {
    const artId = await achtStueck({ draussen: 7, mindest: null });
    await schaden(artId, 7);
    expect(glocken).toHaveLength(0);
  });

  it("une cloche en panne n'empêche JAMAIS la casse d'être écrite", async () => {
    // Doctrine de la maison : la cloche est un service, jamais une condition.
    const artId = await achtStueck({ draussen: 3 });
    notificationsRepository.sende.mockRejectedValue(new Error("network down"));
    await expect(schaden(artId, 3)).resolves.toBeTruthy();
    const u = await materialRepository.uebersicht();
    expect(u.inventar.find((a) => a.id === artId).bestand).toBe(8);
  });
});
