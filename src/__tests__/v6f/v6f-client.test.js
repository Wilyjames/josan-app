// ============================================================
//  V6.f (16.11.2026, DIAG, R9) — CÔTÉ CLIENT, carte ENTIÈRE (après V5b → après V6).
//  Aucune des 13 clés n'est lue par le serveur (SQL, edge) au gel 8b2c35a640 :
//  chaque geste se tranche ICI. Lecteur réel (_readFromFuerBank), pas de mock
//  de schalterAn. Monde : MEM de démonstration, DONNÉES INVENTÉES.
//  ① la carte : 13 clés posées, valeurs = V6-patch, rien d'autre ne bouge.
//  ② les 13 lecteurs : FAUX sous AVANT, VRAI sous APRÈS (aucun « an »/« ein » croisé).
//  ③ les gestes demandés par M6 : qui peut, qui ne peut plus, ce qui s'écrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DA, KARTEN, V6_KLEFS, V6_PATCH, clientKarte, MD5 } from "./_karte.js";
import { schalterAn } from "../../data/backendFlag.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuhrparkAbzugTuer, _fpAbzugGlockenRuhe } from "../../modules/fuhrpark/abzugTuer.js";
import { bussgeldAbzugAn, BUSSGELD_ABZUG_SCHALTER } from "../../modules/fuhrpark/bussgeld.js";
import { fuhrparkAbzugRepository, LOHNABZUG_FUHRPARK_KEY } from "../../modules/lohn/fuhrparkAbzug.js";
import { abzuegeJeMitarbeiter } from "../../modules/lohn/logic.js";
import { bueroRepository, BUERO_FREIGABE_TUEREN_SCHALTER } from "../../modules/lohn/buero.js";
import { LOHN_FREIGABE_KEY, FREIGEGEBEN, freigabeSchluessel, VMA_GESCHLOSSEN_SCHALTER, FREIGABE_LESEFEHLER_SCHALTER } from "../../modules/lohn/repository.js";
import { abschlussRepository, ERZWUNGEN_NOTIZ_SCHALTER, ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { abschlussPruefung, KONSTAT_PFLICHT_SCHALTER } from "../../modules/abschluss/logic.js";
import { aussendienstMonatSperre, aussendienstMonatssperreAn, AUSSENDIENST_MONATSSPERRE_SCHALTER } from "../../modules/lohn/components/nachweis/AussendienstKnopf.jsx";
import { lohnkostenBeimAbschlussAn, LOHNKOSTEN_BEIM_ABSCHLUSS_SCHALTER } from "../../modules/statistik/lohnkosten.js";
import { krankDfZuruecknehmenAn, KRANK_DF_ZURUECKNEHMEN_SCHALTER } from "../../modules/abwesenheit/krankDfSchalter.js";
import { AZK_LESEFEHLER_SPERRE_SCHALTER } from "../../modules/lohn/useAzkAuszahlung.js";
import { AZK_VORMONAT_FOLGEMONAT_SCHALTER } from "../../modules/lohn/azkVormonatGrund.js";
import { PRUEF_VERTRAG_VOLUMEN_SCHALTER } from "../../modules/lohn/pruefassistent.js";

const WARUM = "V6F_KARTEN absent (dossier des cartes cibles V5b.12/V6) : banc sauté, aucun vert inventé";
const AVANT = () => clientKarte(KARTEN.AVANT);
const APRES = () => clientKarte(KARTEN.APRES);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setVerlaufAkteur({ name: "Test", drole: "master" }); vi.restoreAllMocks(); });
afterEach(() => { clientKarte(null); setVerlaufAkteur(null); setDemo(false); });

describe.skipIf(!DA)(`V6.f · client, carte ENTIÈRE (${DA ? "" : WARUM})`, () => {
  it("① la carte : les fichiers sont ceux de M4 (AVANT 070b40f4bbfb, 815 clés ; APRÈS 828 clés)", () => {
    expect(MD5["V5b.12"]).toBe("070b40f4bbfb");
    expect(Object.keys(KARTEN.AVANT)).toHaveLength(815);
    expect(Object.keys(KARTEN.APRES)).toHaveLength(828);
  });

  it("① 13 clés posées = V6-patch (12 « an », 1 « ein ») ; aucune retirée ni changée", () => {
    expect(V6_KLEFS).toEqual(Object.keys(V6_PATCH).sort());
    for (const k of V6_KLEFS) { expect(KARTEN.AVANT[k], k).toBeUndefined(); expect(KARTEN.APRES[k], k).toBe(V6_PATCH[k]); }
    expect(Object.keys(KARTEN.AVANT).filter((k) => KARTEN.APRES[k] !== KARTEN.AVANT[k])).toEqual([]);
  });

  it("② les 13 lecteurs du gel : FAUX sous AVANT, VRAI sous APRÈS (chacun compare à la valeur POSÉE)", () => {
    const lies = () => ({
      [BUSSGELD_ABZUG_SCHALTER]: bussgeldAbzugAn(),
      [LOHNKOSTEN_BEIM_ABSCHLUSS_SCHALTER]: lohnkostenBeimAbschlussAn(),
      [KRANK_DF_ZURUECKNEHMEN_SCHALTER]: krankDfZuruecknehmenAn(),
      [AUSSENDIENST_MONATSSPERRE_SCHALTER]: aussendienstMonatssperreAn(),   // readFromKarte()[clé] === "ein"
      //  Les lecteurs privés (async, non exportés) appellent backendFlag.schalterAn(CLÉ) === true :
      ...Object.fromEntries([ERZWUNGEN_NOTIZ_SCHALTER, KONSTAT_PFLICHT_SCHALTER, BUERO_FREIGABE_TUEREN_SCHALTER, AZK_LESEFEHLER_SPERRE_SCHALTER,
        AZK_VORMONAT_FOLGEMONAT_SCHALTER, VMA_GESCHLOSSEN_SCHALTER, FREIGABE_LESEFEHLER_SCHALTER, PRUEF_VERTRAG_VOLUMEN_SCHALTER,
        "lohn:bulletin_bis_heute"].map((k) => [k, schalterAn(k) === true])),
    });
    AVANT(); const a = lies();
    APRES(); const b = lies();
    expect(Object.keys(b).sort()).toEqual(V6_KLEFS);
    expect(Object.values(a).every((x) => x === false), JSON.stringify(a)).toBe(true);
    expect(Object.values(b).every((x) => x === true), JSON.stringify(b)).toBe(true);
  });
});

// ---------- ③ fuhrpark:bussgeld_abzug (geste NEUF) ----------
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const A = { id: "ma-a", name: "Fahrer A" };
const TAG = "2026-11-03";
const PROT = [{ id: "p1", fahrzeugId: FZ.id, art: "uebernahme", maId: A.id, maName: A.name, ts: "2026-11-03T06:00:00.000Z" }];
const fpWelt = () => sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: PROT, ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
const bussgeld = () => fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00",
  beschreibung: "Geschwindigkeit", kosten: 115, dateiId: "file-bescheid", fname: "bescheid.pdf", fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });

describe.skipIf(!DA)("V6.f ③ fuhrpark:bussgeld_abzug — le Fuhrpark PROPOSE, le Lohn DÉCIDE", () => {
  it("AVANT : le type Bußgeld est refusé, la porte de retenue est fermée, rien n'est écrit", async () => {
    AVANT(); await fpWelt();
    await expect(bussgeld()).rejects.toThrow(/Ereignistyp/);
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: "x", betrag: 1 })).rejects.toThrow(/nicht eingeschaltet/);
    expect((await sGet("state:fuhrpark", null)).ereignisse).toEqual([]);
    expect(await sGet(LOHNABZUG_FUHRPARK_KEY, null)).toBeNull();
  });

  it("APRÈS : Fuhrpark écrit l'Ereignis + la proposition (state:fuhrpark), cloches au MA et à dispo:lohn ; un rôle sans « fuhrpark » ne propose pas", async () => {
    APRES(); await fpWelt();
    const gesendet = vi.spyOn(notificationsRepository, "sende");
    const e = await bussgeld();
    expect(e).toMatchObject({ typ: "bussgeld", fahrerMaId: A.id });
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11", rolle: "lohn" })).rejects.toThrow(/Fuhrpark/);
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11", bearbeiter: "Büro", rolle: "fuhrpark" }); await _fpAbzugGlockenRuhe();
    const ev = (await sGet("state:fuhrpark", null)).ereignisse.find((x) => x.id === e.id);
    expect(ev.abzug).toMatchObject({ status: "vorgeschlagen", betrag: 115 });
    const an = gesendet.mock.calls.map((c) => c[0]).filter((n) => n.typ === "fuhrpark_lohnabzug").map((n) => n.an).sort();
    expect(an).toEqual(["dispo:lohn", "ma:" + A.id]);
    //  proposé : rien dans la paie
    expect(abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() }).size).toBe(0);
  });

  it("APRÈS : seul le droit « Lohnabzüge » tranche ; la décision écrit state:lohnabzug_fuhrpark et entre dans la paie", async () => {
    APRES(); await fpWelt();
    const e = await bussgeld();
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11", rolle: "fuhrpark" });
    const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen;
    await expect(fuhrparkAbzugRepository.bestaetigen({ id: v.id, rolle: "fuhrpark" })).rejects.toThrow(/Lohnbuchhaltung/);
    expect(await sGet(LOHNABZUG_FUHRPARK_KEY, null)).toBeNull();
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", bearbeiter: "Lohn", rolle: "lohn" });
    expect((await sGet(LOHNABZUG_FUHRPARK_KEY, null)).entscheidungen).toHaveLength(1);
    expect(abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() }).get(A.name)).toBe(115);
  });
});

// ---------- ③ lohn:buero_freigabe_tueren ----------
const frei = () => sSet(LOHN_FREIGABE_KEY, { [freigabeSchluessel("2026-08", "m1")]: { status: FREIGEGEBEN } });
describe.skipIf(!DA)("V6.f ③ lohn:buero_freigabe_tueren — mois libéré : quatre gestes du Büro se ferment", () => {
  it("AVANT : monatPruefen valide l'homme libéré, aufheben / loeschen / wiederherstellen passent", async () => {
    AVANT();
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Büro A" });
    await frei();
    expect(await bueroRepository.monatPruefen("2026-08", "Büro B")).toBe(1);
    await bueroRepository.pruefungAufheben(e.id, "probe", "Büro B", "lohn");
    expect(await bueroRepository.loeschen(e.id, "Büro B", "probe")).toBe(true);
    await bueroRepository.wiederherstellen(e.id, "Büro B");
  });
  it("APRÈS : monatPruefen saute l'homme libéré ; aufheben / wiederherstellen / loeschen d'une ligne validée refusent ; une ligne NON validée se jette encore", async () => {
    APRES();
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Büro A" });
    const f = await bueroRepository.eintragen({ maId: "m2", datum: "2026-08-05", stunden: 3, akteur: "Büro A" });
    await bueroRepository.pruefen(e.id, "Büro B");
    const e2 = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-06", stunden: 4, akteur: "Büro A" });
    await bueroRepository.pruefen(e2.id, "Büro B"); await bueroRepository.loeschen(e2.id, "Büro B", "probe");
    const e3 = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-07", stunden: 2, akteur: "Büro A" });
    await frei();
    expect(await bueroRepository.monatPruefen("2026-08", "Büro B")).toBe(1);   // m2 seul
    expect((await bueroRepository.liste()).find((x) => x.id === f.id).geprueft).toBeTruthy();
    await expect(bueroRepository.pruefungAufheben(e.id, "probe", "Büro B", "lohn")).rejects.toThrow(/freigegeben/);
    await expect(bueroRepository.wiederherstellen(e2.id, "Büro B")).rejects.toThrow(/freigegeben/);
    await expect(bueroRepository.loeschen(e.id, "Büro B", "probe")).rejects.toThrow(/freigegeben/);
    expect(await bueroRepository.loeschen(e3.id, "Büro B", "probe")).toBe(true);
  });
});

// ---------- ③ abschluss.durchfuehrung_pflicht + abschluss.erzwungen_mit_notiz (la clôture) ----------
const MONAT = "2026-08";
const zu = (x = {}) => abschlussRepository.schliessen({ monat: MONAT, akteur: "Test", rolle: "master", ...x });
const rec = async () => ((await sGet(ABSCHLUSS_KEY, {})) || {})[MONAT];
const pruefung = (n) => abschlussPruefung({ einsaetze: [], monat: MONAT, offeneKonstate: n, konstatPflicht: schalterAn(KONSTAT_PFLICHT_SCHALTER) });   // = LohnBereich.jsx:553

describe.skipIf(!DA)("V6.f ③ la clôture : constats ouverts (durchfuehrung_pflicht) et « erzwungen » (erzwungen_mit_notiz), ENSEMBLE", () => {
  it("AVANT : 3 constats ouverts n'empêchent rien ; erzwungen sans notiz ferme le mois", async () => {
    AVANT();
    expect(pruefung(3).punkte.some((p) => p.id === "konstat")).toBe(false);
    expect(pruefung(3).bereit).toBe(pruefung(0).bereit);
    await zu({ erzwungen: true });
    expect((await rec()).status).toBe("geschlossen");
  });
  it("APRÈS : 3 constats ouverts → point « konstat », mois non bereit ; la seule sortie est « erzwungen », qui exige une notiz ; refus = rien d'écrit", async () => {
    APRES();
    const p = pruefung(3);
    expect(p.punkte.find((x) => x.id === "konstat")).toMatchObject({ offen: 3 });
    expect(p.bereit).toBe(false);
    expect(pruefung(0).punkte.find((x) => x.id === "konstat")).toBeTruthy();
    await expect(zu({ erzwungen: true, notiz: "  " })).rejects.toThrow(/Notiz/);
    expect(await rec()).toBeFalsy();
    await zu({ erzwungen: true, notiz: "Konstate offen, Kunde informiert" });
    const r = await rec();
    expect(r.status).toBe("geschlossen");
    expect(r.verlauf[r.verlauf.length - 1].notiz).toBe("Konstate offen, Kunde informiert");
  });
  it("APRÈS : une clôture NON forcée n'a pas besoin de notiz ; qui peut fermer ne change pas (droit « abschluss »)", async () => {
    APRES();
    await expect(zu({ rolle: "teamleiter" })).rejects.toThrow(/schliessen einen Monat/);
    await zu({});
    expect((await rec()).status).toBe("geschlossen");
  });
});

// ---------- ③ lohn.aussendienst_monatssperre (« ein ») ----------
describe.skipIf(!DA)("V6.f ③ lohn.aussendienst_monatssperre — le bouton Außendienst sur un mois clos", () => {
  it("AVANT : rien n'est lu, le geste passe même sur un mois clos", async () => {
    AVANT();
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Test", rolle: "master" });
    expect(await aussendienstMonatSperre("2026-09-03")).toBe("");
  });
  it("APRÈS : mois clos → refus qui nomme le mois (rien n'est écrit : AussendienstKnopf sort avant setStammdaten) ; mois ouvert → passe", async () => {
    APRES();
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Test", rolle: "master" });
    const s = await aussendienstMonatSperre("2026-09-03");
    expect(s).toContain("2026-09");
    expect(await aussendienstMonatSperre("2026-10-05")).toBe("");
  });
});
