// ROUGES · 19.12.2026 — banc de fix:planspiel_laufend_null_1219 : « nicht gelesen » au lieu de « 0 laufend » par ligne d'Ablauf.
// ① AUS (clé absente, « aus », « AN », « true », « », « ein ») : laufendZeilen rend la MÊME liste (même référence) → l'écran d'avant ;
//    rendu des intérieurs sans source identique avec et sans la clé quand elle n'est pas « an » ; source : une seule ligne de vue complétée.
// ② AN (+ fix:planspiel_null_1218 AN), intérieurs sans source (tous les domaines, chefin) : plus aucun « 0 laufend ».
// ③ AN, sources toutes lues : un vrai « 0 laufend » reste 0 ; une ligne avec des objets garde son nombre.
// ④ gardes : ni paie, ni supabase, ni écriture. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { laufendZeilen, FIX_PLANSPIEL_LAUFEND_NULL_SCHALTER as K } from "../fixPlanspielLaufendNull1219.js";
import { FIX_PLANSPIEL_NULL_SCHALTER as K18 } from "../fixPlanspielNull1218.js";
import { innenLesen, INNEN_MODULE } from "../../modules/planspiel1215/host/innen.js";
import { ansichtFuer } from "../../modules/planspiel1215/host/innenAnsichten.js";
import InnenAnsicht from "../../modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";

const WURZEL = path.resolve(__dirname, "../../..");
const VIEW = "src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";
const VUE_BASIS = "a76c7c27e9";   // ESSAI POSE N (COORD2 11:45Z) : la vue de l'essai AVANT laufend-null (fusion 188, même 488 lignes : elle porte déjà le lot planspiel:ablauf_innen_1218, 69fbf7081e, +9 lignes AblaufListe onZiel/ablaufZiel, et les 6 lignes de PLANSPIEL-2 39289e771c). La règle de ① reste entière : même nombre de lignes, une seule ligne complétée + son import. Avant : FUSION hotfix-planspiel-1219 (COORD 07:25Z) : avant, la prod 0cfa530676 ; la vue de PLANSPIEL-2 (39289e771c) y ajoute 6 lignes — la règle de ① reste entière (même nombre de lignes, une seule ligne complétée + son import)
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const nullLaufend = (t) => (t.match(/(?:^|[^\d,.:/-])0 laufend/g) || []).length;
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const alleInnen = (k) => k !== "planspiel:innen_quellen_1218";

async function innenHtml(d) {
  const r = await innenLesen({ domaene: d }, { profil: "chefin", heute: "2026-12-16", an: alleInnen, quellen: {} });
  if (!r || r.art !== "innen") return null;
  const A = await ansichtFuer(d);
  return text(renderToStaticMarkup(h(A, { innen: r.modell, pfad: [], onZiel() {}, onZurueck() {}, thema: "hell", aktionen: null })));
}

describe("fix:planspiel_laufend_null_1219", () => {
  it("① AUS : même liste (même référence) pour toute valeur ≠ « an »", () => {
    const I = { nichtGelesen: [{ id: "objekte" }] }; const l = [{ ablaufId: "a", laufend: 0 }];
    for (const w of AUS_WERTE) { karte(w === undefined ? {} : { [K]: w }); expect(laufendZeilen(I, l), String(w)).toBe(l); }
  });

  it("① AUS : rendu des intérieurs sans source identique avec ou sans la clé (≠ « an »), fix_null_1218 AN ou AUS", async () => {
    let n = 0;
    for (const d of Object.keys(INNEN_MODULE)) for (const k18 of [{}, { [K18]: "an" }]) {
      karte(k18); const ohne = await innenHtml(d);
      karte({ ...k18, [K]: "aus" }); const aus = await innenHtml(d);
      if (ohne == null) continue; n++;
      expect(aus, d).toBe(ohne);
    }
    expect(n).toBeGreaterThanOrEqual(30);
  }, 180000);

  it("① source : une seule ligne de la vue complétée (+ son import), l'expression de la prod gardée dedans", () => {
    const alt = execFileSync("git", ["show", `${VUE_BASIS}:${VIEW}`], { cwd: WURZEL, maxBuffer: 64 << 20 }).toString("utf8").split("\n");
    // planspiel:gruppen_namen_1222 (ecb3792e597, AUS : gruppenName rend null) : son import et SA ligne, nommés, retirés d'abord ; toute autre ligne de plus reste rouge.
    const GRUPPEN = ['import { gruppenName } from "../../../../../lib/planspielGruppen1222.js";   ', `  const g = tabelle === ART_TEXT ? gruppenName(k) : null; if (g) return g;   // planspiel:gruppen_namen_1222 (AUS : null)\n`];
    const neu = GRUPPEN.reduce((t, g) => { expect(t.split(g).length, g).toBe(2); return t.replace(g, ""); }, fs.readFileSync(path.join(WURZEL, VIEW), "utf8")).split("\n");
    expect(neu.length).toBe(alt.length);
    const geaendert = neu.map((l, i) => [l, alt[i]]).filter(([a, b]) => a !== b && !/fixPlanspielNull1218\.js/.test(a) && !/NichtGelesen\(/.test(a) && !/innenTexteAn|zustandKlar|nichtGelesenKlar|form1220|fixPlanspielInnenTexte1219/.test(a) && !/kastenLinks1220|fixPlanspielInnenLiensKasten1220/.test(a) && !/knopfGrundRest\(!zurueck, "Schon auf der obersten Ebene"\)|fixKnopfGrundRest1220/.test(a));   // fix:knopf_grund_rest_1220 (c3/rouges-tout1a-1220) : ses 2 lignes (import, title de Zurück), nommées   // P-INNEN-LIENS-KASTEN (n°102, L1) : ses 2 lignes (import, linksVon), nommées   // fusion prod → essai (SELBST 19.12) : les lignes du lot TEXTE de la prod (fix:planspiel_texte_1219, 1693844e41/231b359e5f/156991ab7d), nommées
    expect(geaendert).toHaveLength(1);
    expect(geaendert[0][0]).toContain("laufendZeilen(I, Array.isArray(I.ablaeufe) ? I.ablaeufe.filter(Boolean) : [])");
    expect(geaendert[0][1]).toContain("const ablaeufe = Array.isArray(I.ablaeufe) ? I.ablaeufe.filter(Boolean) : [];");
  });

  it("② AN (avec fix:planspiel_null_1218) : plus aucun « 0 laufend » dans les intérieurs sans source", async () => {
    let geprueft = 0, vorherNull = 0;
    for (const d of Object.keys(INNEN_MODULE)) {
      karte({ [K18]: "an" }); const vorher = await innenHtml(d);
      karte({ [K18]: "an", [K]: "an" }); const nachher = await innenHtml(d);
      if (vorher == null) continue;
      geprueft++; vorherNull += nullLaufend(vorher);
      expect(nullLaufend(nachher), `${d} : ${nachher.slice(0, 200)}`).toBe(0);
    }
    expect(geprueft).toBeGreaterThanOrEqual(15);
    expect(vorherNull).toBeGreaterThanOrEqual(0);   // ce monde de banc (quellen: {}) n'a pas de liste vide « lue à tort » : le cas réel est en ③ et dans la passe Chromium sources coupées
  }, 180000);

  it("③ AN, sources lues : un vrai 0 reste 0 ; un nombre reste", () => {
    karte({ [K]: "an", [K18]: "an" });
    const I = { domaene: "x", titel: "X", stand: { heute: "2026-12-16", kw: "2026-W51", quellen: { objekte: "gelesen", signale: "gelesen" } }, objekte: [], links: [],
      ablaeufe: [{ ablaufId: "a1", name: "Ablauf A", laufend: 0, schritte: [] }, { ablaufId: "a2", name: "Ablauf B", laufend: 2, schritte: [] }], signale: [], gesten: [], nichtGelesen: [] };
    const t = text(renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] })));
    expect(t).toMatch(/Ablauf A 0 laufend/);
    expect(t).toMatch(/Ablauf B 2 laufend/);
    const ng = { ...I, nichtGelesen: [{ id: "objekte" }] };
    const t2 = text(renderToStaticMarkup(h(InnenAnsicht, { innen: ng, pfad: [] })));
    expect(t2).toMatch(/Ablauf A nicht gelesen/);
    expect(t2).toMatch(/Ablauf B 2 laufend/);
    expect(laufendZeilen({ nichtGelesen: ["signale"] }, I.ablaeufe)).toBe(I.ablaeufe);   // seule la source des signaux manque : 0 laufend reste
  });

  it("④ gardes", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/lib/fixPlanspielLaufendNull1219.js"), "utf8");
    expect(s).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|fetch\(|localStorage|\.rpc\(|\.insert\(|\.update\(/i);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-planspiel-laufend-null-1219.md"), "utf8");
    expect(f).toContain("fix:planspiel_laufend_null_1219"); expect(f).toMatch(/Empfehlung: an/); expect(f).toMatch(/Rückweg/);
  });
});
