// ============================================================
//  MOD-TODO (11.11.2026) — AUDIT DU DOMAINE « todo ».
//
//  Un banc de COMPORTEMENT par faute corrigée. Le monde est inventé de bout
//  en bout : aucun nom, aucun identifiant, aucune date ne vient de
//  l'entreprise. Le dépôt n'a ni jsdom ni testing-library : les écrans sont
//  RENDUS (`renderToStaticMarkup`) et les gestes passent par la vraie porte
//  (`koordinationRepository`, magasin de démo).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { istUeberfaellig, offeneFristen } from "../../koordination/logic.js";
import { zuweisungsNutzlast, aufgabenFiltern, aufgabenErinnerungen } from "../aufgabe.js";
import {
  fristAusEreignis, autoTodos, aufgabenZonen, organisationMoeglich,
  kostenAnomalieTitel, todosKalender,
} from "../logic.js";
import AufgabePanel from "../components/AufgabePanel.jsx";
import Kalender from "../components/Kalender.jsx";
import TeamAufgaben from "../components/TeamAufgaben.jsx";
import ErinnerungenSenden from "../components/ErinnerungenSenden.jsx";
import { erinnerungenAusloesen } from "../components/erinnerungenAusloesen.js";
import { AufgabeKarte } from "../components/TodoEcke.jsx";
// Les échéances se lisent au jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const holen = async (id) =>
  (await koordinationRepository.uebersicht()).todos.find((t) => t.id === id);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "A. Muster", rolle: "Administrator", drole: "teamleiter" });
});
afterEach(() => { setVerlaufAkteur(null); vi.useRealTimers(); });

// ============================================================
//  1 — « ZUWEISEN » DU PANNEAU, PAR LA VRAIE PORTE
// ============================================================
describe("MOD-TODO 1 · « Zuweisen » du panneau passe la porte", () => {
  const anlegen = (x = {}) => koordinationRepository.todoSpeichern({
    titel: "Kabelschacht prüfen", beschreibung: "Schacht 4 ist lose.",
    besitzerRolle: "material", quelle: "selbst", prioritaet: "wichtig", ...x });

  // ZÉRO ROUGE 11.11 · CONTRAT de la porte depuis rev-koordination 3 (8d4eb1981c, banc …teil-aenderung-ohne-ruecksetzen) :
  // un patch qui ne NOMME pas le titre le garde ; seul un titre vidé EXPRÈS est refusé « Titel ist Pflicht ».
  it("le patch d'avant (sans titre) passe désormais la porte et ne perd ni titre ni description ; un titre vidé reste refusé", async () => {
    const t = await anlegen();
    const neu = await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark",
      quelle: "zugewiesen", gesetztVon: "teamleiter", status: "zugewiesen" });
    expect(neu.titel).toBe("Kabelschacht prüfen");
    expect((await holen(t.id)).beschreibung).toBe("Schacht 4 ist lose.");
    await expect(koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark", titel: "" }))
      .rejects.toThrow("Titel ist Pflicht");
  });

  it("ce que le panneau envoie maintenant est accepté, et la tâche change d'Abteilung", async () => {
    const t = await anlegen();
    const neu = await koordinationRepository.todoSpeichern(zuweisungsNutzlast(t, "fuhrpark", "teamleiter"));
    expect(neu.besitzerRolle).toBe("fuhrpark");
    expect(neu.status, "offen devient zugewiesen").toBe("zugewiesen");
    expect(neu.quelle).toBe("zugewiesen");
    expect(neu.gesetztVon).toBe("teamleiter");
  });

  it("le titre ET la description survivent à l'attribution", async () => {
    const t = await anlegen();
    await koordinationRepository.todoSpeichern(zuweisungsNutzlast(t, "fuhrpark", "teamleiter"));
    const nach = await holen(t.id);
    expect(nach.titel).toBe("Kabelschacht prüfen");
    expect(nach.beschreibung).toBe("Schacht 4 ist lose.");
  });

  it("l'Abteilung change : la personne nommée de l'ancienne n'est plus porteuse", async () => {
    const t = await anlegen({ besitzerId: "k-erfunden-1", besitzerName: "P. Erfunden" });
    await koordinationRepository.todoSpeichern(zuweisungsNutzlast(t, "fuhrpark", "teamleiter"));
    const nach = await holen(t.id);
    expect(nach.besitzerId).toBeNull();
    expect(nach.besitzerName).toBeNull();
  });

  it("même Abteilung : la personne nommée reste, et un état avancé ne recule pas", async () => {
    const t = await anlegen({ besitzerId: "k-erfunden-1", besitzerName: "P. Erfunden", status: "in_arbeit" });
    await koordinationRepository.todoSpeichern(zuweisungsNutzlast(t, "material", "teamleiter"));
    const nach = await holen(t.id);
    expect(nach.besitzerId).toBe("k-erfunden-1");
    expect(nach.besitzerName).toBe("P. Erfunden");
    expect(nach.status).toBe("in_arbeit");
  });
});

// ============================================================
//  2 — UN JOUR PASSÉ EN `Date` RESTE UN JOUR
// ============================================================
describe("MOD-TODO 2 · une échéance née d'une Date à minuit local garde sa journée", () => {
  const FREITAG = new Date(2026, 10, 13);            // minuit LOCAL, ce que rend `dayDate`
  it("+3 jours tombe sur le 16.11 en « jour nu » (minuit UTC)", () => {
    expect(fristAusEreignis(FREITAG, 3)).toEqual({ deadline: "2026-11-16T00:00:00.000Z", fristAusEreignis: true });
  });
  it("le 16.11 la proposition n'est PAS en retard ; elle l'est le 17.11", () => {
    const [d] = autoTodos({ rechnungOffen: [{ baustelle: "Erfunden-Nord", key: "w|0", datum: FREITAG }] });
    const offen = { ...d, status: "offen" };
    expect(istUeberfaellig(offen, new Date(2026, 10, 16, 0, 5))).toBe(false);
    expect(istUeberfaellig(offen, new Date(2026, 10, 16, 23, 30))).toBe(false);
    expect(istUeberfaellig(offen, new Date(2026, 10, 17, 0, 5))).toBe(true);
  });
  it("même verdict que la sœur née d'un texte", () => {
    expect(fristAusEreignis(FREITAG, 3).deadline).toBe(fristAusEreignis("2026-11-13", 3).deadline);
  });
  it("une Date qui porte une heure garde son instant", () => {
    const d = new Date("2026-11-13T09:30:00.000Z");
    expect(fristAusEreignis(d, 1).deadline).toBe("2026-11-14T09:30:00.000Z");
  });
  it("la Schicht non confirmée (Date de `dayDate`) : échéance la VEILLE, entière", () => {
    const [u] = autoTodos({ schichtUnbestaetigt: [{ name: "x", datum: new Date(2026, 10, 20) }] });
    expect(u.deadline).toBe("2026-11-19T00:00:00.000Z");
    expect(istUeberfaellig({ ...u, status: "offen" }, new Date(2026, 10, 19, 12, 0))).toBe(false);
  });
});

// ============================================================
//  3 — LES ZONES DE « MEINE AUFGABEN »
// ============================================================
describe("MOD-TODO 3 · une tâche close n'est plus « HEUTE ZU ERLEDIGEN »", () => {
  const GESTERN = "2026-11-10T00:00:00.000Z";
  const L = [
    { id: "a", status: "geprueft", deadline: GESTERN },
    { id: "b", status: "storniert", deadline: GESTERN },
    { id: "c", status: "verworfen" },
    { id: "d", status: "zugewiesen", deadline: GESTERN },
    { id: "e", status: "blockiert", deadline: "2026-11-20T00:00:00.000Z" },
    { id: "f", status: "unzureichend" },
    { id: "g", status: "erledigt", deadline: GESTERN },
    null,
  ];
  const z = aufgabenZonen(L, "2026-11-11");
  const ids = (l) => l.map((t) => t.id);
  it("les trois zones ouvertes ne portent que des états ouverts", () => {
    expect(ids(z.heute)).toEqual(["d"]);
    expect(ids(z.mitFrist)).toEqual(["e"]);
    expect(ids(z.ohneFrist)).toEqual(["f"]);
  });
  it("fini et abandonné ont chacun leur bac — rien n'est perdu", () => {
    expect(ids(z.erledigt)).toEqual(["a", "g"]);
    expect(ids(z.abgebrochen)).toEqual(["b", "c"]);
    const total = z.heute.length + z.mitFrist.length + z.ohneFrist.length + z.erledigt.length + z.abgebrochen.length;
    expect(total).toBe(7);
  });
  it("l'écran range par cette fonction, et nomme le bac des abandonnées", () => {
    const quelle = readFileSync(new URL("../components/TodoEcke.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("aufgabenZonen(liste, heuteIso)");
    expect(quelle).toContain("Storniert / verworfen");   // M13 05.12 (audit TODO) : même bac, même mots, en casse normale (règle « pas de MAJUSCULES » du cahier)
  });
});

// ============================================================
//  4 — « ORGANISATION VORSCHLAGEN » SUIT LA PORTE
// ============================================================
describe("MOD-TODO 4 · une tâche « zugewiesen » peut recevoir sa Zusage", () => {
  const td = { todoStatus: async () => {}, todoOrganisation: async () => {}, todoNachricht: async () => {}, todoLoeschen: async () => {} };
  const karte = (x) => renderToStaticMarkup(
    <AufgabeKarte t={{ id: "A-9", titel: "Schilder prüfen", quelle: "zugewiesen", zugewiesenVon: "teamleiter",
      besitzerRolle: "material", prioritaet: "wichtig", status: "zugewiesen", ...x }} td={td} wer={{ rolle: "material" }} />);

  it("le compteur « Fristen » la réclame ET la carte offre le champ", () => {
    const t = { id: "A-9", quelle: "zugewiesen", status: "zugewiesen" };
    expect(offeneFristen([t]).zuBeantworten).toHaveLength(1);
    expect(organisationMoeglich(t)).toBe(true);
    const h = karte({});
    expect(h).toContain('data-anker="todo.koordination.todo-organisation"');
    expect(h).toContain("Bitte schlage eine Organisation vor");
  });
  it("la vraie porte accepte la proposition sur une tâche « zugewiesen »", async () => {
    const t = await koordinationRepository.todoSpeichern({ titel: "Schilder prüfen", besitzerRolle: "material",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter", status: "zugewiesen" });
    const nach = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-11-21T00:00:00.000Z" });
    expect(nach.organisationStatus).toBe("vorgeschlagen");
  });
  it("blockiert et unzureichend aussi ; jamais une tâche close, acceptée ou non attribuée", () => {
    for (const s of ["offen", "in_arbeit", "blockiert", "unzureichend"])
      expect(karte({ status: s }), s).toContain("todo.koordination.todo-organisation");
    for (const s of ["erledigt", "geprueft", "storniert", "verworfen"])
      expect(karte({ status: s }), s).not.toContain('data-anker="todo.koordination.todo-organisation"');
    expect(karte({ organisationStatus: "akzeptiert", organisationDeadline: "2026-11-21T00:00:00.000Z" }))
      .not.toContain('data-anker="todo.koordination.todo-organisation"');
    expect(karte({ quelle: "selbst" })).not.toContain('data-anker="todo.koordination.todo-organisation"');
  });
  it("une organisation déjà proposée : le champ reste, la consigne se tait", () => {
    const h = karte({ organisationStatus: "vorgeschlagen", organisationDeadline: "2026-11-21T00:00:00.000Z" });
    expect(h).toContain("Organisation aktualisieren");
    expect(h).not.toContain("Bitte schlage eine Organisation vor");
  });
});

// ============================================================
//  5 — LE CALENDRIER : CRITIQUE = TOUT ÉTAT OUVERT ; BOUTONS NOMMÉS
// ============================================================
describe("MOD-TODO 5 · la case du calendrier", () => {
  const kal = (todos) => todosKalender(todos, { jahr: 2026, monat: 10, now: new Date(2026, 10, 11, 9, 0) });
  const html = (todos) => renderToStaticMarkup(<Kalender kal={kal(todos)} selIso={null} onNav={() => {}} onPick={() => {}} />);
  const zelle = (h, tag) => h.match(new RegExp(`<button[^>]*aria-label="${tag}[^"]*"[^>]*>`))[0];

  it("une tâche critique « zugewiesen », « blockiert » ou « unzureichend » marque la case", () => {
    for (const status of ["zugewiesen", "blockiert", "unzureichend", "offen", "in_arbeit"]) {
      const h = html([{ id: "k", status, prioritaet: "kritisch", deadline: "2026-11-20T00:00:00.000Z" }]);
      expect(zelle(h, "20.11.2026"), status).toContain("krit");
    }
  });
  it("une critique close ne la marque pas", () => {
    const h = html([{ id: "k", status: "geprueft", prioritaet: "kritisch", deadline: "2026-11-20T00:00:00.000Z" }]);
    expect(zelle(h, "20.11.2026")).not.toContain("krit");
  });
  it("chaque bouton dit ce qu'il est (lecteur d'écran) et ne soumet aucun formulaire", () => {
    const h = html([{ id: "k", status: "offen", deadline: "2026-11-20T00:00:00.000Z" },
      { id: "l", status: "offen", deadline: "2026-11-09T00:00:00.000Z" }]);
    expect(h).toContain('aria-label="Vorheriger Monat"');
    expect(h).toContain('aria-label="Nächster Monat"');
    expect(zelle(h, "20.11.2026")).toContain('aria-label="20.11.2026, 1 Aufgabe"');
    expect(zelle(h, "09.11.2026")).toContain('aria-label="09.11.2026, 1 Aufgabe, überfällig"');
    expect(zelle(h, "12.11.2026")).toContain('aria-label="12.11.2026"');
    expect(h.match(/<button/g).length).toBe(h.match(/<button type="button"/g).length);
  });
});

// ============================================================
//  6 — CHERCHER CE QUE L'ÉCRAN MONTRE ; LA LIGNE NOMME SON PORTEUR
// ============================================================
describe("MOD-TODO 6 · la recherche trouve l'Abteilung par son nom affiché", () => {
  const T = [
    { id: "1", titel: "Abgleich", besitzerRolle: "lnb", status: "offen" },
    { id: "2", titel: "Bericht", besitzerRolle: "chefin", status: "offen" },
    { id: "3", titel: "Zange", besitzerRolle: "material", status: "offen" },
    { id: "4", titel: "Lohnzettel", besitzerId: "k-erfunden-2", besitzerName: "L. Erfunden", status: "offen" },
  ];
  it("« Verantwortlich » : le libellé (Geschäftsführung), pas seulement la clé (chefin)", () => {
    expect(aufgabenFiltern(T, { verantwortlich: "geschäftsführung" }).map((t) => t.id)).toEqual(["2"]);
    expect(aufgabenFiltern(T, { verantwortlich: "Materialwirt" }).map((t) => t.id)).toEqual(["3"]);
    expect(aufgabenFiltern(T, { verantwortlich: "chefin" }).map((t) => t.id), "la clé reste trouvée").toEqual(["2"]);
  });
  it("« Suchen » (placeholder : Titel, Baustelle, Verantwortlicher) trouve aussi le libellé", () => {
    expect(aufgabenFiltern(T, { suche: "Geschäftsführung" }).map((t) => t.id)).toEqual(["2"]);
    expect(aufgabenFiltern(T, { suche: "gibt-es-nicht" })).toEqual([]);
  });
  it("une tâche confiée à une PERSONNE : la ligne écrit son nom, pas un tiret", () => {
    const h = renderToStaticMarkup(<AufgabePanel todos={[T[3]]} profil="teamleiter" now={new Date(2026, 10, 11)} />);
    const zeile = h.match(/<button[^>]*data-anker="aufgabe-panel-zeile"[\s\S]*?<\/button>/)[0];
    expect(zeile).toContain("L. Erfunden");
    expect(zeile).not.toContain("—");
  });
});

// ============================================================
//  7 — LES RAPPELS : DATE ALLEMANDE, ALLEMAND JUSTE, UN SEUL VERDICT
// ============================================================
describe("MOD-TODO 7 · rappels", () => {
  it("la cloche écrit la date comme la maison (TT.MM.JJJJ), pas en ISO", () => {
    const [r] = aufgabenErinnerungen([{ id: "A-1", titel: "Kabel", status: "offen", besitzerRolle: "material",
      deadline: "2026-11-09T00:00:00.000Z" }], new Date(2026, 10, 11, 9, 0));
    expect(r.text).toBe("Aufgabe überfällig seit 09.11.2026: Kabel");
    expect(r.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  const TODOS = [{ id: "a1", titel: "T", status: "offen", besitzerRolle: "lnb", deadline: "2026-11-05" }];
  const html = (p) => renderToStaticMarkup(
    <ErinnerungenSenden todos={TODOS} drole="teamleiter" now={new Date("2026-11-06T10:00:00Z")} {...p} />);
  it("plus un mot français dans la question, et le singulier est un singulier", () => {
    const eins = html({ phase: "bestaetigen", vorschau: { faellig: 1, neu: 1 } });
    expect(eins).not.toContain("Rappel");
    expect(eins).toContain("1 Erinnerung an den Träger einer fälligen Aufgabe senden? Eine Erinnerung pro Aufgabe und Tag.");
    const drei = html({ phase: "bestaetigen", vorschau: { faellig: 3, neu: 3 } });
    expect(drei).toContain("3 Erinnerungen an die Träger fälliger Aufgaben senden? Eine Erinnerung pro Aufgabe und Tag.");
    expect(html({})).toContain("1 fällige Aufgabe<");
    expect(html({ phase: "fertig", ergebnis: { ok: true, neu: 1 } })).toContain("1 Erinnerung gesendet");
    expect(html({ phase: "fertig", ergebnis: { ok: true, neu: 2 } })).toContain("2 Erinnerungen gesendet");
  });
  it("double tap : UN envoi, et les deux gestes lisent le MÊME verdict", async () => {
    let frei;
    const repo = { aufgabeErinnerungenSenden: vi.fn(() => new Promise((ok) => { frei = () => ok({ faellig: 2, neu: 2, ids: [] }); })) };
    const a = erinnerungenAusloesen({ repo, drole: "teamleiter" });
    const b = erinnerungenAusloesen({ repo, drole: "teamleiter" });
    frei();
    expect(await a).toEqual({ ok: true, faellig: 2, neu: 2 });
    expect(await b).toEqual({ ok: true, faellig: 2, neu: 2 });
    expect(repo.aufgabeErinnerungenSenden).toHaveBeenCalledTimes(1);
  });
  it("un envoi TERMINÉ ne bloque pas le suivant, même après un refus", async () => {
    const repo = { aufgabeErinnerungenSenden: vi.fn()
      .mockRejectedValueOnce(new Error("Keine Schreibrechte für Aufgaben & Berichte"))
      .mockResolvedValueOnce({ faellig: 1, neu: 1, ids: [] }) };
    expect(await erinnerungenAusloesen({ repo })).toMatchObject({ ok: false });
    expect(await erinnerungenAusloesen({ repo })).toMatchObject({ ok: true, neu: 1 });
    expect(repo.aufgabeErinnerungenSenden).toHaveBeenCalledTimes(2);
  });
});

// ============================================================
//  8 — LA CASE « HEUTE » DU CALENDRIER NE SE FIGE PAS
// ============================================================
describe("MOD-TODO 8 · le calendrier relit le jour à chaque rendu", () => {
  it("la fonction rend le jour de l'appel (minuit passé = case suivante)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 11, 23, 59));
    expect(todosKalender([], { jahr: 2026, monat: 10 }).heuteIso).toBe("2026-11-11");
    vi.setSystemTime(new Date(2026, 10, 12, 0, 1));
    expect(todosKalender([], { jahr: 2026, monat: 10 }).heuteIso).toBe("2026-11-12");
  });
  it("l'écran ne la mémorise plus (le dépôt n'a pas de DOM : on lit l'appel)", () => {
    const code = readFileSync(new URL("../components/TodoEcke.jsx", import.meta.url), "utf8");
    expect(code).toMatch(/^\s*const kal = todosKalender\(td\.meine, monat\);/m);
    expect(code).not.toMatch(/useMemo\(\(\) => todosKalender/);
  });
});

// ============================================================
//  9 — PETITS LIBELLÉS
// ============================================================
describe("MOD-TODO 9 · libellés", () => {
  it("l'anomalie de coût nomme la personne aussi quand la demande ne porte que `name`", () => {
    expect(kostenAnomalieTitel({ name: "N. Erfunden" })).toBe("Tankbeleg-Differenz auffällig: N. Erfunden");
    expect(kostenAnomalieTitel({ mitarbeiter: "M. Erfunden", name: "x" })).toBe("Tankbeleg-Differenz auffällig: M. Erfunden");
    expect(kostenAnomalieTitel({})).toBe("Tankbeleg-Differenz auffällig");
  });
  it("Team › Aufgaben : « Abteilung Lohnbuchhaltung », pas « Abteilung lohn »", () => {
    const faux = () => ({ laedt: false, alleTodos: [{ id: "A-2", titel: "Tankkarten", status: "offen", besitzerRolle: "lohn" }], todoSpeichern: async () => {} });
    const h = renderToStaticMarkup(<TeamAufgaben ich={{ kontoId: "k-erfunden-3", drole: "lohn" }} useTodos={faux} />);
    expect(h).toContain("Abteilung Lohnbuchhaltung");
    expect(h).not.toContain("Abteilung lohn");
  });
  it("la carte : l'en-tête se lit avec son titre, la corbeille a un nom", () => {
    const td = { todoStatus: async () => {}, todoOrganisation: async () => {}, todoNachricht: async () => {}, todoLoeschen: async () => {} };
    const h = renderToStaticMarkup(<AufgabeKarte t={{ id: "S-1", titel: "Zange holen", quelle: "selbst", status: "offen",
      besitzerRolle: "material", prioritaet: "info" }} td={td} wer={{ rolle: "material" }} />);
    expect(h).toContain('aria-label="Zange holen — Details"');
    expect(h).toMatch(/<button[^>]*aria-label="Aufgabe löschen"[^>]*data-anker="todo\.koordination\.todo-loeschen"/);
  });
});

// ============================================================
//  10 — « ÜBERNEHMEN » RELIT AVANT D'ÉCRIRE
// ============================================================
describe("MOD-TODO 10 · deux collègues, une tâche d'Abteilung", async () => {
  const { abteilungsUebernahme } = await import("../teamAufgabe.js");
  const lesen = async () => (await koordinationRepository.uebersicht()).todos;
  const speichern = (a) => koordinationRepository.todoSpeichern(a);
  it("le second, sur sa liste périmée, est refusé — le premier reste porteur", async () => {
    setVerlaufAkteur({ name: "A. Muster", rolle: "Disponent", drole: "lohn" });
    const t = await koordinationRepository.todoSpeichern({ titel: "Tankkarten", besitzerRolle: "lohn", quelle: "zugewiesen", status: "offen" });
    const erste = await abteilungsUebernahme({ id: t.id, ich: { kontoId: "k-erfunden-a", name: "A. Erfunden", drole: "lohn" }, lesen, speichern });
    expect(erste).toMatchObject({ besitzerId: "k-erfunden-a", status: "in_arbeit" });
    await expect(abteilungsUebernahme({ id: t.id, ich: { kontoId: "k-erfunden-b", name: "B. Erfunden", drole: "lohn" }, lesen, speichern }))
      .rejects.toThrow("Schon übernommen");
    expect(await holen(t.id)).toMatchObject({ besitzerId: "k-erfunden-a", besitzerName: "A. Erfunden" });
  });
  it("ce qui a changé entre-temps dans le magasin n'est pas écrasé par la copie de l'écran", async () => {
    setVerlaufAkteur({ name: "A. Muster", rolle: "Disponent", drole: "lohn" });
    const t = await koordinationRepository.todoSpeichern({ titel: "Tankkarten", besitzerRolle: "lohn", quelle: "zugewiesen", status: "offen" });
    await koordinationRepository.todoSpeichern({ ...t, titel: "Tankkarten sperren", prioritaet: "kritisch" });
    await abteilungsUebernahme({ id: t.id, ich: { kontoId: "k-erfunden-a", drole: "lohn" }, lesen, speichern });
    expect(await holen(t.id)).toMatchObject({ titel: "Tankkarten sperren", prioritaet: "kritisch", besitzerId: "k-erfunden-a" });
  });
  it("une tâche disparue se dit, une autre Abteilung reste refusée", async () => {
    await expect(abteilungsUebernahme({ id: "gibt-es-nicht", ich: { kontoId: "k", drole: "lohn" }, lesen, speichern }))
      .rejects.toThrow("Aufgabe nicht gefunden");
    const t = await koordinationRepository.todoSpeichern({ titel: "Zange", besitzerRolle: "material", quelle: "zugewiesen", status: "offen" });
    await expect(abteilungsUebernahme({ id: t.id, ich: { kontoId: "k", drole: "lohn" }, lesen, speichern }))
      .rejects.toThrow("Nur die Abteilung kann übernehmen");
  });
});

// ============================================================
//  11 / 12 — LES PROPOSITIONS QUI NE REVENAIENT PLUS
// ============================================================
describe("MOD-TODO 11 · une autre anomalie du même dossier est proposée", async () => {
  const { neueVorschlaege } = await import("../logic.js");
  it("« Anfrage unbearbeitet » reprise ne bloque pas « Tankbeleg fehlt » de la même demande", () => {
    const [anfrage] = autoTodos({ anfrageOffen: [{ id: "K-1", mitarbeiter: "M. Erfunden", datum: "2026-11-02" }] });
    const magasin = [{ id: "T-1", quelle: "auto_vorschlag", status: "geprueft", vorschlagKey: anfrage.vorschlagKey,
      refTabelle: anfrage.refTabelle, refId: anfrage.refId }];
    const drafts = autoTodos({ belegeFehlen: [{ id: "K-1", mitarbeiter: "M. Erfunden", datum: "2026-11-02" }] });
    expect(neueVorschlaege(drafts, magasin).map((d) => d.vorschlagKey)).toEqual(["auto:beleg:K-1"]);
  });
  it("la même anomalie reprise reste écartée ; une tâche seedée SANS clef écarte toujours par sa référence", () => {
    const drafts = autoTodos({ belegeFehlen: [{ id: "K-1" }] });
    expect(neueVorschlaege(drafts, [{ id: "T", quelle: "auto_vorschlag", vorschlagKey: "auto:beleg:K-1", refTabelle: "kraftstoff_anfragen", refId: "K-1" }])).toEqual([]);
    expect(neueVorschlaege(drafts, [{ id: "T", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: "K-1" }])).toEqual([]);
  });
});

describe("MOD-TODO 12 · « Schichten nicht bestätigt » revient la semaine suivante", async () => {
  const { neueVorschlaege } = await import("../logic.js");
  const woche47 = [{ name: "x", datum: new Date(2026, 10, 18) }, { name: "y", datum: new Date(2026, 10, 20) }];
  const woche48 = [{ name: "x", datum: new Date(2026, 10, 25) }];
  it("la clef porte le lundi de la semaine, et ne bouge pas dans la semaine", () => {
    expect(autoTodos({ schichtUnbestaetigt: woche47 })[0].vorschlagKey).toBe("auto:unbest:2026-11-16");
    expect(autoTodos({ schichtUnbestaetigt: [woche47[1]] })[0].vorschlagKey).toBe("auto:unbest:2026-11-16");
    expect(autoTodos({ schichtUnbestaetigt: [{ datum: "2026-11-22" }] })[0].vorschlagKey, "dimanche = même semaine").toBe("auto:unbest:2026-11-16");
  });
  it("reprise en semaine 47 (même close), elle est de nouveau proposée en semaine 48", () => {
    const [d47] = autoTodos({ schichtUnbestaetigt: woche47 });
    const magasin = [{ id: "T-47", quelle: "auto_vorschlag", status: "geprueft", vorschlagKey: d47.vorschlagKey }];
    expect(neueVorschlaege(autoTodos({ schichtUnbestaetigt: woche47 }), magasin), "pas de doublon dans la semaine").toEqual([]);
    expect(neueVorschlaege(autoTodos({ schichtUnbestaetigt: woche48 }), magasin).map((d) => d.vorschlagKey)).toEqual(["auto:unbest:2026-11-23"]);
  });
  it("par la vraie porte : deux semaines, deux tâches ; deux clics, une tâche", async () => {
    const { todoRepository } = await import("../repository.js");
    const [d47] = autoTodos({ schichtUnbestaetigt: woche47 });
    const [d48] = autoTodos({ schichtUnbestaetigt: woche48 });
    await todoRepository.vorschlagUebernehmen(d47);
    await todoRepository.vorschlagUebernehmen(d47);
    await todoRepository.vorschlagUebernehmen(d48);
    const todos = (await koordinationRepository.uebersicht()).todos.filter((t) => String(t.vorschlagKey).startsWith("auto:unbest"));
    expect(todos.map((t) => t.vorschlagKey)).toEqual(["auto:unbest:2026-11-16", "auto:unbest:2026-11-23"]);
  });
  it("la forme « nombre » (sans date) garde l'ancienne clef", () => {
    expect(autoTodos({ schichtUnbestaetigt: 2 })[0].vorschlagKey).toBe("auto:unbest");
  });
});

// ============================================================
//  13 — LA VORSCHAU NE DIT PAS « WIRD GESENDET »
// ============================================================
describe("MOD-TODO 13 · pendant la Vorschau rien ne part, et l'écran le dit", () => {
  it("phase « prueft » : « Wird geprüft … », jamais « Wird gesendet »", () => {
    const h = renderToStaticMarkup(<ErinnerungenSenden drole="teamleiter" now={new Date("2026-11-06T10:00:00Z")} phase="prueft"
      todos={[{ id: "a1", titel: "T", status: "offen", besitzerRolle: "lnb", deadline: "2026-11-05" }]} />);
    expect(h).toContain("Wird geprüft …");
    expect(h).not.toContain("Wird gesendet");
  });
});
