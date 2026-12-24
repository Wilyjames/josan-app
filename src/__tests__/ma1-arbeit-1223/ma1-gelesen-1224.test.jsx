// MA-1 · 24.12.2026 — « 0 », « keine », « nichts » seulement après une vraie lecture : Stunden, Team (carte, Gesendet, Für dich, Mitteilungen). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { leseFehlerFrei, leseFehlerFuer, leseFehlerMelden, leseFehlerOhneKopie } from "../../lib/leseFehler.js";
import { stundenUngelesen } from "../../lib/planUngelesen.js";
import { heldOhneEinsatz, heldPlanFehlt } from "../../modules/maTeamB1/heldImmer.js";
import TeamChats from "../../modules/maTeamB1/TeamChats.jsx";
import TeamGesendet from "../../modules/maTeamB1/TeamGesendet.jsx";
import TeamFuerDich from "../../modules/maTeamB1/TeamFuerDich.jsx";
const html = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), weg = () => { throw new Error("Failed to fetch"); };
const melde = (k, kopie) => { try { weg(); } catch (e) { leseFehlerMelden(k, e, kopie); } };
afterEach(() => { for (const k of ["state:conf", "state:ist", "state:antraege"]) leseFehlerFrei(k); });

describe("gelesen, bevor « 0 » dasteht", () => {
  it("Stunden : Bestätigungen oder Zeiten gefallen, ohne Kopie auf dem Gerät ; mit Kopie bleiben die Zahlen", () => {
    expect(stundenUngelesen()).toBe(false); melde("state:conf", true); expect(leseFehlerFuer("state:conf")).toBeTruthy(); expect(stundenUngelesen()).toBe(false);
    melde("state:ist", false); expect(leseFehlerOhneKopie("state:ist")).toBeTruthy(); expect(stundenUngelesen()).toBe(true); leseFehlerFrei("state:ist"); expect(stundenUngelesen()).toBe(false);
    melde("state:antraege", false); expect(stundenUngelesen()).toBe(false);
  });
  it("Team-Karte : Plan nicht geladen hat « Erneut laden » ; « Heute kein Einsatz » hat ihn nicht", () => {
    const frei = heldOhneEinsatz(null); expect(html(<TeamChats held={{ ...frei, ...heldPlanFehlt() }} />)).toMatch(/Plan nicht geladen .*Erneut laden/); expect(html(<TeamChats held={frei} />)).not.toContain("Erneut laden");
  });
  it("Mitteilungen : gefallen, unterwegs, wirklich leer", () => {
    expect(html(<TeamChats tab="bell" mitteilungenFehlen={{ laedt: false }} />)).toContain("Deine Mitteilungen konnten gerade nicht geladen werden"); expect(html(<TeamChats tab="bell" mitteilungenFehlen={{ laedt: true }} />)).toContain("Wird geladen");
    expect(html(<TeamChats tab="bell" />)).toContain("Keine Mitteilungen");
  });
  it("Gesendet : gefallen sagt nie « Noch nichts gesendet » und keine 0", () => {
    const t = html(<TeamGesendet fehlt={{ laedt: false }} />); expect(t).toContain("Was du gesendet hast, ist nicht verloren"); expect(t).not.toMatch(/Noch nichts gesendet|Gesendet · 0/); expect(html(<TeamGesendet />)).toMatch(/Gesendet · 0.*Noch nichts gesendet/);
  });
  it("Für dich : gefallen, keine « Offen · 0 » ; ohne Mitteilungen kein « Alles erledigt »", () => {
    const leer = { gruppen: [], tausch: [], ts1: [], n: 0 };
    expect(html(<TeamFuerDich daten={{ ...leer, fehler: true }} />)).not.toContain("Offen · 0"); expect(html(<TeamFuerDich daten={leer} />)).toMatch(/Offen · 0.*Alles erledigt im Team/);
    const t = html(<TeamFuerDich daten={leer} hinweiseFehlen={{ laedt: false }} />); expect(t).toContain("Deine Mitteilungen konnten"); expect(t).not.toContain("Alles erledigt");
  });
});
