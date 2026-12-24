// ============================================================
//  ROUGES · 19.12.2026 — banc du HOTFIX fix:planspiel_netzverlauf_ehrlich_1219 (AUS) : la Probe des lignes du Netz
//  (netz.signal.*, geste « netz ») de l'onglet « Einstellen » sans Verlauf lu. Lignes LUES dans le catalogue généré
//  (planspiel.gen.js). Aucun Verlauf inventé : seule la FORME d'un vrai Verlauf (objet vide) sert de témoin.
//   ① AUS (absente, « aus », « AN », « true ») : null, la Probe d'avant ; contre-épreuve : le défaut d'avant est là
//      (les 13 lignes disent « Die Steuerung konnte nicht geladen werden. » sans Verlauf) ;
//   ② AN : chaque ligne netz.signal.* du geste « netz », sans vrai Verlauf (null, { fehler }, liste, objet demo) →
//      « Kein Verlauf gelesen · Probe nicht möglich. », ok: false, rien d'écrit ;
//   ③ AN avec un vrai Verlauf : la Probe du geste, la même qu'AUS ;
//   ④ AN : les lignes .zuordnung gardent la Probe de lesbar quand lesbar est AN ;
//   ⑤ source : steuerung.js garde son nombre de lignes, fragments retirés = la ligne d'avant à l'octet ; rien d'inventé ; fiche.
// ============================================================
import { ohneRechteSteuerung } from "../../../../../__tests__/planspiel-rechte-1223/_komplemente.js";   // RECHTE-1223 : liste fermée
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { ohneGrund1224 } from "./_grundFrei1224.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { FIX_PLANSPIEL_NETZVERLAUF_EHRLICH_SCHALTER as K, EHRLICH_TEXT, ehrlichProbe, verlaufGelesen } from "../netzEhrlich1219.js";
import { FIX_PLANSPIEL_EINSTELLEN_LESBAR_SCHALTER as LESBAR, lesbarStammLesen } from "../lesbar1219.js";
import { zeilenFuer, probeMachen } from "../steuerung.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "5f95cf8752";   // tête de reprise/hotfix-prod-lesbar-1219 (prod e975655dc8 + lesbar)
const GEN = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/planspiel.gen.js"), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ALLE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
const GRUND = "Prüfstand: nur eine Probe, nichts speichern.";
const ALT = "Die Steuerung konnte nicht geladen werden.";

function eintrag(k) {
  const i = GEN.indexOf(`{"k":"${k}"`); if (i < 0) return null;
  let t = 0, j = i, s = false;
  for (; j < GEN.length; j += 1) { const c = GEN[j]; if (s) { if (c === "\\") j += 1; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === "{") t += 1; else if (c === "}") { t -= 1; if (t === 0) break; } }
  return JSON.parse(GEN.slice(i, j + 1));
}
const KEYS = [...new Set([...GEN.matchAll(/"k":"(netz\.signal\.[a-z0-9_.]+)"/g)].map((m) => m[1]))];
const OHNE_ZUORDNUNG = KEYS.filter((k) => !k.endsWith(".zuordnung"));
const element = (keys) => ({ id: "org.sinne", name: "Sinne", einstellungen: keys.map(eintrag) });
const netzZeilen = (keys) => zeilenFuer(element(keys), "chefin", ALLE).filter((z) => z.stand === "geste" && z.gesteId === "netz");
const wertVon = (z) => (z.heute != null ? z.heute : Array.isArray(z.optionen) && z.optionen.length ? (z.optionen[0].v ?? z.optionen[0].w ?? z.optionen[0]) : 1);
const porten = (verlauf) => ({ quellen: { netz: { verlauf } } });
// témoin : la FORME d'un Verlauf lu (aucun fait, aucune personne, aucun nombre) — ce que rend netz_zwilling_verlauf, vide
const ECHT = { stand: "x", stufen: [], schutz: {} };
const OHNE = [null, undefined, { fehler: "Die Steuerung konnte nicht geladen werden.", code: "42501" }, { fehler: "in der Demo nicht verfügbar", code: null }, [], { ...ECHT, demo: true }];

describe("fix:planspiel_netzverlauf_ehrlich_1219", () => {
  it("① AUS : null, la Probe d'avant ; contre-épreuve : le défaut d'avant", async () => {
    const zeilen = netzZeilen(OHNE_ZUORDNUNG);
    expect(zeilen.length).toBe(13);
    for (const w of [undefined, "aus", "AN", "true"]) {
      karte(w === undefined ? {} : { [K]: w });
      for (const z of zeilen) for (const v of OHNE) expect(ehrlichProbe(z, { verlauf: v }, 1), `${w} ${z.key}`).toBeNull();
    }
    karte({});
    let alt = 0;
    for (const z of zeilen) {
      const p = await probeMachen(z, wertVon(z), { grund: GRUND, porten: porten(null) });
      expect(p.satz, z.key).not.toBe(EHRLICH_TEXT);
      if (p.satz === ALT) alt += 1;
    }
    expect(alt).toBe(13);   // relevé ROUGES 19.12 : les 13 lignes du geste « netz » disent « konnte nicht geladen werden »
  });

  it("② AN : sans vrai Verlauf, chaque ligne dit « Kein Verlauf gelesen · Probe nicht möglich. », rien d'écrit", async () => {
    karte({ [K]: "an" });
    const zeilen = netzZeilen(OHNE_ZUORDNUNG);
    for (const z of zeilen) for (const v of OHNE) {
      const p = await probeMachen(z, wertVon(z), { grund: GRUND, porten: porten(v) });
      expect(p, `${z.key} ${JSON.stringify(v)}`).toMatchObject({ ok: false, geschrieben: false, satz: EHRLICH_TEXT, id: "netz" });
    }
    expect(EHRLICH_TEXT).toBe("Kein Verlauf gelesen · Probe nicht möglich.");
    for (const v of OHNE) expect(verlaufGelesen(v)).toBe(false);
    expect(verlaufGelesen(ECHT)).toBe(true);
  });

  it("③ AN avec un vrai Verlauf : la Probe du geste, la même qu'AUS", async () => {
    const zeilen = netzZeilen(OHNE_ZUORDNUNG);
    const aus = [], an = [];
    karte({});
    for (const z of zeilen) aus.push(await probeMachen(z, wertVon(z), { grund: GRUND, porten: porten(ECHT) }));
    karte({ [K]: "an" });
    for (const z of zeilen) an.push(await probeMachen(z, wertVon(z), { grund: GRUND, porten: porten(ECHT) }));
    expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
    for (const p of an) expect(p.satz).not.toBe(EHRLICH_TEXT);
  });

  it("④ AN : une ligne .zuordnung garde la Probe de lesbar (AN) même sans Verlauf", async () => {
    const stamm = await lesbarStammLesen({ stammLesen: async () => ({ funktionen: [{ id: "a", name: "Funktion A" }, { id: "b", name: "Funktion B" }], signale: [], personen: [], themen: [], zuordnungen: [] }) });
    karte({ [K]: "an", [LESBAR]: "an" });
    const z = zeilenFuer(element(["netz.signal.schicht_problem.zuordnung"]), "chefin", ALLE)[0];
    const p = await probeMachen(z, "b", { grund: GRUND, porten: { ...porten(null), einstellenStamm: stamm } });
    expect(p.satz).not.toBe(EHRLICH_TEXT);
    expect(p.geschrieben).toBe(false);
  });

  it("⑤ source : steuerung.js complétée (lignes gardées, octet d'avant sans les fragments), rien d'inventé, fiche", () => {
    const datei = "src/modules/planspiel1215/host/einstellen/steuerung.js";
    const jetzt = ohneGrund1224(ohneRechteSteuerung(fs.readFileSync(path.join(WURZEL, datei), "utf8")));
    const vorher = execFileSync("git", ["show", `${BASIS}:${datei}`], { cwd: WURZEL, encoding: "utf8" });
    expect(jetzt.split("\n").length).toBe(vorher.split("\n").length);
    const FR = [' import { ehrlichProbe } from "./netzEhrlich1219.js";', ' const eh = ehrlichProbe(zeile, quellenFuer(porten, "netz"), wert); if (eh) return eh;',
      ' import { versuchMelden } from "./versuchMelden1222.js";', " versuchMelden(zeile, r, e);",
      ' import { bedingungZiel } from "../../gesten/soll.js";', ' if (bedingungZiel(k)) return { id: "soll", eingabe: { ziel: bedingungZiel(k), geste: "ersetzen", wert: zahl(wert) } };', ' if (/^bedingung:/.test(String(eingabe.ziel || "")) && typeof vorher === "number" && vorher > 0) return { ziel: eingabe.ziel, geste: "ersetzen", wert: vorher };'];   // + C2-PLAN-REGLER 22.12 (fix:soll_bedingung_1222) ;   // + T5 22.12 (planspiel:konzept_versuche_wenn_1222) : fragments d'un lot voisin
    let x = jetzt; for (const f of FR) { expect(x.includes(f), f).toBe(true); x = x.split(f).join(""); }
    expect(x).toBe(vorher);
    const code = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/einstellen/netzEhrlich1219.js"), "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    for (const w of ["stichtag", "vorgaenge", "aktionen", "erfunden", "Demo-Daten", "demo: true"]) expect(code.includes(w), w).toBe(false);
    const fiche = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-planspiel-netzverlauf-ehrlich-1219.md"), "utf8");
    expect(fiche.split("\n").slice(0, 8).join("\n")).toContain(`\`read_from["${K}"] = "an"\``);
    expect(fiche).toMatch(/Rückweg/);
    expect(K).toBe("fix:planspiel_netzverlauf_ehrlich_1219");
  });
});
