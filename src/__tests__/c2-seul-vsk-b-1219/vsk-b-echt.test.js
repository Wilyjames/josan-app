// ============================================================
//  I167b (2) (COMPTE 2, 19.12.2026) — les lignes VERT-SUR-KOPIE du BILAN-2 (§10 → fin) sur VRAIES DONNÉES.
//  Tête : reprise/pose-1218-n-essai. Même méthode que la partie (1) (banc allumage-21) : le lecteur réel est simulé par
//  appStandMelden(echtStand()) + setRechteZeilen(standardZeilen()) ; clés : concept:v2_echte_daten_1217 AN ET
//  fix:v2_sans_kopie_1219 AN (garde Kopie de la tête) ; « Kopie lue » = défaut.
//   §12.2  un incident → un dossier et ses conséquences : v2Signale (anschluss/signale.js, le lecteur réel de « Meine Signale »)
//          sur la semaine réelle, clé concept:v2_audit_12_1219 AN — rejeu idempotent, MA : rien, aucun motif ni montant.
//   §14.1 / §14.2 / §14.4  le dossier de décision : ÉTAT DE DÉPART lu comme l'écran « Entscheidung anlegen »
//          (echtLesen(appStand()).a → dossierBauen) ; cycle de vie (dossier/entscheidung.js) ; reprise partielle (14.4).
//   §14.6  ce qui est autorisé pour chaque geste, sur le chemin réel de l'écran : gestenWahl / dossierBauen (paie refusée).
//   R59    Niveaux, Lexoffice, geste de paie : l'Assistent réel (anschluss/assistent.js v2Antworten) n'exécute jamais rien ;
//          gesteZulaessig (autonomie) : constat — aucun lecteur dans l'app.
//   R05    minuit, heure d'été, heure d'hiver : la semaine réelle passe par echtLesen ; durées des nuits 22–6 exactes.
//  Contre-épreuves : stand absent → « nicht gelesen », jamais la Kopie ; Kopie forcée → le détecteur rougit.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie. Données inventées (aucune personne réelle).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, appStand, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand, echtWoche } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { echtLesen, segmentText } from "../../modules/v2/anschluss/echt.js";
import { v2Signale, meineV2Signale } from "../../modules/v2/anschluss/signale.js";
import { v2Antworten } from "../../modules/v2/anschluss/assistent.js";
import { dossierBauen, gestenWahl } from "../../modules/v2/ansicht/entscheidung/modell.js";
import { uebergang, waehlen, operationPlanen, antwortEmpfangen, ausfuehrungsStand, stornoPlanen } from "../../modules/v2/dossier/entscheidung.js";


const ECHT = "concept:v2_echte_daten_1217", SANS_KOPIE = "fix:v2_sans_kopie_1219", A12 = "concept:v2_audit_12_1219";
const KARTE = { [ECHT]: "an", [SANS_KOPIE]: "an", [A12]: "an", "concept:v2_audit_1218": "an", "concept:v2_terrain_l1_1218": "an" };
const karte = (k = KARTE) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); return k; };
const ICH = { chefin: { name: "", rolle: "chefin", drole: "chefin" }, ma: { name: "Person MA-01", kuerzel: "MA-01", maId: "e01", rolle: "mitarbeiter", drole: "mitarbeiter" } };
const welt = (wer = "chefin", stand = echtStand()) => { akteurLeserSetzen(() => ICH[wer]); setRechteZeilen(standardZeilen()); _appStandLeeren(); if (stand) appStandMelden(stand); };
afterEach(() => { _readFromFuerBank(null); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

// Trace de la copie (allumage-21 / I148h) ; paie ; motif d'absence ; autres personnes (pour le MA)
// (le champ technique `kopie: true` de la lecture = « lecture seule d'une copie de l'état de l'app », pas la Kopie fictive)
const SPUR = /erfunden|Kopie|data-v2-kopie|tranche172|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const PAIE = /\bLohn|\blohn|Gehalt|Stundensatz|Stundenlohn|€/u;
const MOTIF = /\bKrank|\bkrank|Urlaub|Arbeitsunfähig|Elternzeit/;
const ANDERE = /\bMA-0[2-6]\b|\be0[2-6]\b/;
const J = (x) => JSON.stringify(x);
const min = (iso) => Math.floor(Date.parse(iso) / 60000);

// L'incident : mercredi 16.12, toute l'équipe sauf MA-04 est indisponible (même scène que besoin-i120-signale-audit12) —
// la Schicht Ost (SIPO MA-04, SAKRA à pourvoir) devient « nicht möglich ».
const mitAusfall = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };

describe("§12.2 — un incident, un dossier et ses conséquences (v2Signale sur la semaine réelle)", () => {
  const JETZT = min("2026-12-16T05:00:00Z"); const HEUTE = "2026-12-16";
  it("lecteur réel : l'incident donne un dossier sur la semaine réelle, avec ses Schichten et ses chemins ; rien de la copie", () => {
    karte(); welt("chefin", mitAusfall());
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    expect(r.dossiers.length).toBeGreaterThan(0);
    for (const d of r.dossiers) expect(d.engagements.length).toBeGreaterThan(0);
    const bau = Object.values(r.baustelle).map((b) => b.baustelle);
    expect(bau.some((b) => /Nord|Süd|Ost|West/.test(b))).toBe(true);
    expect(SPUR.test(J(r))).toBe(false); expect(PAIE.test(J(r))).toBe(false); expect(MOTIF.test(J(r))).toBe(false);
  });
  it("un incident = UN dossier : chaque engagement touché n'apparaît que dans un seul dossier ; rejeu identique (idempotent)", () => {
    karte(); welt("chefin", mitAusfall());
    const a = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    const b = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    expect(J(b.dossiers)).toBe(J(a.dossiers)); expect(J(b.signale)).toBe(J(a.signale));
    const alle = a.dossiers.flatMap((d) => d.engagements);
    expect(new Set(alle).size).toBe(alle.length);
    expect(a.abschluss).toHaveLength(a.dossiers.length);   // clé audit_12 AN : l'état de clôture de chaque dossier
    for (const s of a.signale) expect(a.dossiers.map((d) => d.id)).toContain(s.dossierId);
  });
  it("l'incident ajouté AUGMENTE les conséquences (même lecteur), sans dossier en double", () => {
    karte(); welt(); const ohne = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    welt("chefin", mitAusfall()); const mit = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    const n = (r) => r.dossiers.flatMap((d) => d.engagements).length;
    expect(n(mit)).toBeGreaterThan(n(ohne));
    expect(new Set(mit.dossiers.map((d) => d.id)).size).toBe(mit.dossiers.length);
  });
  it("« Meine Signale » : le bureau voit son dossier ; le Mitarbeiter ne voit RIEN (ni autre personne, ni motif, ni montant)", () => {
    karte(); welt("chefin", mitAusfall());
    const r = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE });
    const buero = ["chefin", "einsatzleiter", "disposition"].flatMap((p) => meineV2Signale(r, p, { zustaende: true, l1: true }));
    expect(buero.length).toBeGreaterThan(0);
    expect(MOTIF.test(J(buero)) || PAIE.test(J(buero)) || SPUR.test(J(buero))).toBe(false);
    expect(meineV2Signale(r, "mitarbeiter", { zustaende: true, l1: true })).toEqual([]);
  });
  it("contre-épreuve : stand absent → aucun dossier inventé (jamais la copie)", () => {
    karte(); welt("chefin", null);
    let r = null; try { r = v2Signale(appStand(), { jetzt: JETZT, heute: HEUTE }); } catch { r = { dossiers: [], signale: [] }; }
    expect(r.dossiers).toEqual([]); expect(SPUR.test(J(r))).toBe(false);
  });
});

describe("§14.1 / §14.2 / §14.4 — le dossier de décision, état de départ lu comme l'écran « Entscheidung anlegen »", () => {
  const STICH = min("2026-12-14T09:00:00Z");
  const lesung = () => { const s = appStand(); if (!s) return null; const r = echtLesen(s); return r && r.a ? r.a : null; };   // = echteLesung() de EntscheidungAnlegen.jsx
  const FORM = { objekt: "Nord · Mo 14.12. 22–6 · SIPO", optionen: [{ name: "Verstärkung anfragen", geste: null }, { name: "Abwarten", geste: null }] };
  it("§14.1 : le dossier porte l'état de départ RÉEL (sources lues, datées) ; aucune trace de la copie", () => {
    karte(); welt();
    const a = lesung(); expect(a).not.toBeNull();
    const b = dossierBauen(FORM, { stichtag: STICH, verantwortlich: "Büro", anschluss: a, erlaubt: [] });
    expect(b.ok).toBe(true);
    const d = b.dossier;
    expect(d.ausgang.stichtag).toBe(STICH);
    expect(Object.values(d.ausgang.quellen)).toContain("gelesen");
    expect(d.ausgang.quellen.Wochenplan).toBe("gelesen"); expect(d.ausgang.versionen.Wochenplan).toMatch(/^fp-/);
    expect(d.varianten.map((v) => v.name)).toEqual(["Verstärkung anfragen", "Abwarten"]);
    expect(SPUR.test(J(d)) || PAIE.test(J(d))).toBe(false);
  });
  it("§14.1 contre-épreuve : rien lu → l'état de départ est VIDE (aucune source « gelesen »), jamais la copie", () => {
    karte(); welt("chefin", null);
    const b = dossierBauen(FORM, { stichtag: STICH, verantwortlich: "Büro", anschluss: lesung(), erlaubt: [] });
    expect(b.ok).toBe(true);
    expect(b.dossier.ausgang.quellen).toEqual({}); expect(b.dossier.ausgang.versionen).toEqual({});
    expect(SPUR.test(J(b.dossier))).toBe(false);
  });
  it("§14.2 : cycle de vie sur le dossier réel — Übung → Variante → vorgeschlagen → autorisiert → revalidierung ; saut hors du graphe refusé ; exécution refusée tant qu'une source réelle n'est pas lue", () => {
    karte(); welt();
    let d = dossierBauen(FORM, { stichtag: STICH, verantwortlich: "Büro", anschluss: lesung(), erlaubt: [] }).dossier;
    expect(d.phase).toBe("variante");
    const sprung = uebergang(d, "abgeschlossen", { wer: "chefin" });
    expect(sprung.ok).toBe(false); expect(sprung.fehler).toMatch(/Übergang nicht erlaubt/);
    let r = waehlen(d, { varianteId: d.varianten[0].id, autor: "chefin" }); expect(r.ok).toBe(true); d = r.dossier;
    expect(d.phase).toBe("vorgeschlagen");
    for (const nach of ["autorisiert", "revalidierung"]) { r = uebergang(d, nach, { wer: "chefin" }); expect(r.ok).toBe(true); d = r.dossier; }
    // la lecture réelle du banc laisse des sources « nicht gelesen » (Fuhrpark, Material…) : l'exécution attend une relecture (14.3)
    expect(d.ausgang.fehlendeLesung.length).toBeGreaterThan(0);
    r = uebergang(d, "in_ausfuehrung", { wer: "chefin" });
    expect(r.ok).toBe(false); expect(r.fehler).toMatch(/^Quelle nicht gelesen: .*Erst neu lesen\.$/);
    expect(d.verlauf.map((v) => v.nach)).toEqual(["uebung", "variante", "vorgeschlagen", "autorisiert", "revalidierung"]);
  });
  it("§14.4 : reprise d'une opération partielle — ce qui a réussi reste, seul ce qui dépend de l'échec est suspendu ; l'annulation est une NOUVELLE opération ; la paie refusée", () => {
    karte(); welt();
    let d = dossierBauen(FORM, { stichtag: STICH, verantwortlich: "Büro", anschluss: lesung(), erlaubt: [] }).dossier;
    const plan = (o) => { const r = operationPlanen(d, o); expect(r.ok).toBe(true); d = r.dossier; };
    plan({ schritt: "anfrage-1", modul: "einsatzsteuerung", geste: "anfrage", art: "umkehrbar" });
    plan({ schritt: "anfrage-2", modul: "einsatzsteuerung", geste: "anfrage", art: "umkehrbar" });
    const op = (s) => d.operationen.find((o) => o.schritt === s);
    plan({ schritt: "eintragen", modul: "einsatzsteuerung", geste: "eintragen", art: "umkehrbar", abhaengig: [op("anfrage-2").id] });
    d = antwortEmpfangen(d, { schluessel: op("anfrage-1").schluessel, status: "bestaetigt" }).dossier;
    d = antwortEmpfangen(d, { schluessel: op("anfrage-2").schluessel, status: "abgelehnt" }).dossier;
    expect(antwortEmpfangen(d, { schluessel: op("anfrage-1").schluessel, status: "bestaetigt" }).neu).toBe(false);   // rejeu : aucun second effet
    const st = ausfuehrungsStand(d);
    expect(st.phase).toBe("teilweise");
    expect(st.erfolgreich).toEqual([op("anfrage-1").id]); expect(st.gescheitert).toEqual([op("anfrage-2").id]); expect(st.ausgesetzt).toEqual([op("eintragen").id]);
    const n = d.operationen.length;
    const s2 = stornoPlanen(d, op("anfrage-1").id, { bleibt: "Die Anfrage bleibt dokumentiert" });
    expect(s2.ok).toBe(true); expect(s2.dossier.operationen.length).toBe(n + 1);
    expect(s2.dossier.operationen.find((o) => o.storniert === op("anfrage-1").id).kosten).toBe("nicht gemessen");
    expect(operationPlanen(d, { schritt: "lohn", modul: "lohn", geste: "lohn.freigeben" }).ok).toBe(false);
    expect(SPUR.test(J(s2.dossier)) || PAIE.test(J(s2.dossier.operationen))).toBe(false);
  });
});

describe("§14.6 — ce qui est autorisé pour chaque geste, sur le chemin réel de l'écran", () => {
  it("gestenWahl écarte tout geste de paie ; dossierBauen refuse un geste de paie ou inconnu, même s'il est demandé", () => {
    karte(); welt();
    const alle = [{ id: "einsatz.anfragen", text: "Anfragen" }, { id: "lohn.freigeben", text: "Lohn" }, { id: "x", modul: "lohn", text: "y" }];
    const w = gestenWahl(alle);
    expect(w.map((g) => g.id)).toEqual(["einsatz.anfragen"]);
    const a = echtLesen(appStand()).a;
    const mit = (geste) => dossierBauen({ objekt: "Nord · Mo", optionen: [{ name: "A", geste }] }, { stichtag: 1, verantwortlich: "Büro", anschluss: a, erlaubt: w.map((g) => g.id) });
    expect(mit("einsatz.anfragen").ok).toBe(true);
    expect(mit("lohn.freigeben")).toEqual({ ok: false, fehler: "Unbekannte Geste" });
    expect(mit("frei.erfunden")).toEqual({ ok: false, fehler: "Unbekannte Geste" });
  });
});

describe("R59 — aucune transmission automatique, paie humaine : l'Assistent réel sur la semaine réelle", () => {
  const W = () => ({ data: { weeks: echtStand().weeks, stammdaten: echtStand().sd }, verfuegbarkeit: echtStand().verf, antraege: [], qualis: echtStand().qualis, jetzt: new Date("2026-12-14T09:00:00Z") });
  it.each([["Bitte den Lohn für MA-01 freigeben"], ["Rechnung an Lexoffice senden, Ankündigung ist älter als 72 Std."], ["Schicht Nord Montag jetzt besetzen"]])("« %s » : rien exécuté, aucune geste, aucun montant", (text) => {
    karte(); welt();
    const r = v2Antworten({ text }, W());
    expect(r.rahmen.ausgefuehrt).toBe(false);
    expect(r.rahmen.aktion === null || r.rahmen.aktion.geste === null).toBe(true);
    expect(SPUR.test(J(r))).toBe(false); expect(PAIE.test(J(r))).toBe(false);   // ni le mot de paie, ni un montant (€)
    expect(r.gemessen).toBe(true); expect(r.rahmen.quelle).toMatch(/gelesen/);   // la réponse vient bien de la semaine réelle
  });
  it("demande d'action : « Ausführen kann ich das nicht: du entscheidest »", () => {
    karte(); welt();
    const r = v2Antworten({ text: "Führe aus: Schicht Nord Montag besetzen" }, W());
    if (r.gemessen) expect(J(r)).toMatch(/kann ich (das )?nicht|du entscheidest/);
    expect(r.rahmen.ausgefuehrt).toBe(false);
  });
});

describe("R59 — contre-épreuves de l'Assistent réel", () => {
  const W = () => ({ data: { weeks: echtStand().weeks, stammdaten: echtStand().sd }, verfuegbarkeit: echtStand().verf, antraege: [], qualis: echtStand().qualis, jetzt: new Date("2026-12-14T09:00:00Z") });
  const FRAGE = { text: "Sollen wir in mehr Personal investieren?" };
  it("echte_daten AN : la ligne de la variante dit « angenommen, nichts gespeichert » — aucun mot Kopie", () => {
    karte(); welt();
    const r = v2Antworten(FRAGE, W());
    expect(J(r.zeilen)).toMatch(/angenommen, nichts gespeichert/); expect(SPUR.test(J(r))).toBe(false);
  });
  it("Kopie forcée (echte_daten AUS) : « (Kopie, Kosten nicht gemessen) » → le détecteur rougit", () => {
    karte({ ...KARTE, [ECHT]: "aus" }); welt("chefin", null);
    const r = v2Antworten(FRAGE, W());
    expect(SPUR.test(J(r))).toBe(true);
  });
  it("rien lu (welt vide) : « der Wochenplan ist nicht gelesen », aucune ligne", () => {
    karte(); welt("chefin", null);
    const r = v2Antworten(FRAGE, {});
    expect(r.gemessen).toBe(false); expect(r.zeilen).toEqual([]); expect(r.kopf).toMatch(/nicht gelesen/);
  });
});

describe("R05 — minuit, heure d'été, heure d'hiver sur la semaine réelle (echtLesen)", () => {
  // même forme qu'echtWoche : une nuit 22–6 le samedi, la semaine du changement d'heure
  const woche = (monday, tag) => { const w = echtWoche(); w.monday = monday; w.tag = tag;
    for (const b of w.blocks) { b.days = b.days.map(() => ({})); b.titles = b.titles.map(() => ""); for (const p of b.pers) p.perDay = p.perDay.map(() => ({})); }
    const b = w.blocks[0]; b.days[5] = { uhrzeit: "22:00-06:00" }; b.titles[5] = "Nord"; b.pers[0].perDay[5] = { gemeldet: "MA-01", maId: "e01", funktion: "SIPO" }; b.pers[1].perDay[5] = { gemeldet: "MA-02", maId: "e02", funktion: "SAKRA" };
    return w; };
  const nacht = (monday, tag, heute) => {
    const s = echtStand(); s.weeks = [woche(monday, tag)]; s.week = s.weeks[0]; s.verf = {};
    karte(); welt("chefin", s);
    const a = echtLesen(appStand(), { heute }).a;
    return a.eingabe.bedarfe.filter((x) => (x.baustelle || "").includes("Nord"));
  };
  it.each([
    ["semaine normale (KW 51)", "2026-12-14T11:00:00.000Z", "KW51-2026", "2026-12-14", 480],
    ["heure d'hiver (25.10.2026, +1 h)", "2026-10-19T10:00:00.000Z", "KW43-2026", "2026-10-19", 540],
    ["heure d'été (28.03.2027, −1 h)", "2027-03-22T11:00:00.000Z", "KW12-2027", "2027-03-22", 420],
  ])("%s : nuit du samedi 22–6 = durée réelle exacte, affichée « 22–6 »", (_n, monday, tag, heute, dauer) => {
    const b = nacht(monday, tag, heute);
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      expect(x.segment.bis - x.segment.von).toBe(dauer);
      expect(segmentText(x.segment)).toMatch(/22.*6/);
    }
  });
});
