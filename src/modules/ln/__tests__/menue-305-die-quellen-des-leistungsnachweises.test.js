// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LES SOURCES DU
//  LEISTUNGSNACHWEIS POUR LA PASTILLE « ln » DU MENU.
//
//  Wilfrid : « les menus c est incomplet..les notifications st manquantes ».
//  La coque ne posait que `lnFehlt` ; huit sources des règles `ln_*` s'y
//  taisaient, dont une (`lnKorrekturAngefordert`) n'avait d'écrivain nulle
//  part.
//
//  DEUX ÉTAGES.
//    UNITÉ  la demande de correction ouverte (qui la ferme, qui ne la ferme
//           pas), la garde de l'escalade, et le combinateur du menu qui
//           recopie le Postfach sans le recompter.
//    CHAÎNE la vraie porte de l'ablage : une demande du terrain allume la
//           pastille, l'acceptation du manager l'éteint, et la file dit
//           « erledigt », pas « unklar ».
//
//  UN BANC N'EST PAS UN NAVIGATEUR : la pastille dessinée se mesure ailleurs.
//  DONNÉES INVENTÉES : « Musterstadt Hbf », « Erika Muster », « Frida Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../../lib/dokument/ablage.js";
import {
  zaehlerFuerMenue, entscheidungenFuer, entscheidungAbgleich, ABSCHLUSS,
} from "../../../lib/entscheidungen.js";
import { weltFuerKoordination, unbekannteQuellen } from "../../koordination/sichten.js";
import { eskalierteLn } from "../management.js";
import { LN_ESKALATION_SCHWELLE } from "../managementRepository.js";
import {
  lnKorrekturAngefordertQuelle, offeneKorrekturenZumManager, lnAbgelehntQuelle,
  lnMenueQuellen, LN_MENUE_QUELLEN, KORREKTUR_ZUM_MANAGER,
} from "../menueQuellen.js";

const ORT = "Musterstadt Hbf";
const T = (h) => `2026-10-01T${String(h).padStart(2, "0")}:00:00.000Z`;

const korrektur = (art, h, extra = {}) => ({
  art: "korrektur_angefordert", am: T(h), von: "Erika Muster", version: 1,
  grund: "Beginn stimmt nicht", anfrageArt: art, zellen: null, ...extra,
});
const annahme = (h, version = 1) => ({
  art: "angenommen", am: T(h), von: "Frida Muster", version, grund: "", beweise: ["rueckgabe:f-1"],
});
const dok = (extra = {}) => ({
  id: "dok-1", wurzel: "dok-1", version: 1, vorlage: "LNW-PAPIER", zustand: "zurueck",
  baustelle: ORT, rueckgabe: { dateiId: "f-1" }, entscheidungen: [], ...extra,
});

// ============================================================
describe("UNITÉ · la demande de correction ouverte", () => {
  it("non lue n'est pas vide : `undefined` et `null` rendent `null`, une liste vide rend `[]`", () => {
    expect(lnKorrekturAngefordertQuelle(undefined)).toBeNull();
    expect(lnKorrekturAngefordertQuelle(null)).toBeNull();
    expect(lnKorrekturAngefordertQuelle({})).toBeNull();
    expect(lnKorrekturAngefordertQuelle([])).toEqual([]);
  });

  it("le terrain et le client demandent au manager ; le manager et le papier n'ouvrent rien ici", () => {
    expect(KORREKTUR_ZUM_MANAGER).toEqual(["feld", "kunde"]);
    const q = lnKorrekturAngefordertQuelle([
      dok({ id: "a", entscheidungen: [korrektur("feld", 8)] }),
      dok({ id: "b", entscheidungen: [korrektur("kunde", 9)] }),
      dok({ id: "c", entscheidungen: [korrektur("manager", 9)] }),
      dok({ id: "d", entscheidungen: [korrektur("papier", 9)] }),
    ]);
    expect(q.map((x) => x.id)).toEqual(["a", "b"]);
    expect(q[0]).toMatchObject({ title: ORT, baustelle: ORT, autor: "Erika Muster", zeit: T(8),
      grund: "Beginn stimmt nicht", anfragen: 1, arten: ["feld"] });
  });

  it("une acceptation APRÈS la demande la ferme ; une acceptation d'AVANT ne la ferme pas", () => {
    expect(lnKorrekturAngefordertQuelle([dok({ entscheidungen: [korrektur("feld", 8), annahme(9)] })])).toEqual([]);
    expect(lnKorrekturAngefordertQuelle([dok({ entscheidungen: [annahme(7), korrektur("feld", 8)] })]))
      .toHaveLength(1);
  });

  it("une demande d'une autre version ne concerne pas celle-ci", () => {
    const d = dok({ version: 2, entscheidungen: [korrektur("feld", 8, { version: 1 })] });
    expect(offeneKorrekturenZumManager(d)).toEqual([]);
    expect(lnKorrekturAngefordertQuelle([d])).toEqual([]);
  });

  it("une version qui a sa suite, ou un document archivé, ne laisse aucune tâche que personne ne peut finir", () => {
    const v1 = dok({ entscheidungen: [korrektur("feld", 8)] });
    const v2 = dok({ id: "dok-2", wurzel: "dok-1", vorgaenger: "dok-1", version: 2, zustand: "entwurf" });
    expect(lnKorrekturAngefordertQuelle([v1, v2])).toEqual([]);
    expect(lnKorrekturAngefordertQuelle([dok({ zustand: "archiviert", entscheidungen: [korrektur("feld", 8)] })]))
      .toEqual([]);
  });

  it("une Checkliste n'est pas un Leistungsnachweis", () => {
    expect(lnKorrekturAngefordertQuelle([dok({ vorlage: "CHECKLISTE", entscheidungen: [korrektur("feld", 8)] })]))
      .toEqual([]);
  });

  it("deux demandes ouvertes d'un même document font UNE décision, qui les compte", () => {
    const q = lnKorrekturAngefordertQuelle([dok({ entscheidungen: [korrektur("feld", 8), korrektur("kunde", 10)] })]);
    expect(q).toHaveLength(1);
    expect(q[0]).toMatchObject({ anfragen: 2, arten: ["feld", "kunde"], zeit: T(10) });
  });
});

describe("UNITÉ · l'escalade des refus, sous sa garde", () => {
  const lnState = {
    "W41|0|2": { st: "abgelehnt", anzahlAblehnungen: 2, motiv: "unleserlich", wer: "Frida Muster" },
    "W41|0|3": { st: "abgelehnt", anzahlAblehnungen: 1 },
  };
  it("un magasin non lu, ou un seuil inconnu, n'est pas « aucune escalade »", () => {
    expect(lnAbgelehntQuelle(null, 2)).toBeNull();
    expect(lnAbgelehntQuelle(undefined, 2)).toBeNull();
    expect(lnAbgelehntQuelle([], 2)).toBeNull();
    expect(lnAbgelehntQuelle(lnState, null)).toBeNull();
    expect(lnAbgelehntQuelle(lnState, 0)).toBeNull();
  });
  it("lu, il rend EXACTEMENT ce que les deux cockpits rendent (même fonction, même seuil)", () => {
    expect(lnAbgelehntQuelle(lnState, LN_ESKALATION_SCHWELLE))
      .toEqual(eskalierteLn(lnState, LN_ESKALATION_SCHWELLE));
    expect(lnAbgelehntQuelle(lnState, LN_ESKALATION_SCHWELLE)).toHaveLength(1);
    expect(lnAbgelehntQuelle({}, LN_ESKALATION_SCHWELLE)).toEqual([]);
  });
});

describe("UNITÉ · le combinateur du menu recopie le Postfach, il ne le recompte pas", () => {
  it("rien de lu : huit clés `undefined`, et le monde les laisse absentes", () => {
    const q = lnMenueQuellen({ postfach: null, dokumente: undefined, lnState: null, schwelle: 2 });
    expect(Object.keys(q).sort()).toEqual([...LN_MENUE_QUELLEN].sort());
    for (const k of LN_MENUE_QUELLEN) expect(q[k], k).toBeUndefined();
    expect(Object.keys(weltFuerKoordination(q))).toEqual([]);
  });

  it("un `null` du Postfach devient une absence, une liste passe TELLE QUELLE (même objet)", () => {
    const liste = [{ id: "dos-1", name: ORT }];
    const q = lnMenueQuellen({
      postfach: { lnScanOhneZuordnung: liste, lnLeistungOhneNachweis: null, lnRuecklaufZuPruefen: [] },
      dokumente: [], lnState: {}, schwelle: 2,
    });
    expect(q.lnScanOhneZuordnung).toBe(liste);
    expect(q.lnLeistungOhneNachweis).toBeUndefined();
    expect(q.lnRuecklaufZuPruefen).toEqual([]);
    expect(q.lnFreigabeOhneEmpfaenger).toBeUndefined();
    expect(q.lnKorrekturAngefordert).toEqual([]);
    expect(q.lnAbgelehnt2x).toEqual([]);
    // `lnFehlt` reste à la coque : un seul écrivain par clé.
    expect(Object.prototype.hasOwnProperty.call(q, "lnFehlt")).toBe(false);
  });

  it("chaque clé rendue est une source qu'une règle lit (aucune faute de nom)", () => {
    const q = lnMenueQuellen({ postfach: {}, dokumente: [], lnState: {}, schwelle: 2 });
    expect(unbekannteQuellen(weltFuerKoordination(q))).toEqual([]);
  });

  it("la pastille « ln » compte les cas lus, et un menu rien-lu ne dit pas zéro", () => {
    const leer = weltFuerKoordination({ jetzt: T(12) });
    expect(zaehlerFuerMenue("lnb", leer).ln).toBeNull();
    const w = weltFuerKoordination({
      jetzt: T(12),
      ...lnMenueQuellen({
        postfach: { lnScanOhneZuordnung: [{ id: "dos-1", name: ORT }] },
        dokumente: [dok({ entscheidungen: [korrektur("feld", 8)] })],
        lnState: {}, schwelle: 2,
      }),
    });
    // Un scan sans Zuordnung + une demande de correction : deux cas.
    expect(zaehlerFuerMenue("lnb", w).ln).toBe(2);
  });
});

// ============================================================
//  ÉTAGE 2 · CHAÎNE : la vraie porte, le vrai magasin.
// ============================================================
describe("CHAÎNE · la demande du terrain allume la pastille, l'acceptation l'éteint", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  const weltAus = async (jetzt) => weltFuerKoordination({
    jetzt,
    ...lnMenueQuellen({ postfach: null, dokumente: await dokumentAblage.liste(), lnState: {}, schwelle: LN_ESKALATION_SCHWELLE }),
  });
  const korrekturFakten = (w) => entscheidungenFuer("lnb", w)
    .filter((e) => e.regel === "ln_korrektur_angefordert" && !e.nichtGemessen);

  it("de la porte `korrekturAnfordern` à la pastille, puis de `akzeptieren` à « erledigt »", async () => {
    // QCM K10.3b (Inhaber, 30.10.2026) : rattaché (chantier ET période), sinon « Annehmen » refuse.
    await sSet(DOKUMENTE_KEY, [dok({ zeitraum: { von: "2026-10-05", bis: "2026-10-11" } })]);
    let w = await weltAus(T(7));
    expect(korrekturFakten(w)).toEqual([]);
    // Les autres sources « ln » ne sont pas posées par ce banc : la pastille
    // se tait (`null`), elle n'annonce pas zéro.
    expect(zaehlerFuerMenue("lnb", w).ln).toBeNull();

    // LE TERRAIN : « Angaben stimmen nicht ». Une personne, un motif.
    setVerlaufAkteur({ name: "Erika Muster", drole: "mitarbeiter" });
    const r = await dokumentAblage.korrekturAnfordern("dok-1", { von: "Erika Muster", art: "feld", grund: "Beginn stimmt nicht" });
    expect(r.refus).toBeUndefined();
    expect(r.aufgabe).toBe(true);

    w = await weltAus(T(8));
    const offen = korrekturFakten(w);
    expect(offen).toHaveLength(1);
    expect(offen[0].id).toBe("ln_korrektur_angefordert:dok-1");
    expect(offen[0].beleg.autor).toBe("Erika Muster");
    expect(zaehlerFuerMenue("lnb", w).ln).toBe(1);

    // LE MANAGER ACCEPTE la version : c'est la décision qui ferme la demande.
    setVerlaufAkteur({ name: "Frida Muster", drole: "lnb" });
    const a = await dokumentAblage.akzeptieren("dok-1", { von: "Frida Muster" });
    expect(a.refus).toBeUndefined();

    w = await weltAus(T(9));
    expect(korrekturFakten(w)).toEqual([]);
    // La source a RÉPONDU : le fait disparu est « erledigt », pas « unklar ».
    expect(entscheidungAbgleich(["ln_korrektur_angefordert:dok-1"], w))
      .toEqual({ "ln_korrektur_angefordert:dok-1": ABSCHLUSS.ERLEDIGT });
  });

  it("le choix du papier, passé par la même porte, n'allume rien", async () => {
    await sSet(DOKUMENTE_KEY, [dok()]);
    setVerlaufAkteur({ name: "Erika Muster", drole: "mitarbeiter" });
    const r = await dokumentAblage.korrekturAnfordern("dok-1", { von: "Erika Muster", art: "papier", grund: "Unterschrift auf Papier" });
    expect(r.refus).toBeUndefined();
    expect(r.aufgabe).toBe(false);
    expect(korrekturFakten(await weltAus(T(8)))).toEqual([]);
  });
});
