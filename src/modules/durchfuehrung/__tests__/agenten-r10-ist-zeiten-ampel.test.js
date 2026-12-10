// ============================================================
//  R10 · IST-ZEITEN — L'AMPEL RÉCLAME LE RÉEL ET LIT LE PLAN.
//
//  CE QUI L'A FAIT NAÎTRE. §5.2 pose un point ROUGE, celui sans quoi la paie
//  serait fausse : « Ist-Zeiten fehlen — die Schicht zählt sonst 0 Stunden »
//  (abschluss.js l.40). Le dossier R10 le double de sa loi d'entrée 109,
//  « L'IST SE CORRIGE À LA MAIN » : le réel ne se déduit pas du plan, il se
//  saisit. Et le n°194, dix lignes plus bas dans le même fichier, a déjà payé
//  une fois le prix d'une question posée à la mauvaise donnée — `durchgefuehrt`
//  et `statusGesetzt` lisaient tous deux le statut du jour.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la chaîne complète, de la source du
//  chiffre à la question posée. `arbeitsliste` (logic.js l.156) construit chaque
//  ligne par `{ ...e }` — `e` est l'Einsatz du PLAN, et le dossier de constat
//  relu ligne 155 n'ajoute que `st`, `grundId`, `notiz`, `akteur`, `ts` : aucune
//  heure réelle. `abschlussDatenJeSchicht` (abschluss.js l.198) jugeait ensuite
//  `mitZeit` sur `z.von` / `z.bis`. C'étaient donc les heures PRÉVUES qui
//  répondent à la question « les heures réelles ont-elles été saisies ? ».
//
//  02.09.2026 — DÉCISION DE PROPRIETAIRE, LES 245. Le REFUTATEUR avait écarté ce
//  défaut (« règle de fond déguisée en bug ; le point rouge PEUT se lever —
//  une Schicht sans horaire au plan »). Re-vérifié ligne à ligne : c'est vrai,
//  mais il se levait sur le PLAN, jamais sur le RÉEL — aucune Ist-Zeit
//  n'entrait dans ce chemin. `abschlussDatenJeSchicht` prend donc un troisième
//  argument : le dossier des heures réelles (`ist`, clé `Einsatz.id`, la table
//  que PraesenzKontrolle remplit et que `lohnVoll` relit). Ce qui compte comme
//  heure SAISIE est la règle déjà écrite du module voisin (ln/klaerung.js
//  l.186, colonne « mit Ist-Zeit ») : `von` ET `bis` présents.
//
//  03.09.2026 — RELECTURE R10, LA CHAÎNE REPRISE DE BOUT EN BOUT. Sur l'écran
//  Durchführung elle est entière : `abschluss.js` l.232 lit `istZeiten[z.id]`,
//  `DurchfuehrungBoard.jsx` l.180 lui passe la table `ist` que l'écran tient
//  déjà en main, et `legacy/App.jsx` l.1734 la lui donne (`ist={props.ist}`).
//  Les preuves ci-dessous sont vertes, aucune n'est restée `it.fails`.
//  Restait UNE surface, mesurée ce soir-là : le Wochenplan porte SA propre
//  Ampel §5.2 et celle-là jugeait encore le réel sur l'horaire du PLAN.
//
//  03.09.2026, matin — PROPRIETAIRE TRANCHE (Q27, docs/AUTOPILOT/V10/
//  ENTSCHEIDUNGEN-31-2026-09-03.md). La seconde surface est fermée, avec une
//  DATE DE BASCULE : `export const ISTZEIT_PFLICHT_AB="2026-09-01"` (App.jsx
//  l.2267). Avant elle, l'ancien contrôle de format survit mot pour mot —
//  rendre l'exigence rétroactive repeindrait en rouge des mois de Schichten
//  dont l'Ist-Zeit n'est plus saisissable et dont la paie est déjà payée, et
//  une Ampel rouge sur du passé irréparable n'apprend qu'une chose : ignorer
//  la couleur. À partir d'elle, il faut une Ist-Zeit en table `ist`, clé
//  d'Einsatz de lib/woche.js, et de CHAQUE personne de la Schicht. La preuve
//  qui restait DEBOUT se retourne donc ici : elle ne dit plus « le chip lit le
//  plan », elle TIENT LA BASCULE — les deux côtés de la date.
//
//  R10 · A2 (un chiffre suivi de bout en bout), A11 (l'argent), A15 (entrée 109).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { arbeitsliste } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel, ISTZEIT_PFLICHT_AB } from "../abschluss.js";

const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const APRES = new Date("2026-07-20T23:30:00");
const week = { tag: "T", monday: MONTAG };
// Une Schicht PRÉVUE 07:00-15:00, constatée « durchgeführt », et pour laquelle
// personne n'a jamais saisi la moindre heure réelle.
const E = [{ id: "T_0_0_0", block: 0, tag: 0, pi: 0, name: "Anna",
  von: "07:00", bis: "15:00", baustelle: "Hafen" }];
const STATE_OHNE_IST = { "T_anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } };
// Le dossier des heures RÉELLES — la table `ist` de l'écran, clé `Einsatz.id`.
const IST_ECHT = { "T_0_0_0": { von: "07:12", bis: "16:40", st: "ok" } };

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

describe("R10 · A2 — KETTE : d'où vient l'heure que l'Ampel regarde", () => {
  it("la ligne de travail est bâtie sur l'Einsatz du PLAN, le constat n'ajoute pas d'heure", () => {
    expect(process.cwd()).toBeTruthy();
    const src = lies("../logic.js");
    expect(src).toContain("...e,");
    // le dossier relu n'apporte que ces cinq champs — aucun `von` / `bis`
    expect(src).toContain('status: (rec && rec.st) || "offen"');
    expect(src).toContain('grundId: (rec && rec.grundId) || ""');
    expect(src).not.toMatch(/von:\s*\(rec/);
    expect(src).not.toMatch(/bis:\s*\(rec/);
  });

  // 02.09.2026 — décision de Proprietaire, les 245. Cette assertion épinglait le
  // DÉFAUT : l'Ampel lisait `z.von` / `z.bis`, les heures du PLAN. Elle
  // épingle désormais la règle qui les remplace — l'Ampel va chercher le
  // relevé RÉEL dans `istZeiten`, à la clé `Einsatz.id`.
  //
  // 29.09.2026 · Z3 (clause 226) — LA QUESTION EST LA MÊME, CELUI QUI SAIT OÙ
  // EST LA RÉPONSE A CHANGÉ. Elle ne s'indexe plus à la main
  // (`(istZeiten || {})[z.id]`, l'une des cinq écritures de la même clé dans
  // le dépôt) : elle passe par la carte des Zeitbefunde, dont l'adaptateur est
  // la seule autorité sur la forme de cette clé (n°323).
  //
  // L'ASSERTION N'EST PAS AFFAIBLIE : elle épingle toujours que l'Ampel
  // regarde le RÉEL et jamais le plan, et elle épingle en plus que la lecture
  // à la main a DISPARU — c'est-à-dire exactement ce que Z3 promet.
  it("et l'Ampel pose sa question du réel au dossier des Ist-Zeiten", () => {
    const src = lies("../abschluss.js");
    expect(src).toContain("const rec = karte.istFuer(z);");
    expect(src, "la carte du Zeitbefund est la porte, et elle est nommée")
      .toContain('import { karteOder } from "../zeitbefund/leser.js";');
    expect(src).toContain('if (rec && String(rec.von || "").trim() && String(rec.bis || "").trim()) g.mitZeit += 1;');
    expect(src, "l'ancienne lecture du plan a bien disparu du calcul")
      .not.toContain('if (String(z.von || "").trim() && String(z.bis || "").trim()) g.mitZeit += 1;');
    expect(src, "et l'indexation à la main de `state:ist` aussi (Z3)")
      .not.toContain("(istZeiten || {})[z.id]");
    expect(src).toContain("Ist-Zeiten fehlen");
  });

  // ------------------------------------------------------------
  //  DÉFAUT RÉPARÉ — 03.09.2026, PROPRIETAIRE TRANCHE (Q27). LA MÊME QUESTION,
  //  SECONDE SURFACE, MAINTENANT FERMÉE.
  //  La réparation du 02.09 s'arrêtait à l'écran Durchführung. Le Kasten du
  //  Wochenplan porte SA propre Abschluss-Ampel §5.2 (« ✔ Vollständig »,
  //  legacy/App.jsx, PlanEdit), et celle-là posait la question du RÉEL à
  //  l'horaire du PLAN : `const zeitOk=/…/.test(D.uhrzeit||"")` puis
  //  `zeitenErfasst:zeitOk`.
  //  MESURÉ ALORS. Entrée : un jour PASSÉ, `D.uhrzeit = "07:00-15:00"`, des
  //  gens `gemeldet`, PAS UNE seule Ist-Zeit saisie (table `ist` vide).
  //  Sortie : zeitOk = true ⇒ Ampel VERTE, « Schicht ist vollständig ».
  //  CE QUE LA DÉCISION A CÂBLÉ. L'ancien contrôle garde son nom propre —
  //  `formatOk`, le format de la case `uhrzeit`, inchangé mot pour mot — et ne
  //  répond PLUS seul à la question du réel :
  //      const istPflicht=!!dd&&isoDay(dd)>=ISTZEIT_PFLICHT_AB;
  //      const zeitOk=istPflicht?(formatOk&&istAlleErfasst):formatOk;
  //  `istAlleErfasst` va chercher le relevé RÉEL dans la table `ist`, à la clé
  //  que la paie emploie (`${week.tag}_${bi}_${d}_${pi}`, lib/woche.js), et
  //  l'exige de CHAQUE personne de la Schicht — deux hommes dehors dont un
  //  seul a déclaré ses heures, c'est une Schicht dont le réel est incomplet
  //  et dont la paie du second vaudrait 0.
  //  LA PREUVE SE RETOURNE ET GARDE SON GESTE : elle mesurait « le chip lit le
  //  plan », elle mesure « le chip lit le réel À PARTIR DE LA DATE, et le plan
  //  seul avant ». Le côté ancien compte autant que le neuf : c'est lui qui
  //  empêche de repeindre en rouge des mois déjà payés.
  // ------------------------------------------------------------
  it("RÉPARÉ — le chip §5.2 du Wochenplan ne juge plus le réel sur le seul horaire du PLAN", () => {
    const app = lies("../../../legacy/App.jsx");
    // La bascule est NOMMÉE et exportée : un seuil de date ne se devine pas
    // dans une comparaison en ligne, il se cite.
    //
    // 03.09.2026, vague de rejeu — LE DOUBLON EST TOMBÉ. La date vivait en DEUX
    // exemplaires : `export const ISTZEIT_PFLICHT_AB="2026-09-01"` dans
    // legacy/App.jsx ET dans durchfuehrung/abschluss.js. Le propriétaire
    // d'App.jsx a fermé la fin ouverte que ce fichier nommait lui-même
    // (abschluss.js l.30-31) : App.jsx IMPORTE désormais la nôtre et se
    // contente de la ré-exporter. Une seule autorité, ici — donc c'est ici que
    // le banc la lit, et là-bas qu'il vérifie qu'elle est bien importée.
    expect(ISTZEIT_PFLICHT_AB, "l'autorité unique de la bascule").toBe("2026-09-01");
    expect(app, "App.jsx ne re-déclare plus la date, il la prend chez nous")
      .not.toContain('export const ISTZEIT_PFLICHT_AB="2026-09-01";');
    expect(app).toMatch(/import \{[^}]*ISTZEIT_PFLICHT_AB[^}]*\} from "\.\.\/modules\/durchfuehrung\/abschluss\.js";/);
    expect(app).toContain("export { ISTZEIT_PFLICHT_AB };");
    expect(app).toContain("const istPflicht=!!dd&&isoDay(dd)>=ISTZEIT_PFLICHT_AB;");
    // L'ancien contrôle survit — sous son vrai nom, et il ne SUFFIT plus.
    // 10.12 — fb5a30d51f (planung:audit_fix_1208, AUS) : sous AN le format se juge comme le champ (uhrzeitWieFeld) ;
    // AUS = le contrôle d'hier mot pour mot. Dans les deux cas il ne SUFFIT plus (zeitOk ci-dessous).
    expect(app).toContain("const formatOk=auditFix1208An()?(!!clean(D.uhrzeit)&&uhrzeitWieFeld(D.uhrzeit)):/^\\s*\\d{1,2}[:.]\\d{2}\\s*-\\s*\\d{1,2}[:.]\\d{2}\\s*$/.test(String(D.uhrzeit||\"\").replace(/[\\s(,/]+(?:ohne\\s*pause|p(?:ause)?\\s*[:=]?\\s*0+\\s*(?:min\\.?|[\\'′])?)\\s*\\)?\\s*$/i,\"\"));");   // hotfix 13.11 lohn ohne Pause, décision M4 (b) …hzvj : épingle réécrite DÉCLARÉE (le juge lit l heure sans le marqueur « ohne Pause / P0 »)
    expect(app).toContain("const zeitOk=istPflicht?(formatOk&&istAlleErfasst):formatOk;");
    // Et la question du réel part vers la table `ist`, clé d'Einsatz de
    // lib/woche.js — plus vers `D.uhrzeit`.
    expect(app).toContain("const r=ist&&ist[`${week.tag}_${bi}_${d}_${pi}`];");
    expect(app).toContain("return !!(r&&clean(r.von)&&clean(r.bis));});");
    // L'ancienne ligne — le format seul, juste avant l'appel à l'Ampel —
    // n'existe plus nulle part dans le fichier.
    expect(app, "le Kasten répondait « Ist-Zeiten erfasst ? » avec le format de D.uhrzeit")
      .not.toContain('const zeitOk=/^\\s*\\d{1,2}[:.]\\d{2}\\s*-\\s*\\d{1,2}[:.]\\d{2}\\s*$/.test(D.uhrzeit||"");');
  });

  it("RÉPARÉ — la mesure du dossier, retournée : sans Ist-Zeit, le 03.09 rougit et le 31.08 non", () => {
    const app = lies("../../../legacy/App.jsx");
    // La date vient de l'autorité UNIQUE — le module. App.jsx ne s'importe pas
    // dans un banc (src/supabase.js touche `window` dès le chargement) : on
    // vérifie donc dans son TEXTE qu'il la reçoit d'ici, et on la lit ici.
    const AB = ISTZEIT_PFLICHT_AB;
    expect(AB).toBe("2026-09-01");
    expect(app).toMatch(/import \{[^}]*ISTZEIT_PFLICHT_AB[^}]*\} from "\.\.\/modules\/durchfuehrung\/abschluss\.js";/);
    // La règle du chip, isolée de React — mot pour mot la ligne `zeitOk`.
    const zeitOk = (tag, formatOk, istAlleErfasst) =>
      (tag >= AB ? (formatOk && istAlleErfasst) : formatOk);
    // L'ENTRÉE DU DOSSIER : `D.uhrzeit = "07:00-15:00"` (format valide), des
    // gens gemeldet, et la table `ist` vide.
    const ampelAm = (tag, istAlleErfasst) => abschlussAmpel({
      durchgefuehrt: true, statusGesetzt: true, teamErfasst: true,
      zeitenErfasst: zeitOk(tag, true, istAlleErfasst),
    });
    // Avant la bascule : rien ne rougit rétroactivement.
    expect(ampelAm("2026-08-31", false).ampel).toBe("gruen");
    // À partir d'elle : le point ROUGE de §5.2, celui de ce dossier.
    const heute = ampelAm("2026-09-03", false);
    expect(heute.ampel).toBe("rot");
    expect(heute.abschliessbar).toBe(false);
    expect(heute.punkte.map((p) => p.was))
      .toContain("Ist-Zeiten fehlen — die Schicht zählt sonst 0 Stunden");
    // Et la condition se REMPLIT : un relevé réel rend la Schicht clôturable.
    // Sans ce sens-là, « rouge » ne serait qu'un mur.
    expect(ampelAm("2026-09-03", true).ampel).toBe("gruen");
  });

  it("…et le dossier RÉEL est bien en main dans ce composant (SAIN)", () => {
    const app = lies("../../../legacy/App.jsx");
    // `PlanEdit` reçoit la table `ist` en prop — celle-là même que la paie relit.
    expect(app).toMatch(/function PlanEdit\(\{[^}]*\bist\b/);
    // 01.10.2026 · L'UPDATE 10 A RENDU CETTE GARDE PLUS FORTE, pas plus faible.
    //  L'ancienne forme épinglait le littéral `lohnVoll(sd,e,e.date,ist&&ist[e.id])`,
    //  c'est-à-dire la table BRUTE des heures lue directement. Depuis
    //  l'agrégateur unique, les heures passent par la carte du Befund
    //  (`befundKarteHier.istFuer(e)`), qui est la MÊME source que la paie relit,
    //  et c'est précisément ce que ce cas voulait dire par « le dossier RÉEL est
    //  en main ». On épingle donc la règle et non plus une chaîne : chaque appel
    //  de la paie dans cet hôte reçoit sa quatrième main de la carte du Befund,
    //  et aucun ne la reçoit de la table brute.
    //  La fenêtre se prend par INDEX et non par une parenthèse fermante : un
    //  appel tient sur deux lignes et contient d'autres appels, donc toute
    //  tentative de délimiter la parenthèse s'arrête au premier `)` venu et
    //  déclare l'appel « sans carte » alors que sa carte est à la ligne d'après.
    const appels = [...app.matchAll(/lohnVoll\(/g)].map((m) => app.slice(m.index, m.index + 300));
    expect(appels.length, "la paie est bien appelée dans cet hôte").toBeGreaterThan(3);
    expect(app, "la forme brute d'avant l'update 10 ne revient pas")
      .not.toContain("lohnVoll(sd,e,e.date,ist&&ist[e.id])");
    expect(appels.filter((a) => /befundKarteHier\.istFuer\(|bef\.istFuer\(/.test(a)).length,
      "chaque appel de la paie prend ses heures à la carte du Befund").toBe(appels.length);
  });

  it("le constat sans heures réelles produit bien une ligne, avec les heures du plan (SAIN)", () => {
    const [z] = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    expect(z.status).toBe("durchgefuehrt");
    expect(z.von).toBe("07:00"); // celles du PLAN — le constat n'en a saisi aucune
    expect(z.bis).toBe("15:00");
  });

  // DÉFAUT RÉPARÉ — 02.09.2026, décision de Proprietaire, les 245.
  // Le point ROUGE « Ist-Zeiten fehlen » ne se levait jamais pour une Schicht
  // dont le PLAN portait un horaire, c'est-à-dire pour presque toutes : la
  // clôture se déclarait complète sur des heures que personne n'avait
  // constatées, et c'est ce chiffre-là qui paie (entrée 109, frontière R2/R1).
  // Le REFUTATEUR avait écarté le défaut (« règle de fond ; le point rouge PEUT
  // se lever — une Schicht sans horaire »). Re-vérifié : il se levait sur le
  // PLAN, jamais sur le réel. Les deux preuves passent d'`it.fails` à `it`.
  it("aucune heure réelle saisie ⇒ zeitenErfasst est FAUX", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich");
    expect(d.zeitenErfasst).toBe(false);
  });

  it("et l'Ampel refuse de clôturer tant que le réel manque", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const a = abschlussAmpel(abschlussDatenJeSchicht(liste, () => "Erfolgreich")[0]);
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });

  // L'AUTRE SENS — sans quoi « rouge » ne serait qu'un mur : le point tombe
  // dès que le relevé RÉEL existe, et pas avant. C'est la question posée par
  // le titre du dossier : « le point rouge se lève-t-il avec de vraies
  // Ist-Zeiten ? » — désormais oui, et seulement avec elles.
  it("un relevé RÉEL saisi lève le point et rend la Schicht clôturable", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", IST_ECHT);
    expect(d.zeitenErfasst).toBe(true);
    const a = abschlussAmpel(d);
    expect(a.ampel).toBe("gruen");
    expect(a.abschliessbar).toBe(true);
  });

  it("un relevé COMMENCÉ mais sans heure de fin ne compte pas pour saisi", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const halb = { "T_0_0_0": { von: "07:12", bis: "", st: "ok" } };
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", halb);
    expect(d.zeitenErfasst).toBe(false);
  });

  it("le relevé d'une AUTRE Schicht ne blanchit pas celle-ci", () => {
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    const fremd = { "T_9_9_9": { von: "07:12", bis: "16:40", st: "ok" } };
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", fremd);
    expect(d.zeitenErfasst).toBe(false);
  });

  it("les heures du PLAN, seules, ne répondent plus à la question du réel", () => {
    // La ligne porte 07:00-15:00 au plan — et le dossier réel est vide.
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    expect(liste[0].von).toBe("07:00");
    expect(abschlussDatenJeSchicht(liste, () => "Erfolgreich", {})[0].zeitenErfasst)
      .toBe(false);
  });

  it("la règle §5.2 elle-même est bien câblée quand la donnée dit non (SAIN)", () => {
    const a = abschlussAmpel({ zeitenErfasst: false });
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });
});

describe("R10 · A5/A14 — les bords de l'Ampel de clôture (SAIN)", () => {
  it("un chantier sans matériel n'a pas de matériel manquant", () => {
    const a = abschlussAmpel({});
    expect(a.ampel).toBe("gruen");
    expect(a.punkte).toEqual([]);
  });

  it("ZÉRO position sans affectation n'est pas un blocage", () => {
    expect(abschlussAmpel({ kostenOhneZuordnung: 0 }).ampel).toBe("gruen");
  });

  it("une journée dont AUCUNE ligne n'est constatée n'ouvre pas de dossier", () => {
    const liste = arbeitsliste(week, {}, APRES, E);
    expect(liste[0].status).toBe("offen");
    expect(abschlussDatenJeSchicht(liste, () => "Erfolgreich")).toEqual([]);
  });

  it("une ligne encore ouverte tient le point ROUGE « Durchführung nicht bestätigt »", () => {
    const misch = [...E, { block: 0, tag: 0, pi: 1, name: "Bernd", von: "07:00", bis: "15:00" }];
    const liste = arbeitsliste(week, STATE_OHNE_IST, APRES, misch);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich");
    expect(d.durchgefuehrt).toBe(false);
    expect(abschlussAmpel(d).ampel).toBe("rot");
  });
});
