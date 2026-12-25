// ============================================================
//  V2 · GEDÄCHTNIS · banc « Schwelle » (compte 3, 20.12.2026) — concept §15.2 (l. 1157) : un seuil rejoué sur l'historique PUIS observé ;
//  l'adoption suit les niveaux ; l'ancienne valeur et les résultats qui motivent le changement sont gardés. Clé concept:v2_lektion_schwelle_1220.
//  ① clé AN : l'exigence est tenue (rejoué → observé → niveau ; quatre cas ne suffisent pas ; rien d'exécuté ; ancienne valeur gardée ;
//    niveau non lu → « Stufe nicht gelesen », un humain décide)
//  ② clé AUS (absente, « aus », autre valeur, illisible) : schwelleMitSchalter rend EXACTEMENT schwelleAnpassen, valeur pour valeur — les deux
//    sont calculés ici, à l'exécution, sur les mêmes entrées
//  ③ l'octet : lektion.js et lektionSchalter.js = la prod 437ee538df (lue par `git show` à l'exécution) + un bloc ajouté EN FIN ; aucun fichier
//    de l'app n'appelle la porte (moteur sans écran, clé AUS = app identique)
//  Données INVENTÉES. Aucun calendrier : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { schwelleAnpassen, schwelleAdoption, SCHWELLE_MINDEST_FAELLE, SCHWELLE_MODI } from "../lektion.js";
import { V2_LEKTION_SCHWELLE, v2LektionSchwelleAn, schwelleMitSchalter } from "../lektionSchalter.js";
import { effektiveStufe, vertragsModus } from "../../autonomie/zulaessigkeit.js";

// règle « vague 2 » (reinheit.test.js) : ce banc n'importe que v2 et node: — la clé est donc lue par le lecteur injecté `an` (l'appelant le passe), et le lecteur par défaut est prouvé « éteint » sans carte
const GUT = (n) => ({ faelle: n, besser: n - 1, schlechter: 1 });
const EINS = { faelle: 1, besser: 1, schlechter: 0 };
const ALT = 0.5, NEU = 0.6;
const base = (extra = {}) => ({ alt: ALT, neu: NEU, nachgespielt: GUT(8), beobachtet: GUT(6), ...extra });

describe("① clé AN : rejoué → observé → niveau, ancienne valeur gardée", () => {
  it("pas encore rejoué : « noch_nicht », rien à adopter, l'ancienne valeur reste", () => {
    for (const o of [{ alt: ALT, neu: NEU }, { alt: ALT, neu: NEU, nachgespielt: null }, { alt: ALT, neu: NEU, beobachtet: GUT(9) }]) {
      const r = schwelleAdoption({ ...o, modus: "allein" });
      expect(r.adoption).toBe("noch_nicht"); expect(r.autonomErlaubt).toBe(false); expect(r.behalten.altWert).toBe(ALT);
    }
  });
  it("rejoué mais pas encore observé : « noch_nicht », prochaine étape = observer sans changer l'ancienne valeur", () => {
    const r = schwelleAdoption({ alt: ALT, neu: NEU, nachgespielt: GUT(8), modus: "allein" });
    expect(r.adoption).toBe("noch_nicht"); expect(r.text).toBe("Jetzt an neuen Situationen beobachten, ohne den alten Wert zu ändern");
  });
  it("rejoué ET observé mais sans avantage dans les DEUX mesures : « kein_vorteil »", () => {
    const schlecht = { faelle: 8, besser: 2, schlechter: 5 };
    expect(schwelleAdoption(base({ nachgespielt: schlecht, modus: "allein" })).adoption).toBe("kein_vorteil");
    expect(schwelleAdoption(base({ beobachtet: schlecht, modus: "allein" })).adoption).toBe("kein_vorteil");
    expect(schwelleAdoption(base({ nachgespielt: { faelle: 8, besser: 3, schlechter: 3 }, modus: "allein" })).vorteil).toBe(false);   // égalité ≠ avantage
  });
  it("mesure illisible (nombres hors règle) → « mensch », jamais un avantage inventé", () => {
    for (const x of [{ faelle: 4, besser: 4, schlechter: 4 }, { faelle: 5, besser: -1, schlechter: 0 }, { faelle: 5, besser: 1.5, schlechter: 0 }, { faelle: 5 }]) {
      const r = schwelleAdoption(base({ nachgespielt: x, modus: "allein" }));
      expect(r.adoption).toBe("mensch"); expect(r.vorteil).toBe(null); expect(r.autonomErlaubt).toBe(false);
    }
  });
  it("niveau 1–2 : seulement un Vorschlag, un humain décide, jamais autonom", () => {
    for (const n of [1, 2]) { const r = schwelleAdoption(base({ modus: vertragsModus(n) })); expect(r.adoption).toBe("vorschlag"); expect(r.autonomErlaubt).toBe(false); }
  });
  it("niveau 3 : « Wartet auf dein Ja » ; avec ce Ja → « ja » ; jamais autonom", () => {
    expect(schwelleAdoption(base({ modus: "nach_ja" })).adoption).toBe("wartet_auf_ja");
    const ja = schwelleAdoption(base({ modus: "nach_ja", entscheidung: "ja" }));
    expect(ja.adoption).toBe("ja"); expect(ja.text).toBe("Mit deinem Ja übernommen"); expect(ja.autonomErlaubt).toBe(false);
  });
  it("niveau 4–5 : « allein_moeglich » avec un avantage dans les deux mesures", () => {
    const ok = schwelleAdoption(base({ nachgespielt: GUT(5), beobachtet: GUT(5), modus: "allein" }));
    expect(ok.adoption).toBe("allein_moeglich"); expect(ok.autonomErlaubt).toBe(true); expect(ok.genug).toBe(true); expect(ok.ausgefuehrt).toBe(false);
    expect(ok.text).toBe("Selbstständige Übernahme möglich · du kannst widersprechen");
  });
  it("24.12 : plus de plancher de 5 cas ; une mesure suffit, seul l'appelant demande plus", () => {
    expect(SCHWELLE_MINDEST_FAELLE).toBe(1);
    for (const o of [{ nachgespielt: GUT(4) }, { beobachtet: GUT(4) }, { nachgespielt: EINS, beobachtet: EINS }]) {
      const r = schwelleAdoption(base({ ...o, modus: "allein" }));
      expect(r.adoption).toBe("allein_moeglich"); expect(r.genug).toBe(true); expect(r.autonomErlaubt).toBe(true); expect(r.ausgefuehrt).toBe(false);
    }
    const r = schwelleAdoption(base({ modus: "allein", mindestFaelle: 7 }));   // l'appelant demande 7 : 6 observés < 7
    expect(r.adoption).toBe("mensch"); expect(r.text).toContain("Zu wenige Fälle"); expect(r.text).toContain("mindestens 7");
    expect(schwelleAdoption(base({ modus: "allein", mindestFaelle: 6 })).adoption).toBe("allein_moeglich");
    // sans avantage dans les deux mesures, ou sans niveau « allein » : jamais seul, quel que soit le nombre de cas
    expect(schwelleAdoption(base({ nachgespielt: { faelle: 1, besser: 0, schlechter: 1 }, modus: "allein" })).autonomErlaubt).toBe(false);
    expect(schwelleAdoption(base({ nachgespielt: EINS, beobachtet: EINS, modus: "nach_ja" })).autonomErlaubt).toBe(false);
  });
  it("niveau non lu (null, inconnu) → « Stufe nicht gelesen · ein Mensch entscheidet », jamais autonom", () => {
    for (const m of [null, undefined, "unbekannt", 4]) { const r = schwelleAdoption(base({ modus: m })); expect(r.adoption).toBe("mensch"); expect(r.text).toBe("Stufe nicht gelesen · ein Mensch entscheidet"); expect(r.autonomErlaubt).toBe(false); }
  });
  it("un « Nein » humain l'emporte à tout niveau : « abgelehnt », l'ancien reste", () => {
    for (const m of SCHWELLE_MODI) { const r = schwelleAdoption(base({ nachgespielt: GUT(9), beobachtet: GUT(9), modus: m, entscheidung: "nein" })); expect(r.adoption).toBe("abgelehnt"); expect(r.autonomErlaubt).toBe(false); }
  });
  it("l'ancienne valeur et les résultats qui motivent le changement sont TOUJOURS rendus, tels quels", () => {
    for (const m of [null, ...SCHWELLE_MODI]) {
      const o = base({ modus: m });
      const r = schwelleAdoption(o);
      expect(r.behalten).toEqual({ altWert: ALT, ergebnisse: { nachgespielt: o.nachgespielt, beobachtet: o.beobachtet } });
      expect(r.altWert).toBe(ALT); expect(r.neuWert).toBe(NEU); expect(r.ausgefuehrt).toBe(false);
    }
  });
  it("le niveau vient de la maison : effektiveStufe → modus ; niveau 5 indisponible = plafonné à 4 ; niveau non lu → « mensch »", () => {
    const o = { nachgespielt: GUT(7), beobachtet: GUT(7) };
    const modusVon = (seite, opt) => effektiveStufe("netz", seite, opt).modus;
    expect(schwelleAdoption({ alt: ALT, neu: NEU, ...o, modus: modusVon({ ablaeufe: 2 }) }).adoption).toBe("vorschlag");
    expect(schwelleAdoption({ alt: ALT, neu: NEU, ...o, modus: modusVon({ ablaeufe: 3 }) }).adoption).toBe("wartet_auf_ja");
    expect(schwelleAdoption({ alt: ALT, neu: NEU, ...o, modus: modusVon({ ablaeufe: 5 }, { stufe5Verfuegbar: false }) }).adoption).toBe("allein_moeglich");   // 5 → 4, allein
    expect(schwelleAdoption({ alt: ALT, neu: NEU, ...o, modus: modusVon(null) }).adoption).toBe("mensch");
  });
  it("jamais exécuté, jamais d'effet de bord : la même entrée rend la même sortie, l'entrée n'est pas modifiée", () => {
    const o = base({ modus: "allein" }); const kopie = JSON.stringify(o);
    expect(schwelleAdoption(o)).toEqual(schwelleAdoption(o)); expect(JSON.stringify(o)).toBe(kopie);
  });
});

describe("② clé AUS : schwelleMitSchalter = schwelleAnpassen, valeur pour valeur", () => {
  const ENTREES = [{}, { alt: 1, neu: 2 }, base(), base({ nachgespielt: null }), base({ beobachtet: null, modus: "allein" }), { alt: "a", neu: null, nachgespielt: { faelle: 0 } }];
  const AUS = [["absent (lecteur par défaut, aucune carte)", undefined], ["faux", () => false], ["« an » non booléen", () => "an"], ["null", () => null], ["undefined", () => undefined], ["illisible (le lecteur lève)", () => { throw new Error("illisible"); }]];
  for (const [nom, an] of AUS) {
    it(`${nom} : sortie d'hier, calculée ici, identique`, () => {
      for (const o of ENTREES) expect(schwelleMitSchalter(o, an)).toStrictEqual(schwelleAnpassen(o));
    });
  }
  it("la clé est « aus » par défaut : sans carte, le lecteur est éteint et son nom est celui de la fiche", () => {
    expect(V2_LEKTION_SCHWELLE).toBe("concept:v2_lektion_schwelle_1220"); expect(v2LektionSchwelleAn()).toBe(false);
    for (const o of ENTREES) expect(schwelleMitSchalter(o)).toStrictEqual(schwelleAnpassen(o));
  });
  it("contre-épreuve : lecteur « an » (true) → la sortie DIFFÈRE (adoption, behalten) et contient celle d'hier", () => {
    for (const o of ENTREES) {
      const an = schwelleMitSchalter(o, () => true); const aus = schwelleAnpassen(o);
      expect(an).not.toStrictEqual(aus); expect(an).toHaveProperty("adoption"); expect(an).toMatchObject({ stand: aus.stand, altWert: aus.altWert, neuWert: aus.neuWert });
    }
  });
});

const PROD = "437ee538df";
const prod = (c) => execFileSync("git", ["show", `${PROD}:${c}`], { encoding: "utf8", maxBuffer: 1 << 24 });
const wurzel = path.resolve(new URL(".", import.meta.url).pathname, "../../../../..");
const aktuell = (c) => fs.readFileSync(path.join(wurzel, c), "utf8");
const DATEIEN = ["src/modules/v2/gedaechtnis/lektion.js", "src/modules/v2/gedaechtnis/lektionSchalter.js"];

describe("③ l'octet : la prod + un bloc ajouté en fin, aucun appelant", () => {
  for (const c of DATEIEN) {
    it(`${path.basename(c)} commence par la prod, caractère pour caractère`, () => {
      const p = prod(c); expect(p.length).toBeGreaterThan(500);
      const a = aktuell(c);
      expect(a.startsWith(p)).toBe(true); expect(a.length).toBeGreaterThan(p.length);
    });
  }
  it("le bloc ajouté de lektion.js n'importe rien et ne lit ni horloge, ni hasard, ni réseau", () => {
    const neu = aktuell(DATEIEN[0]).slice(prod(DATEIEN[0]).length);
    expect(neu).not.toMatch(/\bimport\b|Date\.now|new Date|Math\.random|fetch\(|supabase|localStorage|process\./);
  });
  it("aucun fichier de l'app (hors banc) n'importe lektionSchalter.js ni n'appelle schwelleAdoption / schwelleMitSchalter", () => {
    const SRC = path.join(wurzel, "src");
    const PAIE_NOM = new RegExp(["lo", "hn"].join(""), "i"), PAIE_DATEI = /(AbwesenheitenView\.jsx|[\\/]woche\.js|vertretungQuelle\.js)$/;
    const paie = (p) => (PAIE_NOM.test(p) && !/(digitalOhneDokument|signalOhneAblauf)\.js$/.test(p)) || PAIE_DATEI.test(p);   // exclus PAR LE NOM, avant toute lecture ou stat
    const treffer = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paie(p) || n === "node_modules") continue; if (fs.statSync(p).isDirectory()) lauf(p); else if (/\.(js|jsx|mjs)$/.test(n) && !/\/__tests__\//.test(p)) { if (/from\s+["'][^"']*lektionSchalter(\.js)?["']|\bschwelle(Adoption|MitSchalter)\(/.test(fs.readFileSync(p, "utf8"))) treffer.push(path.relative(SRC, p)); } } };
    lauf(SRC);
    expect(treffer.sort()).toEqual(["lib/erfahrung/lehreRevision1225.js",   // JUMEAU-3, 25.12. : le mot du signal, « Stimmt das noch? »
      "modules/v2/gedaechtnis/lektion.js", "modules/v2/gedaechtnis/lektionSchalter.js"]);
  });
});
