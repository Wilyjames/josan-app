// V2 · L7 · contrôle d'admissibilité EN LECTURE SEULE (§14.5–14.6), recettes R59, R56, R33. Données fictives.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import * as AP from "../../../../lib/autopilot/autopilot.js";
import { STUFE5_SCHALTER } from "../../../zwillingRegler/stufe5/stand.js";
import { SELBST_BEREICHE } from "../../../zwillingRegler/selbst/selbst.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import * as AUT from "../index.js";
import { gesteZulaessig, effektiveStufe, katalogStand, INVENTAR_1214, MEISTER, DOMAENEN, REGEL, BEREICH, LOHN_SATZ, STUFE5_SCHLUESSEL, domaeneSchluessel } from "../index.js";

const ALLES_AN = Object.fromEntries([[MEISTER, "an"], ...DOMAENEN.filter((d) => d !== "netz").map((d) => [domaeneSchluessel(d), "an"])]);
const RECHT = { verantwortlich: true, ausfuehrend: true };
const lage = (extra = {}) => ({ karte: { ...ALLES_AN }, seite: { global: 4 }, recht: RECHT, quellen: { plan: "gelesen" }, jetzt: "2026-12-16T10:00:00Z", ...extra });

afterEach(() => { AP.autopilotLeserSetzen(null); AP.autopilotStufenSetzen(null); });

describe("concordance avec le code réel (lecture, sans import dans le moteur)", () => {
  it("clés, domaines, règle des niveaux = lib/autopilot/autopilot.js ; Stufe 5 = stufe5/stand.js", () => {
    expect(MEISTER).toBe(AP.AUTOPILOT_SCHALTER);
    expect([...DOMAENEN]).toEqual([...AP.AUTOPILOT_DOMAENEN]);
    for (const d of DOMAENEN) expect(domaeneSchluessel(d)).toBe(AP.autopilotDomaeneSchalter(d));
    expect({ ...REGEL }).toEqual({ ...AP.AUTOPILOT_REGEL });
    expect(STUFE5_SCHLUESSEL).toBe(STUFE5_SCHALTER);
    for (const b of Object.values(BEREICH)) expect(Object.keys(SELBST_BEREICHE)).toContain(b);
  });
  it("même verdict que autopilotDarf(d, 4) sur la partie clé + niveau (droit lu, sources lues)", () => {
    const faelle = [
      [{ ...ALLES_AN }, 4], [{ ...ALLES_AN }, 3], [{ ...ALLES_AN, [MEISTER]: "aus" }, 5], [{ ...ALLES_AN, "autopilot:res_1214": "aus" }, 4], [{ ...ALLES_AN }, 5],
    ];
    for (const [karte, n] of faelle) {
      AP.autopilotLeserSetzen((k) => karte[k] === "an");
      AP.autopilotStufenSetzen(Object.fromEntries(DOMAENEN.map((d) => [d, n])));
      for (const d of ["plan", "res", "komm", "netz"]) {
        const v2 = gesteZulaessig({ id: `${d}:test`, domaene: d, noetig: 4 }, lage({ karte, seite: { global: n }, stufe5Verfuegbar: true }));
        expect(v2.koennte).toBe(AP.autopilotDarf(d, 4));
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
  it("origine : réglage du bereich, sinon global, sinon 2 ; Projekte part de 2 (ignore le global) ; Netz a son échelle", () => {
    expect(effektiveStufe("plan", { planung: 3, global: 5 }).wert).toBe(3);
    expect(effektiveStufe("plan", {}).herkunft).toBe("Grundeinstellung (nicht eingestellt)");
    expect(effektiveStufe("projekte", { global: 4 }).wert).toBe(2);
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
  it("paie : « Lohn: immer Stufe 1, menschlich », sans rien lire (la lage n'est même pas ouverte)", () => {
    const falle = new Proxy({}, { get() { throw new Error("Lohn darf nichts lesen"); } });
    for (const g of [{ id: "lohn:monat_abschliessen", domaene: "lohn" }, { id: "zentral:lohnsaetze_pruefen", domaene: "zentral" }, { id: "paie:x", domaene: "plan" }]) {
      const r = gesteZulaessig(g, falle);
      expect(r).toMatchObject({ koennte: false, ausgefuehrt: false, lohn: true, text: LOHN_SATZ });
      expect(r.stufe.wert).toBe(1);
    }
    expect(LOHN_SATZ).toBe("Lohn: immer Stufe 1, menschlich");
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

describe("R56 · niveau 4, 661/104, aucune opération du jour", () => {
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
    expect(alle(SRC).filter((f) => !f.startsWith(V2) && /v2\/autonomie/.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});
