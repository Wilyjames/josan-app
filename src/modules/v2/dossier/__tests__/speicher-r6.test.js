// ============================================================
//  V2 · DOSSIER R6 (18.12.2026) — speicher.js : le dossier de décision stocké, exécuté par l'exécuteur de la Vernetzung SEUL.
//  Concept 14.1, 14.2. Avec la VRAIE main de la Vernetzung (src/lib/vernetzung/ausfuehren.js stufeHandeln, geste témoin) et un
//  serveur simulé de même forme que les migrations 20261217120400 et 20261218490000 :
//   ① clé AUS (concept:v2_dossier_1218) : rien appelé, ni serveur ni Vernetzung ; aucun fichier hors V2 n'importe speicher.js ;
//      speicher.js reste pur (aucun supabase, même transitif) et n'importe pas v2/ausfuehrung (pas de second exécuteur)
//   ② stocker : diagnostic (« nicht gelesen » gardé), options avec leur geste ; paie et motif d'absence refusés (clés, toute profondeur)
//   ③ décider : niveau 3 → ordre « wartet_ja » de la Vernetzung avec la clé v2dossier:<id>:<option>, choix noté au serveur ;
//      Ja → l'exécuteur commun écrit UNE fois ; le dossier lit l'état de l'ordre ; niveau 1 → signal, aucun ordre
//   ④ Vernetzung AUS : aucun choix noté (le dossier reste « gespeichert »)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { dossierOeffnen, varianteHinzufuegen } from "../entscheidung.js";
import { SPEICHER_SCHALTER, speicherAn, zumSpeichern, dossierSpeichern, entscheiden, verwerfen, dossierLesen, auftragSchluessel, ausfuehrungText, istLohn, verboteneSchluessel, letzterDossierFuer } from "../speicher.js";
import { VERNETZUNG_SCHALTER } from "../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, jaSagen } from "../../../../lib/vernetzung/ausfuehren.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const DIR = new URL("../", import.meta.url).pathname;
const AN = (k) => k === SPEICHER_SCHALTER;
const AUS = () => false;

function dossier() {
  let d = dossierOeffnen({ mandat: { objekt: "Baustelle B-7 · KW 52", verantwortlich: "dispo", ziel: "Schicht besetzt", kostenGrenze: null },
    ausgang: { stichtag: 29_000_000, versionen: { wochenplan: "v12" }, quellen: { wochenplan: "gelesen", fuhrpark: "x" }, einheiten: ["B-7"] } });
  d = varianteHinzufuegen(d, { name: "Erinnern", hypothesen: ["Träger antwortet binnen 3 Tagen"] });
  d = varianteHinzufuegen(d, { name: "Abwarten", abgelehnt: ["kein Puffer"] });
  return d;
}
/** serveur simulé : ordres (Vernetzung) + dossiers (R6), mêmes règles que les migrations */
function server() {
  const auftraege = new Map(); const dossiers = new Map(); let n = 0; const aufrufe = [];
  const porten = {
    anlegen: vi.fn(async (a) => { const da = [...auftraege.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da, neu: false };
      n += 1; const z = { id: `00000000-0000-0000-0000-00000000000${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe,
        status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; auftraege.set(z.id, z); return { ...z, neu: true }; }),
    ja: vi.fn(async ({ p_id }) => { const a = auftraege.get(p_id); if (!a || a.status !== "wartet_ja") return { fehler: true, code: "22023" }; a.status = "faellig"; return { ...a }; }),
    erledigt: vi.fn(async ({ p_id, p_ok }) => { const a = auftraege.get(p_id); if (!a || a.status !== "faellig") return { fehler: true, code: "22023" }; a.status = p_ok ? "ausgefuehrt" : "fehler"; return { ...a }; }),
  };
  const zeile = (e) => ({ ...e, auftrag: e.auftrag_id ? { ...auftraege.get(e.auftrag_id) } : null });
  const rpc = vi.fn(async (name, a) => {
    aufrufe.push(name);
    if (name === "zwilling_entscheidung_speichern") {
      if (dossiers.has(a.p_id)) return { ...zeile(dossiers.get(a.p_id)), neu: false };
      const e = { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, optionen: a.p_optionen, phase: "gespeichert", entschieden_von: null, entschieden_am: null, auftrag_id: null };
      dossiers.set(e.id, e); return { ...zeile(e), neu: true };
    }
    if (name === "zwilling_entscheidung_entscheiden") {
      const e = dossiers.get(a.p_id); if (!e) return { fehler: true, code: "22023" };
      if (a.p_auftrag_id && auftraege.get(a.p_auftrag_id)?.schluessel !== `v2dossier:${a.p_id}:${a.p_option}`) return { fehler: true, code: "22023" };
      Object.assign(e, { phase: "entschieden", gewaehlt: a.p_option, effekt: a.p_effekt, auftrag_id: a.p_auftrag_id, entschieden_von: "chefin", entschieden_am: "2026-12-18T20:00:00Z" });
      return { ...zeile(e), neu: true };
    }
    if (name === "zwilling_entscheidung_verwerfen") { const e = dossiers.get(a.p_id); e.phase = "verworfen"; return zeile(e); }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].filter((e) => !a.p_id || e.id === a.p_id).map(zeile);
    return { fehler: true, code: "42883" };
  });
  return { auftraege, dossiers, porten, rpc, aufrufe };
}
let geschrieben; let S;
const vernetzungAn = () => vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
const hand = (stufe) => (a) => stufeHandeln(a, { ablauf: { "D9.r6.zeuge": stufe } }, S.porten);
beforeEach(() => {
  geschrieben = []; S = server(); _bancGestenLeeren();
  gesteRegistrieren({ id: "r6.erinnern", ablauf: "D9.r6.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }),
    ausfuehren: async (e) => { geschrieben.push(e.tage); return { gesendet: 1 }; }, rueckgaengig: async () => { geschrieben.pop(); } });
});
afterEach(() => { vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

describe("R6 · ① clé AUS, pureté, un seul exécuteur", () => {
  it("clé AUS : rien appelé (ni serveur, ni Vernetzung)", async () => {
    vernetzungAn();
    const handeln = vi.fn();
    const d = dossier();
    expect(speicherAn(AUS)).toBe(false);
    expect(speicherAn()).toBe(false);   // carte réelle vide en banc
    expect(await dossierSpeichern(d, { rpc: S.rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });
    expect(await entscheiden({ id: d.id, optionen: [{ id: "x", geste: "r6.erinnern" }] }, "x", { handeln, rpc: S.rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });
    expect(await verwerfen({ id: d.id }, "", { rpc: S.rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });
    expect(await dossierLesen(null, { rpc: S.rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });
    expect(S.rpc).not.toHaveBeenCalled();
    expect(handeln).not.toHaveBeenCalled();
  });
  it("speicher.js pur (aucun supabase, même transitif) ; n'importe ni v2/ausfuehrung ni un écran", () => {
    const r = reinheit(join(DIR, "speicher.js"));
    expect(r.verboten).toEqual([]);
    expect(r.dateien.some((x) => /v2\/ausfuehrung|\.jsx$/.test(x))).toBe(false);
    expect(readFileSync(join(DIR, "index.js"), "utf8")).not.toMatch(/speicher/);   // moteur aktiviert inchangé
  });
  it("aucun fichier de l'app (hors bancs) n'importe speicher.js, sauf l'écran du Lot E et sa clé (monté sous concept:v2_ausfuehrung_1218) et l'écran A2 (concept:v2_entscheidung_anlegen_1219)", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      if (n === "node_modules" || n === "__tests__") return [];
      return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : [];
    });
    expect(alle(SRC).filter((p) => /dossier\/speicher/.test(readFileSync(p, "utf8"))).map((p) => p.slice(SRC.length)).sort())
      .toEqual(["modules/v2/a53/rueckgabeLesen.js", "modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx", "modules/v2/ansicht/ausfuehrung/schalter.js",   // V2-MZ A53-3 (19.12) : les décisions du retour, lues par dossierLesen seulement sous fix:v2_a53_rueckweg_1219 ET une Vertretung du jour (AUS : aucun appel, banc mz-a53-rueckgabe ⑤)
        // A2 (19.12) : l'écran « Entscheidung anlegen », sa clé et son modèle pur (AUS : entscheidungDazu() null, banc entscheidung-anlegen-a2 ①)
        "modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx", "modules/v2/ansicht/entscheidung/modell.js", "modules/v2/ansicht/entscheidung/schalter.js",
        // V2 A8 (85fa90b5cb, concept:v2_ergebnis_echt_1219) : Ergebniskontrolle LIT seulement (dossierLesen, messungenLesen) — clé du dossier AUS : « aus », aucun appel
        "modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx",
        // K-KRISE-ECHT (19.12, 287a587624 / fusion 8de87cec40) : KriseEcht1640.jsx LIT le dossier réel (dossierLesen) ; kriseEcht1219.js le cite en commentaire ; ausfuehrung/einAusfuehrer.js liste ses appels (Verzeichnis, texte)
        "modules/v2/ansicht/kriseEcht/KriseEcht1640.jsx", "modules/v2/ansicht/kriseEcht/kriseEcht1219.js", "modules/v2/ausfuehrung/einAusfuehrer.js", "modules/v2/anschluss/nachDossierQuelle1220.js",
        // K-ROUGES-N140 (21.12) : lot 7 concept:v2_selbst_faelle_liste_1220 (dffcd79e0e) LIT seulement : dossierLesen, dossierGardeAn (écran) ; ausfuehrungText, istLohn (pur)
        "modules/v2/ansicht/selbst/FaelleListe1220.jsx", "modules/v2/ansicht/selbst/faelleListe1220.js"].sort());   // K-ROUGES-R7D (20.12 ; lot 2 : chemin anschluss depuis le git mv de K-ROUGES-T6 3a33ce49ae) : C-ENTSCH assistent_dossier b960372cd1 (concept:v2_assistent_dossier_1220, AUS) — nachDossierQuelle1220.js LIT seulement (dossierLesen, messungenLesen, et la clé G3 messungAn), sous le droit ansicht.entscheidungen et le bureau ; clé AUS : aucun appel
    expect(readFileSync(join(SRC, "modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx"), "utf8").match(/import\s*\{[^}]*\}\s*from\s+"[^"]*dossier\/speicher\.js"/g)).toEqual(['import { dossierLesen, messungenLesen } from "../../dossier/speicher.js"']);
  });
});

describe("R6 · ② stocker", () => {
  it("diagnostic et options ; « nicht gelesen » gardé ; même id → même dossier", async () => {
    const d = dossier();
    const z = zumSpeichern(d, { [d.varianten[0].id]: { geste: "r6.erinnern", ablauf: "D9.r6.zeuge" } });
    expect(z.ok).toBe(true);
    expect(z.zeile.p_diagnose.quellen).toEqual({ wochenplan: "gelesen", fuhrpark: "nicht gelesen" });
    expect(z.zeile.p_diagnose.fehlendeLesung).toEqual(["fuhrpark"]);
    expect(z.zeile.p_optionen.map((o) => o.geste)).toEqual(["r6.erinnern", null]);
    expect(z.zeile.p_optionen[1].kosten).toEqual({ wert: null, text: "nicht gemessen" });
    const a = await dossierSpeichern(d, { gesten: { [d.varianten[0].id]: { geste: "r6.erinnern" } }, rpc: S.rpc, karte: AN });
    expect(a).toMatchObject({ lief: true, dossier: { id: d.id, phase: "gespeichert", neu: true } });
    expect((await dossierSpeichern(d, { rpc: S.rpc, karte: AN })).dossier.neu).toBe(false);
  });
  it("paie refusée ; dossier invalide refusé", async () => {
    const d = dossier();
    expect(istLohn({ geste: "lohn.korrektur" })).toBe(true);
    expect(istLohn({ ablauf: "D1.app.erloesZuordnen" })).toBe(false);
    expect(zumSpeichern(d, { [d.varianten[0].id]: { geste: "x", ablauf: "D2.lohnsaetze.setzen" } })).toEqual({ ok: false, fehler: "Lohn ist tabu: keine Option" });
    expect(verboteneSchluessel({ a: [{ b: { Stundensatz: 1 } }] })).toBe(true);
    expect(verboteneSchluessel({ quellen: { wochenplan: "gelesen" }, kosten: { wert: null } })).toBe(false);
    const krank = varianteHinzufuegen(d, { name: "Ersatz", ergebnis: { abwesenheitsgrund: "x" } });
    expect(zumSpeichern(krank)).toEqual({ ok: false, fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
    const lohn = { ...d, ausgang: { ...d.ausgang, versionen: { lohnsaetze: "v1" } } };
    expect(zumSpeichern(lohn)).toEqual({ ok: false, fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
    expect((await dossierSpeichern({ id: "x" }, { rpc: S.rpc, karte: AN })).grund).toBe("ungueltig");
    expect(S.rpc).not.toHaveBeenCalled();
    expect(await entscheiden({ id: d.id, optionen: [{ id: "o", geste: "paie.x" }] }, "o", { handeln: vi.fn(), rpc: S.rpc, karte: AN })).toEqual({ lief: false, grund: "lohn" });
  });
});

describe("R6 · ③ décider par l'exécuteur de la Vernetzung", () => {
  it("niveau 3 : ordre « wartet_ja » à la clé du dossier, choix noté ; Ja → une écriture ; l'état se lit dans l'ordre", async () => {
    vernetzungAn();
    const d = dossier(); const opt = d.varianten[0].id;
    const g = (await dossierSpeichern(d, { gesten: { [opt]: { geste: "r6.erinnern", ablauf: "D9.r6.zeuge" } }, rpc: S.rpc, karte: AN })).dossier;
    expect(ausfuehrungText(g)).toBe("Noch nicht entschieden");
    const r = await entscheiden(g, opt, { handeln: hand(3), rpc: S.rpc, karte: AN });
    expect(r).toMatchObject({ lief: true, wirkung: "wartet_ja", dossier: { phase: "entschieden", gewaehlt: opt, entschieden_von: "chefin" } });
    expect(r.auftrag.schluessel).toBe(auftragSchluessel(d.id, opt));
    expect(S.porten.anlegen).toHaveBeenCalledTimes(1);
    expect(geschrieben).toEqual([]);   // rien avant le Ja
    expect(ausfuehrungText(r.dossier)).toBe("Wartet auf Ja");
    expect(await jaSagen(r.auftrag, {}, S.porten)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(geschrieben).toEqual([3]);
    const l = await dossierLesen(d.id, { rpc: S.rpc, karte: AN });
    expect(ausfuehrungText(l.dossiers[0])).toBe("Ausgeführt");
    // décider à nouveau : la même clé → le même ordre (aucun second)
    await entscheiden(l.dossiers[0], opt, { handeln: hand(3), rpc: S.rpc, karte: AN });
    expect(S.auftraege.size).toBe(1);
    expect(geschrieben).toEqual([3]);
  });
  it("niveau 1 : signal, aucun ordre ; option sans geste : rien", async () => {
    vernetzungAn();
    const d = dossier(); const [o1, o2] = d.varianten.map((v) => v.id);
    const g = (await dossierSpeichern(d, { gesten: { [o1]: { geste: "r6.erinnern" } }, rpc: S.rpc, karte: AN })).dossier;
    expect(await entscheiden(g, o2, { handeln: hand(3), rpc: S.rpc, karte: AN })).toEqual({ lief: false, grund: "ohne_geste" });
    const r = await entscheiden(g, o1, { handeln: hand(1), rpc: S.rpc, karte: AN });
    expect(r).toMatchObject({ lief: true, wirkung: "signal", auftrag: null });
    expect(S.auftraege.size).toBe(0);
    expect(ausfuehrungText(r.dossier)).toBe("Entschieden: nur Hinweis (Stufe 1)");
  });
  it("verwerfen : sans effet métier", async () => {
    const d = dossier();
    const g = (await dossierSpeichern(d, { rpc: S.rpc, karte: AN })).dossier;
    const v = await verwerfen(g, "nicht nötig", { rpc: S.rpc, karte: AN });
    expect(ausfuehrungText(v.dossier)).toBe("Verworfen (ohne Wirkung)");
    expect(S.porten.anlegen).not.toHaveBeenCalled();
  });
});

describe("R6 · ⑤ dernier dossier pour un objet (lecture seule, V2-MZ « version courante »)", () => {
  it("le plus récent pour l'objet ; aucun → null ; AUS → rien lu", async () => {
    const rpc = vi.fn(async () => [
      { id: "ent-0000000000000001", objekt: "v:fall-1", erstellt_am: "2026-12-18T10:00:00Z" },
      { id: "ent-0000000000000002", objekt: "v:fall-1", erstellt_am: "2026-12-18T12:00:00Z" },
      { id: "ent-0000000000000003", objekt: "v:fall-2", erstellt_am: "2026-12-18T13:00:00Z" }]);
    expect((await letzterDossierFuer("v:fall-1", { rpc, karte: AN })).dossier.id).toBe("ent-0000000000000002");
    expect(await letzterDossierFuer("v:fall-9", { rpc, karte: AN })).toEqual({ lief: true, dossier: null });
    expect(await letzterDossierFuer("", { rpc, karte: AN })).toEqual({ lief: false, grund: "ohne_objekt" });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(await letzterDossierFuer("v:fall-1", { rpc, karte: AUS })).toEqual({ lief: false, grund: "aus" });
    expect(rpc).toHaveBeenCalledTimes(2);
  });
});

describe("R6 · ④ Vernetzung AUS", () => {
  it("l'exécuteur commun ne court pas → aucun choix noté", async () => {
    vernetzungLeserKarteSetzen(() => false);
    const d = dossier(); const opt = d.varianten[0].id;
    const g = (await dossierSpeichern(d, { gesten: { [opt]: { geste: "r6.erinnern" } }, rpc: S.rpc, karte: AN })).dossier;
    expect(await entscheiden(g, opt, { handeln: hand(4), rpc: S.rpc, karte: AN })).toEqual({ lief: false, grund: "vernetzung", vernetzung: "aus" });
    expect(S.aufrufe).toEqual(["zwilling_entscheidung_speichern"]);
    expect(S.dossiers.get(d.id).phase).toBe("gespeichert");
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
