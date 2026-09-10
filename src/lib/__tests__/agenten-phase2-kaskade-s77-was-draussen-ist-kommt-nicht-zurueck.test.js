// ============================================================
//  05.09.2026 · S77 — « Wenn eine Baustelle verschwindet ».
//  CE QUI EST DEHORS NE RENTRE PAS PARCE QU'ON A SUPPRIMÉ LE KASTEN.
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S77,
//  tableau d'impact, verbatim) :
//
//    | Material | 3 sorties → `Rückgabe fällig`, radar 7 jours armé |
//      Lager Hanau, radar | 3 lignes, échéance 21.09 |
//
//  et il range, tout aussi verbatim, parmi ses SIGNATURES D'ÉCHEC :
//  « le radar matériel ne s'arme pas ».
//
//  CE QUE LA CASCADE FAISAIT, et son propre commentaire le disait tout
//  haut : « Material/QR : … toutes les affectations, retours et décisions
//  radar du chantier disparaissent. Cela remet automatiquement les
//  quantités concernées au Lager dans tous les calculs dérivés. » Effacer
//  la SORTIE, c'est rendre l'article disponible au comptoir. Trois casques
//  physiquement posés sur un chantier annulé redevenaient, d'un clic, du
//  stock que le radar du Mindestbestand compte, que la valeur du stock
//  compte, et que le magasin peut ressortir demain à quelqu'un d'autre.
//
//  LA DOCTRINE QUI TRANCHE EXISTAIT DÉJÀ, écrite le 05.09 pour la cascade
//  de l'Austritt (S33, `material/repository.js#mitarbeiterEntfernt`) :
//  « RIEN ne se rend tout seul » — les sorties encore dehors sont MARQUÉES,
//  le stock ne bouge pas d'un gramme, aucun mouvement de retour n'est créé,
//  une DÉCISION humaine reste à prendre. Un homme qui part et un chantier
//  qui disparaît posent la même question ; ils reçoivent la même réponse.
//
//  CE QUI RESTE, EXACTEMENT : une POSITION (article × Baustelle) dont le
//  net est encore > 0. Une position soldée n'a plus d'objet et part avec le
//  chantier, comme avant — ⑤ le mesure. Wortlaut 40 (« suppression manuelle
//  = TOUT est exclu ») n'est pas contredit : ce qui survit n'appartient pas
//  au chantier, il appartient au LAGER et se trouve dehors.
// ============================================================
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, sGet, sSet, setDemo } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";
import { offeneRueckgaben, artikelStand, RUECKGABE_GRUND, ueberfaelligGrundLabel,
  RADAR_TAGE } from "../../modules/material/logic.js";

const ZIEL = "P-4102";          // Offenbach Süd, annulé par le client
const NACHBAR = "P-4101";
const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const weeks = () => [{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }];
const plan = () => baustellenLoeschplan(weeks(), { weekTag: "KW38", bi: 1, baustelle: ZIEL });

const ART = { id: "art-helm", name: "P-ART-HELM", kategorie: "psa", einheit: "Stück",
  bestand: 12, mindest: 4, preis: 24 };
// 11.09.2026 — le jour où les trois casques sont sortis (récit de S77).
const AUSGABE_TS = "2026-09-11T08:00:00.000Z";
const bew = (o) => ({ id: o.id, artikelId: ART.id, typ: o.typ, menge: o.menge,
  baustelle: o.baustelle, empfaenger: o.empfaenger || null, wer: o.wer || "Lager",
  ts: o.ts || AUSGABE_TS });

async function sol(bewegungen) {
  await sSet("state:material", { inventar: [ART], bewegungen,
    rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
}

describe("S77 · la suppression du Kasten n'efface pas le matériel qui est dehors", () => {
  // 10.09.2026 : la sortie est datée du 11.09 en dur ; sans horloge figée le
  // banc dépendait du jour où il tourne (vert jusqu'au 10.09 10 h, rouge après,
  // « alter » ayant rattrapé « entfallen »). La suppression se joue le 11.09 à
  // 11 h de Berlin, une heure après la sortie — le scénario du tableau S77.
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-09-11T09:00:00.000Z"), toFake: ["Date"] });
    setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  });
  afterEach(() => vi.useRealTimers());

  it("① LE ROUGE : trois sorties encore dehors SURVIVENT à la cascade", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" }),
      bew({ id: "m2", typ: "ausgabe", menge: 2, baustelle: NACHBAR, empfaenger: "Nina Brandt" }),
    ]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });
    const S = await sGet("state:material", {});
    expect(S.bewegungen.map((b) => b.id), "la ligne du chantier supprimé reste")
      .toEqual(["m1", "m2"]);
    const draussen = artikelStand(ART, S.bewegungen);
    expect(draussen.jeBaustelle[ZIEL], "trois casques, toujours dehors").toBe(3);
    expect(draussen.imLager, "12 − 3 − 2 : le Lager n'a rien gagné").toBe(7);
  });

  it("② …et elles sont MARQUÉES, jamais rebookées (doctrine S33)", async () => {
    await sol([bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" })]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Baustelle vom Kunden storniert" });
    const S = await sGet("state:material", {});
    const m = S.bewegungen[0];
    expect(m.baustelleEntfallen).toBe(true);
    expect(String(m.baustelleEntfallenAm).slice(0, 4), "la date du fait").toMatch(/^\d{4}$/);
    expect(m.baustelleEntfallenGrund).toBe("Baustelle vom Kunden storniert");
    expect(S.bewegungen.filter((b) => b.typ === "rueckgabe"),
      "signature d'échec : un retour inventé par la machine").toEqual([]);
    expect(m.menge, "la quantité n'est pas touchée").toBe(3);
  });

  it("③ LE RADAR S'ARME SEPT JOURS — l'échéance du tableau d'impact", async () => {
    await sol([bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" })]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "Storniert" });
    const S = await sGet("state:material", {});
    // Le jour même de la suppression : la position est vue, la dette est
    // nommée, mais rien n'est encore en retard — le magasin a sept jours.
    const amTag = new Date(S.bewegungen[0].baustelleEntfallenAm);
    const [heute] = offeneRueckgaben([ART], S.bewegungen, [], amTag, []);
    expect(heute.baustelle).toBe(ZIEL);
    expect(heute.menge).toBe(3);
    expect(heute.baustelleEntfallen, "le fait est porté par la ligne").toBe(true);
    expect(heute.entfallenFrist, "l'échéance est calculée, pas laissée à l'écran").toBeTruthy();
    expect(new Date(heute.entfallenFrist).getTime() - amTag.getTime(),
      `${RADAR_TAGE} jours calendaires`).toBe(RADAR_TAGE * 86400000);
    expect(heute.ueberfaellig, "pas encore en retard le jour même").toBe(false);
    // Huit jours plus tard : überfällig, et le motif se DIT.
    const spaeter = new Date(amTag.getTime() + 8 * 86400000);
    const [dann] = offeneRueckgaben([ART], S.bewegungen, [], spaeter, []);
    expect(dann.ueberfaellig, "c'est exactement « le radar s'arme »").toBe(true);
    expect(dann.grund).toBe(RUECKGABE_GRUND.entfallen);
    expect(ueberfaelligGrundLabel(dann.grund), "un écran qui alerte doit dire pourquoi")
      .toBe("Baustelle gelöscht — Rückgabe fällig");
  });

  it("④ signature d'échec, en négatif : sans les mouvements, RIEN ne s'arme", async () => {
    // La forme d'avant : la cascade avait tout effacé. `offeneRueckgaben`
    // n'a alors plus aucune position à voir, et le radar est muet — pendant
    // que trois casques dorment sur un chantier qui n'existe plus.
    const spaeter = new Date(Date.parse(AUSGABE_TS) + 40 * 86400000);
    expect(offeneRueckgaben([ART], [], [], spaeter, []),
      "un radar sans matière ne sonne jamais").toEqual([]);
  });

  it("⑤ une position SOLDÉE part avec le chantier, comme avant", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" }),
      bew({ id: "m1r", typ: "rueckgabe", menge: 3, baustelle: ZIEL, wer: "Kadir Yıldız",
        ts: "2026-09-12T16:00:00.000Z" }),
      bew({ id: "m2", typ: "ausgabe", menge: 2, baustelle: NACHBAR, empfaenger: "Nina Brandt" }),
    ]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina", grund: "Storniert" });
    const S = await sGet("state:material", {});
    expect(S.bewegungen.map((b) => b.id),
      "l'histoire est finie : elle s'en va avec son chantier").toEqual(["m2"]);
  });

  it("⑥ la position qui reste garde son HISTOIRE — sorties ET décharges", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 5, baustelle: ZIEL, empfaenger: "Kadir Yıldız" }),
      bew({ id: "m1r", typ: "rueckgabe", menge: 2, baustelle: ZIEL, wer: "Kadir Yıldız",
        ts: "2026-09-12T16:00:00.000Z" }),
    ]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina", grund: "Storniert" });
    const S = await sGet("state:material", {});
    expect(S.bewegungen.map((b) => b.id),
      "n'en garder qu'une moitié fausserait le net").toEqual(["m1", "m1r"]);
    expect(artikelStand(ART, S.bewegungen).jeBaustelle[ZIEL], "5 − 2").toBe(3);
  });

  it("⑦ ce qui n'est PAS un mouvement de matériel part comme avant", async () => {
    // Les sidecars anciens (lignes sans `typ`), les décisions de radar, les
    // audits d'une position soldée : le chantier les emporte. La correction
    // ne fabrique pas de survivants.
    await sSet("state:material", { inventar: [ART],
      bewegungen: [{ id: "alt", artikelId: ART.id, baustelle: ZIEL, menge: 4 },
        bew({ id: "m2", typ: "ausgabe", menge: 2, baustelle: NACHBAR })],
      rueckgaben: [{ id: "r1", artikelId: ART.id, baustelle: ZIEL }],
      vorschlagEntscheidungen: { [`rueckgabe|${ART.id}|p-4102`]: { st: "abgelehnt" } },
      audit: [{ id: "a1", aktion: "rueckgabe_akzeptiert", baustelle: ZIEL },
        { id: "a2", aktion: "bestand", baustelle: NACHBAR }] });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina", grund: "Storniert" });
    const S = await sGet("state:material", {});
    expect(S.bewegungen.map((b) => b.id), "une ligne sans `typ` n'est pas une sortie").toEqual(["m2"]);
    expect(S.rueckgaben).toEqual([]);
    expect(S.audit.map((a) => a.id)).toEqual(["a2"]);
    expect(Object.keys(S.vorschlagEntscheidungen)).toEqual([]);
  });

  it("⑧ le voisin ne bouge pas — ni marque, ni suppression", async () => {
    await sol([
      bew({ id: "m1", typ: "ausgabe", menge: 3, baustelle: ZIEL, empfaenger: "Kadir Yıldız" }),
      bew({ id: "m2", typ: "ausgabe", menge: 2, baustelle: NACHBAR, empfaenger: "Nina Brandt" }),
    ]);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina", grund: "Storniert" });
    const S = await sGet("state:material", {});
    const voisin = S.bewegungen.find((b) => b.id === "m2");
    expect(voisin.baustelleEntfallen, "sa ligne est vierge").toBeUndefined();
    const [ligne] = offeneRueckgaben([ART], [voisin], [], new Date(2026, 8, 30), []);
    expect(ligne.baustelleEntfallen).toBe(false);
    expect(ligne.grund, "40 jours plus tard il est vieux, pas entfallen")
      .toBe(RUECKGABE_GRUND.alter);
  });
});
