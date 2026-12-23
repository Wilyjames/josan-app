// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — BÜRO-PERSONAL,
//  EINSATZBEREICH, AZK-EINSTELLUNGEN, BÜRO-KALENDER.
//
//   P-1  Konditionen Büro NON LUES écrites en blanc : la porte
//        `bueroKonditionenSetzen` écrit le jeu ENTIER ; ouvert avant (ou
//        après l'échec de) la lecture de `konfig`, le formulaire renvoyait
//        Fixgehalt et Soll à `null` dès qu'un seul champ changeait.
//   P-2  Gestes tombés muets : « Austreten » (try sans catch),
//        « Wiederherstellen » (erreur rangée là où rien ne la rend),
//        « als Büro-Personal führen » (try sans catch).
//   A-1  « gültig ab » des AZK-Einstellungen s'ouvrait sur le mois d'UTC.
//   B-1  Le calendrier Büro nommait un clic écarté par sa clef ISO.
//
//  Aucun droit retiré (verrous d'ÉTAT, motif nommé) ; aucun calcul de paie
//  touché ; données fictives.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { BUERO_QK } from "../buero.js";
import { bueroKonditionenSetzen } from "../bueroPersonal.js";
import BueroPersonal from "../components/BueroPersonal.jsx";
import AzkEinstellungen from "../components/AzkEinstellungen.jsx";
import { konfigStand, konditionenSperre, fehlerText, KONDITIONEN_LIEST, KONDITIONEN_LESEFEHLER } from "../components/bueroPersonalSchirm.js";

const lies = (p) => readFileSync(p, "utf8");
const BP = lies("src/modules/lohn/components/BueroPersonal.jsx");
const BUERO_MA = { id: "L2-B01", name: "LOHN2-BUERO-A", aktiv: true, einsatzbereich: "buero" };
const SD = { mitarbeiter: [BUERO_MA], schreibrechte: null };
const QK_KONFIG = [...BUERO_QK, "personal-konfig"];
const frisch = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
const rendre = (qc, el) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, el));
const personal = (qc) => rendre(qc, createElement(BueroPersonal, { sd: SD, drole: "lohn", toast: null, mutiere: async () => {} }));
const balise = (m, attr) => { const i = m.indexOf(attr); return i < 0 ? "" : m.slice(m.lastIndexOf("<", i), m.indexOf(">", i) + 1); };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => { setDemo(false); vi.useRealTimers(); });

describe("lohn2 · P-1 — des Konditionen non lues ne s'écrivent pas en blanc", () => {
  it("le fait qui rend la faute chère : la porte écrit le jeu ENTIER — un champ vide part à null", async () => {
    const quelle = lies("src/modules/lohn/bueroPersonal.js");
    expect(quelle).toMatch(/const patch = \{ modus, fixgehalt: modus === "fix" \? zahl\(k\.fixgehalt\) : null,\s*\n\s*stundenTag: zahl\(k\.stundenTag\), stundenWoche: zahl\(k\.stundenWoche\), stundenMonat: zahl\(k\.stundenMonat\) \};/);
    expect(typeof bueroKonditionenSetzen).toBe("function");
  });

  it("la règle pure : fiche existante retenue tant que non lue à l'ouverture ; personne neuve jamais", () => {
    expect(konfigStand({ data: undefined, isError: false })).toBe("liest");
    expect(konfigStand({ data: undefined, isError: true })).toBe("fehler");
    expect(konfigStand({ data: {}, isError: false })).toBe("gelesen");
    expect(konditionenSperre({ neu: true, gelesenBeimOeffnen: false, stand: "fehler" })).toBe("");
    expect(konditionenSperre({ neu: false, gelesenBeimOeffnen: true, stand: "gelesen" })).toBe("");
    expect(konditionenSperre({ neu: false, gelesenBeimOeffnen: false, stand: "liest" })).toBe(KONDITIONEN_LIEST);
    expect(konditionenSperre({ neu: false, gelesenBeimOeffnen: false, stand: "fehler" })).toBe(KONDITIONEN_LESEFEHLER);
    // lue APRÈS l'ouverture : le formulaire porte encore des champs vides — il reste retenu
    expect(konditionenSperre({ neu: false, gelesenBeimOeffnen: false, stand: "gelesen" })).toBe(KONDITIONEN_LESEFEHLER);
  });

  it("lecture en cours : « Bearbeiten » attend, avec son motif", () => {
    const b = balise(personal(frisch()), 'data-testid="buero-personal-bearbeiten"');
    expect(b).toMatch(/\bdisabled\b/);
    expect(b).toContain(KONDITIONEN_LIEST);
  });

  it("lecture tombée : dite en rouge ; « Bearbeiten » reste ouvert (la fiche s'édite, les Konditionen non)", () => {
    const qc = frisch();
    qc.getQueryCache().build(qc, { queryKey: QK_KONFIG }).setState({ status: "error", error: new Error("offline"), fetchStatus: "idle" });
    const m = personal(qc);
    expect(balise(m, 'data-testid="buero-personal-konfig-lesefehler"')).toContain('role="alert"');
    expect(balise(m, 'data-testid="buero-personal-bearbeiten"')).not.toMatch(/\bdisabled\b/);
  });

  it("témoin : Konditionen lues → ni bandeau ni attente", () => {
    const qc = frisch(); qc.setQueryData(QK_KONFIG, {});
    const m = personal(qc);
    expect(m).not.toContain("buero-personal-konfig-lesefehler");
    expect(balise(m, 'data-testid="buero-personal-bearbeiten"')).not.toMatch(/\bdisabled\b/);
  });

  it("le formulaire : l'état lu à l'ouverture est retenu, et « konditionen » = droit ET pas de verrou", () => {
    expect(BP).toContain('setKGelesenBeimOeffnen(kStand === "gelesen")');
    expect(BP).toContain("const konditionen = kRecht && !kSperre;");
    expect(BP).toContain('data-anker="lohn.buero-personal.konditionen-sperre"');
    // le bandeau « droit manquant » lit le DROIT seul : un verrou d'état ne dit pas « kein Recht »
    expect(BP).toContain("{!kRecht && <div className=\"hint\" role=\"note\">🔒 {tt(KONDITION_RECHT_FEHLT)}</div>}");
  });
});

describe("lohn2 · P-2 — un geste tombé se dit", () => {
  const corps = (quelle, nom) => { const i = quelle.indexOf(`const ${nom} = async`); return quelle.slice(i, quelle.indexOf("\n  };", i)); };
  it("« Austreten » : un catch, un toast, le délai de la maison, la liste rafraîchie", () => {
    const c = corps(BP, "austreten");
    expect(c).toContain("} catch (e) { const t = fehlerText(e); setFehler(t); toast && toast(t, \"warn\"); }");
    expect(c).toContain("bueroMitFrist(bueroFicheAendern(");
    expect(c).toContain("qc.invalidateQueries({ queryKey: BUERO_QK })");
  });
  it("« Wiederherstellen » vit dans la liste : son erreur passe par le toast", () => {
    expect(corps(BP, "wiederherstellen")).toContain("} catch (e) { const t = fehlerText(e); setFehler(t); toast && toast(t, \"warn\"); }");
  });
  it("« als Büro-Personal führen » : plus de try sans catch", () => {
    const q = lies("src/modules/lohn/components/EinsatzbereichFeld.jsx");
    const c = corps(q, "fuehren");
    expect(c).toMatch(/\} catch \(e\) \{ setFehler\(/);
    expect(c).not.toMatch(/geführt"\)\}`\);\n\s*\} finally/);
  });
  it("le texte d'un refus, quelle que soit sa forme", () => {
    expect(fehlerText(new Error("Monat geschlossen"))).toBe("Monat geschlossen");
    expect(fehlerText("keine Antwort")).toBe("keine Antwort");
    expect(fehlerText(null)).toBe("Fehler");
    expect(fehlerText({})).toBe("[object Object]");
  });
});

describe("lohn2 · A-1 — « gültig ab » s'ouvre sur le mois de BERLIN", () => {
  it("31.10.2026 23:30 UTC = 01.11.2026 00:30 à Berlin → novembre, pas octobre", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-31T23:30:00Z"));
    const qc = frisch(); qc.setQueryData(["nachweis", "azk-einstellungen"], []);
    const m = rendre(qc, createElement(AzkEinstellungen, { sd: { mitarbeiter: [] }, toast: null, drole: "lohn" }));
    expect(m).toContain("Gilt im Monat November 2026");
    expect(m).not.toContain("Gilt im Monat Oktober 2026");
  });
  it("témoin : en plein mois, les deux horloges disent pareil", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-11T10:00:00Z"));
    const qc = frisch(); qc.setQueryData(["nachweis", "azk-einstellungen"], []);
    expect(rendre(qc, createElement(AzkEinstellungen, { sd: { mitarbeiter: [] }, toast: null, drole: "lohn" }))).toContain("Gilt im Monat November 2026");
  });
});

describe("lohn2 · B-1 — le calendrier Büro nomme un clic écarté par sa date lisible", () => {
  it("« 06.10.2026 — … », jamais la clef ISO", () => {
    const q = lies("src/modules/lohn/components/BueroKalender.jsx");
    expect(q).toContain("weg.push(`${berlinDatum(datum)} — ${e.message}`)");
    expect(q).not.toContain("weg.push(`${datum} — ${e.message}`)");
  });
});
