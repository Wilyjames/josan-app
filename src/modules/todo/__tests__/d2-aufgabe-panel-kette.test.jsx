// ============================================================
//  D2 (F6) — ÉTAGE CHAÎNE : LA RECETTE DES NEUF ÉTATS, LA VRAIE PORTE,
//  LE VRAI ÉCRAN, ET LA FEUILLE TELLE QU'ELLE EST CONSTRUITE.
//
//  LA RECETTE, MOT POUR MOT (concept update 8, clause 219) : « tâche issue
//  d'un Bericht, échéance demain, offen → zugewiesen → in_arbeit →
//  blockiert (motif) → erledigt (preuve) → geprueft ; retour insuffisant par
//  `unzureichend` avec motif ; toutes les vues montrent la même tâche et le
//  même historique ; testé employé, responsable et Geschäftsführung,
//  téléphone et clavier. »
//
//  CE QU'IL EXERCE VRAIMENT. Pas une copie des règles : la porte
//  `koordinationRepository.todoStatus` telle que la prod l'appelle, sur le
//  magasin de démo, avec les cloches et le journal branchés. Le monde est
//  INVENTÉ de bout en bout — aucun nom, aucun identifiant, aucune date ne
//  vient de l'entreprise.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT. Un banc n'est pas un navigateur. Il
//  ne rend aucun pixel, il ne connaît pas la largeur d'un glyphe, il ne sait
//  pas si l'écran est beau. Pour le rendu il fait les deux seules choses
//  qu'un navigateur ne fait pas mieux : il lit le JSX RENDU (donc les ancres
//  et les textes réellement présents) et il RÉSOUT LA CASCADE de la feuille
//  construite à 375 et à 1280 px, dans les deux thèmes. La preuve d'écran
//  reste due au sweep premium de P4.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { todoRepository, ERINNERUNG_KEY } from "../repository.js";
import { erinnerungsId } from "../aufgabe.js";
import AufgabePanel from "../components/AufgabePanel.jsx";
import { css } from "../../../styles.js";
import { resolveur, ohneKommentare, HEX_SEUL } from "../../../__tests__/_kaskade.js";

const POSEUR = "teamleiter";
const TRAEGER = "material";
const MORGEN = "2026-09-30T16:00:00.000Z";

const holen = async (id) =>
  (await koordinationRepository.uebersicht()).todos.find((t) => t.id === id);
const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);

/** La tâche de la recette : issue d'un Bericht, échéance demain. Le rapport
 *  « B-erfunden-1 » n'existe que dans ce banc. */
const ausBericht = () => koordinationRepository.todoSpeichern({
  titel: "Meldung aus dem Bericht abarbeiten",
  beschreibung: "Der Bericht nennt einen losen Kabelschacht.",
  besitzerRolle: TRAEGER, quelle: "zugewiesen", zugewiesenVon: POSEUR,
  prioritaet: "kritisch", deadline: MORGEN,
  refTabelle: "berichte", refId: "B-erfunden-1",
  baustelle: "Baustelle Erfunden-Nord", sid: "2026-W40!AA01",
  nachweisPflicht: true,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "A. Muster", rolle: "Administrator", drole: POSEUR });
});
afterEach(() => { setVerlaufAkteur(null); });

// ============================================================
//  ① LA RECETTE ENTIÈRE, PAR LA VRAIE PORTE
// ============================================================
describe("① offen → zugewiesen → in_arbeit → blockiert → erledigt → geprueft", () => {
  it("les six pas passent, chacun avec ce qu'il doit porter", async () => {
    const t = await ausBericht();
    expect(t.status, "une tâche assignée part ouverte").toBe("offen");
    // D2 : les six champs que la porte jetait en silence sont arrivés.
    expect(t.baustelle).toBe("Baustelle Erfunden-Nord");
    expect(t.sid).toBe("2026-W40!AA01");
    expect(t.nachweisPflicht).toBe(true);
    expect(t.refTabelle).toBe("berichte");

    await koordinationRepository.todoStatus({ id: t.id, status: "zugewiesen", wer: "A. Muster", rolle: POSEUR });
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "B. Beispiel", rolle: TRAEGER });

    // — BLOQUER SANS MOTIF EST REFUSÉ, et le refus le dit —
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "blockiert",
      wer: "B. Beispiel", rolle: TRAEGER }))
      .rejects.toThrow(/Ohne Grund wird keine Aufgabe blockiert/);
    expect((await holen(t.id)).status, "un refus ne laisse pas la moitié d'une écriture")
      .toBe("in_arbeit");

    const blockiert = await koordinationRepository.todoStatus({ id: t.id, status: "blockiert",
      wer: "B. Beispiel", rolle: TRAEGER, blockGrund: "Der Schachtdeckel fehlt." });
    expect(blockiert.status).toBe("blockiert");
    expect(blockiert.blockGrund).toBe("Der Schachtdeckel fehlt.");
    const [bl] = await spuren("aufgabe_blockiert", t.id);
    expect(bl, "un arrêt sans trace").toBeTruthy();
    expect(bl.grund, "le motif prend la colonne du journal, comme unzureichend")
      .toBe("Der Schachtdeckel fehlt.");

    // — TERMINER SANS PREUVE EST REFUSÉ : la tâche l'avait ANNONCÉ —
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER }))
      .rejects.toThrow(/verlangt einen Nachweis/);

    const fertig = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER, nachweis: "Foto 12:04, Deckel gesetzt." });
    expect(fertig.status).toBe("erledigt");
    expect(fertig.nachweis).toBe("Foto 12:04, Deckel gesetzt.");
    expect(fertig.blockGrund, "un motif périmé ne reste pas sous les yeux du porteur").toBeNull();

    // — LE PORTEUR NE SIGNE PAS SA PROPRE ENDABNAHME —
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "geprueft",
      wer: "B. Beispiel", rolle: TRAEGER }))
      .rejects.toThrow(/prüft sie nicht selbst|Nur wer die Aufgabe gegeben hat/);

    const geprueft = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft",
      wer: "A. Muster", rolle: POSEUR });
    expect(geprueft.status).toBe("geprueft");
    expect(geprueft.geprueftVon).toBe("A. Muster");

    // — L'HISTOIRE EST CHAÎNÉE, ET ELLE NOMME LA ROLLE —
    const lauf = geprueft.statusVerlauf.map((v) => `${v.von}->${v.nach}`);
    expect(lauf).toEqual([
      "offen->zugewiesen", "zugewiesen->in_arbeit", "in_arbeit->blockiert",
      "blockiert->erledigt", "erledigt->geprueft",
    ]);
    for (const v of geprueft.statusVerlauf)
      expect(v.rolle, "sans la rolle, « qui a rendu compte » n'est pas jugeable").toBeTruthy();
  });

  it("le retour `unzureichend` exige son motif, et la boucle se referme", async () => {
    const t = await ausBericht();
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER, nachweis: "Foto 12:04" });

    await expect(koordinationRepository.todoStatus({ id: t.id, status: "unzureichend",
      wer: "A. Muster", rolle: POSEUR }))
      .rejects.toThrow(/nachzubessern/);

    const zurueck = await koordinationRepository.todoStatus({ id: t.id, status: "unzureichend",
      wer: "A. Muster", rolle: POSEUR, nachbesserung: "Das Foto zeigt den falschen Schacht." });
    expect(zurueck.status).toBe("unzureichend");
    expect(zurueck.nachbesserung).toBe("Das Foto zeigt den falschen Schacht.");
    // La preuve, elle, RESTE : c'est un fait, pas une consigne.
    expect(zurueck.nachweis).toBe("Foto 12:04");

    const wieder = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER, nachweis: "Foto 13:20, richtiger Schacht." });
    expect(wieder.nachbesserung, "la consigne remplie ne reste pas sous les yeux").toBeNull();
    const fertig = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft",
      wer: "A. Muster", rolle: POSEUR });
    expect(fertig.status).toBe("geprueft");
  });

  it("LES PIÈCES DU BERICHT NE SE RECOPIENT PAS SUR LA TÂCHE", async () => {
    await expect(koordinationRepository.todoSpeichern({
      // 30.10.2026 · QCM K23.9 — le Termin est posé pour que ce banc mesure
      // bien l'interdit des PIÈCES, et non le refus de la Frist.
      titel: "Mit Kopie der Anlage", besitzerRolle: TRAEGER, quelle: "zugewiesen",
      deadline: "2026-11-20T00:00:00.000Z",
      zugewiesenVon: POSEUR, refTabelle: "berichte", refId: "B-erfunden-1",
      dateien: [{ dateiId: "f-erfunden", name: "Kopie.jpg" }],
    })).rejects.toThrow(/Anlagen bleiben bei der Quelle/);
    expect((await koordinationRepository.uebersicht()).todos,
      "aucune tâche à moitié née").toHaveLength(0);
  });

  it("UNE CORRECTION DE TITRE N'EFFACE AUCUN DES SIX CHAMPS NEUFS", async () => {
    const t = await ausBericht();
    await koordinationRepository.todoStatus({ id: t.id, status: "blockiert",
      wer: "B. Beispiel", rolle: TRAEGER, blockGrund: "Der Schachtdeckel fehlt." });
    const korrigiert = await koordinationRepository.todoSpeichern({
      id: t.id, besitzerRolle: TRAEGER, titel: "Meldung abarbeiten (Tippfehler weg)" });
    expect(korrigiert.baustelle).toBe("Baustelle Erfunden-Nord");
    expect(korrigiert.sid).toBe("2026-W40!AA01");
    expect(korrigiert.nachweisPflicht).toBe(true);
    expect(korrigiert.blockGrund).toBe("Der Schachtdeckel fehlt.");
    expect(korrigiert.status, "une correction de titre ne recule pas un statut").toBe("blockiert");
  });
});

// ============================================================
//  ② LES RAPPELS — LA PORTE, SES DEUX SENS, ET SON REGISTRE
// ============================================================
describe("② deux ouvertures, un rappel", () => {
  const faellig = () => koordinationRepository.todoSpeichern({
    titel: "Seit gestern fällig", besitzerRolle: TRAEGER, quelle: "zugewiesen",
    zugewiesenVon: POSEUR, deadline: "2026-09-28T10:00:00.000Z" });
  const JETZT = new Date("2026-09-29T09:00:00.000Z");

  it("la première ouverture sonne, la seconde ne sonne pas une deuxième fois", async () => {
    const t = await faellig();
    const a = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(a.faellig).toBe(1);
    expect(a.neu).toBe(1);

    const b = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(b.faellig, "la tâche est toujours en retard").toBe(1);
    expect(b.neu, "deux ouvertures, deux rappels").toBe(0);

    const glocken = (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
      .filter((n) => n.id === erinnerungsId(t.id));
    expect(glocken, "deux courriers pour un seul retard").toHaveLength(1);

    const spur = await spuren("aufgabe_erinnert", t.id);
    expect(spur, "le journal répète une relance qui n'a eu lieu qu'une fois").toHaveLength(1);

    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-29");
  });

  it("le rappel ne part QU'AU PORTEUR", async () => {
    await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    const beimPoseur = (await notificationsRepository.list({ art: "dispo", drole: POSEUR }))
      .filter((n) => n.typ === "aufgabe_erinnerung");
    expect(beimPoseur, "celui qui a donné la tâche n'est pas celui qu'on relance").toEqual([]);
  });

  it("le chemin de retour exige son motif, et éteint la cloche", async () => {
    const t = await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    await expect(todoRepository.aufgabeErinnerungenZuruecknehmen({ aufgabeId: t.id, drole: POSEUR }))
      .rejects.toThrow(/Grund ist Pflicht/);
    await todoRepository.aufgabeErinnerungenZuruecknehmen({ aufgabeId: t.id, drole: POSEUR,
      grund: "Die Frist wurde verschoben." });
    // UN SECOND CLIC LE DIT, il n'annonce pas un succès pour rien.
    await expect(todoRepository.aufgabeErinnerungenZuruecknehmen({ aufgabeId: t.id, drole: POSEUR,
      grund: "Nochmal." })).rejects.toThrow(/keine Erinnerung offen/);
    const bleibt = (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
      .filter((n) => n.id === erinnerungsId(t.id));
    expect(bleibt).toEqual([]);
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBeUndefined();
    const [zur] = await spuren("aufgabe_erinnerung_zurueckgenommen", t.id);
    expect(zur.grund).toBe("Die Frist wurde verschoben.");
  });

  it("une tâche close éteint son rappel toute seule", async () => {
    const t = await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER });
    const bleibt = (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
      .filter((n) => n.id === erinnerungsId(t.id));
    expect(bleibt, "un rappel qui ouvre une tâche finie est un clic mort").toEqual([]);
  });

  it("le registre vit dans sa propre clé — une seule porte l'écrit", () => {
    expect(ERINNERUNG_KEY).toBe("state:aufgabenerinnerung");
  });
});

// ============================================================
//  ③ L'ÉCRAN — MÊME TÂCHE, MÊME HISTOIRE, TROIS PROFILS
// ============================================================
describe("③ le panneau rend la même tâche et la même histoire pour les trois profils", () => {
  const rendern = (props) => renderToStaticMarkup(createElement(AufgabePanel, props));

  it("les ancres de chaque zone et de chaque geste sont présentes", async () => {
    const t = await ausBericht();
    const todos = (await koordinationRepository.uebersicht()).todos;
    const html = rendern({ todos, profil: POSEUR, akteur: "A. Muster", gewaehltId: t.id });
    for (const anker of [
      "aufgabe-panel", "aufgabe-panel-kopf", "aufgabe-panel-suche", "aufgabe-panel-filter",
      "aufgabe-panel-liste", "aufgabe-panel-zeile", "aufgabe-panel-detail",
      "aufgabe-panel-status", "aufgabe-panel-quelle", "aufgabe-panel-anlagen",
      "aufgabe-panel-befehle", "aufgabe-panel-verlauf", "aufgabe-panel-schliessen",
      "aufgabe-panel-zuweisen", "aufgabe-panel-starten", "aufgabe-panel-blockieren",
      "aufgabe-panel-erledigen", "aufgabe-panel-zurueckgeben", "aufgabe-panel-pruefen",
    ]) {
      expect(html, `l'ancre « ${anker} » manque — le registre des pages ne pourra pas la citer`)
        .toContain(`data-anker="${anker}"`);
    }
    for (const f of ["meine", "ueberfaellig", "blockiert", "zu_pruefen", "baustelle", "verantwortlich"])
      expect(html).toContain(`data-anker="aufgabe-panel-filter-${f}"`);
  });

  it("LES DEUX FILTRES DE TEXTE SONT DES CHAMPS, pas des bascules", async () => {
    await ausBericht();
    const todos = (await koordinationRepository.uebersicht()).todos;
    const html = rendern({ todos, profil: POSEUR });
    for (const f of ["baustelle", "verantwortlich"]) {
      const zone = new RegExp(`<label[^>]*data-anker="aufgabe-panel-filter-${f}"[^>]*>`).exec(html);
      expect(zone, `« ${f} » est rendu en bascule : il chercherait un chantier nommé « true »`)
        .toBeTruthy();
    }
    for (const f of ["meine", "ueberfaellig", "blockiert", "zu_pruefen"]) {
      const zone = new RegExp(`<button[^>]*data-anker="aufgabe-panel-filter-${f}"[^>]*>`).exec(html);
      expect(zone, `« ${f} » n'est pas un interrupteur`).toBeTruthy();
      expect(zone[0]).toContain('aria-pressed');
    }
  });

  it("LES TROIS PROFILS voient la même tâche, la même source et le même historique", async () => {
    const t = await ausBericht();
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit",
      wer: "B. Beispiel", rolle: TRAEGER });
    await koordinationRepository.todoStatus({ id: t.id, status: "blockiert",
      wer: "B. Beispiel", rolle: TRAEGER, blockGrund: "Der Schachtdeckel fehlt." });
    const todos = (await koordinationRepository.uebersicht()).todos;

    for (const profil of [TRAEGER, POSEUR, "chefin"]) {
      const html = rendern({ todos, profil, akteur: "A. Muster", gewaehltId: t.id });
      expect(html, `« ${profil} » ne voit pas le titre de la tâche`)
        .toContain("Meldung aus dem Bericht abarbeiten");
      expect(html, `« ${profil} » ne voit pas le chantier`).toContain("Baustelle Erfunden-Nord");
      expect(html, `« ${profil} » ne voit pas la Schicht`).toContain("2026-W40!AA01");
      expect(html, `« ${profil} » ne voit pas le motif du blocage`)
        .toContain("Der Schachtdeckel fehlt.");
      // L'historique : les deux pas déjà faits, chez les trois.
      expect(html, `« ${profil} » ne voit pas l'histoire de la tâche`)
        .toContain('data-anker="aufgabe-panel-verlauf"');
      expect(html.match(/aufgabe-panel-status/g).length,
        `« ${profil} » : la pastille d'état manque quelque part`).toBeGreaterThanOrEqual(2);
    }
  });

  it("LA SOURCE EST LISIBLE, et une source inconnue se dit telle quelle", async () => {
    const t = await ausBericht();
    const todos = (await koordinationRepository.uebersicht()).todos;
    expect(rendern({ todos, profil: POSEUR, gewaehltId: t.id })).toContain("B-erfunden-1");

    const erfunden = [{ ...todos[0], id: "A-x", refTabelle: "tabelle_die_es_nicht_gibt", refId: "Z-1" }];
    const html = rendern({ todos: erfunden, profil: POSEUR, gewaehltId: "A-x" });
    expect(html, "une catégorie inconnue se replie sur une voisine")
      .toContain("tabelle_die_es_nicht_gibt");
  });

  it("UN BOUTON QUI REFUSE DIT POURQUOI — et aucun n'est désactivé sans motif", async () => {
    const t = await ausBericht();
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
      wer: "B. Beispiel", rolle: TRAEGER, nachweis: "Foto 12:04" });
    const todos = (await koordinationRepository.uebersicht()).todos;
    // Le porteur, revenu pour signer sa propre Endabnahme : « Prüfen » refuse.
    const html = rendern({ todos, profil: TRAEGER, akteur: "B. Beispiel", gewaehltId: t.id });
    const knopf = /<button[^>]*data-anker="aufgabe-panel-pruefen"[^>]*>/.exec(html);
    expect(knopf, "le bouton Prüfen n'est pas rendu").toBeTruthy();
    expect(knopf[0], "un bouton refusé sans motif").toContain("disabled");
    expect(knopf[0]).toMatch(/title="[^"]{10,}"/);
    // Le poseur, lui, ne voit aucun refus sur ce même bouton.
    const beimPoseur = rendern({ todos, profil: POSEUR, akteur: "A. Muster", gewaehltId: t.id });
    const knopf2 = /<button[^>]*data-anker="aufgabe-panel-pruefen"[^>]*>/.exec(beimPoseur);
    expect(knopf2[0]).not.toContain("disabled");
  });

  it("`null` N'EST PAS `[]` : une lecture refusée se dit, elle ne montre pas « aucune »", () => {
    const html = rendern({ todos: null, profil: POSEUR });
    expect(html).toContain("aufgabe-panel-leer");
    expect(html).toMatch(/nicht gelesen|pas été lues|were not read/);
    expect(html, "un écran vide ne doit pas affirmer qu'il n'y a rien")
      .not.toMatch(/Keine Aufgabe\.|Aucune tâche\.|No task\./);
  });

  it("un lot VIDE dit qu'il est vide, et dit pourquoi", () => {
    const html = rendern({ todos: [], profil: POSEUR });
    expect(html).toContain("empty-grund");
  });

  it("AUCUN STATUT N'EST LU DANS UN BOUTON : les six commandes sont neutres", async () => {
    const t = await ausBericht();
    const todos = (await koordinationRepository.uebersicht()).todos;
    const html = rendern({ todos, profil: POSEUR, gewaehltId: t.id });
    for (const b of ["starten", "blockieren", "erledigen", "zurueckgeben", "pruefen", "zuweisen"]) {
      const m = new RegExp(`<button[^>]*data-anker="aufgabe-panel-${b}"[^>]*>`).exec(html);
      expect(m, `le bouton « ${b} » n'est pas rendu`).toBeTruthy();
      expect(m[0], `le bouton « ${b} » porte une couleur de statut`)
        .not.toMatch(/wchip|kf-chip|\bgruen\b|\brot\b|\borange\b/);
    }
  });
});

// ============================================================
//  ④ LA FEUILLE — CE QUE LA CASCADE REND VRAIMENT
// ============================================================
describe("④ le bloc de styles D2, résolu", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, ...els];
  const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });
  const el = (cls) => ({ tag: "div", classes: cls, attrs: {} });

  /** Le bloc écrit par D2, isolé par ses deux ancres — ce banc ne reproche
   *  à « mon bloc » rien de ce que la feuille portait avant lui. */
  const BLOC = (() => {
    const a = css.indexOf("== ANKER-D2-AUFGABE ==");
    const b = css.indexOf("---- fin ANKER-D2-AUFGABE ----");
    if (!(a > -1 && b > a)) return "";
    const debut = css.lastIndexOf("/*", a);
    return css.slice(debut > -1 ? debut : a, b);
  })();

  it("le bloc existe et se ferme par ses deux ancres", () => {
    expect(BLOC.length, "le bloc D2 est introuvable dans la feuille construite")
      .toBeGreaterThan(1000);
  });

  it("AUCUNE COULEUR EN DUR — le thème sombre atteint donc chaque règle", () => {
    const nu = ohneKommentare(BLOC);
    const hex = nu.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, `couleurs littérales dans le bloc D2 : ${hex.join(", ")}`).toEqual([]);
    // Témoin positif : la garde sait encore dire non.
    expect((ohneKommentare(".zz{color:#123456}").match(/#[0-9a-fA-F]{3,8}\b/g) || []).length).toBe(1);
    expect(HEX_SEUL.test("#123456"), "le motif de la maison lit bien un hexadécimal").toBe(true);
  });

  it("AUCUN `!important` NEUF, aucune ombre au-delà de --sh-3, aucun dégradé", () => {
    const nu = ohneKommentare(BLOC);
    expect((nu.match(/!important/g) || []).length).toBe(0);
    expect((nu.match(/linear-gradient|radial-gradient/g) || []).length).toBe(0);
    expect((nu.match(/--sh-[4-9]/g) || []).length).toBe(0);
  });

  it("SUR ORDINATEUR : deux colonnes, liste et panneau côte à côte", () => {
    const m = messen("hell", 1280, el(["aufg"]), el(["aufg-raster"]));
    expect(R.wert(m, "grid-template-columns"))
      .toBe("minmax(260px,360px) minmax(0,1fr)");
  });

  it("SOUS 430 px : UNE COLONNE, et la liste s'efface quand une tâche est ouverte", () => {
    const m = messen("hell", 375, el(["aufg"]), el(["aufg-raster"]));
    expect(R.wert(m, "grid-template-columns")).toBe("minmax(0,1fr)");
    const liste = messen("hell", 375, el(["aufg", "aufg-offen"]), el(["aufg-liste-sp"]));
    expect(R.wert(liste, "display"), "deux panneaux écrasés dans 375 px").toBe("none");
    // … et au bureau, elle reste là.
    const listeBreit = messen("hell", 1280, el(["aufg", "aufg-offen"]), el(["aufg-liste-sp"]));
    expect(R.wert(listeBreit, "display")).not.toBe("none");
  });

  it("SOUS 430 px : les actions descendent en bas, collantes, zone sûre comprise", () => {
    const m = messen("hell", 375, el(["aufg"]), el(["aktionen-unten", "aufg-d-befehle"]));
    expect(R.wert(m, "position")).toBe("sticky");
    expect(R.wert(m, "bottom")).toBe("0");
    expect(String(R.wert(m, "padding-bottom")))
      .toContain("--sicher-unten");
  });

  it("LES CIBLES ATTEIGNENT 44 px à 375 px — filtres, lignes et commandes", () => {
    const tap = R.jeton("--tap");
    expect(tap, "le jeton de la cible au pouce n'existe pas").toBeTruthy();
    const zeile = messen("hell", 375, el(["aufg"]), el(["aufg-liste"]), el(["aufg-z"]));
    expect(R.wert(zeile, "min-height")).toBe(tap);
    const chip = messen("hell", 375, el(["aufg"]), el(["aufg-filter"]),
      { tag: "button", classes: ["chip-pick"], attrs: {} });
    expect(R.wert(chip, "min-height")).toBe(tap);
    const befehl = messen("hell", 375, el(["aufg"]), el(["aufg-d-befehle"]),
      { tag: "button", classes: ["btn-ghost"], attrs: {} });
    expect(R.wert(befehl, "min-height")).toBe(tap);
  });

  it("LE FOCUS EST VISIBLE, et il n'est jamais retiré sans anneau", () => {
    const nu = ohneKommentare(BLOC);
    expect(nu, "un outline retiré sans anneau de remplacement").not.toMatch(/outline\s*:\s*none/);
    expect(nu).toMatch(/\.aufg-z:focus-visible\{[^}]*outline:2px solid var\(--fokus\)/);
  });

  it("LES DEUX THÈMES sont complets sans qu'une seule règle sombre soit écrite", () => {
    const nu = ohneKommentare(BLOC);
    expect(nu, "une règle sombre écrite à la main dans ce bloc signifierait un jeton manqué")
      .not.toContain("[data-theme=dark]");
    for (const thema of ["hell", "dunkel"]) {
      const m = messen(thema, 1280, el(["aufg"]), el(["aufg-liste"]), el(["aufg-z"]));
      const fond = R.wert(m, "background", thema);
      expect(fond, `la ligne n'a pas de surface en thème ${thema}`).toBeTruthy();
      expect(HEX_SEUL.test(String(fond)),
        `la surface de la ligne n'est pas une couleur résolue en ${thema}`).toBe(true);
    }
  });
});
