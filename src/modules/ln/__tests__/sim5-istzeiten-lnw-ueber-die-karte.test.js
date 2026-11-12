// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 05) — CENTRALISER (volet 1) :
//  « rassemble TOUTES les Istzeiten dans UNE source de vérité, et tous les
//  lecteurs s'y branchent ». La paie lit déjà par la carte des Befunds
//  (App.jsx:2499). Le LN, lui, ne recevait que le magasin brut `ist` :
//  `lnwVorbereiten` ignorait la carte, donc le décompte du Lohn-Manager
//  (update 16, « le décompte commande ... la feuille LNW ... par
//  construction », leser.js) n'atteignait JAMAIS le Leistungsnachweis.
//
//  Ce banc tient le branchement :
//   ① un relevé « ok » écrit PAR LA PORTE atteint la feuille via `befund`
//      seul (sans magasin brut) : heures réelles, plus de marque « geplant » ;
//   ② un décompte du Lohn-Manager atteint la feuille : la ligne n'est plus
//      « geplant » (la décision a remplacé la proposition) ;
//   ③ le chemin d'hier (magasin brut `ist` seul) ne bouge pas d'un octet.
//
//  DONNÉES INVENTÉES : « Muster Bahn Nord GmbH », « Milo Spiegelmann »,
//  semaine du 02.11.2026.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { PAUSE_DEF, setPausenregel } from "../../../lib/lohn.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LNW_FWD, AUSFALL_NACH_STATUS, normKunde } from "../../../lib/kunden.js";
import { lnwVorbereiten } from "../../../lib/lnw.js";
import { eKey } from "../../zeitbefund/adapter.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { zeitbefundRepository } from "../../zeitbefund/repository.js";

const TAG = "02.11-08.11.26";
const MONTAG = "2026-11-02";
const MILO = "Milo Spiegelmann";
const MA_ID = "ma-sim5-lnw";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const SID = emptyBlock().days[0].sid;

const KUNDE = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD, lnwMitIstzeiten: true, /* 26.10.2026 — le LN suit le Wochenplan ; ce banc mesure la liaison à l'Ist, qui ne vit plus que sous le réglage du Kunde `lnwMitIstzeiten`. */
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const KOPF = { auftraggeber: "Muster Bahn Nord GmbH",
  baustelle: "SPIEGEL-PRÜFSTAND", anr: "A-SP-0001" };

/** L'Einsatz comme la préparation LNW le reçoit (datum en chaîne). */
const EINSAETZE = [{ id: K, weekTag: TAG, block: 0, tag: 0, pi: 0, sid: SID,
  datum: MONTAG, name: MILO, funktion: "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:00", status: "" }];

const karteJetzt = async () => befundKarte({
  anwesen: await sGet("state:anwesen", {}), ist: await sGet("state:ist", {}),
  durchfuehrung: {}, antraege: [], conf: {},
  zusatz: await sGet("state:zeitbefunde", {}),
});
const lohnbuero = () => setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  setPausenregel(PAUSE_DEF());
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const ersteZeile = (r) => {
  expect(r.vorbereitungen.length, "une préparation").toBe(1);
  const z = r.vorbereitungen[0].zeilen.find((x) => x.name === MILO);
  expect(z, "la ligne de Milo").toBeTruthy();
  return z;
};

describe("le LNW se branche sur la carte des Befunds (ordre du 22.10, volet 1)", () => {
  it("① un relevé « ok » écrit par la porte atteint la feuille via `befund` seul", async () => {
    lohnbuero();
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
      person: { name: MILO }, ort: ORT, von: "07:00", bis: "15:30",
      abgleich: "ok", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    const z = ersteZeile(lnwVorbereiten({ kunde: KUNDE, einsaetze: EINSAETZE,
      befund: await karteJetzt(), kopf: KOPF }));
    expect(z.von, "l'heure RÉELLE, pas le plan").toBe("07:00");
    expect(z.bis).toBe("15:30");
    expect(z.geplant, "plus de marque « geplant » : l'heure est tranchée").toBeFalsy();
  });

  it("② le décompte du Lohn-Manager atteint la feuille — la décision remplace la proposition", async () => {
    lohnbuero();
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: MILO, maId: MA_ID }, ort: ORT, minuten: 480,
      kategorie: "schicht_vor_ort_geaendert",
      text: "Vor Ort eine Stunde länger, Sperrung der Nachbargleise",
      vorschlagMinuten: 420, satzCentProStunde: 2000,
      akteur: "Lohn (erfunden)", rolle: "lohn" });
    const z = ersteZeile(lnwVorbereiten({ kunde: KUNDE, einsaetze: EINSAETZE,
      befund: await karteJetzt(), kopf: KOPF }));
    // le décompte porte des MINUTES, pas une plage : les bornes restent celles
    // de la proposition (ici le plan), mais la ligne n'est PLUS « geplant ».
    expect(z.geplant, "la décision du Lohn-Manager a atteint le papier").toBeFalsy();
  });

  it("③ le chemin d'hier (magasin brut `ist` seul) ne bouge pas", () => {
    const ist = { [K]: { st: "ok", von: "07:00", bis: "15:30" } };
    const z = ersteZeile(lnwVorbereiten({ kunde: KUNDE, einsaetze: EINSAETZE,
      ist, kopf: KOPF }));
    expect(z.von).toBe("07:00"); expect(z.bis).toBe("15:30");
    expect(z.geplant).toBeFalsy();
    // et sans rien : le plan, MARQUÉ geplant — les deux cas sont légitimes,
    // les confondre ne l'est pas (lnw.js, Z3).
    const z0 = ersteZeile(lnwVorbereiten({ kunde: KUNDE, einsaetze: EINSAETZE, kopf: KOPF }));
    expect(z0.von).toBe("07:00"); expect(z0.bis).toBe("15:00");
    expect(z0.geplant).toBe(true);
  });
});
