// ============================================================
//  V2-TERRAIN (plan 1217, fenêtre V2-TERRAIN, 18.12) — concept 10.5 « Terrain et téléphone » (trou T3 de C26), 1.3, 12.3, 10.7.
//  ① Mitarbeiter : seulement ce qui change pour LUI ; une phrase, une action ; jamais le motif d'autrui ni un coût ;
//    réponse locale « wartet auf Senden » jamais verte ; source non lue ≠ « rien » ; Schicht commencée hors liste.
//  ② Leitung : les verdicts du jour en cartes, même id que la Lage ; le plus grave d'abord ; motif privé masqué ; jour de Berlin.
//  ③ AUS (absente, « aus », « AN », « true », vide, « ein ») : les relais rendent l'élément de l'hôte, le MÊME objet.
//  ④ AN : rendu (marque « neu · V2 », bandeau Kopie, hors ligne dit en texte, un bouton par Meldung, gestes existants).
//  ⑤ gardes : hôtes sans ligne ajoutée ; aucune écriture, aucun envoi ; pas de <select>, pas de px hors 1px, pas de « h ».
//  Données INVENTÉES (Baustelle A, B), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import { vorParcours } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_TERRAIN, terrainAn } from "../schalter.js";
import { maSicht, nurEigenes, meldungFuer, MA_TEXTE, MAX_MELDUNGEN } from "../maModell.js";
import { heuteKarten, grundOeffentlich, tagSegment, zaehlungText } from "../leitungModell.js";
import { maFiktiv } from "../fiktiv.js";
import { tagText, beginnText } from "../zeitText.js";
import { antwortWartet, wochenUmHeute, ohneAbwesenheit, schichtenAusWoche } from "../maEcht.js";
import { TerrainMaKarte, v2TerrainHeld } from "../V2TerrainMa.jsx";
import { TerrainLeitungKarten, v2TerrainLeitungDazu, zumVerdikt } from "../V2TerrainLeitung.jsx";
import { referenzVerdikte } from "../../tranche172.js";
import { berlinMinuten } from "../../../kern/index.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "76c59a76b5";   // reprise/pose-1217-k au départ de la fenêtre
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
// DOSSIER (19.12, ordre COORD, modèle RACCORD 276014a48f / ecrans-172) : App.jsx a reçu, après la base, R7-FIX
// (aa71efdabb, c1a4d12f35, 7c9d345f77 ; clé fix:wochenplan_gleichzeitig_1218 AUS → la liste d'hier, titelKonflikt null) :
// 3 lignes existantes complétées, aucune ajoutée. Sa base devient 7c9d345f77 ; le test suivant prouve que l'écart avec la base
// du banc est exactement ces 3 lignes. Les autres fichiers gardent leur base.
const APP_R7 = (p) => execFileSync("git", ["show", `7c9d345f77:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const basisVon = (p) => (p === "src/legacy/App.jsx" ? APP_R7(p) : basis(p));
import { leitstandOhneErgaenzungen as ohneErgaenzungen } from "../../../__tests__/_leitstandErgaenzungen.js";   // arbitrage COORD 21:55 : UNE liste nommée des compléments permis de Leitstand.jsx (MZ-A, QUELLEN-L4, …) ; un complément inconnu reste et fait tomber la garde
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)
const WC = (s) => s.split("\n").length;
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const MS = (iso, uhr) => berlinMinuten(iso, uhr) * 60000;

describe("① Mitarbeiter — seulement ce qui change pour lui", () => {
  const basisS = { id: "s1", datum: "2026-12-16", uhrzeit: "07:00-15:00", baustelle: "Baustelle A", beginnMs: MS("2026-12-16", "07:00") };
  it("Schicht modifiée : une phrase (champ, avant → après) et UNE action qui ouvre la Schicht", () => {
    const m = meldungFuer(nurEigenes({ ...basisS, status: "geaendert", aenderungen: [{ feld: "Uhrzeit", alt: "07:00", neu: "09:00" }, { feld: "Treffpunkt", alt: "Tor 1", neu: "Tor 2" }], ziel: { weekTag: "w", block: 1, tag: 2 } }));
    expect(m.satz).toBe("Deine Schicht am Mi 16.12., 07:00 wurde geändert: Uhrzeit 07:00 → 09:00 (+1 weitere). Bitte bestätige neu.");
    expect(m.aktion).toBe("Änderung ansehen");
    expect(m.ziel).toEqual({ weekTag: "w", block: 1, tag: 2 });
  });
  it("réponse attendue, réponse sur une version dépassée, heure déplacée (confirmation gardée), rien pour bestätigt/abgelehnt", () => {
    expect(meldungFuer(nurEigenes({ ...basisS, status: "offen" })).satz).toBe("Bitte bestätige deine Schicht am Mi 16.12., 07:00 · Baustelle A vor Beginn.");
    expect(meldungFuer(nurEigenes({ ...basisS, status: "offen", neueVersion: true })).art).toBe("neue_version");
    expect(meldungFuer(nurEigenes({ ...basisS, status: "bestaetigt", uhrzeitAlt: "07:00", uhrzeitNeu: "08:00" })).satz).toContain("Deine Bestätigung bleibt gültig.");
    expect(meldungFuer(nurEigenes({ ...basisS, status: "bestaetigt" }))).toBe(null);
    expect(meldungFuer(nurEigenes({ ...basisS, status: "abgelehnt" }))).toBe(null);
    expect(meldungFuer(nurEigenes({ ...basisS, status: "offen", darfAntworten: false }))).toBe(null);
  });
  it("jamais le motif d'autrui, jamais un coût : liste blanche (grund, kollegen, kosten, champs inconnus → dehors)", () => {
    const s = maSicht({ schichten: [{ ...basisS, status: "geaendert", grund: "Kollege K krank", kollegen: [{ name: "K", grund: "Urlaub" }], kosten: 320,
      aenderungen: [{ feld: "Grund", alt: "", neu: "Kollege krank" }, { feld: "Baustelle", alt: "Baustelle A", neu: "Baustelle B" }] }] });
    const json = JSON.stringify(s);
    for (const w of ["krank", "Urlaub", "Kollege", "320", "kosten", "Grund"]) expect(json).not.toContain(w);
    expect(s.meldungen[0].satz).toContain("Baustelle Baustelle A → Baustelle B");
  });
  it("réponse restée sur le téléphone : en tête, « wartet auf Senden », sans action, jamais verte ; hors ligne gardé daté", () => {
    const s = maSicht({ schichten: [{ ...basisS, status: "bestaetigt" }], lokal: true, online: false, standMs: 1000 });
    expect(s.meldungen[0].art).toBe("lokal");
    expect(s.meldungen[0].satz).toMatch(/wartet auf Senden/);
    expect(s.meldungen[0].aktion).toBe(null);
    expect(s.leer).toBe(false);
    expect(s.online).toBe(false);
    expect(s.standMs).toBe(1000);
  });
  it("source non lue : « noch nicht vollständig geprüft », jamais « Keine Änderung » (10.4, 10.7)", () => {
    const s = maSicht({ schichten: [], gelesen: false });
    expect(s.zustand).toBe("nicht_gelesen");
    expect(s.leer).toBe(false);
    expect(maSicht({ schichten: [] }).leer).toBe(true);
  });
  it("Schicht déjà commencée : plus « à confirmer » par lui (sauf changement) ; au plus 3, le reste compté ; ordre par échéance", () => {
    const jetzt = MS("2026-12-16", "08:00");
    const liste = [
      { id: "a", datum: "2026-12-16", uhrzeit: "07:00", status: "offen", beginnMs: MS("2026-12-16", "07:00") },
      { id: "b", datum: "2026-12-19", uhrzeit: "07:00", status: "offen", beginnMs: MS("2026-12-19", "07:00") },
      { id: "c", datum: "2026-12-17", uhrzeit: "07:00", status: "offen", beginnMs: MS("2026-12-17", "07:00") },
      { id: "d", datum: "2026-12-18", uhrzeit: "07:00", status: "geaendert", beginnMs: MS("2026-12-18", "07:00") },
      { id: "e", datum: "2026-12-20", uhrzeit: "07:00", status: "offen", beginnMs: MS("2026-12-20", "07:00") },
    ];
    const s = maSicht({ schichten: liste, jetztMs: jetzt });
    expect(s.meldungen.map((m) => m.id)).toEqual(["d", "c", "b"]);
    expect(s.meldungen.length).toBe(MAX_MELDUNGEN);
    expect(s.weitere).toBe(1);
    expect(MA_TEXTE.weitere(1)).toBe("1 weitere im Plan");
  });
  it("textes : jour et heure lus tels quels (aucun fuseau caché), « du », jamais « h »", () => {
    expect(tagText("2026-12-13")).toBe("So 13.12.");
    expect(beginnText("7:00 – 15:00 Uhr")).toBe("07:00");
    expect(beginnText("später")).toBe("");
    const tout = JSON.stringify(maSicht({ schichten: maFiktiv("2026-12-18") }));
    expect(tout).not.toMatch(/\d\s?h\b/);
    expect(tout).toMatch(/Deine|bestätige/);
  });
  it("la copie : trois Schichten à venir (modifiée, à confirmer, heure déplacée), rien de réel", () => {
    const f = maFiktiv("2026-12-18");
    expect(f.map((x) => x.status)).toEqual(["geaendert", "offen", "bestaetigt"]);
    expect(f.every((x) => /^Baustelle [AB]$/.test(x.baustelle))).toBe(true);
    expect(maFiktiv("kaputt")).toEqual([]);
  });
  it("file du téléphone : une clé de confirmation (préfixe de compte toléré) ; les autres clés non", () => {
    expect(antwortWartet([{ key: "state:conf2" }])).toBe(true);
    expect(antwortWartet([{ key: "k7:state:conf" }])).toBe(true);
    expect(antwortWartet([{ key: "state:ln" }, { key: "state:conf2x" }])).toBe(false);
    expect(antwortWartet(null)).toBe(false);
  });
  it("LOT 2 : un jour d'absence ACCORDÉE n'attend aucune réponse ; Anträge non lus → rien retiré ; aucun motif dans la vue", () => {
    const ich = { id: "ma-7", name: "MA T" };
    const sch = [{ id: "a", datum: "2026-12-21", status: "offen" }, { id: "b", datum: "2026-12-22", status: "offen" }, { id: "c", datum: "2026-12-23", status: "geaendert" }];
    const antraege = [
      { typ: "urlaub", status: "genehmigt", maId: "ma-7", von: "2026-12-21", bis: "2026-12-22", grund: "Familienfeier" },
      { typ: "krank", status: "beantragt", maId: "ma-7", von: "2026-12-23", bis: "2026-12-23" },
      { typ: "urlaub", status: "genehmigt", maId: "ma-9", von: "2026-12-23", bis: "2026-12-23" },
    ];
    expect(ohneAbwesenheit(sch, ich, antraege).map((x) => x.id)).toEqual(["c"]);
    expect(ohneAbwesenheit(sch, ich, null).map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(ohneAbwesenheit(sch, ich, antraege, () => "nicht gelesen").map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(ohneAbwesenheit(sch, ich, antraege, () => { throw new Error("x"); }).length).toBe(3);
    const v = JSON.stringify(maSicht({ schichten: ohneAbwesenheit(sch, ich, antraege) }));
    expect(v).not.toMatch(/Familienfeier|urlaub|krank/i);
  });
  it("porte injectée (keine-paie) : sans porte → rien ; avec la porte de l'écran → Schichten en liste blanche", () => {
    const week = { tag: "w51", monday: "2026-12-14" };
    const statusVon = () => ({ st: "geaendert", aenderungen: [{ feld: "Uhrzeit", alt: "07:00", neu: "09:00" }] });
    expect(schichtenAusWoche(week, "MA T", statusVon)).toEqual([]);
    const porte = { alleSchichtenVon: () => [{ id: 7, tag: 2, block: 1, uhrzeit: "07:00-15:00", baustelle: "Baustelle A" }], selbstAntwortErlaubt: () => true };
    const l = schichtenAusWoche(week, "MA T", statusVon, { porte });
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "7", datum: "2026-12-16", status: "geaendert", ziel: { weekTag: "w51", block: 1, tag: 2 } });
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/terrain/maEcht.js"), "utf8")).not.toMatch(/from\s+["'][^"']*bestaetigung\/logic/);
  });
  it("semaines : celle d'aujourd'hui et la suivante", () => {
    const weeks = [{ tag: "w50", monday: "2026-12-07" }, { tag: "w51", monday: "2026-12-14" }, { tag: "w52", monday: "2026-12-21" }];
    expect(wochenUmHeute(weeks, new Date(2026, 11, 18, 12)).map((w) => w && w.tag)).toEqual(["w51", "w52"]);
    expect(wochenUmHeute(weeks, new Date(2026, 11, 27, 12)).map((w) => w && w.tag)).toEqual(["w52", null]);
    expect(wochenUmHeute([], new Date())).toEqual([null, null]);
  });
});

describe("② Leitung — les verdicts du jour en cartes", () => {
  it("mêmes ids que la Lage (copie de référence), le plus grave d'abord, une phrase par carte", () => {
    const ref = referenzVerdikte();
    const k = heuteKarten(ref);
    expect(k.karten.map((x) => x.id).sort()).toEqual(ref.map((v) => v.id).sort());
    expect(k.karten[0].zustand).toBe("nicht_moeglich");
    expect(k.karten.every((x) => typeof x.satz === "string" && x.satz.length > 0)).toBe(true);
    expect(zaehlungText(k.zaehlung)).toBe("1 nicht möglich · 1 zu bestätigen");
  });
  it("motif privé masqué, montant retiré", () => {
    expect(grundOeffentlich("SI fehlt: Mitarbeiter krank gemeldet")).toBe("Eine Person ist nicht verfügbar");
    expect(grundOeffentlich("Urlaub genehmigt")).toBe("Eine Person ist nicht verfügbar");
    expect(grundOeffentlich("Hotel 89 € pro Nacht")).toBe("");
    expect(grundOeffentlich("Team B ohne SA")).toBe("Team B ohne SA");
    const k = heuteKarten([{ id: "v2-x", kurz: "v2·x", zustand: "zu_bestaetigen", baustelle: "A", gruende: ["Arzttermin von K", "Team A ohne SI"], quellen: { Fahrzeuge: "nicht gelesen" } }]);
    expect(JSON.stringify(k)).not.toMatch(/Arzt|K\b/);
    expect(k.karten[0].nichtGelesen).toEqual(["Fahrzeuge"]);
  });
  it("le jour de Berlin : un verdict hors du jour n'est pas une carte du jour (nuit qui commence la veille : gardée)", () => {
    const heute = "2026-12-18";
    const seg = (iso, von, bis) => ({ von: berlinMinuten(iso, von), bis: berlinMinuten(iso, bis) });
    const v = (id, s) => ({ id, kurz: id, zustand: "zu_bestaetigen", baustelle: id, gruende: [], quellen: {}, segment: s });
    const nacht = { von: berlinMinuten("2026-12-17", "22:00"), bis: berlinMinuten("2026-12-18", "06:00") };
    const k = heuteKarten([v("heute", seg(heute, "07:00", "15:00")), v("morgen", seg("2026-12-19", "07:00", "15:00")), v("nacht", nacht)], { heute });
    expect(k.karten.map((x) => x.id).sort()).toEqual(["heute", "nacht"]);
    const t = tagSegment(heute);
    expect(t.bis - t.von).toBe(24 * 60);
    expect(tagSegment("2026-03-29").bis - tagSegment("2026-03-29").von).toBe(23 * 60);   // passage à l'heure d'été
    expect(heuteKarten([], { heute }).leer).toBe(true);
  });
});

describe("③ clé AUS : les hôtes rendent leur élément, le même objet", () => {
  it("v2TerrainHeld et v2TerrainLeitungDazu rendent `el` lui-même", () => {
    const el = h("div", { id: "held" });
    for (const v of AUS_WERTE) {
      karte(v === undefined ? {} : { [V2_ECRAN_TERRAIN]: v });
      expect(terrainAn()).toBe(false);
      expect(v2TerrainHeld(el, { q: null })).toBe(el);
      expect(v2TerrainLeitungDazu(el, {})).toBe(el);
    }
    karte(() => { throw new Error("Karte kaputt"); });
    expect(terrainAn()).toBe(false);
  });
  it("AN, vue empruntée (nurLesen) : `el` lui-même aussi", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an" });
    const el = h("div");
    expect(v2TerrainHeld(el, { nurLesen: true })).toBe(el);
    expect(v2TerrainHeld(el, {})).not.toBe(el);
  });
});

describe("④ clé AN : le rendu", () => {
  it("Mitarbeiter : marque, bandeau Kopie, un bouton par Meldung, hors ligne en texte, heure du dernier stand", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an" });
    const sicht = maSicht({ schichten: maFiktiv("2026-12-18"), online: false, standMs: Date.UTC(2026, 11, 18, 13, 5) });
    const html = r(h(TerrainMaKarte, { sicht, kopie: true }));
    expect(html).toContain("neu · V2");
    expect(html).toContain("alle Daten erfunden");
    expect(html).toContain("data-v2t-offline");
    expect(html).toContain("Stand 14:05");
    expect((html.match(/data-geste="v2t-schicht-oeffnen"/g) || []).length).toBe(sicht.meldungen.filter((m) => m.aktion).length);
    expect(html).not.toMatch(/<select/);
  });
  it("Mitarbeiter : non lu → « Erneut prüfen » ; vide → la phrase de zéro réel", () => {
    expect(r(h(TerrainMaKarte, { sicht: maSicht({ gelesen: false }), onErneut: () => {} }))).toContain("Erneut prüfen");
    expect(r(h(TerrainMaKarte, { sicht: maSicht({}) }))).toContain(MA_TEXTE.leer);
  });
  it("Leitung : une carte par verdict, l'id du verdict, « Schichten prüfen » seulement si l'hôte sait naviguer", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an" });
    const k = heuteKarten(referenzVerdikte());
    const sans = r(h(TerrainLeitungKarten, { karten: k, kopie: true }));
    for (const x of k.karten) expect(sans).toContain(`data-verdikt-karte="${x.id}"`);
    expect(sans).not.toContain("v2-schichten-pruefen");
    const avec = r(h(TerrainLeitungKarten, { karten: k, onGehZu: () => {}, ort: "lage" }));
    expect(avec).toContain("Schichten prüfen");
    expect(avec).toContain("In der Lage");
    expect(avec).toContain("v2t-nurtel");
  });
  it("« In der Lage » : ouvre le bloc du même id ; absent → faux, sans erreur", () => {
    const det = { open: false }; let vu = false;
    const block = { closest: () => det, scrollIntoView: () => { vu = true; } };
    const doc = { querySelector: (sel) => (sel.includes('data-verdikt="v2-abc"') && sel.includes("v2.lage.kopf") ? block : null) };
    expect(zumVerdikt("v2-abc", "lage", doc)).toBe(true);
    expect(det.open).toBe(true); expect(vu).toBe(true);
    expect(zumVerdikt("v2-zzz", "lage", doc)).toBe(false);
    expect(zumVerdikt("v2-abc", "ailleurs", doc)).toBe(false);
  });
});

describe("⑤ gardes", () => {
  const T = "src/modules/v2/ansicht/terrain";
  const dateien = fs.readdirSync(path.join(WURZEL, T)).filter((f) => /^[^.].*\.(jsx?|mjs)$/.test(f)).map((f) => `${T}/${f}`);
  it("hôtes : une ligne existante complétée, aucune ligne ajoutée", () => {
    for (const p of ["src/modules/ma-design/MaHeute.jsx", "src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/planHost.jsx"]) expect(WC(lies(p)), p).toBe(WC(basis(p)));
    expect(ohneErgaenzungen(lies("src/modules/zwillingRegler/leitstand/Leitstand.jsx")), "Leitstand.jsx à l'octet (banc V2-RACCORD)").toBe(basis("src/modules/zwillingRegler/leitstand/Leitstand.jsx"));
    for (const p of ["src/legacy/App.jsx", "src/components/AssistentFrage.jsx"]) { try { expect(ohneReiterEmoji(vorParcours(p, lies(p)), p), p).toBe(basisVon(p)); } catch (e) { if (!/ENOENT|exists on disk/.test(String(e))) throw e; } }
  });
  it("App.jsx : depuis la base, seul R7-FIX 7c9d345f77 (3 lignes existantes complétées, AUS = inchangé) ; aucune ligne ajoutée", () => {
    const vorher = basis("src/legacy/App.jsx"); const r7 = APP_R7("src/legacy/App.jsx");
    expect((r7.match(/\n/g) || []).length).toBe((vorher.match(/\n/g) || []).length);
    const a = vorher.split("\n"); const b = r7.split("\n");
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([96, 9892, 22457]);
  });
  it("aucune écriture, aucun envoi, aucune notification, aucune affectation ; aucune paie, aucun supabase", () => {
    for (const p of dateien) {
      const s = lies(p);
      expect(s, p).not.toMatch(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.update\(|\.upsert\(|antworten\(|wocheBestaetigen\(|benachrichtig\w*\(|notif\w*\(|push\w*Senden)/);
      expect(s, p).not.toMatch(/supabase|lohn|AbwesenheitenView|vertretungQuelle|lib\/woche\.js/i);
    }
  });
  it("interface : pas de <select>, pas de px hors 1px, « Std. » jamais « h »", () => {
    for (const p of dateien) {
      const s = lies(p);
      expect(s, p).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), p).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, p).not.toMatch(/\d\s?h\b["'` <]/);
    }
  });
});
