// ============================================================
//  BANC DISSECTION-1 (docs-only) — relit le code réel et vérifie que
//  CHAQUE appel d'écriture trouvé par grep dans le périmètre D1 figure
//  dans docs/ablaeufe-1216/dissection/D1.json. Rien ne doit manquer.
//
//  L'inventaire (familles de grep, périmètre, exclusions paie) est dans
//  docs/ablaeufe-1216/dissection/d1-inventar.mjs. Les lignes sont celles
//  du code au commit de la dissection : si src/ bouge, ce banc rougit et
//  la dissection se refait sur la partie touchée — c'est voulu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventar, dateien } from "../../docs/ablaeufe-1216/dissection/d1-inventar.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const D1_PFAD = path.join(RACINE, "docs/ablaeufe-1216/dissection/D1.json");
const D1 = JSON.parse(readFileSync(D1_PFAD, "utf8"));
// RESTE D1 (18.12, ordre COORD) — CECI N'EST PAS UNE PREUVE DE LECTURE COMPLÈTE DE D1. Les manques connus depuis le 16.12
// (identiques à B3, D1.json figé) sont listés, FIGÉS, dans d1-reste.json : les trois tests ci-dessous exigent EXACTEMENT
// cette liste. Un manque nouveau, ou un manque comblé sans mise à jour de la liste, rend le banc rouge.
const RESTE = JSON.parse(readFileSync(path.join(RACINE, "docs/ablaeufe-1216/dissection/d1-reste.json"), "utf8"));
const NACHLESEN = JSON.parse(readFileSync(path.join(RACINE, "docs/ablaeufe-1216/dissection/d1-nachlesen-1218.json"), "utf8"));
const NON_PREUVE = " — RESTE D1 connu (d1-reste.json) : ceci n'est pas une preuve de lecture complète de D1";
const PROFILE = new Set(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager",
  "unterkunft", "fahrgemeinschaft", "qm", "mitarbeiter"]);

function orte() {
  const s = new Set();
  for (const g of D1.gestes) { for (const a of g.appels || []) s.add(a); for (const x of g.signaux || []) if (x && x.ou) s.add(x.ou); }
  for (const t of D1.techniques) for (const a of t.appels || []) s.add(a);
  for (const t of D1.nonEcritures || []) for (const a of t.appels || []) s.add(a);
  return s;
}
const zeilenZahl = new Map();
const zeilen = (f) => { if (!zeilenZahl.has(f)) zeilenZahl.set(f, existsSync(path.join(RACINE, f)) ? readFileSync(path.join(RACINE, f), "utf8").split("\n").length : -1); return zeilenZahl.get(f); };
const ortGueltig = (o) => { const m = /^(.+):(\d+)$/.exec(String(o)); return !!m && Number(m[2]) >= 1 && Number(m[2]) <= zeilen(m[1]); };

describe("DISSECTION-1 · D1.json couvre le code réel", () => {
  it("la forme : gestes, ablaeufe, techniques", () => {
    expect(Array.isArray(D1.gestes) && D1.gestes.length > 0).toBe(true);
    expect(Array.isArray(D1.ablaeufe) && D1.ablaeufe.length > 0).toBe(true);
    expect(Array.isArray(D1.techniques)).toBe(true);
  });

  it("le périmètre n'est pas vide et exclut la paie", () => {
    const f = dateien();
    expect(f).toContain("src/legacy/App.jsx");
    expect(f.some((x) => /AbwesenheitenView\.jsx|\/lohn/.test(x))).toBe(false);
  });

  it("CHAQUE appel d'écriture trouvé par grep figure dans D1.json", () => {
    const da = orte();
    const fehlt = inventar().filter((x) => !da.has(x.ort)).map((x) => `${x.ort} [${x.familien}] ${x.code}`);
    expect(fehlt).toEqual([]);
  });

  it("chaque lieu cité existe dans le code (fichier:ligne)", () => {
    const faux = [...orte()].filter((o) => !ortGueltig(o));
    expect(faux).toEqual([]);
  });

  it("chaque geste a un id unique, un profil (jamais une personne) et la ligne de son droit" + NON_PREUVE, () => {
    const ids = new Set(); const fehler = [];
    for (const g of D1.gestes) {
      if (ids.has(g.id)) fehler.push(`double ${g.id}`); ids.add(g.id);
      if (!/^[a-zA-Z0-9-]+\.[a-zA-Z0-9_]+$/.test(g.id)) fehler.push(`id ${g.id}`);
      if (!PROFILE.has(g.profil)) fehler.push(`${g.id} profil ${g.profil}`);
      for (const p of g.peutAussi || []) if (!PROFILE.has(p)) fehler.push(`${g.id} peutAussi ${p}`);
      if (!g.titre_de || !g.ecran || !g.declencheur || !(g.appels || []).length) fehler.push(`${g.id} champ manquant`);
      const d = /([\w./-]+\.(?:js|jsx|mjs|sql)):(\d+)/.exec(String(g.droit || ""));
      if (!d || !ortGueltig(`${d[1]}:${d[2]}`)) fehler.push(`${g.id} droit ${g.droit}`);
    }
    expect(fehler).toEqual(RESTE.gestes);
  });

  it("chaque geste métier est dans au moins un Ablauf ; chaque pas cite un geste connu" + NON_PREUVE, () => {
    const ids = new Set(D1.gestes.map((g) => g.id)); const benutzt = new Set(); const fehler = [];
    for (const a of D1.ablaeufe) {
      for (const s of a.schritte || []) {
        for (const id of [s.geste, ...((s.teile || []).flat())]) { if (!ids.has(id)) fehler.push(`${a.id} : ${id}`); benutzt.add(id); }
      }
    }
    for (const id of ids) if (!benutzt.has(id)) fehler.push(`hors Ablauf : ${id}`);
    expect(fehler).toEqual(RESTE.ablaeufe);
  });

  it("un Ablauf est tenu par UN profil (coupé quand le profil change), weiter pointe vers un Ablauf existant", () => {
    const aIds = new Set(D1.ablaeufe.map((a) => a.id)); const fehler = [];
    for (const a of D1.ablaeufe) {
      const p = new Set((a.schritte || []).map((s) => s.profil));
      if (p.size !== 1) fehler.push(`${a.id} : profils ${[...p]}`);
      for (const w of a.weiter || []) if (!aIds.has(w)) fehler.push(`${a.id} weiter ${w}`);
    }
    expect(fehler).toEqual([]);
  });

  it("aucune adresse mail ni secret dans D1.json", () => {
    const t = readFileSync(D1_PFAD, "utf8");
    expect(/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)).toBe(false);
    expect(/(eyJ[\w-]{20,}|sk_[a-z]+_|service_role\s*[:=])/i.test(t)).toBe(false);
  });
});

describe("DISSECTION-1 · lecture intégrale prouvée (docs/LECTURE-INTEGRALE.md)", () => {
  it("le registre couvre chaque fichier du périmètre de la ligne 1 à la dernière, avec un constat réel par tranche" + NON_PREUVE, () => {
    const R = { ...JSON.parse(readFileSync(path.join(RACINE, "docs/ablaeufe-1216/dissection/registre-lecture-d1.json"), "utf8")).fichiers };
    // LECTURE COMPLÉMENTAIRE (V2-MZ, 18.12, ordre COORD) : d1-nachlesen-1218.json — même forme ; ses tranches s'ajoutent à
    // celles du registre de D1 ; son nombre de lignes (relu sur le code actuel) prime. Paie : jamais lue (« paie : B »).
    for (const [f, e] of Object.entries(NACHLESEN.fichiers)) {
      const alt = R[f];
      R[f] = { lignes: e.lignes, tranches: [...(alt && alt.lignes === e.lignes ? alt.tranches : []), ...e.tranches] };
    }
    const fautes = [];
    for (const f of dateien()) {
      const s = readFileSync(path.join(RACINE, f), "utf8"); const n = s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
      const e = R[f]; if (!e) { fautes.push(`${f} absent`); continue; }
      if (e.lignes !== n) fautes.push(`${f} lignes ${e.lignes} ≠ ${n}`);
      let att = 1;
      for (const [d, fin, c] of [...e.tranches].sort((a, b) => a[0] - b[0])) {
        if (d > att) fautes.push(`${f} ${att}-${d - 1} sautées`);
        if (!c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim())) fautes.push(`${f} ${d}-${fin} sans constat`);
        att = Math.max(att, fin + 1);
      }
      if (att <= n) fautes.push(`${f} ${att}-${n} sautées`);
    }
    expect(fautes).toEqual(RESTE.registre);
  });
});
