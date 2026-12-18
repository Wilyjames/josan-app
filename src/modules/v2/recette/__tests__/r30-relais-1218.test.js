// ============================================================
//  V2-RECETTE · LOT 3 (plan 1217, étude ETUDE-1 §16 lot G, E1-427) — R30 : « le relais perd la vue déléguée à l'échéance,
//  y compris depuis un ANCIEN LIEN ou une CONVERSATION de l'assistant ».
//  Code réel, aucune copie de règle : szenario/profile.js (`passationAnlegen`, `zugriff` par canal, `rueckkehr`),
//  propagation/sichtbarkeit.js (`zugriff`, `fuerKanal` : ansicht/export/assistent), et la porte de Josan
//  (lib/assistent/wissen/stellen.js `wissenStellen`, clé concept:v2_assistent_1218 AN).
//  Réserve dite : les droits serveur (RLS) d'une Vertretung ne sont pas rejoués ici (aucune base).
//  Données INVENTÉES (profils, ids D-1/D-2, aucun nom).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { passationAnlegen, zugriff as relaisZugriff, rueckkehr } from "../../szenario/profile.js";
import { zugriff as leseZugriff, fuerKanal } from "../../propagation/index.js";
import { berlinMinuten } from "../../kern/index.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ASSISTENT } from "../../anschluss/schalter.js";
import { wissenStellen } from "../../../../lib/assistent/wissen/stellen.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../anschluss/__tests__/_rechte.js";

afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); });

const BEGINN = berlinMinuten("2026-12-14", "06:00");
const ENDE = berlinMinuten("2026-12-18", "18:00");
const P = passationAnlegen({
  id: "vt-1", vonProfil: "chefin", anProfil: "einsatzleiter", beginn: BEGINN, ende: ENDE, domaene: ["personal"], rechte: ["personal", "finanzen"],
  dossiers: [{ id: "D-1", uebertragbar: true, frist: ENDE - 60 }, { id: "D-2", uebertragbar: false, grund: "vertraulich" }],
});
const KANAELE = ["ansicht", "link", "assistent"];

describe("R30 · relais expiré : même règle par l'écran, l'ancien lien et l'assistant", () => {
  it("R30 · pendant la Vertretung : D-1 ouvert par les trois canaux, D-2 jamais, aucun droit hors domaine", () => {
    expect(P.rechte).toEqual(["personal"]);
    expect(P.rechteAbgelehnt).toEqual(["finanzen"]);
    for (const kanal of KANAELE) {
      expect(relaisZugriff(P, { profil: "einsatzleiter", dossierId: "D-1", zeitpunkt: ENDE - 1, kanal })).toEqual({ erlaubt: true, kanal, grund: null });
      expect(relaisZugriff(P, { profil: "einsatzleiter", dossierId: "D-2", zeitpunkt: ENDE - 1, kanal }).grund).toBe("Dossier von der Übergabe ausgeschlossen");
      expect(relaisZugriff(P, { profil: "teamleiter", dossierId: "D-1", zeitpunkt: ENDE - 1, kanal }).erlaubt).toBe(false);
    }
  });

  it("R30 · ancien lien : un lien vers D-1 émis pendant la Vertretung, ouvert à l'échéance ou après → refusé, comme l'écran", () => {
    const link = { dossierId: "D-1", ausgestelltAm: BEGINN + 30, kanal: "link" };
    expect(relaisZugriff(P, { profil: "einsatzleiter", dossierId: link.dossierId, zeitpunkt: link.ausgestelltAm, kanal: "link" }).erlaubt).toBe(true);
    for (const t of [ENDE, ENDE + 1, ENDE + 7 * 1440]) {
      const viaLink = relaisZugriff(P, { profil: "einsatzleiter", dossierId: link.dossierId, zeitpunkt: t, kanal: "link" });
      const viaAnsicht = relaisZugriff(P, { profil: "einsatzleiter", dossierId: link.dossierId, zeitpunkt: t, kanal: "ansicht" });
      expect(viaLink).toEqual({ erlaubt: false, kanal: "link", grund: "Vertretung beendet" });
      expect({ ...viaLink, kanal: "ansicht" }).toEqual(viaAnsicht);          // l'ancienneté du lien ne donne rien de plus
    }
    // avant le début : le lien ne précède pas la Vertretung
    expect(relaisZugriff(P, { profil: "einsatzleiter", dossierId: "D-1", zeitpunkt: BEGINN - 1, kanal: "link" }).grund).toBe("Vertretung hat noch nicht begonnen");
  });

  it("R30 · conversation de l'assistant : chaque question est revérifiée ; la question posée à l'échéance ne reçoit plus le dossier", () => {
    const verdikt = { id: "v-D-1", domaene: "personal", engagementId: "D-1", zustand: "nicht_moeglich", gruende: [{ code: "OFFEN", text: "SAKRA: Posten offen", quelle: "plan" }], fehlend: ["SAKRA"], quellen: {} };
    const deleg = { profil: "einsatzleiter", von: BEGINN, bis: ENDE };
    const frage = (t) => fuerKanal(verdikt, { profil: "einsatzleiter", zugriff: leseZugriff({ profil: "einsatzleiter", vertretung: deleg }, t) }, {}, "assistent");
    const gespraech = [ENDE - 5, ENDE - 1, ENDE, ENDE + 30].map((t) => ({ t, antwort: frage(t) }));
    expect(gespraech.map((g) => g.antwort !== null)).toEqual([true, true, false, false]);
    expect(leseZugriff({ profil: "einsatzleiter", vertretung: deleg }, ENDE)).toEqual({ ok: false, weg: "vertretung_abgelaufen" });
    // export et écran : même verdict au même instant
    for (const k of ["ansicht", "export"]) expect(fuerKanal(verdikt, { profil: "einsatzleiter", zugriff: leseZugriff({ profil: "einsatzleiter", vertretung: deleg }, ENDE) }, {}, k)).toBe(null);
    expect(relaisZugriff(P, { profil: "einsatzleiter", dossierId: "D-1", zeitpunkt: ENDE, kanal: "assistent" }).grund).toBe("Vertretung beendet");
  });

  it("R30 · au retour : ce que le relais a fait après l'échéance n'est pas repris (« außerhalb der Vertretung »)", () => {
    const r = rueckkehr(P, [
      { zeit: ENDE - 120, dossierId: "D-1", art: "entscheidung", text: "Posten SAKRA neu besetzt" },
      { zeit: ENDE + 10, dossierId: "D-1", art: "erledigt", text: "über alten Link geschlossen" },
    ]);
    expect(r.entscheidungen.map((e) => e.text)).toEqual(["Posten SAKRA neu besetzt"]);
    expect(r.ungueltig).toEqual([{ zeit: ENDE + 10, dossierId: "D-1", art: "erledigt", text: "über alten Link geschlossen", grund: "Vertretung beendet" }]);
    expect(r.offen.map((o) => o.dossierId)).toEqual(["D-1"]);             // le « erledigt » tardif ne ferme rien
    expect(r.text).toMatch(/1 außerhalb der Vertretung \(nicht übernommen\)/);
  });

  it("R30 · par la VRAIE porte de Josan (clé AN) : la réponse V2 du relais vient du Wochenplan (sa propre vue), jamais d'un dossier délégué", () => {
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    // V2-RACCORD 4e (fiche concept-v2-echte-daten-1217 : « Sans profil ou sans table lue : rien n'est montré ») : comme dans
    // l'app, la session a un profil (akteurKarte) et la table des droits est lue (rechteSpeicher) — ici le standard du code.
    alsProfil("einsatzleiter");
    const s = echtStand();
    const welt = { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(Date.UTC(2026, 11, 18, 18, 30)) };
    const r = wissenStellen("Welche Verdikte sind diese Woche nicht möglich?", { drole: "einsatzleiter" }, welt);
    expect(r.antwort).toMatchObject({ domain: "v2_verdikte", gemessen: true });
    const text = JSON.stringify(r.antwort);
    // aucun objet de la passation dans la réponse. « Vertretungsplan » est le NOM d'une source du registre (anschluss/quellen.js,
    // le plan du Büro, LOT 4f : « Büro: nicht geprüft (Vertretungsplan nicht gelesen) »), pas la passation : il ne compte pas.
    expect(text).not.toMatch(/D-1|D-2|vt-1|Vertretung(?!splan)|vertraulich/);
    expect(text).not.toMatch(/krank|Urlaub|€/);
    expect(r.antwort.rahmen).toBeTruthy();                                     // date, périmètre, source : la réponse dit d'où elle vient
    // clé AUS : la conversation n'a plus le domaine V2 du tout
    schalterLeserSetzen(null);
    const r0 = wissenStellen("Welche Verdikte sind diese Woche nicht möglich?", { drole: "einsatzleiter" }, welt);
    expect(r0 && r0.antwort && r0.antwort.domain).not.toBe("v2_verdikte");
  });
});
