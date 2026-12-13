// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (f) : Fuhrpark. Une flotte → TÜV qui approche / expire (radar wartungFaellig,
//  Ampel tuevInfo, serrure d'usage, file fahrzeug_tuev_laeuft_ab, paliers de cloche, cloches du serveur _fz_tuev_soll et
//  fuhrpark_glocken_ticken) → TÜV renouvelé (tout se tait) ; puis une Panne et un Unfall déclarés (cloches du cycle :
//  gemeldet → geschätzt → an die Leitung → erledigt), par les portes réelles sur le magasin en mémoire.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from "vitest";
import * as F from "../../data/backendFlag.js";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { wartungFaellig, tuevInfo, fahrzeugNutzungssperre, panneStatusInfo, fuhrparkGlockeEmpfaenger } from "../../modules/fuhrpark/logic.js";
import { tuevGlockeStufen } from "../../modules/fuhrpark/tuevGlocke.js";
import { fahrzeugTuevQuelle } from "../../lib/vorschau/fuhrpark.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil, ALLE_PROFILE } from "../../lib/roles.js";
import { entscheidungenFuer, zaehlerFuerMenue } from "../../lib/entscheidungen.js";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

afterEach(() => F._readFromFuerBank({}));

const J = new Date("2026-12-13T09:00:00.000Z");   // 10:00 à Berlin
const FZ = (id, tuevBis, o = {}) => ({ id, kennzeichen: `T-FZ ${id.toUpperCase()}`, name: `Test ${id}`, typ: "bus", status: "verfuegbar", mitarbeiterId: null, tuevBis, ...o });
const FLOTTE = [
  FZ("ok", "2027-03-01"),                          // 78 jours : rien
  FZ("bald", "2027-01-20"),                        // 38 jours : radar orange (≤ 60), hors horizon de la file (30)
  FZ("monat", "2027-01-05"),                       // 23 jours : palier 30
  FZ("woche", "2026-12-18"),                       // 5 jours : palier 7
  FZ("heute", "2026-12-13"),                       // le jour J : palier 0
  FZ("ab", "2026-12-01", { mitarbeiterId: "anna-a" }),   // expiré, un conducteur au miroir
  FZ("still", "2026-11-01", { status: "stillgelegt" }),   // hors service : ne roule pas, ne sonne pas
  FZ("ohne", ""),                                  // sans date : la file le dit « unbekannt »
];
const ETAT = (fahrzeuge = FLOTTE) => ({ fahrzeuge, zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [],
  versicherungen: [], fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [] });

describe("(f) ① TÜV : ce que l'écran affiche (radar « TÜV & Wartung », Ampel de la fiche, serrure)", () => {
  it("wartungFaellig : le plus urgent d'abord, stillgelegt en queue ; ok et sans date absents", () => {
    const r = wartungFaellig(FLOTTE, J).map((x) => [x.fahrzeug.id, x.tuev.stufe, x.tuev.tage]);
    expect(r).toEqual([["ab", "abgelaufen", -12], ["heute", "dringend", 0], ["woche", "dringend", 5], ["monat", "dringend", 23], ["bald", "bald", 38], ["still", "abgelaufen", -42]]);
  });
  it("tuevInfo (Ampel J-30/J-7) et la serrure : seul le TÜV dépassé interdit l'usage", () => {
    expect(FLOTTE.map((f) => [f.id, tuevInfo(f.tuevBis, J)?.stufe ?? null])).toEqual([
      ["ok", "ok"], ["bald", "ok"], ["monat", "bald"], ["woche", "dringend"], ["heute", "dringend"], ["ab", "abgelaufen"], ["still", "abgelaufen"], ["ohne", null]]);
    expect(fahrzeugNutzungssperre(FLOTTE[5], J)).toMatch(/^TÜV abgelaufen — Fahrzeug darf nicht genutzt/);
    expect(fahrzeugNutzungssperre(FLOTTE[4], J)).toBeNull();   // le jour J il roule encore
  });
  it("les paliers de cloche : 30 / 7 / 0 / abgelaufen (un seul, le plus profond)", () => {
    expect(FLOTTE.map((f) => [f.id, tuevGlockeStufen(f, J).map((s) => (s.abgelaufen ? "ab" : s.stufe))])).toEqual([
      ["ok", []], ["bald", [60]], ["monat", [30]], ["woche", [7]], ["heute", [0]], ["ab", ["ab"]], ["still", ["ab"]], ["ohne", []]]);
  });
  it("destinataires : Fuhrpark + Leitung ; le conducteur du miroir seulement quand le TÜV est dépassé", () => {
    expect(fuhrparkGlockeEmpfaenger(FLOTTE[5], [], { abgelaufen: true })).toEqual(["dispo:fuhrpark", "dispo:chefin", "ma:anna-a"]);
    expect(fuhrparkGlockeEmpfaenger(FLOTTE[5], [], { abgelaufen: false })).toEqual(["dispo:fuhrpark", "dispo:chefin"]);
    expect(["fuhrpark", "chefin"].every(istProfil)).toBe(true);
  });
});

describe("(f) ② TÜV : la file (fahrzeug_tuev_laeuft_ab) — qui la reçoit, ce qu'elle compte", () => {
  const welt = (fl) => ({ jetzt: J.toISOString(), fahrzeugTuevLaeuftAb: fahrzeugTuevQuelle({ fahrzeuge: fl, jetzt: J }) });
  it("la source : horizon 30 jours, sans date = « unbekannt », stillgelegt exclu", () => {
    expect(fahrzeugTuevQuelle({ fahrzeuge: FLOTTE, jetzt: J }).map((x) => [x.id, x.stand])).toEqual([
      ["monat", "dringend"], ["woche", "dringend"], ["heute", "dringend"], ["ab", "abgelaufen"], ["ohne", "unbekannt"]]);
  });
  it("chez le profil fuhrpark : 5 faits à l'écran fzwartung, comptés au menu ; le texte « unbekannt » est le sien", () => {
    const f = entscheidungenFuer("fuhrpark", welt(FLOTTE)).filter((e) => e.regel === "fahrzeug_tuev_laeuft_ab");
    expect(f.length).toBe(5);
    expect(new Set(f.map((e) => e.ziel))).toEqual(new Set(["fzwartung"]));
    expect(f.find((e) => String(e.id).includes("ohne")).text).toBe("TÜV-Datum eines Fahrzeugs fehlt");
    expect(zaehlerFuerMenue("fuhrpark", welt(FLOTTE)).fzwartung).toBe(5);
    const empf = ALLE_PROFILE.filter((p) => entscheidungenFuer(p, welt(FLOTTE)).some((e) => e.regel === "fahrzeug_tuev_laeuft_ab"));
    expect(empf).toContain("fuhrpark");
    expect(empf).not.toContain("material");
    expect(empf).not.toContain("unterkunft");
  });
  it("TÜV renouvelé sur toute la flotte : la file se vide, le menu ne compte plus rien", () => {
    const neu = FLOTTE.map((f) => ({ ...f, tuevBis: "2028-12-01" }));
    expect(entscheidungenFuer("fuhrpark", welt(neu)).filter((e) => e.regel === "fahrzeug_tuev_laeuft_ab")).toEqual([]);
    expect(zaehlerFuerMenue("fuhrpark", welt(neu)).fzwartung ?? 0).toBe(0);
  });
});

describe("(f) ③ TÜV : les cloches du serveur (PGlite, _fz_tuev_soll + fuhrpark_glocken_ticken)", () => {
  let db;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  beforeAll(async () => {
    db = await basisAufbauen();
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await q("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ETAT())]);
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("soll : priorité, titre, destinataires par palier ; badge (istOffen) de chaque cloche", async () => {
    const s = await q("select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text from public._fz_tuev_soll($1::jsonb, $2::timestamptz, false) order by o_quelle", [JSON.stringify(ETAT()), J.toISOString()]);
    expect(s.map((x) => [x.quelle, x.prio, x.titel])).toEqual([
      ["fz-tuev:ab:2026-12-01:abgelaufen:dispo:chefin", "kritisch", "TÜV ist ABGELAUFEN"],
      ["fz-tuev:ab:2026-12-01:abgelaufen:dispo:fuhrpark", "kritisch", "TÜV ist ABGELAUFEN"],
      ["fz-tuev:ab:2026-12-01:abgelaufen:ma:anna-a", "kritisch", "TÜV ist ABGELAUFEN"],
      ["fz-tuev:heute:2026-12-13:0:dispo:chefin", "kritisch", "TÜV läuft HEUTE ab"],
      ["fz-tuev:heute:2026-12-13:0:dispo:fuhrpark", "kritisch", "TÜV läuft HEUTE ab"],
      ["fz-tuev:monat:2027-01-05:30:dispo:chefin", "wichtig", "TÜV-Termin planen"],
      ["fz-tuev:monat:2027-01-05:30:dispo:fuhrpark", "wichtig", "TÜV-Termin planen"],
      ["fz-tuev:woche:2026-12-18:7:dispo:chefin", "kritisch", "TÜV läuft JETZT ab"],
      ["fz-tuev:woche:2026-12-18:7:dispo:fuhrpark", "kritisch", "TÜV läuft JETZT ab"],
    ]);
    expect(s.find((x) => x.quelle.startsWith("fz-tuev:ab:") && x.an === "dispo:fuhrpark").text).toBe("T-FZ AB · Test ab — TÜV ist ABGELAUFEN (01.12.2026).");
    expect(s.find((x) => x.quelle.startsWith("fz-tuev:woche:") && x.an === "dispo:fuhrpark").text).toBe("T-FZ WOCHE · Test woche — TÜV läuft in weniger als 1 Woche ab (18.12.2026).");
    // toutes comptent au badge tant qu'elles ne sont pas lues / confirmées
    expect(s.every((x) => istOffen({ prioritaet: x.prio }))).toBe(true);
    expect(istOffen({ prioritaet: "wichtig", gelesen_am: "2026-12-13T09:05:00Z" })).toBe(false);
    expect(istOffen({ prioritaet: "kritisch", gelesen_am: "2026-12-13T09:05:00Z" })).toBe(true);
  });
  it("le tick pose chez les comptes réels (Fuhrpark, Leitung, le MA) ; rejouer = 0 ; TÜV renouvelé : rien de neuf", async () => {
    const r = await q("select public.fuhrpark_glocken_ticken($1::timestamptz, false) r", [J.toISOString()]);
    expect(r[0].r).toBeTruthy();
    const z = await q("select empfaenger_id, quelle_id from public.notifications where typ = 'fz_tuev' and zurueckgezogen_am is null order by quelle_id, empfaenger_id");
    const bei = (sub) => z.filter((x) => x.empfaenger_id === sub).map((x) => x.quelle_id);
    expect(bei(KONTEN.fuhrpark.sub).length).toBe(4);
    expect(bei(KONTEN.chefin.sub).length).toBe(4);
    expect(bei(KONTEN.ma.sub)).toEqual(["fz-tuev:ab:2026-12-01:abgelaufen:ma:anna-a"]);
    expect(bei(KONTEN.material.sub)).toEqual([]);
    const n = z.length;
    await q("select public.fuhrpark_glocken_ticken($1::timestamptz, false)", [J.toISOString()]);
    expect((await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n).toBe(n);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify(ETAT(FLOTTE.map((f) => ({ ...f, tuevBis: "2028-12-01" }))))]);
    expect((await q("select count(*)::int n from public._fz_tuev_soll((select value from public.app_state where key = 'state:fuhrpark')::jsonb, $1::timestamptz, false)", [J.toISOString()]))[0].n).toBe(0);
    await q("select public.fuhrpark_glocken_ticken($1::timestamptz, false)", [J.toISOString()]);
    expect((await q("select count(*)::int n from public.notifications where typ = 'fz_tuev'"))[0].n).toBe(n);
    // (constat du rapport : le serveur ne retire pas les cloches TÜV d'avant le renouvellement — c'est le navigateur
    // Fuhrpark (FuhrparkWaechter.raeumeAuf) qui les retire ; le banc ne fige pas ce comportement.)
  }, 120000);
});

describe("(f) ④ Panne / Unfall déclarés : les cloches du cycle, par les portes réelles", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    await sSet(FUHRPARK_KEY, ETAT([FZ("ok", "2027-03-01", { mitarbeiterId: "t-ben" })]));
  });
  // panneStatusSetzen envoie ses cloches sans les attendre (fpMelden non attendu) : on laisse la boucle se vider avant de lire
  const glocken = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
    return (await notificationsRepository.meldungenVomTyp()).filter((n) => n && n.typ === "fz_panne"); };

  it("Panne gemeldet → dispo:fuhrpark (hoch = wichtig, compte) ; double envoi = une panne", async () => {
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: "ok", maId: "t-ben", maName: "Test Ben", beschreibung: "Test Motorleuchte an", clientRequestId: "test-ruf-1" });
    const e2 = await fuhrparkRepository.panneMelden({ fahrzeugId: "ok", maId: "t-ben", maName: "Test Ben", beschreibung: "Test Motorleuchte an", clientRequestId: "test-ruf-1" });
    expect(e2.id).toBe(e.id);
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse.length).toBe(1);
    expect([e.typ, e.panneStatus, panneStatusInfo(e.panneStatus, e).label]).toEqual(["panne", "gemeldet", "vom Mitarbeiter gemeldet"]);
    const g = await glocken();
    expect(g.map((n) => [n.id, n.an, n.prioritaet, n.titel, n.text])).toEqual([[`fz-panne:${e.id}`, "dispo:fuhrpark", "hoch", "Panne gemeldet", "T-FZ OK · Test Ben — Test Motorleuchte an"]]);
    expect(istOffen(g[0])).toBe(true);
  });

  it("geschätzt → le MA (normal, hors badge) ; an_leitung → dispo:chefin (hoch, compte) ; erledigt → MA + Einsatzleitung + Kraftstoff (normal)", async () => {
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: "ok", maId: "t-ben", maName: "Test Ben", beschreibung: "Test Bremse quietscht" });
    await expect(fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" })).rejects.toThrow(/Zuerst die Kosten schätzen/);
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "geschaetzt", kosten: 250 });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "erledigt" });
    const g = await glocken();
    const zeile = (id) => { const n = g.find((x) => x.id === id); return n && [n.an, n.prioritaet, n.titel, istOffen(n)]; };
    expect(zeile(`fz-panne-leitung:${e.id}`)).toEqual(["dispo:chefin", "hoch", "Reparatur-Rechnung zur Freigabe", true]);
    expect(g.find((x) => x.id === `fz-panne-leitung:${e.id}`).text).toBe("T-FZ OK — 250,00 € · Test Bremse quietscht");
    // l'avis au MA est remplacé en place (même id) : « wieder einsatzbereit » écrase « Reparatur veranlasst »
    expect(zeile(`fz-panne-ma:${e.id}`)).toEqual(["ma:t-ben", "normal", "Fahrzeug wieder einsatzbereit", false]);
    expect(zeile(`fz-panne-frei:${e.id}:dispo:einsatzleiter`)).toEqual(["dispo:einsatzleiter", "normal", "Fahrzeug wieder verfügbar", false]);
    expect(zeile(`fz-panne-frei:${e.id}:dispo:kraftstoff`)).toEqual(["dispo:kraftstoff", "normal", "Fahrzeug wieder verfügbar", false]);
    expect(["einsatzleiter", "kraftstoff"].every(istProfil)).toBe(true);
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse[0].panneStatus).toBe("erledigt");
  });

  it("Unfall déclaré par le conducteur du véhicule → « Unfall gemeldet » à dispo:fuhrpark ; un étranger est refusé", async () => {
    const e = await fuhrparkRepository.schadenMelden({ fahrzeugId: "ok", maId: "t-ben", maName: "Test Ben", art: "unfall",
      beschreibung: "Test Parkrempler hinten", zeitpunkt: new Date(Date.now() - 3600000).toISOString() });
    expect([e.typ, e.schadenArt, e.panneStatus]).toEqual(["panne", "unfall", "gemeldet"]);
    const g = await glocken();
    expect(g.map((n) => [n.an, n.prioritaet, n.titel, istOffen(n)])).toEqual([["dispo:fuhrpark", "hoch", "Unfall gemeldet", true]]);
    await expect(fuhrparkRepository.schadenMelden({ fahrzeugId: "ok", maId: "t-fremd", maName: "Test Fremd", art: "schaden", beschreibung: "Test Kratzer" }))
      .rejects.toThrow(/nicht genutzt/);
  });
});
