// ============================================================
//  n°236 — LA LIBÉRATION NE LIBÉRAIT RIEN
//
//  BLOC 13 (docs/MISSION-BLOECKE.md:779-789), mot à mot :
//  « Le Lohnmanager doit disposer d'une liste des cas à clarifier. Il doit
//    pouvoir communiquer avec l'Einsatzleiter directement depuis le cas
//    concerné. Statuts suggérés : Klärung erforderlich ; Frage gesendet ;
//    Antwort erhalten ; geklärt ; für Lohn freigegeben. »
//
//  TEST 51 (docs/TEST-ULTIME-COMPLET.md:807) : « Vérifie : la question, la
//  réponse, le délai, la résolution, la trace — et que LA PAIE DU POINT
//  CONTESTÉ ATTEND LA RÉPONSE. »
//
//  MESURÉ EN PRODUCTION le 18.08.2026 (chunk index-DaSlNqXL.js) : un cas
//  ouvert sur T4-MA-STORNO / août 2026 laissait la ligne du mois à
//  `4:00 · 88,00 € · Auszahlung 88,00 €` et la clôture à `16 OFFEN` sur ses
//  six points — exactement l'état d'avant le cas. Aux CINQ statuts, y compris
//  « Klärung erforderlich » avant même que la question soit posée, l'argent
//  restait payable et le mois fermable. Le dernier statut s'appelle « für
//  Lohn freigegeben » et ne libérait rien, puisque rien n'était retenu.
//
//  FAMILLE (ii) — une valeur que personne ne lit : le statut était écrit,
//  tracé au Verlauf et affiché sur son propre onglet ; aucune porte de la
//  paie ne le lisait.
//
//  DEUX ÉTAGES :
//   · UNIT  — `offeneFaelleImMonat`, la seule autorité de ce fait.
//   · KETTE — les VRAIS modules voisins, dans les deux sens :
//       appelant → module : le circuit réel du Bloc 13, dont la réponse de
//         l'Einsatzleitung telle que DurchfuehrungBoard.jsx l'appelle ;
//       module → consommateur : `abschlussPruefung` du module abschluss, qui
//         cesse de déclarer le mois prêt tant que le cas n'est pas libéré.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  lohnKlaerungRepository, offeneFaelle, offeneFaelleImMonat,
} from "../klaerung.js";
// Le VRAI module voisin — jamais un double.
import { abschlussPruefung } from "../../abschluss/logic.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  resetNotifications();
});

const MONAT = "2026-08";

/** Le cas mesuré en production, rejoué à l'identique. */
const fallAnlegen = () => lohnKlaerungRepository.anlegen({
  name: "T4-MA-STORNO", monat: MONAT,
  schicht: "P-TEST51-KLAERUNG · 2026-08 · 4:00 h / 88,00 €",
  grund: "Schicht mit Stunden, aber ohne Durchführungs-Nachweis: bezahlen oder nicht?",
}, "Lohnbüro");

// ============================================================
//  ÉTAGE 1 — UNIT : la règle du module par sa surface exportée.
// ============================================================
describe("UNIT — quels cas de CE mois attendent encore", () => {
  it("un cas ouvert du mois compte ; libéré, il ne compte plus", async () => {
    const f = await fallAnlegen();
    let liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, MONAT), "à l'ouverture, le cas attend").toHaveLength(1);

    await lohnKlaerungRepository.geklaert(f.id, "Anwesenheit bestätigt — 4:00 h werden bezahlt.", "Lohnbüro");
    liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, MONAT),
      "« geklärt » n'est PAS « für Lohn freigegeben » : le point attend toujours").toHaveLength(1);

    await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, MONAT),
      "seul le dernier mot du circuit libère le point").toHaveLength(0);
  });

  it("le mois est une frontière : le cas d'août ne pèse pas sur septembre", async () => {
    await fallAnlegen();
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, "2026-09")).toHaveLength(0);
    expect(offeneFaelleImMonat(liste, MONAT)).toHaveLength(1);
  });

  it("sans mois demandé, l'autorité rend tous les cas ouverts — comme offeneFaelle", async () => {
    await fallAnlegen();
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, null)).toEqual(offeneFaelle(liste));
  });

  it("les quatre premiers statuts attendent tous — aucun ne libère", async () => {
    const f = await fallAnlegen();
    const nochOffen = async (wann) => {
      const l = await lohnKlaerungRepository.liste();
      expect(offeneFaelleImMonat(l, MONAT), `${wann} ne libère pas la paie`).toHaveLength(1);
    };
    await nochOffen("Klärung erforderlich");
    await lohnKlaerungRepository.fragen(f.id, "War der Mann vor Ort?", "Lohnbüro");
    await nochOffen("Frage gesendet");
    await lohnKlaerungRepository.antworten(f.id, "Ja, anwesend.", "Einsatzleitung");
    await nochOffen("Antwort erhalten");
    await lohnKlaerungRepository.geklaert(f.id, "Wird bezahlt.", "Lohnbüro");
    await nochOffen("geklärt");
  });
});

// ============================================================
//  ÉTAGE 2 — KETTE : les vrais modules voisins, dans les deux sens.
// ============================================================
describe("KETTE — le mot « freigegeben » traverse jusqu'à la clôture du mois", () => {
  // Un mois VIDE : tous les autres points de contrôle valent 0. Ce qui fera
  // basculer `bereit` ne pourra donc venir que de la Klärung — c'est le
  // différentiel qui isole la règle neuve.
  const pruefungMit = (offeneKlaerungen) => abschlussPruefung({
    einsaetze: [], statusMap: new Map(), lnState: {}, monat: MONAT,
    offeneBelege: 0, offeneVorschlaege: 0, offeneIstZeiten: 0, lohnBlocker: 0,
    offeneKlaerungen,
  });

  it("MODULE → CONSOMMATEUR : un cas ouvert empêche le mois de se dire prêt", async () => {
    const vorher = pruefungMit(0);
    expect(vorher.bereit, "mois vide sans cas : prêt").toBe(true);
    expect(vorher.offenGesamt).toBe(0);

    await fallAnlegen();
    const liste = await lohnKlaerungRepository.liste();
    const nachher = pruefungMit(offeneFaelleImMonat(liste, MONAT).length);

    expect(nachher.bereit, "un euro encore en discussion : le mois n'est PAS prêt").toBe(false);
    expect(nachher.offenGesamt).toBe(1);
    const punkt = nachher.punkte.find((p) => p.id === "klaerung");
    expect(punkt, "le point de contrôle existe").toBeTruthy();
    expect(punkt.label).toBe("Lohn-Klärungen erledigt");
    expect(punkt.offen).toBe(1);
    expect(punkt.hinweis).toMatch(/für Lohn freigegeben/);
  });

  it("MODULE → CONSOMMATEUR : le dernier pas du circuit rend le mois prêt", async () => {
    const f = await fallAnlegen();
    await lohnKlaerungRepository.fragen(f.id, "War der Mann vor Ort?", "Lohnbüro");
    await lohnKlaerungRepository.antworten(f.id, "Ja, anwesend — 4:00 h.", "Einsatzleitung");
    await lohnKlaerungRepository.geklaert(f.id, "Wird bezahlt.", "Lohnbüro");

    let liste = await lohnKlaerungRepository.liste();
    expect(pruefungMit(offeneFaelleImMonat(liste, MONAT).length).bereit,
      "« geklärt » seul ne rouvre pas la porte de la paie").toBe(false);

    await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    liste = await lohnKlaerungRepository.liste();
    const fertig = pruefungMit(offeneFaelleImMonat(liste, MONAT).length);
    expect(fertig.bereit, "libéré : le mois peut enfin se dire prêt").toBe(true);
    expect(fertig.punkte.find((p) => p.id === "klaerung").offen).toBe(0);
  });

  it("les six points d'avant sont intacts — la règle neuve s'AJOUTE, elle ne remplace rien", () => {
    const p = pruefungMit(0);
    expect(p.punkte.map((x) => x.id)).toEqual([
      "bestaetigt", "ist", "belege", "ln", "kosten", "lohnpruefung", "klaerung",
    ]);
  });

  it("un appelant qui ignore la Klärung garde exactement l'ancien verdict", () => {
    const ohne = abschlussPruefung({ einsaetze: [], statusMap: new Map(), lnState: {}, monat: MONAT });
    expect(ohne.bereit, "défaut = 0 : aucun mois existant ne se ferme moins bien qu'avant").toBe(true);
    expect(ohne.punkte.find((x) => x.id === "klaerung").offen).toBe(0);
  });

  it("APPELANT → MODULE : la réponse de l'Einsatzleitung (Durchführung) entre dans le fil, et le Lohn est prévenu", async () => {
    const f = await fallAnlegen();
    await lohnKlaerungRepository.fragen(f.id,
      "Die Schicht zählt 4:00 h und 88,00 EUR ohne Nachweis. War der Mann vor Ort?", "Lohnbüro");

    // Le geste EXACT de DurchfuehrungBoard.jsx — module voisin, pas un double.
    const beantwortet = await lohnKlaerungRepository.antworten(f.id,
      "Der Mann war vor Ort, der Nachweis wurde nur nicht hochgeladen.", "Einsatzleitung");
    expect(beantwortet.status).toBe("Antwort erhalten");
    expect(beantwortet.antwortVon).toBe("Einsatzleitung");

    // Le vrai module des notifications a reçu les deux sens de la charnière.
    // `who` est le destinataire tel que l'app le construit : { art, drole }.
    const anEinsatz = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const anLohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(anEinsatz.some((n) => n.typ === "lohn_klaerung"),
      "la question part à l'Einsatzleitung").toBe(true);
    expect(anLohn.some((n) => n.typ === "lohn_klaerung" && /nicht hochgeladen/.test(n.text || "")),
      "la réponse revient au Lohnbüro").toBe(true);

    // …et le point contesté attend TOUJOURS : répondre n'est pas libérer.
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, MONAT)).toHaveLength(1);
    expect(pruefungMit(1).bereit).toBe(false);
  });
});
