// l-revue-d (relève) — FAUTES 050-F4 / 050-F4b (M1.r16b), banc du parcours 050 repris
// (a/parcours-050-1111 @7296ea80af, verwaltung-eigener-verlauf-dual-leer.rouge.test.js), plus :
//  · storage vu par verlauf.js en ÉQUIPE (DEMO faux) — la correction ne consulte le serveur
//    (app_state_schreibbar) qu'en équipe, comme logEreignisKv (l.525) ;
//  · TÉMOINS : KV du journal ouvert → la table n'est pas lue ; démo → aucune question au serveur.
// (texte du parcours) ROUGE VOULU : le Verlauf PROPRE de la Verwaltung (Verwaltung & System › Stammdaten, en bas :
// « VERLAUF — WER HAT WAS GETAN », App.jsx:6029-6030, domaines EIGENE_VERLAUF_DOMAENEN.verwaltung =
// verwaltung, antraege, dateien) reste VIDE sous `read_from.verlauf = "kv"` et `"dual"` (Prod, d'après
// docs/schalter/verlauf-nur-insert.md) : le KV du journal est FERMÉ à ce profil (S1, ZUG5-KOLLISION,
// lib/verlaufTabelle.js:42-57) — ses lignes partent donc à la table `event_log` seule (lib/verlauf.js:525) —
// mais `verlaufListe` (lib/verlauf.js:1019) ne lit en « kv »/« dual » QUE le KV, sauf sous l'interrupteur
// `verlauf:kv = aus`. La Verwaltung ne voit jamais ses propres décisions (« Antrag: genehmigt »,
// « Urlaub verbucht ») — à verdir par la correction dans src/lib/verlauf.js:1019 (et :1030, l'archive) :
// unir aussi la table quand le KV du journal est fermé à ce compte :
//   if (verlaufModus() !== "tables") return (verlaufNurEinfuegen() || !(await kvJournalOffenSicher()))
//     ? kvMitTabelle(verlaufListeKv(domaene, spanne), tabellenTeil(domaene, spanne, liveGrenze(), null))
//     : verlaufListeKv(domaene, spanne);
// (`tabellenTeil` lit par `verlauf_seite`, qui borne déjà un profil sans menu à SES domaines — aucun droit
// n'est élargi ; même chemin qu'en « tables », où l'écran montre bien les deux lignes.)
//
// PARCOURS 050 (Verwaltung, téléphone, 11.11.2026), monde de banc local : Kommunikation › Anträge ›
// « Genehmigen » (Urlaub d'un MA inventé) → event_log reçoit antraege/antrag_genehmigt et
// verwaltung/urlaub_verbucht (rolle = verwaltung), `state:eventlog` reste absent ; Stammdaten › Verlauf :
// « 0 Einträge — Keine Einträge für diese Auswahl. » en « kv » ET en « dual » ; en « tables » : les 2 lignes.
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ modus: "dual", kvOffen: false, tabelle: [], team: true, gefragt: 0, gelesen: 0 }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, get DEMO() { return !zustand.team; }, istTeamModus: () => zustand.team };
});
vi.mock("../../lib/verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    verlaufModus: () => zustand.modus,
    verlaufNurEinfuegen: () => false,                 // l'interrupteur `verlauf:kv = aus` n'est PAS posé (Prod)
    kvJournalOffen: async () => { zustand.gefragt += 1; return zustand.kvOffen; },      // S1 : le KV du journal est fermé à la Verwaltung
    tabelleLesen: async ({ von = null, bis = null, max = 5000 } = {}) => {
      zustand.gelesen += 1;
      const alle = zustand.tabelle.filter((e) => (!von || e.ts >= von) && (!bis || e.ts < bis)).sort((a, b) => b.ts.localeCompare(a.ts));
      return { eintraege: alle.slice(0, max), abgeschnitten: alle.length > max };
    },
  };
});
import { MEM, setDemo } from "../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { verlaufNutzungLesen } from "../../lib/verlaufNutzung.js";

const jetzt = () => new Date(Date.now() - 60000).toISOString();
const ZEILEN = () => [
  { id: "p050-a1", ts: jetzt(), domaene: "antraege", aktion: "antrag_genehmigt", akteur: "Vera Probe", rolle: "verwaltung", vorher: "eingereicht", nachher: "genehmigt" },
  { id: "p050-a2", ts: jetzt(), domaene: "verwaltung", aktion: "urlaub_verbucht", akteur: "Vera Probe", rolle: "verwaltung", vorher: "0", nachher: "1" },
];

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null);
  Object.assign(zustand, { modus: "dual", kvOffen: false, tabelle: ZEILEN(), team: true, gefragt: 0, gelesen: 0 });   // le KV du journal : absent
});

describe("PARCOURS 050 · la Verwaltung relit ses propres décisions dans son Verlauf", () => {
  for (const modus of ["dual", "kv"]) {
    it(`« ${modus} », KV du journal fermé à ce compte : les lignes de la table sont lues`, async () => {
      zustand.modus = modus;
      const ids = (await verlaufListe(null, null)).map((e) => e.id);
      expect(ids).toEqual(expect.arrayContaining(["p050-a1", "p050-a2"]));
    });
  }
  // F4b — même cause : « Nach Nutzung ordnen » dit « Noch nichts gemessen » pour la Verwaltung (menu,
  // App.jsx:5374), parce que verlaufNutzungLesen retombe sur verlaufListe (lib/verlaufNutzung.js:74-77, :91)
  // hors « tables » / insert seul. Verdit avec la même correction (lib/verlauf.js:1019).
  it("« dual » : « Nach Nutzung ordnen » mesure les gestes de la Verwaltung (Anträge, Verwaltung)", async () => {
    const n = await verlaufNutzungLesen("verwaltung");
    expect(n.gemessen).toBe(true);
    expect(n.jeAnsicht).toMatchObject({ antr: 1, dokumente: 1 });
  });
  it("TÉMOIN : KV du journal OUVERT à ce compte — la table n'est pas lue (le chemin d'avant)", async () => {
    zustand.kvOffen = true;
    await verlaufListe(null, null);
    expect(zustand.gelesen).toBe(0);
  });
  it("TÉMOIN : démo / hors équipe — aucune question au serveur", async () => {
    zustand.team = false; zustand.modus = "kv";
    await verlaufListe(null, null);
    expect(zustand.gefragt).toBe(0);
    expect(zustand.gelesen).toBe(0);
  });
  it("témoin : « tables » — les deux lignes (ce que l'écran montre déjà)", async () => {
    zustand.modus = "tables";
    const ids = (await verlaufListe(null, null)).map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(["p050-a1", "p050-a2"]));
  });
});
