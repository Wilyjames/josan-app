// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — LE TRANSVERSAL DU LIEU
//
//  Dossier IV : « Concurrence : deux sessions sur le meme dossier
//  documentaire ; un controle pendant une bascule de regime. Integrite : le
//  type supprime et ses documents ; la cascade vers la planbarkeit
//  (l'assistant, la porte, les cinq surfaces gesperrt d'accord). Panne : le
//  depot interrompu. Repetition : le double depot. Cles du territoire :
//  dokumentTypen, maDokumente, maFunktionen dans state:verwaltung ; le
//  regime dans app:stammdaten. »
//  « FRONTIERES NOMMEES : R8, R4, R12, R17, R22. Une frontiere se prouve
//  des deux cotes. »
//
//  Ce banc joue les cinq volets. Les frontieres sont jouees de CE cote :
//  ce que R07 EMET (le contrat) et ce que R07 CONSOMME du voisin est
//  mesure ici ; le versant voisin se prouve chez lui, et la ligne exacte
//  lui est rendue.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, VERWALTUNG_KEY, QUALIS_KEY } from "../repository.js";
import { maPlanbar, nichtPlanbar, laeuftAbListe, schulungsSperren, inSchulung,
  dokumentRegel, DOKUMENT_REGEL_STANDARD, kostenSumme } from "../logic.js";
import { darfEingeplantWerden, sperrPraedikat, sperrText, SPERRE, schulungAm } from "../../einsatzsteuerung/logic.js";

const NOW = new Date("2026-09-03T09:00:00");
const MA = { id: "P-T-ma", name: "P-T, Max" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · TRANSVERSAL — CONCURRENCE", () => {
  it("① deux sessions deposent en meme temps sur le MEME dossier : aucune ecriture n'est avalee", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Typ", kategorie: "schein", pflicht: true });
    // Le repository est SERIALISE par clef (`seriellesRepository`) : les deux
    // gestes s'executent l'un apres l'autre sur l'etat le plus recent.
    await Promise.all([
      verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2027-01-01" }),
      verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-autre", typId: t.id, ablaufAm: "2027-02-02" }),
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "aucune des deux sessions n'a ecrase l'autre").toHaveLength(2);
    expect(u.maDokumente.map((d) => d.mitarbeiterId).sort()).toEqual(["P-T-autre", "P-T-ma"]);
  });

  it("② un CONTROLE pendant une bascule de regime : les deux gestes aboutissent, et le resultat est celui des deux", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Bascule", kategorie: "schein", pflicht: false });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await Promise.all([
      verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Kontrolleur" }),
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef"),
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen[0].pflicht, "la bascule a eu lieu").toBe(true);
    expect(u.maDokumente[0].pruefung.status, "le controle aussi").toBe("geprueft");
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar,
      "et l'homme n'est pas bloque par un controle qui a bien eu lieu").toBe(true);
    const log = await verlaufListe("verwaltung");
    expect(log.filter((e) => e.aktion === "dokument_geprueft"), "chaque geste a SA ligne").toHaveLength(1);
    expect(log.filter((e) => e.aktion === "dokumenttyp_pflicht_geaendert")).toHaveLength(1);
  });

  it("③ deux bascules Pflicht concurrentes sur le meme type ne se marchent pas dessus (n402)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Zwei", kategorie: "schein", pflicht: false });
    await Promise.all([
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef"),
      verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef"),
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen[0].pflicht, "deux bascules : retour au depart, pas une seule appliquee deux fois").toBe(false);
  });
});

describe("R07 · TRANSVERSAL — INTEGRITE ET CASCADES", () => {
  it("① le type supprime et ses documents : la suppression est REFUSEE tant qu'un document vivant le porte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Traeger", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-autre", typId: t.id, ablaufAm: "2027-01-01" });
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung")).rejects.toThrow(/Noch 2 Dokument/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen, "le catalogue est intact apres le refus").toHaveLength(1);
  });

  it("② LA CASCADE VERS LA PLANBARKEIT : les surfaces qui disent « gesperrt » sont d'accord entre elles (n334)", async () => {
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (Proprietaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // L'homme de ce banc n'a aucune fonction au registre et la Schicht n'en porte pas (la porte le lit Helfer,
    // Meldung 10) : l'accord des cinq surfaces se mesure donc sur un Pflicht que la décision ne touche pas. Le
    // Bahnarzt est mesuré à la fin du banc, sur la règle nouvelle.
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Pflichtnachweis", kategorie: "medizinisch", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2025-06-30",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const k = { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen };

    // (1) la fonction pure — celle que la Verwaltung affiche
    const p = maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW);
    // (2) la liste des hommes — celle du GF-Cockpit et du Teamleiter
    const liste = nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    // (3) la PORTE — celle de l'ecran ET de l'ecriture (R8)
    const porte = darfEingeplantWerden(MA, { datum: "2026-09-10" }, k);
    // (4) le predicat fige, celui qu'on passe aux deux cotes
    const praedikat = sperrPraedikat(k)(MA, { datum: "2026-09-10" });
    // (5) l'echeancier — celui de la cloche et du Todo
    const ab = laeuftAbListe(u.maDokumente, u.dokumentTypen, [MA], NOW);

    expect(p.planbar).toBe(false);
    expect(liste).toHaveLength(1);
    expect(porte.erlaubt).toBe(false);
    expect(praedikat.erlaubt).toBe(false);
    expect(ab).toHaveLength(1);
    // Et le MOTIF est le meme partout — pas « un homme » d'un cote et « un papier » de l'autre.
    expect(p.gruende[0].typName).toBe("P-T-Pflichtnachweis");
    expect(liste[0].gruende[0].typName).toBe("P-T-Pflichtnachweis");
    expect(porte.gruende.find((g) => g.code === SPERRE.DOKUMENT).text).toBe("P-T-Pflichtnachweis");
    expect(sperrText(porte.gruende)).toBe("P-T-Pflichtnachweis (abgelaufen)");
    expect(ab[0].typName).toBe("P-T-Pflichtnachweis");

    // Le deblocage se propage aux CINQ d'un seul geste.
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2028-06-30",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u2 = await verwaltungRepository.uebersicht();
    const k2 = { maDokumente: u2.maDokumente, dokumentTypen: u2.dokumentTypen, maFunktionen: u2.maFunktionen };
    expect(maPlanbar(u2.maDokumente, u2.dokumentTypen, [], NOW).planbar).toBe(true);
    expect(nichtPlanbar([MA], u2.maDokumente, u2.dokumentTypen, u2.maFunktionen, NOW)).toHaveLength(0);
    expect(darfEingeplantWerden(MA, { datum: "2026-09-10" }, k2).erlaubt).toBe(true);

    // 10.11.2026 : Bahnarzt périmé, homme inscrit Sipo + Helfer — le radar, la porte et le prédicat disent la même
    // chose, FONCTION PAR FONCTION : fermé comme Sipo, ouvert comme Helfer.
    const arzt = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: arzt.id, ablaufAm: "2025-06-30",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u3 = await verwaltungRepository.uebersicht();
    const fn3 = { "P-T-ma": ["100 SI", "200 HELFER"] };
    const k3 = { maDokumente: u3.maDokumente, dokumentTypen: u3.dokumentTypen, maFunktionen: fn3 };
    const radar3 = nichtPlanbar([MA], u3.maDokumente, u3.dokumentTypen, fn3, NOW);
    expect(radar3.map((x) => [x.alleFunktionen, x.gesperrteFunktionen])).toEqual([[false, ["100"]]]);
    for (const tuer of [darfEingeplantWerden, (m, s) => sperrPraedikat(k3)(m, s)]) {
      const sipo = tuer(MA, { datum: "2026-09-10", funktion: "100 SI" }, k3);
      expect(sipo.erlaubt).toBe(false);
      expect(sipo.gruende.filter((g) => g.code === SPERRE.DOKUMENT).map((g) => [g.text, g.funktionen]))
        .toEqual([["P-T-Bahnarzt-Untersuchung", ["100"]]]);
      for (const fn of ["200 HELFER", "250 BAE", "300 SAS"])
        expect(tuer(MA, { datum: "2026-09-10", funktion: fn }, k3).erlaubt, fn).toBe(true);
    }
    expect(sperrPraedikat(k2)(MA, { datum: "2026-09-10" }).erlaubt).toBe(true);
    expect(laeuftAbListe(u2.maDokumente, u2.dokumentTypen, [MA], NOW)).toHaveLength(0);
  });

  it("③ les CLEFS du territoire sont celles que le dossier nomme, et le regime vit AILLEURS", async () => {
    await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Clef", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: (await verwaltungRepository.uebersicht()).dokumentTypen[0].id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.funktionenSetzen("P-T-ma", ["100 SI"], "P-Verwaltung");
    const S = await sGet(VERWALTUNG_KEY, null);
    for (const clef of ["dokumentTypen", "maDokumente", "maFunktionen"])
      expect(S[clef], `state:verwaltung porte ${clef}`).toBeDefined();
    expect(S.maFunktionen["P-T-ma"]).toEqual(["100 SI"]);
    // Le regime N'EST PAS ici : il vient d'app:stammdaten, en argument.
    expect(S.dokumentRegel, "le regime ne vit pas dans state:verwaltung").toBeUndefined();
    expect(dokumentRegel(null), "sans reglage, le defaut historique").toBe(DOKUMENT_REGEL_STANDARD);
    expect(dokumentRegel({ dokumentRegel: "n-importe-quoi" }), "une valeur inconnue retombe au defaut").toBe(DOKUMENT_REGEL_STANDARD);
    expect(dokumentRegel({ dokumentRegel: "auch_fehlend" })).toBe("auch_fehlend");
  });
});

describe("R07 · TRANSVERSAL — PANNE et REPETITION (le depot interrompu, le double depot)", () => {
  it("① le double depot ne double NI le compteur d'hommes NI le compteur de papiers", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Doppelt", kategorie: "schein", pflicht: true });
    const dok = { mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2026-09-15",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } };
    await verwaltungRepository.dokumentSpeichern(dok);
    await verwaltungRepository.dokumentSpeichern(dok);
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente, "deux gestes, deux exemplaires — rien n'est perdu").toHaveLength(2);
    expect(nichtPlanbar([MA], u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW), "un homme").toHaveLength(0);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, [MA], NOW), "un fait").toHaveLength(1);
  });

  it("② la trace d'une repetition reste lisible : deux gestes, deux lignes — jamais une ligne pour deux", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-Spur", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "P-K", notiz: "P-T motif 1" });
    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-K" });
    const log = await verlaufListe("verwaltung");
    expect(log.filter((e) => e.aktion === "dokument_unklar")).toHaveLength(1);
    expect(log.filter((e) => e.aktion === "dokument_geprueft")).toHaveLength(1);
    expect(log.find((e) => e.aktion === "dokument_geprueft").vorher, "l'enchainement se relit").toBe("unklar");
  });
});

describe("R07 · TRANSVERSAL — LES FRONTIERES NOMMEES, prouvees de CE cote", () => {
  it("R8 (la porte du planning) — la porte APPELLE ma regle, elle ne la recopie pas ; le refus n'ecrit rien", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-R8", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2025-01-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const vorher = JSON.stringify(await sGet(VERWALTUNG_KEY, null));
    const porte = darfEingeplantWerden(MA, { datum: "2026-09-10" },
      { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen });
    expect(porte.erlaubt).toBe(false);
    expect(JSON.stringify(await sGet(VERWALTUNG_KEY, null)),
      "un refus n'ecrit rien — le magasin est bit pour bit celui d'avant").toBe(vorher);
    // Wortlaut 171, versant R8 : un nom qui ne designe aucun salarie enregistre.
    // MA moitie du contrat est celle-ci — sans personne resolue, il n'y a AUCUN
    // dossier a juger, et la porte le DIT par son drapeau `unbekannt` au lieu
    // d'inventer un motif documentaire. Le verdict final sur ce drapeau (le
    // cinquieme verrou de SPERRE.UNBEKANNT) appartient a R08.
    const inconnu = darfEingeplantWerden(null, { datum: "2026-09-10", gemeldet: "P-T-inconnu" },
      { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen });
    expect(inconnu.unbekannt, "R07 fournit les documents ; R08 prouve le versant porte").toBe(true);
    expect(inconnu.gruende.some((g) => g.code === SPERRE.DOKUMENT),
      "aucun motif documentaire invente sur un dossier qui n'existe pas").toBe(false);
  });

  it("R4 (les absences) — l'autre source de non-planbarkeit CUMULE avec la mienne, elle ne la masque pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-R4", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2025-01-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const porte = darfEingeplantWerden(MA, { datum: "2026-09-10" }, {
      maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen,
      antraege: [{ name: "P-T, Max", typ: "urlaub", status: "genehmigt", von: "2026-09-08", bis: "2026-09-12" }],
    });
    const codes = porte.gruende.map((g) => g.code).sort();
    expect(codes, "les DEUX motifs sont rendus — R4 et R07 ne se cachent pas l'un l'autre")
      .toEqual([SPERRE.ABWESEND, SPERRE.DOKUMENT]);
    expect(sperrText(porte.gruende)).toContain("P-T-R4 (abgelaufen)");
    expect(sperrText(porte.gruende)).toContain("Urlaub genehmigt");
  });

  it("R12 (les permis) — MEME mecanique d'echeance, meme forme de reponse : ce banc fige le contrat que R12 doit rendre", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-R12", kategorie: "schein", pflicht: true, warnungTage: [30, 7] });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2026-09-20",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const [zeile] = laeuftAbListe(u.maDokumente, u.dokumentTypen, [MA], NOW);
    // Le contrat : un statut nomme, un nombre de jours signe, un porteur nomme,
    // et le fait que le porteur ait disparu DIT par un drapeau (n218).
    expect(Object.keys(zeile)).toEqual(expect.arrayContaining(["status", "tage", "typName", "maName", "maFehlt"]));
    expect(zeile.status).toBe("laeuft_ab");
    expect(zeile.tage).toBe(17);
    expect(zeile.maFehlt).toBe(false);
  });

  it("R17 (la cloche) — ce que R07 EMET vers elle : un identifiant deterministe par document et par echeance", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-R17", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2026-09-20",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const [zeile] = laeuftAbListe(u.maDokumente, u.dokumentTypen, [MA], NOW);
    const id = `dok-ablauf:${zeile.id}:${zeile.ablaufAm || ""}`;
    expect(id, "meme document, meme echeance → meme identifiant, quel que soit le jour")
      .toBe(`dok-ablauf:${d.id}:2026-09-20`);
    // Le renouvellement de l'echeance CHANGE l'identifiant : c'est une AUTRE alerte.
    await verwaltungRepository.dokumentSpeichern({ ...d, ablaufAm: "2027-09-20",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u2 = await verwaltungRepository.uebersicht();
    expect(laeuftAbListe(u2.maDokumente, u2.dokumentTypen, [MA], NOW),
      "et l'ancienne alerte n'a plus lieu d'etre : la liste est vide").toHaveLength(0);
  });

  it("R22 (les fiches) — la cascade du retrait part d'ICI et atteint state:qualis, qui n'est pas ma clef", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-T-R22", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-T-ma", typId: t.id, ablaufAm: "2026-09-20" });
    await sSet(QUALIS_KEY, [{ id: "P-T-q1", maId: "P-T-ma", name: "P-T-Nachweis", ablauf: "2026-12-01" }]);
    const r = await verwaltungRepository.mitarbeiterEntfernt("P-T-ma", "P-Verwaltung", null, "Banc: Austritt");
    // 05.09.2026, S33 : trois branches de plus au compte rendu (FG, UK, Material).
    expect(r, "R07 archive les deux cotes et le DIT en chiffres").toEqual({ archiviert: 1, nachweise: 1, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 1 });   // T11 (24.10) : la neuvieme branche a trouve UNE cloche orpheline dans ce decor meme — le defaut mesure, pince ici par un banc qui existait deja
    const q = await sGet(QUALIS_KEY, []);
    expect(q[0].deletedAt).toBeTruthy();
    expect(q[0].archiviertGrund).toBe("mitarbeiter_entfernt");
    // Ce que R22 doit prouver de SON cote : que « Mitarbeiter-Dokumente » du
    // Datencenter ne montre plus une piece archivee. Le contrat est ce drapeau.
  });

  it("R19 (les statistiques) — ce que R07 EMET : une ligne de cout categorisee, tracee a sa source", async () => {
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelName: "P-T-R19-Jacke", menge: 2, betrag: 120, datum: "2026-09-01" });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen)).toBe(120);
    expect(u.kostenPositionen[0]).toMatchObject({
      kategorie: "psa_kleidung", quelle: "psa_bestellung", quelleId: b.id,
      verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", datum: "2026-09-01",
    });
  });

  it("R8 · Schulung — PREUVE : la Gruppenschulung verrouille des DEUX cotes de la frontiere (repare le 03.09)", async () => {
    // n425 (K-0274) : « alle » veut dire tout le monde — repare dans MA logic.
    await verwaltungRepository.schulungSpeichern({ thema: "P-T-Gruppe", mitarbeiterId: null, von: "2026-09-14", bis: "2026-09-15" });
    const u = await verwaltungRepository.uebersicht();
    expect(inSchulung(schulungsSperren(u.schulungen), "P-T-ma", "2026-09-14"),
      "chez R07, la Gruppenschulung verrouille chacun").toBe("P-T-Gruppe");
    // 03.09.2026 — REPARE. `schulungAm` exigeait `s.mitarbeiterId === ma.id` :
    // la Gruppenschulung ne verrouillait personne a la porte, et R08 laissait
    // passer un homme que la Verwaltung disait en formation. La porte lit
    // desormais la regle « alle » EXACTEMENT comme la Verwaltung (n425) : la
    // Schulung nominative d'abord, la Gruppenschulung ensuite.
    const sch = schulungAm({ schulungen: u.schulungen }, MA, "2026-09-14");
    expect(sch, "PREUVE — la porte du planning voit la Gruppenschulung").toBeTruthy();
    expect(sch.thema, "et elle NOMME le meme motif que la Verwaltung").toBe("P-T-Gruppe");
    const tor = darfEingeplantWerden(MA, { datum: "2026-09-14" }, { schulungen: u.schulungen });
    expect(tor.erlaubt, "l'homme en formation ne passe plus").toBe(false);
    expect(tor.gruende.some((g) => g.code === SPERRE.SCHULUNG && /P-T-Gruppe/.test(g.thema || "")),
      "un refus exige son motif — et il porte le theme").toBe(true);
    // Le jour d'apres la periode, la porte se rouvre : « alle » n'est pas
    // « toujours ».
    expect(schulungAm({ schulungen: u.schulungen }, MA, "2026-09-16"),
      "hors periode, rien ne verrouille").toBeNull();
  });
});
