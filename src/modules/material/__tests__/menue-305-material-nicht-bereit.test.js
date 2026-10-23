// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LA SOURCE
//  `materialNichtBereit` POUR LA PASTILLE « material » DU MENU.
//
//  La règle `material_nicht_bereit` lisait un repli que personne n'écrivait,
//  et la coque du menu ne posait aucune de ses deux sources.
//
//  DEUX ÉTAGES.
//    UNITÉ  la pénurie du plan (`materialEngpass`, la même population que
//           l'alerte de l'écran Material) et les signalements « nicht
//           erhalten », dans UNE source ; `null` dès qu'une lecture manque.
//    CHAÎNE le vrai magasin du Material : le plan demande plus que le Lager,
//           la pastille s'allume ; le Lager est complété, elle s'éteint et la
//           file dit « erledigt » ; un signalement de la voie s'y ajoute avec
//           l'identifiant que la Sakra-Mappe lui donne déjà.
//
//  DONNÉES INVENTÉES : « Musterleuchte P-305 », « Bf Muster », « Erika Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { materialRepository } from "../repository.js";
import { materialEngpass } from "../logic.js";
import { materialNichtBereitQuelle, materialNichtErhaltenQuelle } from "../nichterhalten.js";
import { zaehlerFuerMenue, entscheidungenFuer, entscheidungAbgleich, ABSCHLUSS } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination, unbekannteQuellen } from "../../koordination/sichten.js";
import { ABSCHLUSS_BEDINGUNG } from "../../../lib/kompass.js";

const ARTIKEL = "Musterleuchte P-305";
const ORT = "Bf Muster";
const NOW = new Date("2026-10-12T00:00:00");
const plan = (menge = "8") => [{ tag: "x", monday: "2026-10-12",
  blocks: [{ titles: [ORT, "", "", "", "", "", ""],
    days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}],
    mat: [{ tag: 0, name: ARTIKEL, menge, status: "auf Baustelle" }] }] }];
const inv = (bestand) => [{ id: "inv-p305", name: ARTIKEL, bestand, mindest: 0, kategorie: "werkzeug" }];

describe("UNITÉ · ce qui n'est pas prêt, et ce qui n'a pas été lu", () => {
  it("une lecture qui manque rend `null`, jamais une liste vide", () => {
    const ok = { inventar: inv(4), bewegungen: [], nichtErhalten: [], weeks: plan(), now: NOW };
    expect(materialNichtBereitQuelle(ok)).not.toBeNull();
    expect(materialNichtBereitQuelle()).toBeNull();
    expect(materialNichtBereitQuelle({ ...ok, inventar: undefined })).toBeNull();
    expect(materialNichtBereitQuelle({ ...ok, bewegungen: null })).toBeNull();
    expect(materialNichtBereitQuelle({ ...ok, nichtErhalten: null })).toBeNull();
    expect(materialNichtBereitQuelle({ ...ok, weeks: null })).toBeNull();
    // Aucune horloge implicite : sans instant, rien n'est mesuré.
    expect(materialNichtBereitQuelle({ ...ok, now: undefined })).toBeNull();
    expect(materialNichtBereitQuelle({ ...ok, now: new Date("x") })).toBeNull();
  });

  it("la pénurie du plan est celle de l'écran Material, objet pour objet", () => {
    const q = materialNichtBereitQuelle({ inventar: inv(4), bewegungen: [], nichtErhalten: [], weeks: plan(), now: NOW });
    const eng = materialEngpass(inv(4), [], plan(), { now: NOW });
    expect(q).toHaveLength(eng.length);
    expect(q).toHaveLength(1);
    expect(q[0]).toMatchObject({ title: ARTIKEL, baustelle: ORT, tag: "2026-10-12",
      id: "engpass|musterleuchte p-305|bf muster" });
    // Le Lager couvre : plus rien à dire, et c'est une réponse LUE.
    expect(materialNichtBereitQuelle({ inventar: inv(10), bewegungen: [], nichtErhalten: [], weeks: plan(), now: NOW }))
      .toEqual([]);
  });

  it("un signalement de la voie garde l'identifiant que `materialNichtErhaltenQuelle` lui donne", () => {
    const meldung = { id: "m-1", weekTag: "2026-W42", block: "0", tag: "0", datum: "2026-10-12",
      baustelle: ORT, artikel: ARTIKEL, artikelId: "inv-p305", person: "Erika Muster",
      eigentum: "josan", gemeldetAm: "2026-10-12T05:00:00.000Z", gemeldetVon: "Erika Muster",
      schluessel: "2026-W42|0|0#inv-p305", zurueckgezogen: false };
    const q = materialNichtBereitQuelle({ inventar: inv(10), bewegungen: [], nichtErhalten: [meldung], weeks: plan(), now: NOW });
    expect(q).toEqual(materialNichtErhaltenQuelle([meldung], []));
    expect(q).toHaveLength(1);
  });

  it("la pastille « material » compte les cas ; lue et vide, elle n'a pas de pastille", () => {
    const w = weltFuerKoordination({ jetzt: "2026-10-12T06:00:00.000Z",
      materialNichtBereit: materialNichtBereitQuelle({ inventar: inv(4), bewegungen: [], nichtErhalten: [], weeks: plan(), now: NOW }) });
    expect(unbekannteQuellen(w)).toEqual([]);
    expect(zaehlerFuerMenue("material", w).material).toBe(1);
    const leer = weltFuerKoordination({ jetzt: "2026-10-12T06:00:00.000Z",
      materialNichtBereit: materialNichtBereitQuelle({ inventar: inv(10), bewegungen: [], nichtErhalten: [], weeks: plan(), now: NOW }) });
    expect(zaehlerFuerMenue("material", leer).material).toBeUndefined();
  });

  it("la condition de clôture nomme les DEUX populations", () => {
    expect(ABSCHLUSS_BEDINGUNG.material_nicht_bereit).toContain("nach der Meldung");
    expect(ABSCHLUSS_BEDINGUNG.material_nicht_bereit).toContain("Engpass aus dem Plan");
  });
});

describe("CHAÎNE · le vrai magasin du Material jusqu'à la pastille", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    setVerlaufAkteur({ name: "Theo Muster", drole: "material" });
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  const weltAus = async () => {
    const d = await materialRepository.uebersicht();
    return weltFuerKoordination({ jetzt: "2026-10-12T06:00:00.000Z",
      materialNichtBereit: materialNichtBereitQuelle({ inventar: d.inventar, bewegungen: d.bewegungen,
        nichtErhalten: d.nichtErhalten, weeks: plan(), now: NOW }) });
  };
  const fakten = (w) => entscheidungenFuer("material", w)
    .filter((e) => e.regel === "material_nicht_bereit" && !e.nichtGemessen);

  it("le plan dépasse le Lager, la pastille s'allume ; le Lager complété l'éteint, « erledigt »", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "inv-p305", name: ARTIKEL,
      kategorie: "werkzeug", einheit: "Stück", bestand: 4, mindest: 0, preis: 10 });
    let w = await weltAus();
    expect(fakten(w).map((e) => e.id)).toEqual(["material_nicht_bereit:engpass|musterleuchte p-305|bf muster"]);
    expect(zaehlerFuerMenue("material", w).material).toBe(1);

    await materialRepository.inventarFeld("inv-p305", "bestand", 10);
    w = await weltAus();
    expect(fakten(w)).toEqual([]);
    const id = "material_nicht_bereit:engpass|musterleuchte p-305|bf muster";
    expect(entscheidungAbgleich([id], w)).toEqual({ [id]: ABSCHLUSS.ERLEDIGT });
  });

  it("un « nicht erhalten » de la voie s'ajoute au compte, sous la clé de la porte", async () => {
    await materialRepository.inventarSpeichern({ rolle: "material", id: "inv-p305", name: ARTIKEL,
      kategorie: "werkzeug", einheit: "Stück", bestand: 10, mindest: 0, preis: 10 });
    setVerlaufAkteur({ name: "Erika Muster", drole: "mitarbeiter" });
    const m = await materialRepository.nichtErhaltenMelden({
      weekTag: "2026-W42", block: "0", tag: "0", datum: "2026-10-12", beginn: "2026-10-12T05:00:00.000Z",
      baustelle: ORT, artikel: ARTIKEL, artikelId: "inv-p305", menge: 1, person: "Erika Muster",
      eigentum: "josan", firma: null, wer: "Erika Muster",
    });
    const w = await weltAus();
    expect(fakten(w).map((e) => e.id)).toEqual([`material_nicht_bereit:${m.schluessel}`]);
    expect(zaehlerFuerMenue("material", w).material).toBe(1);
  });
});
