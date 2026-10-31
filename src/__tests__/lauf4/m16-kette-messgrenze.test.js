// ============================================================
//  LAUF 4 · M16 · LA CHAÎNE D'EMBAUCHE EST UNE LIMITE DE MESURE, PAS UNE
//  RACINE À RÉPARER (K1-M16-KETTE, 31.10.2026, suite de K3-M16-KETTE).
//
//  LA QUESTION (#36 6538010443 §9①). Environ 106 gestes du Drehbuch nomment
//  M16 « Nadia Schäfer » du 10.12 au 16.12, et la racine
//  `2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3`
//  (`stammdaten.neuerMitarbeiterMitSpur`) est elle-même `banc.spielbar: false`.
//  L'hypothèse était : rendre la racine jouable relève la chaîne.
//
//  LA MESURE DIT NON, pour trois raisons indépendantes, chacune figée ici :
//
//  ① LA PORTE N'EXISTE PAS. `neuerMitarbeiterMitSpur` est une fermeture locale
//     d'App.jsx, exportée nulle part. Elle crée une fiche « Neuer Mitarbeiter »
//     sous un `uid()` de hasard ; le nom et les champs arrivent ensuite, champ
//     par champ, par `mutiereStammdaten`. Même jouée, elle ne pourrait pas
//     créer une fiche `m16` « Nadia Schäfer ». La créer est une décision de
//     produit (App.jsx, et trois gardes lisent le corps de `add`), pas un geste
//     du banc.
//
//  ② LE COMPTE SE RÉSOUT DANS LE MONDE STATIQUE, PAS DANS L'ÉTAT JOUÉ.
//     `banc/akteure.mjs` (`akteurAus` → `maAusKonto` → `maVon`) lit
//     `DATENSATZ.mitarbeiter`. Le monde porte quinze hommes (m01 à m15) ; le
//     seizième n'y est que `woche3.k7.neuerMann` (`m16-anon`, anonymisé), hors
//     de la liste. Les gestes joués par « p-vt2609-m16 » restent donc MONDE,
//     que la racine se joue ou non.
//
//  ③ NEUF TÂCHES CHERCHÉES NE SONT ÉCRITES PAR AUCUN GESTE. Neuf gestes
//     `todoStatus` de la chaîne cherchent des titres (« Eintritt M16: Dokumente
//     und Konto », …) qu'aucun geste `todoSpeichern` n'écrit ; cinq autres
//     trouvent le leur. Les gestes qui écrivent posent d'autres titres. C'est
//     le Drehbuch, pas la racine.
//
//  ET LA PLUPART DES ROUGES DE LA CHAÎNE N'ONT AUCUN MOTIF M16 : semaine
//  absente du plan, lignes absentes d'autres registres, les mêmes motifs que
//  portent, les mêmes jours, des gestes sans M16. Mesuré sur
//  `fix/urlaubverw-sieben-tage` @ 39c3aff0e : 107 gestes, 3 sans ligne de
//  preuve (la racine et les deux retraits R3), 3 PASS, 101 rouges, dont
//  69 sans aucune clause M16, 8 mixtes et 24 dont toutes les clauses nomment
//  M16 : 9 tâches (③), 8 comptes (②), 7 fiches. Sur le Zugkopf
//  `ext/train-r363.4s` @ b0df45d7a (sans les deux retraits R3) : 107 gestes,
//  1 sans ligne de preuve, 3 PASS, 103 rouges, dont 69 sans clause M16,
//  8 mixtes et 26 tout M16.
//
//  CE BANC NE CORRIGE RIEN ET NE RETIRE RIEN. Il rend la limite exécutable :
//  le jour où l'un des trois faits tombe (une porte exportée, M16 dans le
//  monde, un titre écrit), il passe au rouge et dit quoi remesurer. Il lit
//  les gestes par leur id, jamais par un numéro de ligne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { akteurAus } from "../../../scripts/v10/lauf4/banc/akteure.mjs";

const RACINE_ID = "2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3";
const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const lire = (p) => readFileSync(join(RACINE, p), "utf8");
const { gesten } = liesDrehbuch();
const parId = new Map(gesten.map((g) => [g.id, g]));
const M16 = /M16|Nadia Sch(ä|a)fer|p-vt2609-m16/i;
const kette = gesten.filter((g) => M16.test(JSON.stringify(g)));

/** Tous les fichiers sources de `src`, hors bancs. */
function quellen(dir = join(RACINE, "src"), out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "__tests__" || e.name === "node_modules") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) quellen(p, out);
    else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

describe("LAUF 4 · M16 · la chaîne d'embauche est une limite de mesure", () => {
  it("① la racine n'a pas de porte : une fermeture locale d'App.jsx, exportée nulle part", () => {
    const g = parId.get(RACINE_ID);
    expect(g, `la racine ${RACINE_ID} n'est plus au Drehbuch`).toBeTruthy();
    expect(g.tor).toBe("stammdaten.neuerMitarbeiterMitSpur");
    expect(g.banc.spielbar).toBe(false);
    expect(g.banc.motif).toMatch(/porte inexistante/);
    const app = lire("src/legacy/App.jsx");
    expect(app).toMatch(/const neuerMitarbeiterMitSpur=\(\)=>/);
    // nulle part un export de ce nom : si l'un apparaît, la racine peut devenir
    // jouable et toute la chaîne est à remesurer
    const exporte = quellen().filter((p) =>
      /export[^\n]*\bneuerMitarbeiterMitSpur\b/.test(readFileSync(p, "utf8")));
    expect(exporte).toEqual([]);
    // et la fiche qu'elle crée n'est pas M16 : un uid de hasard, un nom d'attente
    expect(app).toMatch(/const m=\{id:uid\(\),name:"Neuer Mitarbeiter"/);
  });

  it("② le compte p-vt2609-m16 se résout dans le monde STATIQUE, qui ne porte pas M16", () => {
    const welt = JSON.parse(lire("src/__tests__/vt2609/welt/datensatz.json"));
    expect(welt.mitarbeiter.map((m) => m.id)).not.toContain("m16");
    expect(welt.mitarbeiter.some((m) => /Nadia/.test(m.name))).toBe(false);
    expect(welt.woche3.k7.neuerMann.maId).toBe("m16-anon");
    // la résolution lève, quel que soit l'état joué : elle ne lit que le monde
    expect(() => akteurAus({ profil: "mitarbeiter", konto: "p-vt2609-m16" }))
      .toThrow(/ne désigne aucun Mitarbeiter du monde/);
    const akteure = lire("scripts/v10/lauf4/banc/akteure.mjs");
    expect(akteure).toContain('import { AKTEURE, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";');
    // des gestes de la chaîne sont joués par ce compte
    const parCompte = kette.filter((g) => g.akteur && g.akteur.konto === "p-vt2609-m16" && g.banc && g.banc.spielbar !== false);
    expect(parCompte.length).toBeGreaterThan(0);
  });

  it("③ neuf tâches que la chaîne cherche ne sont écrites par aucun geste", () => {
    // la règle du banc, recopiée de `banc/aufrufer.mjs` (todoStatus) : le titre
    // égal, ou contenant les 40 premiers caractères du titre cherché
    const titresEcrits = gesten
      .filter((g) => /todoSpeichern$/.test(String(g.tor)) && g.eingabe && g.eingabe.titel)
      .map((g) => String(g.eingabe.titel));
    const ecrit = (titre) => titresEcrits.some((t) => t === titre || t.includes(titre.slice(0, 40)));
    const ORPHELINES = [
      "2026-12-11|verwaltung|aufgabe-erledigt|onboarding-M16#woche3",
      "2026-12-11|teamleiter|aufgabe-pruefen|onboarding-M16#woche3",
      "2026-12-14|verwaltung|aufgabe-erledigt|M16-unterweisung#woche3",
      "2026-12-14|teamleiter|aufgabe-pruefen|M16-unterweisung#woche3",
      "2026-12-15|einsatzleiter|aufgabe-erledigt|M16-onboarding#woche3",
      "2026-12-15|einsatzleiter|aufgabe-pruefen-refus|M16-onboarding#woche3",
      "2026-12-15|teamleiter|aufgabe-pruefen|M16-onboarding#woche3",
      "2026-12-16|verwaltung|aufgabe-erledigt|M16#woche3",
      "2026-12-16|teamleiter|aufgabe-pruefen|M16#woche3",
    ];
    for (const id of ORPHELINES) {
      const g = parId.get(id);
      expect(g, `${id} n'est plus au Drehbuch`).toBeTruthy();
      expect(g.tor).toBe("koordinationRepository.todoStatus");
      const titre = String(g.eingabe.aufgabe || g.eingabe.titel || "");
      expect(titre, id).not.toBe("");
      expect(ecrit(titre), `${id} : « ${titre} » est désormais écrit, remesurer la chaîne`).toBe(false);
    }
    // la règle n'est pas aveugle : les tâches que le Drehbuch écrit, elle les trouve
    const temoin = parId.get("2026-12-10|lohn|aufgabe-erledigt|M16#woche3");
    expect(ecrit(String(temoin.eingabe.aufgabe || temoin.eingabe.titel))).toBe(true);
  });

  it("④ la plupart des rouges de la chaîne n'ont AUCUN motif M16 : la racine ne les porte pas", () => {
    const preuve = new Map();
    for (const f of readdirSync(LAUF4).filter((n) => /^BEWEIS-BANC-.*\.jsonl$/.test(n)))
      for (const l of readFileSync(join(LAUF4, f), "utf8").split("\n").filter(Boolean)) {
        const o = JSON.parse(l);
        preuve.set(o.id, o);
      }
    const ids = new Set(kette.map((g) => g.id));
    const rouges = [...preuve.values()].filter((o) => ids.has(o.id) && o.verdict !== "PASS");
    const clauses = (o) => String(o.motif || "").split(" ; ").filter(Boolean);
    const sansM16 = rouges.filter((o) => !clauses(o).some((k) => M16.test(k)));
    expect(rouges.length).toBeGreaterThan(50);
    expect(sansM16.length * 2, `${sansM16.length} rouges sans clause M16 sur ${rouges.length}`)
      .toBeGreaterThan(rouges.length);
    // la racine elle-même n'a pas de ligne de preuve : elle ne se joue pas
    expect(preuve.has(RACINE_ID)).toBe(false);
  });
});
