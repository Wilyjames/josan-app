// ============================================================
//  P3 P100 · part m-S3b · couloir RAPPELS, 14.11.2026 — UN RAPPEL DE
//  L'ASSISTANT PARTAIT CHEZ LE PREMIER HOMONYME, SANS UN MOT.
//
//  LE DÉFAUT, MESURÉ ET LOCALISÉ. L'assistant adresse son rappel par un NOM :
//  la porte `empfaengerFuer(name)` doit rendre « ma:<id> »
//  (lib/assistent/auftragLauf.js:196, modules/assistent/handeln.js:130). Elle
//  est fabriquée à DEUX endroits dans src/legacy/App.jsx (l. 5977 et 6171),
//  tous les deux ainsi :
//      empfaengerFuer:(n)=>{const m=maByName(data.stammdaten,n);
//                           return m&&m.id?"ma:"+m.id:null;}
//  et `maByName` est un `find` : il rend TOUJOURS le premier homonyme. Deux
//  « Thomas Müller », et le rappel part chez l'autre — avec l'assurance d'un
//  envoi réussi. C'est le même défaut que l'en-tête d'einsatzsteuerung/logic.js
//  nomme déjà pour le coût, le lit et la note.
//
//  JE NE TOUCHE PAS `maByName`, ET C'EST VOLONTAIRE. Trois appelants en
//  dépendent, dont deux portes d'argent (lohn.js:246 le matricule de la ligne
//  de paie, modules/lohn/logic.js:179 QUI A DROIT à ses majorations) : la faire
//  refuser casserait la paie pour corriger une cloche. La maison a DÉJÀ la
//  bonne porte, `personDerZelle` (einsatzsteuerung/logic.js), qui rend
//  `eindeutig: false` et « Mehrere Mitarbeiter mit diesem Namen » quand le nom
//  désigne deux personnes. Ce banc tient la règle qui en tire l'adresse.
//
//  SOUS AUS, LE COMPORTEMENT D'AUJOURD'HUI, À L'OCTET PRÈS — y compris son
//  défaut (clause ②). Les deux chemins comparent les noms de la MÊME façon :
//  `maByName` passe par `gleicherName` → `namensSchluessel` = clean+minuscules,
//  et `maSuchen` par le même `clean().toLowerCase()`. Le premier élément d'un
//  `filter` est celui d'un `find` : la clause ③ le mesure, elle ne le suppose
//  pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { empfaengerMaAdresse, ERINNERUNG_HOMONYM_SCHALTER } from "../../modules/notifications/logic.js";
import { personDerZelle, maSuchen } from "../../modules/einsatzsteuerung/logic.js";
import { maByName } from "../../lib/lohn.js";

const SD = Object.freeze({ mitarbeiter: [
  { id: 11, name: "Thomas Müller", tel: "+49 170 0000011" },
  { id: 12, name: "Thomas Müller", tel: "+49 170 0000012" },   // homonyme, fiche distincte
  { id: 13, name: "Kamil Nowak", tel: "+49 170 0000013" },
  { id: 14, name: "  Petra   Sommer ", tel: "+49 170 0000014" },   // espaces surnuméraires
]});
const adresse = (name, an) => empfaengerMaAdresse(personDerZelle(SD, { gemeldet: name }), { an });

describe("m-S3b ① un nom qui désigne UNE personne : l'adresse, dans les deux états", () => {
  it("le rappel part, et il part chez le bon homme", () => {
    for (const an of [false, true]) expect(adresse("Kamil Nowak", an), String(an)).toBe("ma:13");
  });

  it("les espaces surnuméraires des Stammdaten ne font pas perdre l'homme (n°320)", () => {
    for (const an of [false, true]) expect(adresse("Petra Sommer", an), String(an)).toBe("ma:14");
    expect(adresse("petra sommer", true)).toBe("ma:14");
  });

  it("un nom inconnu, ou vide, ne devient pas une adresse", () => {
    for (const an of [false, true]) for (const n of ["Erfunden Niemand", "", "   ", null, undefined])
      expect(adresse(n, an), `${an} ${String(n)}`).toBe(null);
  });
});

describe("m-S3b ② sous AUS, le comportement d'aujourd'hui — avec son défaut", () => {
  it("deux homonymes : l'adresse du PREMIER, comme maByName la rendait", () => {
    expect(adresse("Thomas Müller", false)).toBe("ma:11");
  });

  it("et c'est bien la MÊME adresse que la ligne d'App.jsx d'aujourd'hui", () => {
    const dHier = (n) => { const m = maByName(SD, n); return m && m.id ? "ma:" + m.id : null; };
    for (const n of ["Thomas Müller", "Kamil Nowak", "Petra Sommer", "Erfunden Niemand", ""])
      expect(adresse(n, false), n || "(vide)").toBe(dHier(n));
  });
});

describe("m-S3b ③ les deux portes comparent les noms de la MÊME façon (mesuré)", () => {
  it("le premier élément de maSuchen est celui que maByName rend", () => {
    for (const n of ["Thomas Müller", "thomas müller", "  Thomas  Müller ", "Kamil Nowak", "Petra Sommer"]) {
      const l = maSuchen(SD, n), m = maByName(SD, n);
      expect(l.length ? l[0] : null, n).toBe(m || null);
    }
  });

  it("et un nom qui ne désigne personne ne désigne personne des deux côtés", () => {
    expect(maSuchen(SD, "Erfunden Niemand")).toEqual([]);
    expect(maByName(SD, "Erfunden Niemand")).toBeUndefined();
  });
});

describe("m-S3b ④ sous EIN, un nom qui désigne DEUX personnes est REFUSÉ", () => {
  it("aucune adresse : le rappel ne part pas chez le premier venu", () => {
    expect(adresse("Thomas Müller", true)).toBe(null);
  });

  it("la casse et les espaces ne contournent pas le refus", () => {
    for (const n of ["thomas müller", "  Thomas   Müller  ", "THOMAS MÜLLER"])
      expect(adresse(n, true), n).toBe(null);
  });

  it("le refus ne se déguise pas en adresse vide : c'est null, et l'appelant le voit", () => {
    const a = adresse("Thomas Müller", true);
    expect(a).not.toBe("");
    expect(a).toBe(null);
  });

  it("l'homme dont l'identifiant ne désigne plus personne est refusé aussi", () => {
    // personDerZelle rend `quelle: "unbekannt"`, `eindeutig: false` : le repli
    // sur le nom serait exactement la faute que ce pas corrige.
    // Le champ d'identifiant de « gemeldet » s'appelle `maId` (ID_FELD) : mesuré,
    // après que mon premier décor l'eût supposé « gemeldetMaId » à tort.
    const p = personDerZelle(SD, { gemeldet: "Kamil Nowak", maId: "999" });
    expect(p.quelle).toBe("unbekannt");
    expect(p.eindeutig).toBe(false);
    expect(empfaengerMaAdresse(p, { an: true })).toBe(null);
  });

  it("ce qui n'est pas une personne résolue ne devient pas une adresse", () => {
    for (const p of [null, undefined, {}, { ma: null }, { ma: { id: null }, eindeutig: true }])
      expect(empfaengerMaAdresse(p, { an: true }), JSON.stringify(p)).toBe(null);
  });
});

describe("m-S3b ⑤ l'interrupteur, et les lignes d'App.jsx — POSÉES au 42 @3288c4f57e", () => {
  const LOGIC = readFileSync(new URL("../../modules/notifications/logic.js", import.meta.url), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("la clé est nommée une fois et lue par schalterAn", () => {
    expect(ERINNERUNG_HOMONYM_SCHALTER).toBe("glocke:erinnerung_homonym_refus");
    expect((code(LOGIC).match(/"glocke:erinnerung_homonym_refus"/g) || []).length).toBe(1);
    expect(code(LOGIC)).toMatch(/schalterAn\(ERINNERUNG_HOMONYM_SCHALTER\)/);
  });

  it("la règle ne connaît NI les Stammdaten NI maByName : elle reçoit la personne résolue", () => {
    // C'est ce qui lui évite d'importer einsatzsteuerung depuis notifications.
    const bloc = code(LOGIC).slice(code(LOGIC).indexOf("export function empfaengerMaAdresse"));
    expect(bloc.slice(0, 600)).not.toMatch(/maByName|stammdaten|maSuchen/);
  });

  it("la fiche du docs/schalter existe, nomme la clé et les deux lignes d'App.jsx", () => {
    const f = readFileSync(new URL("../../../docs/schalter/glocke-erinnerung-homonym-refus.md", import.meta.url), "utf8");
    expect(f).toMatch(/glocke:erinnerung_homonym_refus/);
    expect(f).toMatch(/5977/);
    expect(f).toMatch(/6171/);
  });

  it("TÉMOIN RETOURNÉ : App.jsx porte les DEUX lignes neuves, et plus l'ancienne", () => {
    // 14.11, 14:36Z. Ce fichier est un fichier à JETON : je ne l'écris pas.
    // Les lignes déposées (travail/M4/lignes/T42/P100-mS3b.txt) ont été POSÉES
    // par le porteur, au 42 @3288c4f57e. Comme annoncé dans le dépôt et dans le
    // commentaire d'origine de cette clause, on la RETOURNE — on ne la
    // supprime pas : elle garde la même force, dans l'autre sens.
    //
    // ⚠ Sur MA tête (m4/t42-rappels-1114) elle est ROUGE, et c'est juste : je
    // n'écris pas App.jsx, donc les lignes n'y sont pas. Elle devient verte à
    // l'assemblage, là où les lignes sont posées. Un rouge qui dit « la pose
    // n'est pas encore là » vaut mieux qu'un témoin qui ne dit plus rien.
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const ancienne = (APP.match(/empfaengerFuer:\(n\)=>\{const m=maByName\(data\.stammdaten,n\);/g) || []).length;
    const neuve = (APP.match(/empfaengerFuer:\(n\)=>empfaengerMaAdresse\(personDerZelle\(data\.stammdaten,\{gemeldet:n\}\)\)/g) || []).length;
    expect(neuve, "les deux fabriques d'empfaengerFuer passent par la règle").toBe(2);
    expect(ancienne, "plus aucune adresse par le PREMIER homonyme").toBe(0);
    // et l'import de la règle est là, sur la ligne 408 qui lit déjà ce module
    expect(APP, "empfaengerMaAdresse importé").toMatch(/empfaengerMaAdresse/);
    // `maByName` reste importé et utilisé ailleurs : la pose ne l'a pas retiré
    expect(APP, "maByName n'a pas été retiré d'App.jsx").toMatch(/maByName/);
  });
});
