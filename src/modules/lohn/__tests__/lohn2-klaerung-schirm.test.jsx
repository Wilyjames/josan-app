// ============================================================
//  11.11.2026 · REVUE COMPLÈTE lohn (M1.c-lohn2) — L'ÉCRAN « KLÄRUNG ».
//
//  Quatre fautes relevées à la lecture de KlaerungTab.jsx, chacune mesurée
//  ici sur l'écran RENDU (renderToStaticMarkup) ou sur sa règle pure
//  (components/klaerungSchirm.js) :
//
//   K-1  LECTURE ≠ VIDE. Pendant la lecture de `state:lohnklaerung`, et pour
//        toujours quand elle tombe, l'écran disait « Keine offenen Klärungen —
//        die Freigabe ist nicht blockiert. » : une promesse sur la paie du
//        mois que rien n'avait mesurée (fonction + hors ligne).
//   K-2  ÉCARTÉ ≠ OUVERT. Le compteur de l'en-tête comptait un cas `verworfen`
//        dans son statut d'origine : « Klärung erforderlich · 1 » en rouge
//        au-dessus de « Keine offenen Klärungen » (fonction).
//   K-3  LE BOUTON QUI NE PEUT QU'ÉCHOUER. « Frage an Einsatzleitung » restait
//        offert à qui n'écrit pas le domaine `lohn` (la règle X05 du fichier
//        ne couvrait que trois des quatre écritures) (droits, sans rien retirer :
//        la porte `fragen` refuse déjà).
//   K-4  DOUBLE ENVOI. La porte `fragen` attend la clef de l'émetteur
//        (Gate Sweep ①) ; l'écran n'en passait pas, et aucun bouton d'écriture
//        ne se taisait pendant son envoi (collisions).
//
//  Données fictives : aucun nom de personne, aucune donnée de paie.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { DROLE_LABEL, setSchreibRechteAktuell } from "../../../lib/roles.js";
import { lohnKlaerungRepository, LOHN_KLAERUNG_QK, LOHN_KLAERUNG_STATUS } from "../klaerung.js";
import KlaerungTab from "../components/KlaerungTab.jsx";
import * as schirm from "../components/klaerungSchirm.js";

const QUELLE = readFileSync("src/modules/lohn/components/KlaerungTab.jsx", "utf8");
const SD = { mitarbeiter: [{ id: "L2-M01", name: "LOHN2-MA-A", aktiv: true }], schreibrechte: null };
const NICHT_BLOCKIERT = "die Freigabe ist nicht blockiert";

const session = (drole) => setVerlaufAkteur(
  drole ? { name: "LOHN2 " + drole, rolle: DROLE_LABEL[drole] || drole, drole } : null);

const frisch = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
const rendre = (qc, drole = "lohn") => renderToStaticMarkup(
  createElement(QueryClientProvider, { client: qc },
    createElement(KlaerungTab, { einsaetze: [], sd: SD, toast: null, suche: "", drole })));

const fall = (id, extra = {}) => ({ id, name: "LOHN2-MA-A", monat: "2026-11", schicht: "",
  grund: "fiktiver Grund " + id, status: "Klärung erforderlich", nummer: "K-2026-11-00" + id,
  createdAt: "2026-11-03T08:00:00.000Z", von: "LOHN2", ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setSchreibRechteAktuell(null); session("lohn");
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("lohn2 · K-1 — tant que les cas ne sont pas LUS, l'écran ne promet rien sur la Freigabe", () => {
  it("lecture en cours : « werden gelesen », jamais « nicht blockiert »", () => {
    const m = rendre(frisch());
    expect(m).not.toContain(NICHT_BLOCKIERT);
    expect(m).toContain('data-testid="klaerung-liest"');
  });

  it("lecture tombée : le refus de mesurer se dit en rouge, jamais « nicht blockiert »", () => {
    const qc = frisch();
    qc.getQueryCache().build(qc, { queryKey: LOHN_KLAERUNG_QK })
      .setState({ status: "error", error: new Error("offline"), fetchStatus: "idle" });
    const m = rendre(qc);
    expect(m).not.toContain(NICHT_BLOCKIERT);
    expect(m).toContain('data-testid="klaerung-lesefehler"');
    expect(m).toContain("nicht gemessen");
  });

  it("témoin : liste LUE et vide → la phrase de la Freigabe revient, sans bandeau de lecture", () => {
    const qc = frisch(); qc.setQueryData(LOHN_KLAERUNG_QK, []);
    const m = rendre(qc);
    expect(m).toContain(NICHT_BLOCKIERT);
    expect(m).not.toContain('data-testid="klaerung-liest"');
    expect(m).not.toContain('data-testid="klaerung-lesefehler"');
  });

  it("la règle pure : data absente = « liest », erreur = « fehler », un tableau (même vide) = « gelesen »", () => {
    expect(schirm.klaerungLeseStand({ data: undefined, isError: false })).toBe("liest");
    expect(schirm.klaerungLeseStand({ data: undefined, isError: true })).toBe("fehler");
    expect(schirm.klaerungLeseStand({ data: [], isError: false })).toBe("gelesen");
    // une donnée déjà lue reste montrée même si le rafraîchissement tombe
    expect(schirm.klaerungLeseStand({ data: [], isError: true })).toBe("gelesen");
  });
});

describe("lohn2 · K-2 — un cas écarté ne compte plus dans son statut d'origine", () => {
  it("un seul cas, écarté : aucun jeton rouge « Klärung erforderlich · 1 », un jeton « verworfen · 1 »", () => {
    const qc = frisch();
    qc.setQueryData(LOHN_KLAERUNG_QK, [fall("1", { verworfen: true, verwerfGrund: "doppelt", verworfenVon: "LOHN2" })]);
    const m = rendre(qc);
    expect(m).toContain(NICHT_BLOCKIERT);                       // la liste dit : rien d'ouvert
    expect(m).not.toContain("Klärung erforderlich · 1");        // …et l'en-tête ne la contredit plus
    expect(m).toContain('data-testid="klaerung-zaehler-verworfen"');
    expect(m).toContain("verworfen · 1");
  });

  it("la règle pure : chaque statut compte ses cas NON écartés ; les écartés à part", () => {
    const z = schirm.klaerungZaehler([fall("1"), fall("2", { verworfen: true }),
      fall("3", { status: "geklärt" }), fall("4", { status: "geklärt", verworfen: true }), null]);
    expect(z.status.map((x) => x.s)).toEqual(LOHN_KLAERUNG_STATUS);
    expect(Object.fromEntries(z.status.map((x) => [x.s, x.n]))).toMatchObject({ "Klärung erforderlich": 1, "geklärt": 1 });
    expect(z.verworfen).toBe(2);
    expect(schirm.klaerungZaehler(undefined)).toEqual({ status: LOHN_KLAERUNG_STATUS.map((s) => ({ s, n: 0 })), verworfen: 0 });
  });
});

describe("lohn2 · K-3 — « Frage an Einsatzleitung » suit la garde du domaine lohn", () => {
  it("sous une surcharge qui retire l'écriture « lohn » : la porte refuse, l'écran n'offre plus le geste", async () => {
    const qc = frisch(); qc.setQueryData(LOHN_KLAERUNG_QK, [fall("1")]);
    setSchreibRechteAktuell({ lohn: ["master", "chefin"] });
    await expect(lohnKlaerungRepository.fragen("1", "fiktive Frage", "LOHN2")).rejects.toThrow();
    const m = rendre(qc);
    expect(m).toContain('data-testid="lohn-klaerung-schreibwache-refus"');
    expect(m).not.toContain('data-anker="lohn-klaerung-fragen"');
  });

  it("témoin : sans surcharge, le profil lohn garde le geste (aucun droit retiré)", () => {
    const qc = frisch(); qc.setQueryData(LOHN_KLAERUNG_QK, [fall("1")]);
    const m = rendre(qc);
    expect(m).toContain('data-anker="lohn-klaerung-fragen"');
    expect(m).not.toContain('data-testid="lohn-klaerung-schreibwache-refus"');
  });
});

describe("lohn2 · K-4 — un geste, une écriture", () => {
  it("la porte ne réécrit pas une question rejouée avec la MÊME clef — et réécrit sans clef (le défaut d'hier)", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "LOHN2-MA-A", monat: "2026-11", grund: "fiktiv" }, "LOHN2");
    const ruf = schirm.neuerFrageRuf();
    const a = await lohnKlaerungRepository.fragen(f.id, "fiktive Frage", "LOHN2", ruf);
    await new Promise((r) => setTimeout(r, 5));
    const b = await lohnKlaerungRepository.fragen(f.id, "fiktive Frage", "LOHN2", ruf);
    expect(b.frageTs).toBe(a.frageTs);                          // même clef : l'échéance ne bouge pas
    await new Promise((r) => setTimeout(r, 5));
    const c = await lohnKlaerungRepository.fragen(f.id, "fiktive Frage", "LOHN2");
    expect(c.frageTs).not.toBe(a.frageTs);                      // sans clef : elle bougeait
  });

  it("deux clefs frappées de suite sont distinctes (une question rouverte est un envoi neuf)", () => {
    const a = schirm.neuerFrageRuf(), b = schirm.neuerFrageRuf();
    expect(a).toMatch(/^kf-[a-z0-9]+-[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });

  it("l'écran passe SA clef à la porte et la frappe à l'ouverture du champ", () => {
    expect(QUELLE).toContain("lohnKlaerungRepository.fragen(f.id, frageTxt, akteur, frageRuf)");
    expect(QUELLE).toContain("setFrageRuf(neuerFrageRuf())");
    expect(QUELLE).not.toMatch(/lohnKlaerungRepository\.fragen\(f\.id, frageTxt, akteur\)/);
  });

  it("chaque écriture de l'écran passe par le verrou `einmal` et grise son bouton pendant l'envoi", () => {
    const portes = ["fragen", "geklaert", "freigeben", "fallVerwerfen", "verwerfenZuruecknehmen", "freigabeZuruecknehmen"];
    for (const p of portes) {
      const i = QUELLE.indexOf("lohnKlaerungRepository." + p + "(");
      expect(i, p).toBeGreaterThan(0);
      const bouton = QUELLE.slice(QUELLE.lastIndexOf("<button", i), i);
      expect(bouton, p + " : sous einmal()").toContain("onClick={einmal(async () => {");
      expect(bouton, p + " : grisé pendant l'envoi").toMatch(/disabled=\{laeuft\b/);
    }
  });

  it("un champ obligatoire vide ne propose pas l'envoi (la porte dirait « … ist Pflicht »)", () => {
    expect(QUELLE).toContain("disabled={laeuft || !frageTxt.trim()}");
    expect(QUELLE).toContain("disabled={laeuft || !entschTxt.trim()}");
  });
});
