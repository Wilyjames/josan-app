// ============================================================
//  14.11.2026 · TRAIN 42 · B10 (+ DOUBLON E72 : P3 P123) — UN E-MAIL N'EST
//  JAMAIS UN NOM.
//
//  À POSER SOUS : src/__tests__/t42/b10-kein-email-als-name.test.js
//  (les chemins de lecture partent de la racine du dépôt ; seul l'import de
//  `lib/roles.js` dépend de l'endroit — il est écrit pour ce dossier.)
//  MÊME COMMIT que les deux lignes de travail/M4/lignes/T42/B10.txt.
//
//  LE DÉFAUT, le même que B11. Deux endroits d'App.jsx prenaient une adresse
//  e-mail pour un nom :
//   · l.2962 — la porte de suppression en cascade recevait
//     `wer: account?.email || "Administration"`. Or `baustelleSidecarsLoeschen`
//     écrit ce `wer` TEL QUEL dans `state:baustelle_delete_audit`
//     (baustelleCascade.js : `baustellen: planNamen(plan), wer, grund`), et
//     l'écran Datencenter AFFICHE ce protocole sous « LÖSCH-PROTOKOLL ».
//     L'adresse de la personne partait donc au Verlauf ET à un écran.
//     Le fichier le disait pourtant lui-même en tête : « {wer, grund} — un
//     NOM, jamais un DROIT » ; et la MÊME porte était déjà appelée
//     correctement à la l.8698 (`verlaufAkteur()?.name||drole||"Disposition"`).
//   · l.17966 — la notification « droit retiré », envoyée à QUELQU'UN D'AUTRE,
//     portait `name: ziel.name || ziel.email || ""` : l'adresse du compte visé
//     dès qu'il n'avait pas de nom.
//
//  CE BANC TIENT LES DEUX BOUTS : d'abord que les fonctions de noms de la
//  maison ne rendent JAMAIS une adresse (c'est ce qui rend la correction
//  sûre), ensuite que les deux appels d'App.jsx passent par elles.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { dispoName, personName, nameSauber, nameAusEmail } from "../../lib/roles.js";

const APP = readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const lignes = APP.split("\n");
const ADRESSES = ["anna.meier@firma.test", "A.M@firma.test", "dispo@firma.test", "info@firma.test", "x@y.z"];

describe("B10 ① les fonctions de noms ne rendent jamais une adresse", () => {
  it("un « nom » qui porte @ est vide", () => {
    expect(nameSauber("anna.meier@firma.test")).toBe("");
    expect(nameSauber("Anna Meier")).toBe("Anna Meier");
  });

  it("`dispoName` et `personName` ne rendent jamais une adresse, profil ou pas", () => {
    for (const a of ADRESSES) {
      for (const profils of [null, {}, { [a.toLowerCase()]: { name: "" } }, { [a.toLowerCase()]: { name: a } }]) {
        expect(dispoName(a, profils, null)).not.toContain("@");
        expect(personName(a, profils, a)).not.toContain("@");
      }
    }
  });

  it("une adresse de fonction ne devient pas un nom de personne", () => {
    expect(nameAusEmail("dispo@firma.test")).not.toContain("@");
    expect(dispoName("dispo@firma.test", null, null)).not.toContain("@");
  });
});

describe("B10 ② le protocole de suppression du Datencenter ne nomme jamais une adresse", () => {
  const appels = lignes
    .map((l, i) => ({ no: i + 1, l }))
    .filter((x) => x.l.includes("baustelleSidecarsLoeschen(") && x.l.includes("wer:"));

  it("les deux appels de la porte sont bien là", () => {
    expect(appels.length).toBeGreaterThanOrEqual(2);
  });

  const NOM_SOURCE = /verlaufAkteur\(\)\?\.name|dispoName|personName|unterzeichnerName/;

  it("aucun n'y met une adresse : `wer` est un NOM", () => {
    for (const { no, l } of appels) {
      const wer = ((l.match(/wer:([^,]*)/) || [])[1] || "").trim();
      expect(wer, `App.jsx l.${no} passe une adresse comme \`wer\``).not.toMatch(/\.email/);
      //  Le nom vient soit de la ligne même, soit d'une variable posée juste
      //  au-dessus (l.8698 : `const werLoescht=verlaufAkteur()?.name||…`).
      if (NOM_SOURCE.test(wer)) continue;
      expect(wer, `App.jsx l.${no} : \`wer\` n'est ni un nom ni une variable`).toMatch(/^[A-Za-z_$][\w$]*$/);
      const avant = lignes.slice(Math.max(0, no - 6), no - 1).join("\n");
      const pose = new RegExp(`(?:const|let|var)\\s+${wer}\\s*=([^;]*)`).exec(avant);
      expect(pose, `App.jsx l.${no} : d'où vient \`${wer}\` ?`).not.toBe(null);
      expect(pose[1], `App.jsx l.${no} : \`${wer}\` doit venir d'un nom`).toMatch(NOM_SOURCE);
      expect(pose[1], `App.jsx l.${no} : \`${wer}\` porte une adresse`).not.toMatch(/\.email/);
    }
  });

  it("la porte, elle, écrit `wer` TEL QUEL — c'est donc à l'appelant de ne pas lui donner une adresse", () => {
    const cascade = readFileSync(path.resolve("src/lib/baustelleCascade.js"), "utf8");
    expect(cascade).toMatch(/baustellen: planNamen\(plan\), wer, grund/);
  });
});

describe("B10/P123 ③ la notification « droit retiré » ne porte pas d'adresse", () => {
  //  Quatre endroits la posent : `meldeZugangEntzug` (deux appels) et
  //  `rechtEntzogenNotif` (l'appel interne en raccourci, et celui des rôles).
  //  Celui qui nomme une personne À PARTIR d'une adresse doit passer par une
  //  fonction de noms — les autres ne touchent pas à l'adresse.
  const NOMS = /dispoName|personName|unterzeichnerName|nameAusEmail/;
  const appels = lignes
    .map((l, i) => ({ no: i + 1, l }))
    .filter((x) => /rechtEntzogenNotif\(|meldeZugangEntzug\(/.test(x.l) && !/^\s*(\/\/|\*|function )/.test(x.l));

  it("les appels sont bien là", () => {
    expect(appels.length).toBeGreaterThanOrEqual(4);
  });

  it("celui qui part d'une adresse la fait passer par une fonction de noms", () => {
    for (const { no, l } of appels) {
      if (!/\.email/.test(l)) continue;
      expect(NOMS.test(l), `App.jsx l.${no} nomme quelqu'un avec une adresse nue : ${l.trim().slice(0, 110)}`).toBe(true);
    }
  });

  it("aucun n'a `name:` qui retombe sur une adresse nue", () => {
    for (const { no, l } of appels) {
      const nom = (l.match(/name:([^,]*)/) || [])[1] || "";
      expect(nom, `App.jsx l.${no}`).not.toMatch(/\|\|\s*[A-Za-z_$][\w$]*\.email/);
    }
  });
});

describe("B10 ④ aucun autre endroit d'App.jsx ne prend une adresse pour un nom", () => {
  //  On ne regarde QUE les champs qui NOMMENT quelqu'un (`wer`, `akteur`,
  //  `erstelltVon`, `geaendertVon`, `unterzeichner`), et seulement quand une
  //  adresse y sert de valeur de repli. `email: account?.email` est un champ
  //  E-MAIL, pas un nom : il n'entre pas ici. `name:` non plus en général —
  //  la maison le remplit presque partout par ses fonctions de noms, et le
  //  seul cas fautif est tenu par ③.
  const SUSPECTS = /(?:^|[,{(\s])(wer|akteur|erstelltVon|geaendertVon|unterzeichner)\s*:\s*[^,;{}]{0,60}?\.email\b/;

  it("rien", () => {
    const fautifs = lignes
      .map((l, i) => ({ no: i + 1, l }))
      .filter((x) => SUSPECTS.test(x.l))
      .map((x) => `l.${x.no}: ${x.l.trim().slice(0, 120)}`);
    expect(fautifs).toEqual([]);
  });
});
