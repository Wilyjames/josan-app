// ============================================================
//  V2 · MODELL · banc C2-AUDIT-06 (compte 2, 19.12.2026) — concept 6.2, concept 6.3, concept 6.4 : seulement les écarts de
//  l'audit (docs/plan-1217/audit/AUDIT-06.md) corrigés dans wahrheit06.js. L'existant garde ses bancs (zeit.test.js,
//  segmente.test.js, entscheidung-1218.test.js, chiffres-1219.test.js sur sa branche). Données fictives.
//  TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readFileSync, statSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { messwertVoll62, gewinnMarginalVoll, bedarfsDeckungLuecke, verlustMitKorrekturen, messbarkeitSatz } from "../wahrheit06.js";
import { V2_WAHRHEIT06, v2Wahrheit06An } from "../wahrheit06Schalter.js";
import { messwertVoll } from "../messung.js";
import { gewinnMarginal, bedarfsDeckung } from "../../zeit/zahlen.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { tafelBild } from "../../ansicht/tafel/tafelWelt.js";
import { TafelAnsicht, V2Tafel } from "../../ansicht/tafel/V2Tafel.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../ansicht/lage/kopie.js";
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

const HIER = dirname(fileURLToPath(import.meta.url));
const MODELL = resolve(HIER, ".."), V2 = resolve(MODELL, ".."), SRC = resolve(V2, "../..");

describe("concept 6.2 · A06-1 : estimation « ≈, méthode, intervalle si disponible »", () => {
  it("sans intervalle : complète, « ≈ » ; l'ancien moteur, inchangé, l'exigeait encore", () => {
    const o = { wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Mittel der letzten 4 Wochen" };
    expect(messwertVoll(o).fehlt).toEqual(["Intervall"]);
    expect(messwertVoll62(o)).toMatchObject({ vollstaendig: true, fehlt: [], ohneIntervall: true });
  });
  it("intervalle donné : toujours contrôlé ; autres natures inchangées", () => {
    expect(messwertVoll62({ wert: 12, einheit: "Std.", art: "geschaetzt", methode: "m", intervall: { unten: 6, oben: 9 } }).fehlt).toEqual(["Wert liegt außerhalb des Intervalls"]);
    expect(messwertVoll62({ wert: 3, einheit: "Std.", art: "prognose", horizont: "7 Tage" }).fehlt).toEqual(["Berechnungsdatum", "Annahmen"]);
    expect(messwertVoll62({ wert: 3, einheit: "Std.", art: "geschaetzt" }).fehlt).toEqual(["Methode"]);
  });
});

describe("concept 6.3 · A06-2 : gain marginal avec réserves consommées et lendemain", () => {
  // Tableau du concept : transfert du matériel de B vers A → +16 sur A, −12 sur B ; ici B prend aussi un remplaçant de la
  // réserve et le lendemain perd 4 Std. sur B.
  const rechne = ({ fest = false, mitReserve = true, mitMorgen = true } = {}) => (aktionen) => {
    const t = aktionen.includes("transfer");
    const A = { bereit: t ? 16 : 0 }, B = { bereit: t ? 0 : 12, fest: fest ? 12 : 0 };
    if (mitReserve) { A.reserve = 2; B.reserve = t ? 1 : 2; }
    if (mitMorgen) { A.morgen = 8; B.morgen = t ? 4 : 8; }
    return { A, B };
  };
  it("même gain que gewinnMarginal (+4), plus réserve consommée et effet du lendemain", () => {
    const g = gewinnMarginalVoll(rechne(), [], "transfer");
    expect(g.netto).toBe(gewinnMarginal(rechne(), [], "transfer").netto);
    expect([g.netto, g.reserve.verbraucht, g.folgetag.differenz, g.nettoMitFolgetag, g.verworfen]).toEqual([4, 1, -4, 0, false]);
    expect(g.text).toBe("heute +4 Std. · Reserve verbraucht: 1 Person (B 1) · Folgetag −4 Std. · zusammen 0 Std.");
  });
  it("12 Std. fermes protégées : écartée, motif dit", () => {
    const g = gewinnMarginalVoll(rechne({ fest: true }), [], "transfer");
    expect(g.verworfen).toBe(true);
    expect(g.text).toContain("verworfen: Feste Stunden gehen verloren: B 12 Std.");
  });
  it("réserve et lendemain non lus → « nicht gelesen », jamais 0", () => {
    const g = gewinnMarginalVoll(rechne({ mitReserve: false, mitMorgen: false }), [], "transfer");
    expect([g.reserve.verbraucht, g.folgetag.differenz, g.nettoMitFolgetag]).toEqual([null, null, null]);
    expect(g.text).toBe("heute +4 Std. · Reserve: nicht gelesen · Folgetag: nicht gelesen");
  });
});

describe("concept 6.4 · A06-3 : « Basis Plan » et la couverture manquante", () => {
  it("80 von 100 Std. → 80 % · Basis Plan · fehlende Deckung 20 Std.", () => {
    const b = bedarfsDeckungLuecke({ zugeteiltZulaessig: 80, festBestellt: 100 });
    expect(b.quote.text).toBe(bedarfsDeckung({ zugeteiltZulaessig: 80, festBestellt: 100 }).quote.text);
    expect([b.fehlendStunden, b.text]).toEqual([20, "80 % · Basis Plan · fehlende Deckung: 20 Std."]);
  });
  it("source indépendante → « Auftrag » ; besoin non lu → « nicht gemessen »", () => {
    expect(bedarfsDeckungLuecke({ zugeteiltZulaessig: 100, festBestellt: 100, quelleUnabhaengig: true }).text).toBe("100 % · Auftrag · fehlende Deckung: 0 Std.");
    expect(bedarfsDeckungLuecke({ zugeteiltZulaessig: 80 }).text).toBe("nicht gemessen · Basis Plan · fehlende Deckung: nicht gemessen");
  });
});

describe("concept 6.4 · A06-4 : perte établie, corrections conservées", () => {
  const am = (uhr) => berlinMinuten("2026-12-15", uhr);
  it("l'état le plus récent compte ; la correction reste listée ; une absence de saisie n'est pas une perte", () => {
    const r = verlustMitKorrekturen([
      { id: "S1", stunden: 8, verlauf: [{ am: am("09:00"), zustand: "endgueltig_nicht_erbracht" }] },
      { id: "S2", stunden: 8, verlauf: [{ am: am("10:00"), zustand: "endgueltig_nicht_erbracht" }, { am: am("14:00"), zustand: "erbracht", durch: "LN-Management" }] },
      { id: "S3", stunden: 6, verlauf: [] },
    ]);
    expect(r.stunden).toBe(8);
    expect(r.korrekturen).toEqual([{ id: "S2", von: "endgueltig_nicht_erbracht", nach: "erbracht", am: am("14:00"), durch: "LN-Management" }]);
    expect(r.text).toBe("8 Std. endgültig verloren · 2 Fälle offen, nicht als Verlust gezählt · 1 Korrektur erhalten");
  });
});

describe("concept 6.6 · A06-7 : la phrase de l'exemple 100 / 80 / 72", () => {
  it("72 Std. belegt von 80 Std. messbar · 90 % · Messung für 80 % · 20 Std. ohne Messung · 72 % am ganzen Plan · 8 Std. Abgleich offen", () => {
    const m = messbarkeitSatz({ planStunden: 100, messbarStunden: 80, belegtStunden: 72 });
    expect([m.belegtVonMessbar, m.messbarAmPlan, m.belegtAmPlan, m.ohneMessung, m.abgleichOffen]).toEqual(["90 %", "80 %", "72 %", 20, 8]);
    expect(m.text).toBe("72 Std. belegt von 80 Std. messbar, also 90 %. Messung für 80 % des Plans vorhanden. 20 Std. bleiben ohne Messung. "
      + "Belegt am ganzen Plan: 72 %. 8 Std. messbar ohne Beleg: Abgleich offen, noch kein Verlust.");
  });
  it("non lu → « nicht gemessen » ; incohérent → « widersprüchlich », jamais un pourcentage", () => {
    expect(messbarkeitSatz({ planStunden: 100, messbarStunden: 80 }).zustand).toBe("nicht_gemessen");
    expect(messbarkeitSatz({ planStunden: 100, messbarStunden: 70, belegtStunden: 72 }).text).toBe("widersprüchlich: 72 Std. belegt, 70 Std. messbar, 100 Std. Plan");
  });
});

describe("concept 6.4 · A06-3 à l'écran V2Tafel (clé concept:v2_wahrheit06_1219)", () => {
  const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} });
  const karte = (k) => schalterLeserSetzen(() => k);
  const html = () => renderToStaticMarkup(h(V2Tafel));
  it("clé AUS (absente, « AN », « true ») : tafelBild et le rendu de V2Tafel identiques à l'appel sans option", () => {
    const ohne = JSON.stringify(tafelBild(KOPIE()));
    expect(JSON.stringify(tafelBild(KOPIE(), { luecke: false }))).toBe(ohne);
    const ref = renderToStaticMarkup(h(TafelAnsicht, { bild: tafelBild(KOPIE()) }));
    try {
      for (const k of [{}, { "concept:v2_wahrheit06_1219": "AN" }, { "concept:v2_wahrheit06_1219": "true" }]) { karte(k); expect(html()).toBe(ref); }
    } finally { schalterLeserSetzen(null); }
  });
  it("clé AN : la ligne Bedarfsdeckung dit aussi la couverture manquante ; rien d'autre ne change", () => {
    const a = tafelBild(KOPIE()), b = tafelBild(KOPIE(), { luecke: true });
    const za = a.zeilen.find((z) => z.key === "bedarf"), zb = b.zeilen.find((z) => z.key === "bedarf");
    expect(zb.satz.startsWith(`${za.satz} · fehlende Deckung: `)).toBe(true);
    expect(zb.satz).toMatch(/fehlende Deckung: [\d,]+ Std\.$/);
    expect(b.prozente.find((z) => z.key === "bedarf").satz).toBe(zb.satz);
    expect(b.zeilen.filter((z) => z.key !== "bedarf")).toEqual(a.zeilen.filter((z) => z.key !== "bedarf"));
    try { karte({ "concept:v2_wahrheit06_1219": "an" }); expect(html()).toContain("fehlende Deckung: "); } finally { schalterLeserSetzen(null); }
  });
  it("source non lue → la ligne reste « nicht gelesen », rien n'est ajouté", () => {
    const b = tafelBild({ verdikte: [], kopie: true, jetzt: KOPIE_JETZT }, { luecke: true });
    expect(b.zeilen.find((z) => z.key === "bedarf").satz).not.toContain("fehlende Deckung");
  });
});

describe("clé concept:v2_wahrheit06_1219 AUS : app identique à l'octet, module pur", () => {
  const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? alle(p) : [p]; });
  it("AUS par défaut ; fiche avec « Profil », « Empfehlung: an », Lohn/Projekte manuell", () => {
    expect(V2_WAHRHEIT06).toBe("concept:v2_wahrheit06_1219");
    expect(v2Wahrheit06An()).toBe(false);
    const f = readFileSync(resolve(SRC, "../docs/schalter/concept-v2-wahrheit06-1219.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* : .+$/m);
    expect(f).toContain("Empfehlung: an");
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
  });
  it("seul l'écran V2Tafel (déjà derrière ses deux clés) importe wahrheit06, et seulement via v2Wahrheit06An()", () => {
    const code = alle(SRC).filter((p) => /\.(jsx?|mjs)$/.test(p) && !/__tests__/.test(p) && !/\/modell\/wahrheit06(Schalter)?\.js$/.test(p));
    expect(code.filter((p) => /from\s+["'][^"']*wahrheit06/.test(readFileSync(p, "utf8"))).map((p) => relative(SRC, p)).sort())
      .toEqual(["modules/v2/ansicht/tafel/V2Tafel.jsx", "modules/v2/ansicht/tafel/tafelWelt.js", "modules/v2/ansicht/tafelZusatz/artTafel.js"]);   // lot messwert-art, clé concept:v2_messwert_art_1220 : artTafel.js importe messwertVoll62 (chemin exact)
    expect(readFileSync(join(V2, "ansicht/tafel/V2Tafel.jsx"), "utf8")).toContain("tafelBild(quelle, { ...(umfang54 ? { luecke, umfang54 } : { luecke }), ...(quellenFrische ? { quellenFrische } : {}) })");   // C2-SEUL-A06-6 (502ebd7a4f) : luecke toujours passé, umfang54 en plus ; I170e : + quellenFrische seulement clé fix:v2_tafel_quellen_frische_1219 AN (bbe301aa81)
    expect(readFileSync(join(V2, "ansicht/tafel/V2Tafel.jsx"), "utf8")).toContain("const luecke = v2Wahrheit06An();");
  });
  it("pur : aucun réseau, stockage, supabase ; aucun fichier de paie atteint", () => {
    const r = reinheit(join(MODELL, "wahrheit06.js"), { erlaubtUnter: V2 });
    expect(r.verboten).toEqual([]);
    expect(r.dateien.filter((p) => /lohn|woche\.js$|vertretungQuelle|lohnPruefung/i.test(p))).toEqual([]);
  });
});

// C2-MUTATION-BANCS (I44) : R1 Math.round → Math.floor restait vert (les cas tombaient juste). Cas où l'arrondi compte.
describe("C2-MUTATION-BANCS · concept 6.6 · arrondi au dixième le plus proche", () => {
  it("plan 10 Std., messbar 7,34 Std. : 2,7 Std. ohne Messung (pas 2,6)", () => {
    const s = messbarkeitSatz({ planStunden: 10, messbarStunden: 7.34, belegtStunden: 7.34 });
    expect([s.ohneMessung, s.abgleichOffen]).toEqual([2.7, 0]);
    expect(s.text).toContain("2,7 Std. bleiben ohne Messung.");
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
