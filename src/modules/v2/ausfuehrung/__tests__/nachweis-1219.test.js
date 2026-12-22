// C2-NIVEAU4 (compte 2, 19.12.2026) — concept 14.7 · distinguer une action d'un résultat : la preuve supplémentaire de chaque
// ligne du tableau + la surveillance par domaine. Monde INVENTÉ. wirkung.js (aktiviert) n'est pas touché ; ce banc prouve que
// la clé concept:v2_niveau4_1219 AUS laisse le moteur aktiviert à l'identique (exports d'avant, sortie d'avant).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { relanceStand, belegStand, tankTransferStand, varianteGesten, suspension, ueberwachungJeDomaene, nachweisBild, berlinText, NIVEAU4_SCHALTER, ANTWORT_FRIST_STD } from "../nachweis.js";
import * as AUSF from "../index.js";
import { verfolgung } from "../wirkung.js";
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

const AN = { [NIVEAU4_SCHALTER]: "an" };

describe("concept 14.7 · relance du planning : datée, réponse attendue, prochaine échéance, jamais un dossier résolu", () => {
  it("heure de Berlin explicite, été comme hiver", () => {
    expect(berlinText("2026-12-14T17:00:00Z")).toBe("Mo 14.12., 18:00");
    expect(berlinText("2026-07-14T16:00:00Z")).toBe("Di 14.07., 18:00");
    expect(berlinText("pas une date")).toBeNull();
  });
  it("une relance, pas de réponse : attendue jusqu'à +24 Std. ; après → überfällig", () => {
    const r = relanceStand({ relancen: [{ zeit: "2026-12-14T08:00:00Z" }], zustand: "offen", jetzt: "2026-12-14T12:00:00Z" });
    expect(r).toMatchObject({ stand: "antwort_erwartet", versuche: 1, letzteText: "Mo 14.12., 09:00", naechsteFristText: "Di 15.12., 09:00", geloest: false });
    expect(r.text).toBe("Letzte Erinnerung Mo 14.12., 09:00 · 1 Versuch · Antwort erwartet bis Di 15.12., 09:00 · Fall offen");
    expect(ANTWORT_FRIST_STD).toBe(24);
    expect(relanceStand({ relancen: [{ zeit: "2026-12-14T08:00:00Z" }], zustand: "offen", jetzt: "2026-12-15T09:00:00Z" }).stand).toBe("ueberfaellig");
  });
  it("une relance de plus : les tentatives montent, le dossier reste ouvert, l'échéance repart de la DERNIÈRE relance", () => {
    const r = relanceStand({ relancen: [{ zeit: "2026-12-15T08:00:00Z" }, { zeit: "2026-12-14T08:00:00Z" }], zustand: "offen", jetzt: "2026-12-15T09:00:00Z" });
    expect(r).toMatchObject({ versuche: 2, geloest: false, letzteText: "Di 15.12., 09:00", naechsteFristText: "Mi 16.12., 09:00" });
    expect(relanceStand({ relancen: Array.from({ length: 9 }, (_, i) => ({ zeit: `2026-12-1${i}T08:00:00Z` })), zustand: null }).geloest).toBe(false);
  });
  it("réponse reçue ≠ résolu ; seule la relecture du module résout ; état non relu → « Stand nicht gelesen »", () => {
    const base = { relancen: [{ zeit: "2026-12-14T08:00:00Z" }], antwort: { zeit: "2026-12-14T10:30:00Z" } };
    expect(relanceStand({ ...base, zustand: "offen" })).toMatchObject({ stand: "antwort_erhalten", antwort: "erhalten", geloest: false, naechsteFrist: null });
    expect(relanceStand({ ...base, zustand: "geloest" })).toMatchObject({ stand: "geloest", geloest: true });
    expect(relanceStand({ ...base }).text).toMatch(/Stand nicht gelesen$/);
    expect(relanceStand({})).toMatchObject({ stand: "keine_relance", versuche: 0 });
  });
});

describe("concept 14.7 · constat et justificatif : identité, version, validation, Schichten réellement couvertes", () => {
  it("reçu ≠ validé ; à corriger reste à corriger ; validé partiellement dit les Schichten manquantes", () => {
    expect(belegStand({})).toMatchObject({ stand: "nicht_eingegangen" });
    expect(belegStand({ dokument: { id: "LN-7", version: 2, validiert: null } })).toMatchObject({ stand: "eingegangen", text: "Beleg LN-7 · Version 2 · eingegangen, noch nicht geprüft" });
    expect(belegStand({ dokument: { id: "LN-7", version: 2, validiert: true, korrektur: "Unterschrift fehlt" } })).toMatchObject({ stand: "zu_korrigieren" });
    expect(belegStand({ dokument: { id: "LN-7", version: 3, validiert: true }, schichtenGemeldet: ["s1", "s2", "s3"] })).toMatchObject({ stand: "validiert_deckung_nicht_gelesen" });
    expect(belegStand({ dokument: { id: "LN-7", version: 3, validiert: true }, schichtenGemeldet: ["s1", "s2", "s3"], schichtenAbgedeckt: ["s1", "s3"] }))
      .toMatchObject({ stand: "validiert_teilweise", fehlend: ["s2"], text: "Beleg LN-7 · Version 3 · freigegeben · 2 von 3 Schichten abgedeckt" });
    expect(belegStand({ dokument: { id: "LN-7", validiert: true }, schichtenGemeldet: ["s1"], schichtenAbgedeckt: ["s1"] }).text).toBe("Beleg LN-7 · Version nicht gelesen · freigegeben · alle 1 Schichten abgedeckt");
  });
});

describe("concept 14.7 · justificatif carburant : transfert humain, réponse, rapprochement ; rien depuis une simulation", () => {
  it("simulation → rien n'est envoyé, même avec une autorisation", () => {
    expect(tankTransferStand({ beleg: { id: "T1" }, simulation: true, freigabe: { wer: "kraftstoff", zeit: "2026-12-14T08:00:00Z" } })).toMatchObject({ stand: "simulation", senden: false, darfGesendetWerden: false });
  });
  it("prêt pour examen → sans main humaine, aucun envoi ; puis autorisé, réponse, rapprochement", () => {
    expect(tankTransferStand({ beleg: { id: "T1" } })).toMatchObject({ stand: "zur_pruefung", darfGesendetWerden: false });
    const f = { wer: "kraftstoff", zeit: "2026-12-14T08:00:00Z" };
    expect(tankTransferStand({ beleg: { id: "T1" }, freigabe: f }).text).toBe("Tankbeleg T1 · von Hand freigegeben Mo 14.12., 09:00 · Antwort des Moduls nicht gelesen");
    expect(tankTransferStand({ beleg: { id: "T1" }, freigabe: f, modulAntwort: "fehler" }).stand).toBe("fehler");
    expect(tankTransferStand({ beleg: { id: "T1" }, freigabe: f, modulAntwort: "ok" }).stand).toBe("uebermittelt");
    expect(tankTransferStand({ beleg: { id: "T1" }, freigabe: f, modulAntwort: "ok", abgleich: false }).text).toMatch(/Abgleich stimmt nicht$/);
    expect(tankTransferStand({ beleg: { id: "T1" }, freigabe: f, modulAntwort: "ok", abgleich: true }).stand).toBe("abgeglichen");
    for (const x of [{}, { beleg: { id: "T1" }, freigabe: f, modulAntwort: "ok", abgleich: true }]) expect(tankTransferStand(x).senden).toBe(false);   // ce module n'envoie jamais
  });
});

describe("concept 14.7 · surveillance par domaine, suspension, variante mixte", () => {
  it("par domaine : 3 dernières exécutions (Berlin), retenus, délais, erreurs, reprises, corrections humaines ; non lu → « nicht gelesen »", () => {
    const ev = [
      { domaene: "plan", art: "ausfuehrung", id: "a", zeit: "2026-12-14T07:00:00Z" }, { domaene: "plan", art: "ausfuehrung", id: "b", zeit: "2026-12-14T09:00:00Z" },
      { domaene: "plan", art: "ausfuehrung", id: "c", zeit: "2026-12-14T08:00:00Z" }, { domaene: "plan", art: "ausfuehrung", id: "d", zeit: "2026-12-14T06:00:00Z" },
      { domaene: "plan", art: "zurueckgehalten" }, { domaene: "plan", art: "fehler" }, { domaene: "plan", art: "wiederaufnahme" }, { domaene: "plan", art: "korrektur" }, { domaene: "plan", art: "frist" },
      { domaene: "res", art: "fehler" }, { domaene: "lohn", art: "ausfuehrung", id: "z" }, { domaene: "plan", art: "inconnu" },
    ];
    const u = ueberwachungJeDomaene(ev, ["plan", "res"]);
    expect(u.plan.letzte.map((x) => x.id)).toEqual(["b", "c", "a"]);
    expect(u.plan.letzte[0].zeitText).toBe("Mo 14.12., 10:00");
    expect(u.plan).toMatchObject({ zurueckgehalten: 1, fristen: 1, fehler: 1, wiederaufnahmen: 1, korrekturen: 1 });
    expect(u.res).toMatchObject({ letzte: [], fehler: 1, korrekturen: 0 });
    expect(u.lohn).toBeUndefined();
    expect(ueberwachungJeDomaene(null, ["plan"]).plan).toEqual({ letzte: "nicht gelesen", zurueckgehalten: "nicht gelesen", fristen: "nicht gelesen", fehler: "nicht gelesen", wiederaufnahmen: "nicht gelesen", korrekturen: "nicht gelesen" });
  });
  it("suspension : bloque les NOUVEAUX départs, garde les actes transmis et leur rapprochement, ne touche pas aux autres domaines", () => {
    const s = suspension([{ id: "1", domaene: "res", status: "neu" }, { id: "2", domaene: "res", status: "gesendet" }, { id: "3", domaene: "res", status: "abgeglichen" }, { id: "4", domaene: "plan", status: "neu" }], "res");
    expect(s).toMatchObject({ blockiert: ["1"], bewahrt: ["2", "3"], abgleichMoeglich: ["2"], unberuehrt: ["4"] });
    expect(s.text).toBe("res: 1 neue Starts gesperrt · 2 übermittelte bleiben · 1 weiter abgleichbar");
  });
  it("une même variante : rappel admissible + réservation sous accord + transfert Lexoffice interdit seul ; paie et Projekte jamais seuls", () => {
    const v = varianteGesten([{ id: "plan:erinnerung", domaene: "plan" }, { id: "res:unterkunft_buchen", domaene: "res", reservierung: true }, { id: "geld:lexoffice_uebertragen", domaene: "geld" }]);
    expect(v).toMatchObject({ zulaessig: 1, nachJa: 1, verbotenAllein: 1, gemischt: true });
    expect(v.gesten.map((g) => g.klasse)).toEqual(["zulaessig", "nach_ja", "verboten_allein"]);
    expect(varianteGesten([{ id: "lohn:x", domaene: "lohn" }, { id: "p:1", domaene: "projekte" }]).verbotenAllein).toBe(2);
  });
  it("exemple fictif 12 dossiers : une nouvelle relance sur un même dossier → tentatives +1, dossiers distincts inchangés (wirkung.verfolgung, lu)", () => {
    const op = (n) => ({ status: "gesendet", antworten: Array.from({ length: n }, () => ({ status: "gesendet" })) });
    const a = verfolgung([{ dossier: "D1", op: op(1) }, { dossier: "D2", op: op(1) }]);
    const b = verfolgung([{ dossier: "D1", op: op(1) }, { dossier: "D2", op: op(1) }, { dossier: "D1", op: op(1) }]);
    expect([a.dossiers, b.dossiers, b.versuche - a.versuche]).toEqual([2, 2, 1]);
  });
});

describe("concept 14.7 · clé concept:v2_niveau4_1219 AUS : même sortie qu'avant (ausfuehrung aktiviert)", () => {
  it("clé absente, aus, « AN », illisible → { aktiv: false }, rien n'est calculé", () => {
    for (const k of [null, undefined, {}, { [NIVEAU4_SCHALTER]: "aus" }, { [NIVEAU4_SCHALTER]: "AN" }, new Proxy({}, { get() { throw new Error("x"); } })])
      expect(nachweisBild(k, { relance: { relancen: [{ zeit: "2026-12-14T08:00:00Z" }] } })).toEqual({ aktiv: false });
    const an = nachweisBild(AN, { relance: { relancen: [{ zeit: "2026-12-14T08:00:00Z" }] }, domaenen: ["plan"] });
    expect(an.aktiv).toBe(true);
    expect(an.relance.versuche).toBe(1);
    expect(an.ueberwachung.plan.fehler).toBe("nicht gelesen");
  });
  // C2 22.12 : + OHNE_DECKEL_SCHLUESSEL (tore.js, clé fix:autonomie_ohne_deckel_1221, retrait des plafonds) — une constante, pas nachweis.js
  it("ausfuehrung/index.js : exactement les exports d'avant (nachweis.js n'y est pas) ; aucun fichier de l'app n'importe nachweis.js", () => {
    expect(Object.keys(AUSF).sort()).toEqual(["ALTERNATIVE", "AUTOPILOT_DOMAENEN", "AUTOPILOT_REGEL", "AUTOPILOT_SCHALTER", "EINSPRUCH_MINUTEN", "MAX_GESTEN_PRO_LAUF", "NIVEAUX", "NIVEAU_TEXT", "OHNE_DECKEL_SCHLUESSEL", "SCHALTER", "V2_SCHALTER", "VERNETZUNG_AUSFUEHRER", "VERNETZUNG_DOMAENEN", "VERNETZUNG_MEISTER", "WEITERE_GESTEN", "WESENTLICH", "abhaengige", "aktionUndErgebnis", "alternativePlanen", "ausfuehren", "autopilotDomaeneSchalter", "autopilotLage", "fgStand", "gesteBeschreiben", "menschAntwort", "tauschStand", "teilStand", "torPruefen", "verfolgung", "vernetzungSchluessel", "verzichten", "vorAnwendung", "wasRueckgaengig"]);
    const SRC = resolve(__dirname, "../../../..");
    const alle = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(p, o); } else if (/\.(js|jsx)$/.test(n)) o.push(p); } return o; };
    expect(alle(SRC).filter((f) => /ausfuehrung\/nachweis(\.js)?["']/.test(readFileSync(f, "utf8")) || (f.includes("/v2/ausfuehrung/") && /["']\.\/nachweis(\.js)?["']/.test(readFileSync(f, "utf8")))).map((f) => f.slice(resolve(SRC, "..").length + 1).split("\\").join("/")).sort()).toEqual([
      "src/modules/v2/ansicht/ausfuehrung/nachweisAnzeige.js",   // 54f6551b5a4 (train 6) : concept:v2_geste_nachweis_1220 AUS, concept 14.7 — LISTE EXACTE
    ]);
  });
  it("pur : aucun import ; ne contient aucun appel réseau ni écriture", () => {
    const t = readFileSync(resolve(__dirname, "../nachweis.js"), "utf8");
    // K-ROUGES-ESSAI-A (c3, 19.12) : I163e (4833e8cb99, fix:datum_anzeige_1219) a ajouté UN import, le lecteur de clés
    // src/lib/schalterKarte.js. « Pur » reste prouvé : ce seul import est permis, nommé, et schalterKarte.js n'importe RIEN
    // et ne touche ni réseau ni stockage (pureté transitive) ; tout autre import rougit.
    const imports = t.split("\n").filter((z) => /^\s*import\s/.test(z));
    expect(imports.map((z) => (z.match(/from\s+["']([^"']+)["']/) || [])[1])).toEqual(["../../../lib/schalterKarte.js"]);
    expect(imports[0]).toMatch(/^import \{ schalterAn \} from "\.\.\/\.\.\/\.\.\/lib\/schalterKarte\.js";/);
    const karte = readFileSync(resolve(__dirname, "../../../../lib/schalterKarte.js"), "utf8");
    expect(karte).not.toMatch(/^\s*import\s|\bimport\(|\brequire\(/m);
    expect(karte.replace(/\/\/.*$/gm, "")).not.toMatch(/fetch\(|supabase|\.rpc\(|localStorage|sessionStorage/);
    expect(t).not.toMatch(/fetch\(|supabase|\.rpc\(|localStorage/);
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
