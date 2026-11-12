// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · « EINSATZ-FREIGABE : LE CHEMIN DU
//  RETOUR » (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG §4, ligne « Einsatz-Freigabe
//  entschieden » — verdict IRRÉVERSIBLE, porte à écrire
//  `einsatzFreigabeZurueckziehen({antragId, grund, akteur})`).
//
//  CE QUI ÉTAIT MESURÉ. `einsatzFreigabeEntscheiden` (repository.js) refuse
//  tout ce qui n'est plus « offen » (« Bereits entschieden ») et l'écran
//  (`abwesenheit/components/AbwesenheitenView.jsx`) rendait la décision en
//  TEXTE FIGÉ. Un refus de l'Einsatzleitung — « la Baustelle ne tient pas
//  sans lui » — gardait donc un homme dans ses Schichten pendant un congé
//  DÉJÀ approuvé, sans qu'aucun rôle, GF comprise, puisse revenir dessus.
//
//  LA RÈGLE POSÉE PAR LE PROPRIÉTAIRE LE 04.09, jouée ici aux cinq conditions :
//   ① un rôle habilité (le décideur ou plus haut) ;
//   ② un MOTIF obligatoire ;
//   ③ une ligne de Verlauf avant → après avec `akteur` et `grund` (n°158) ;
//   ④ la cloche au demandeur ;
//   ⑤ le verrou du mois clos qui REFUSE.
//
//  Rien n'est lu dans le texte des sources : on joue les PORTES sur le
//  magasin en mémoire, puis on demande au magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, EINSATZ_FREIGABE_ROLLEN } from "../repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";

const ANTRAG = "antr-rueckweg-1";
const MA = { id: "ma-rueckweg", name: "Piotr Zielinski" };

const freigabeAus = async () =>
  (await verwaltungRepository.einsatzFreigaben()).find((f) => f.antragId === ANTRAG) || null;

/** La demande, puis la décision — l'état exact que le propriétaire a eu à l'écran. */
async function entschiedeneFreigabe(status = "abgelehnt", von = "2026-06-01") {
  await verwaltungRepository.einsatzFreigabeAnfordern({
    antragId: ANTRAG, maId: MA.id, maName: MA.name, von, bis: von,
    schichten: [{ baustelle: "BS-Nord", datum: von, bestaetigt: true }],
  });
  await verwaltungRepository.einsatzFreigabeEntscheiden({
    antragId: ANTRAG, status, grund: "Baustelle hält nicht ohne ihn", akteur: "Ott (Einsatzleitung)",
  });
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // tout reste en mémoire — le banc de la maison
});

describe("Le constat qui a motivé la construction", () => {
  it("la porte de DÉCISION refuse toujours de retrancher — c'est bien elle qui ferme", async () => {
    await entschiedeneFreigabe("abgelehnt");
    await expect(verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "freigegeben", grund: "doch", akteur: "Ott",
    })).rejects.toThrow(/Bereits entschieden/);
    // Elle ne bouge pas : ce banc ne désarme rien de l'existant.
    expect((await freigabeAus()).status).toBe("abgelehnt");
  });
});

describe("① le rôle — le décideur ou plus haut, personne d'autre", () => {
  it("les trois rôles habilités sont ceux que l'écran nommait, et ils vivent à UN seul endroit", () => {
    expect(EINSATZ_FREIGABE_ROLLEN).toEqual(["einsatzleiter", "master", "chefin"]);
  });

  it("un rôle sans droit est REFUSÉ, et le magasin ne bouge pas d'un octet", async () => {
    await entschiedeneFreigabe("abgelehnt");
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    for (const drole of ["lohn", "verwaltung", "material", "statistiker", ""]) {
      await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
        antragId: ANTRAG, grund: "Irrtum", akteur: "X", drole,
      }), `« ${drole || "(muet)"} » ne décide pas de l'Einsatz`).rejects.toThrow(/Berechtigung/);
    }
    expect(JSON.stringify(MEM[VERWALTUNG_KEY]),
      "un refus n'écrit rien — pas même une trace de tentative").toBe(avant);
  });

  it("chacun des trois rôles habilités, lui, passe", async () => {
    for (const drole of EINSATZ_FREIGABE_ROLLEN) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await entschiedeneFreigabe("abgelehnt");
      const neu = await verwaltungRepository.einsatzFreigabeZurueckziehen({
        antragId: ANTRAG, grund: "Irrtum bei der Prüfung", akteur: "Wer auch immer", drole,
      });
      expect(neu.status, `« ${drole} » doit pouvoir rouvrir`).toBe("offen");
    }
  });
});

describe("② le motif est obligatoire — la maison ne tranche jamais sans mot", () => {
  it("sans motif : refus explicite, magasin intact", async () => {
    await entschiedeneFreigabe("freigegeben");
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    for (const grund of [undefined, null, "", "   "]) {
      await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
        antragId: ANTRAG, grund, akteur: "Ott", drole: "einsatzleiter",
      })).rejects.toThrow(/Grund ist Pflicht/);
    }
    expect(JSON.stringify(MEM[VERWALTUNG_KEY])).toBe(avant);
  });
});

describe("le retour lui-même — la file redevient une question ouverte", () => {
  it("après la reprise, la Freigabe est « offen » et se REDÉCIDE (le cycle est vraiment rouvert)", async () => {
    await entschiedeneFreigabe("abgelehnt");
    await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Ersatzmann gefunden", akteur: "Ott", drole: "einsatzleiter" });
    const f = await freigabeAus();
    expect(f.status).toBe("offen");
    expect(f.entschiedenVon, "l'ancien décideur ne reste pas collé à une question ouverte").toBe(null);
    expect(f.grund, "l'ancien motif de refus ne survit pas à sa décision").toBe(null);
    expect(f.zurueckgenommenGrund).toBe("Ersatzmann gefunden");
    expect(f.zurueckgenommenVon).toBe("Ott");
    expect(f.schichten, "ce que la question porte n'a pas bougé").toHaveLength(1);
    // Et la porte de décision, qui refusait, accepte de nouveau.
    const wieder = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "freigegeben", grund: null, akteur: "Ott" });
    expect(wieder.status).toBe("freigegeben");
  });

  it("ce qui n'est la décision de PERSONNE ne se rouvre pas : hinfällig, entfallen, offen", async () => {
    for (const status of ["hinfaellig", "entfallen"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await verwaltungRepository.einsatzFreigabeAnfordern({
        antragId: ANTRAG, maId: MA.id, maName: MA.name, von: "2026-06-01", bis: "2026-06-01", schichten: [] });
      // On pose l'état par le magasin : ces deux-là naissent de cascades
      // (storno du congé, retrait du Mitarbeiter), pas d'un arbitrage.
      const S = MEM[VERWALTUNG_KEY];
      S.urlaubFreigaben[ANTRAG] = { ...S.urlaubFreigaben[ANTRAG], status };
      await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
        antragId: ANTRAG, grund: "warum auch immer", akteur: "Ott", drole: "einsatzleiter",
      }), `« ${status} » n'est la décision de personne`).rejects.toThrow(/getroffene Entscheidung/);
    }
    // Et une question encore ouverte n'a rien à reprendre.
    for (const k of Object.keys(MEM)) delete MEM[k];
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: ANTRAG, maId: MA.id, maName: MA.name, von: "2026-06-01", bis: "2026-06-01", schichten: [] });
    await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "x", akteur: "Ott", drole: "einsatzleiter",
    })).rejects.toThrow(/Noch nicht entschieden/);
  });

  it("une Freigabe inconnue ne fabrique pas une ligne muette", async () => {
    await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: "gibt-es-nicht", grund: "x", akteur: "Ott", drole: "master",
    })).rejects.toThrow(/nicht gefunden/);
  });
});

describe("③ la ligne de Verlauf — avant → après, l'acteur, le motif (n°158)", () => {
  it("la reprise est ÉCRITE au journal, relue depuis le magasin", async () => {
    await entschiedeneFreigabe("abgelehnt");
    await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Ersatzmann gefunden", akteur: "Ott (Einsatzleitung)", drole: "einsatzleiter" });
    const spur = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "einsatz_freigabe_zurueckgenommen");
    expect(spur, "aucune ligne au Verlauf pour la reprise").toBeTruthy();
    expect(spur.vorher).toBe("abgelehnt");
    expect(spur.nachher).toBe("offen");
    expect(spur.grund).toBe("Ersatzmann gefunden");
    expect(spur.akteur, "l'acteur est une PERSONNE, jamais un rôle").toBe("Ott (Einsatzleitung)");
    expect(JSON.stringify(spur.ref || null),
      "`ref` ne doit pas être un identifiant nu — il nomme l'homme et la période")
      .toContain(MA.name);
  });
});

describe("④ la cloche — le demandeur apprend que sa question rouvre", () => {
  it("le Mitarbeiter et la Verwaltung sont prévenus, avec un id DÉTERMINISTE", async () => {
    await entschiedeneFreigabe("abgelehnt");
    await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Ersatzmann gefunden", akteur: "Ott", drole: "einsatzleiter" });

    const beimMann = (await notificationsRepository.list({ art: "ma", id: MA.id }))
      .filter((n) => n.typ === "einsatz_freigabe_neu_offen");
    expect(beimMann.length, "l'homme dont le congé est en jeu n'a pas été prévenu").toBe(1);
    expect(beimMann[0].id).toBe("einsatzfreigabe-zurueck-" + ANTRAG);

    const beiVw = (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" }))
      .filter((n) => n.typ === "einsatz_freigabe_neu_offen");
    expect(beiVw.length, "la Verwaltung, qui avait saisi l'Einsatzleitung, l'apprend aussi").toBe(1);

    // Deux fois le même geste (refermer, reprendre) ne fait pas deux cloches
    // qui se doublent : l'id est déterministe (notifications/repository.js).
    await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "abgelehnt", grund: "doch nicht", akteur: "Ott" });
    await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "endgültig doch", akteur: "Ott", drole: "einsatzleiter" });
    const nochmal = (await notificationsRepository.list({ art: "ma", id: MA.id }))
      .filter((n) => n.typ === "einsatz_freigabe_neu_offen");
    expect(nochmal.length, "la cloche sonne une fois par question, pas une fois par clic").toBe(1);
  });
});

describe("⑤ le verrou du mois clos — il REFUSE, et il le dit", () => {
  it("mois de la Schicht clos : la reprise est refusée, le magasin ne bouge pas", async () => {
    await entschiedeneFreigabe("abgelehnt", "2026-06-01");
    MEM[ABSCHLUSS_KEY] = { "2026-06": { monat: "2026-06", status: "geschlossen",
      geschlossenVon: "Lohn", geschlossenAm: new Date().toISOString() } };
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    await expect(verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Irrtum", akteur: "Ott", drole: "einsatzleiter",
    })).rejects.toThrow(/abgeschlossen/);
    expect(JSON.stringify(MEM[VERWALTUNG_KEY])).toBe(avant);
  });

  it("c'est le mois DE LA SCHICHT qui compte, pas un autre mois fermé", async () => {
    await entschiedeneFreigabe("abgelehnt", "2026-06-01");
    MEM[ABSCHLUSS_KEY] = { "2026-05": { monat: "2026-05", status: "geschlossen" } };
    const neu = await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Irrtum", akteur: "Ott", drole: "einsatzleiter" });
    expect(neu.status).toBe("offen");
  });

  it("un magasin d'Abschluss illisible ne se transforme pas en refus", async () => {
    await entschiedeneFreigabe("abgelehnt", "2026-06-01");
    MEM[ABSCHLUSS_KEY] = "kaputt"; // ni objet ni null
    const neu = await verwaltungRepository.einsatzFreigabeZurueckziehen({
      antragId: ANTRAG, grund: "Irrtum", akteur: "Ott", drole: "einsatzleiter" });
    expect(neu.status, "l'absence de donnée n'est pas une preuve de faute").toBe("offen");
  });
});
