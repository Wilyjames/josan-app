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
import { MONTAGES_ERGAENZUNGEN, ohneErgaenzungen } from "./_montagesErgaenzungen.js";   // I107 ② : compléments des autres lots, liste nommée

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
  const HOTES = ["src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/V2Dossier.jsx", "src/modules/v2/ansicht/V2Vergleich.jsx",
    "src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/anschluss/QuellenBand.jsx"];
  it("même nombre de lignes qu'à la base ; seules les lignes de porte, d'import et de retour changent", () => {
    for (const p of HOTES) {
      const a = basis(p).split("\n"); const b = ohneErgaenzungen(p, lies(p)).split("\n");   // sans les compléments NOMMÉS des autres lots
      expect([p, b.length]).toEqual([p, a.length]);
      const geaendert = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
      expect(geaendert.length, p).toBeLessThanOrEqual(4);
      for (const i of geaendert) expect(b[i], p).toMatch(/^import |v2SichtbarFuerIch|stammDazu|maxAlterFuer/);
    }
  });
  it("liste nommée : chaque complément est trouvé une fois exactement dans son hôte ; aucun ne touche une ligne de C2-MONTAGES-C2", () => {
    for (const e of MONTAGES_ERGAENZUNGEN) {
      const p = HOTES.find((x) => x.endsWith(e.datei));
      expect(p, `${e.lot} ${e.datei}`).toBeTruthy();
      expect(lies(p).split(e.neu).length - 1, `${e.lot} ${e.commit}`).toBe(1);
      expect(e.neu, `${e.lot} ${e.commit}`).not.toMatch(/v2SichtbarFuerIch|stammDazu|maxAlterFuer/);
    }
  });
  it("contre-épreuve : un complément hors liste reste, et la comparaison tombe", () => {
    const p = HOTES[0]; const t = lies(p);
    const z = t.split("\n"); z[0] += " /* hors liste */"; const fremd = z.join("\n");   // ligne 1 : identique à la base aujourd'hui
    const a = basis(p).split("\n"); const b = ohneErgaenzungen(p, fremd).split("\n");
    const geaendert = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
    expect(geaendert.some((i) => b[i].includes("hors liste"))).toBe(true);
    expect(ohneErgaenzungen(p, t, [])).toBe(t);
  });
  it("pas de <select>, pas de px hors 1px dans les fichiers nouveaux", () => {
    const s = lies("src/modules/v2/ansicht/stammqualitaet/stammHost.jsx");
    expect(s).not.toMatch(/<select/);
    expect((s.match(/\b(\d+)px\b/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});
