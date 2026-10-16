// ============================================================
//  05.09.2026 · KONF2 — S43, LES DEUX LIGNES QUE L'ÉCRAN N'A PAS LUES.
//
//  `S43.confirm.json` (voie 4, 21 h 21) rend ROUGE : cinq lignes de
//  `repariert[]` sont vraies à l'écran — dont LA cellule centrale, le
//  Gesamtbestand qui baisse d'exactement 1 pour un Verlust — et DEUX ne le
//  sont pas. Aucune des deux n'est un défaut d'écran (`ecran_manquant:false`) :
//
//   · repariert[6] — la trace `vorher → nachher` du Verlauf. La sonde a
//     navigué vers l'entrée « Verlauf » ; le menu porte « Verlauf (wer hat was
//     getan) » et `naviZu` compare le libellé À L'ÉGALITÉ STRICTE
//     (`_a9-navi.mjs` l.77 : `nu(x.innerText) === nu(e)`). L'écran n'a jamais
//     été atteint. FAUTE D'INSTRUMENT, dite comme telle par le mesureur.
//
//   · repariert[7] — le radar de réappro. Seule une preuve DÉRIVÉE a été
//     obtenue : l'arithmétique `Verfügbar = Gesamt − Draußen − Defekt` tient
//     dans la table et la puce NACHBESTELLEN s'allume sur cette base. Mais la
//     puce d'une table N'EST PAS la fonction nommée par le correctif :
//     `meldeNiedrigenBestand` ne colore rien, elle SONNE. Personne n'a
//     interrogé la cloche.
//
//  CE BANC MESURE CE QUI RESTAIT NON MESURÉ, et rien d'autre. Il ne rejoue pas
//  les cinq lignes déjà confirmées à l'écran : un banc ne re-vote pas sur ce
//  qu'un écran a tranché.
//
//  ① et ② — LE RADAR, ISOLÉ DE LA TABLE. Le cas est choisi pour que la table
//  et le radar ne puissent PAS se confondre : un Verlust qui laisse le
//  PATRIMOINE au-dessus du seuil pendant que le DISPONIBLE est dessous. Le
//  code d'avant (`meldeNiedrigenBestand(artikelNeu)`, patrimoine) reste MUET
//  dans ce cas ; le code d'aujourd'hui sonne. Le banc voisin
//  (`agenten-hundert-s43-der-radar-bleibt-wach`) ne couvre que le `schaden` —
//  le `verlust`, l'autre moitié de la porte, n'avait aucune mesure.
//
//  ② va plus loin, et c'est la moitié ÉCRAN de la ligne : une cloche qu'une
//  sentinelle retire au rendu suivant n'est pas lisible. `MaterialWaechter`
//  balaie (`raeumeAuf`, préfixe `material-bestand:`) tout avis absent de son
//  `bestandSoll`, calculé sur `artikelStand().imLager`. Si la porte émettait
//  sur le patrimoine et la sentinelle jugeait sur le disponible, l'avis
//  clignoterait puis disparaîtrait. Les deux comptent le MÊME nombre : on le
//  mesure, sinon personne ne le saura avant la prochaine divergence.
//
//  ③ — LA TRACE, LUE COMME L'ÉCRAN LA LIT. `VerlaufView` rend
//  `personText(e.vorher) || "—"` : une valeur qui n'est pas une chaîne lisible
//  affiche un tiret, et la ligne dirait « — → — ». On lit donc la trace par le
//  chemin de l'écran : `verlaufListe()`, `verlaufSuchen` (la recherche de la
//  boîte, seule façon de retrouver une ligne dans un journal de production) et
//  `aktionLabel`, avec le contrat exact de `personText`.
//
//  À BLANC, AU BANC : aucun navigateur, aucune sonde, aucun serveur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verlaufSuchen } from "../../../lib/konsequenzen.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { BESTAND_NIEDRIG_PRAEFIX } from "../../notifications/ereignisse.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const CHEF = "P-KETTE-S43-RITTER";
const MANN = "P-KETTE-S43-KOWALSKI";
const BAUSTELLE = "P-KETTE-S43-BAHNHOF-NORD";
const RECHT = { rolle: "material" };
const MOTIV = "Zwischen zwei Schwellen gefallen (P-KETTE-S43-KONF2)";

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

/** LE SOL, choisi pour séparer les deux nombres.
 *  12 au patrimoine, seuil 6, 8 sorties sur le chantier ⇒ 4 disponibles.
 *  Le patrimoine est LARGEMENT au-dessus du seuil, le disponible bien en
 *  dessous : tout avis qui sonne ici parle du disponible, et de lui seul. */
async function zwoelfStueck({ ausgabe = 8, mindest = 6 } = {}) {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-KETTE-S43-ROTLICHT", kategorie: "absperrung", einheit: "Stück",
      bestand: 12, mindest, preis: 148.5 });
  if (ausgabe) {
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: ausgabe, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
      empfaengerId: "p-kette-s43-kowalski", uebergabeArt: "direkt" });
  }
  glocken = [];   // ce qui précède est le SOL, pas le geste mesuré
  return art.id;
}
const verlust = (artId, menge, grund = MOTIV) => materialRepository.verlustBuchen({
  artikelId: artId, art: "verlust", baustelle: BAUSTELLE, menge, grund,
  wer: CHEF, empfaenger: MANN, ...RECHT });
const schaden = (artId, menge, grund = "Glas zerbrochen (P-KETTE-S43-KONF2)") =>
  materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
    baustelle: BAUSTELLE, menge, grund, wer: CHEF, empfaenger: MANN, ...RECHT });

/** La règle de survie de la sentinelle, recopiée d'AUCUNE façon : c'est la
 *  ligne exacte de `MaterialWaechter.jsx` (`bestandSoll`), rejouée sur l'état
 *  que la porte vient d'écrire. */
const waechterSoll = (inventar, bewegungen) => (inventar || [])
  .filter((a) => a && a.mindest != null
    && Number(artikelStand(a, bewegungen).imLager) < Number(a.mindest))
  .map((a) => BESTAND_NIEDRIG_PRAEFIX + a.id);

/** Le contrat de `VerlaufView` l.500, mot pour mot : ce que la cellule affiche.
 *  `personText(v) || "—"` — une chaîne vide, un `null`, un `0` deviennent un
 *  tiret ; la ligne dirait alors qu'il ne s'est rien passé. */
const zelle = (v) => {
  if (v == null) return "—";
  if (typeof v === "string" || typeof v === "number") return String(v) || "—";
  if (typeof v === "object") return String(v.name || v.email || v.akteur || v.id || JSON.stringify(v));
  return String(v) || "—";
};

describe("S43 · KONF2 — le radar sonne sur le disponible, et sa cloche survit", () => {
  it("① LA FONCTION NOMMÉE, ISOLÉE : un Verlust qui laisse le PATRIMOINE au-dessus du seuil fait quand même sonner le radar", async () => {
    const artId = await zwoelfStueck();          // 12 · dehors 8 · disponible 4
    await verlust(artId, 2);                     // patrimoine 10 ≥ 6, disponible 4 < 6
    const u = await materialRepository.uebersicht();
    const art = u.inventar.find((a) => a.id === artId);
    const stand = artikelStand(art, u.bewegungen);
    expect(art.bestand, "le patrimoine reste LARGEMENT au-dessus du seuil").toBe(10);
    expect(stand.imLager, "le disponible, lui, est sous le seuil").toBe(4);
    const bestandGlocken = glocken.filter((n) => n.typ === "material_bestand_niedrig");
    expect(bestandGlocken.length,
      "le code d'avant comparait 10 à 6 et se taisait : la cloche est LA preuve de la ligne")
      .toBeGreaterThan(0);
  });

  it("① bis LE NOMBRE QUE LA CLOCHE PORTE est le disponible (4), jamais le patrimoine (10)", async () => {
    const artId = await zwoelfStueck();
    await verlust(artId, 2);
    const g = glocken.find((n) => n.typ === "material_bestand_niedrig");
    expect(g.id, "id déterministe — la sentinelle doit pouvoir le retirer un jour").toBe(BESTAND_NIEDRIG_PRAEFIX + artId);
    expect(g.an, "l'avis part au domaine Material (l'Administrator le voit aussi : SIEHT_ALLE_DISPO)").toBe("dispo:material");
    expect(g.text, "« Bestand 4 » — le nombre de l'étagère").toContain("Bestand 4");
    expect(g.text).not.toContain("Bestand 10");
    expect(g.text).toContain("Mindestbestand 6");
  });

  it("② LA CLOCHE SURVIT AU BALAYAGE : porte et sentinelle comptent le MÊME nombre", async () => {
    const artId = await zwoelfStueck();
    await verlust(artId, 2);
    const g = glocken.find((n) => n.typ === "material_bestand_niedrig");
    const u = await materialRepository.uebersicht();
    const soll = waechterSoll(u.inventar, u.bewegungen);
    expect(soll,
      "MaterialWaechter retire tout avis absent de son soll — s'il jugeait sur le patrimoine, l'avis clignoterait puis disparaîtrait")
      .toContain(g.id);
  });

  it("② bis L'INVERSE TIENT AUSSI : disponible revenu au-dessus du seuil ⇒ la porte se tait ET la sentinelle retirerait", async () => {
    const artId = await zwoelfStueck({ ausgabe: 4 });   // 12 · dehors 4 · disponible 8
    await verlust(artId, 2);                            // 10 · dehors 2 · disponible 8
    const u = await materialRepository.uebersicht();
    const stand = artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen);
    expect(stand.imLager, "8 disponibles pour un seuil de 6").toBe(8);
    expect(glocken.filter((n) => n.typ === "material_bestand_niedrig"),
      "un radar qui sonne à chaque geste cesse d'être lu").toHaveLength(0);
    expect(waechterSoll(u.inventar, u.bewegungen),
      "et la sentinelle ne réclamerait pas cet avis non plus").not.toContain(BESTAND_NIEDRIG_PRAEFIX + artId);
  });

  it("③ LA TRACE DU VERLUST se lit dans la cellule de l'écran : 12 → 10, jamais un tiret", async () => {
    const artId = await zwoelfStueck();
    await verlust(artId, 2);
    const liste = await verlaufListe();
    const e = liste.find((x) => x.aktion === "material_verlust");
    expect(e, "PROTOKOLL > Verlauf (wer hat was getan) — la ligne existe").toBeTruthy();
    expect(zelle(e.vorher)).toBe("12");
    expect(zelle(e.nachher)).toBe("10");
    expect(zelle(e.vorher), "une ligne qui dit « 12 → 12 » affirme qu'il ne s'est rien passé")
      .not.toBe(zelle(e.nachher));
    expect(aktionLabel("material_verlust"), "l'acte est nommé en clair, jamais la clé brute")
      .toBe("Material als verloren gemeldet");
  });

  it("③ bis LA TRACE DU SCHADEN dit ce qui a VRAIMENT bougé — le defekt, pas le Bestand (n°158)", async () => {
    const artId = await zwoelfStueck();
    await verlust(artId, 2);          // 12 → 10
    await schaden(artId, 1);          // patrimoine intact : la trace doit parler d'autre chose
    const liste = await verlaufListe();
    const e = liste.find((x) => x.aktion === "material_schaden");
    expect(e, "la ligne du Schaden existe").toBeTruthy();
    expect(zelle(e.vorher)).toBe("10 · defekt 0");
    expect(zelle(e.nachher)).toBe("10 · defekt 1");
    expect(zelle(e.vorher),
      "sans le `defekt`, la cellule aurait affiché « 10 → 10 » : une ligne qui nie son propre geste")
      .not.toBe(zelle(e.nachher));
    expect(aktionLabel("material_schaden")).toBe("Material beschädigt gemeldet");
  });

  it("③ ter LA RECHERCHE DE L'ÉCRAN retrouve les deux lignes par leur motif — le seul chemin praticable dans un journal de production", async () => {
    const artId = await zwoelfStueck();
    await verlust(artId, 2);
    await schaden(artId, 1);
    const liste = await verlaufListe();
    // `verlaufSuchen` est la recherche que la boîte « Suchen (Aktion, Grund,
    // Bezug) … » appelle (VerlaufView l.332) : elle lit `grund`, `vorher`,
    // `nachher` et `details`. Un rejeu qui tape le témoin la trouve.
    const trouve = verlaufSuchen(liste, { text: "P-KETTE-S43-KONF2" });
    expect(trouve.map((x) => x.aktion).sort())
      .toEqual(["material_schaden", "material_verlust"]);
    const parBereich = verlaufSuchen(liste, { bereich: "material", text: MOTIV });
    expect(parBereich, "le filtre de domaine « material » ne les perd pas").toHaveLength(1);
    expect(parBereich[0].details.wert, "la valeur écrite reste 2 × 148,50 €").toBe(297);
  });
});
