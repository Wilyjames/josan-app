// ============================================================
//  Planspiel 1215 · O10 MATRICE DES DROITS — 15 profils × chaque réglage du Planspiel.
//   ① les droits serveur figés (serverRechte.json) sont relus dans supabase/migrations : fichier:ligne, texte exact,
//      et la définition citée est la DERNIÈRE de la fonction (fs du dépôt, aucun réseau) ;
//   ② la matrice attendue : chaque profil voit tout ; seuls master/chefin règlent, avec le droit serveur ;
//      Selbstständigkeit : chefin seule ; Lohn/Machbarkeit/Lexoffice : gris ; RECHTE-MATRIX.md est à jour ;
//   ③ les modules RÉELS (gesten/index.js, gesten/rechte.js, host/gestenBruecke.js, host/quellen.js, host/schalter.js,
//      host/PlanspielTor.jsx) donnent exactement cette matrice ; la paie n'est jamais réglée ni jouée.
//  ③ n'existe qu'à partir de reprise/planspiel-prod-1215 (gesten/ et host/) : sur une base sans ces dossiers, ③ est
//  SAUTÉ (visible comme « skipped ») — ① et ② tournent partout. Décision O10, voir docs/planspiel-1215/rapports/O10.md.
//  Données de test inventées ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SERVER, PROFILE, REGEL_LEITUNG, STADT_OHNE, matrix, markdown, rechteFuer, zelle, inDerStadt } from "./matrix.js";
import { DROLE_LABEL, DROLE_ORDER } from "../../../../lib/roles.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const MODUL = join(HIER, "..", "..");                       // src/modules/planspiel1215
const WURZEL = join(MODUL, "..", "..", "..");
const MIG = join(WURZEL, SERVER.verzeichnis);
const DOC = join(WURZEL, "docs", "planspiel-1215", "RECHTE-MATRIX.md");
const MIG_DATEIEN = readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const ZEILEN = new Map();
const zeilen = (datei) => { if (!ZEILEN.has(datei)) ZEILEN.set(datei, readFileSync(join(MIG, datei), "utf8").split("\n")); return ZEILEN.get(datei); };
const gleich = (a, b) => [...a].sort().join(",") === [...b].sort().join(",");

/** Toutes les définitions (create [or replace] function public.<fn>() d'une fonction, dans l'ordre des migrations. */
function definitionen(fn) {
  const re = new RegExp(`^\\s*create\\s+(or\\s+replace\\s+)?function\\s+(public\\.)?${fn}\\s*\\(`, "i");
  const aus = [];
  for (const d of MIG_DATEIEN) zeilen(d).forEach((l, i) => { if (re.test(l)) aus.push({ datei: d, zeile: i + 1 }); });
  return aus;
}
function stelleStimmt(datei, zeile, text) {
  const l = zeilen(datei)[zeile - 1];
  expect(l, `${datei}:${zeile}`).toBeDefined();
  expect(l, `${datei}:${zeile}`).toContain(text);
}
function letzteDefinition(fn, datei, zeile) {
  const d = definitionen(fn);
  expect(d.length, `${fn} définie`).toBeGreaterThan(0);
  expect(d[d.length - 1], `${fn} : la dernière définition`).toEqual({ datei, zeile });
}
/** Les profils qu'un helfer laisse passer (suit la chaîne `weiter`). */
function helferProfile(name, tiefe = 0) {
  const h = SERVER.helfer[name];
  expect(h, `helfer ${name}`).toBeDefined();
  if (h.profile) return h.profile;
  expect(tiefe).toBeLessThan(6);
  return helferProfile(h.weiter, tiefe + 1);
}

describe("① droits serveur figés ↔ supabase/migrations", () => {
  it("les 15 profils : zwilling_buero_profile() = roles.js (DROLE_LABEL, DROLE_ORDER + master)", () => {
    const p = SERVER.profile;
    stelleStimmt(p.datei, p.zeile, p.text);
    letzteDefinition(p.funktion, p.datei, p.zeile);
    stelleStimmt(p.datei, p.liste.zeile, p.liste.text);
    const block = zeilen(p.datei).slice(p.liste.zeile - 1, p.liste.zeile + 1).join(" ");
    const imSql = [...block.matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
    expect(imSql).toEqual(p.werte);
    expect(PROFILE).toHaveLength(15);
    expect(gleich(PROFILE, Object.keys(DROLE_LABEL))).toBe(true);
    expect(gleich(PROFILE, ["master", ...DROLE_ORDER])).toBe(true);
  });

  it("chaque helfer : fichier:ligne, garde, dernière définition", () => {
    for (const [name, h] of Object.entries(SERVER.helfer)) {
      stelleStimmt(h.datei, h.zeile, h.text);
      stelleStimmt(h.datei, h.garde.zeile, h.garde.text);
      if (h.garde2) stelleStimmt(h.datei, h.garde2.zeile, h.garde2.text);
      if (h.art !== "recht") letzteDefinition(name, h.datei, h.zeile);
      if (h.weiter) expect(SERVER.helfer[h.weiter], `${name} → ${h.weiter}`).toBeDefined();
    }
    // la chaîne du Netz descend jusqu'au droit sonder.vollzugriff (par défaut : Administrator et Geschäftsführung)
    expect(SERVER.helfer.netz_steuerung_leitung.garde.text).toContain("netz_motor_leitung");
    expect(SERVER.helfer.netz_motor_leitung.garde.text).toContain("tagesbericht_ablauf_konto");
    expect(SERVER.helfer.tagesbericht_konto.garde.text).toContain("'sonder.vollzugriff'");
  });

  it("chaque geste : la fonction serveur appelée, sa garde (fichier:ligne), la lecture du droit", () => {
    expect(SERVER.gesten.map((g) => g.id)).toEqual(["soll", "selbst", "fristen", "vertretung", "netz", "autonomie"]);
    for (const g of SERVER.gesten) {
      for (const r of g.rpc) {
        stelleStimmt(r.datei, r.zeile, r.text);
        letzteDefinition(r.funktion, r.datei, r.zeile);
        stelleStimmt(r.datei, r.garde.zeile, r.garde.text);
        expect(r.garde.zeile, `${r.funktion} : garde dans le corps`).toBeGreaterThan(r.zeile);
        expect(r.garde.zeile - r.zeile, `${r.funktion} : garde proche`).toBeLessThan(30);
        expect(r.garde.text, `${r.funktion} garde nomme ${r.helfer}`).toContain(r.helfer);
        const erlaubt = r.nur ? [r.nur] : helferProfile(r.helfer);
        if (r.nur) expect(r.garde.text).toContain(`'${r.nur}'`);
        expect(gleich(erlaubt, g.serverProfile), `${g.id}/${r.funktion}`).toBe(true);
        if (r.garde2) stelleStimmt(r.datei, r.garde2.zeile, r.garde2.text);
        if (r.lohn) stelleStimmt(r.datei, r.lohn.zeile, r.lohn.text);
      }
      if (g.lesen) {
        stelleStimmt(g.lesen.datei, g.lesen.zeile, g.lesen.text);
        letzteDefinition(g.lesen.funktion, g.lesen.datei, g.lesen.zeile);
        stelleStimmt(g.lesen.datei, g.lesen.garde.zeile, g.lesen.garde.text);
        expect(g.lesen.garde.text).toContain(`'${g.lesen.feld}'`);
      }
      expect(g.serverProfile.every((p) => REGEL_LEITUNG.includes(p)), g.id).toBe(true);
    }
    expect(SERVER.gesten.find((g) => g.id === "selbst").serverProfile).toEqual(["chefin"]);
  });
});

describe("② la matrice attendue et RECHTE-MATRIX.md", () => {
  const z = matrix();
  it("15 profils × (6 gestes + 3 gris) ; chacun voit tout", () => {
    expect(z).toHaveLength(15 * 9);
    expect(z.every((r) => r.sieht === true)).toBe(true);
    expect(new Set(z.map((r) => r.profil)).size).toBe(15);
  });
  it("seuls master et chefin règlent ; Selbstständigkeit : chefin seule ; gris : personne", () => {
    for (const r of z) {
      const g = SERVER.gesten.find((x) => x.id === r.einstellung);
      const soll = !!g && REGEL_LEITUNG.includes(r.profil) && g.clientProfile.includes(r.profil) && g.serverProfile.includes(r.profil);
      expect(r.darf, `${r.profil}/${r.einstellung}`).toBe(soll);
      expect(r.grund.length).toBeGreaterThan(10);
    }
    expect(z.filter((r) => r.einstellung === "selbst" && r.darf).map((r) => r.profil)).toEqual(["chefin"]);
    expect(z.filter((r) => ["lohn", "machbarkeit", "lexoffice"].includes(r.einstellung)).every((r) => !r.darf && /^Grau/.test(r.grund))).toBe(true);
    expect(z.filter((r) => r.darf)).toHaveLength(10);
    expect(z.filter((r) => r.einstellung === "autonomie" && r.darf).map((r) => r.profil)).toEqual(["chefin"]);
  });
  it("RECHTE-MATRIX.md est à jour (régénérer : node …/rechte-matrix/generieren.mjs)", () => {
    expect(existsSync(DOC)).toBe(true);
    expect(readFileSync(DOC, "utf8")).toBe(markdown());
  });
  it("le document respecte les règles de l'app (pas de px, pas de « h » pour les heures, pas de #000)", () => {
    const t = markdown();
    expect(t).not.toMatch(/\d+px/);
    expect(t).not.toMatch(/\d\s?h\b/);
    expect(t).not.toMatch(/#000\b/);
  });
});

// ③ les modules réels — présents à partir de reprise/planspiel-prod-1215
const ECHT = ["gesten/index.js", "gesten/rechte.js", "host/gestenBruecke.js", "host/quellen.js", "host/schalter.js", "host/PlanspielTor.jsx"];
const DA = ECHT.every((f) => existsSync(join(MODUL, f)));
const laden = (rel) => import(/* @vite-ignore */ rel);

describe.runIf(DA)("③ les modules réels donnent la matrice", { timeout: 120000 }, () => {
  let I, R, B, Q, S, T;
  beforeAll(async () => {
    [I, R, B, Q, S, T] = await Promise.all([
      laden("../../gesten/index.js"), laden("../../gesten/rechte.js"), laden("../../host/gestenBruecke.js"),
      laden("../../host/quellen.js"), laden("../../host/schalter.js"), laden("../../host/PlanspielTor.jsx"),
    ]);
  }, 120000);

  // ce que le serveur répondrait à chaque profil (lectures zwilling_soll_lesen, zwilling_regler_lesen, zwilling_selbststaendigkeit_lesen)
  const g = (id) => SERVER.gesten.find((x) => x.id === id);
  const quellenFuer = (p) => ({
    soll: { soll: [], darf_regeln: g("soll").serverProfile.includes(p) },
    regler: { fristen: [], matrix: [], darf_regeln: g("fristen").serverProfile.includes(p) },
    selbst: { global: 1, bereiche: [], darf: g("selbst").serverProfile.includes(p) },
    autonomie: { zeilen: [], darf_autonomie: g("autonomie").serverProfile.includes(p) },
  });
  const ALLE_RECHTE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true, autonomieDarf: true };
  const SCHLUESSEL = {
    soll: ["soll.gesamt", "soll.glied.2", "soll.glied.7"],
    selbst: ["selbst.global", "selbst.bereich.planung"],
    fristen: ["frist.objektiv.ln_3t", "frist.relance.nachtrag"],
    vertretung: ["profil.einsatzleiter.vertretung"],
    netz: ["netz.steuerung.simulieren", "netz.steuerung.uebernehmen"],
    autonomie: ["autonomie.banc_zeile_1"],
  };
  const LOHN = ["soll.glied.6", "frist.objektiv.vorschuss_2t", "profil.lohn.vertretung", "selbst.bereich.lohn", "selbst.bereich.paie", "autonomie.grenze.modul_lohn", "autopilot.kein_lohn", "lohn.satz", "paie.anker"];
  const GRAU_SONST = ["machbarkeit.pruefen", "lexoffice.export", "autopilot.domaene.geld"];

  it("profils et Leitung : schalter.js, gesten/rechte.js = la fixture", () => {
    expect(gleich(S.PLANSPIEL_PROFILE, PROFILE)).toBe(true);
    expect(gleich(S.PLANSPIEL_LEITUNG, REGEL_LEITUNG)).toBe(true);
    expect(gleich(R.LEITUNG, REGEL_LEITUNG)).toBe(true);
    expect(I.LEITUNG).toBe(R.LEITUNG);
  });

  it("le tableau GESTEN = la fixture (id, nom, droit, profils, fonctions serveur)", () => {
    expect(I.GESTEN.map((x) => x.id)).toEqual(SERVER.gesten.map((x) => x.id));
    for (const f of SERVER.gesten) {
      const e = I.geste(f.id);
      expect(e.name).toBe(f.name);
      expect(e.rechte.recht).toBe(f.recht);
      expect(gleich(e.rechte.profile, f.clientProfile), f.id).toBe(true);
      expect(e.rpc).toEqual(f.rpc.filter((r) => !r.intern).map((r) => r.funktion));
    }
    expect(I.GRAU.map((x) => [x.id, x.name])).toEqual(SERVER.grau.map((x) => [x.id, x.name]));
  });

  it("sieht : chacun des 15 profils a l'onglet Planspiel (PlanspielTor, clé AN)", async () => {
    const { createElement: h } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const Gestern = () => h("div", { "data-anker": "mein-zwilling" }, "Mein Zwilling");
    for (const p of PROFILE) {
      const Tor = T.mitPlanspiel(Gestern, { an: () => true, akteur: () => ({ name: "Person A", drole: p }), starten: () => {} });
      const html = renderToStaticMarkup(h(Tor, {}));
      expect(html, p).toContain('data-geste="planspiel-reiter-planspiel"');
    }
    const ohne = T.mitPlanspiel(Gestern, { an: () => true, akteur: () => ({ name: "Person B", drole: null }), starten: () => {} });
    expect(renderToStaticMarkup(h(ohne, {}))).not.toContain("planspiel-reiter");
  });

  it("sieht : chaque réglage s'affiche pareil pour tous (art ne dépend pas du profil)", () => {
    const keys = [...Object.values(SCHLUESSEL).flat(), ...LOHN, ...GRAU_SONST];
    const ref = B.einstellenBauen({ profil: "chefin", quellen: {}, rechte: ALLE_RECHTE });
    for (const p of PROFILE) {
      const b = B.einstellenBauen({ profil: p, quellen: {}, rechte: {} });
      for (const k of keys) expect(b.art(k), `${p}/${k}`).toBe(ref.art(k));
    }
    for (const k of [...SCHLUESSEL.soll, ...SCHLUESSEL.selbst, ...SCHLUESSEL.vertretung]) expect(ref.art(k), k).toBe("geste");
  });

  it("darf : rechteAus(réponse serveur) puis geste.darf = la matrice, pour 15 profils × 6 gestes", () => {
    for (const p of PROFILE) {
      const rechte = Q.rechteAus(quellenFuer(p), p);
      expect(rechte, p).toEqual(rechteFuer(p));
      for (const f of SERVER.gesten) expect(I.geste(f.id).darf(p, rechte), `${p}/${f.id}`).toBe(zelle(p, f).darf);
    }
  });

  it("darf : Leitung ET droit serveur — toutes les combinaisons de droits (32) × 15 profils × 6 gestes", () => {
    const namen = Object.keys(ALLE_RECHTE);
    for (let m = 0; m < 1 << namen.length; m += 1) {
      const rechte = Object.fromEntries(namen.map((n, i) => [n, !!(m & (1 << i))]));
      for (const p of PROFILE) for (const e of I.GESTEN) {
        const soll = REGEL_LEITUNG.includes(p) && e.rechte.profile.includes(p) && rechte[e.rechte.recht] === true;
        expect(e.darf(p, rechte), `${p}/${e.id}/${m}`).toBe(soll);
      }
    }
    // un droit qui n'est pas exactement true ne compte pas
    for (const v of [1, "true", {}, null, undefined]) expect(I.geste("soll").darf("chefin", { sollRegeln: v })).toBe(false);
  });

  it("darf dans la ville (pont) : = colonne « in der Stadt » ; jamais plus large que « darf einstellen »", () => {
    expect(Object.keys(STADT_OHNE).sort()).toEqual(["netz"]);   // REPRISE 15.12. : les Fristen se règlent depuis la ville (Admin/GF, droit serveur) ; Netz non, voulu
    for (const p of PROFILE) {
      const b = B.einstellenBauen({ profil: p, quellen: quellenFuer(p), rechte: Q.rechteAus(quellenFuer(p), p) });
      for (const [id, keys] of Object.entries(SCHLUESSEL)) for (const k of keys) {
        expect(b.darf(k), `${p}/${k}`).toBe(inDerStadt(p, g(id)));
        if (b.darf(k)) expect(zelle(p, g(id)).darf, `${p}/${k}`).toBe(true);
      }
      // constat O10 : Netz et Fristen n'ont aucune clé de la ville qui mène au geste (voir STADT_OHNE dans matrix.js)
      for (const k of SCHLUESSEL.netz) expect(b.art(k), k).toBe(null);
      for (const k of SCHLUESSEL.fristen) expect(b.art(k), k).toBe("geste");
      for (const k of ["frist.form.wert", "frist.geste.speichern"]) { expect(I.zuordnen(k).geste.id).toBe("fristen"); expect(B.eingabeAus(k, 3)).toBe(null); expect(b.darf(k)).toBe(false); }
      // même avec TOUS les droits serveur, un profil hors Leitung ne règle rien
      const voll = B.einstellenBauen({ profil: p, quellen: {}, rechte: ALLE_RECHTE });
      for (const k of Object.values(SCHLUESSEL).flat()) if (!REGEL_LEITUNG.includes(p)) expect(voll.darf(k), `${p}/${k}`).toBe(false);
      expect(voll.darf("selbst.global"), p).toBe(p === "chefin");
    }
  });

  it("Lohn : toujours gris — jamais réglable, jamais joué (aucun geste appelé), pour les 15 profils avec tous les droits", async () => {
    let gerufen = 0;
    const spion = (id) => { gerufen += 1; return I.geste(id); };
    for (const p of PROFILE) {
      const b = B.einstellenBauen({ profil: p, quellen: {}, rechte: ALLE_RECHTE, gesten: spion });
      for (const k of LOHN) {
        expect(b.art(k), `${p}/${k}`).toBe("grau");
        expect(b.darf(k), `${p}/${k}`).toBe(false);
        expect(b.probe(k, 100), `${p}/${k}`).toEqual({ ok: false, satz: "" });
        const ja = await b.ja(k, 100);
        expect(ja.ok, `${p}/${k}`).toBe(false);
      }
      for (const k of GRAU_SONST) { expect(b.art(k), k).toBe("grau"); expect(b.darf(k), k).toBe(false); }
    }
    expect(gerufen).toBe(0);
    expect(B.eingabeAus("soll.glied.6", 95)).toBe(null);
    for (const k of ["soll.glied.6", "lohn.satz", "paie.anker"]) expect(I.zuordnen(k)).toEqual({ grau: I.GRAU[0] });
    for (const x of I.GRAU) { expect(I.geste(x.id)).toBe(null); for (const f of ["darf", "probe", "ja"]) expect(x[f]).toBeUndefined(); }
    // même la Geschäftsführung : la Selbstständigkeit de la paie reste Stufe 1 (écran et serveur)
    const pr = I.geste("selbst").probe({ stufe: 3, bereich: "lohn" }, {});
    expect(pr.ok).toBe(false);
  });

  it("Lohn : aucun module du Planspiel (gesten/, host/) n'importe la paie", () => {
    const VERBOTEN = /from\s+["'][^"']*(\/lohn[A-Za-z]*(\.js)?|lohnsaetze|\/modules\/lohn\/|AbwesenheitenView)[^"']*["']/;
    const dateien = (dir) => readdirSync(join(MODUL, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? (e.name === "__tests__" ? [] : dateien(join(dir, e.name))) : /\.(js|jsx)$/.test(e.name) ? [join(dir, e.name)] : []);
    const alle = [...dateien("gesten"), ...dateien("host"), ...(existsSync(join(MODUL, "lesen")) ? dateien("lesen") : [])];
    expect(alle.length).toBeGreaterThan(10);
    for (const f of alle) expect(VERBOTEN.test(readFileSync(join(MODUL, f), "utf8")), f).toBe(false);
  });
});
