// ============================================================
//  V2 · PILOT (compte 2, fenêtre C2-PILOT) — le moteur du plan du pilote : concept 17.3 et concept 17.4.
//  ① concept 17.3 : cinq phases dans l'ordre ; LA liste exacte des clés V2 (chaque fiche concept-v2-* = une clé du plan,
//    et inversement ; une phase par clé ; ni paie ni projet) ; la liste par profil (15 profils) ; le stand lu dans la carte
//    (« an » seul compte, saut signalé) ; les motifs de suspension (« nicht gemessen » sans source, jamais « weiter »).
//  ② concept 17.4 : périmètre, déroulé de 7 jours daté en Europe/Berlin (prochain lundi), fiche d'une différence (six
//    motifs, refus de ce qui manque), comptage par motif, décision de passage, trous de population du pilote.
//  ③ gardes : module pur (aucun import), aucun envoi ; le signal d'arrêt est au plan des signaux, sous la clé du pilote.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect } from "vitest";
import { PHASEN, SCHLUESSEL, MANUELL, PROFILE, ANHALTEN, MOTIVE, UMFANG, UEBERGANG, TAGE, SIGNAL_ANHALTEN, schluesselJeProfil, phaseStand,
  anhaltenPruefen, abweichungAnlegen, abweichungenZaehlen, uebergangPruefen, pilotLuecken, tagesplan, heuteBerlin, schluesselDerPhase } from "../plan.js";
import { V2_PILOT_SCHALTER } from "../schalter.js";
import { SIGNALE } from "../../../signale1216/signalPlan.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const fiche = (k) => `docs/schalter/${k.replace(":", "-").replace(/_/g, "-")}.md`;
const ALLE = Object.fromEntries(SCHLUESSEL.map((s) => [s.key, "an"]));

describe("① concept 17.3 — déploiement proposé aux équipes", () => {
  it("cinq phases, dans l'ordre du concept, chacune avec son critère de poursuite", () => {
    expect(PHASEN.map((p) => p.name)).toEqual(["Referenz", "Vergleich", "Pilot auf Lesen", "Vorbereitung", "Erweiterung"]);
    for (const p of PHASEN) { expect(p.weiter.length).toBeGreaterThan(10); expect(schluesselDerPhase(p.key).length).toBeGreaterThan(0); }
  });
  it("liste exacte : chaque fiche concept-v2-* est une clé du plan et chaque clé du plan a sa fiche (Profil, Rückweg)", () => {
    // ALLUMAGE n°116 (20.12) : une clé concept: HORS v2 porte sa ligne au plan — concept:planspiel_innen_univers_1220 (fea80f5fa8, P-INNEN-UNIVERS) ; liste EXACTE
    // + ordre n°138 (21.12, L6 P-V2-GEDAECHTNIS-ORT) : planspiel:v2_gedaechtnis_ort_1221 (1 ligne plan.js et 1 fiche, exigées par l'ordre)
    // + ordre n°138 (21.12, L7 P-V2-QUARTIERE-TEAM) : planspiel:v2_quartiere_team_1221 (1 ligne plan.js et 1 fiche, exigées par l'ordre) — HORS_V2 = union (fusion prod ebbec784f9)
    // + ordre n°138 (21.12, L4 P-V2-DOSSIER-INNEN) : planspiel:v2_dossier_innen_1221 (1 ligne plan.js et 1 fiche, exigées par l'ordre)
    // + ordre n°138 (21.12, L10 P-V2-ASSISTENT-STIMME) : planspiel:v2_assistent_stimme_1221 (1 ligne plan.js et 1 fiche) — HORS_V2 = union (fusion prod ebbec784f9)
    // + ordre n°138 (21.12, L7 P-V2-QUARTIERE-TEAM et L14 P-V2-PRAEFERENZEN) : planspiel:v2_quartiere_team_1221, planspiel:v2_praeferenzen_1221 — HORS_V2 = union (fusion prod ebbec784f9)
    const HORS_V2 = ["concept-planspiel-innen-univers-1220.md", "planspiel-v2-gedaechtnis-ort-1221.md", "planspiel-v2-pilot-pult-1221.md", "planspiel-v2-lage-1221.md", "planspiel-rundgang-recette-1221.md", "planspiel-v2-tafel-bahnhof-1221.md", "planspiel-v2-kanal-ort-1221.md", "planspiel-v2-terrain-ort-1221.md", "planspiel-v2-dossier-innen-1221.md", "planspiel-v2-quartiere-team-1221.md", "planspiel-v2-assistent-stimme-1221.md", "planspiel-v2-praeferenzen-1221.md", "planspiel-konzept-krise-1221.md", "planspiel-konzept-krise-1640-1221.md", "planspiel-konzept-inverse-1221.md", "planspiel-konzept-neu-ab-1221.md"];   // union COORD2 · + C2-PS-KONZEPT-KRISE P1 (21.12, ordre du Chef : le concept dans le Planspiel)
    const fichen = fs.readdirSync(path.join(WURZEL, "docs/schalter")).filter((f) => /^concept-v2-.*\.md$/.test(f) || HORS_V2.includes(f)).sort();
    for (const f of HORS_V2) expect(fs.existsSync(path.join(WURZEL, "docs/schalter", f)), f).toBe(true);
    // I107 ④ : les clés « Lohn / Projekte : manuell » ont leur fiche, ne sont pas au plan, et portent un mot de paie ou de projet.
    const manuell = MANUELL.map((m) => fiche(m.key).replace("docs/schalter/", ""));
    for (const m of MANUELL) { expect(m.key).toMatch(/lohn|projekt|auftrag|nachtrag|angebot|rechnung/i); expect(fichen, m.key).toContain(fiche(m.key).replace("docs/schalter/", "")); expect(SCHLUESSEL.map((s) => s.key)).not.toContain(m.key); expect(m.warum).toMatch(/manuell/); }
    expect(MANUELL).toHaveLength(4);   // + concept:v2_rechnungen_echt_1219 (Geld, R25 ; COORD 19.12 A22) ; I158g : + concept:v2_rechnungen_bezahlt_echt_1219 (Geld, R25)
    expect(SCHLUESSEL.map((s) => fiche(s.key).replace("docs/schalter/", "")).sort()).toEqual(fichen.filter((f) => !manuell.includes(f)));
    for (const s of SCHLUESSEL) {
      const t = lies(fiche(s.key));
      expect(t, s.key).toMatch(/\*\*Profil\*\*/);
      expect(t, s.key).toMatch(/Rückweg|Retour|AUS/i);
    }
    expect(new Set(SCHLUESSEL.map((s) => s.key)).size).toBe(SCHLUESSEL.length);
    expect(SCHLUESSEL.map((s) => s.key)).toContain(V2_PILOT_SCHALTER);
  });
  it("une phase par clé, connue ; aucune clé de paie ni de projet (Lohn/Projekte : manuell)", () => {
    for (const s of SCHLUESSEL) {
      expect(PHASEN.map((p) => p.key)).toContain(s.phase);
      if (s.key !== "concept:v2_basis_auftrag_1220") expect(s.key).not.toMatch(/lohn|projekt|auftrag|nachtrag|angebot/i);   // C3 20.12 : exactement cette clé (concept 19.1c : étiquette « abgeleitet », ne lit aucun Auftrag ni Projekte) ; fiche docs/schalter/concept-v2-basis-auftrag-1220.md
      for (const p of s.sieht) expect(PROFILE).toContain(p);
    }
  });
  it("par profil : 15 profils ; la direction dès Referenz ; l'Einsatzleitung et la paie seulement à partir de Vorbereitung", () => {
    const j = schluesselJeProfil();
    expect(j.map((x) => x.profil).sort()).toEqual([...PROFILE].sort());
    expect(j).toHaveLength(15);
    const von = (p) => j.find((x) => x.profil === p);
    expect(von("chefin").erste).toBe("referenz");
    expect(von("master").erste).toBe("referenz");
    expect(von("einsatzleiter").erste).toBe("vorbereitung");
    expect(von("einsatzleiter").je.vorbereitung).toContain("concept:v2_signale_1218");
    expect(von("lohn").erste).toBe("vorbereitung");
    expect(von("lohn").je.erweiterung).toEqual([]);
    expect(von("chefin").je.erweiterung).toEqual(["concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217", "concept:v2_ueberwachung_1218", "concept:v2_kataloge_vergleich_1220"]);
    expect(von("master").je.erweiterung).toEqual([]);
  });
  it("stand lu dans la carte : rien lu → « nicht gelesen » ; seul « an » compte ; phase atteinte = suite complète", () => {
    expect(phaseStand(null)).toMatchObject({ gelesen: false, aktuell: null });
    expect(phaseStand(undefined).phasen.every((p) => p.an === null)).toBe(true);
    expect(phaseStand({})).toMatchObject({ gelesen: true, aktuell: null, naechste: "referenz" });
    const ref = Object.fromEntries(schluesselDerPhase("referenz").map((s) => [s.key, "an"]));
    expect(phaseStand(ref)).toMatchObject({ aktuell: "referenz", naechste: "vergleich", sprung: [] });
    const falsch = Object.fromEntries(schluesselDerPhase("referenz").map((s) => [s.key, "AN"]));
    expect(phaseStand(falsch).aktuell).toBe(null);
    for (const v of ["ein", "true", "", "aus"]) expect(phaseStand({ [V2_PILOT_SCHALTER]: v }).phasen[0].an).toBe(0);
    expect(phaseStand(ALLE)).toMatchObject({ aktuell: "erweiterung", naechste: null, sprung: [] });
  });
  it("saut : une clé de la phase « pilot » allumée quand seule Referenz est complète → signalé", () => {
    const k = { ...Object.fromEntries(schluesselDerPhase("referenz").map((s) => [s.key, "an"])), "concept:v2_ecran_lage_1217": "an" };
    const s = phaseStand(k);
    expect(s.aktuell).toBe("referenz");
    expect(s.sprung).toEqual(["pilot"]);
    expect(s.phasen.find((p) => p.key === "pilot")).toMatchObject({ an: 1, von: 12, erreicht: false });   // CORRIGÉ inter-lots (4) : + concept:v2_fuenf_fragen_1220 (L1 619cc978b2, phase « pilot » de son hôte concept:v2_ecran_lage_voll_1218) · K-LAGE (C3) : + concept:v2_lage_komplett_1219 · 5 + liste-karte (C2) + 4 Lage (C2-ROUGES-POSE-N, BANCS-UNIQUES) ; glossar en Vorbereitung (I149, PILOT-PHASES.md : aucun verdict §B)
  });
  it("suspension : sans source « nicht gemessen » (jamais « weiter ») ; un seul motif → anhalten + signal à la Geschäftsführung", () => {
    expect(ANHALTEN.map((a) => a.key)).toEqual(["geschuetzt_verschoben", "doppelte_wirkung", "vertraulich_ohne_recht", "simulation_aendert_echt", "pilot_erzeugt_akt"]);
    expect(anhaltenPruefen()).toMatchObject({ zustand: "nicht gemessen", signal: null, treffer: [] });
    expect(anhaltenPruefen({ geschuetzt_verschoben: 0 }).zustand).toBe("nicht gemessen");
    const null5 = Object.fromEntries(ANHALTEN.map((a) => [a.key, 0]));
    expect(anhaltenPruefen(null5).zustand).toBe("weiter");
    expect(anhaltenPruefen({ ...null5, doppelte_wirkung: "1" }).zustand).toBe("nicht gemessen");
    const r = anhaltenPruefen({ ...null5, simulation_aendert_echt: 1 });
    expect(r).toMatchObject({ zustand: "anhalten", treffer: ["simulation_aendert_echt"] });
    expect(r.signal).toMatchObject({ typ: "v2_pilot_anhalten", an: ["chefin"], kanal: "sofort", gruende: ["simulation_aendert_echt"] });
    expect(anhaltenPruefen({ pilot_erzeugt_akt: 2 }).zustand).toBe("anhalten");
  });
});

describe("② concept 17.4 — déroulé du pilote proposé", () => {
  it("périmètre : Disposition, Ressourcen, Entscheider ; une semaine, deux sites ; aucun acte", () => {
    expect(UMFANG.kreis.map((k) => [k.rolle, k.profil])).toEqual([["disposition", "einsatzleiter"], ["ressourcen", "fuhrpark"], ["entscheider", "chefin"]]);
    expect(UMFANG).toMatchObject({ tage: 7, baustellen: 2 });
    expect(UMFANG.satz).toMatch(/Keine Zuteilung, Buchung oder Nachricht/);
  });
  it("sept jours, phases dans l'ordre, chaque jour avec qui / quoi / fini quand et les cinq contrôles d'arrêt", () => {
    expect(TAGE.map((t) => t.tag)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const ordre = PHASEN.map((p) => p.key);
    for (let i = 1; i < TAGE.length; i++) expect(ordre.indexOf(TAGE[i].phase)).toBeGreaterThanOrEqual(ordre.indexOf(TAGE[i - 1].phase));
    for (const t of tagesplan("2026-12-18")) { expect(t.wer.length).toBeGreaterThan(0); expect(t.was).toBeTruthy(); expect(t.fertig).toBeTruthy(); expect(t.anhalten).toHaveLength(5); }
    expect(TAGE[6]).toMatchObject({ wer: ["chefin"] });
  });
  it("dates : à partir du prochain lundi (Berlin) ; vendredi 18.12. → lundi 21.12. … dimanche 27.12. ; un lundi → le suivant", () => {
    const p = tagesplan("2026-12-18");
    expect(p.map((t) => t.datum)).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
    expect(p[0].text).toBe("Mo 21.12.");
    expect(p[6].text).toBe("So 27.12.");
    expect(tagesplan("2026-12-21")[0].datum).toBe("2026-12-28");
    expect(tagesplan("2027-03-26").map((t) => t.datum).slice(0, 2)).toEqual(["2027-03-29", "2027-03-30"]);   // passage à l'heure d'été : jour civil stable
    for (const x of [undefined, null, "", "18.12.2026", "2026-13-45"]) expect(tagesplan(x).map((t) => [t.datum, t.text])[0]).toEqual([null, "Tag 1"]);
  });
  it("heute à Berlin, quelle que soit la TZ du processus : 18.12. 23:30 UTC = 19.12. à Berlin ; 31.03.2027 22:30 UTC = 01.04.", () => {
    expect(heuteBerlin(new Date("2026-12-18T23:30:00Z"))).toBe("2026-12-19");
    expect(heuteBerlin(new Date("2026-12-18T22:59:00Z"))).toBe("2026-12-18");
    expect(heuteBerlin(new Date("2027-03-31T22:30:00Z"))).toBe("2027-04-01");
  });
  it("fiche d'une différence : refuse ce qui manque ; six motifs ; rien écrit", () => {
    expect(MOTIVE.map((m) => m.key)).toEqual(["umfang", "daten_fehlen", "regel_falsch", "echter_konflikt", "loesung_verpasst", "erklaerung_ungenuegend"]);
    expect(abweichungAnlegen()).toEqual({ fehler: true, fehlt: ["aktuell", "v2", "versionen", "entscheidung", "begruendung", "motiv"] });
    const ok = { aktuell: "X auf A", v2: "X auf B, Y auf A", versionen: { Wochenplan: "v41" }, entscheidung: "v2", begruendung: "  B sonst leer ", motiv: "loesung_verpasst", fall: { fall: "normal", ergebnis: "gruen" } };   // A27 : le rejeu est exigé
    const a = abweichungAnlegen(ok);
    expect(a).toMatchObject({ motiv: "loesung_verpasst", motivText: "nützliche Lösung verpasst", begruendung: "B sonst leer", nachspielen: { fall: "normal", ergebnis: "gruen" }, korrektur: true, schreibt: false });
    expect(Object.isFrozen(a)).toBe(true);
    expect(abweichungAnlegen({ ...ok, motiv: "sonstiges" })).toEqual({ fehler: true, fehlt: ["motiv"] });
    expect(abweichungAnlegen({ ...ok, versionen: {} }).fehlt).toEqual(["versionen"]);
  });
  it("comptage par motif : liste absente → « nicht gemessen » (null), jamais 0 ; liste vide → 0", () => {
    expect(Object.values(abweichungenZaehlen(undefined)).every((v) => v === null)).toBe(true);
    expect(Object.values(abweichungenZaehlen([])).every((v) => v === 0)).toBe(true);
    expect(abweichungenZaehlen([{ motiv: "umfang" }, { motiv: "umfang" }, { motiv: "x" }, null]).umfang).toBe(2);
  });
  it("passage : toutes les conditions vraies → Vorbereitung ; sinon le pilote reste en lecture, avec la liste ouverte", () => {
    expect(UEBERGANG.map((u) => u.key)).toEqual(["disposition_geprueft", "ressourcen_bestaetigt", "fach_validiert", "kritische_erklaert", "rezepte_ok", "stopp_getestet", "direktion_entscheidet"]);
    expect(uebergangPruefen()).toMatchObject({ entscheidung: "Pilot bleibt auf Lesen" });
    expect(uebergangPruefen().punkte.every((p) => p.wert === null)).toBe(true);
    const alle = Object.fromEntries(UEBERGANG.map((u) => [u.key, true]));
    expect(uebergangPruefen(alle)).toMatchObject({ entscheidung: "Vorbereitung", offen: [] });
    expect(uebergangPruefen({ ...alle, stopp_getestet: false })).toMatchObject({ entscheidung: "Pilot bleibt auf Lesen", offen: ["stopp_getestet"] });
    expect(uebergangPruefen({ ...alle, rezepte_ok: "ja" }).offen).toEqual(["rezepte_ok"]);
  });
  it("population : Disposition et Ressourcen ne voient aucun écran Vergleich/Pilot aujourd'hui ; le décideur les voit tous", () => {
    const l = Object.fromEntries(pilotLuecken().map((x) => [x.rolle, x.siehtNicht.length]));
    const n = schluesselDerPhase("pilot").length + schluesselDerPhase("vergleich").length;
    expect(l).toEqual({ disposition: n, ressourcen: n, entscheider: 0 });
  });
});

describe("③ gardes", () => {
  it("plan.js est pur : aucun import, aucun supabase, aucun envoi, aucune horloge implicite hors heuteBerlin", () => {
    const s = lies("src/modules/v2/pilot/plan.js");
    expect(s).not.toMatch(/^import /m);
    expect(s).not.toMatch(/supabase|fetch\(|\.rpc\(|\.insert\(|\.update\(/);
    expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d(\.\d+)?px\b/);
    expect(s).not.toMatch(/\d\s?h\b(?![-\w])/);
  });
  it("le signal d'arrêt suit la forme du plan des signaux, et il y est, sous la clé du pilote (besoins-c2, compte 1)", () => {
    expect(SIGNAL_ANHALTEN).toMatchObject({ an: ["chefin"], kanal: "sofort", ablauf: null });
    expect(SIGNAL_ANHALTEN.ohneAblauf).toBeTruthy();
    // BANCS-UNIQUES (B, I72) : le BESOIN COMPTE 1 est servi (signalPlan.js, a9f1dcb00c) — même type, mêmes destinataires, même canal,
    // même délai, sans pas du catalogue, et seulement sous concept:v2_pilot_1219.
    const s = SIGNALE.filter((x) => x.typ === "v2_pilot_anhalten");
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ name: SIGNAL_ANHALTEN.name, an: ["chefin"], kanal: "sofort", ablauf: null, wann: SIGNAL_ANHALTEN.wann, frist: { std: 4 }, schalter: V2_PILOT_SCHALTER });
    expect(s[0].ohneAblauf).toBeTruthy();
    expect(s[0].vorher).toBeUndefined();
  });
});
