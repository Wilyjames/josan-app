// ============================================================
//  V2 · C2-MONTAGES-C2 (compte 2, lot F33) — les montages de F14 (V2StammQualitaet), F10 (v2SichtbarFuer) dans les hôtes V2.
//  ① clé maître concept:v2_pilot_profil_1219 AUS : `v2SichtbarFuerIch(clé)` ≡ `schalterAn(clé)`, pour toute carte et tout
//    acteur → les hôtes Lage, Dossier, Vergleich, Krise, LageVoll s'ouvrent exactement comme avant.
//  ② clé maître AN : la clé d'écran à « pilot » s'ouvre pour un profil du pilote qui est déjà dans la population de l'écran,
//    jamais pour un autre (aucun droit élargi : pilotLuecken / REGLER_SICHT restent à la décision du Chef).
//  ③ concept:v2_stammqualitaet_1219 AUS : `stammDazu(el)` rend `el` LUI-MÊME ; AN : la liste sous la Lage, `buero` selon le compte.
//  ④ hôtes : lignes existantes complétées, aucune ligne ajoutée (comparaison avec la base 9f927aafe1, ligne par ligne).
//  TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { FREMD_ZEILEN, FREMD_STUECKE } from "./_montagesFremd.js";   // C2-ROUGES-POSE-N : paires exactes des autres lots (1058-c)
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import * as S from "../schalter.js";
import { V2_PILOT_PROFIL_SCHALTER } from "../../pilot/profilTor.js";
import { profilSchluessel } from "../../pilot/profilSchalter.js";
import { V2_STAMMQUALITAET } from "../../stammqualitaet/schalter.js";
import { stammDazu, istBueroKonto } from "../stammqualitaet/stammHost.jsx";
import { V2LageKopf } from "../V2LageKopf.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const BASIS = "9f927aafe1";   // origin/reprise/c2-integration-1219 au départ
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const ich = (a) => akteurLeserSetzen(() => a);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

const ECRANE = [S.V2_ECRAN_LAGE, S.V2_ECRAN_DOSSIER, S.V2_ECRAN_VERGLEICH, S.V2_ECRAN_KRISE];
const AKTEURE = [undefined, null, { drole: "chefin" }, { drole: "einsatzleiter" }, { drole: "mitarbeiter" }, { droles: ["fuhrpark", "chefin"] }, "master"];

describe("① clé maître AUS : la porte par profil = schalterAn, à l'identique", () => {
  it("pour chaque écran pilote, chaque valeur, chaque acteur", () => {
    for (const maitre of [undefined, "aus", "AN", "pilot"]) {
      for (const v of [undefined, "an", "aus", "pilot", "AN"]) {
        for (const k of ECRANE) {
          const c = { ...(v === undefined ? {} : { [k]: v }), ...(maitre === undefined ? {} : { [V2_PILOT_PROFIL_SCHALTER]: maitre }) };
          for (const p of ["einsatzleiter", "chefin", "fuhrpark", "master"]) c[profilSchluessel(p)] = "an";
          karte(c);
          for (const a of AKTEURE) {
            ich(a);
            expect([maitre, v, k, S.v2SichtbarFuerIch(k)]).toEqual([maitre, v, k, schalterAn(k)]);
            expect([maitre, v, k, S.v2SichtbarFuerIch(k, a)]).toEqual([maitre, v, k, v === "an"]);
          }
        }
      }
    }
  });
  it("lecteur de carte ou d'acteur qui lève : faux (comme schalterAn sans carte)", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    akteurLeserSetzen(() => { throw new Error("y"); });
    for (const k of ECRANE) expect(S.v2SichtbarFuerIch(k)).toBe(false);
  });
  it("Lage : carte vide → V2LageKopf rend null (rien de monté) ; « an » → monté comme avant", () => {
    karte({}); expect(r(h(V2LageKopf, {}))).toBe("");
    karte({ [S.V2_ECRAN_LAGE]: "pilot" }); ich({ drole: "chefin" }); expect(r(h(V2LageKopf, {}))).toBe("");
    karte({ [S.V2_ECRAN_LAGE]: "an" }); expect(r(h(V2LageKopf, {}))).toContain('data-anker="v2.lage.kopf"');
  });
});

describe("② clé maître AN : « pilot » ouvre l'écran au profil du pilote déjà dans la population, à personne d'autre", () => {
  const PILOT = { [V2_PILOT_PROFIL_SCHALTER]: "an", [profilSchluessel("einsatzleiter")]: "an", [profilSchluessel("chefin")]: "an", [profilSchluessel("mitarbeiter")]: "an" };
  it("einsatzleiter, chefin dans le pilote : vrai si l'écran les compte déjà ; mitarbeiter : jamais ; hors pilote : faux", () => {
    for (const k of ECRANE) {
      karte({ ...PILOT, [k]: "pilot" });
      expect(S.v2SichtbarFuerIch(k, { drole: "chefin" })).toBe(S.v2SichtbarFuer(k, "chefin"));
      expect(S.v2SichtbarFuerIch(k, { drole: "mitarbeiter" })).toBe(false);
      expect(S.v2SichtbarFuerIch(k, { drole: "verwaltung" })).toBe(false);
      expect(S.v2SichtbarFuerIch(k, null)).toBe(false);
      expect(S.v2SichtbarFuerIch(k, { droles: ["mitarbeiter", "chefin"] })).toBe(S.v2SichtbarFuer(k, "chefin"));
    }
    karte({ ...PILOT, [S.V2_ECRAN_LAGE]: "pilot" });
    expect(S.v2SichtbarFuerIch(S.V2_ECRAN_LAGE, { drole: "chefin" })).toBe(true);
    ich({ drole: "chefin" }); expect(r(h(V2LageKopf, {}))).toContain('data-anker="v2.lage.kopf"');
    ich({ drole: "mitarbeiter" }); expect(r(h(V2LageKopf, {}))).toBe("");
  });
});

describe("③ « Vom Büro zu erfassen » sous la Lage", () => {
  it("clé AUS, absente, autre valeur : stammDazu rend l'élément LUI-MÊME", () => {
    const el = h("div", null, "x");
    for (const v of [undefined, "aus", "AN", "pilot"]) { karte(v === undefined ? {} : { [V2_STAMMQUALITAET]: v }); expect(stammDazu(el, { onGehZu: () => {} })).toBe(el); }
  });
  it("clé AN : l'élément, puis la liste (chargée à la demande) ; buero selon le compte", () => {
    karte({ [V2_STAMMQUALITAET]: "an" });
    const el = h("div", null, "x");
    const z = stammDazu(el, { onGehZu: null });
    expect(z.type).toBe(Fragment);
    expect(z.props.children[0]).toBe(el);
    expect(z.props.children[1].props).toEqual({ buero: false, onGehZu: null });
    expect([istBueroKonto({ drole: "verwaltung" }), istBueroKonto({ drole: "mitarbeiter" }), istBueroKonto(null), istBueroKonto({ droles: ["mitarbeiter", "einsatzleiter"] }), istBueroKonto("")])
      .toEqual([true, false, false, true, false]);
  });
});

describe("④ hôtes : lignes existantes complétées, aucune ligne ajoutée", () => {
  // C2-ROUGES-POSE-N (méthode 1058-c) : les lignes complétées par d'autres lots reprennent leur texte de base, paire exacte par paire exacte
  // (_montagesFremd.js) ; restent les lignes de C2-MONTAGES, comptées avec la même limite (4) et la même forme.
  const ohneFremd = (p, t) => {
    const z = new Map((FREMD_ZEILEN[p] || []).map(([heute, basis]) => [heute, basis]));
    return (FREMD_STUECKE[p] || []).reduce((s, [x, y]) => s.replace(x, y), t.split("\n").map((l) => (z.has(l) ? z.get(l) : l)).join("\n"));
  };
  const HOTES = ["src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/V2Dossier.jsx", "src/modules/v2/ansicht/V2Vergleich.jsx",
    "src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/anschluss/QuellenBand.jsx"];
  // C2-DEFAUTS-ESSAI-N (I72) : dans l'essai (ESSAI-N-PLUS, PRÊT reprise 2 @830bb310fd : pose n d740a110be + intégration PRÊT 6
  // 3fe2e0148c + …), les hôtes portent aussi des lots ACCEPTÉS (compte 1 : pose n ; compte 2 : intégration PRÊT 6, C2-ROUGES-BASE
  // ad4ec5687a, C2-ZUGANG-C1 PRÊT F41 0e97524152). Base mise à jour : on mesure le
  // montage LUI-MÊME (7c62bc90a8^ → 7c62bc90a8), même règle et même limite, et chaque autre commit sur ces hôtes doit être accepté.
  const imEssai = (() => { try { for (const c of ["d740a110be", "3fe2e0148c"]) execFileSync("git", ["merge-base", "--is-ancestor", c, "HEAD"], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } })();
  const essaiPruefen = () => {   // essai : le montage lui-même (7c62bc90a8) garde la règle ; tout autre commit sur les hôtes est accepté au bus
    const AKZEPTIERT = ["d740a110be", "3fe2e0148c", "ad4ec5687a", "0e97524152"];   // pose n · intégration PRÊT 6 · rouges-base · ZUGANG-C1 F41
    const istIn = (c, z) => { try { execFileSync("git", ["merge-base", "--is-ancestor", c, z], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } };
    for (const p of HOTES) {
      const a = execFileSync("git", ["show", `7c62bc90a8^:${p}`], { cwd: WURZEL, encoding: "utf8" }).split("\n");
      const b = execFileSync("git", ["show", `7c62bc90a8:${p}`], { cwd: WURZEL, encoding: "utf8" }).split("\n");
      expect([p, b.length]).toEqual([p, a.length]);
      const geaendert = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
      expect(geaendert.length, p).toBeLessThanOrEqual(4);
      for (const i of geaendert) expect(b[i], p).toMatch(/^import |v2SichtbarFuerIch|stammDazu|maxAlterFuer/);
      // le montage est toujours là : chaque porte posée par 7c62bc90a8 reste dans l'hôte
      for (const w of ["v2SichtbarFuerIch", "stammDazu", "maxAlterFuer"]) if (geaendert.some((i) => b[i].includes(w))) expect(lies(p), `${p} ${w}`).toContain(w);
      // C2-BANCS-UNIQUES (I90) : le mot seul restait dans l'import si l'APPEL était retiré (mutation montages-stamm-retire VERTE) →
      // chaque appel posé par le montage (« w( ») est encore appelé dans l'hôte, au moins autant de fois.
      for (const w of ["v2SichtbarFuerIch", "stammDazu", "maxAlterFuer"]) {
        const n = (t) => t.split(`${w}(`).length - 1;
        const gesetzt = n(b.join("\n")) - n(a.join("\n"));
        if (gesetzt > 0) expect(n(lies(p)) - n(a.join("\n")), `${p} ${w}( appelé`).toBeGreaterThanOrEqual(gesetzt);
      }
      const commits = execFileSync("git", ["log", "--no-merges", "--format=%h", "4b0bf31525..HEAD", "--", p], { cwd: WURZEL, encoding: "utf8" }).split("\n").filter(Boolean);
      for (const c of commits) expect([p, c, AKZEPTIERT.some((z) => istIn(c, z))]).toEqual([p, c, true]);
    }
  };
  it("même nombre de lignes qu'à la base ; seules les lignes de porte, d'import et de retour changent", () => {
    if (imEssai) return essaiPruefen();
    for (const p of HOTES) {
      // C2-INTEGRATION : dans l'intégration, d'autres lots complètent aussi ces hôtes (audit-reste avant montages, fristen-fragil après) →
      // base = l'intégration juste avant montages (4b0bf31525) ; pour V2Krise, fristen-fragil @a6f77b358c (sans montages). Même règle, même limite.
      const imInt = (() => { try { execFileSync("git", ["merge-base", "--is-ancestor", "4b0bf31525", "HEAD"], { cwd: WURZEL, stdio: "ignore" }); return true; } catch { return false; } })();
      const ref = !imInt ? null : p.endsWith("V2Krise.jsx") && lies(p).includes("fristenDazu") ? "a6f77b358c" : p.endsWith("QuellenBand.jsx") && lies(p).includes("echtLesenVorabSchritte") ? "d25b2dccd9" : "4b0bf31525";   // C2-ROUGES-POSE-N : QuellenBand de la pose m (PERF-LAUF R7, sans montages) quand R7 est là
      const a = (ref ? execFileSync("git", ["show", `${ref}:${p}`], { cwd: WURZEL, encoding: "utf8" }) : basis(p)).split("\n"); const b = ohneFremd(p, lies(p)).split("\n");
      expect([p, b.length]).toEqual([p, a.length]);
      const geaendert = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
      expect(geaendert.length, p).toBeLessThanOrEqual(4);
      for (const i of geaendert) expect(b[i], p).toMatch(/^import |v2SichtbarFuerIch|stammDazu|maxAlterFuer/);
    }
  });
  it("pas de <select>, pas de px hors 1px dans les fichiers nouveaux", () => {
    const s = lies("src/modules/v2/ansicht/stammqualitaet/stammHost.jsx");
    expect(s).not.toMatch(/<select/);
    expect((s.match(/\b(\d+)px\b/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});
