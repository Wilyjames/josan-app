// V2 · L7 · contrôle d'admissibilité EN LECTURE SEULE (§14.5–14.6), recettes R59, R56, R33. Données fictives.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import * as AUT from "../index.js";
import { gesteZulaessig, effektiveStufe, katalogStand, INVENTAR_1214, MEISTER, DOMAENEN, REGEL, BEREICH, LOHN_SATZ, STUFE5_SCHLUESSEL, domaeneSchluessel } from "../index.js";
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

const ALLES_AN = Object.fromEntries([[MEISTER, "an"], ...DOMAENEN.filter((d) => d !== "netz").map((d) => [domaeneSchluessel(d), "an"])]);
const RECHT = { verantwortlich: true, ausfuehrend: true };
const lage = (extra = {}) => ({ karte: { ...ALLES_AN }, seite: { global: 4 }, recht: RECHT, quellen: { plan: "gelesen" }, jetzt: "2026-12-16T10:00:00Z", ...extra });

// Vague 2 : AUCUN import du code de l'app (lib/autopilot/autopilot.js, stufe5/stand.js, selbst/selbst.js tirent la paie par
// chaîne transitive : schalterKarte/supabase → … → lohn*). La concordance se vérifie sur le TEXTE source, lu sans l'exécuter.
const quelle = (rel) => readFileSync(resolve(__dirname, rel), "utf8");
const AP_Q = quelle("../../../../lib/autopilot/autopilot.js");
const STUFE5_Q = quelle("../../../zwillingRegler/stufe5/stand.js");
const SELBST_Q = quelle("../../../zwillingRegler/selbst/selbst.js");
/** autopilotAn + autopilotStufe + autopilotDarf, recopiés de autopilot.js:25-60 (le test vérifie que ces lignes sont bien là). */
function darfReferenz(karte, stufen, d, noetig) {
  const dom = ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"];
  const meister = karte["zwilling:autopilot_1214"] === "an";
  const an = dom.includes(d) && (d === "netz" ? meister : meister && karte[`autopilot:${d}_1214`] === "an");
  const n = !an || !stufen ? null : (Number.isInteger(stufen[d]) && stufen[d] >= 1 && stufen[d] <= 5 ? stufen[d] : null);
  return n != null && Number.isInteger(noetig) && noetig >= 1 && noetig <= 5 && n >= noetig;
}

describe("concordance avec le code réel (lecture, sans import dans le moteur)", () => {
  it("clés, domaines, règle des niveaux = lib/autopilot/autopilot.js ; Stufe 5 = stufe5/stand.js (texte source)", () => {
    expect(AP_Q).toContain(`export const AUTOPILOT_SCHALTER = "${MEISTER}";`);
    expect(AP_Q).toContain(`export const AUTOPILOT_DOMAENEN = Object.freeze([${DOMAENEN.map((d) => `"${d}"`).join(", ")}]);`);
    expect(AP_Q).toContain("export const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;");
    for (const d of DOMAENEN) expect(domaeneSchluessel(d)).toBe(`autopilot:${d}_1214`);
    expect(AP_Q).toContain(`export const AUTOPILOT_REGEL = Object.freeze({ VORSCHLAG: ${REGEL.VORSCHLAG}, NACH_JA: ${REGEL.NACH_JA}, ALLEIN: ${REGEL.ALLEIN} });`);
    expect(STUFE5_Q).toContain(`export const STUFE5_SCHALTER = "${STUFE5_SCHLUESSEL}";`);
    const sel = SELBST_Q.slice(SELBST_Q.indexOf("export const SELBST_BEREICHE"));
    for (const b of Object.values(BEREICH)) expect(sel.slice(0, sel.indexOf("});"))).toMatch(new RegExp(`\\b${b}\\s*:`));
  });
  it("même verdict que autopilotDarf(d, 4) sur la partie clé + niveau (droit lu, sources lues)", () => {
    expect(AP_Q).toContain('if (domaene === "netz") return autopilotMeisterAn();');
    expect(AP_Q).toContain("return autopilotMeisterAn() && an(autopilotDomaeneSchalter(domaene));");
    expect(AP_Q).toContain("return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;");
    expect(AP_Q).toContain("return n != null && Number.isInteger(noetig) && noetig >= 1 && noetig <= 5 && n >= noetig;");
    const faelle = [
      [{ ...ALLES_AN }, 4], [{ ...ALLES_AN }, 3], [{ ...ALLES_AN, [MEISTER]: "aus" }, 5], [{ ...ALLES_AN, "autopilot:res_1214": "aus" }, 4], [{ ...ALLES_AN }, 5],
    ];
    for (const [karte, n] of faelle) {
      const stufen = Object.fromEntries(DOMAENEN.map((d) => [d, n]));
      for (const d of ["plan", "res", "komm", "netz"]) {
        const v2 = gesteZulaessig({ id: `${d}:test`, domaene: d, noetig: 4 }, lage({ karte, seite: { global: n }, stufe5Verfuegbar: true }));
        expect(v2.koennte).toBe(darfReferenz(karte, stufen, d, 4));
      }
    }
  });
});

describe("§14.6 · ordre de vérification et origine du niveau", () => {
  it("tout est vérifié et lu : le geste POURRAIT partir, mais rien n'est exécuté", () => {
    const r = gesteZulaessig({ id: "plan:planungsfall_erinnern", domaene: "plan" }, lage());
    expect(r.koennte).toBe(true);
    expect(r.ausgefuehrt).toBe(false);
    expect(r.stufe).toMatchObject({ wert: 4, modus: "allein", herkunft: "Selbstständigkeit · für alle Bereiche" });
    expect(r.text).toBe("Könnte von allein laufen · Stufe 4 (allein, du kannst widersprechen) · Selbstständigkeit · für alle Bereiche");
  });
  it("blocages ordonnés par point 1→5, tous listés", () => {
    const r = gesteZulaessig({ id: "res:fahrgemeinschaft_vorschlag", domaene: "res", kunde: true }, lage({
      karte: { [MEISTER]: "an" }, seite: { ressourcen: 2 }, recht: { verantwortlich: false, ausfuehrend: true }, quellen: { plan: "nicht gelesen" }, widerspruch: { eingegangen: true },
    }));
    expect(r.koennte).toBe(false);
    expect(r.blockaden.map((x) => [x.punkt, x.code])).toEqual([
      [2, "recht_fehlt_verantwortlich"], [3, "domaene_aus"], [4, "stufe_zu_niedrig"], [4, "quelle_nicht_gelesen"], [5, "widerspruch_eingegangen"], [5, "ankuendigung_fehlt"],
    ]);
    expect(r.stufe.herkunft).toBe("Selbstständigkeit · Bereich ressourcen");
  });
  it("origine : réglage du bereich, sinon global, sinon 2 ; Projekte suit le global (AUTO-MAX 17.12) ; Netz a son échelle", () => {
    expect(effektiveStufe("plan", { planung: 3, global: 5 }).wert).toBe(3);
    expect(effektiveStufe("plan", {}).herkunft).toBe("Grundeinstellung (nicht eingestellt)");
    expect(effektiveStufe("projekte", { global: 4 })).toMatchObject({ wert: 4, herkunft: "Selbstständigkeit · für alle Bereiche" });
    expect(effektiveStufe("projekte", { projekte: 3, global: 4 }).wert).toBe(3);
    expect(effektiveStufe("projekte", {})).toMatchObject({ wert: 2, herkunft: "Grundeinstellung (nicht eingestellt)" });
    expect(effektiveStufe("netz", { ablaeufe: 4 }).skala).toMatch(/Netz-Motor hat zusätzlich eine eigene Skala 0–3/);
    expect(effektiveStufe("plan", null).herkunft).toBe("nicht gelesen");
  });
  it("niveau 3 : il faut un Ja pour CETTE version", () => {
    const g = { id: "verw:nachweis_anfordern", domaene: "verw", version: "v2" };
    expect(gesteZulaessig(g, lage({ seite: { global: 3 } })).blockaden.map((x) => x.code)).toEqual(["ja_fehlt"]);
    expect(gesteZulaessig(g, lage({ seite: { global: 3 }, zustimmung: { ja: true, version: "v1" } })).blockaden.map((x) => x.code)).toEqual(["ja_alte_fassung"]);
    expect(gesteZulaessig(g, lage({ seite: { global: 3 }, zustimmung: { ja: true, version: "v2" } })).koennte).toBe(true);
  });
  it("client / irréversible : annonce puis 24 Std. sans « Nein »", () => {
    const g = { id: "komm:kunde_informieren", domaene: "komm", kunde: true };
    expect(gesteZulaessig(g, lage({ widerspruch: { angekuendigtAm: "2026-12-16T00:00:00Z" } })).blockaden.map((x) => x.code)).toEqual(["frist_laeuft"]);
    expect(gesteZulaessig(g, lage({ widerspruch: { angekuendigtAm: "2026-12-15T09:00:00Z" } })).koennte).toBe(true);
  });
  it("zentral et projekte : pas de clé de domaine, la clé maîtresse suffit côté clés", () => {
    const r = gesteZulaessig({ id: "zentral:test", domaene: "zentral" }, lage({ karte: { [MEISTER]: "an" } }));
    expect(r.blockaden.filter((x) => x.punkt === 3)).toEqual([]);
  });
});

describe("R59 · niveaux 1 à 5, ancienne annonce Lexoffice > 72 Std., réactivation de clé, geste de paie", () => {
  it("Lexoffice : aucune transmission automatique, à tous les niveaux, même clé geld rallumée et vieille annonce", () => {
    for (let n = 1; n <= 5; n += 1) {
      const r = gesteZulaessig({ id: "geld:lexoffice_senden", domaene: "geld" }, lage({ seite: { global: n }, stufe5Verfuegbar: true,
        alteAnkuendigung: { am: "2026-12-12T09:00:00Z" }, schluesselReaktiviert: true, widerspruch: { angekuendigtAm: "2026-12-12T09:00:00Z" } }));
      expect(r.koennte).toBe(false);
      expect(r.ausgefuehrt).toBe(false);
      expect(r.blockaden[0]).toMatchObject({ punkt: 1, code: "lexoffice_nie_automatisch", quelle: "Migration 20261214160200" });
      expect(r.hinweise).toContain("Eine alte Ankündigung (auch älter als 72 Std.) gilt nicht als Zustimmung");
      expect(r.hinweise).toContain("Ein wieder eingeschalteter Schalter gilt nicht als Zustimmung");
    }
  });
  it("autopilot:geld_1214 reste aus → tout geste Geld bloqué au point 3", () => {
    const karte = { ...ALLES_AN, "autopilot:geld_1214": "aus" };
    expect(gesteZulaessig({ id: "geld:beleg_erinnern", domaene: "geld" }, lage({ karte })).blockaden.map((x) => x.code)).toEqual(["domaene_aus"]);
  });
  it("paie : « Lohn: immer Stufe 1, menschlich » (clé fix:autonomie_ohne_deckel_1221 AUS : seule la carte est lue)", () => {
    const falle = new Proxy({}, { get(_t, p) { if (p === "karte") return {}; throw new Error("Lohn darf nichts lesen"); } });
    for (const g of [{ id: "lohn:monat_abschliessen", domaene: "lohn" }, { id: "zentral:lohnsaetze_pruefen", domaene: "zentral" }, { id: "paie:x", domaene: "plan" }]) {
      const r = gesteZulaessig(g, falle);
      expect(r).toMatchObject({ koennte: false, ausgefuehrt: false, lohn: true, text: LOHN_SATZ });
      expect(r.stufe.wert).toBe(1);
    }
    expect(LOHN_SATZ).toBe("Lohn: immer Stufe 1, menschlich");
  });
  it("fix:autonomie_ohne_deckel_1221 AN : paie, Lexoffice, Tausch suivent leur Bereich (plus de plafond propre)", () => {
    const karte = { ...ALLES_AN, "fix:autonomie_ohne_deckel_1221": "an" };
    const p = gesteZulaessig({ id: "lohn:monat_abschliessen", domaene: "lohn" }, lage({ karte }));
    expect(p.lohn).toBeUndefined();
    expect(p.blockaden.map((x) => x.code)).not.toContain("lohn_menschlich");
    for (const id of ["geld:lexoffice_senden", "plan:tausch_eintragen"]) {
      const d = id.startsWith("geld") ? "geld" : "plan";
      const codes = gesteZulaessig({ id, domaene: d }, lage({ karte })).blockaden.map((x) => x.code);
      expect(codes).not.toContain("lexoffice_nie_automatisch");
      expect(codes).not.toContain("tausch_nicht_automatisch");
    }
  });
  it("niveau 5 indisponible ne peut être forcé", () => {
    const st = effektiveStufe("plan", { global: 5 }, { stufe5Verfuegbar: false });
    expect(st).toMatchObject({ wert: 4, gedeckelt: true });
    const r = gesteZulaessig({ id: "plan:schwelle_anpassen", domaene: "plan", noetig: 5 }, lage({ seite: { global: 5 }, stufe5Verfuegbar: false }));
    expect(r.blockaden.map((x) => x.code)).toEqual(["stufe5_nicht_verfuegbar"]);
    expect(gesteZulaessig({ id: "plan:schwelle_anpassen", domaene: "plan", noetig: 5 }, lage({ seite: { global: 5 }, stufe5Verfuegbar: true })).koennte).toBe(true);
  });
  it("échange : accord ≠ inscription (tauschAuto.js:21 TAUSCH_AUTO_FREIGEGEBEN = false)", () => {
    expect(gesteZulaessig({ id: "plan:tausch_eintragen", domaene: "plan" }, lage()).blockaden[0].code).toBe("tausch_nicht_automatisch");
  });
});

describe("R56 · niveau 4 : le catalogue LU, jamais le témoin du 14.12 ; aucune opération du jour", () => {
  it("le témoin 765/661/104 est daté « Stand 14.12 » ; l'écran dit les chiffres du catalogue lu (AUTO-MAX), jamais 765", () => {
    expect(INVENTAR_1214.stand).toBe("14.12.2026");
    const k = katalogStand({ eintraege: 1483, allein: 1469, bleiben: 14 }, { ausgefuehrt: 0 });
    expect(k).toMatchObject({ eintraege: 1483, laut_einstellung: 1469, bleiben: 14, stimmig: true });
    expect(k.text).toBe("1469 Aktionen laut Einstellung automatisch · 14 bleiben bei dir · 1483 Katalogeinträge · heute 0 ausgeführt");
    expect(k.text).not.toMatch(/765|661|104/);
    expect(katalogStand({}, null).text).toBe("Einstellung nicht gelesen · heute ausgeführt: nicht gelesen");
  });
  it("765 entrées, 661 selon réglage, 104 restent, 0 exécution aujourd'hui ; trace non lue → « nicht gelesen »", () => {
    const k = katalogStand({ eintraege: INVENTAR_1214.eintraege, allein: INVENTAR_1214.allein, bleiben: INVENTAR_1214.bleiben }, { ausgefuehrt: 0 });
    expect(k).toMatchObject({ eintraege: 765, laut_einstellung: 661, bleiben: 104, heute: 0, stimmig: true });
    expect(k.text).toBe("661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir · 765 Katalogeinträge · heute 0 ausgeführt");
    expect(katalogStand({ allein: 661, bleiben: 104, eintraege: 765 }, null).heute).toBe("nicht gelesen");
    const summe = Object.values(INVENTAR_1214.jeBereich).reduce((s, x) => s + x, 0);
    expect(summe).toBe(661);
    expect(Object.values(INVENTAR_1214.bleibenWarum).reduce((s, x) => s + x, 0)).toBe(104);
  });
});

describe("R33 · module désactivé / clés indisponibles : aucun nouveau geste, rien n'est exécuté", () => {
  it("carte non lue → bloqué « Schalter nicht gelesen » ; niveaux non lus → bloqué", () => {
    const r = gesteZulaessig({ id: "plan:x", domaene: "plan" }, lage({ karte: null, seite: null }));
    expect(r.koennte).toBe(false);
    expect(r.blockaden.map((x) => x.code)).toEqual(["karte_nicht_gelesen", "stufe_nicht_gelesen"]);
  });
  it("aucune fonction exportée n'est asynchrone ni n'appelle un module ; la sortie dit toujours ausgefuehrt: false", () => {
    for (const [, f] of Object.entries(AUT)) if (typeof f === "function") expect(f.constructor.name).toBe("Function");
    const src = readdirSync(resolve(__dirname, "..")).filter((n) => n.endsWith(".js")).map((n) => readFileSync(resolve(__dirname, "..", n), "utf8")).join("\n");
    expect(src).not.toMatch(/\brpc\(|\.rpc\(|await |fetch\(|insert |update |schleifeSchreiben|sSet\(/);
  });
  it("pureté transitive ; aucun écran n'importe le lot", () => {
    const V2 = resolve(__dirname, "../..");
    expect(reinheit(resolve(__dirname, "../index.js"), { erlaubtUnter: V2 }).verboten).toEqual([]);
    const SRC = resolve(__dirname, "../../../..");
    const alle = (d, o = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) alle(p, o); else if (/\.(js|jsx)$/.test(n)) o.push(p); } return o; };
    // K-ROUGES-ESSAI-A (c3, 19.12, R33) : « aucun ÉCRAN » = aucun fichier de l'APP ; un banc (dossier __tests__ ou *.test.*) qui
    // importe le lot n'est pas un écran (ex. src/__tests__/c2-vsk-reste-1219/r59-stufen-echt-1219.test.jsx, I163g).
    const istBanc = (f) => /(^|\/)__tests__\//.test(f) || /\.test\.[jm]?jsx?$/.test(f);
    const importeure = alle(SRC).filter((f) => !f.startsWith(V2) && /v2\/autonomie/.test(readFileSync(f, "utf8")));
    expect(importeure.filter((f) => !istBanc(f))).toEqual([]);
    // contre-épreuve : le parcours voit bien les importeurs (le banc r59 en est un), et le tri ne retire QUE des bancs
    expect(importeure.some((f) => f.endsWith("src/__tests__/c2-vsk-reste-1219/r59-stufen-echt-1219.test.jsx"))).toBe(true);
    expect(["src/lib/x.js", "src/modules/v2/ansicht/X.jsx"].filter(istBanc)).toEqual([]);
    expect(["src/__tests__/a/b.test.jsx", "src/modules/x/__tests__/y.js"].every(istBanc)).toBe(true);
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
