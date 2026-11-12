// ============================================================
//  05.09.2026 — S64 « Die Aufgabe, die eine Abteilung annimmt »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.2466).
//
//  LE RENDU DU MESUREUR, MOT POUR MOT : « Le bouton de création d'une
//  Aufgabe n'a pas été trouvé sur KOORDINATION > Koordination (écran de
//  rapports, pas de formulaire) ; l'entrée voisine "Alle Aufgaben" n'a pas
//  été essayée faute de temps. Aucune Aufgabe créée, donc toute la suite du
//  récit n'a pas été rejouée. » — huit cellules du tableau d'impact « non
//  lues », toutes en aval du premier geste.
//
//  CE QUE LA LECTURE DU CODE ÉTABLIT, ET CE BANC AVEC ELLE :
//   ① le geste de création EXISTE, à deux endroits — `AlleAufgaben`
//     (vue `todosall`, « ＋ Aufgabe zuweisen ») et `ZuweisenBox` du
//     GfCockpit (« ＋ Neue Aufgabe »). Le cockpit `koord` ne le portait pas
//     et, pire, ne MENAIT nulle part : il affiche « Aufgaben offen » et
//     « überfällig » sans une porte. C'est le tort C-16, une fois de plus —
//     réparé ici (l'action de l'en-tête, gardée par `istErreichbar`) ;
//   ② tout l'aval du récit — la cloche vers l'Abteilung et SON écran, la
//     proposition qui n'est pas une décision, l'acceptation datée UNE fois,
//     le refus de la seconde proposition, les lignes du Verlauf, le LN qui
//     ramène son fichier au dossier de la Baustelle, et le mois qu'aucune
//     Aufgabe ne verrouille — se joue ici porte par porte.
//
//  Rien n'est semé sous un nom réel : la Baustelle est `P-KETTE-S64-4101`,
//  l'Aufgabe porte le préfixe P-KETTE, et tout vit dans MEM (setDemo(true)).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { aufgabeZugewiesenNotif, organisationVorgeschlagenNotif, organisationAkzeptiertNotif }
  from "../../notifications/ereignisse.js";
import { istUeberfaellig, todoZusammenfassung } from "../logic.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { lnManagementRepository } from "../../ln/managementRepository.js";
import { LN_KEY } from "../../ln/repository.js";
import { postfachLn } from "../../dateien/logic.js";

const CHEFIN = "chefin";
const TITEL = "P-KETTE-S64 — LN für P-KETTE-S64-4101 bis 22.09 beschaffen";
const FRIST = "2026-09-22T00:00:00.000Z";     // la Frist du demandeur
const ORG_FRIST = "2026-09-21T00:00:00.000Z"; // celle que le porteur propose

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-KETTE Sabine", rolle: "Geschäftsführung" });
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

const glocke = (drole) => notificationsRepository.list({ art: "dispo", drole });
const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);
const holen = async (id) =>
  (await koordinationRepository.uebersicht()).todos.find((t) => t.id === id);

/** Le premier geste du récit : Sabine attribue à l'Abteilung `lnb`. */
const zuweisen = () => koordinationRepository.todoSpeichern({
  besitzerRolle: "lnb", titel: TITEL,
  beschreibung: "P-KETTE-S64-4101, -4102, -4103 ohne LN.",
  prioritaet: "wichtig", deadline: FRIST,
  quelle: "zugewiesen", zugewiesenVon: CHEFIN,
});

// ============================================================
//  ① LA PORTE DE L'ÉCRAN — le cockpit `koord` mène là où le geste vit
// ============================================================
describe("① KOORDINATION > Koordination : une porte vers l'écran de l'Aufgabe", () => {
  const src = readFileSync(
    new URL("../components/TeamleiterBereich.jsx", import.meta.url), "utf8");

  it("le cockpit `koord` porte une action vers `todosall`, gardée par le droit du profil", () => {
    const bloc = src.slice(src.indexOf("function KoordCockpit"), src.indexOf("② Alle Aufgaben"));
    expect(bloc).toContain('istErreichbar("todosall")');
    expect(bloc).toContain('goto("todosall")');
    // La forme de la maison : l'action vit dans l'en-tête (`.sec-act`), elle
    // ne s'imprime pas, et elle porte le libellé traduit du geste.
    expect(bloc).toContain('className="sec-act no-print"');
    expect(bloc).toContain('tt("Aufgabe zuweisen")');
  });

  it("le geste de création lui-même reste UNIQUE — il vit dans `AlleAufgaben`", () => {
    const alle = src.slice(src.indexOf("export function AlleAufgaben"));
    expect(alle).toContain('setForm({ ...LEER_TODO })');
    // Le cockpit ROUTE, il ne fabrique pas un second formulaire.
    const bloc = src.slice(src.indexOf("function KoordCockpit"), src.indexOf("② Alle Aufgaben"));
    expect(bloc).not.toContain("LEER_TODO");
    expect(bloc).not.toContain("AufgabeFormular");
  });
});

// ============================================================
//  ② L'ATTRIBUTION — 09 h 05, et la cloche de 09 h 06
// ============================================================
describe("② Sabine attribue à l'Abteilung `lnb`", () => {
  it("l'Aufgabe naît `zugewiesen`, propriétaire `lnb`, Frist 22.09", async () => {
    const t = await zuweisen();
    expect(t.besitzerRolle).toBe("lnb");
    expect(t.quelle).toBe("zugewiesen");
    expect(t.zugewiesenVon).toBe(CHEFIN);
    expect(String(t.deadline).slice(0, 10)).toBe("2026-09-22");
    expect(t.status).toBe("offen");
    expect(t.organisationStatus).toBeNull();
  });

  it("UNE cloche part vers `dispo:lnb` — et elle mène à la TodoEcke, pas au Wochenplan", async () => {
    await zuweisen();
    const bei = await glocke("lnb");
    const n = bei.filter((x) => x.typ === "aufgabe_zugewiesen");
    expect(n).toHaveLength(1);
    expect(n[0].prioritaet).toBe("wichtig");
    // La signature d'échec nommée par le scénario, épinglée : `plan`.
    expect(n[0].ziel).toEqual({ view: "todos" });
    expect(JSON.stringify(n[0].ziel)).not.toContain("plan");
    // Personne d'autre n'est réveillé : ce n'est pas une diffusion.
    expect((await glocke(CHEFIN)).filter((x) => x.typ === "aufgabe_zugewiesen")).toHaveLength(0);
    // Le payload lui-même nomme l'adresse de domaine, une seule.
    expect(aufgabeZugewiesenNotif("lnb", { titel: TITEL }).an).toBe("dispo:lnb");
  });

  it("le Verlauf porte la naissance, avec à qui / par qui / pour quand", async () => {
    const t = await zuweisen();
    const s = await spuren("aufgabe_angelegt", t.id);
    expect(s).toHaveLength(1);
    expect(s[0].details.besitzerRolle).toBe("lnb");
    expect(s[0].details.zugewiesenVon).toBe(CHEFIN);
    expect(String(s[0].details.deadline).slice(0, 10)).toBe("2026-09-22");
  });
});

// ============================================================
//  ③ LA PROPOSITION N'EST JAMAIS UNE DÉCISION — 09 h 40 / 09 h 41
// ============================================================
describe("③ Ralf soumet son organisation", () => {
  it("statut `vorgeschlagen`, Frist proposée 21.09 — et la Frist officielle NE BOUGE PAS", async () => {
    const t = await zuweisen();
    const o = await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: ORG_FRIST, wer: "lnb" });
    expect(o.organisationStatus).toBe("vorgeschlagen");
    expect(String(o.organisationDeadline).slice(0, 10)).toBe("2026-09-21");
    // La signature d'échec du scénario : « l'organisation de Ralf change la
    // deadline AVANT l'acceptation de Sabine ».
    expect(String(o.deadline).slice(0, 10)).toBe("2026-09-22");
    expect(o.organisationAkzeptiertAm).toBeUndefined();
    // Le travail commence : offen → in_arbeit, et l'histoire locale le dit.
    expect(o.status).toBe("in_arbeit");
    expect(o.statusVerlauf.at(-1)).toMatchObject({ von: "offen", nach: "in_arbeit" });
  });

  it("la cloche remonte au DEMANDEUR, vers l'écran Überwachung", async () => {
    const t = await zuweisen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: ORG_FRIST, wer: "lnb" });
    const n = (await glocke(CHEFIN)).filter((x) => x.typ === "aufgabe_organisation");
    expect(n).toHaveLength(1);
    expect(n[0].ziel).toEqual({ view: "ueberwachung" });
    expect(organisationVorgeschlagenNotif(CHEFIN, { titel: TITEL }).an).toBe("dispo:chefin");
    // Et le Verlauf retient la promesse d'échéance.
    const s = await spuren("aufgabe_organisation_vorgeschlagen", t.id);
    expect(s).toHaveLength(1);
    expect(String(s[0].details.organisationDeadline).slice(0, 10)).toBe("2026-09-21");
  });
});

// ============================================================
//  ④ L'ACCEPTATION — 11 h 20, et le double clic du bord (1)
// ============================================================
describe("④ Sabine accepte l'organisation", () => {
  const bisAkzeptiert = async () => {
    const t = await zuweisen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: ORG_FRIST, wer: "lnb" });
    const a = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    return { t, a };
  };

  it("statut `akzeptiert`, date d'acceptation posée, cloche au porteur", async () => {
    const { a } = await bisAkzeptiert();
    expect(a.organisationStatus).toBe("akzeptiert");
    expect(a.organisationAkzeptiertAm).toBeTruthy();
    const n = (await glocke("lnb")).filter((x) => x.typ === "aufgabe_organisation_ok");
    expect(n).toHaveLength(1);
    expect(organisationAkzeptiertNotif("lnb", { titel: TITEL }).an).toBe("dispo:lnb");
  });

  it("bord (1) — le SECOND clic ne re-date rien, ne re-trace rien, ne re-sonne pas", async () => {
    const { t, a } = await bisAkzeptiert();
    const wieder = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(wieder.organisationAkzeptiertAm).toBe(a.organisationAkzeptiertAm);
    expect(await spuren("aufgabe_organisation_akzeptiert", t.id)).toHaveLength(1);
    expect((await glocke("lnb")).filter((x) => x.typ === "aufgabe_organisation_ok")).toHaveLength(1);
  });

  it("bord (2) — une SECONDE organisation après acceptation est refusée, motif nommé", async () => {
    const { t } = await bisAkzeptiert();
    await expect(koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: "2026-09-25T00:00:00.000Z", wer: "lnb" }))
      .rejects.toThrow(/bereits akzeptiert/);
    const nach = await holen(t.id);
    expect(String(nach.organisationDeadline).slice(0, 10)).toBe("2026-09-21");
  });

  it("le Verlauf du récit tient en TROIS lignes côté Koordination, dans l'ordre", async () => {
    const { t } = await bisAkzeptiert();
    const liste = (await verlaufListe("koordination"))
      .filter((e) => e.ref === t.id).map((e) => e.aktion);
    expect(liste).toEqual(expect.arrayContaining([
      "aufgabe_angelegt", "aufgabe_organisation_vorgeschlagen", "aufgabe_organisation_akzeptiert",
    ]));
    // L'écran Verlauf rend le PLUS RÉCENT en tête : l'acceptation se lit
    // AU-DESSUS de la proposition, qui se lit au-dessus de la naissance.
    expect(liste.indexOf("aufgabe_organisation_akzeptiert"))
      .toBeLessThan(liste.indexOf("aufgabe_organisation_vorgeschlagen"));
    expect(liste.indexOf("aufgabe_organisation_vorgeschlagen"))
      .toBeLessThan(liste.indexOf("aufgabe_angelegt"));
  });
});

// ============================================================
//  ⑤ LE LN DU VENDREDI — il coche la Baustelle ET ramène son fichier
// ============================================================
describe("⑤ Kadir dépose, Ralf accepte", () => {
  // Une semaine P-KETTE, un seul Kasten, un seul jour travaillé.
  const WOCHE = {
    tag: "2026-W38", monday: "2026-09-14",
    blocks: [{ days: Array.from({ length: 7 }, (_, d) => (d === 4
      ? { uhrzeit: "06:00-14:00", kunde: "P-KETTE-S64-4101", anr: "A-KETTE-4101" }
      : {})) }],
  };
  const KEY = "2026-W38|0|4";

  it("l'acceptation pose `geprueft` et écrit `ln_akzeptiert` au journal", async () => {
    await lnManagementRepository.akzeptieren({
      key: KEY, rec: { st: "hochgeladen", wer: "P-KETTE Kadir", fileId: "p-kette-s64-ln", fname: "LN_P-KETTE-S64-4101.jpg" },
      akteur: "lnb", baustelle: "P-KETTE-S64-4101", wer: "P-KETTE Kadir",
    });
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("geprueft");
    expect(ln[KEY].pruefer).toBe("lnb");
    const s = (await verlaufListe("ln")).filter((e) => e.aktion === "ln_akzeptiert" && e.ref === KEY);
    expect(s).toHaveLength(1);
  });

  it("le dossier de la Baustelle montre le LN ET SON FICHIER — la pièce suit le LN accepté", async () => {
    await lnManagementRepository.akzeptieren({
      key: KEY, rec: { st: "hochgeladen", wer: "P-KETTE Kadir", fileId: "p-kette-s64-ln", fname: "LN_P-KETTE-S64-4101.jpg" },
      akteur: "lnb", baustelle: "P-KETTE-S64-4101", wer: "P-KETTE Kadir",
    });
    const ln = await sGet(LN_KEY, {});
    const vorher = postfachLn(WOCHE, 0, {});
    const nachher = postfachLn(WOCHE, 0, ln);
    // « P-4101 quitte "ohne LN" » : 1 → 0 sur ce Kasten.
    expect(vorher.ohneLn).toBe(1);
    expect(nachher.ohneLn).toBe(0);
    const tag = nachher.tage.find((x) => x.d === 4);
    expect(tag.ln).toBe(true);
    expect(tag.lnStatus).toBe("geprueft");
    expect(tag.lnDatei).toBe("p-kette-s64-ln");
    expect(tag.lnName).toBe("LN_P-KETTE-S64-4101.jpg");
  });
});

// ============================================================
//  ⑥ ABSCHLUSS — inchangé, et c'est la preuve
// ============================================================
describe("⑥ le mois ne se verrouille pas parce qu'on a donné une Aufgabe", () => {
  it("tout le cycle S64 ne touche jamais `state:monatsabschluss`", async () => {
    const t = await zuweisen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: ORG_FRIST, wer: "lnb" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(await sGet(ABSCHLUSS_KEY, null)).toBeNull();
    // Et l'écriture de la Koordination reste dans SA clé.
    expect(Object.keys(await sGet(KOORD_KEY, {}))).toContain("todos");
  });

  it("l'Aufgabe compte comme OUVERTE et n'est pas encore en retard le 20.09", async () => {
    const t = await zuweisen();
    await koordinationRepository.todoOrganisation({
      id: t.id, organisationDeadline: ORG_FRIST, wer: "lnb" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    const nach = await holen(t.id);
    expect(todoZusammenfassung([nach]).offen).toBe(1);
    expect(istUeberfaellig(nach, new Date("2026-09-20T12:00:00.000Z"))).toBe(false);
    // 05.09 — LA QUESTION QUE CE BANC AVAIT RENDUE À LE PROPRIÉTAIRE EST TRANCHÉE :
    // DÉCISION n°22, « Deux Fristen (S64) : L'ACCEPTÉE est opposable aux
    // compteurs et au tri ». Le banc constatait que `istUeberfaellig` ne lisait
    // que `deadline` (22.09) et jamais `organisationDeadline` (21.09) — 24 h à
    // 48 h de retard invisible sur tous les compteurs. La règle vit désormais
    // en un seul endroit (`massgeblicheFrist`) : tant que l'organisation n'est
    // que `vorgeschlagen`, la date du demandeur tient ; ACCEPTÉE, les deux
    // parties ont signé la même date, et c'est elle qui compte.
    expect(istUeberfaellig(nach, new Date("2026-09-21T23:00:00.000Z")),
      "la Frist acceptée (21.09) est opposable — décision 22").toBe(true);
    expect(istUeberfaellig(nach, new Date("2026-09-23T12:00:00.000Z"))).toBe(true);
    // …et tant qu'elle n'est que PROPOSÉE, la date du demandeur tient seule.
    expect(istUeberfaellig({ ...nach, organisationStatus: "vorgeschlagen" },
      new Date("2026-09-21T23:00:00.000Z")),
    "une date que le demandeur n'a pas signée n'oppose rien").toBe(false);
  });
});
