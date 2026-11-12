// ============================================================
//  BANC K3/fn-datencenter (2) — LES TROIS GESTES INVERSES D'UN BEFUND SONT
//  ATTEIGNABLES PAR UN BOUTON de l'écran Wirtschaft (vue `defizit`).
//
//  ROUGE avant le branchement : Wirtschaft.jsx n'appelait que befundAnlegen,
//  aufgabeVerknuepfen et befundAbschliessen. VERT après : chaque geste a un
//  bouton sur la ligne du Befund, derrière `frage()` avec un motif
//  obligatoire, réservé aux rôles qui écrivent la Statistik, et laisse sa
//  trace dans le Verlauf par le journal de la porte elle-même.
//  Aucun appel réseau : magasin en mémoire (MEM/DEMO).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { befundRepository } from "../befunde.js";
import { rueckwegeFuer, rueckwegAusfuehren } from "../befundRueckwege.js";
import { BefundRueckwege } from "../components/BefundRueckwege.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const SCHIRM = readFileSync(join(ICI, "..", "components", "Wirtschaft.jsx"), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
});

const BEFUND = { baustelle: "BAU-NORD", titel: "Hotel doppelt", besitzerRolle: "verwaltung",
  frist: "2026-10-10", nachweis: "Eine Position storniert.", betrag: 960, vorherWert: -2400,
  monat: "2026-09", belege: [{ art: "kostenposition", id: "KP-1" }, { art: "kostenposition", id: "KP-2" }] };

describe("erreichbar : Wirtschaft.jsx monte les trois gestes", () => {
  it("l'écran monte BefundRueckwege sur la ligne du Befund", () => {
    expect(SCHIRM).toMatch(/import \{ BefundRueckwege \} from "\.\/BefundRueckwege\.jsx"/);
    expect(SCHIRM).toMatch(/<BefundRueckwege\s+befund=\{b\}/);
  });
  it("les trois ancres existent dans le composant", () => {
    const src = readFileSync(join(ICI, "..", "befundRueckwege.js"), "utf8");
    for (const a of ["wirtschaft.befund.zuruecknehmen", "wirtschaft.befund.wiedereroeffnen",
      "wirtschaft.befund.aufgabe-trennen"]) expect(src).toContain(a);
    for (const f of ["befundZuruecknehmen", "befundWiedereroeffnen", "aufgabeTrennen"])
      expect(src).toContain(f);
  });
});

describe("quel bouton pour quel état", () => {
  it("offen sans tâche : seulement Zurücknehmen", () => {
    expect(rueckwegeFuer({ status: "offen", aufgabeId: null }).map((r) => r.art)).toEqual(["zuruecknehmen"]);
  });
  it("in_arbeit avec tâche : Zurücknehmen et Aufgabe trennen", () => {
    expect(rueckwegeFuer({ status: "in_arbeit", aufgabeId: "T1" }).map((r) => r.art))
      .toEqual(["zuruecknehmen", "trennen"]);
  });
  it("abgeschlossen : Zurücknehmen et Wiedereröffnen", () => {
    expect(rueckwegeFuer({ status: "abgeschlossen", aufgabeId: null }).map((r) => r.art))
      .toEqual(["zuruecknehmen", "wiedereroeffnen"]);
  });
  it("zurückgenommen : seulement Wiedereröffnen", () => {
    expect(rueckwegeFuer({ status: "zurueckgenommen", aufgabeId: null }).map((r) => r.art))
      .toEqual(["wiedereroeffnen"]);
  });
});

describe("droits", () => {
  const b = { id: "B1", status: "in_arbeit", aufgabeId: "T1" };
  it("un rôle qui n'écrit pas la Statistik ne voit aucun bouton", () => {
    const html = renderToStaticMarkup(<BefundRueckwege befund={b} akteur="x" drole="teamleiter" ruf={() => {}} />);
    expect(html).not.toContain("data-anker");
  });
  it("statistiker, chefin et master voient les boutons", () => {
    for (const r of ["statistiker", "chefin", "master"]) {
      const html = renderToStaticMarkup(<BefundRueckwege befund={b} akteur="x" drole={r} ruf={() => {}} />);
      expect(html, r).toContain('data-anker="wirtschaft.befund.zuruecknehmen"');
      expect(html, r).toContain('data-anker="wirtschaft.befund.aufgabe-trennen"');
    }
  });
});

describe("mois clos : les boutons ne sont pas offerts", () => {
  const b = { id: "B1", status: "in_arbeit", aufgabeId: "T1", monat: "2026-09" };
  const knoepfe = (monatZu) => (renderToStaticMarkup(<BefundRueckwege befund={b} akteur="x" drole="statistiker"
    ruf={() => {}} monatZu={monatZu} />).match(/<button[^>]*>/g) || []);
  it("mois clos : deux boutons (zurücknehmen, trennen), tous désactivés", () => {
    const k = knoepfe(true);
    expect(k.length).toBe(2);
    for (const x of k) expect(x).toContain("disabled");
  });
  it("mois ouvert : aucun désactivé", () => {
    const k = knoepfe(false);
    expect(k.length).toBe(2);
    for (const x of k) expect(x).not.toContain("disabled");
  });
  it("Wirtschaft passe l'état du mois au composant", () => {
    expect(SCHIRM).toMatch(/monatZu=\{!!\(qZu\.data/);
    // c-stat 03 (S-INDEX-15) : la question reste posée au MÊME magasin (abschlussRepository), en une lecture ;
    // la règle « clos = geschlossen » de istGeschlossen est tenue par c-stat-03-befundmonate-eine-lesung ②.
    expect(SCHIRM).toContain("befundMonateZu(befundMonate, abschlussRepository)");
  });
});

describe("le geste : confirmation, motif, trace au Verlauf", () => {
  it("sans oui, rien n'est écrit", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    let appels = 0;
    await rueckwegAusfuehren({ art: "zuruecknehmen", befund: b, akteur: "le propriétaire",
      fragen: async () => ({ ok: false, text: "" }), ruf: async () => { appels++; } });
    expect(appels).toBe(0);
    expect((await befundRepository.liste())[0].status).toBe("offen");
  });

  it("zurücknehmen puis wiedereröffnen : deux lignes au Verlauf", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const ruf = async (fn) => { await fn(); };
    await rueckwegAusfuehren({ art: "zuruecknehmen", befund: b, akteur: "le propriétaire",
      fragen: async () => ({ ok: true, text: "Irrtum" }), ruf });
    expect((await befundRepository.liste())[0].status).toBe("zurueckgenommen");
    await rueckwegAusfuehren({ art: "wiedereroeffnen", befund: { ...b, status: "zurueckgenommen" },
      akteur: "le propriétaire", fragen: async () => ({ ok: true, text: "doch richtig" }), ruf });
    expect((await befundRepository.liste())[0].status).toBe("offen");
    const log = (await verlaufListe("statistik")).map((e) => e.aktion);
    expect(log).toContain("befund_zurueckgenommen");
    expect(log).toContain("befund_wiedereroeffnet");
  });

  it("aufgabe trennen : le lien tombe, le Verlauf le dit", async () => {
    const b0 = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const b = await befundRepository.aufgabeVerknuepfen({ id: b0.id, akteur: "le propriétaire" });
    expect(b.aufgabeId).toBeTruthy();
    await rueckwegAusfuehren({ art: "trennen", befund: b, akteur: "le propriétaire",
      fragen: async () => ({ ok: true, text: "falscher Besitzer" }), ruf: async (fn) => { await fn(); } });
    expect((await befundRepository.liste())[0].aufgabeId).toBeNull();
    expect((await verlaufListe("statistik")).map((e) => e.aktion)).toContain("befund_aufgabe_getrennt");
  });

  it("la boîte exige un motif (eingabe.pflicht) et nomme le Befund", async () => {
    let gesehen = null;
    await rueckwegAusfuehren({ art: "zuruecknehmen", befund: { id: "B1", titel: "Hotel doppelt", status: "offen" },
      akteur: "W", fragen: async (o) => { gesehen = o; return { ok: false, text: "" }; }, ruf: async () => {} });
    expect(gesehen.eingabe.pflicht).toBe(true);
    expect(gesehen.text).toContain("Hotel doppelt");
  });

  it("le refus du serveur passe par ruf (toast), sans exception qui fuit", async () => {
    const fehler = [];
    const ruf = async (fn) => { try { await fn(); } catch (e) { fehler.push(e.message); } };
    await rueckwegAusfuehren({ art: "zuruecknehmen", befund: { id: "gibt-es-nicht", titel: "X", status: "offen" },
      akteur: "W", fragen: async () => ({ ok: true, text: "x" }), ruf });
    expect(fehler).toEqual(["Befund nicht gefunden."]);
  });
});
