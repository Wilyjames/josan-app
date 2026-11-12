// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 05) — LE MIROIR DU MITARBEITER :
//  « toutes les Istzeiten d'un Mitarbeiter se REFLÈTENT dans son compte,
//  et toute CORRECTION s'y voit : la valeur corrigée ET le fait de la
//  correction. RIEN n'attend un OK. » (volet 3 du chantier ISTZEITEN)
//
//  Ce banc tient le reflet PUR (`spiegelFuer`, modules/zeitbefund/spiegel.js)
//  que l'écran « Stunden » du Mitarbeiter consomme :
//   ① sans relevé : le plan, dit comme tel (istZeit=false, pas de badge) ;
//   ② relevé « ok » : la valeur réelle, marquée istZeit — LA MÊME que la paie ;
//   ③ relevé « offen » (wird geprüft) : le plan tient — le miroir dit les
//      minutes que la paie retient, jamais une 2e vérité ;
//   ④ décompte du Lohn-Manager : la valeur corrigée s'affiche AUSSITÔT
//      (aucun OK du Mitarbeiter n'est attendu — règle dite trois fois),
//      et le FAIT de la correction voyage avec (kategorie, texte) ;
//   ⑤ carte absente (vague de chargement) : le plan tient lieu de reflet et
//      `gemessen:false` le DIT — jamais un faux « rien n'est corrigé ».
//
//  Les écritures passent par les PORTES (zeitbefundRepository), jamais par le
//  magasin nu : un miroir mesuré sur un sidecar écrit à la main validerait
//  une forme que la maison n'écrit pas.
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « SPIEGEL-PRÜFSTAND », semaine du 02.11.2026.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { lohnVoll, normSd, statusWirkung } from "../../../lib/lohn.js";
import { eKey } from "../adapter.js";
import { befundKarte } from "../leser.js";
import { zeitbefundRepository } from "../repository.js";
import { spiegelFuer } from "../spiegel.js";

const TAG = "02.11-08.11.26";
const MONTAG_D = new Date(2026, 10, 2).toISOString();
const MONTAG = "2026-11-02";
const MILO = "Milo Spiegelmann";
const MA_ID = "ma-sim5-spiegel";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);

function woche() {
  const b = emptyBlock();
  b.titles[0] = "SPIEGEL-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-14:00",
    kunde: "Kunde Spiegel (erfunden)", anr: "A-SP-0001" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 0 ? "100 SI" : "",
    gemeldet: d === 0 ? MILO : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const WOCHE = woche();
const SID = WOCHE.blocks[0].days[0].sid;

/** L'Einsatz comme l'écran du Mitarbeiter le déplie (plan : 7 h = 420 min). */
const EINSATZ = { name: MILO, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
  sid: SID, monday: MONTAG_D, von: "07:00", bis: "14:00", net: 420,
  status: "geplant", funktion: "100 SI", wirk: statusWirkung(""),
  date: new Date(Date.UTC(2026, 10, 2)) };

const SD = normSd({
  mitarbeiter: [{ id: MA_ID, name: MILO, vertrag: "vollzeit_168" }],
  loehne: { [MA_ID]: { std: 20 } },
  zuschlaege: { regeln: [], feiertage: [] },
});

const karteJetzt = async () => befundKarte({
  anwesen: await sGet("state:anwesen", {}), ist: await sGet("state:ist", {}),
  durchfuehrung: {}, antraege: [], conf: {},
  zusatz: await sGet("state:zeitbefunde", {}),
});

const lohnbuero = () => setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });

const istMelden = (abgleich) => zeitbefundRepository.istSetzen({
  sid: SID, tag: MONTAG, person: { name: MILO }, ort: ORT,
  von: "07:00", bis: "15:30", abgleich,
  akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("le miroir du Mitarbeiter (ordre du 22.10, 15 h 05 — volet 3)", () => {
  it("① sans relevé : le plan, dit comme tel — aucun badge inventé", async () => {
    const sp = spiegelFuer(EINSATZ, await karteJetzt());
    expect(sp.echt).toBe(420);
    expect(sp.istZeit).toBe(false);
    expect(sp.abrechnung).toBe(null);
    expect(sp.gemessen).toBe(true);
  });

  it("② relevé « ok » : la valeur réelle — LA MÊME minute que la paie", async () => {
    lohnbuero();
    await istMelden("ok");
    const karte = await karteJetzt();
    const sp = spiegelFuer(EINSATZ, karte);
    // 07:00–15:30 = 8 h 30 brut − 30 min Pause (Pausenregel ab 5 h) = 480 net
    expect(sp.echt, "le NET du relevé, Pausenregel comprise").toBe(480);
    expect(sp.istZeit).toBe(true);
    expect(sp.von).toBe("07:00"); expect(sp.bis).toBe("15:30");
    // la paie retient la même minute — un miroir n'a pas de 2e arbitre
    const L = lohnVoll(SD, EINSATZ, EINSATZ.date, karte.istFuer(EINSATZ));
    expect(L.net).toBe(sp.echt);
  });

  it("③ relevé « offen » : le plan tient — le miroir dit ce que la paie retient", async () => {
    lohnbuero();
    await istMelden("offen");
    const karte = await karteJetzt();
    const sp = spiegelFuer(EINSATZ, karte);
    expect(sp.echt).toBe(420);
    expect(sp.istZeit).toBe(false);
    expect(lohnVoll(SD, EINSATZ, EINSATZ.date, karte.istFuer(EINSATZ)).net).toBe(420);
  });

  it("④ le décompte du Lohn-Manager s'affiche AUSSITÔT — valeur corrigée + fait de la correction, rien n'attend un OK", async () => {
    lohnbuero();
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: MILO, maId: MA_ID }, ort: ORT, minuten: 480,
      kategorie: "schicht_vor_ort_geaendert",
      text: "Vor Ort eine Stunde länger, Sperrung der Nachbargleise",
      vorschlagMinuten: 420, satzCentProStunde: 2000,
      akteur: "Lohn (erfunden)", rolle: "lohn" });
    // AUCUN geste du Mitarbeiter entre l'écriture et la lecture.
    const karte = await karteJetzt();
    const sp = spiegelFuer(EINSATZ, karte);
    expect(sp.echt, "la valeur corrigée").toBe(480);
    expect(sp.abrechnung, "le fait de la correction voyage avec").not.toBe(null);
    expect(sp.abrechnung.minuten).toBe(480);
    expect(sp.abrechnung.kategorie).toBe("schicht_vor_ort_geaendert");
    expect(sp.abrechnung.text).toMatch(/Sperrung/);
    // et la paie dit la même minute
    expect(lohnVoll(SD, EINSATZ, EINSATZ.date, karte.istFuer(EINSATZ)).net).toBe(480);
  });

  it("⑤ carte absente (vague de chargement) : le plan tient lieu de reflet, et gemessen le DIT", () => {
    const sp = spiegelFuer(EINSATZ, null);
    expect(sp.echt).toBe(420);
    expect(sp.istZeit).toBe(false);
    expect(sp.abrechnung).toBe(null);
    expect(sp.gemessen, "« pas mesuré », jamais « rien »").toBe(false);
  });
});
