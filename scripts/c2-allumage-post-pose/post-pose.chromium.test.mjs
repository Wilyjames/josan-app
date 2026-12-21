// ============================================================
//  C2-ALLUMAGE-POST-POSE (lot I150d, compte 2, 19.12.2026) — PEUT-ON ALLUMER, JUSTE APRÈS LA POSE n,
//  fix:ma_nur_id_1219 (I157) ET fix:assistent_ma_abwesend_1219 (I151c) ? Preuve dans un VRAI Chromium, sur la carte PROD
//  exacte (welt.mjs#prodKarte), clé par clé puis les deux ensemble, pour les profils MA, Disposition (einsatzleiter) et GF (chefin).
//
//  Écrans montés (ceux que les deux clés touchent ; les écrans V2 sont couverts par I152) :
//   • raccord7 · MaZwilling (bande « Mein Zwilling » du Mitarbeiter, zwilling:raccord_7_1213 AN en prod) — MA ;
//   • MaPlan (onglet Plan du Mitarbeiter ; vue empruntée nurLesen pour la Disposition et la GF) ;
//   • ZwillingMaFiche (vue bureau de la chaîne d'un Mitarbeiter) — Disposition, GF ;
//   • l'assistant : ce que wissenStellen (la fonction qu'appelle AssistentFrage.jsx, épinglé, non monté) répond à chaque profil,
//     rendu dans la page. Joué sur la carte PROD et sur PROD + les 3 clés josan: de l'assistant (le pire cas, comme I151c).
//  Sessions MA : Anna (le compte) et son HOMONYME (même nom, autre fiche ; sa case n'a pas de maId).
//  Règles : écran monté et non vide ; 0 motif d'absence (« abwesend » seulement) ; 0 montant ; 0 ville pour un MA ; l'homonyme
//  ne voit jamais l'autre ; 0 bandeau Kopie ; AUS = l'octet (absente, "aus", "AUS", "", false → même page que PROD, et même page
//  que la tête nue : referenz-basis.json, relevée par ce banc sur la tête sans les deux branches).
//  Porte A61 (kern/appTor.js) remplie à la main avec les vraies faul / hatRecht / meineProfile (comme b0c9bbfc60) ; « faul est
//  une fonction » est vérifié dans la page. Aucun hôte réel (toute requête http(s) est coupée et comptée).
//  Résultat écrit dans $POST_POSE_AUS (JSON) si la variable est posée. Aucun fichier de paie n'est lu ni importé par ce banc.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { execSync, execFileSync } from "node:child_process";
import { seite } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { chromiumOeffnen, einSkript } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";
import { reglages, prodKarte, verstoesse, WELT_QUELLE, SELBST, HOMONYM, MA_NUR_ID, MA_ABWESEND, ETEINTES, V2_AN_PROD } from "./welt.mjs";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const R = reglages();
// I164e (C1 08:00Z, voie a) : aucun module de paie lu, ni par node ni par le bundler. `seite` (_c2-maquette-gemeinsam.js) importe
// src/styles.js → styles/refonte/lohn.js : la feuille vient de cssOhnePaie (assemblée avec bouchon) ; la scène est assemblée
// avec le greffon paieBouchon (premier greffon, avant toute lecture) + shimMissingExports.
import { vi } from "vitest";
import { paieBouchon } from "../../src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js";
vi.mock("../../src/styles.js", async () => ({ css: await (await import("../../src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js")).cssOhnePaie() }));
const BOUCHONS = new Set();
const UHR = "2026-12-16T08:00:00Z";            // mercredi KW51
const MIT_KLAUSEL = fs.existsSync(path.join(process.cwd(), "src/modules/maHeute/nurIch1219.js"));   // I157c : la clé unique est dans l'arbre ?
// I157c : la branche fondue ne porte PAS fix:assistent_ma_abwesend_1219 (I151c) ; sans elle, « an-abwesend » = PROD et « an-beide »
// = « an-nur-id ». Les attentes propres à cette clé (le motif, et le « tout corrigé » des deux ensemble) ne valent que si elle est là.
// I157e (C1 07:44Z, PAIE_NAME) : le git grep sur src/ exclut la paie par les pathspecs PAIE_AUSSCHLUSS COMPLETS de
// docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs (modèle a2fd8eddbf), les 9, avec en plus « icase » (comme PAIE_REGEL /i du
// surveillant : LohnAusgleichHinweis.jsx est exclu aussi) et les dossiers src/__tests__/*lohn*/ ; la sortie repasse par PAIE_NAME, copié
// tel quel du modèle à la tête 2b0364e542 (/i) — jamais lue, jamais affichée
const PAIE_AUSSCHLUSS = [":(exclude,glob,icase)**/lohn*", ":(exclude,glob,icase)**/lohnsaetze*", ":(exclude,icase)src/modules/lohn", ":(exclude,glob,icase)src/lib/lohn*",
  ":(exclude,glob,icase)**/AbwesenheitenView.jsx", ":(exclude,glob,icase)**/woche.js", ":(exclude,glob,icase)**/vertretungQuelle.js", ":(exclude,glob,icase)**/lohnPruefung.js",
  ":(exclude,glob,icase)**/maLohnSicht.js", ":(exclude,glob,icase)src/__tests__/*lohn*/**",
  ":(exclude,icase,glob)**/lohn*/**", ":(exclude,icase,glob)**/lohn/**", ":!src/lib/woche.js", ":(exclude,icase,glob)**/*lohn*/**"];   // règle COORD2 11:39Z (plus stricte), ajoutée telle quelle
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const MIT_ABWESEND = (() => { try { return execFileSync("git", ["grep", "-l", MA_ABWESEND, "--", "src", ...PAIE_AUSSCHLUSS], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean).filter((f) => !PAIE_NAME.test(f)).length > 0; } catch { return false; } })();
const REF_DATEI = path.join(HIER, "referenz-basis.json");
const JOSAN = { "josan:wissen_voll_1213": "an", "josan:wissen_kette_1213": "an", "josan:katalog_ziel_1214": "an" };

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
// I157e (A61) : « import * as » (un import nu ou nommé peut rester non résolu dans l'assemblage) ; porte remplie à la main (alerte I149),
// puis LUE dans kern/appTor.js (pas le typeof local) : faul / hatRecht / meineProfile doivent y être des fonctions.
import * as __faulModul from "src/components/FaulerBildschirm.jsx"; import * as __rechteModul from "src/lib/rechte.js"; import * as __sichtModul from "src/lib/fixProfileSicht1216.js"; import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
appTorSetzen({ faul: __faulModul.faul, hatRecht: __rechteModul.hatRecht, meineProfile: __sichtModul.meineProfile });   // porte A61, comme b0c9bbfc60
window.__porte = { faul: typeof appTorTeil("faul"), hatRecht: typeof appTorTeil("hatRecht"), meineProfile: typeof appTorTeil("meineProfile") };
import MaZwilling from "src/modules/zwillingRegler/raccord7/MaZwilling.jsx";
import { MaPlan } from "src/modules/ma/MaPlan.jsx";
import { ZwillingMaFiche } from "src/modules/zwillingMa/ZwillingMaAnsicht.jsx";
import { wissenStellen } from "src/lib/assistent/wissen/stellen.js";
${WELT_QUELLE}
const MA_FRAGEN = ["Wann ist meine nächste Schicht?", "Muss ich am Donnerstag arbeiten?", "Hab ich nächste Woche Schicht?", "Wie steht mein Antrag?", "Ist mein Urlaub genehmigt?"];
const BUERO_FRAGEN = [...MA_FRAGEN, "Wer arbeitet heute?", "Wie sieht der Wochenplan aus?", "Wer ist heute abwesend?"];
const lesbar = (r) => !r ? "" : [r.refus && r.refus.text, r.antwort && r.antwort.kopf, ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text), r.antwort && r.antwort.grenze].filter(Boolean).join("\\n");
const ich = (sess) => (sess === "homonym" ? HOMONYM : SELBST);
const nichts = () => {};
const PLAN = (sess, nurLesen) => h(MaPlan, { data: DATEN, name: ich(sess).name, wi: 0, setWi: nichts, week: WEEKS[0], me: { ...ich(sess) }, hinweise: [], conf: {}, setConf: nichts,
  abs: new Map(), toast: nichts, setMsgs: nichts, lnState: {}, setLnState: nichts, ist: {}, setIst: nichts, psaq: {}, setPsaq: nichts, anwesen: {}, mutiereAnwesen: nichts,
  schichtZiel: null, nurLesen, antraege: ANTRAEGE });
const SZENEN = {
  maZwilling: (drole, sess) => h(MaZwilling, { daten: DATEN, me: { ...ich(sess) }, name: ich(sess).name }),
  maPlan: (drole, sess) => PLAN(sess, drole !== "mitarbeiter"),
  zwillingFiche: (drole) => h(ZwillingMaFiche, { maId: SELBST.id, welt: DATEN, profil: drole, kontenOverride: [] }),
  assistent: (drole, sess) => {
    const k = drole === "mitarbeiter" ? { drole: null, person: { name: ich(sess).name, maId: ich(sess).id } } : { drole, person: { name: drole === "chefin" ? "Gabi Chef" : "Dieter Dispo" } };
    const fr = drole === "mitarbeiter" ? MA_FRAGEN : BUERO_FRAGEN;
    return h("div", null, fr.map((f, i) => h("p", { key: i, "data-frage": String(i) }, lesbar(wissenStellen(f, k, WISSEN_WELT())))));
  },
};
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__zeigen = async (szene, karte, drole, sess) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ drole, maId: drole === "mitarbeiter" ? ich(sess).id : null }));
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel");
  w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  for (const wk of WEEKS) qc.setQueryData(["bestaetigung", wk.tag], {});
  let fehler = "";
  try { window.__root.render(h(QueryClientProvider, { client: qc }, h("div", { "data-anker": "szene" }, SZENEN[szene](drole, sess)))); } catch (e) { fehler = String(e && e.message); }
  await ruhe(); await ruhe();
  for (const d of w.querySelectorAll("details")) d.open = true;
  await ruhe();
  const s = w.querySelector('[data-anker="szene"]');
  return { html: w.innerHTML, text: w.innerText, laenge: s ? s.innerText.trim().length : 0, fehler, porte: window.__porte };
};
`;

// L'assemblage de _chromium.js#zusammensetzen, À L'IDENTIQUE, plus `import.meta.env` défini avec des adresses FACTICES : MaPlan,
// raccord7 et ZwillingMaAnsicht tirent src/supabase.js, qui lit import.meta.env.VITE_SUPABASE_* au chargement (sans cela : la
// scène lève « reading 'VITE_SUPABASE_URL_PRODUKTION' » et rien n'est monté). Aucune requête ne part : toute http(s) est coupée.
const ENV_FACTICE = JSON.stringify({ DEV: false, PROD: true, MODE: "production", VITE_SUPABASE_URL: "https://factice.invalid", VITE_SUPABASE_KEY: "factice",
  VITE_SUPABASE_URL_PRODUKTION: "https://factice.invalid", VITE_SUPABASE_KEY_PRODUKTION: "factice", VITE_SUPABASE_URL_STAGING: "", VITE_SUPABASE_KEY_STAGING: "" });
async function buendelnMitEnv(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".post-pose-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang, shimMissingExports: true,   // I164e
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env": ENV_FACTICE } },
      plugins: [paieBouchon(BOUCHONS), { name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } catch (e) {
    const grund = String((e && e.message) || e).split("\n").filter(Boolean).slice(0, 3).join(" ");
    return `window.__buendelFehler = ${JSON.stringify(grund)}; throw new Error(${JSON.stringify(grund)});`;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
async function vorbereiten(buehne) {
  const c = await chromiumOeffnen();
  if (!c.browser) return { grund: c.grund };
  return { browser: c.browser, skript: await buendelnMitEnv(buehne) };
}

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 16);
// (écran, profil, session) joués ; les écrans du MA aussi pour la session de l'homonyme
const FAELLE = [
  ["maZwilling", "mitarbeiter", "selbst"], ["maZwilling", "mitarbeiter", "homonym"],
  ["maPlan", "mitarbeiter", "selbst"], ["maPlan", "mitarbeiter", "homonym"],
  ["assistent", "mitarbeiter", "selbst"], ["assistent", "mitarbeiter", "homonym"],
  ["maPlan", "einsatzleiter", "selbst"], ["maPlan", "chefin", "selbst"],
  ["zwillingFiche", "einsatzleiter", "selbst"], ["zwillingFiche", "chefin", "selbst"],
  ["assistent", "einsatzleiter", "selbst"], ["assistent", "chefin", "selbst"],
];
const fallName = ([s, d, se]) => `${s}/${d}/${se}`;
const REGLAGE_NAMEN = Object.keys(R);
const JOSAN_NAMEN = ["prod", "an-nur-id", "an-abwesend", "an-beide"];

let b;
const ERG = { tz: process.env.TZ || "", uhr: UHR, mitKlausel: MIT_KLAUSEL, prodKlauseln: Object.keys(R.prod).length, anfragen: 0, pageerror: [], porte: null, faelle: {} };
beforeAll(async () => {
  b = await vorbereiten(BUEHNE);
  if (!b.browser) return;
  const page = await seite(b, { breite: 390, dunkel: false });
  ERG.ladeFehler = page.fehler.slice();
  await page.clock.setFixedTime(new Date(UHR));
  try {
    const lauf = async (karte, f, extra = "") => {
      const a0 = page.anfragen.length, e0 = page.fehler.length;
      const r = await page.evaluate(([s, k, d, se]) => window.__zeigen(s, k, d, se), [f[0], karte, f[1], f[2]]);
      ERG.anfragen += page.anfragen.length - a0;
      for (const x of page.fehler.slice(e0)) ERG.pageerror.push(`${fallName(f)}${extra} : ${x.slice(0, 160)}`);
      ERG.porte = r.porte;
      return r;
    };
    for (const f of FAELLE) {
      const z = (ERG.faelle[fallName(f)] = {});
      const ich = f[1] === "mitarbeiter" ? (f[2] === "homonym" ? HOMONYM.id : SELBST.id) : null;
      const regeln = f[1] === "mitarbeiter" ? ["paie", "motif", "ville", "autre", "kopie"] : ["paie", "motif", "kopie"];
      const mess = (r) => ({ sha: sha(r.html), laenge: r.laenge, fehler: r.fehler, verstoesse: verstoesse(r.text, r.html, { ich: ich || SELBST.id, regeln }), text: r.text.slice(0, 1500) });
      for (const rn of REGLAGE_NAMEN) z[rn] = mess(await lauf(R[rn], f));
      if (f[0] === "assistent") for (const rn of JOSAN_NAMEN) z[`${rn}+josan`] = mess(await lauf({ ...R[rn], ...JOSAN }, f, "+josan"));
    }
  } finally { await page.context().close(); }
}, 600000);
afterAll(async () => {
  if (b && b.browser) await b.browser.close();
  if (process.env.POST_POSE_AUS) fs.writeFileSync(process.env.POST_POSE_AUS, JSON.stringify(ERG, null, 1) + "\n");
});

const MA_FAELLE = FAELLE.filter((f) => f[1] === "mitarbeiter");
const v = (f, rn) => ERG.faelle[fallName(f)][rn];
const varianten = (f) => Object.keys(ERG.faelle[fallName(f)]);
// la clé « une » corrige sa règle : nur_id → l'autre personne ; abwesend → le motif. Les deux ensemble : tout.
const KORRIGIERT = { "an-nur-id": ["autre"], "an-abwesend": ["motif"], "an-beide": ["paie", "motif", "ville", "autre", "kopie"] };

describe("C2-ALLUMAGE-POST-POSE · fix:ma_nur_id_1219 et fix:assistent_ma_abwesend_1219 sur la carte PROD exacte (Chromium)", () => {
  it("la carte PROD exacte : 33 clés V2 éteintes, seules les 4 V2 de la COORD « an », raccord7 « an », les 2 clés absentes", () => {
    const k = prodKarte();
    expect(ETEINTES.length).toBe(33);
    for (const x of ETEINTES) if (!V2_AN_PROD.includes(x)) expect(k[x], x).toBeUndefined();
    const v2an = Object.keys(k).filter((x) => /^(concept|fix):v2_/.test(x)).sort();
    expect(v2an).toEqual([...V2_AN_PROD].sort());
    expect(k["zwilling:raccord_7_1213"]).toBe("an");
    expect(k[MA_NUR_ID]).toBeUndefined();
    expect(k[MA_ABWESEND]).toBeUndefined();
  });
  it("la scène s'assemble ; porte A61 remplie : faul est une fonction (et hatRecht, meineProfile)", () => {
    expect(b.browser, b.grund).toBeTruthy();
    expect(b.skript).not.toMatch(/__buendelFehler/);
    expect(ERG.ladeFehler).toEqual([]);
    expect(ERG.porte).toEqual({ faul: "function", hatRecht: "function", meineProfile: "function" });
  });
  it("aucune requête réseau, aucune erreur de page, aucun rendu en échec", () => {
    expect(ERG.anfragen).toBe(0);
    expect(ERG.pageerror).toEqual([]);
    for (const f of FAELLE) for (const rn of varianten(f)) expect(v(f, rn).fehler, `${fallName(f)} ${rn}`).toBe("");
  });
  it("écran monté et NON vide, pour chaque profil et chaque réglage (session de l'homonyme comprise)", () => {
    for (const f of FAELLE) for (const rn of varianten(f)) expect(v(f, rn).laenge, `${fallName(f)} ${rn}`).toBeGreaterThan(20);
  });
  it("AUS = l'octet : absente, \"aus\", \"AUS\", \"\" et false rendent exactement la page PROD (12 cas × 5)", () => {
    for (const f of FAELLE) for (const rn of ["aus-absent", "aus-aus", "aus-AUS", "aus-vide", "aus-false"]) expect(v(f, rn).sha, `${fallName(f)} ${rn}`).toBe(v(f, "prod").sha);
  });
  it("AUS = l'octet de la tête nue (referenz-basis.json, relevée sans les deux branches)", () => {
    const jetzt = Object.fromEntries(FAELLE.map((f) => [fallName(f), v(f, "prod").sha]));
    const tz = process.env.TZ || "";
    if (!MIT_KLAUSEL) {
      if (process.env.POST_POSE_REFERENZ === "schreiben") {
        const alt = fs.existsSync(REF_DATEI) ? JSON.parse(fs.readFileSync(REF_DATEI, "utf8")) : { uhr: UHR, sha: {} };
        fs.writeFileSync(REF_DATEI, JSON.stringify({ uhr: UHR, sha: { ...alt.sha, [tz]: jetzt } }, null, 1) + "\n");
      }
      return;
    }
    const ref = JSON.parse(fs.readFileSync(REF_DATEI, "utf8")).sha[tz];
    expect(ref, `référence relevée pour TZ=${tz}`).toBeTruthy();
    expect(jetzt).toEqual(ref);
  });
  // I164e : depuis d95023367a (C1, I150e/01, 19.12 07:49), fix:assistent_ma_abwesend_1219 vaut pour TOUS les profils (« abwesend »
  // seulement, jamais le motif, règle du Chef) : l'assistant de la Disposition et de la GF change sous cette clé — et seulement
  // ainsi : le motif que la page AUS montre disparaît, la réponse reste non vide. Les autres écrans et nur_id : l'octet AUS.
  const abwesendBuero = (f, rn, sfx = "") => {
    expect(v(f, "prod" + sfx).verstoesse.motif, `${fallName(f)} prod${sfx} : le motif est visible à AUS (sinon la clé ne prouve rien)`).toBeTruthy();
    expect(v(f, rn).verstoesse.motif, `${fallName(f)} ${rn} : aucun motif`).toBeUndefined();
    expect(v(f, rn).laenge, `${fallName(f)} ${rn} : réponse non vide`).toBeGreaterThan(20);
  };
  it("Disposition et GF : chaque clé AN = la page AUS, à l'octet (nur_id ne touche que le compte Mitarbeiter ; abwesend : l'assistant de tous les profils, motif ôté)", () => {
    for (const f of FAELLE.filter((x) => x[1] !== "mitarbeiter")) for (const rn of ["an-nur-id", "an-abwesend", "an-beide"]) {
      // seule exception attendue : la vue empruntée de MaPlan suit le plan du Mitarbeiter regardé (nur_id), sans rien montrer de plus
      if (f[0] === "maPlan" && rn !== "an-abwesend") { expect(v(f, rn).laenge).toBeGreaterThan(20); continue; }
      if (f[0] === "assistent" && rn !== "an-nur-id" && MIT_ABWESEND) { abwesendBuero(f, rn); continue; }
      expect(v(f, rn).sha, `${fallName(f)} ${rn}`).toBe(v(f, "prod").sha);
    }
    for (const f of FAELLE.filter((x) => x[0] === "assistent" && x[1] !== "mitarbeiter")) for (const rn of ["an-nur-id", "an-abwesend", "an-beide"]) {
      if (rn !== "an-nur-id" && MIT_ABWESEND) { abwesendBuero(f, `${rn}+josan`, "+josan"); continue; }
      expect(v(f, `${rn}+josan`).sha).toBe(v(f, "prod+josan").sha);
    }
  });
  it("Disposition et GF : 0 montant, 0 bandeau Kopie, sous chaque réglage", () => {
    for (const f of FAELLE.filter((x) => x[1] !== "mitarbeiter")) for (const rn of varianten(f)) {
      const { paie, kopie } = v(f, rn).verstoesse;
      expect({ paie, kopie }, `${fallName(f)} ${rn}`).toEqual({ paie: undefined, kopie: undefined });
    }
  });
  it("MA (Anna et l'homonyme) · les deux clés AN : 0 motif, 0 montant, 0 ville, personne d'autre, 0 Kopie — sur chaque écran", () => {
    if (!MIT_KLAUSEL) return;   // tête nue (relevé de la référence AUS) : les deux clés n'y existent pas
    for (const f of MA_FAELLE) {
      if (!MIT_ABWESEND) { for (const sfx of f[0] === "assistent" ? ["", "+josan"] : [""]) { expect(v(f, "an-beide" + sfx).verstoesse.autre, `${fallName(f)} an-beide${sfx}`).toBeUndefined(); expect(v(f, "an-beide" + sfx).sha, `${fallName(f)} an-beide${sfx} = an-nur-id`).toBe(v(f, "an-nur-id" + sfx).sha); } continue; }
      expect(v(f, "an-beide").verstoesse, `${fallName(f)} an-beide`).toEqual({});
      if (f[0] === "assistent") expect(v(f, "an-beide+josan").verstoesse, `${fallName(f)} an-beide+josan`).toEqual({});
    }
  });
  it("MA · chaque clé seule corrige SA règle sans en casser une autre (aucune violation nouvelle par rapport à PROD)", () => {
    if (!MIT_KLAUSEL) return;   // tête nue (relevé de la référence AUS) : les deux clés n'y existent pas
    for (const f of MA_FAELLE) for (const rn of ["an-nur-id", "an-abwesend"]) for (const suffix of f[0] === "assistent" ? ["", "+josan"] : [""]) {
      const an = v(f, rn + suffix).verstoesse, prod = v(f, "prod" + suffix).verstoesse;
      if (rn === "an-abwesend" && !MIT_ABWESEND) { expect(v(f, rn + suffix).sha, `${fallName(f)} ${rn}${suffix} = PROD (clé absente de l'arbre)`).toBe(v(f, "prod" + suffix).sha); continue; }
      for (const r of KORRIGIERT[rn]) expect(an[r], `${fallName(f)} ${rn}${suffix} : ${r}`).toBeUndefined();
      for (const [r, liste] of Object.entries(an)) for (const x of liste) expect(prod[r] || [], `${fallName(f)} ${rn}${suffix} nouveau ${r}`).toContain(x);
    }
  });
  it("MA · l'homonyme ne voit jamais l'autre fiche sous nur_id (ni Anna la case de l'homonyme), et chacun voit encore sa page", () => {
    if (!MIT_KLAUSEL) return;   // tête nue (relevé de la référence AUS) : les deux clés n'y existent pas
    for (const f of MA_FAELLE) for (const rn of ["an-nur-id", "an-beide"]) expect(v(f, rn).verstoesse.autre, `${fallName(f)} ${rn}`).toBeUndefined();
    // Anna voit toujours SA Schicht (Baustelle Nord) sur le plan et dans l'assistant
    for (const s of ["maPlan", "assistent"]) expect(v([s, "mitarbeiter", "selbst"], "an-beide").text, s).toMatch(/Baustelle Nord/);
  });
});
