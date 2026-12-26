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
it("une question, un autre geste, une autre Akte : ce n'est pas cette phrase", () => {
  for (const s of ["Wie lege ich ein Dossier an?", "Kann ich ein Dossier anlegen?", "Welche Dossiers sind offen?", "Wo ist das Dossier Hanau?", "Gibt es ein neues Dossier?", "Bestätige die Lösung im Dossier Hanau", "Gib das Dossier Hanau an die Verwaltung weiter", "Verschieb das Dossier Hanau auf Montag", "Erstell das LN-Dossier für Hanau", "Leg eine Akte für Max Muster an", "Öffne die Akte von Max Muster", "Leg den Schein in die Akte", "Leg kein Dossier an", "Leg den Beleg ins Dossier Hanau", "Was steht im Dossier Hanau"]) expect(dossierFrei(s), s).toBeNull();
});
it("la phrase que le lecteur entraîné écrira est lue ; le Mitarbeiter n'a pas de Dossier", () => {
  const s = auftragSatz("dossier-anlegen", { o: "Beispielhausen Bf" }); expect(s).toBe("Leg ein Dossier an zu Beispielhausen Bf"); expect(dossierKurz(s, el).oeffne).toEqual({ dossierId: "f2" }); expect(dossierKurz(auftragSatz("dossier-anlegen", {}), el).frage).toContain("Zu welcher Sache?");
  expect(dossierKurz(s, { drole: "mitarbeiter" })).toBeNull(); expect(["schirm", "unterwegs"]).toContain(lies("Neues Dossier für Probeheim bitte", "einsatzleiter").ziel);
});
