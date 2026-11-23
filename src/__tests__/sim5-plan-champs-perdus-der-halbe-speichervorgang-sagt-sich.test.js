// ============================================================
//  SIM5 · ABW-PLAN-CHAMPS-PERDUS-01, VOLET App.jsx — LE DEMI-
//  ENREGISTREMENT QUI NE SE DIT PAS. (Campagne SIM5, ligne O1, la coque.)
//
//  CE QUE PROPRIETAIRE A VU : une semaine « confirmée sans erreur », vide après
//  rechargement. Pas une erreur, pas un conflit : un SILENCE. Six cycles
//  sur sept n'avaient même pas envoyé leur `plan_woche_schreiben`
//  (evidence/S027-six-fix-final).
//
//  LA CAUSE EST FERMÉE DE L'AUTRE CÔTÉ, PAS ICI. O3 a corrigé sa porte
//  (`src/data/repositories/planung.js`) : quand le Schnellspeicher (KV) et
//  les tables ne sont PAS rapprochés, `writeWeekZusammengefuehrt` ne rend
//  plus un succès propre — elle rend `hinweise: ["kv_kopie_misslungen"]`.
//  ET PERSONNE NE LE MONTRE. L'écran lit déjà `r.woche` (clause W5 ①) et
//  `r.konflikte` (clause W5 ②) ; il ignorait `r.hinweise`. Une semaine
//  enregistrée À MOITIÉ se lisait donc encore comme une semaine
//  enregistrée — exactement le symptôme.
//
//  C'EST LA MÊME FAMILLE QUE TOUT LE LOT X04 : non pas un acte sans garde,
//  mais une VÉRITÉ QUE L'ÉCRAN TAIT. Le remède est le même que celui de la
//  maison, à deux lignes de là : `aufFehler` de cette MÊME porte dit déjà
//  son refus par un toast de gravité « err ». Un demi-enregistrement n'est
//  pas moins grave qu'un non-enregistrement : il prend le même chemin.
//
//  ⚠ CE QUE CE BANC NE PROUVE PAS, ET C'EST ÉCRIT POUR QUE PERSONNE NE S'Y
//  TROMPE : le côté qui PRODUIT le code n'est pas encore dans la base de la
//  campagne. `kv_kopie_misslungen` ne vit aujourd'hui que sur
//  `origin/sim5/korrektur-o3`. Ce banc mesure donc MON volet et lui seul —
//  « quand le compte rendu dit que la copie a manqué, l'écran le dit » —
//  et il est vrai avant comme après la refonte d'O3. L'écart n'est clos de
//  bout en bout que quand l'intégration a fondu la porte d'O3.
//
//  ET LE PIÈGE DU VERT À VIDE EST FERMÉ : le banc n'épingle pas seulement
//  le texte, il EXÉCUTE les deux fonctions tirées de la source, avec `tt` et
//  `logEreignis` en doublure. Une fonction vide ne passe pas.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { bisNaechsteFunktion } from "./_fenster.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const APP = SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Le corps d'une fonction de module, de sa tête à la prochaine déclaration
 *  au bord gauche. La borne se dérive du TEXTE (chantier des fenêtres,
 *  17.10) — jamais d'un nombre de caractères. */
const corps = (nom) => {
  const i = APP.search(new RegExp("\\n(?:async )?function " + nom + "\\("));
  return i < 0 ? "" : bisNaechsteFunktion(APP, i + 1);
};

/** Le rappel `schreiben` de la file du plan, visé par son contenu. */
const PORTE = (() => {
  const a = "const r=await planungRepository.writeWeekZusammengefuehrt(tag,w);";
  const i = APP.indexOf(a);
  if (i < 0) return "";
  const j = APP.indexOf("vormerken:", i);
  return j < 0 ? APP.slice(i) : APP.slice(i, j);
})();

/** Les deux fonctions, TIRÉES DE LA SOURCE et exécutées pour de vrai. */
const FABRIK = (() => {
  const a = corps("planHinweisSatz");
  const b = corps("planHinweiseMelden");
  if (!a || !b) return null;
  try {
    return new Function("tt", "logEreignis",
      `${a}\n${b}\nreturn { planHinweisSatz, planHinweiseMelden };`);
  } catch { return null; }
})();

/** Un monde de doublure : `tt` rend sa clef, `logEreignis` note et résout. */
const welt = () => {
  const toasts = [];
  const verlauf = [];
  const api = FABRIK((s) => String(s), (e) => { verlauf.push(e); return Promise.resolve(); });
  return { ...api, toasts, verlauf, toast: (m, g) => toasts.push({ m, g }) };
};

describe("SIM5 · ABW-PLAN-CHAMPS-PERDUS-01 — le demi-enregistrement se dit", () => {
  // ---------------------------------------------------------- ①
  describe("① la porte du plan LIT le compte rendu en entier", () => {
    it("le rappel `schreiben` existe et il est bien celui de la porte fusionnante", () => {
      expect(PORTE).not.toBe("");
      expect(PORTE).toContain("setData(");
      expect(PORTE).toContain("setPlanKonflikte(");
    });
    it("② de la clause W5 n'a pas bougé : les conflits vont toujours à l'écran", () => {
      expect(PORTE).toContain("r&&r.konflikte&&r.konflikte.length?{tag,liste:r.konflikte}:null");
    });
    it("et il lit DÉSORMAIS `r.hinweise` — le champ que personne ne montrait", () => {
      expect(PORTE).toMatch(/r\.hinweise/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② UN SEUL rapporteur, appelé avant le `return`", () => {
    it("le rappel passe par `planHinweiseMelden`, avec le tag et le toast", () => {
      expect(PORTE).toContain("planHinweiseMelden(r&&r.hinweise,tag,toast);planSchreibGemeldet(tag,null,r);return r;");   // n°1051 (23.11) : 3bda760fb0 (n°1021) ajoute le témoin planSchreibGemeldet (n'écrit rien) entre le rapporteur et le return
    });
    it("et l'écran ne REFAIT pas le jugement : il ne cite le code que pour le dire", () => {
      const sites = APP.split("kv_kopie_misslungen").length - 1;
      expect(sites, "le code n'est nommé qu'à UN endroit dans App.jsx").toBe(1);
      expect(corps("planHinweisSatz")).toContain("kv_kopie_misslungen");
    });
    it("aucune seconde liste : App.jsx ne reconstruit ni `_kvOffen` ni la comparaison KV/tables", () => {
      expect(APP).not.toMatch(/_kvOffen/);
      expect(APP).not.toMatch(/kvHinweise/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ les deux fonctions EXISTENT et ne sont pas vides (pas de vert à vide)", () => {
    it("`planHinweisSatz` et `planHinweiseMelden` se tirent de la source et se chargent", () => {
      expect(corps("planHinweisSatz")).not.toBe("");
      expect(corps("planHinweiseMelden")).not.toBe("");
      expect(FABRIK).not.toBeNull();
    });
    it("elles vivent au BORD GAUCHE du module, pas dans le composant", () => {
      expect(APP).toMatch(/\nfunction planHinweisSatz\(/);
      expect(APP).toMatch(/\nfunction planHinweiseMelden\(/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ CE QUI SE PASSE VRAIMENT quand la copie a manqué", () => {
    it("un compte rendu propre ne dit RIEN — ni toast, ni trace", () => {
      const w = welt();
      expect(w.planHinweiseMelden([], "2026-11-02", w.toast)).toEqual([]);
      expect(w.toasts).toHaveLength(0);
      expect(w.verlauf).toHaveLength(0);
    });
    it("un compte rendu VIDE ou absent ne lève pas — jamais une exception à l'enregistrement", () => {
      const w = welt();
      expect(() => w.planHinweiseMelden(undefined, "2026-11-02", w.toast)).not.toThrow();
      expect(() => w.planHinweiseMelden(null, "2026-11-02", undefined)).not.toThrow();
      expect(() => w.planHinweiseMelden("kv_kopie_misslungen", "2026-11-02", w.toast)).not.toThrow();
      expect(w.toasts).toHaveLength(0);
    });
    it("`kv_kopie_misslungen` parle, et avec la gravité d'une perte — « err », comme `aufFehler`", () => {
      const w = welt();
      w.planHinweiseMelden(["kv_kopie_misslungen"], "2026-11-02", w.toast);
      expect(w.toasts).toHaveLength(1);
      expect(w.toasts[0].g, "un demi-enregistrement n'est pas un « warn »").toBe("err");
      expect(w.toasts[0].m.length, "la phrase n'est pas un code jeté à l'écran").toBeGreaterThan(20);
      expect(w.toasts[0].m).not.toMatch(/kv_kopie_misslungen/);
    });
    it("et elle laisse une TRACE, parce qu'un toast s'efface et qu'une semaine à moitié écrite reste", () => {
      const w = welt();
      w.planHinweiseMelden(["kv_kopie_misslungen"], "2026-11-02", w.toast);
      expect(w.verlauf).toHaveLength(1);
      expect(w.verlauf[0].domaene).toBe("plan");
      expect(w.verlauf[0].ref).toBe("2026-11-02");
      expect(JSON.stringify(w.verlauf[0])).toMatch(/kv_kopie_misslungen/);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ UN CODE INCONNU N'EST PAS AVALÉ", () => {
    it("un code que cette version ne connaît pas se dit quand même, AVEC son code", () => {
      const w = welt();
      w.planHinweiseMelden(["tabellen_haelfte_offen"], "2026-11-02", w.toast);
      expect(w.toasts, "le silence sur l'inconnu est précisément l'écart de ce lot").toHaveLength(1);
      expect(w.toasts[0].g).toBe("err");
      expect(w.toasts[0].m).toMatch(/tabellen_haelfte_offen/);
    });
    it("la phrase connue passe par le dictionnaire, la partie fixe de l'inconnue aussi", () => {
      const vus = [];
      const api = FABRIK((s) => { vus.push(s); return String(s); }, () => Promise.resolve());
      api.planHinweisSatz("kv_kopie_misslungen");
      api.planHinweisSatz("was_auch_immer");
      expect(vus.length).toBeGreaterThanOrEqual(2);
      for (const s of vus) expect(s, "une clef de dictionnaire n'est pas un code machine").not.toMatch(/^[a-z_]+$/);
    });
  });

  // ---------------------------------------------------------- ⑥
  describe("⑥ deux fois le même avis ne crie pas deux fois", () => {
    it("le même code répété ne fait qu'un toast et qu'une trace", () => {
      const w = welt();
      w.planHinweiseMelden(["kv_kopie_misslungen", "kv_kopie_misslungen"], "2026-11-02", w.toast);
      expect(w.toasts).toHaveLength(1);
      expect(w.verlauf).toHaveLength(1);
    });
    it("deux codes DIFFÉRENTS se disent tous les deux", () => {
      const w = welt();
      const rendu = w.planHinweiseMelden(["kv_kopie_misslungen", "", null, "anderes"], "2026-11-02", w.toast);
      expect(rendu).toEqual(["kv_kopie_misslungen", "anderes"]);
      expect(w.toasts).toHaveLength(1);
      expect(w.toasts[0].m).toMatch(/anderes/);
      expect(w.verlauf).toHaveLength(2);
    });
  });
});
