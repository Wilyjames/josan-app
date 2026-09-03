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
//  02.09.2026 — DÉCISION DE WILFRID, LES 245. Le REFUTATEUR avait écarté ce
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
//  Reste UNE surface, mesurée ce soir : le Wochenplan porte SA propre Ampel
//  §5.2 (App.jsx l.3529-3553) et celle-là juge encore le réel sur l'horaire du
//  PLAN. Hors propriété de cet agent — la preuve reste DEBOUT, plus bas.
//
//  R10 · A2 (un chiffre suivi de bout en bout), A11 (l'argent), A15 (entrée 109).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { arbeitsliste } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel } from "../abschluss.js";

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

  // 02.09.2026 — décision de Wilfrid, les 245. Cette assertion épinglait le
  // DÉFAUT : l'Ampel lisait `z.von` / `z.bis`, les heures du PLAN. Elle
  // épingle désormais la règle qui les remplace — l'Ampel va chercher le
  // relevé RÉEL dans `istZeiten`, à la clé `Einsatz.id`.
  it("et l'Ampel pose sa question du réel au dossier des Ist-Zeiten", () => {
    const src = lies("../abschluss.js");
    expect(src).toContain("const rec = (istZeiten || {})[z.id];");
    expect(src).toContain('if (rec && String(rec.von || "").trim() && String(rec.bis || "").trim()) g.mitZeit += 1;');
    expect(src, "l'ancienne lecture du plan a bien disparu du calcul")
      .not.toContain('if (String(z.von || "").trim() && String(z.bis || "").trim()) g.mitZeit += 1;');
    expect(src).toContain("Ist-Zeiten fehlen");
  });

  // ------------------------------------------------------------
  //  DÉFAUT — 03.09.2026, R10 · A2 : LA MÊME QUESTION, UNE SECONDE SURFACE.
  //  La réparation du 02.09 s'arrête à l'écran Durchführung. Le Kasten du
  //  Wochenplan porte SA propre Abschluss-Ampel §5.2 (« ✔ Vollständig »,
  //  legacy/App.jsx l.3529-3553), et celle-là pose encore la question du RÉEL
  //  à l'horaire du PLAN :
  //      l.3535  const zeitOk=/…\d{1,2}[:.]\d{2}-\d{1,2}[:.]\d{2}…/.test(D.uhrzeit||"")
  //      l.3540  zeitenErfasst:zeitOk
  //  MESURÉ. Entrée : un jour PASSÉ, `D.uhrzeit = "07:00-15:00"`, des gens
  //  `gemeldet`, et PAS UNE seule Ist-Zeit saisie (table `ist` vide).
  //  Sortie actuelle : zeitOk = true ⇒ zeitenErfasst = true ⇒ Ampel VERTE,
  //  « Schicht ist vollständig ». Sortie attendue (Q21, décision de Wilfrid
  //  des 245) : le point ROUGE « Ist-Zeiten fehlen — die Schicht zählt sonst
  //  0 Stunden ». La donnée manquante est à portée de main : `PlanEdit`
  //  (l.2153) reçoit déjà la prop `ist`, et la clé est celle que la paie
  //  emploie — `${week.tag}_${bi}_${d}_${pi}` (lib/woche.js l.335).
  //  HORS PROPRIÉTÉ de cet agent (src/legacy/App.jsx n'est pas dénoncé par ce
  //  banc et 41 agents y passent la même nuit) : la preuve reste DEBOUT et se
  //  retournera le jour où ce chip ira lire le réel.
  // ------------------------------------------------------------
  it.fails("DÉFAUT — le chip §5.2 du Wochenplan juge encore le réel sur l'horaire du PLAN", () => {
    const app = lies("../../../legacy/App.jsx");
    expect(app, "le Kasten répond « Ist-Zeiten erfasst ? » avec le format de D.uhrzeit")
      .not.toContain("zeitenErfasst:zeitOk");
  });

  it("…et pourtant le dossier RÉEL est déjà en main dans ce composant (SAIN)", () => {
    const app = lies("../../../legacy/App.jsx");
    // `PlanEdit` reçoit la table `ist` en prop — celle-là même que la paie relit.
    expect(app).toMatch(/function PlanEdit\(\{[^}]*\bist\b/);
    expect(app).toContain("lohnVoll(sd,e,e.date,ist&&ist[e.id])");
  });

  it("le constat sans heures réelles produit bien une ligne, avec les heures du plan (SAIN)", () => {
    const [z] = arbeitsliste(week, STATE_OHNE_IST, APRES, E);
    expect(z.status).toBe("durchgefuehrt");
    expect(z.von).toBe("07:00"); // celles du PLAN — le constat n'en a saisi aucune
    expect(z.bis).toBe("15:00");
  });

  // DÉFAUT RÉPARÉ — 02.09.2026, décision de Wilfrid, les 245.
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
