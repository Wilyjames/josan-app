// ============================================================
//  26.10.2026 · Audit W2, S01 — LE REGISTRE DES SOURCES DIT LE CODE.
//
//   ① chaque domaine de `app_config.read_from` (migrations) ET chaque domaine
//     câblé (`VERDRAHTETE_DOMAENEN`, backendFlag.js) a son entrée ;
//   ② chaque opération cite le code qui la porte, et ce code est là ;
//   ③ les incohérences d'aujourd'hui sont NOMMÉES, une à une : une nouvelle
//     rougit ici, une réparée aussi (on retire alors sa ligne) ;
//   ④ le contrôleur voit les incohérences qu'on lui fabrique ;
//   ⑤ l'interrupteur du rapprochement (S02) vaut, aujourd'hui, `true` pour
//     planung, verwaltung et lohn, et rien d'autre — aucun drapeau basculé ;
//     R3.3 : il reste allumé TANT QUE des écrivains KV existent ET que la
//     copie serveur du domaine est coupée (app_config.kv_spiegel).
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { QUELLEN_REGISTER, READ_FROM_DOMAENEN, READ_FROM_PRODUKTION_2026_10_26,
  registerPruefen, abgleichBeimLesen, KV_SPIEGEL, spiegelStandSetzen } from "../quellenRegister.js";
import { VERDRAHTETE_DOMAENEN } from "../backendFlag.js";

const ROOT = process.cwd();
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

describe("S01 · le registre des sources par domaine et opération", () => {
  it("① les domaines de read_from, tels que les migrations les posent, sont tous au registre", () => {
    const mig = path.join(ROOT, "supabase", "migrations");
    const ausMigrationen = new Set();
    for (const f of fs.readdirSync(mig).filter((x) => x.endsWith(".sql"))) {
      for (const m of fs.readFileSync(path.join(mig, f), "utf8").matchAll(/values \('read_from',\s*'(\{[^']*\})'/g))
        for (const k of Object.keys(JSON.parse(m[1]))) ausMigrationen.add(k);
    }
    expect([...ausMigrationen].sort()).toEqual([...READ_FROM_DOMAENEN].sort());
    for (const d of READ_FROM_DOMAENEN) expect(QUELLEN_REGISTER[d], d).toBeTruthy();
    for (const d of VERDRAHTETE_DOMAENEN) expect(QUELLEN_REGISTER[d], d).toBeTruthy();
    expect(Object.keys(READ_FROM_PRODUKTION_2026_10_26).sort()).toEqual([...READ_FROM_DOMAENEN].sort());
  });

  it("② chaque opération cite son code, et le code dit ce que le registre lui prête", () => {
    let n = 0;
    for (const [d, e] of Object.entries(QUELLEN_REGISTER)) {
      if (e.schalter && e.schalter.datei) expect(lies(e.schalter.datei), `${d}: Schalter`).toMatch(new RegExp(e.schalter.muster));
      for (const [op, o] of Object.entries(e.operationen)) {
        for (const c of o.code || []) { n++; expect(lies(c.datei), `${d}.${op} → ${c.datei}`).toMatch(new RegExp(c.muster)); }
        for (const seite of ["kv", "tables"]) {
          const q = o[seite];
          expect(q, `${d}.${op}.${seite}`).toBeTruthy();
          for (const f of ["autoritativ", "version", "schreiber", "topic"]) expect(q[f], `${d}.${op}.${seite}.${f}`).toBeTruthy();
          expect("kopie" in q, `${d}.${op}.${seite}.kopie`).toBe(true);
        }
      }
    }
    expect(n, "au moins une citation par domaine câblé").toBeGreaterThanOrEqual(VERDRAHTETE_DOMAENEN.length + 1);
    // Le câblage déclaré est celui du code : un domaine `backendFuer` l'est par backendFlag.
    for (const [d, e] of Object.entries(QUELLEN_REGISTER))
      if (e.schalter && e.schalter.art === "backendFuer") expect(VERDRAHTETE_DOMAENEN, d).toContain(d);
  });

  it("③ les incohérences d'aujourd'hui, nommées une à une (carte read_from de la production du 26.10)", () => {
    const { inkonsistenzen, hinweise } = registerPruefen(QUELLEN_REGISTER, { verdrahtet: VERDRAHTETE_DOMAENEN });
    // Deux lectures `tables` lisent des tables que SEUL le drapeau local de
    // recette (`v2:write_to = tables`, coupé par défaut) remplit. Latentes :
    // `read_from.kraftstoff` et `.ln` valent `kv` en production. Les basculer
    // aujourd'hui montrerait des véhicules et des LN figés.
    expect(inkonsistenzen.map((x) => `${x.art}:${x.domaene}.${x.operation || ""}`).sort()).toEqual([
      "tabellen_ohne_schreiber:kraftstoff.fahrzeuge",
      "tabellen_ohne_schreiber:ln.liste",
    ]);
    // S01 : `read_from = tables` en production, et la lecture rend le KV gagnant.
    expect(hinweise.map((x) => `${x.domaene}.${x.operation}`).sort()).toEqual([
      "lohn.lohnsaetzeLesen", "lohn.stammdatenAbgleichen", "verwaltung.stammdatenAbgleichen", "verwaltung.stammdatenLesen",
    ]);   // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen : l'écart reste NOMMÉ (hinweis abgleich_explizit), pas une incohérence   // R3.4 : planung.wocheLesen — les tables gagnent (rapprochement à la lecture coupé)
  });

  it("④ le contrôleur voit ce qu'on lui fabrique", () => {
    const kaputt = JSON.parse(JSON.stringify(QUELLEN_REGISTER));
    delete kaputt.material;
    kaputt.planung.abgleichBeimLesen.aktiv = false;                       // coupé, écrivains KV présents
    kaputt.planung.abgleichBeimLesen.kvSchreiber = ["ein Werkzeug, nur KV"];   // R3.4 : le vrai registre n en a plus
    kaputt.chat.operationen.nachrichten.tables.schreiber = [{ wer: "x", bedingung: "write_to=tables" }];
    kaputt.chat.operationen.senden.tables.topic = [];
    const arten = registerPruefen(kaputt, { verdrahtet: VERDRAHTETE_DOMAENEN, readFrom: { ...READ_FROM_PRODUKTION_2026_10_26, antraege: "tables" } })
      .inkonsistenzen.map((x) => `${x.art}:${x.domaene}`);
    expect(arten).toContain("fehlt_im_register:material");
    expect(arten).toContain("abgleich_aus_trotz_kv_schreiber:planung");
    expect(arten).toContain("tabellen_ohne_schreiber:chat");
    expect(arten).toContain("quelle_ohne_topic:chat");
    expect(arten).toContain("schalter_ohne_wirkung:antraege");
  });

  it("⑤ le rapprochement à la lecture reste allumé là où il existe — le comportement d'aujourd'hui", () => {
    spiegelStandSetzen(null);
    const an = READ_FROM_DOMAENEN.filter((d) => abgleichBeimLesen(d));
    // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen. Avant : ["lohn", "verwaltung"]. La règle R3.3 (miroirs) reste éprouvée sur une copie : r33-abgleich-folgt-spiegel ④.
    expect(an.sort()).toEqual([]);
    for (const d of ["lohn", "verwaltung"]) expect(QUELLEN_REGISTER[d].abgleichBeimLesen, d).toMatchObject({ aktiv: false, explizit: "stammdatenAbgleichen" });   // R3.4 : planung coupé — Prod 3.3 lesend, plan_woche_schreiben à l ouverture
    expect(QUELLEN_REGISTER.planung.abgleichBeimLesen.kvSchreiber).toEqual([]);
    for (const d of an) expect(QUELLEN_REGISTER[d].abgleichBeimLesen.kvSchreiber.length, d).toBeGreaterThan(0);
    // R3.3 : allumé ⇔ écrivains KV ET copie serveur coupée — chaque miroir, un à un.
    const spiegel = [...new Set(an.map((d) => QUELLEN_REGISTER[d].abgleichBeimLesen.serverSpiegel).filter(Boolean))];
    expect(spiegel.sort()).toEqual([]);   // 28.10 EXT-33 : aucun domaine allumé, donc aucun miroir à parcourir
    for (const s of spiegel) {
      spiegelStandSetzen({ [s]: "an" });
      for (const d of an) {
        const a = QUELLEN_REGISTER[d].abgleichBeimLesen;
        expect(abgleichBeimLesen(d), d + " sous " + s + "=an").toBe(a.kvSchreiber.length > 0 && a.serverSpiegel !== s);
      }
    }
    spiegelStandSetzen(null);
  });

  it("⑦ Plan KV : chaque copie serveur est au registre, et chaque migration l'enregistre", () => {
    const mig = (f) => lies("supabase/migrations/" + f);
    for (const [d, e] of Object.entries(KV_SPIEGEL)) {
      expect(mig(e.migration), `${d} → ${e.migration}`).toMatch(new RegExp(`insert into public\\.kv_spiegel_quellen[^;]*'${d}'`));
    }
    // r363.7 (K1-BAU-3637-R) : chaque LIGNE d'un insert multi-lignes compte (D9, 20261031540000 : sept
    // domaines dans un seul `values`) — avant, seule la première ligne de chaque insert était lue.
    const alle = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql"))
      .flatMap((f) => [...mig(f).matchAll(/insert into public\.kv_spiegel_quellen[^;]*?values([^;]*)/g)]
        .flatMap((m) => [...("values" + m[1]).matchAll(/(?:values|\),)\s*\(\s*'([a-z0-9_]+)'/g)].map((x) => x[1])));
    expect([...new Set(alle)].sort()).toEqual(Object.keys(KV_SPIEGEL).sort());
    // Étapes 8/10 : un rapprochement à la lecture qui a son miroir serveur le nomme,
    // et ce miroir est au registre ; le rapprochement reste allumé tant que le miroir est coupé (⑤).
    for (const d of ["planung", "verwaltung", "lohn"]) {
      const s = QUELLEN_REGISTER[d].abgleichBeimLesen.serverSpiegel;
      expect(s === null || !!KV_SPIEGEL[s], d).toBe(true);
    }
  });

  it("⑥ le registre ne lit ni n'écrit rien : module feuille, aucun import", () => {
    // Seule exception : les listes de copies serveur par agent (kvSpiegelKv*.js),
    // elles-mêmes sans aucun import.
    const src = lies("src/data/quellenRegister.js");
    const imports = [...src.matchAll(/^\s*import\s.*$/gm)].map((m) => m[0].trim());
    for (const i of imports) expect(i).toMatch(/^import \{ KV_SPIEGEL_KV\d+ \} from "\.\/kvSpiegelKv\d+\.js";$/);
    for (const f of fs.readdirSync(path.join(ROOT, "src/data")).filter((f) => /^kvSpiegelKv\d+\.js$/.test(f)))
      expect(lies("src/data/" + f), f).not.toMatch(/^\s*import\s/m);
  });
});
