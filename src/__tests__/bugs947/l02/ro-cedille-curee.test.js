// ============================================================
//  BUGS-947 · L02 · LES 21 VALEURS ROUMAINES ECRITES A LA TURQUE.
//
//  `src/i18n.auto.js` donne a 21 de ses 13 105 valeurs roumaines le `ş`/`ţ`
//  CEDILLE, qui est turc, la ou le roumain ecrit `ș`/`ț` VIRGULE SOUSCRITE.
//  Douze mots y sont ecrits des deux facons, et deux valeurs portent les
//  deux conventions dans la MEME phrase. Les 21 valeurs curees vivent dans
//  `nachtraege()` de `src/i18n.js` — seul dictionnaire de mon perimetre, et
//  seul endroit ou la correction TIENNE : le generateur ne relit pas
//  `i18n.auto.js`, il relit `ttFor`.
//
//  CE QUE CE BANC MESURE, en trois temps :
//   ① les 21 clefs rendent la valeur curee, et aucune ne porte de cedille ;
//   ② la valeur curee GAGNE contre un tableau auto qui porte l'ancienne —
//      c'est la seule chose qui prouve que `nachtraege()` passe APRES la
//      fusion, et c'est elle qui fait tenir tout le bloc ;
//   ③ la premisse qui le justifie, lue dans le generateur lui-meme.
//
//  CE QU'IL NE MESURE PAS : les valeurs de `src/i18n.auto.js`. Ce fichier
//  est hors de mon perimetre ; je ne l'importe pas (6 Mo), je ne le corrige
//  pas, et mon bloc le recouvre a l'execution. Pour revoir son etat :
//
//    node -e "import('./src/i18n.auto.js').then(m=>{const d=m.default.ro;
//      const s=Object.entries(d).filter(([,v])=>/[\u015f\u015e\u0163\u0162]/.test(v));
//      console.log(s.length, 'valeurs roumaines a la cedille');})"
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ttFor, uebersetzungenEinmischen, uebersetzungenDa } from "../../../i18n.js";

//  [clef allemande, ce que le tableau auto en dit, ce que je rends]
const TRIPLETS = [
  ["Baustelle (Name)", "Şantier (nume)", "Șantier (nume)"],
  ["Baustelle (aus der Einsatzplanung)", "Şantier (din planificarea operaţională)", "Șantier (din planificarea operațională)"],
  ["Baustelle (h)", "Şantier de construcţii (h)", "Șantier de construcții (h)"],
  ["Baustelle (optional)", "Şantier (opţional)", "Șantier (opțional)"],
  ["Baustelle (optional, für direkte Zuordnung)", "Şantier (opţional, pentru atribuire directă)", "Șantier (opțional, pentru atribuire directă)"],
  ["Baustelle (€)", "Şantier (€)", "Șantier (€)"],
  ["Baustelle nicht gefunden.", "Şantier nu a fost găsit.", "Șantier nu a fost găsit."],
  ["Baustelle(n) im Minus — im Reiter Defizit-Analyse prüfen.", "Şantier(e) de construcţii în roşu - verificaţi în fila de analiză a deficitului.", "Șantier(e) de construcții în roșu - verificați în fila de analiză a deficitului."],
  ["Baustelle, Kunde, A-Nr …", "Şantier, client, A număr...", "Șantier, client, A număr..."],
  ["Baustelle, Material, Antrag …", "Şantier, material, aplicaţie...", "Șantier, material, aplicație..."],
  ["Baustellen desselben Kunden", "Şantiere ale aceluiaşi client", "Șantiere ale aceluiași client"],
  ["Baustellen im Minus", "Şantiere în roşu", "Șantiere în roșu"],
  ["Baustellen verteilt", "Şantiere distribuite", "Șantiere distribuite"],
  ["Betroffene Baustellen", "Şantiere afectate", "Șantiere afectate"],
  ["Cahier §6 + Bloc 15: Baustelle und Büro werden GETRENNT gerechnet. Büro folgt dem, was der Lohnmanager erfasst und VALIDIERT — nur validierte Stunden zählen. Grundlohn oder Fixgehalt, kein Funktionszusatz, keine Zuschläge.", "Cahier §6 + Bloc 15: Şantier şi birou se calculează SEPARAT. Office urmărește ceea ce înregistrează managerul de salarizare și VALIDĂ - contează doar orele validate. Salariul de bază sau salariul fix, fără funcții suplimentare, fără suplimente.", "Cahier §6 + Bloc 15: Șantier și birou se calculează SEPARAT. Office urmărește ceea ce înregistrează managerul de salarizare și VALIDĂ - contează doar orele validate. Salariul de bază sau salariul fix, fără funcții suplimentare, fără suplimente."],
  ["Datum · Baustelle", "Data · Şantier", "Data · Șantier"],
  ["Die Baustelle selbst bleibt bestehen — nur dieser Tag wird geleert.", "Şantierul în sine rămâne pe loc - doar în această zi va fi golit.", "Șantierul în sine rămâne pe loc - doar în această zi va fi golit."],
  ["Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …", "Căutare — Şantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție...", "Căutare — Șantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție..."],
  ["Ventilation — Baustelle · Büro · Gesamt (Büro: nur validierte Stunden)", "Ventilatie — Şantier · Birou · Total (Birou: numai ore validate)", "Ventilație — Șantier · Birou · Total (Birou: numai ore validate)"],
  ["Ziel-Baustelle", "Şantier ţintă", "Șantier țintă"],
  ["postfach", "cutie poştală", "cutie poștală"],
];

const CEDILLE = /[\u015f\u015e\u0163\u0162]/;       //  ş Ş ţ Ţ — turques
const VIRGULE = /[\u0219\u0218\u021b\u021a]/;       //  ș Ș ț Ț — roumaines

// ------------------------------------------------------------
//  ① LES VINGT ET UNE RENDENT LE ROUMAIN, PAS LE TURC.
// ------------------------------------------------------------
describe("① les 21 valeurs curees sortent par ttFor", () => {
  it("⭐ chacune rend la valeur curee, aucune ne porte de cedille", () => {
    for (const [clef, auto, cure] of TRIPLETS) {
      expect(ttFor("ro", clef), `« ${clef} » ne rend pas la valeur curee`).toBe(cure);
      expect(CEDILLE.test(ttFor("ro", clef)), `« ${clef} » porte encore une cedille turque`).toBe(false);
      expect(auto, "la valeur du tableau auto citee ici ne porte PAS de cedille — la table a ete recopiee de travers").toMatch(CEDILLE);
    }
  });

  it("la correction ne change QUE des lettres : meme phrase, meme longueur", () => {
    const squelette = (s) => s
      .replace(/[\u015f\u0219]/g, "s").replace(/[\u015e\u0218]/g, "S")
      .replace(/[\u0163\u021b]/g, "t").replace(/[\u0162\u021a]/g, "T");
    for (const [clef, auto, cure] of TRIPLETS) {
      if (clef.startsWith("Ventilation")) continue;   //  seule valeur ou une lettre ABSENTE est ajoutee
      expect(squelette(cure), `« ${clef} » : le texte a change, pas seulement les lettres`).toBe(squelette(auto));
    }
  });

  it("vingt des vingt et une sont la meme famille — le mot « șantier »", () => {
    const famille = TRIPLETS.filter(([, , cure]) => /\u0218antier/.test(cure));
    expect(famille.length, "la famille a change de taille : la mesure du rapport ne tient plus").toBe(20);
  });

  it("la valeur curee est du roumain : elle porte la virgule souscrite", () => {
    const avec = TRIPLETS.filter(([, , cure]) => VIRGULE.test(cure));
    expect(avec.length, "aucune valeur curee ne porte s ou t virgule : elles ont ete recopiees du turc").toBe(TRIPLETS.length);
  });

  it("aucune de ces phrases roumaines n'a ete posee dans une autre langue", () => {
    for (const [clef, , cure] of TRIPLETS)
      for (const l of ["fr", "en", "tr", "pl", "de"])
        expect(ttFor(l, clef), `${l} rend la phrase ROUMAINE de « ${clef} »`).not.toBe(cure);
  });
});

// ------------------------------------------------------------
//  ③ LA PREMISSE : LE GENERATEUR RELIT `ttFor`, PAS LE FICHIER AUTO.
//  Si ce test rougit, ce n'est pas mon bloc qui est faux : c'est que le
//  generateur a change de porte, et alors la raison ecrite dans l'en-tete de
//  mon bloc (`src/i18n.js`) doit etre relue avant d'y toucher.
// ------------------------------------------------------------
describe("③ premisse — pourquoi la correction tient a la regeneration", () => {
  const GEN = readFileSync(fileURLToPath(new URL("../../../../scripts/complete-i18n.cjs", import.meta.url)), "utf8");

  it("le generateur demande `ttFor(lang, key)` pour chaque clef", () => {
    expect(GEN, "le generateur ne passe plus par ttFor — la premisse du bloc cure est morte")
      .toMatch(/const current = ttFor\(lang, key\)/);
  });

  it("il ne traduit a la machine QUE ce que ttFor laisse en allemand", () => {
    expect(GEN).toMatch(/if \(current !== key\) auto\[lang\]\[key\] = current;/);
    expect(GEN).toMatch(/else if \(!auto\[lang\]\[key\]\) missing\.push\(key\)/);
  });

  it("il n'IMPORTE pas i18n.auto.js — il ne fait que l'ECRIRE, en entier", () => {
    //  Il relit le partiel `.i18n-auto-partial.json`, jamais le fichier pose.
    //  C'est toute la raison pour laquelle une correction posee dans
    //  `i18n.auto.js` ne survit pas a la regeneration suivante.
    expect(GEN, "le generateur importe desormais i18n.auto.js : il le RELIT, et la raison de mon bloc a change")
      .not.toMatch(/(?:require|import)\([^)]*i18n\.auto/);
    expect(GEN, "il ne relit plus le partiel").toMatch(/readFileSync\(partialFile/);
    expect(GEN, "le generateur n'ecrit plus le fichier auto en entier")
      .toMatch(/writeFileSync\(path\.join\(SRC, "i18n\.auto\.js"\)/);
  });
});

// ------------------------------------------------------------
//  ② CE QUI REND ① DECISIF : LE VRAI TABLEAU AUTO EST DEJA FUSIONNE.
//  `src/__tests__/setup-uebersetzungen.mjs` appelle
//  `uebersetzungenEinmischen(AUTO)` avant chaque banc de la maison — le
//  tableau de 13 105 valeurs, celui qui porte les 21 cedilles, est donc
//  entre AVANT le test ①. Si ① rend malgre tout la valeur curee, c'est que
//  `nachtraege()` passe bien APRES la fusion.
//
//  J'avais d'abord fabrique ma propre fusion avec un faux tableau ; elle
//  rendait `false` et ne prouvait rien, parce que la maison l'avait deja
//  faite. La mesurer vaut mieux que la refaire : le vrai tableau est un
//  meilleur adversaire que le mien.
// ------------------------------------------------------------
describe("② le vrai tableau auto est entre, et il n'a pas gagne", () => {
  it("⭐ la fusion a bien eu lieu avant ce banc", () => {
    expect(uebersetzungenDa(), "le tableau auto n'est pas fusionne : le test ① serait vert par accident")
      .toBe(true);
    expect(uebersetzungenEinmischen({ ro: { "Nur im Tableau": "Doar in tabel" } }),
      "la fusion se rejoue — l'ordre mesure ici n'est plus celui de l'app").toBe(false);
  });

  it("et les 21 valeurs ne sont pas retombees sur les siennes", () => {
    for (const [clef, auto, cure] of TRIPLETS) {
      expect(ttFor("ro", clef), `« ${clef} » est retombe sur la valeur du tableau auto`).toBe(cure);
      expect(ttFor("ro", clef)).not.toBe(auto);
    }
  });
});
