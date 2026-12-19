// ============================================================
//  V10 · BLOC BE : LA SESSION PERDUE AU MILIEU D UN LOT NE SE LIT PLUS COMME
//  UN MENU INCOMPLET, ET LE MASTER-SCHALTER OCCUPE N EST PLUS UN REFUS.
//
//  CE QUE LE TOUR 5 A MESURE (24.09.2026, paquet index-Bc8aVToH, registre
//  BEWEIS-BE-master.jsonl, lignes 2026-09-24T02:28:20Z ; rapport
//  VT2609-RZ-master-rz-be-master.json du commit 94123557). Le master ouvre sa
//  session (62 entrees de menu, System-Health trouvee par `data-view`), joue
//  trois ancres, puis le rechargement de master-journal-leeren tombe sur le
//  formulaire de connexion ; `anfang` ne passe qu une fois, et les 26 ancres
//  suivantes ecrivent « entree absente du groupe » sur une page sans aucun
//  en-tete de groupe (`navi_gruppe_fehlt_system: []`). Avant cela, deux
//  ancres rendaient BLOCKED « ferme : sans motif affiche » sur des boutons
//  que `busy6` tenait fermes (DiagnoseView.jsx l.788, l.890, l.926).
//
//  CE QUE CE BANC TIENT, SANS NAVIGATEUR ET SANS RESEAU.
//   ① `sitzungsLage` nomme l ecran par la grille de la page de garde et ne
//     rend du magasin que la cle, l echeance et deux booleens ;
//   ② `sitzungNachholen` ne touche a rien quand la maison est la ; sur le
//     formulaire, une releve ratee se DIT, et la page n en tente pas une
//     seconde ;
//   ③ `nachDemNeuladen` rend `blockiert` (donc BLOCKED) quand le rechargement
//     tombe sur le formulaire, et attend l ecran par element ;
//   ④ le monteur releve la session AVANT chaque ancre, et les quinze
//     recettes montees sont a jour ;
//   ⑤ les quatre lots master lisent ce qui revient apres un rechargement
//     (plus aucune attente aveugle de 90 s), et une session tombee y vaut
//     BLOCKED ;
//   ⑥ le MASTER-SCHALTER attend un bouton occupe (240 s) au lieu de le
//     prendre pour un refus ;
//   ⑦ master-passwort-reset ne rapatrie plus le mot de passe temporaire dans
//     Node (REZEPTE §1.3) : il est scelle et compare DANS la page.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sitzungsLage, sitzungNachholen, nachDemNeuladen } from "../../scripts/v10/schirm/proben/_vt2609-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const PROBEN = join(RACINE, "scripts", "v10", "schirm", "proben");
const lies = (...t) => readFileSync(join(RACINE, ...t), "utf8");

// Une lecture brute de `schirmLesen` (gemeinsam.mjs), telle que la page la rend.
const LEER = { seitenleiste: false, maApp: false, maOhneAkte: false, profilwahl: false, anmeldeformular: false,
  neuesPasswort: false, keinZugang: false, keinNetz: false, titel: "JOSAN COCKPIT WIRD GELADEN" };
const FORMULAR = { ...LEER, anmeldeformular: true, titel: "JOSAN COCKPIT · Anmelden" };
const LEISTE = { ...LEER, seitenleiste: true, titel: "Guten Morgen" };
const MAGAZIN = { cle: "sb-essai-auth-token", jeton_da: true, echeance: "2026-09-24T03:22:00.000Z", perime_a_l_heure_vraie: false, relevable: true, uhr: null };

/** Une page factice : `schirmLesen` passe la liste des phrases de l impasse
 *  (un tableau) en argument, la lecture du magasin n en passe aucun. */
function seite(folge) {
  let i = 0;
  return {
    evaluate: async (_fn, arg) => {
      if (Array.isArray(arg)) { const v = folge[Math.min(i, folge.length - 1)]; i++; return v; }
      return MAGAZIN;
    },
  };
}
const o = () => { const mesures = []; return { mesures, mesure: (k, v) => mesures.push([k, v]), ok: () => {}, attendre: (ms) => new Promise((r) => setTimeout(r, ms)) }; };

describe("① sitzungsLage", () => {
  it("nomme la barre laterale et le formulaire par la grille de la page de garde", async () => {
    expect((await sitzungsLage(seite([LEISTE]))).zustand).toBe("angemeldet");
    expect((await sitzungsLage(seite([FORMULAR]))).zustand).toBe("anmeldeformular");
  });
  it("ne rend du magasin que la cle, l echeance et des booleens — jamais un jeton", async () => {
    const l = await sitzungsLage(seite([FORMULAR]));
    expect(Object.keys(l.magazin).sort()).toEqual(["cle", "echeance", "jeton_da", "perime_a_l_heure_vraie", "relevable", "uhr"]);
    const quelle = lies("scripts", "v10", "schirm", "proben", "_vt2609-gemeinsam.mjs");
    const koerper = quelle.slice(quelle.indexOf("export async function sitzungsLage"), quelle.indexOf("export async function sitzungNachholen"));
    expect(koerper).not.toMatch(/access_token\s*[,}]/);
    expect(koerper).not.toMatch(/refresh_token\s*[,}]/);
  });
});

describe("② sitzungNachholen", () => {
  it("la maison est la : rien a relever, rien de tente", async () => {
    const r = await sitzungNachholen(seite([LEISTE]), o(), { wo: "essai" });
    expect(r).toEqual({ noetig: false, zustand: "angemeldet" });
  });
  it("formulaire sans carte de campagne : la releve ratee se dit, et la page n en tente pas une seconde", async () => {
    const p = seite([FORMULAR]);
    const oo = o();
    const r1 = await sitzungNachholen(p, oo, { wo: "anker-a" });
    expect(r1.noetig).toBe(true);
    expect(r1.lebt).toBe(false);
    expect(r1.zweite_chance.versucht).toBe(false);
    expect(r1.grund).toMatch(/seconde chance/);
    expect(r1.vorher.zustand).toBe("anmeldeformular");
    expect(oo.mesures.map(([k]) => k)).toContain("sitzung_nachgeholt_1_anker_a");
    const t0 = Date.now();
    const r2 = await sitzungNachholen(p, oo, { wo: "anker-b" });
    expect(Date.now() - t0).toBeLessThan(500);
    expect(r2.wiederholt).toBe(true);
    expect(r2.grund).toMatch(/aucune nouvelle tentative/);
    expect(r2.grund).toMatch(/anker-a/);
  });
});

describe("③ nachDemNeuladen", () => {
  it("le formulaire apres un rechargement est un BLOCKED qui nomme la session", async () => {
    const r = await nachDemNeuladen(seite([LEER, LEER, FORMULAR]), o(), { sekunden: 10 });
    expect(r.ok).toBe(false);
    expect(r.blockiert).toBe(true);
    expect(r.sitzung_verloren).toBe(true);
    expect(r.grund).toMatch(/FORMULAIRE DE CONNEXION/);
  });
  it("une page lente puis la barre : ok, par element", async () => {
    const r = await nachDemNeuladen(seite([LEER, LEER, LEISTE]), o(), { sekunden: 10 });
    expect(r.ok).toBe(true);
    expect(r.wo).toBe("angemeldet");
  });
  it("rien ne vient : un motif qui cite l ecran, sans `blockiert`", async () => {
    const r = await nachDemNeuladen(seite([LEER]), o(), { sekunden: 1 });
    expect(r.ok).toBe(false);
    expect(r.blockiert).toBeUndefined();
    expect(r.grund).toMatch(/WIRD GELADEN/);
  });
});

describe("④ le monteur releve la session avant chaque ancre", () => {
  const monteur = lies("scripts", "v10", "kampagne", "be-montieren.mjs");
  it("le gabarit appelle sitzungNachholen avant la fonction de l ancre, et une releve ratee rend BLOCKED", () => {
    const i = monteur.indexOf("sitzungNachholen(page, o, { wo: anker })");
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(monteur.indexOf("await f(page, o, g)"));
    expect(monteur).toMatch(/gesteErgebnis\(o, g, "BLOCKED", \{ sitzung: wach \}/);
  });
  it("les quinze recettes montees portent la meme garde (elles se regenerent)", () => {
    const recettes = readdirSync(PROBEN).filter((f) => /^rz-be-.+\.schirm\.mjs$/.test(f));
    expect(recettes.length).toBe(15);
    for (const f of recettes) {
      const t = readFileSync(join(PROBEN, f), "utf8");
      expect(t, f).toContain('import { anfang, sitzungNachholen } from "./_vt2609-gemeinsam.mjs"');
      expect(t, f).toContain("sitzungNachholen(page, o, { wo: anker })");
    }
  });
});

describe("⑤ les lots master lisent ce qui revient apres un rechargement", () => {
  const lot = (n) => lies("scripts", "v10", "schirm", "proben", "be", `master-${n}.mjs`);
  it("plus aucune attente aveugle de la barre ou de « Profil wählen »", () => {
    for (const n of [1, 2, 3, 4]) {
      const t = lot(n);
      expect(t, `master-${n}`).toContain("nachDemNeuladen(page, o)");
      expect(t, `master-${n}`).not.toMatch(/90 s apres le rechargement"/);
      expect(t, `master-${n}`).not.toMatch(/aucune barre laterale apres le rechargement"/);
    }
  });
  it("une session tombee au rechargement vaut BLOCKED (ladeStatut), jamais FAIL", () => {
    for (const n of [1, 2, 3]) expect(lot(n), `master-${n}`).toContain('const ladeStatut = (z) => (z && z.blockiert ? "BLOCKED" : "FAIL");');
    expect(lot(1)).not.toMatch(/if \(!zurueck\.ok\) return \{ statut: "FAIL"/);
    expect(lot(3)).not.toMatch(/if \(!wieder\.ok\) return \{ statut: "FAIL"/);
  });
});

describe("⑥ le MASTER-SCHALTER occupe", () => {
  const t = lies("scripts", "v10", "schirm", "proben", "be", "master-1.mjs");
  it("un bouton ferme SANS titre est attendu 240 s, un bouton ferme AVEC titre reste un refus immediat", () => {
    expect(t).toContain("const SCHALTER_WARTE_S = 240;");
    expect(t).toMatch(/return !k \|\| !k\.aus \|\| !!k\.titel;/);
    expect(t).toMatch(/async function schalterKlicken\(page, sigel\) \{\s*const frei = await schalterFreiWarten\(page, sigel\);/);
  });
});

describe("⑦ master-passwort-reset ne lit pas le mot de passe (REZEPTE §1.3)", () => {
  const t = lies("scripts", "v10", "schirm", "proben", "be", "master-3.mjs");
  it("aucun evaluate ne rend la valeur du champ du secret a Node", () => {
    expect(t).not.toMatch(/return el \? String\(el\.value \|\| ""\) : ""/);
    expect(t).not.toMatch(/geheimnisWert\(/);
  });
  it("le secret est scelle, compare dans la page, puis le sceau retire", () => {
    const anker = t.slice(t.indexOf('"master-passwort-reset": async'), t.indexOf('"master-aktivieren-deaktivieren": async'));
    expect(anker).toContain("geheimnisVersiegeln(page)");
    expect(anker).toContain("geheimnisImSchirm(page)");
    expect(anker).toContain("geheimnisVergessen(page)");
    expect(anker).not.toMatch(/\.type\(|keyboard\.type/);
  });
});
