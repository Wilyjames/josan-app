// ============================================================
//  11.11.2026 · audit du domaine chat · K3 — UNE RELECTURE RATÉE VIDAIT L'ÉCRAN.
//
//  « Alle Mitarbeiter » : après un envoi RÉUSSI, l'écran relit le fil. La porte
//  de lecture (`teamServer.alleLesen`) rend `null` quand le réseau tombe, et
//  `null` veut aussi dire « pas membre » : le composant posait ce `null` et se
//  rendait VIDE — le fil entier disparaissait sous les yeux de l'homme qui
//  venait d'écrire. Même forme dans la bande « Gruppen » : une relecture en
//  échec faisait disparaître toutes les Gruppen.
//  Règle posée : ce qui a été lu reste à l'écran tant qu'une lecture réussie
//  ne le remplace pas. Qui n'a jamais été membre ne voit toujours rien.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker, textVon } from "./_mini.js";

const ANTWORT = {
  nachrichten: [{ id: "a1", ts: "2026-11-07T08:00:00Z", wer: "Anna Probe", seite: "dispo", mein: false, text: "Guten Morgen", zurueckgezogen: false, gelesen: true }],
  zaehler: { dispo: 2, baustelle: 5 },
};

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); });

async function alleKanal(server, anfang) {
  vi.resetModules();
  const mini = miniReact();
  reactErsetzen(mini);
  const { default: Kanal } = await import("../../modules/chat/components/AlleMitarbeiterKanal.jsx");
  const toast = vi.fn();
  const rendern = () => { mini.start(); return Kanal({ server, anfang, toast }); };
  return { rendern, toast };
}

describe("K3 · Alle Mitarbeiter", () => {
  // rev-chat F20-H1 : la panne REJETTE (teamServer.alleLesen lève) ; null reste la réponse « pas (plus) membre ».
  it("gesendet, dann fällt das Neuladen aus → der Faden bleibt stehen", async () => {
    const server = { alleLesen: vi.fn(async () => { throw new Error("Failed to fetch"); }), alleSenden: vi.fn(async (id) => ({ id })), alleGelesen: vi.fn(async () => null) };
    const { rendern, toast } = await alleKanal(server, ANTWORT);
    let baum = rendern();
    mitAnker(baum, "alle-text").props.onChange({ target: { value: "Bin unterwegs" } });
    baum = rendern();
    await mitAnker(baum, "alle-senden").props.onClick();
    expect(server.alleSenden).toHaveBeenCalledTimes(1);
    expect(server.alleLesen).toHaveBeenCalledTimes(1);
    baum = rendern();
    expect(baum, "der ganze Kanal ist verschwunden").not.toBe(null);
    expect(textVon(baum)).toContain("2 Dispo · 5 Baustelle");
    expect(mitAnker(baum, "alle-text").props.value, "die gesendete Eingabe ist geleert").toBe("");
    expect(toast).not.toHaveBeenCalled();
  });

  it("eine gelungene Lesung ersetzt den Stand weiterhin", async () => {
    const neu = { nachrichten: [...ANTWORT.nachrichten, { id: "a2", ts: "2026-11-07T09:00:00Z", wer: "Ich", mein: true, text: "Bin unterwegs", gelesen: true }], zaehler: { dispo: 2, baustelle: 6 } };
    const server = { alleLesen: vi.fn(async () => neu), alleSenden: vi.fn(async (id) => ({ id })), alleGelesen: vi.fn(async () => null) };
    const { rendern } = await alleKanal(server, ANTWORT);
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Bin unterwegs" } });
    await mitAnker(rendern(), "alle-senden").props.onClick();
    expect(textVon(rendern())).toContain("2 Dispo · 6 Baustelle");
  });

  it("rev-chat F20-H1 : der Server sagt nach dem Senden « nicht mehr Mitglied » (null) → der Kanal verschwindet", async () => {
    const server = { alleLesen: vi.fn(async () => null), alleSenden: vi.fn(async (id) => ({ id })), alleGelesen: vi.fn(async () => null) };
    const { rendern } = await alleKanal(server, ANTWORT);
    mitAnker(rendern(), "alle-text").props.onChange({ target: { value: "Bin unterwegs" } });
    await mitAnker(rendern(), "alle-senden").props.onClick();
    expect(rendern()).toBe(null);
  });

  it("wer nie Mitglied war (null von Anfang an), sieht weiter nichts", async () => {
    const server = { alleLesen: vi.fn(async () => null), alleSenden: vi.fn(), alleGelesen: vi.fn() };
    const { rendern } = await alleKanal(server, null);
    expect(rendern()).toBe(null);
  });
});

describe("K3 · Gruppen-Band", () => {
  it("Gruppe geschlossen, das Neuladen fällt aus → die Gruppen bleiben stehen", async () => {
    vi.resetModules();
    const mini = miniReact();
    reactErsetzen(mini);
    const { default: TeamGruppen } = await import("../../modules/chat/components/TeamGruppen.jsx");
    const stand = { darf_anlegen: false, gruppen: [{ id: "g1", name: "Unterweisung Halle 3", typ: "unterweisung", bild: null, mitglieder: 4, offen: 0 }] };
    const server = { meine: vi.fn(async () => { throw new Error("offline"); }) };
    const rendern = () => { mini.start(); return TeamGruppen({ server, anfang: stand }); };
    let baum = rendern();
    mitAnker(baum, "team.gruppe").props.onClick();          // la Gruppe s'ouvre
    baum = rendern();
    const fenster = [baum.props.children].flat(9).find((k) => k && k.props && typeof k.props.onZu === "function");
    fenster.props.onZu();                                    // on la referme : relecture, qui tombe
    await vi.waitFor(() => expect(server.meine).toHaveBeenCalledTimes(1));
    await Promise.resolve(); await Promise.resolve();
    baum = rendern();
    expect(baum, "das ganze Band ist verschwunden").not.toBe(null);
    expect(textVon(baum)).toContain("Unterweisung Halle 3");
  });
});
