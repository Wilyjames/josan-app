// ============================================================
//  DEFAUT n°337 — LE DICTIONNAIRE A PRIS AUX MOTS LEURS SIGNES.
//
//  Mesure en production le 22.08.2026, build `index-BindMkpz.js`, profil
//  Geschaeftsfuehrung, ecran `Zahlen-Cockpit`, langues choisies au selecteur
//  d'en-tete. Le tick precedent (n°336) avait prouve le `fr` a l'ecran et
//  laisse `en`, `tr`, `pl`, `ro` au banc ; la file de retest disait pourquoi :
//  « une entree presente mais mal formee (accents casses, chaine vide, mot
//  faux) passerait le banc et se verrait a l'ecran ». C'est exactement ce qui
//  s'est produit.
//
//    [tr]  ⛔ Bugün ilk: 69 Planlanamayan calisanlar     ← MAL ORTHOGRAPHIE
//          ⛔ 69 Planlanamayan calisanlar                ← MAL ORTHOGRAPHIE
//          … et deux tuiles plus bas, sur LA MEME PAGE :
//          💶 Bordro muhasebesi · Çalışanlar: 69         ← correct
//
//    [ro]  ⛔ Prima azi: 69 Angajati neplanificabili      ← MAL ORTHOGRAPHIE
//          ⛔ 69 Angajati neplanificabili                 ← MAL ORTHOGRAPHIE
//          … et deux tuiles plus bas, sur LA MEME PAGE :
//          💶 Contabilitate salarii · Angajați: 69        ← correct
//
//  Le meme mot, deux fois sur un ecran, ecrit une fois juste et une fois faux.
//  `calisanlar` n'est pas un mot turc ; `Angajati` n'est pas un mot roumain.
//
//  ORIGINE, TROUVEE AU DIFF : le lot de DIX entrees du commit `93d554a4`
//  (n°334). SIX de ces dix valeurs ont ete saisies sans leurs diacritiques —
//  la convention des MESSAGES DE COMMIT de la campagne (« French WITHOUT
//  accents ») appliquee par erreur au DICTIONNAIRE, qui est de l'interface.
//  Les entrees voisines, ecrites par les autres ticks (n°303, n°305, n°309,
//  n°314, n°317, n°325, n°326, n°329-331, n°332-333, n°336), portent toutes
//  leurs signes : le lot du n°334 est le seul de la serie a les avoir perdus.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Les entrees SONT lues par
//  l'ecran ; ce que personne ne lit, c'est leur FORME. `i18n.coverage` verifie
//  la PRESENCE de la cle, le banc du n°336 aussi (« le critere est donc la
//  PRESENCE de la cle ») : une valeur presente mais mal ecrite traverse les
//  deux gardiens sans un mot, et leur silence se lit comme une approbation.
//  C'est la meme forme que le n°336, d'un cran plus profond : la ce n'etait
//  pas la cle qui manquait, c'est le mot qui etait faux.
//
//  BALAYAGE DE FAMILLE — CE QUI EST MESURE, ET CE QUI EST REFUSE.
//  Deux methodes ont ete essayees et ECARTEES, parce qu'un artefact de
//  methode n'est pas un defaut de l'application :
//    · « ce mot existe accentue ailleurs »  -> 732 lignes en `fr`, parce que
//      sur/sûr, des/dès, demande/demandé sont TOUS des mots francais reels ;
//    · « la valeur ne porte aucun diacritique » -> 1093 lignes, parce qu'une
//      phrase francaise entiere peut legitimement n'en porter aucun.
//  La methode retenue (ci-dessous, `candidatsSansSignes`) exige que le mot nu
//  ET son jumeau accentue vivent dans la MEME langue, et que le mot nu
//  n'apparaisse JAMAIS dans une valeur correctement accentuee. Elle ramene
//  637 candidats avant correctif, 631 apres — soit EXACTEMENT les six valeurs
//  corrigees ici, ce qui prouve du meme coup sa sensibilite.
//
//  ⚠ LES 631 RESTANTS NE SONT PAS CORRIGES ICI, ET LA RAISON EST ECRITE :
//  la RE-ACCENTUATION AUTOMATIQUE EST FAUSSE. Le balayage propose lui-meme
//  `fata -> fața` alors que « fata de plan » demande « față de plan », et
//  `nomme -> nommé` alors que « le journal nomme » est deja juste. Poser 631
//  corrections a la machine fabriquerait des fautes neuves dans quatre
//  langues. Ces 631 sont donc PINNES ici comme plafond : le banc ne pretend
//  pas qu'ils sont sains, il interdit qu'ils se multiplient, et la file de
//  retest porte le chantier de leur relecture piece par piece.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { eskalationen } from "../logic.js";
import auto from "../../../i18n.auto.js";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const STEM = "Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert";
const COURT = "Mitarbeiter nicht planbar";

// SOLL derive de la LANGUE, jamais de l'implementation : chaque valeur est
// l'orthographe correcte du mot dans sa langue, verifiable par un locuteur.
const SOLL = {
  [STEM]: {
    fr: "Collaborateur non planifiable — justificatif manquant, expiré ou non contrôlé",
    en: "Employee cannot be scheduled — certificate missing, expired or unchecked",
    tr: "Çalışan planlanamıyor — belge eksik, süresi dolmuş veya kontrol edilmemiş",
    pl: "Pracownik nie do zaplanowania — brak zaświadczenia, wygasło lub niesprawdzone",
    ro: "Angajat neplanificabil — dovada lipsește, a expirat sau nu este verificată",
  },
  [COURT]: {
    fr: "Collaborateurs non planifiables",
    en: "Employees not schedulable",
    tr: "Planlanamayan çalışanlar",
    pl: "Pracownicy nie do zaplanowania",
    ro: "Angajați neplanificabili",
  },
};

// Les six formes exactes lues en production le 22.08 — elles ne doivent plus
// exister nulle part dans le dictionnaire.
const FORMES_MESUREES = [
  "Collaborateur non planifiable — justificatif manquant, expire ou non controle",
  "Calisan planlanamiyor — belge eksik, suresi dolmus veya kontrol edilmemis",
  "Planlanamayan calisanlar",
  "Pracownik nie do zaplanowania — brak zaswiadczenia, wygaslo lub niesprawdzone",
  "Angajat neplanificabil — dovada lipseste, a expirat sau nu este verificata",
  "Angajati neplanificabili",
];

const DIAC = /[À-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]/;

// ---- le balayage de famille, sous forme de gardien ----
const sansSignes = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[ıİ]/g, (c) => (c === "ı" ? "i" : "I"))
    .replace(/[ğĞ]/g, (c) => (c === "ğ" ? "g" : "G"))
    .replace(/[şŞșȘ]/g, (c) => (/[şș]/.test(c) ? "s" : "S"))
    .replace(/[țȚ]/g, (c) => (c === "ț" ? "t" : "T"))
    .replace(/[łŁ]/g, (c) => (c === "ł" ? "l" : "L"));
const motsDe = (s) =>
  String(s).split(/[^A-Za-zÀ-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]+/).filter((w) => w.length >= 4);

/** Valeurs dont un mot existe accentue dans la MEME langue et qui n'apparait
 *  jamais nu dans une valeur correctement accentuee : signature d'une saisie
 *  ou les signes ont ete retires en bloc. */
function candidatsSansSignes(langue) {
  const dict = auto[langue] || {};
  const entrees = Object.entries(dict);
  const accentue = new Map();
  const nuLegitime = new Set();
  for (const [, v] of entrees) {
    const porteDesSignes = DIAC.test(v);
    for (const w of motsDe(v)) {
      const nu = sansSignes(w).toLowerCase();
      if (DIAC.test(w)) { if (!accentue.has(nu)) accentue.set(nu, w); }
      else if (porteDesSignes) nuLegitime.add(w.toLowerCase());
    }
  }
  const out = [];
  for (const [cle, val] of entrees) {
    if (DIAC.test(val)) continue;
    const casses = motsDe(val).filter((w) => {
      const nu = w.toLowerCase();
      const ref = accentue.get(nu);
      return ref && ref.toLowerCase() !== nu && !nuLegitime.has(nu);
    });
    if (casses.length) out.push({ cle, val, casses });
  }
  return out;
}

// Plafond mesure le 22.08 APRES le correctif des six valeurs (avant : 124 /
// 178 / 141 / 194 = 637). Ce n'est pas un quitus : c'est une digue.
const PLAFOND = { fr: 123, tr: 176, pl: 140, ro: 192 };

const GF = path.resolve(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx");
const GF_SOURCE = fs.readFileSync(GF, "utf8");

describe("n°337 · UNIT — les six valeurs mesurees a l'ecran portent leurs signes", () => {
  it("① les deux cles sont traduites dans les cinq langues (l'acquis du n°336 tient)", () => {
    for (const cle of [STEM, COURT]) {
      for (const l of LANGUES) {
        expect(Object.prototype.hasOwnProperty.call(auto[l] || {}, cle), `${l} · ${cle}`).toBe(true);
      }
    }
  });

  it("② chaque valeur est l'orthographe correcte de sa langue, au caractere pres", () => {
    for (const [cle, parLangue] of Object.entries(SOLL)) {
      for (const [l, attendu] of Object.entries(parLangue)) {
        expect(ttFor(l, cle), `${l} · ${cle}`).toBe(attendu);
      }
    }
  });

  it("③ les six formes lues en production le 22.08 n'existent plus nulle part", () => {
    const toutes = LANGUES.flatMap((l) => Object.values(auto[l] || {}));
    for (const forme of FORMES_MESUREES) {
      expect(toutes, forme).not.toContain(forme);
    }
  });

  it("④ l'assertion a des dents : les quatre langues a signes en portent bien", () => {
    // Sans cette verification, un futur « correctif » qui reecrirait tout en
    // ASCII passerait ②  si quelqu'un alignait aussi le SOLL.
    for (const l of ["fr", "tr", "pl", "ro"]) {
      expect(DIAC.test(ttFor(l, STEM)), `${l} · ${STEM}`).toBe(true);
    }
    for (const l of ["tr", "ro"]) {
      expect(DIAC.test(ttFor(l, COURT)), `${l} · ${COURT}`).toBe(true);
    }
  });
});

describe("n°337 · KETTE — koordination → i18n → ecran, et retour", () => {
  it("⑤ `eskalationen` emet EXACTEMENT la cle que le dictionnaire porte, + son compte", () => {
    const esk = eskalationen({ maNichtPlanbar: 69 });
    const ligne = esk.find((e) => e.text.startsWith("Mitarbeiter nicht planbar"));
    expect(ligne, "l'escalade `nicht planbar` doit etre emise").toBeTruthy();
    // la forme que `tt` sait couper : « <cle> (<n>) »
    const m = ligne.text.match(/^(.*?)\s*\((\d+)\)$/);
    expect(m, `forme inattendue : ${ligne.text}`).toBeTruthy();
    expect(m[1]).toBe(STEM);
    expect(m[2]).toBe("69");
    // et le module d'en face porte bien cette cle-la
    expect(Object.prototype.hasOwnProperty.call(auto.tr, m[1])).toBe(true);
  });

  it("⑥ retour : ce que le lecteur turc et roumain voit sur cette escalade", () => {
    // Ce que l'ecran a rendu le 22.08 en `fr` : « … (69) ». Meme chemin ici.
    const esk = eskalationen({ maNichtPlanbar: 69 });
    const stem = esk.find((e) => e.text.startsWith("Mitarbeiter nicht planbar")).text
      .match(/^(.*?)\s*\((\d+)\)$/)[1];
    expect(ttFor("tr", stem)).toBe("Çalışan planlanamıyor — belge eksik, süresi dolmuş veya kontrol edilmemiş");
    expect(ttFor("ro", stem)).toBe("Angajat neplanificabil — dovada lipsește, a expirat sau nu este verificată");
  });

  it("⑦ la ligne du Morgen-Digest du GF passe par la MEME cle courte", () => {
    // Le cockpit range ses lignes dans un tableau puis rend `tt(p.text)` : la
    // cle vient de la source, pas d'un litteral que le gardien saurait lire.
    expect(GF_SOURCE).toMatch(/text:\s*"Mitarbeiter nicht planbar"/);
    expect(GF_SOURCE).toMatch(/\{tt\(p\.text\)\}/);
    expect(ttFor("tr", COURT)).toBe("Planlanamayan çalışanlar");
    expect(ttFor("ro", COURT)).toBe("Angajați neplanificabili");
  });

  it("⑧ digue de famille : les valeurs sans signes ne se multiplient pas", () => {
    const compte = {};
    for (const l of Object.keys(PLAFOND)) compte[l] = candidatsSansSignes(l).length;
    // Message volontairement bavard : le jour ou il rougit, il doit dire
    // laquelle des quatre langues a grossi, et de combien.
    expect(compte, JSON.stringify(compte)).toEqual(PLAFOND);
  });
});
