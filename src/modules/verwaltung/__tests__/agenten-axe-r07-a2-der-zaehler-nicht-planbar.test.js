// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A2 : UN CHIFFRE SUIVI DE BOUT EN BOUT
//
//  Le chiffre du dossier (III, A2) : « WER IST NICHT PLANBAR » — les
//  documents d'un homme, ses motifs UN A UN, le refus du planning, le
//  deblocage, le compteur qui redescend.
//
//  Rien n'est simule : le type, le document et le controle passent par les
//  PORTES REELLES du repository (magasin en memoire, MEM/DEMO), et le
//  chiffre est relu a chaque etape par `nichtPlanbar` — celui-la meme que
//  le GF-Cockpit (koordination/components/GfCockpit.jsx:158) et le
//  Teamleiter (TeamleiterBereich.jsx:55) affichent.
//
//  FRONTIERE R8 prouvee de CE cote : le refus du planning est celui de la
//  porte reelle `darfEingeplantWerden` (einsatzsteuerung/logic.js:476), qui
//  APPELLE `maPlanbar` — l'etalon n334 (« l'escalade ne compte plus des
//  hommes en annoncant des papiers ») veut que les deux disent la meme
//  chose, avec le meme motif.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { nichtPlanbar, maPlanbar, laeuftAbListe } from "../logic.js";
import { darfEingeplantWerden, SPERRE, sperrText } from "../../einsatzsteuerung/logic.js";

const NOW = new Date("2026-09-03T09:00:00");
const MA = [{ id: "P-A2-ma", name: "P-A2, Max" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A2 — le compteur « nicht planbar » suivi de bout en bout", () => {
  it("① le chiffre monte a 1, nomme SON motif, redescend a 0 — et la porte du planning dit la meme chose a chaque etape", async () => {
    // ---- 0. Rien au dossier : le compteur est a zero.
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // L'homme de ce banc n'a AUCUNE fonction au registre et la Schicht n'en porte pas : la porte le lit Helfer
    // (Meldung 10). Le compteur et la porte se suivent donc ici sur un Pflicht que la décision ne touche pas ;
    // le Bahnarzt est jugé à l'étape 5, fonction par fonction.
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A2-Pflichtnachweis", kategorie: "medizinisch", pflicht: true, akteur: "P-Verwaltung",
    });
    let u = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW), "regime par defaut : un type sans exemplaire ne bloque pas").toHaveLength(0);

    // ---- 1. Un document deposé, PAS ENCORE CONTROLE (Bloc 9) → le compteur monte.
    const dok = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A2-ma", typId: typ.id, ausgestelltAm: "2026-08-01", ablaufAm: "2028-08-01",
    });
    u = await verwaltungRepository.uebersicht();
    let liste = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(liste, "le compteur passe a 1").toHaveLength(1);
    // Le motif est NOMME, pas un simple « non » : c'est la doctrine du refus motive.
    expect(liste[0].gruende).toHaveLength(1);
    expect(liste[0].gruende[0].typName).toBe("P-A2-Pflichtnachweis");
    expect(liste[0].gruende[0].pruef, "valable mais pas contrôlé").toBe("ungeprueft");

    // ---- 2. La porte du planning (R8) refuse, avec LE MEME motif.
    const kontext = { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen };
    let porte = darfEingeplantWerden(MA[0], { datum: "2026-09-10" }, kontext);
    expect(porte.erlaubt, "la porte refuse").toBe(false);
    const gDok = porte.gruende.filter((g) => g.code === SPERRE.DOKUMENT);
    expect(gDok, "un motif document, un seul").toHaveLength(1);
    expect(gDok[0].text, "n334 : la porte NOMME le papier, elle ne compte pas des hommes").toBe("P-A2-Pflichtnachweis");
    expect(gDok[0].pruef).toBe("ungeprueft");
    expect(sperrText(porte.gruende), "le texte du refus porte le nom du type et son etat")
      .toBe("P-A2-Pflichtnachweis (noch nicht kontrolliert)");

    // ---- 3. Le controle : la porte reelle `dokumentPruefen`.
    await verwaltungRepository.dokumentPruefen({ id: dok.id, status: "geprueft", akteur: "P-Verwaltung" });
    u = await verwaltungRepository.uebersicht();
    liste = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(liste, "le compteur redescend a 0 — deposé PLUS controlé").toHaveLength(0);
    porte = darfEingeplantWerden(MA[0], { datum: "2026-09-10" },
      { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen });
    expect(porte.erlaubt, "la porte laisse passer").toBe(true);
    expect(porte.gruende).toEqual([]);

    // ---- 4. L'echeancier n'alarme pas non plus : un fait ENTIER (n256).
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW), "valable jusqu'en 2028 : rien a signaler").toHaveLength(0);

    // ---- 5. 10.11.2026 : le Bahnarzt périmé — la porte suit la FONCTION de la Schicht.
    const arzt = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A2-Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true, akteur: "P-Verwaltung",
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A2-ma", typId: arzt.id, ausgestelltAm: "2024-01-01", ablaufAm: "2025-01-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    u = await verwaltungRepository.uebersicht();
    const k5 = { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen };
    const tuer = (funktion) => darfEingeplantWerden(MA[0], { datum: "2026-09-10", funktion }, k5);
    for (const fn of ["200 HELFER", "250 BAE", "300 SAS"]) {
      expect(tuer(fn).erlaubt, `Bahnarzt périmé : la porte laisse passer ${fn}`).toBe(true);
      expect(tuer(fn).gruende).toEqual([]);
    }
    for (const fn of ["100 SI", "375 HIB"]) {
      const refus = tuer(fn);
      expect(refus.erlaubt, `Bahnarzt périmé : la porte refuse ${fn}`).toBe(false);
      const g5 = refus.gruende.filter((g) => g.code === SPERRE.DOKUMENT);
      expect(g5.map((g) => [g.text, g.funktionen]), "un motif, qui nomme le papier ET la fonction fermée")
        .toEqual([["P-A2-Bahnarzt-Untersuchung", [fn.slice(0, 3)]]]);
    }
  });

  it("② un SEUL geste — la bascule Pflicht — fait monter puis redescendre le meme chiffre (entree 75)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A2-Schein", kategorie: "schein", pflicht: false, akteur: "P-Verwaltung",
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A2-ma", typId: typ.id, ausgestelltAm: "2024-01-01", ablaufAm: "2025-01-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    let u = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW),
      "type optionnel : un perime ne bloque personne").toHaveLength(0);
    // L'echeancier, lui, alarme DES MAINTENANT — le fait est vrai avant la regle.
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW)).toHaveLength(1);

    await verwaltungRepository.dokumentTypPflichtUmschalten(typ.id, "P-Verwaltung");
    u = await verwaltungRepository.uebersicht();
    const liste = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW);
    expect(liste, "n75 : Pflicht bascule TOUTES les fonctions d'un coup").toHaveLength(1);
    expect(liste[0].gruende[0].typName).toBe("P-A2-Schein");
    expect(liste[0].gruende[0].pruef, "perime : le motif ne parle pas de controle, il parle d'echeance").toBeUndefined();

    await verwaltungRepository.dokumentTypPflichtUmschalten(typ.id, "P-Verwaltung");
    u = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW),
      "n402 : deux bascules font deux bascules, le chiffre revient").toHaveLength(0);
  });

  it("③ le regime strict (auch_fehlend) fait monter le chiffre sans qu'aucun document ne bouge — et le motif dit « fehlt »", async () => {
    await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A2-Pflichtschein", kategorie: "schein", pflicht: true, akteur: "P-Verwaltung",
    });
    const u = await verwaltungRepository.uebersicht();
    const lasch = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW, { dokumentRegel: "nur_abgelaufen" });
    expect(lasch, "regime par defaut : la piece manquante ne fige pas l'exploitation").toHaveLength(0);

    const streng = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW, { dokumentRegel: "auch_fehlend" });
    expect(streng, "regime strict : sans preuve, personne ne monte sur la voie").toHaveLength(1);
    expect(streng[0].gruende[0]).toMatchObject({ dokumentId: null, typName: "P-A2-Pflichtschein", fehlt: true });

    // La porte du planning lit le MEME reglage (`k.stammdaten`) — pas une seconde regle.
    const porte = darfEingeplantWerden(MA[0], { datum: "2026-09-10" }, {
      maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen,
      stammdaten: { dokumentRegel: "auch_fehlend" },
    });
    expect(porte.erlaubt).toBe(false);
    expect(sperrText(porte.gruende)).toBe("P-A2-Pflichtschein (fehlt)");
  });

  it("④ le chiffre du compteur et celui de l'echeancier repondent au MEME dossier sans se contredire (n256, n334)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A2-Untersuchung", kategorie: "medizinisch", pflicht: true, akteur: "P-Verwaltung",
    });
    // Un perime (Bestand geprüft, saisi avant le Stichtag) + son renouvellement UNBEFRISTET controle.
    await verwaltungRepository.dokumentSpeichern({
      id: "P-A2-alt", mitarbeiterId: "P-A2-ma", typId: typ.id, ausgestelltAm: "2024-06-30", ablaufAm: "2025-06-30",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    await verwaltungRepository.dokumentSpeichern({
      id: "P-A2-neu", mitarbeiterId: "P-A2-ma", typId: typ.id, ausgestelltAm: "2026-08-01", ablaufAm: null,
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    const u = await verwaltungRepository.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], NOW).planbar, "la porte compte le renouvellement").toBe(true);
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW),
      "K-1514 (repare) : la liste ne compte plus un retard sur un document remplace").toHaveLength(0);
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW)).toHaveLength(0);
  });
});
