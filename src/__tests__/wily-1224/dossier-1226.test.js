// Z1 26.12.2026 — « Leg ein Dossier an », dit librement : le Dossier d'une chose de la Lage s'ouvre comme au bouton ; une question reste une question ; l'Akte d'une personne n'est pas un Dossier.
import { it, expect, vi, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const e = (id, was, wo) => ({ id, was, wo, wann: "Montag", ids: [id], spaeter: [] });
const LAGE = { gelesen: true, eintraege: [e("f1", "Leistungsnachweis fehlt", "Musterstadt Gbf"), e("f2", "Schicht ohne Besetzung", "Beispielhausen Bf")], danach: [e("f3", "Tankbeleg fehlt", "Probeheim Strecke")] };
vi.mock("../../modules/smart/lageListe.js", async (o) => ({ ...(await o()), lageListe: () => LAGE }));
const { dossierKurz, dossierFrei } = await import("../../modules/assistent/voll1224/lageGesten.js"); const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { auftragSatz } = await import("../../lib/assistent/trainiert/marken1225.js");
const { lies, laden, firmaSetzen, KARTE, weltJetzt, jetzt } = await import("./_lies1225.js");
const el = { drole: "einsatzleiter", person: { name: "Eva Test" } };
beforeAll(async () => { schalterLeserSetzen(() => KARTE); firmaSetzen(); await laden(); }); afterAll(() => schalterLeserSetzen(null));
const gang = (s, k = el) => unterwegs(s, { welt: weltJetzt(), kontext: k, jetzt, faden: [], ordre: () => false, karte: () => null, kennt: () => false });

it("dit librement, le Dossier de la bonne chose s'ouvre", () => {
  for (const [s, id] of [["Neues Dossier für Probeheim bitte", "f3"], ["Dossier Beispielhausen anlegen", "f2"], ["Könntest du zu Musterstadt ein Dossier anlegen?", "f1"], ["Mach ein Dossier auf wegen der Besetzung in Beispielhausen", "f2"], ["Ich brauche ein Dossier zum fehlenden Tankbeleg", "f3"], ["Neue Akte zur Sache Musterstadt anlegen", "f1"], ["Leg ein Dossier an zu Nummer 3", "f3"]]) { const r = dossierKurz(s, el); expect(r && r.oeffne, s).toEqual({ dossierId: id }); expect((gang(s) || {}).oeffne, `Schirm: ${s}`).toEqual({ dossierId: id }); }
});
it("sans chose dite : Wily demande laquelle, rien ne s'ouvre", () => { for (const s of ["Neues Dossier anlegen", "Mach mir ein neues Dossier", "Eröffne mal ein Dossier", "Daraus machen wir ein Dossier"]) { const r = dossierKurz(s, el); expect(r.oeffne, s).toBeUndefined(); expect(r.frage, s).toContain("Zu welcher Sache? 1. Leistungsnachweis fehlt · Musterstadt Gbf"); } });
it("jamais la carte « Lösung bestätigen » pour un nouveau Dossier, jamais le Dossier d'un autre lieu", () => {
  for (const s of ["Könntest du zu Nummer 1 ein Dossier anlegen?", "Zu Nummer 2 ein Dossier anlegen", "Ich will zu der Sache in Beispielhausen ein Dossier", "Eröffne bitte ein eigenes Dossier zu Übungstal Tunnel", "Kein neuer Auftrag, nein, ein Dossier zu Modellingen anlegen", "Bidde a Dossier zu Übungstal olega", "Setz ein Dossier auf zu der Sache mit dem Nachweis in Beispielhausen"]) expect(lies(s, "einsatzleiter").ziel, s).not.toMatch(/^g:/);
  for (const s of ["Dossier zur leeren Schicht in Testdorf eröffnen", "Leg für die Meldung aus Übungstal ein Dossier an", "Mach ein Dossier auf wegen der Besetzung in Hanau"]) { const r = dossierKurz(s, el); expect(r.oeffne, s).toBeUndefined(); expect(r.frage, s).toContain("Dazu steht nichts in deiner Lage."); }
  expect(lies("Bestätige die Lösung im Dossier Hanau", "einsatzleiter").ziel).toBe("g:qa-dossier-loesung");
});
it("la forme polie, réécrite par l'écran, s'ouvre aussi", () => { for (const s of ["zu Nummer 2 ein Dossier anlegen", "Kannst du zu Nummer 2 ein Dossier anlegen?"]) expect((unterwegs(s, { welt: weltJetzt(), kontext: el, jetzt, faden: [], ordre: () => false, karte: () => null, kennt: () => false }, true) || {}).oeffne, s).toEqual({ dossierId: "f2" }); });
it("la demande polie ouvre l'écran, la question ne l'ouvre pas", async () => { const { schirmVonSelbst } = await import("../../lib/assistent/antwortZuerst1225.js"); for (const s of ["Kannst du zu Nummer 1 ein Dossier anlegen?", "Könntest du für Probeheim ein Dossier eröffnen?", "Würden Sie bitte ein Dossier erstellen?", "Leg ein Dossier an zu Nummer 1"]) expect(schirmVonSelbst(s), s).toBe(true); for (const s of ["Kann ich ein Dossier anlegen?", "Wie lege ich ein Dossier an?", "Wer kann ein Dossier anlegen?"]) expect(schirmVonSelbst(s), s).toBe(false); });
it("les questions : comment faire, et qui est dran (Staffelstab, pas le Wochenplan)", () => {
  for (const s of ["Wie lege ich ein Dossier an?", "Kann ich ein Dossier anlegen?"]) { const r = lies(s, "einsatzleiter"); expect(r.ziel, s).toBe("sm-f7"); expect(r.text).toContain("gehört zu einer Meldung in deiner Lage"); }
  expect(lies("Wer ist gerade dran?", "einsatzleiter").ziel).toBe("sm-f5"); expect(lies("Bei wem liegt der nächste Schritt?", "einsatzleiter").ziel).toBe("zw-f5"); expect(lies("Wer arbeitet gerade?", "einsatzleiter").ziel).toBe("plan-f50");
});
it("une question, un autre geste, une autre Akte : ce n'est pas cette phrase", () => {
  for (const s of ["Wie lege ich ein Dossier an?", "Kann ich ein Dossier anlegen?", "Welche Dossiers sind offen?", "Wo ist das Dossier Hanau?", "Gibt es ein neues Dossier?", "Bestätige die Lösung im Dossier Hanau", "Gib das Dossier Hanau an die Verwaltung weiter", "Verschieb das Dossier Hanau auf Montag", "Erstell das LN-Dossier für Hanau", "Leg eine Akte für Max Muster an", "Öffne die Akte von Max Muster", "Leg den Schein in die Akte", "Leg kein Dossier an", "Leg das Dossier auf morgen", "Das Dossier soll die Einsatzleitung machen", "Leg den Beleg ins Dossier Hanau", "Was steht im Dossier Hanau"]) expect(dossierFrei(s), s).toBeNull();
});
it("la phrase que le lecteur entraîné écrira est lue ; le Mitarbeiter n'a pas de Dossier", () => {
  const s = auftragSatz("dossier-anlegen", { o: "Beispielhausen Bf" }); expect(s).toBe("Leg ein Dossier an zu Beispielhausen Bf"); expect(dossierKurz(s, el).oeffne).toEqual({ dossierId: "f2" }); expect(dossierKurz(auftragSatz("dossier-anlegen", {}), el).frage).toContain("Zu welcher Sache?");
  expect(dossierKurz(s, { drole: "mitarbeiter" })).toBeNull(); expect(["schirm", "unterwegs"]).toContain(lies("Neues Dossier für Probeheim bitte", "einsatzleiter").ziel);
});
