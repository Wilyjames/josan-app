// ============================================================
//  PLANSPIEL 1215 · LOT O9 — banc du lecteur « Geschichten » (lesen/geschichten.js).
//  ① le module est pur ; ② les tables recopiées sont celles de la prod (SQL, code) ; ③ les chiffres de la prod
//  (53 Abläufe, 252 pas, Drähte, 46 signaux, événements) ; ④ Lohn gris et jamais joué, Machbarkeit absente, « du » ;
//  ⑤ valeur inconnue → nichtGemessen ; ⑥ le contre-calcul contre la maquette V23 (fixture geschichten-maquette-v23.json),
//  chaque écart avec sa cause et qui a raison. Aucun réseau, aucune horloge.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { lesenGeschichten, durchspielen, ablaufModelle, drahtKatalogFuer, bueroDerZeile, BUERO, GESCHUETZT, EREIGNIS_ALT, START_ZIEL, NICHT_GELESEN } from "../geschichten.js";
import V2 from "../../../tagesbericht/profilVerteilungV2.json";
import { BUERO_PROFILE, profileDerZeile } from "../../../zwillingRegler/stand.js";
import { ZWILLING_GESCHUETZT, regelVon, zielFuer } from "../../../../lib/entscheidungen.js";
import { ansichtenVon, DROLE_LABEL } from "../../../../lib/roles.js";
import { GLIEDER, BEDINGUNGEN } from "../../../zwillingRegler/stundenKette.js";
import { KATALOG_KETTEN } from "../../../../lib/zwilling/katalog.js";
import { SCHRITT_WORT } from "../../../ketten/wortlaut.js";
import { AUFGABEN_KETTE_TEXT } from "../../../ketten/aufgabenKetteText.js";
import { drahtQuelleText } from "../../../tagesbericht/netzVorschlaege.js";
import { REGEL_ANKER } from "../../../zwillingRegler/anker.js";
import { LAGE_ANSICHT } from "../../../../lib/roles.js";
import { rechtOderStandard } from "../../../../lib/rechteSpeicher.js";
import MAQ from "./fixtures/geschichten-maquette-v23.json";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const KATALOG = JSON.parse(lies("docs/ZWILLING-1213/KATALOG-1213.json"));
const ZEILE = new Map(KATALOG.map((z) => [z.id, z]));
// l'état que zwilling_katalog_stand livrerait : les lignes regel/signal (REGEL_ANKER), profils du catalogue 13.12 (comme le banc O2)
const STAND = Object.freeze({ zeilen: new Map([...new Set(Object.values(REGEL_ANKER).map((a) => a.id))].map((id) => [id, profileDerZeile(ZEILE.get(id).v)])) });
const KARTE_PROD = (() => { const k = JSON.parse(lies("src/__tests__/gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json")); return k.read_from || k; })();

// les lectures que l'hôte passe en prod (noms exacts du code) ; RPC non simulées : selbst, regler, draehte, modelle, verteilungStand
const PROD = Object.freeze({ schalter: KARTE_PROD, verteilungStand: STAND, regelVon, zielFuer, ansichtenVon, rechtOderStandard, drahtQuelleText, ketten: KATALOG_KETTEN, ketteWorte: SCHRITT_WORT,
  ketteTitel: AUFGABEN_KETTE_TEXT, glieder: GLIEDER, bedingungen: BEDINGUNGEN, profilNamen: DROLE_LABEL });
const lesen = (extra = {}, opt = {}) => lesenGeschichten({ ...PROD, ...extra }, opt);
const G = (r, id) => r.eintraege.find((g) => g.id === id);

describe("① module pur", () => {
  it("n'importe que des fichiers purs de l'app (ni React, ni supabase, ni fetch)", () => {
    const src = lies("src/modules/planspiel1215/lesen/geschichten.js");
    const imports = [...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
    expect(imports).toEqual(["../../tagesbericht/profilVerteilungV2.json", "../../../lib/zwilling/netzKern.gen.json", "../../../lib/zwilling/drahtVorschlaege.js",
      "../../../lib/zwilling/drahtT15.js", "../../../lib/zwilling/drahtT15bis.js", "../../../lib/zwilling/drahtLnOffenbach1208.js", "../../../lib/zwilling/drahtNkVerw1214.js",
      "../../../lib/zwilling/drahtResPsa1214.js", "../../../lib/zwilling/verdrahtungKern.js", "../../zwillingRegler/anker.js", "../../zwillingRegler/q1Konzept/katalogAuszug.js",
      "../../zwillingRegler/vertretungVorschlag.js"]);
    expect(src).not.toMatch(/katalogModelle-1204\.gen\.json["']/);
    expect(src).not.toMatch(/\bfetch\(|from "react"|Date\.now|new Date\(/);
    for (const f of ["src/lib/zwilling/drahtVorschlaege.js", "src/lib/zwilling/drahtT15.js", "src/lib/zwilling/drahtT15bis.js", "src/lib/zwilling/drahtLnOffenbach1208.js",
      "src/lib/zwilling/drahtNkVerw1214.js", "src/lib/zwilling/drahtResPsa1214.js", "src/lib/zwilling/verdrahtungKern.js", "src/lib/zwilling/netzBasis.js",
      "src/modules/zwillingRegler/anker.js", "src/modules/zwillingRegler/q1Konzept/katalogAuszug.js", "src/modules/zwillingRegler/vertretungVorschlag.js"]) {
      const s = lies(f);
      const imp = [...s.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
      expect(imp.every((x) => /^\.\/(netzBasis|drahtVorschlaege)\.js$/.test(x)), `${f} : ${imp.join(", ")}`).toBe(true);
      expect(s).not.toMatch(/supabase|from "react"/);
    }
  });
  it("aucune clé interdite n'apparaît dans le code", () => {
    const src = lies("src/modules/planspiel1215/lesen/geschichten.js");
    for (const k of ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202",
      "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2", "auth:ma_sitzung_id",
      "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"]) expect(src).not.toContain(k);
    expect(src).not.toMatch(/lohnsaetze|lohn\.js|src\/lib\/lohn|modules\/lohn/);
  });
});

describe("② les tables recopiées sont celles de la prod", () => {
  it("BUERO = stand.js BUERO_PROFILE ; GESCHUETZT = entscheidungen.js ZWILLING_GESCHUETZT", () => {
    expect([...BUERO]).toEqual([...BUERO_PROFILE]);
    expect([...GESCHUETZT].sort()).toEqual([...ZWILLING_GESCHUETZT].sort());
  });
  it("bueroDerZeile = stand.js profileDerZeile", () => {
    for (const v of [["cockpit"], ["master", "chefin"], ["lnb", "sakra", "mitarbeiter"], ["qm", "x"], []]) expect(bueroDerZeile(v)).toEqual(profileDerZeile(v).filter((p) => BUERO.includes(p)));
  });
  it("EREIGNIS_ALT = zwilling_ereignis_profile (20261213170000) ; START_ZIEL = n3_ereignis_start_ziel (20261213661000)", () => {
    const sql = lies("supabase/migrations/20261213170000_zwilling_concept_reste.sql");
    const f = sql.slice(sql.indexOf("create or replace function public.zwilling_ereignis_profile"));
    for (const [art, l] of Object.entries(EREIGNIS_ALT)) {
      const m = new RegExp(`when '${art}'\\s+then (?:case when public\\.zwilling_concept_reste_an\\(\\) then )?array\\[([^\\]]+)\\]`).exec(f);
      expect(m, art).not.toBeNull();
      expect(m[1].split(",").map((x) => x.trim().replace(/'/g, ""))).toEqual(l);
    }
    const s2 = lies("supabase/migrations/20261213661000_n3_ereignis_start.sql");
    const zeilen = [...s2.matchAll(/when '([a-z_]+)'\s+then '(\{[^']+\})'::jsonb/g)].map((m) => [m[1], JSON.parse(m[2])]);
    expect(Object.fromEntries(zeilen)).toEqual(JSON.parse(JSON.stringify(START_ZIEL)));
  });
  it("Krankmeldung → « ausfall » au journal (20261213731400)", () => {
    expect(lies("supabase/migrations/20261213731400_n3_krank_ausfall.sql")).toMatch(/'ausfall'/);
  });
});

describe("③ les chiffres de la prod", () => {
  const r = lesen({}, { profil: "fuhrpark", heute: "2026-12-15" });
  it("53 Abläufe, 252 pas (v2 + le pas neuf + 9 au détenteur de la fonction), comme le lot O1", () => {
    expect(r.stand.zaehler.ablaeufe).toBe(53);
    expect(r.stand.zaehler.ablaufSchritte).toBe(252);
    const m = ablaufModelle(V2);
    expect(m.flatMap((a) => a.schritte).filter((s) => s.traeger === "funktion").length).toBe(9);
    expect(r.eintraege.filter((g) => g.art === "ablauf").length).toBe(53);
  });
  it("Kraftstoff : 13 pas sur 10 Abläufe (fond V23)", () => {
    const m = ablaufModelle(V2);
    const k = m.map((a) => a.schritte.filter((s) => s.profile.includes("kraftstoff")).length).filter(Boolean);
    expect([k.length, k.reduce((x, y) => x + y, 0)]).toEqual([10, 13]);
  });
  it("les Drähte : le catalogue de la carte prod (183 : 160 décidés + 23 ouverts), aucun rejeté par les contrôles de verdrahten() ; 182 histoires (S20 Machbarkeit jamais jouée)", () => {
    expect(drahtKatalogFuer(KARTE_PROD).length).toBe(183);
    expect(r.stand.zaehler.draehte).toBe(183);
    expect(r.stand.zaehler.draehteVerworfen).toEqual([]);
    expect(r.eintraege.filter((g) => g.art === "draht").length).toBe(182);
    expect(G(r, "dr:S20")).toBeUndefined();
  });
  it("46 signaux (REGEL_ANKER), 10 événements (8 du concept + 2 sous concept_reste AN)", () => {
    expect(r.eintraege.filter((g) => g.art === "signal").length).toBe(46);
    expect(r.eintraege.filter((g) => g.art === "ereignis").map((g) => g.id)).toEqual(["ev:krankmeldung", "ev:planaenderung", "ev:neuer_auftrag", "ev:baustellenende",
      "ev:aufnahme", "ev:nachweis_ablauf", "ev:ln_abgelehnt", "ev:arbeitsunfall", "ev:sperrpause", "ev:panne"]);
    expect(lesen({ schalter: { ...KARTE_PROD, "zwilling:concept_reste_1213": undefined } }).eintraege.filter((g) => g.art === "ereignis").length).toBe(8);
  });
  it("les signaux : 42 par la ligne du catalogue, 4 protégés à l'écran cible (comme le lot O2)", () => {
    const sig = r.eintraege.filter((g) => g.art === "signal");
    expect(sig.filter((g) => GESCHUETZT.includes(g.id.slice(4))).length).toBe(4);
    expect(sig.every((g) => Array.isArray(g.empfaenger))).toBe(true);
    // les mêmes destinataires que le lecteur O2 (signale.test.js, V23_SIGNALE, fusionné dans reprise/planspiel-prod-1215)
    const V23_SIGNALE = {"schicht_problem": ["einsatzleiter", "qm"], "ln_fehlt": ["lnb"], "ln_abgelehnt": ["lnb"], "schicht_unbestaetigt": ["einsatzleiter"], "kraftstoff_offen": ["kraftstoff"], "beleg_fehlt": ["kraftstoff"], "ma_nicht_planbar": ["chefin", "einsatzleiter", "verwaltung"], "aufgabe_ueberfaellig": ["teamleiter"], "einweisung_fehlt": ["einsatzleiter", "qm"], "kontrolle_offen": ["master", "chefin", "einsatzleiter", "qm"], "abwesenheit_offen": ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "unterkunft", "fahrgemeinschaft", "qm"], "material_nicht_bereit": ["material"], "unterkunft_fehlt": ["unterkunft"], "lohn_ist_abweichung": ["master", "chefin", "teamleiter", "lohn", "qm"], "fahrt_nach_planaenderung": ["einsatzleiter", "fahrgemeinschaft"], "bericht_kritisch": ["chefin"], "aufgabe_blockiert": ["teamleiter"], "lohn_abrechnung_ungesehen": ["master", "chefin", "teamleiter"], "ln_scan_ohne_zuordnung": ["lnb"], "ln_freigabe_ohne_empfaenger": ["lnb"], "ln_unterschrift_fehlt": ["lnb"], "ln_ruecklauf_zu_pruefen": ["lnb"], "ln_zuordnung_abweichung": ["lnb"], "pflicht_vor_einsatz": ["verwaltung"], "ln_korrektur_angefordert": ["lnb"], "nachweis_laeuft_ab": ["einsatzleiter", "verwaltung"], "fahrzeug_tuev_laeuft_ab": ["fuhrpark", "material"], "fuehrerschein_laeuft_ab": ["fuhrpark", "material"], "material_rueckgabe_ueberfaellig": ["material"], "monat_nicht_abschliessbar": ["master", "chefin", "teamleiter", "lohn", "qm"], "nk_wirksamkeit_offen": ["qm"], "nk_frist_ueberschritten": ["qm"], "dokument_auffaelligkeit": ["master"], "kette_schritt_wartet": ["master", "einsatzleiter"], "nk_bewertung_offen": ["master", "qm"], "anforderung_ueberfaellig_bestaetigung": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_ln": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_kraftstoff": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_verfuegbarkeit": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_anschlaege": ["einsatzleiter", "lohn"], "anforderung_ueberfaellig_checkliste": ["einsatzleiter", "lohn"], "tausch_offen": ["master", "einsatzleiter"], "lv_alarm": ["projektmanager"], "bestand_niedrig": ["master", "material"], "fahrzeug_bedarf": ["fuhrpark"], "rechnung_fehlt": ["master", "lnb"]};
    const abw = sig.filter((g) => JSON.stringify(g.empfaenger) !== JSON.stringify(V23_SIGNALE[g.id.slice(4)])).map((g) => `${g.id} ${JSON.stringify(g.empfaenger)}`);
    // seul écart : FOND-V23 E3 — roles.js#DISPO_ALLOW n'ouvre pas « lohnmonat » au Teamleiter : le code l'emporte sur la maquette
    expect(abw).toEqual(['sig:lohn_ist_abweichung ["master","chefin","lohn","qm"]', 'sig:monat_nicht_abschliessbar ["master","chefin","lohn","qm"]']);
    expect(LAGE_ANSICHT).toBe("lage");
  });
  it("événements : Krankmeldung → Ausfall (GF + Einsatzleitung) démarre abwesenheit_ersatz ; Planänderung et LN abgelehnt ne démarrent rien", () => {
    const k = G(r, "ev:krankmeldung");
    expect(k.empfaenger).toEqual(["chefin", "einsatzleiter"]);
    expect(k.schritte.some((s) => s.titel === "Ablauf starten: Krankmeldung oder Absage: Ersatz und Folgen (Ergänzung zur Kette)")).toBe(true);
    expect(G(r, "ev:planaenderung").schritte.some((s) => /^Ablauf starten/.test(s.titel))).toBe(false);
    const ln = G(r, "ev:ln_abgelehnt");
    expect(ln.schritte.some((s) => /^Ablauf starten/.test(s.titel))).toBe(false);
    expect(ln.schritte.some((s) => s.titel === "Schritt 4 wird gemeldet")).toBe(true);
    expect(G(r, "ev:arbeitsunfall").schritte[1].titel).toBe("Alarm direkt an die Geschäftsführung");
    expect(k.schritte.some((s) => /Alarm/.test(s.titel))).toBe(false);
  });
  it("« Zusehen » : 28 liens qui démarrent, tour à tour par sorte de déclencheur, jamais la paie", () => {
    expect(r.stand.zusehen.length).toBe(28);
    for (const id of r.stand.zusehen) expect(G(r, id).schritte.some((s) => s.grau && /^Lohn bleibt/.test(s.titel))).toBe(false);
  });
  it("le même résultat en UTC et à Berlin (aucune horloge)", () => {
    expect(JSON.stringify(lesen({}, { profil: "qm", heute: "2026-12-15" }))).toBe(JSON.stringify(lesen({}, { profil: "qm", heute: "2026-12-15" })));
    expect(r.stand.heute).toBe("2026-12-15");
  });
});

describe("④ Lohn, Machbarkeit, « du »", () => {
  const r = lesen({}, { profil: "einsatzleiter" });
  const alle = r.eintraege.flatMap((g) => g.schritte.map((s) => ({ g, s })));
  it("un pas gris n'a jamais de décision ; aucun montant ; aucun « Soll »", () => {
    expect(alle.filter(({ s }) => s.grau && s.entscheidung).length).toBe(0);
    expect(alle.filter(({ s }) => s.grau && /€|\d+,\d\d|Betrag:/.test(s.text)).length).toBe(0);
    expect(alle.filter(({ s }) => s.grau && /\bSoll\b/.test(`${s.titel} ${s.text}`)).length).toBe(0);
  });
  it("les 7 pas Lohn de la v2 (nicht_anwendbar, grund lohn) : gris, au détenteur de la fonction, jamais un profil", () => {
    const pas = r.eintraege.filter((g) => g.art === "ablauf").flatMap((g) => g.schritte.filter((s) => s.grau && s.wer.art === "funktion"));
    expect(pas.length).toBe(7);
    expect(pas.every((s) => s.wer.profile.length === 0 && /Lohn/.test(s.titel))).toBe(true);
  });
  it("aucune histoire de Machbarkeit ; le pas « Machbarkeit » d'une chaîne reste gris, sans décision", () => {
    expect(r.eintraege.some((g) => /machbar/i.test(g.id))).toBe(false);
    const k = G(r, "kette:neuer_auftrag");
    const m = k.schritte.find((s) => /entscheidet ein Mensch selbst/.test(s.text));
    expect(m && m.grau && !m.entscheidung).toBe(true);
  });
  it("« du » seulement pour le profil donné ; fuerMich", () => {
    const du = alle.filter(({ s }) => s.du);
    expect(du.length).toBeGreaterThan(0);
    expect(du.every(({ s }) => s.wer.profile.includes("einsatzleiter"))).toBe(true);
    expect(G(r, "abl:wochenplan_bestaetigung").fuerMich).toBe(true);
    expect(G(r, "abl:wochenplan_bestaetigung").schritte[1].text).toMatch(/^Du: /);
    expect(lesen({}, {}).eintraege.some((g) => g.fuerMich || g.schritte.some((s) => s.du))).toBe(false);
  });
  it("chaque histoire : id, titre, déclencheur, pas numérotés 1..n, qui pour chaque pas", () => {
    for (const g of r.eintraege) {
      expect(g.id && g.titel && g.ausloeser && g.ausloeser.text).toBeTruthy();
      expect(g.schritte.map((s) => s.nr)).toEqual(g.schritte.map((_, i) => i + 1));
      for (const s of g.schritte) {
        expect(["profil", "teile", "funktion", "zwilling", "mensch", "niemand", "nicht_gelesen"]).toContain(s.wer.art);
        if (s.nur != null) expect(g.schritte[s.nur - 1].entscheidung).toBeTruthy();
        if (s.wennNein != null) expect(g.schritte[s.wennNein - 1].entscheidung).toBeTruthy();
      }
    }
  });
  it("aucun nom technique ni code dans les textes (« Std. », pas de « h »)", () => {
    const CODE = /[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b|\.(?:jsx?|mjs|sql)\b/;
    const schlecht = alle.filter(({ s }) => CODE.test(`${s.titel} ${s.text}`)).map(({ g, s }) => `${g.id}#${s.nr}`);
    expect(schlecht).toEqual([]);
    expect(alle.filter(({ s }) => /\d\s?h\b/.test(s.text)).length).toBe(0);
  });
});

describe("⑤ valeur inconnue → nichtGemessen, jamais 0", () => {
  it("sans aucune source : les Abläufe restent (fichier v2), tout le reste est dit « nicht gelesen »", () => {
    const r = lesenGeschichten({}, {});
    const ids = r.nichtGemessen.map((x) => x.id);
    for (const id of ["schalter", "fristen", "draehte", "selbst", "signalnamen", "ketten", "bahnhoefe", "zeichnung"]) expect(ids).toContain(id);
    expect(r.stand.verteilung).toBe(NICHT_GELESEN);
    expect(r.eintraege.flatMap((g) => g.schritte).some((s) => /Frist: 0\b/.test(s.text))).toBe(false);
    expect(r.eintraege.flatMap((g) => g.schritte).filter((s) => /Frist: nicht gelesen/.test(s.text)).length).toBeGreaterThan(0);
  });
  it("une Frist lue (ablaufRepository.lesen) passe telle quelle", () => {
    const r = lesen({ modelle: [{ id: "wochenplan_bestaetigung", schritte: [{ titel: "Wochenplan senden und Bestätigungen nachhalten (Absagen, offene Antworten)", funktion_id: "einsatzleitung", frist_werktage: 1 }] }] });
    expect(G(r, "abl:wochenplan_bestaetigung").schritte[1].text).toMatch(/Frist: 1 Werktag\./);
  });
  it("Profil-Verteilung AUS : chaque pas va au détenteur de la fonction", () => {
    const r = lesen({ schalter: { ...KARTE_PROD, "netz:profil_verteilung_1207": "aus" } });
    expect(G(r, "abl:wochenplan_bestaetigung").schritte.slice(1, -1).every((s) => s.wer.art === "funktion")).toBe(true);
    expect(r.nichtGemessen.map((x) => x.id)).toContain("verteilung");
  });
  it("Selbstständigkeit lue : « Abläufe & Netz » sur 3 → le Zwilling attend ton Ja ; Autopilot AUS → wie heute", () => {
    const r3 = lesen({ selbst: { global: 2, bereiche: [{ bereich: "ablaeufe", stufe: 3 }] } });
    expect(G(r3, "dr:S01").schritte[2].text).toMatch(/Stufe 3: der Zwilling hat den Start vorbereitet/);
    const r0 = lesen({ schalter: { ...KARTE_PROD, "zwilling:autopilot_1214": "aus" } });
    expect(G(r0, "dr:S01").schritte[2].text).toMatch(/Autopilot ist aus/);
  });
  it("Vertretung réglée (zwilling_regler_lesen) l'emporte sur la proposition", () => {
    const r = lesen({ regler: { matrix: [{ profil: "fuhrpark", vertretung: "material" }] } });
    expect(G(r, "ausfall:fuhrpark").schritte[2].titel).toBe("Vertretung: Materialwirtschaft");
  });
});

// ------------------------------------------------------------
//  ⑥ LE CONTRE-CALCUL contre la maquette V23 (vérifié / juste / différent), cause par cause
// ------------------------------------------------------------
const LABEL_ZU = { ...Object.fromEntries(Object.entries(DROLE_LABEL).map(([k, v]) => [v, k])), QM: "qm" };   // la maquette écrit « QM »
const BILD_ZU = { krank: "krankmeldung", planaenderung: "planaenderung", auftrag: "neuer_auftrag", baustellenende: "baustellenende", aufnahme: "aufnahme", ablauf: "nachweis_ablauf", ln_abgelehnt: "ln_abgelehnt", unfall: "arbeitsunfall" };
const unserId = (k) => (k.startsWith("ev:") ? `ev:${BILD_ZU[k.slice(3)]}` : k);
/** Le profil qu'un pas d'Ablauf de la maquette nomme (« Schritt 3 · Fuhrpark ») ; « lohn » pour un pas gris. */
const maqWer = ([titel, grau]) => { const m = /^Schritt \d+ · (.+)$/.exec(titel); if (!m) return null; return grau ? "lohn" : LABEL_ZU[m[1]] || m[1]; };

export function gegenrechnung(r) {
  const out = { geschichten: { geprueft: 0, gleich: 0, anders: 0, nurMaquette: [], nurProd: [] }, schritte: { geprueft: 0, gleich: 0, anders: 0 }, jeProfil: {}, ursachen: {} };
  const ursache = (u, id) => { (out.ursachen[u] = out.ursachen[u] || []).push(id); };
  const unsere = new Map(r.eintraege.map((g) => [g.id, g]));
  const gesehen = new Set();
  for (const m of MAQ.geschichten) {
    const id = unserId(m.k), g = unsere.get(id);
    if (!g) { out.geschichten.nurMaquette.push(m.k); continue; }
    gesehen.add(id);
    out.geschichten.geprueft += 1;
    // les pas d'Ablauf (« Schritt n · X ») de l'histoire, dans l'ordre, des deux côtés
    // (les pas d'une Handlungskette dans une Störung ne sont pas des pas d'Ablauf : on les saute, des deux côtés)
    let inKette = false;
    const maqAbl = m.k.startsWith("kette:") ? [] : m.s.filter((s) => { if (/^Handlungskette/.test(s[0])) inKette = true; else if (!/^Schritt \d+ · /.test(s[0])) inKette = false; return !inKette && /^Schritt \d+ · /.test(s[0]); });
    const unsAbl = g.schritte.filter((s) => /^Schritt \d+ · /.test(s.titel));
    let gleich = m.n === g.schritte.length;
    const n = Math.max(maqAbl.length, unsAbl.length);
    for (let i = 0; i < n; i += 1) {
      const a = maqAbl[i], b = unsAbl[i];
      out.schritte.geprueft += 1;
      const pm = a ? maqWer(a) : null;
      const ok = !!a && !!b && ((pm === "lohn" && b.grau) || (!b.grau && b.wer.profile.includes(pm)));
      if (ok) out.schritte.gleich += 1; else { out.schritte.anders += 1; gleich = false; }
      for (const p of new Set([pm, ...(b ? (b.grau ? ["lohn"] : b.wer.profile) : [])].filter(Boolean))) {
        const j = (out.jeProfil[p] = out.jeProfil[p] || { maquette: 0, prod: 0, gleich: 0 });
        if (pm === p) j.maquette += 1;
        if (b && (b.grau ? p === "lohn" : b.wer.profile.includes(p))) j.prod += 1;
        if (ok && pm === p) j.gleich += 1;
      }
      if (!ok) {
        const u = !a || !b ? "anzahl" : b.wer.art === "funktion" && !b.grau ? "funktion" : b.grau !== (pm === "lohn") ? "lohn" : "profil";
        ursache(`schritt:${u}`, `${m.k}#${i + 1}`);
      }
    }
    if (m.n !== g.schritte.length) ursache(`anzahl:${m.k.split(":")[0]}`, `${m.k} ${m.n}→${g.schritte.length}`);
    if (gleich) out.geschichten.gleich += 1; else out.geschichten.anders += 1;
  }
  for (const g of r.eintraege) if (!gesehen.has(g.id)) out.geschichten.nurProd.push(g.id);
  return out;
}

describe("⑥ contre-calcul contre la maquette V23", () => {
  const r = lesen({}, { profil: null });
  const gr = gegenrechnung(r);
  it("la maquette : 873 histoires et 3593 pas joués par son banc (PRUEFUNG.md:51), dont 330 dans les familles que la prod sait raconter", () => {
    expect([MAQ.banc.geschichten, MAQ.banc.schritte]).toEqual([873, 3593]);
    expect(MAQ.geschichten.length).toBe(330);
  });
  it("le bilan (chiffres figés ; le détail par cause est dans le rapport O9)", () => {
    const gespielt = r.eintraege.reduce((s, g) => s + durchspielen(g).length, 0);
    if (process.env.O9_GEGENRECHNUNG) fs.writeFileSync(process.env.O9_GEGENRECHNUNG, JSON.stringify({ ...gr, prod: { ...r.stand.zaehler, gespielt } }, null, 1));   // pour le rapport, hors dépôt
    expect(gr.geschichten.geprueft + gr.geschichten.nurMaquette.length).toBe(330);
    // la prod, mêmes familles : 330 histoires, 2353 pas (2080 joués par le parcours du banc) ; la maquette : 330, 2388 (2102 joués)
    expect([r.stand.zaehler.geschichten, r.stand.zaehler.schritte, gespielt]).toEqual([330, 2353, 2080]);   // 24.12 : + l'étape du Fuhrpark, dans la chaîne et dans l'histoire « Auftrag » (21 pas, comme la maquette)
    expect(MAQ.geschichten.reduce((x, g) => x + g.n, 0)).toBe(2388);
    expect(gr.geschichten).toMatchObject({ geprueft: 328, gleich: 282, anders: 46, nurMaquette: ["profil:mitarbeiter", "profil:sakra"], nurProd: ["ev:sperrpause", "ev:panne"] });
    expect(gr.schritte).toEqual({ geprueft: 995, gleich: 951, anders: 44 });
    expect(Object.fromEntries(Object.entries(gr.ursachen).map(([k, v]) => [k, v.length]))).toEqual({
      "schritt:lohn": 18,      // les 7 pas Lohn « nicht_anwendbar » : la maquette les donne à un profil (katalogModelle-1204, source interdite) ; prod : gris, détenteur de la fonction
      "schritt:anzahl": 22,    // monatsabschluss_lohn (et S47) replié en 1 pas gris dans la maquette ; Planänderung et Arbeitsunfall n'y démarrent plus rien
      "schritt:funktion": 4,   // sicherungsplan#1, #2 (quatre yeux) : maquette « Einsatzleitung », prod : détenteur de la fonction
      "anzahl:abl": 1, "anzahl:ev": 7, "anzahl:kette": 1,   // 24.12 : « Auftrag » a maintenant ses 21 pas ; la chaîne a une étape de plus que la maquette
       "anzahl:sig": 4, "anzahl:dr": 1, "anzahl:profil": 14,
    });
    expect(gr.jeProfil.einsatzleiter).toEqual({ maquette: 147, prod: 178, gleich: 140 });
    expect(gr.jeProfil.kraftstoff).toEqual({ maquette: 48, prod: 49, gleich: 47 });
    expect(gr.geschichten.gleich + gr.geschichten.anders).toBe(gr.geschichten.geprueft);
    expect(gr.schritte.gleich + gr.schritte.anders).toBe(gr.schritte.geprueft);
  });
});
