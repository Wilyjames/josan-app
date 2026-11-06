// ============================================================
//  Wortlaut 226 : la clause que ce banc prouve (citation exacte pour la couverture de la loi, scripts/v10/loi).
//  Z1 · ÉTAGE CHAÎNE — LES SEPT COMMANDES, LEUR PORTE ET LEURS REFUS.
//  29.09.2026 · update 17, clause 226 ; phase C bis du concept (Wortlaut 219).
//
//  CE BANC NE LIT PAS DU CODE : il joue les gestes contre un vrai magasin
//  (mémoire), et mesure l'EFFET — ce qui est écrit dans `state:anwesen`,
//  `state:ist`, `state:antraege` et le sidecar, et ce qui est REFUSÉ. Un geste
//  se mesure par son effet dans le magasin, jamais par le clic
//  ([[un-bouton-qui-ouvre-une-question]]).
//
//  LES CINQ REFUS QUE LA CLAUSE 226 EXIGE, ET QU'ON JOUE ICI :
//   ① un droit refusé, et NOMMÉ (matrice `zeitbefund`, une seule entrée) ;
//   ② un mois clos ;
//   ③ une correction sans catégorie ;
//   ④ le Sakra hors de son équipe (et hors de son jour, et qui qualifie) ;
//   ⑤ `nach_plan` jamais implicite.
//  Chaque refus DIT POURQUOI — [[refus-motif-obligatoire]] : un message qui
//  dit seulement « non » ne fait que déplacer la question.
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « Z1-PRÜFSTAND », semaine du 21.09.2026. Rien de personnel n'entre ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell, SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { eKey } from "../adapter.js";
import { zeitbefundId, KANAELE } from "../logic.js";
import { zeitbefundRepository, ALTE_LESER, spiegelNoetig } from "../repository.js";

const TAG = "21.09-27.09.26";
const MONTAG_ISO = "2026-09-21";
const NORA = "Nora Falkenbach";
const TOMASZ = "Tomasz Wierzbicki";
const SID = "sid-z1-erfunden-montag";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const ORT2 = { weekTag: TAG, bi: 0, d: 0, pi: 1 };
const K = eKey(TAG, 0, 0, 0);

const eventlog = () => sGet("state:eventlog", []);
const anwesen = () => sGet("state:anwesen", {});
const istZeiten = () => sGet("state:ist", {});
const sidecar = () => sGet("state:zeitbefunde", {});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); vi.useRealTimers(); });

// ============================================================
//  ① LA MATRICE — UNE SEULE ENTRÉE POUR TOUTE LA SAISIE DES HEURES.
// ============================================================
describe("Z1 ① une seule entrée de matrice garde les sept commandes", () => {
  it("le domaine existe, avec EXACTEMENT les six profils de la clause 226", () => {
    expect(SCHREIB_BEREICHE.zeitbefund, "le domaine `zeitbefund`").toBeTruthy();
    expect([...SCHREIB_BEREICHE.zeitbefund.standard].sort())
      .toEqual(["chefin", "einsatzleiter", "lnb", "lohn", "master", "teamleiter"]);
    for (const r of ["master", "chefin", "einsatzleiter", "teamleiter", "lohn", "lnb"])
      expect(darfSchreiben("zeitbefund", r, null), r).toBe(true);
    for (const r of ["verwaltung", "material", "statistiker", "kraftstoff", "projektmanager"])
      expect(darfSchreiben("zeitbefund", r, null), r).toBe(false);
  });

  it("un profil hors du domaine est REFUSÉ, et le refus nomme le rôle et le domaine", async () => {
    setVerlaufAkteur({ name: "Materialwirtschaft (erfunden)", drole: "material" });
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "abwesend", grund: "Krank (AU)",
      akteur: "Material" })).rejects.toThrow(/Berechtigung.*Material.*Zeiterfassung/s);
    expect(await anwesen(), "rien n'a été écrit").toEqual({});
    expect(await sidecar(), "le sidecar non plus").toEqual({});
  });

  it("la surcharge Schreibrechte continue de s'appliquer", async () => {
    setSchreibRechteAktuell({ zeitbefund: ["material"] });
    setVerlaufAkteur({ name: "Materialwirtschaft (erfunden)", drole: "material" });
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend", akteur: "Material" });
    expect((await anwesen())[K].st).toBe("anwesend");
    // …et le Teamleiter, que la surcharge n'a pas repris, n'écrit plus.
    setVerlaufAkteur({ name: "TL (erfunden)", drole: "teamleiter" });
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: TOMASZ }, ort: ORT2, status: "anwesend", akteur: "TL" }))
      .rejects.toThrow(/Berechtigung/);
    // master reste indécochable (Q9).
    setVerlaufAkteur({ name: "Admin (erfunden)", drole: "master" });
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: TOMASZ }, ort: ORT2, status: "anwesend", akteur: "Admin" });
    expect((await anwesen())[eKey(TAG, 0, 0, 1)].st).toBe("anwesend");
  });

  it("hors session (banc, semis, rejeu), la porte se tait — elle ne retire rien", async () => {
    setVerlaufAkteur(null);
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend", akteur: "System" });
    expect((await anwesen())[K].st).toBe("anwesend");
  });

  it("LIRE ne se refuse jamais — le droit de regarder vit dans les vues", async () => {
    setVerlaufAkteur({ name: "Materialwirtschaft (erfunden)", drole: "material" });
    await expect(zeitbefundRepository.list()).resolves.toEqual({});
  });
});

// ============================================================
//  ④ LE SAKRA — SA PROPRE ÉQUIPE, LE JOUR MÊME, SANS QUALIFIER.
// ============================================================
describe("Z1 ④ le Sakra signale, et ses trois bornes tiennent à la PORTE", () => {
  const meldung = (extra = {}) => zeitbefundRepository.melden({
    sid: SID, tag: MONTAG_ISO, person: { name: TOMASZ }, ort: ORT2,
    status: "abwesend", melderTeam: "Z1-PRÜFSTAND Gleis 3",
    schichtTeam: "Z1-PRÜFSTAND Gleis 3", heute: MONTAG_ISO,
    melder: "Sakra (erfunden)", ...extra });

  it("sa propre équipe, le jour même : la Meldung entre et laisse sa ligne", async () => {
    await meldung();
    expect((await anwesen())[eKey(TAG, 0, 0, 1)])
      .toMatchObject({ st: "abwesend", name: TOMASZ });
    const log = await eventlog();
    const ligne = log.find((e) => e.aktion === "zeitbefund_gemeldet");
    expect(ligne, "chaque Meldung laisse une ligne (n°158, décision 38)").toBeTruthy();
    expect(ligne.akteur).toBe("Sakra (erfunden)");
    expect(ligne.vorher).toBe("offen");
    expect(ligne.nachher).toBe("abwesend");
    // …et la provenance est rangée, avec son canal.
    const id = zeitbefundId({ sid: SID, person: { name: TOMASZ } });
    expect((await sidecar())[id].quellen.praesenz)
      .toMatchObject({ wer: "Sakra (erfunden)", kanal: "sakra" });
  });

  it("une AUTRE équipe : refusé, et le refus dit laquelle", async () => {
    await expect(meldung({ schichtTeam: "Z1-ANDERE-BAUSTELLE" }))
      .rejects.toThrow(/eigene Team|andere/i);
    expect(await anwesen()).toEqual({});
  });

  it("un AUTRE jour : refusé, et le refus dit qui s'en charge", async () => {
    await expect(meldung({ heute: "2026-09-22" }))
      .rejects.toThrow(/heute|Einsatzleitung/i);
    expect(await anwesen()).toEqual({});
  });

  it("le Sakra ne QUALIFIE pas : un motif dans sa Meldung est refusé", async () => {
    await expect(meldung({ grund: "Krank (AU)" }))
      .rejects.toThrow(/qualifiziert|Einsatzleitung/i);
    expect(await anwesen()).toEqual({});
  });

  it("la qualification DÉJÀ écrite survit à la Meldung (KONF2 ④, 05.09)", async () => {
    // L'Einsatzleitung a qualifié : « Krank (AU) ».
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: TOMASZ }, ort: ORT2, status: "abwesend", grund: "Krank (AU)",
      akteur: "Einsatzleitung (erfunden)" });
    // Le Sakra repointe « abwesend » depuis le chantier, sans motif.
    await meldung();
    expect((await anwesen())[eKey(TAG, 0, 0, 1)].grund,
      "le motif de l'Einsatzleitung n'est pas effacé").toBe("Krank (AU)");
    // …et il TOMBE dès qu'il le déclare présent : il n'y a plus d'absence à motiver.
    await meldung({ status: "anwesend" });
    expect((await anwesen())[eKey(TAG, 0, 0, 1)].grund).toBeUndefined();
  });
});

// ============================================================
//  LA QUALIFICATION — LE MOTIF EST PFLICHT (S05).
// ============================================================
describe("Z1 · qualifier une absence sans motif n'est pas un constat", () => {
  it("`abwesend` sans motif est refusé, et le refus dit pourquoi", async () => {
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "abwesend", grund: "",
      akteur: "Einsatzleitung (erfunden)" }))
      .rejects.toThrow(/Grund ist Pflicht/);
    expect(await anwesen()).toEqual({});
  });

  it("`anwesend` n'accuse personne et n'exige rien", async () => {
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend",
      akteur: "Einsatzleitung (erfunden)" });
    expect((await anwesen())[K].st).toBe("anwesend");
  });

  it("un statut inconnu, un canal inconnu : deux refus nommés", async () => {
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "vielleicht" }))
      .rejects.toThrow(/Präsenzstatus/);
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend", kanal: "telepathie" }))
      .rejects.toThrow(/Kanal/);
    expect(await anwesen()).toEqual({});
  });
});

// ============================================================
//  LES HEURES RÉELLES — À CÔTÉ DU PRÉVU.
// ============================================================
describe("Z1 · l'Ist se pose à côté du plan, jamais par-dessus", () => {
  it("von, bis, pause et abgleich arrivent dans state:ist ; la ligne est au Verlauf", async () => {
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, von: "06:00", bis: "14:40", pause: 45,
      abgleich: "offen", planNetto: 480, akteur: "Einsatzleitung (erfunden)" });
    expect((await istZeiten())[K]).toMatchObject({ von: "06:00", bis: "14:40",
      pause: 45, st: "offen", plan: 480 });
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_ist_gesetzt");
    expect(ligne.vorher).toBe("—");
    expect(ligne.nachher).toBe("06:00–14:40");
  });

  it("sans Schicht, il n'y a pas d'heures — et le refus le dit", async () => {
    await expect(zeitbefundRepository.istSetzen({ tag: MONTAG_ISO,
      person: { name: NORA }, von: "06:00", bis: "14:00" }))
      .rejects.toThrow(/Schicht/);
  });
});

// ============================================================
//  L'ABSENCE SUR UNE PÉRIODE.
// ============================================================
describe("Z1 · une absence est une période, et elle se range chez les Anträge", () => {
  it("trois jours : un Antrag, trois entrées de sidecar, une ligne de Verlauf", async () => {
    await zeitbefundRepository.abwesenheitEintragen({ person: { name: NORA },
      von: "2026-09-22", bis: "2026-09-24", art: "urlaub",
      akteur: "Lohnbuchhaltung (erfunden)", kanal: "lohn" });
    const liste = await sGet("state:antraege", []);
    expect(liste).toHaveLength(1);
    expect(liste[0]).toMatchObject({ name: NORA, typ: "urlaub", von: "2026-09-22",
      bis: "2026-09-24", status: "genehmigt" });
    const S = await sidecar();
    for (const t of ["2026-09-22", "2026-09-23", "2026-09-24"]) {
      const id = zeitbefundId({ tag: t, person: { name: NORA } });
      expect(S[id], `le ${t}`).toBeTruthy();
      expect(S[id].quellen.abwesenheit.kanal).toBe("lohn");
    }
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_abwesenheit");
    expect(ligne.nachher).toBe("urlaub 2026-09-22–2026-09-24");
  });

  it("une période sans art, sans bornes, ou à l'envers : trois refus nommés", async () => {
    const base = { person: { name: NORA }, akteur: "Lohn" };
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...base, von: "", bis: "", art: "urlaub" }))
      .rejects.toThrow(/Zeitraum/);
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...base,
      von: "2026-09-24", bis: "2026-09-22", art: "urlaub" })).rejects.toThrow(/Ende|Anfang/);
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...base,
      von: "2026-09-22", bis: "2026-09-22", art: "" })).rejects.toThrow(/Art/);
    expect(await sGet("state:antraege", []), "rien n'est entré").toEqual([]);
  });
});

// ============================================================
//  ③ LA CORRECTION — CATÉGORIE, TEXTE, « GESEHEN ».
// ============================================================
describe("Z1 ③ une correction sans catégorie n'est pas une correction", () => {
  const corriger = (extra = {}) => zeitbefundRepository.korrigieren({
    sid: SID, tag: MONTAG_ISO, person: { name: NORA }, ort: ORT,
    kategorie: "zeit_falsch", text: "40 Minuten zu viel erfasst",
    akteur: "Lohnbuchhaltung (erfunden)", rolle: "lohn", ...extra });

  it("sans catégorie : refusé, et le refus dit ce qui manque", async () => {
    await expect(corriger({ kategorie: "" })).rejects.toThrow(/Kategorie ist Pflicht/);
    await expect(corriger({ kategorie: "erfundene_kategorie" }))
      .rejects.toThrow(/Kategorie/);
    await expect(corriger({ text: "" })).rejects.toThrow(/Text ist Pflicht/);
    expect(await sidecar(), "rien n'est entré").toEqual({});
  });

  it("avec catégorie et texte : elle s'AJOUTE, elle n'écrase pas (append-only)", async () => {
    const un = await corriger();
    const deux = await corriger({ kategorie: "tippfehler", text: "Name vertauscht" });
    const id = zeitbefundId({ sid: SID, person: { name: NORA } });
    const k = (await sidecar())[id].korrekturen;
    expect(k).toHaveLength(2);
    expect(k[0].id).toBe(un.id);
    expect(k[1].id).toBe(deux.id);
    expect(k[0].gesehen, "personne n'a encore vu").toBeNull();
  });

  it("le « gesehen » n'appartient qu'à chefin, teamleiter et master", async () => {
    const korr = await corriger();
    const id = zeitbefundId({ sid: SID, person: { name: NORA } });
    for (const r of ["lohn", "einsatzleiter", "lnb", "verwaltung"]) {
      // Un refus après l'autre, et l'ordre importe : chacun doit échouer seul.
      await expect(zeitbefundRepository.korrekturAlsGelesen({ id, korrekturId: korr.id,
        rolle: r, akteur: r })).rejects.toThrow(/gesehen/);
    }
    const vu = await zeitbefundRepository.korrekturAlsGelesen({ id, korrekturId: korr.id,
      rolle: "teamleiter", akteur: "TL (erfunden)" });
    expect(vu.gesehen).toMatchObject({ von: "TL (erfunden)", rolle: "teamleiter" });
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_korrektur_gesehen");
    expect(ligne, "le « gesehen » laisse sa ligne").toBeTruthy();
  });

  it("une correction inconnue est refusée — et rien n'est inventé pour la trouver", async () => {
    await expect(zeitbefundRepository.korrekturAlsGelesen({ id: "s:x|p:y",
      korrekturId: "nie-gesehen", rolle: "master" })).rejects.toThrow(/Korrektur/);
  });
});

// ============================================================
//  ② LE MOIS CLOS.
// ============================================================
describe("Z1 ② un mois clos refuse — et il nomme ce qu'il refuse", () => {
  // La clé du magasin est `state:monatsabschluss` (abschluss/repository.js,
  // `ABSCHLUSS_KEY`). Ce banc l'a d'abord écrite sous un autre nom et la
  // clôture n'existait pas : la garde passait, et le banc l'a dit. On pose
  // donc la clé que le repository LIT, jamais celle qu'on croit qu'il lit.
  const schliessen = async () => {
    await sSet("state:monatsabschluss", { "2026-09": { status: "geschlossen",
      ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn (erfunden)" } });
  };

  it("la qualification d'un mois clos est refusée sans profil ni motif", async () => {
    await schliessen();
    await expect(zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend",
      akteur: "Lohn", rolle: "lohn" })).rejects.toThrow(/Profil|Grund/);
    expect(await anwesen(), "rien n'a traversé la clôture").toEqual({});
  });

  it("une correction MOTIVÉE par un profil autorisé passe, et porte son NOM", async () => {
    await schliessen();
    const korr = await zeitbefundRepository.korrigieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, kategorie: "zeit_falsch",
      text: "40 Minuten zu viel erfasst — Nachtrag nötig",
      akteur: "Geschäftsführung (erfunden)", rolle: "chefin" });
    expect(korr.kategorie).toBe("zeit_falsch");
    const log = await eventlog();
    expect(log.some((e) => e.aktion === "zeitbefund_korrigiert_nach_abschluss"),
      "§5.2 : une correction sur un mois clos ne se noie pas dans les autres").toBe(true);
    expect(log.some((e) => e.aktion === "zeitbefund_korrigiert"),
      "…et ne porte pas AUSSI le nom ordinaire").toBe(false);
  });

  it("un mois OUVERT ne change rien : le geste de tous les jours reste", async () => {
    await sSet("state:monatsabschluss", { "2026-08": { status: "geschlossen" } });
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend",
      akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    expect((await anwesen())[K].st).toBe("anwesend");
  });
});

// ============================================================
//  ⑤ « NACH PLAN » NE SE DÉDUIT JAMAIS.
// ============================================================
describe("Z1 ⑤ reprendre les heures du plan est une DÉCISION, jamais un défaut", () => {
  const lignes = () => [
    { sid: SID, tag: MONTAG_ISO, person: { name: NORA }, ort: ORT,
      von: "06:00", bis: "14:00", planNetto: 480 },
    { sid: SID, tag: MONTAG_ISO, person: { name: TOMASZ }, ort: ORT2,
      von: "06:00", bis: "14:00", planNetto: 480 },
  ];

  it("sans confirmation explicite : REFUSÉ, et rien n'est écrit", async () => {
    await expect(zeitbefundRepository.kastenNachPlan({ eintraege: lignes(),
      akteur: "Einsatzleitung (erfunden)" })).rejects.toThrow(/Entscheidung|bestätigt/i);
    expect(await istZeiten()).toEqual({});
  });

  it("confirmé : les heures entrent, et CHAQUE valeur porte le canal `nach_plan`", async () => {
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: lignes(), akteur: "Einsatzleitung (erfunden)" });
    expect(r.anzahl).toBe(2);
    expect((await istZeiten())[K]).toMatchObject({ von: "06:00", bis: "14:00", plan: 480 });
    const S = await sidecar();
    for (const nom of [NORA, TOMASZ]) {
      const id = zeitbefundId({ sid: SID, person: { name: nom } });
      expect(S[id].quellen.ist.kanal, `${nom} : la source est visible`).toBe("nach_plan");
    }
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_nach_plan");
    expect(ligne.nachher).toBe("2");
  });

  it("une heure DÉJÀ saisie n'est jamais recouverte — et le saut est NOMMÉ", async () => {
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, von: "06:00", bis: "15:20",
      akteur: "Einsatzleitung (erfunden)" });
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: lignes(), akteur: "Einsatzleitung (erfunden)" });
    expect(r.anzahl).toBe(1);
    expect(r.uebersprungen).toEqual([{ name: NORA, grund: "schon erfasst" }]);
    expect((await istZeiten())[K].bis, "la mesure a résisté au plan").toBe("15:20");
  });

  it("un Kasten sans heures au plan : refusé, et le refus dit qu'il n'y a rien à reprendre", async () => {
    await expect(zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [{ ...lignes()[0], von: "", bis: "" }] }))
      .rejects.toThrow(/Planzeiten|nichts/i);
  });
});

// ============================================================
//  LE MIROIR — TANT QU'UN LECTEUR LIT.
// ============================================================
describe("Z1 · le miroir vers les anciennes clés, et la liste qui le décide", () => {
  it("les trois clés ont leurs lecteurs NOMMÉS — jamais une impression", () => {
    expect(Object.keys(ALTE_LESER).sort())
      .toEqual(["state:anwesen", "state:durchfuehrung", "state:ist"]);
    for (const [key, leser] of Object.entries(ALTE_LESER)) {
      expect(leser.length, `${key} sans lecteur nommé`).toBeGreaterThan(0);
      for (const l of leser) expect(l, `${key} : « ${l} »`).toMatch(/^src\//);
      expect(spiegelNoetig(key), `${key} : le miroir reste`).toBe(true);
    }
    expect(spiegelNoetig("state:zeitbefunde"),
      "une clé sans lecteur ancien n'a pas de miroir").toBe(false);
  });
});

// ============================================================
//  LES CODES D'ACTION — K-1676, ET LES SIX LANGUES.
// ============================================================
describe("Z1 · chaque acte a son nom au journal", () => {
  it("les neuf codes du Zeitbefund ont leur libellé allemand", () => {   // H3 (06.11.2026) : + zeitbefund_korrigiert_monat_unlesbar
    for (const c of ["zeitbefund_gemeldet", "zeitbefund_qualifiziert",
      "zeitbefund_ist_gesetzt", "zeitbefund_abwesenheit", "zeitbefund_korrigiert",
      "zeitbefund_korrigiert_nach_abschluss", "zeitbefund_korrektur_gesehen",
      "zeitbefund_nach_plan", "zeitbefund_korrigiert_monat_unlesbar"]) {
      expect(AKTION_LABEL[c], `« ${c} » sans libellé`).toBeTruthy();
      expect(AKTION_LABEL[c], `« ${c} » : libellé paresseux`).not.toBe(c.replace(/_/g, " "));
      expect(AKTION_LABEL[c]).not.toMatch(/_/);
    }
  });

  it("les six canaux de la clause 226, et pas un de plus", () => {
    expect([...KANAELE].sort())
      .toEqual(["einsatzleiter", "import", "lnb", "lohn", "nach_plan", "sakra"]);
  });
});

// ============================================================
//  LA SURFACE PUBLIQUE — LA PORTE PAR LAQUELLE Z2, Z3 ET Z4 ENTRENT.
//
//  Trois missions vont importer ce module, et aucune ne doit aller chercher un
//  chemin interne : un import profond fige la structure du dossier et se casse
//  au premier déplacement. Ce banc mesure que `index.js` rend bien tout ce que
//  l'écran (Z2), les lecteurs (Z3) et l'intégration (Z4) auront à demander —
//  un export oublié ne se voit qu'au moment où quelqu'un en a besoin.
// ============================================================
describe("Z1 · index.js rend toute l'API nommée, et elle est complète", () => {
  it("les vingt-huit portes de la surface existent et sont du bon type", async () => {
    const M = await import("../index.js");
    const FONKTIONEN = ["zeitbefundId", "idTeile", "leererZeitbefund", "quelleVon",
      "quelleFehler", "praesenzStatusFehler", "praesenzGrundFehler", "praesenzMeta",
      "sakraFehler", "korrekturKategorieLabel", "korrekturFehler", "gesehenFehler",
      "nachPlanFehler", "wasFehlt", "offeneNamen", "zeitbefundAus",
      "zurueckInAlteSchluessel", "zeitbefundFinden", "eKey", "spiegelNoetig"];
    for (const n of FONKTIONEN) expect(M[n], n).toBeTypeOf("function");
    for (const n of ["ZEITBEFUND_KEY", "ZEITBEFUND_BEREICH"]) expect(M[n], n).toBeTypeOf("string");
    for (const n of ["KANAELE", "PRAESENZ_STATUS", "DURCH_STATUS", "KORREKTUR_KATEGORIEN",
      "GESEHEN_ROLLEN", "ZEITBEFUND_QK"]) expect(Array.isArray(M[n]), n).toBe(true);
    for (const n of ["PRAESENZ_META", "ALTE_LESER", "zeitbefundRepository"])
      expect(M[n], n).toBeTypeOf("object");
    // Les sept commandes de la clause 226, par leur nom — plus, depuis le
    // 29.09 (Gate Sweep, RÜCKWEG), les trois chemins de retour et la marque de
    // lecture sous son nom de marque (`korrekturAlsGelesen`).
    for (const p of ["melden", "qualifizieren", "istSetzen", "abwesenheitEintragen",
      "durchfuehrungSetzen", "korrigieren", "kastenNachPlan", "korrekturAlsGelesen", "list",
      "qualifizierungZuruecknehmen", "abwesenheitZuruecknehmen", "kastenNachPlanZuruecknehmen"])
      expect(M.zeitbefundRepository[p], p).toBeTypeOf("function");
    expect(M.ZEITBEFUND_BEREICH, "le domaine de la matrice").toBe("zeitbefund");
  });
});

// ============================================================
//  29.09.2026 — LES CHEMINS DE RETOUR (Gate Sweep, contrôle RÜCKWEG).
//  Ce qu'une porte pose, une porte sœur le reprend : avec un MOTIF, sous la
//  même garde, et avec sa propre ligne. Mesuré par l'EFFET dans le magasin.
// ============================================================
describe("Z1 · ce qu'une porte pose, une porte sœur le reprend — avec motif", () => {
  const AKTEUR = "Einsatzleitung (erfunden)";
  const nachPlan = () => [
    { sid: SID, tag: MONTAG_ISO, person: { name: NORA }, ort: ORT, von: "06:00", bis: "14:00", planNetto: 480 },
    { sid: SID + "-2", tag: MONTAG_ISO, person: { name: TOMASZ }, ort: ORT2, von: "06:00", bis: "14:00", planNetto: 480 },
  ];

  it("une qualification reprise : la case redevient offen, la provenance tombe, la ligne dit qui et pourquoi", async () => {
    await zeitbefundRepository.qualifizieren({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, status: "anwesend", akteur: AKTEUR });
    expect((await anwesen())[K].st).toBe("anwesend");
    // sans motif : refusé, et rien ne bouge
    await expect(zeitbefundRepository.qualifizierungZuruecknehmen({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, akteur: AKTEUR })).rejects.toThrow(/Grund/);
    expect((await anwesen())[K].st).toBe("anwesend");
    const r = await zeitbefundRepository.qualifizierungZuruecknehmen({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, akteur: AKTEUR, grund: "Verwechslung der Person" });
    expect(r.status).toBe("offen");
    expect((await anwesen())[K]).toBeUndefined();
    const id = zeitbefundId({ sid: SID, tag: MONTAG_ISO, person: { name: NORA } });
    expect((await sidecar())[id].quellen.praesenz).toBeUndefined();
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_qualifizierung_zurueck");
    expect(ligne).toMatchObject({ vorher: "anwesend", nachher: "offen", grund: "Verwechslung der Person" });
  });

  it("une absence reprise : l'Antrag du bureau disparaît, les journées perdent leur provenance, la ligne le dit", async () => {
    await zeitbefundRepository.abwesenheitEintragen({ person: { name: NORA },
      von: "2026-09-22", bis: "2026-09-24", art: "urlaub", akteur: AKTEUR, kanal: "lohn" });
    const [antrag] = await sGet("state:antraege", []);
    await expect(zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: antrag.id, akteur: AKTEUR }))
      .rejects.toThrow(/Grund/);
    await expect(zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: "gibt-es-nicht",
      akteur: AKTEUR, grund: "falsch erfasst" })).rejects.toThrow(/gibt es nicht/);
    const weg = await zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: antrag.id,
      akteur: AKTEUR, grund: "falsch erfasst" });
    expect(weg.id).toBe(antrag.id);
    expect(await sGet("state:antraege", [])).toEqual([]);
    const S = await sidecar();
    for (const t of ["2026-09-22", "2026-09-23", "2026-09-24"]) {
      const id = zeitbefundId({ tag: t, person: { name: NORA } });
      expect(S[id].quellen.abwesenheit, "le " + t).toBeUndefined();
    }
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_abwesenheit_zurueck");
    expect(ligne).toMatchObject({ vorher: "urlaub 2026-09-22–2026-09-24", nachher: "—", grund: "falsch erfasst" });
  });

  it("les heures reprises du plan se retirent — et SEULEMENT elles : une Ist saisie par quelqu'un reste", async () => {
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: nachPlan(), akteur: AKTEUR });
    expect(Object.keys(await istZeiten())).toHaveLength(2);
    // Nora corrige sa journée à la main : ce n'est plus « nach Plan ».
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG_ISO,
      person: { name: NORA }, ort: ORT, von: "06:00", bis: "15:20", akteur: AKTEUR });
    await expect(zeitbefundRepository.kastenNachPlanZuruecknehmen({ eintraege: nachPlan(), akteur: AKTEUR }))
      .rejects.toThrow(/Grund/);
    const r = await zeitbefundRepository.kastenNachPlanZuruecknehmen({ eintraege: nachPlan(),
      akteur: AKTEUR, grund: "der Kasten fiel aus" });
    expect(r.anzahl).toBe(1);
    expect(r.uebersprungen).toEqual([{ name: NORA, grund: "nicht nach Plan gesetzt" }]);
    const I = await istZeiten();
    expect(I[K].bis, "la mesure de Nora a résisté").toBe("15:20");
    expect(I[eKey(TAG, 0, 0, 1)], "les heures du plan de Tomasz sont reprises").toBeUndefined();
    const S = await sidecar();
    expect(S[zeitbefundId({ sid: SID + "-2", tag: MONTAG_ISO, person: { name: TOMASZ } })].quellen.ist).toBeUndefined();
    expect(S[zeitbefundId({ sid: SID, tag: MONTAG_ISO, person: { name: NORA } })].quellen.ist.kanal).toBe("einsatzleiter");
    const ligne = (await eventlog()).find((e) => e.aktion === "zeitbefund_nach_plan_zurueck");
    expect(ligne).toMatchObject({ vorher: "1", nachher: "—", grund: "der Kasten fiel aus" });
  });

  it("les quatre codes d'action neufs portent leur libellé", () => {
    for (const a of ["zeitbefund_durchfuehrung", "zeitbefund_qualifizierung_zurueck",
      "zeitbefund_abwesenheit_zurueck", "zeitbefund_nach_plan_zurueck"])
      expect(AKTION_LABEL[a], a).toBeTypeOf("string");
  });
});
