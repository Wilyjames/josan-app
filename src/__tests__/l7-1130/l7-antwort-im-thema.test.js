// ============================================================
//  L7 · 30.11.2026 (C47) — LA RÉPONSE DU MITARBEITER À LA LOHNBUCHHALTUNG NE SE PERD PLUS.
//  Constat : la Lohnbuchhaltung écrit sous « Lohn » (ROLE_TOPICS.lohn = ["lohn"]) dans le fil Disposition
//  (state:msgs). « Antworten » côté Mitarbeiter gardait le Thema du moment (« Allgemein ») : la réponse
//  arrivait chez l'Einsatzleitung (Thema allgemein), jamais chez la Lohnbuchhaltung (son MsgsView filtre
//  sur « lohn »). Le banc rejoue la règle de visibilité réelle (ROLE_TOPICS + msgTopic, MsgsView `vis`).
//  AUS : la règle d'hier (preuve d'identité) ; EIN (team:antwort_im_thema_1130) : la réponse prend le Thema
//  du message et reste dans le fil ; un message NEUF sous « Lohn » part toujours au fil d'Abteilung (CH-03).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { ROLE_TOPICS, msgTopic } from "../../lib/roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { themaAbteilung, dispoNachricht } from "../../modules/maTeamB1/dispoFaden.js";
import { antwortThema, insAbteilungsFach, ANTWORT_IM_THEMA_SCHALTER } from "../../modules/maTeamB1/antwortThema.js";

afterEach(() => _readFromFuerBank(null));
const LOHN_FRAGE = { id: "m-l1", maId: "ma-7", from: "dispo", von: "Lohnbuchhaltung", topic: "lohn", text: "Bitte Stundenzettel Oktober prüfen", ts: "2026-11-30T08:00:00Z" };
const sieht = (drole, m) => (ROLE_TOPICS[drole] || []).includes(msgTopic(m));
/** Le geste « Antworten » puis « Senden », tel que DispoFaden l'enchaîne (topic de départ « allgemein »). */
function antwortSenden(frage, { start = "allgemein" } = {}) {
  let topic = start;
  const th = antwortThema(frage, { themaAbteilung });
  if (th) topic = th;
  const zitat = { id: frage.id, name: "Lohnbuchhaltung", text: frage.text, thema: msgTopic(frage) };
  const abt = themaAbteilung(topic);
  if (abt && insAbteilungsFach({ abt, zitat, zitatThema: zitat.thema, topic })) return { fach: abt };
  return { nachricht: dispoNachricht({ me: { id: "ma-7" }, name: "MA", topic, text: "Erledigt", zitat }) };
}

describe("L7 · C47 · la réponse retourne dans le Thema de la question", () => {
  it("AUS (défaut) : la réponse part sous « Allgemein » — l'Einsatzleitung la voit, la Lohnbuchhaltung non (le constat)", () => {
    _readFromFuerBank({});
    const r = antwortSenden(LOHN_FRAGE);
    expect(r.nachricht.topic).toBe("allgemein");
    expect(sieht("lohn", r.nachricht)).toBe(false);
    expect(sieht("einsatzleiter", r.nachricht)).toBe(true);
    expect(antwortThema({ topic: "problem" }, { an: false, themaAbteilung })).toBe("problem");   // la règle d'hier, intacte
    expect(antwortThema({ topic: "lohn" }, { an: false, themaAbteilung })).toBeNull();
  });
  it("EIN : la réponse prend « Lohn », reste dans le fil Disposition, porte la citation, et seule la Lohnbuchhaltung (et la direction) la lit", () => {
    _readFromFuerBank({ [ANTWORT_IM_THEMA_SCHALTER]: "an" });
    const r = antwortSenden(LOHN_FRAGE);
    expect(r.fach).toBeUndefined();
    expect(r.nachricht).toMatchObject({ topic: "lohn", from: "ma", maId: "ma-7", zitat: { id: "m-l1", name: "Lohnbuchhaltung" } });
    expect(Object.keys(r.nachricht.zitat).sort()).toEqual(["id", "name", "text"]);
    expect(sieht("lohn", r.nachricht)).toBe(true);
    expect(sieht("einsatzleiter", r.nachricht)).toBe(false);
  });
  it("EIN : un message NEUF sous « Lohn » (sans citation, ou citation d'un autre Thema) part toujours au fil d'Abteilung", () => {
    _readFromFuerBank({ [ANTWORT_IM_THEMA_SCHALTER]: "an" });
    expect(insAbteilungsFach({ abt: "lohn", topic: "lohn", zitat: null })).toBe(true);
    expect(insAbteilungsFach({ abt: "lohn", topic: "lohn", zitat: { id: "x" }, zitatThema: "allgemein" })).toBe(true);
    expect(insAbteilungsFach({ abt: null, topic: "allgemein", zitat: { id: "x" }, zitatThema: "allgemein" })).toBe(false);
  });
  it("DispoFaden appelle les deux règles (envoi, bandeau « Geht an die Abteilung », geste Antworten)", () => {
    const s = readFileSync(new URL("../../modules/maTeamB1/DispoFaden.jsx", import.meta.url), "utf8");
    expect(s.match(/insAbteilungsFach\(\{ abt, zitat, zitatThema: zitat && zitat\.thema, topic \}\)/g)).toHaveLength(2);
    expect(s).toContain("const th = antwortThema(m, { themaAbteilung }); setZitat({ ...z, thema: msgTopic(m) });");
  });
});
