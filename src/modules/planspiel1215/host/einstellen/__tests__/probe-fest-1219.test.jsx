// ROUGES · 19.12.2026 — banc de fix:planspiel_probe_fest_1219 : app-pruefung ④ « chaque ligne réglable : Probe → phrase ».
// Les 4 lignes de org.sinne sans Probe possible (relevé PLANSPIEL-3, 1440) sont fermées au catalogue (planspiel.gen.js) :
// zu: true (signaux de la paie) ou art « sperre » (règle fixe). Les entrées du banc sont LUES dans le catalogue généré (rien d'inventé).
// ① AUS (clé absente, « aus », « AN », « true », « », « ein ») : festGeste → null ; zeilenFuer identique à sans clé.
// ② AN : les 4 lignes deviennent grises (Schloss, bouton désactivé) — paie : phrase de la paie ; sperre : « Feste Regel » ;
//    idem pour les 6 lignes autonomie.* de org.haende (passe app-pruefen 1440, clé AN).
// ③ AN : sur tout le catalogue, changent exactement les 11 lignes ouvertes comme réglables alors que le catalogue les ferme
//    (avant : stand « geste » ; après : « grau ») ; une ligne netz.signal.* réglable (tausch_offen) garde son stand.
// ④ source : steuerung.js — même nombre de lignes que la prod, 2 lignes complétées (import + le retour « geste »), l'expression d'avant dedans.
// ⑤ gardes : ni paie lue, ni réseau, ni écriture ; fiche.
import { ohneRechteSteuerung } from "../../../../../__tests__/planspiel-rechte-1223/_komplemente.js";   // RECHTE-1223 : liste fermée
import { describe, it, expect, afterEach, vi } from "vitest";
import { ohneGrund1224 } from "./_grundFrei1224.js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { festGeste, FIX_PLANSPIEL_PROBE_FEST_SCHALTER as K, FEST_GRAU, LOHN_SIGNAL_GRAU } from "../festZeilen1219.js";
import { zeilenFuer } from "../steuerung.js";
import Einstellen from "../Einstellen.jsx";

vi.mock("../../../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));

const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "0cfa530676";   // la prod (hotfix)
const STEUERUNG = "src/modules/planspiel1215/host/einstellen/steuerung.js";
const GEN = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/planspiel.gen.js"), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const ALLE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
const HAENDE = ["autonomie.grenze.geld", "autonomie.grenze.sonst", "autonomie.grenze.stufe5", "autonomie.verlauf.stufe3", "autonomie.verlauf.stufe4", "autonomie.garde_fous"];
const ELF = ["netz.signal.abwesenheit_offen.zuordnung", "netz.signal.monat_nicht_abschliessbar.zuordnung", "netz.signal.kanal.eskalation_laeutet_immer", "netz.signal.einmal", ...HAENDE, "autonomie.netz_skala"];
const ZIEL = ["netz.signal.abwesenheit_offen.zuordnung", "netz.signal.monat_nicht_abschliessbar.zuordnung", "netz.signal.kanal.eskalation_laeutet_immer", "netz.signal.einmal"];

/** Toutes les entrées { "k": … } du catalogue généré (objets JSON équilibrés, chaînes respectées). */
function katalog() {
  const aus = [];
  let i = GEN.indexOf('{"k":"');
  while (i >= 0) {
    let tiefe = 0, j = i, str = false;
    for (; j < GEN.length; j += 1) {
      const c = GEN[j];
      if (str) { if (c === "\\") j += 1; else if (c === '"') str = false; continue; }
      if (c === '"') str = true; else if (c === "{") tiefe += 1; else if (c === "}") { tiefe -= 1; if (tiefe === 0) break; }
    }
    try { const o = JSON.parse(GEN.slice(i, j + 1)); if (o && typeof o.k === "string" && "art" in o) aus.push(o); } catch { /* pas une entrée */ }
    i = GEN.indexOf('{"k":"', j + 1);
  }
  return aus;
}
const KAT = katalog();
const eintrag = (k) => KAT.find((e) => e.k === k);

describe("fix:planspiel_probe_fest_1219", () => {
  it("le catalogue lu contient les 4 lignes, fermées (zu ou sperre), sans option", () => {
    expect(KAT.length).toBeGreaterThan(1000);
    for (const k of ZIEL) { const e = eintrag(k); expect(e, k).toBeTruthy(); expect(e.zu === true || e.art === "sperre", k).toBe(true); expect(e.opt, k).toEqual([]); }
  });

  it("① AUS : null et zeilenFuer identique pour toute valeur ≠ « an »", () => {
    karte({}); const ohne = zeilenFuer({ einstellungen: ZIEL.map(eintrag) }, "chefin", ALLE);
    for (const w of AUS_WERTE) {
      karte(w === undefined ? {} : { [K]: w });
      for (const k of ZIEL) expect(festGeste(ZIEL.map(eintrag), k), `${w} ${k}`).toBeNull();
      expect(zeilenFuer({ einstellungen: ZIEL.map(eintrag) }, "chefin", ALLE), String(w)).toEqual(ohne);
    }
    expect(ohne.filter((z) => z.stand === "geste").map((z) => z.key).sort()).toEqual([...ZIEL].sort());   // le défaut d'avant : réglables sans valeur
  });

  it("② AN : les 4 lignes grises (Schloss, bouton désactivé), phrase de la paie ou « Feste Regel »", () => {
    karte({ [K]: "an" });
    const z = zeilenFuer({ einstellungen: ZIEL.map(eintrag) }, "chefin", ALLE);
    expect(z.map((x) => x.stand)).toEqual(["grau", "grau", "grau", "grau"]);
    expect(z.map((x) => x.darf)).toEqual([false, false, false, false]);
    expect(z[0].warum).toBe(LOHN_SIGNAL_GRAU.satz); expect(z[1].warum).toBe(LOHN_SIGNAL_GRAU.satz);
    expect(z[2].warum).toBe(FEST_GRAU.satz); expect(z[3].warum).toBe(FEST_GRAU.satz);
    const html = renderToStaticMarkup(h(Einstellen, { element: { id: "org.sinne", name: "Sinne", einstellungen: ZIEL.map(eintrag) }, profil: "chefin", rechte: ALLE }));
    for (const k of ZIEL) expect(html, k).toMatch(new RegExp(`data-key="${k.replace(/\./g, "\\.")}" data-stand="grau" disabled=""`));
    expect(html).not.toMatch(/data-stand="geste"/);
    karte({}); expect(zeilenFuer({ einstellungen: HAENDE.map(eintrag) }, "chefin", ALLE).map((x) => x.stand)).toEqual(HAENDE.map(() => "geste"));
    karte({ [K]: "an" });
    const zh = zeilenFuer({ einstellungen: HAENDE.map(eintrag) }, "chefin", ALLE);
    expect(zh.map((x) => x.stand)).toEqual(HAENDE.map(() => "grau"));
    expect(zh.map((x) => x.warum)).toEqual(HAENDE.map(() => FEST_GRAU.satz));   // sperre : règle fixe, jamais la phrase de la paie
  });

  it("③ AN : aucune autre ligne du catalogue ne change ; une netz.signal.* réglable garde son stand", () => {
    const geaendert = [];
    for (const e of KAT) {
      karte({}); const vor = zeilenFuer({ einstellungen: [e] }, "chefin", ALLE);
      karte({ [K]: "an" }); const nach = zeilenFuer({ einstellungen: [e] }, "chefin", ALLE);
      if (JSON.stringify(vor) !== JSON.stringify(nach)) { geaendert.push(e.k); expect(`${e.k} ${vor[0].stand}→${nach[0].stand}`).toBe(`${e.k} geste→grau`); }
    }
    expect([...new Set(geaendert)].sort()).toEqual([...ELF].sort());
    const t = eintrag("netz.signal.tausch_offen.zuordnung"); expect(t).toBeTruthy();
    karte({ [K]: "an" }); expect(festGeste([t], t.k)).toBeNull();
  }, 60000);

  it("④ source : steuerung.js — même nombre de lignes, 2 lignes complétées, l'expression d'avant gardée", () => {
    const alt = execFileSync("git", ["show", `${BASIS}:${STEUERUNG}`], { cwd: WURZEL, maxBuffer: 64 << 20 }).toString("utf8").split("\n");
    // borné à CE lot : les fragments d'un lot voisin sur les mêmes lignes (fix:planspiel_einstellen_lesbar_1219) sont retirés, à l'octet
    const LESBAR = [' import { ehrlichProbe } from "./netzEhrlich1219.js";', ' const eh = ehrlichProbe(zeile, quellenFuer(porten, "netz"), wert); if (eh) return eh;',   // + fix:planspiel_netzverlauf_ehrlich_1219 (ROUGES 19.12)
      ' import { lesbarProbe } from "./lesbar1219.js";', "const l = lesbarProbe(zeile, wert, porten && porten.einstellenStamm); if (l) return l; ",
      ' import { versuchMelden } from "./versuchMelden1222.js";', " versuchMelden(zeile, r, e);",
      ' import { bedingungZiel } from "../../gesten/soll.js";', ' if (bedingungZiel(k)) return { id: "soll", eingabe: { ziel: bedingungZiel(k), geste: "ersetzen", wert: zahl(wert) } };', ' if (/^bedingung:/.test(String(eingabe.ziel || "")) && typeof vorher === "number" && vorher > 0) return { ziel: eingabe.ziel, geste: "ersetzen", wert: vorher };'];   // + C2-PLAN-REGLER 22.12 (fix:soll_bedingung_1222) ;   // + T5 22.12 (planspiel:konzept_versuche_wenn_1222)
    const neu = ohneGrund1224(ohneRechteSteuerung(fs.readFileSync(path.join(WURZEL, STEUERUNG), "utf8"))).split("\n").map((l) => LESBAR.reduce((x, f) => x.split(f).join(""), l).replace(/   \/\/ ROUGES 19\.12 : Zuordnung d'un signal → la vraie différence \(AUS : null\)$/, ""));
    expect(neu.length).toBe(alt.length);
    const g = neu.map((l, i) => [l, alt[i]]).filter(([a, b]) => a !== b);
    expect(g).toHaveLength(2);
    const vorher = "{ ...basis, stand: \"geste\", gesteId: g.id, darf: !warum, probeDarf, warum, satz: g.name }";
    expect(g[0][0]).toBe(`${g[0][1]}   import { festZeile } from "./festZeilen1219.js";`);
    expect(g[1][1]).toBe(`    return ${vorher};`);
    expect(g[1][0]).toContain(`    return festZeile(roh, ${vorher});`);
  });

  it("⑤ gardes", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/einstellen/festZeilen1219.js"), "utf8");
    expect(s).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung|fetch\(|localStorage|\.rpc\(|\.insert\(|\.update\(/i);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-planspiel-probe-fest-1219.md"), "utf8");
    expect(f).toContain("fix:planspiel_probe_fest_1219"); expect(f).toMatch(/Empfehlung: an/); expect(f).toMatch(/\*\*Rückweg\*\* :/); expect(f).toMatch(/\*\*Profil\*\* :/);
  });
});
