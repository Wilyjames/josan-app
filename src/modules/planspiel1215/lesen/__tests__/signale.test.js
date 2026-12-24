// ============================================================
//  PLANSPIEL 1215 · LOT O2 — BANC DU LECTEUR « signale.js ».
//   ① les tables recopiées = leur source en prod (stand.js, entscheidungen.js, migrations 170000, 661000, 731400) ;
//   ② données inventées : catalogue, Zielschirm, droits, clés AUS / AN, « nicht gemessen » jamais 0 ;
//   ③ contre-calcul avec les VRAIES fonctions de la prod (entscheidungen, roles, rechteSpeicher, katalogAuszug) ;
//   ④ contre-calcul contre la maquette V23 (signale-app.json, stadt.json konzept.ereignisse), recopiée ci-dessous.
//  Aucun nom réel, aucune donnée de paie, aucun appel réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { lesenSignale, BUERO, GESCHUETZT, EREIGNIS_ALT, START_ZIEL, LAGE, bueroDerZeile } from "../signale.js";
import { REGEL_ANKER, EREIGNIS_ANKER, EREIGNIS_GESCHUETZT } from "../../../zwillingRegler/anker.js";
import { BUERO_PROFILE, profileDerZeile } from "../../../zwillingRegler/stand.js";
import { ZWILLING_GESCHUETZT, regelVon, zielFuer } from "../../../../lib/entscheidungen.js";
import { ansichtenVon, DROLE_LABEL, setRollenSchalter, LAGE_ANSICHT } from "../../../../lib/roles.js";
import { rechtOderStandard } from "../../../../lib/rechteSpeicher.js";
import { katalogZeile } from "../../../zwillingRegler/q1Konzept/katalogAuszug.js";
import profilVerteilung from "../../../tagesbericht/profilVerteilungV2.json";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const KATALOG = JSON.parse(lies("docs/ZWILLING-1213/KATALOG-1213.json"));
const ZEILE = new Map(KATALOG.map((z) => [z.id, z]));

// La carte de la prod du 15.12 (fixture du dépôt) : seules les clés du lecteur en sont extraites.
const KARTE_PROD = JSON.parse(lies("src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json"));
const SCHLUESSEL = ["zwilling:katalog_verteilung_1213", "zwilling:alt_rueckbau_1213", "zwilling:katalog_ueberall_1213",
  "zwilling:concept_reste_1213", "n3:q2_reste_1213", "entscheidungen:nur_recht"];
const karteProd = () => { const k = KARTE_PROD.read_from || KARTE_PROD; return Object.fromEntries(SCHLUESSEL.map((s) => [s, k[s]])); };
const ALLE_AN = Object.fromEntries(SCHLUESSEL.map((s) => [s, "an"]));

// L'état que zwilling_katalog_stand livrerait : les lignes regel/signal (REGEL_ANKER), profils du catalogue 13.12.
const standAusKatalog = () => ({
  zeilen: new Map([...new Set(Object.values(REGEL_ANKER).map((a) => a.id))].map((id) => [id, profileDerZeile(ZEILE.get(id).v)])),
  gelesenAm: "2026-12-15T08:00:00Z",
});
const prodQuellen = (extra = {}) => ({
  schalter: karteProd(), verteilungStand: standAusKatalog(), katalogZeile, regelVon, zielFuer, ansichtenVon,
  rechtOderStandard, profilLabel: DROLE_LABEL, profilVerteilung, ...extra,
});
const sig = (r, id) => r.eintraege.find((e) => e.art === "signal" && e.id === id);
const ev = (r, id) => r.eintraege.find((e) => e.art === "ereignis" && e.id === id);

const V23_SIGNALE = Object.freeze({"schicht_problem": ["einsatzleiter", "qm"], "ln_fehlt": ["lnb"], "ln_abgelehnt": ["lnb"], "schicht_unbestaetigt": ["einsatzleiter"], "kraftstoff_offen": ["kraftstoff"], "beleg_fehlt": ["kraftstoff"], "ma_nicht_planbar": ["chefin", "einsatzleiter", "verwaltung"], "aufgabe_ueberfaellig": ["teamleiter"], "einweisung_fehlt": ["einsatzleiter", "qm"], "kontrolle_offen": ["master", "chefin", "einsatzleiter", "qm"], "abwesenheit_offen": ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "unterkunft", "fahrgemeinschaft", "qm"], "material_nicht_bereit": ["material"], "unterkunft_fehlt": ["unterkunft"], "lohn_ist_abweichung": ["master", "chefin", "teamleiter", "lohn", "qm"], "fahrt_nach_planaenderung": ["einsatzleiter", "fahrgemeinschaft"], "bericht_kritisch": ["chefin"], "aufgabe_blockiert": ["teamleiter"], "lohn_abrechnung_ungesehen": ["master", "chefin", "teamleiter"], "ln_scan_ohne_zuordnung": ["lnb"], "ln_freigabe_ohne_empfaenger": ["lnb"], "ln_unterschrift_fehlt": ["lnb"], "ln_ruecklauf_zu_pruefen": ["lnb"], "ln_zuordnung_abweichung": ["lnb"], "pflicht_vor_einsatz": ["verwaltung"], "ln_korrektur_angefordert": ["lnb"], "nachweis_laeuft_ab": ["einsatzleiter", "verwaltung"], "fahrzeug_tuev_laeuft_ab": ["fuhrpark", "material"], "fuehrerschein_laeuft_ab": ["fuhrpark", "material"], "material_rueckgabe_ueberfaellig": ["material"], "monat_nicht_abschliessbar": ["master", "chefin", "teamleiter", "lohn", "qm"], "nk_wirksamkeit_offen": ["qm"], "nk_frist_ueberschritten": ["qm"], "dokument_auffaelligkeit": ["master"], "kette_schritt_wartet": ["master", "einsatzleiter"], "nk_bewertung_offen": ["master", "qm"], "anforderung_ueberfaellig_bestaetigung": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_ln": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_kraftstoff": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_verfuegbarkeit": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_anschlaege": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_checkliste": ["einsatzleiter", "lohn"], "tausch_offen": ["master", "einsatzleiter"], "lv_alarm": ["projektmanager"], "bestand_niedrig": ["master", "material"], "fahrzeug_bedarf": ["fuhrpark"], "rechnung_fehlt": ["master", "lnb"]});
const V23_EREIGNISSE = Object.freeze({"krank": ["chefin", "einsatzleiter"], "planaenderung": ["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"], "auftrag": ["statistiker", "fuhrpark", "projektmanager"], "baustellenende": ["einsatzleiter", "fuhrpark"], "aufnahme": ["lohn", "material"], "ablauf": ["verwaltung"], "ln_abgelehnt": ["lnb"], "unfall": ["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"]});

describe("① les tables recopiées sont celles de la prod", () => {
  it("BUERO = stand.js BUERO_PROFILE = zwilling_buero_profile()", () => {
    expect([...BUERO]).toEqual([...BUERO_PROFILE]);
    const sql = lies("supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql");
    const m = /zwilling_buero_profile\(\)\s*returns text\[\][^$]*\$\$\s*select array\[([^\]]+)\]/.exec(sql);
    expect(m[1].replace(/\s+/g, "").split(",").map((x) => x.replace(/'/g, ""))).toEqual([...BUERO]);
  });
  it("LAGE = ZWILLING_HEIM (entscheidungen.js) = LAGE_ANSICHT (roles.js)", () => {
    expect(LAGE).toBe(LAGE_ANSICHT);
    expect(lies("src/lib/entscheidungen.js")).toContain('const ZWILLING_HEIM = "lage";');
  });
  it("GESCHUETZT = ZWILLING_GESCHUETZT (entscheidungen.js)", () => {
    expect([...GESCHUETZT]).toEqual([...ZWILLING_GESCHUETZT]);
  });
  it("EREIGNIS_ALT = la liste d'hier de zwilling_ereignis_profile (dernier corps, 20261219503600 = 20261213170000 + chat_problem)", () => {
    // n°66 (C3 NP-1220) : une migration dont le NOM est de la paie n'est jamais lue (exclue par le nom AVANT la lecture, comptée : 79).
    // Limite déclarée : « le dernier corps » s'entend hors migrations de paie.
    const alleSql = fs.readdirSync(path.join(WURZEL, "supabase/migrations")).filter((f) => f.endsWith(".sql"));
    const dateien = alleSql.filter((f) => !/lohn/i.test(f)).sort();
<<<<<<< HEAD
    expect(alleSql.length - dateien.length, "migrations de paie exclues par le nom (limite déclarée, n°66)").toBe(85);   // + 1 : 20261224011300_material_lohnabzug_1224 (A4), qui ne nomme pas zwilling_ereignis_profile.   // + 1 : 20261224009200_lohnkosten_server_rechnen_1224, qui ne nomme pas zwilling_ereignis_profile.   // + 1 : 20261224003700_lohn_freigegeben_frage_1224.   // + 1 : 20261224000600_lohn_auszahlung_1224 (h108), qui ne nomme pas zwilling_ereignis_profile   // + 1 : 20261223638000_dossier_lohn_einmal_1223 (SRV2) : elle crée netz_teile_lohn_schritt_1223 et rien de ce que cet essai cherche   // 81 depuis 20261223520400_verlauf_lohnsaetze_1223, qui ne touche pas zwilling_ereignis_profile ; 80 depuis 20261223460000_lohn_feiertag_namen_1223 (P7, 23.12) (24.12 : 520400 sort de la tête, ordre du Chef)
=======
    expect(alleSql.length - dateien.length, "migrations de paie exclues par le nom (limite déclarée, n°66)").toBe(85);   // + 1 : 20261224011300_material_lohnabzug_1224, qui ne nomme pas zwilling_ereignis_profile.   // + 1 : 20261224009200_lohnkosten_server_rechnen_1224, qui ne nomme pas zwilling_ereignis_profile.   // + 1 : 20261224003700_lohn_freigegeben_frage_1224.   // + 1 : 20261224000600_lohn_auszahlung_1224 (h108), qui ne nomme pas zwilling_ereignis_profile   // + 1 : 20261223638000_dossier_lohn_einmal_1223 (SRV2) : elle crée netz_teile_lohn_schritt_1223 et rien de ce que cet essai cherche   // 81 depuis 20261223520400_verlauf_lohnsaetze_1223, qui ne touche pas zwilling_ereignis_profile ; 80 depuis 20261223460000_lohn_feiertag_namen_1223 (P7, 23.12) (24.12 : 520400 sort de la tête, ordre du Chef)
>>>>>>> 2dc26d91df3a3e7961e419976c049fca3a9075a1
    const letzte = dateien.filter((f) => /function public\.zwilling_ereignis_profile\(/.test(lies(`supabase/migrations/${f}`))).pop();
    expect(letzte).toBe("20261219503600_v2_chat_ereignis.sql");   // F55 (compte 2) : redéfinit profile — corps d'hier + le bras chat_problem
    const sql = lies(`supabase/migrations/${letzte}`);
    const koerper = sql.slice(sql.indexOf("function public.zwilling_ereignis_profile("));
    const gefunden = {};
    for (const m of koerper.slice(0, koerper.indexOf("end::text[]")).matchAll(/when '([a-z_]+)'\s+then (?:case when [^\n]*? then )?array\[([^\]]+)\]/g)) {
      gefunden[m[1]] = m[2].split(",").map((x) => x.trim().replace(/'/g, ""));
    }
    expect(gefunden).toEqual(JSON.parse(JSON.stringify(EREIGNIS_ALT)));
    expect(koerper).toContain("p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall')");
  });
  it("START_ZIEL = n3_ereignis_start_ziel (20261213661000) ; planaenderung, krankmeldung, arbeitsunfall : rien", () => {
    const sql = lies("supabase/migrations/20261213661000_n3_ereignis_start.sql");
    const gefunden = {};
    for (const m of sql.matchAll(/when '([a-z_]+)'\s+then '(\{[^']+\})'::jsonb/g)) gefunden[m[1]] = JSON.parse(m[2]);
    expect(gefunden).toEqual(JSON.parse(JSON.stringify(START_ZIEL)));
    for (const a of ["planaenderung", "krankmeldung", "arbeitsunfall"]) expect(START_ZIEL[a]).toBeUndefined();
  });
  it("Krankmeldung → Ausfall : profils de « ausfall » + Einsatzleitung (20261213731400)", () => {
    const sql = lies("supabase/migrations/20261213731400_n3_krank_ausfall.sql");
    expect(sql).toContain("unnest(public.zwilling_ereignis_profile('ausfall') || 'einsatzleiter'::text)");
    expect(sql).toContain("array_agg(distinct x order by x)");
    expect(sql).toContain("perform public.n3_ereignis_start(v_id)");
  });
  it("les rattachements d'événement protégés de la prod sont bien gardés sur la liste d'hier", () => {
    for (const a of EREIGNIS_GESCHUETZT) expect(["krankmeldung", "arbeitsunfall"]).toContain(a);
    expect(EREIGNIS_ANKER.planaenderung).toBeUndefined();
  });
  it("bueroDerZeile = profileDerZeile (stand.js) restreint au bureau, sur toutes les lignes du catalogue", () => {
    for (const z of KATALOG) expect(bueroDerZeile(z.v)).toEqual(profileDerZeile(z.v).filter((p) => BUERO.includes(p)));
  });
  it("le module est pur : aucun import React, supabase, fetch", () => {
    const src = lies("src/modules/planspiel1215/lesen/signale.js");
    const imports = [...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
    expect(imports).toEqual(["../../zwillingRegler/anker.js"]);
    expect(src).not.toMatch(/\bfetch\(|supabase\.|from "react"|<select|\d+px/);
  });
});

describe("② données inventées", () => {
  const regeln = { schicht_problem: { regel: "schicht_problem", ziel: "plan", text: "Schicht mit Problem" },
    lohn_abrechnung_ungesehen: { regel: "lohn_abrechnung_ungesehen", ziel: "durchfuehrung", text: "Abrechnung ungesehen", nurRecht: "x.recht", nurFuer: ["chefin"] },
    abwesenheit_offen: { regel: "abwesenheit_offen", ziel: "abwesenheiten", text: "Abwesenheit offen" } };
  const erfunden = (extra = {}) => ({
    schalter: { ...ALLE_AN },
    verteilungStand: { zeilen: [{ id: REGEL_ANKER.schicht_problem.id, v: ["qm", "mitarbeiter", "unbekannt"] }] },
    regelVon: (r) => regeln[r] || { regel: r, ziel: "plan", text: r },
    zielFuer: (r) => (regeln[r] || { ziel: "plan" }).ziel,
    ansichtenVon: (p) => ({ chefin: ["plan", "durchfuehrung", "abwesenheiten"], verwaltung: ["abwesenheiten"], einsatzleiter: ["plan"], qm: [LAGE] })[p] || [],
    rechtOderStandard: (recht, p, liste) => (liste || []).includes(p),
    katalogZeile: (id) => (id === EREIGNIS_ANKER.neuer_auftrag ? { id, v: ["cockpit"] } : null),
    profilVerteilung: { ablaeufe: [{ id: "abwesenheit_ersatz", name: "Ersatz" }, { id: "neue_baustelle", name: "Neue Baustelle" }, { id: "ln_anforderung", name: "LN anfordern" }],
      nicht_anwendbar: [{ ablauf_id: "abwesenheit_ersatz", nr: 1, grund: "lohn" }] },
    ...extra,
  });
  it("catalogue : la ligne décide (mitarbeiter et inconnus écartés), Etappe 8 AN", () => {
    const r = lesenSignale(erfunden(), { profil: "qm", heute: "2026-12-15" });
    expect(sig(r, "schicht_problem")).toMatchObject({ weg: "katalog", an: ["qm"], fuerMich: true, satz: "Kommt zu dir." });
  });
  it("catalogue : sans l'écran ni la Lage, pas de fait ; avec la Lage seule, il arrive dans la Lage", () => {
    const ohne = lesenSignale(erfunden({ verteilungStand: { zeilen: [{ id: REGEL_ANKER.schicht_problem.id, v: ["qm", "lohn", "verwaltung"] }] },
      ansichtenVon: (p) => ({ qm: ["plan"], lohn: [LAGE] })[p] || [] }), {});
    expect(sig(ohne, "schicht_problem")).toMatchObject({ an: ["lohn", "qm"], inLage: ["lohn"] });
  });
  it("rueckbau AUS : Zielschirm + catalogue, dans l'ordre de la prod", () => {
    const r = lesenSignale(erfunden({ schalter: { ...ALLE_AN, "zwilling:alt_rueckbau_1213": "aus" } }), { profil: "chefin" });
    expect(sig(r, "schicht_problem")).toMatchObject({ weg: "zielschirm+katalog", an: ["chefin", "einsatzleiter", "qm"] });
  });
  it("protégés : écran cible + droit nurRecht ; le catalogue ne les ouvre jamais", () => {
    const r = lesenSignale(erfunden(), { profil: "verwaltung" });
    expect(sig(r, "abwesenheit_offen")).toMatchObject({ geschuetzt: true, weg: "zielschirm", an: ["chefin", "verwaltung"], fuerMich: true });
    expect(sig(r, "lohn_abrechnung_ungesehen").an).toEqual(["chefin"]);
    const ohneRecht = lesenSignale(erfunden({ schalter: { ...ALLE_AN, "entscheidungen:nur_recht": "aus" } }), {});
    expect(sig(ohneRecht, "lohn_abrechnung_ungesehen").an).toEqual(["chefin"]);   // seule la GF atteint l'écran inventé
  });
  it("verteilung AUS : tout suit le Zielschirm", () => {
    const r = lesenSignale(erfunden({ schalter: { ...ALLE_AN, "zwilling:katalog_verteilung_1213": "aus" } }), {});
    expect(sig(r, "schicht_problem")).toMatchObject({ weg: "zielschirm", an: ["chefin", "einsatzleiter"] });
  });
  it("rien de lisible → « nicht gemessen », jamais 0", () => {
    const r = lesenSignale({}, { profil: "qm" });
    expect(r.eintraege.filter((e) => e.art === "signal").every((e) => e.an === null && e.anzahl === null)).toBe(true);
    expect(r.stand.signale.fuerMich).toBeNull();
    expect(r.nichtGemessen.map((n) => n.id)).toContain("schalter");
    expect(sig(r, "ln_fehlt").satz).toBe("Wer das bekommt: nicht gemessen.");
    // clés AUS : pas d'Etappe 8 pour les événements, aucune Störung, aucun départ
    expect(ev(r, "neuer_auftrag").an).toEqual([...EREIGNIS_ALT.neuer_auftrag]);
    expect(ev(r, "sperrpause")).toBeUndefined();
    expect(ev(r, "neuer_auftrag").startet.tun).toBeNull();
  });
  it("verteilung AN mais état pas lu → nommé dans nichtGemessen", () => {
    const r = lesenSignale(erfunden({ verteilungStand: null }), {});
    expect(r.nichtGemessen.map((n) => n.id)).toContain("verteilungStand");
  });
  it("événements : catalogue (cockpit déplié), Ausfall, Planänderung, ligne illisible", () => {
    const r = lesenSignale(erfunden(), { profil: "einsatzleiter", heute: "2026-12-15" });
    expect(ev(r, "neuer_auftrag").an).toEqual([...BUERO]);
    expect(ev(r, "neuer_auftrag").startet).toMatchObject({ tun: "starten", ablauf: "neue_baustelle", nr: 1 });
    expect(ev(r, "krankmeldung")).toMatchObject({ fakt: "ausfall", name: "Ausfall", an: ["chefin", "einsatzleiter"], fuerMich: true });
    expect(ev(r, "krankmeldung").startet).toMatchObject({ tun: "starten", ablauf: "abwesenheit_ersatz", lohnSchritt: true });
    expect(ev(r, "planaenderung").startet.tun).toBeNull();
    expect(ev(r, "ln_abgelehnt").startet.tun).toBe("melden");
    expect(ev(r, "baustellenende").an).toBeNull();   // ligne ni dans l'état ni dans le catalogue inventé
    expect(ev(r, "aufnahme").startet).toMatchObject({ tun: null, satz: "Der Ablauf fehlt in der Verteilung: nichts wird gestartet." });
    expect(r.nichtGemessen.map((n) => n.id)).toContain("ereignis:baustellenende");
    expect(r.nichtGemessen.map((n) => n.id)).toContain("ereignisStarts");
    expect(r.stand.ereignisse.fuerMich).toBeNull();
  });
  it("départs lus : comptés par art", () => {
    const r = lesenSignale(erfunden({ ereignisStarts: { starts: [{ art: "ausfall", gestartet: false, stand: "offen" }, { art: "ausfall", gestartet: true }] } }), {});
    expect(ev(r, "krankmeldung").live).toEqual({ angestossen: 2, gestartet: 1, wartet: 1 });
    expect(ev(r, "planaenderung").live).toEqual({ angestossen: 0, gestartet: 0, wartet: 0 });
  });
});

describe("③ + ④ contre-calcul : vraies fonctions de la prod, puis maquette V23", () => {
  // roles.js lit la carte comme dans l'app (data/backendFlag.js : setRollenSchalter(readFromKarte)) — ici la carte prod du 15.12
  setRollenSchalter(() => KARTE_PROD.read_from || KARTE_PROD);
  const r = lesenSignale(prodQuellen(), { profil: "einsatzleiter", heute: "2026-12-15" });
  const signale = r.eintraege.filter((e) => e.art === "signal");
  const ereignisse = r.eintraege.filter((e) => e.art === "ereignis");
  it("46 signaux : 42 par le catalogue, 4 protégés par l'écran cible, tout mesuré", () => {
    expect(signale).toHaveLength(46);
    expect(r.stand.signale).toMatchObject({ gesamt: 46, katalog: 42, zielschirm: 4, geschuetzt: 4 });
    expect(signale.every((s) => Array.isArray(s.an))).toBe(true);
    expect(r.nichtGemessen.filter((n) => n.id.startsWith("signal:"))).toEqual([]);
  });
  it("chaque signal : mêmes destinataires que la maquette V23", () => {
    const diff = signale.filter((s) => JSON.stringify(s.an) !== JSON.stringify(V23_SIGNALE[s.id])).map((s) => [s.id, s.an, V23_SIGNALE[s.id]]);
    expect(diff).toEqual([]);
    expect(Object.keys(V23_SIGNALE).sort()).toEqual(signale.map((s) => s.id).sort());
  });
  it("les 42 du catalogue = la ligne REGEL_ANKER du catalogue 13.12, profils du bureau, chacun avec un écran (le sien ou la Lage)", () => {
    for (const s of signale.filter((x) => x.weg === "katalog")) {
      expect(s.an).toEqual(bueroDerZeile(ZEILE.get(REGEL_ANKER[s.id].id).v));
      for (const p of s.an) expect(ansichtenVon(p).includes(zielFuer(s.id, p)) || ansichtenVon(p).includes(LAGE)).toBe(true);
    }
  });
  it("droits d'écran réels : chaque destinataire de signal ouvre son écran ou sa Lage (roles.js, carte prod)", () => {
    const ohneSchirm = signale.flatMap((s) => s.an.filter((p) => !ansichtenVon(p).includes(zielFuer(s.id, p)) && !ansichtenVon(p).includes(LAGE)).map((p) => `${s.id}:${p}`));
    expect(ohneSchirm).toEqual([]);
  });
  it("8 événements du concept + 2 Störungen : mêmes destinataires que la maquette V23", () => {
    expect(ereignisse.filter((e) => e.konzept)).toHaveLength(8);
    expect(ereignisse.filter((e) => !e.konzept).map((e) => e.id)).toEqual(["sperrpause", "panne"]);
    const diff = ereignisse.filter((e) => e.konzept && JSON.stringify(e.an) !== JSON.stringify(V23_EREIGNISSE[e.bild])).map((e) => [e.id, e.an, V23_EREIGNISSE[e.bild]]);
    expect(diff).toEqual([]);
  });
  it("ce que chaque événement démarre (n3_ereignis_start)", () => {
    const start = Object.fromEntries(ereignisse.map((e) => [e.id, e.startet.tun ? `${e.startet.tun}:${e.startet.ablauf}#${e.startet.nr}` : null]));
    expect(start).toEqual({
      krankmeldung: "starten:abwesenheit_ersatz#1", planaenderung: null, neuer_auftrag: "starten:neue_baustelle#1",
      baustellenende: "starten:baustellenende#1", aufnahme: "starten:neueinstellung#1", nachweis_ablauf: "starten:nachweis_ablauf#1",
      ln_abgelehnt: "melden:ln_anforderung#4", arbeitsunfall: null, sperrpause: null, panne: null,
    });
    expect(r.stand.ereignisse).toMatchObject({ starten: 5, melden: 1 });
    expect(ev(r, "krankmeldung").startet.lohnSchritt).toBe(true);
    expect(ev(r, "neuer_auftrag").startet.ablaufName).toBe(profilVerteilung.ablaeufe.find((a) => a.id === "neue_baustelle").name);
  });
  it("le lecteur n'écrit jamais « krank » de lui-même (seul le nom officiel de l'Ablauf de la prod le porte)", () => {
    for (const e of r.eintraege) expect(`${e.name} ${e.hinweis || ""} ${e.satz.replace(/„[^“]*“/g, "")}`).not.toMatch(/krank/i);
  });
  it("E3 (FOND-V23) : Teamleiter et lohnmonat suivent la clé lohn:teamleiter_lesen (roles.js#tlLohnSicht, après la matrice)", () => {
    const k = KARTE_PROD.read_from || KARTE_PROD;
    expect(k["lohn:teamleiter_lesen"]).toBe("an");   // carte prod du 15.12
    const ziel = ["master", "chefin", "teamleiter", "lohn", "qm"];
    expect(sig(r, "lohn_ist_abweichung").an).toEqual(ziel);
    expect(sig(r, "monat_nicht_abschliessbar").an).toEqual(ziel);
    expect(r.eintraege.filter((e) => e.art === "signal" && e.an.includes("teamleiter"))).toHaveLength(6);
    setRollenSchalter(() => ({ ...k, "lohn:teamleiter_lesen": "aus" }));
    try {
      const aus = lesenSignale(prodQuellen(), { profil: "teamleiter" });
      expect(sig(aus, "lohn_ist_abweichung").an).toEqual(["master", "chefin", "lohn", "qm"]);
      expect(aus.stand.signale.fuerMich).toBe(4);
    } finally { setRollenSchalter(() => k); }
  });
  it("profil einsatzleiter : son compte", () => {
    expect(r.stand.signale.fuerMich).toBe(signale.filter((s) => s.an.includes("einsatzleiter")).length);
    expect(r.stand.signale.fuerMich).toBe(Object.values(V23_SIGNALE).filter((a) => a.includes("einsatzleiter")).length);
  });
});
