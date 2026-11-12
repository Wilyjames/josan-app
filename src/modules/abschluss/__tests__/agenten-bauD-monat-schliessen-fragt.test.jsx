// ============================================================
//  BAU-D · 04.09.2026 — FERMER UN MOIS DE PAIE SE DEMANDE, ET SE DIT.
//
//  RÈGLE DE LE PROPRIÉTAIRE (04.09.2026, 13 h 30) : « avant un acte qui peut être très
//  important, on doit demander si elle est sûre ET dire que c'est
//  irréversible. » L'audit du même jour (A1-2, § E point 2) a trouvé que le
//  geste que la règle cite MOT POUR MOT — « ferme un mois » — n'avait rien du
//  tout : `grep frage src/modules/abschluss/components/` rendait zéro.
//
//  DEUX ÉTAGES DE PREUVE :
//
//  ① LE RENDU (react-dom/server). L'écran monte réellement, avec le dépôt
//     branché sur un magasin de mémoire. On y vérifie ce que la personne VOIT :
//     les deux boutons existent. Ce que la boîte, elle, empêche ne se voit pas
//     dans un rendu serveur — il n'y a pas de clic — d'où le second étage.
//
//  ② LE TEXTE DE LA SOURCE (K-1755, n°145, n°158). On lit que `frage()` est
//     appelée AVANT `abschlussRepository.schliessen`, qu'elle porte l'un des
//     trois mots de la doctrine, le mot à taper et le rouge.
//
//  Si quelqu'un retire la boîte, ou la déplace APRÈS l'écriture, ce banc
//  rougit — et il rougit en NOMMANT la règle du 04.09, pas en disant
//  « expected true ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

// Le chemin part du FICHIER : `process` n'existe pas dans le lint du dépôt.
const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..",
  "components", "MonatsAbschluss.jsx"), "utf8");

const PRUEFUNG_BEREIT = {
  bereit: true, offenGesamt: 0,
  punkte: [{ id: "ist", label: "Ist-Zeiten", offen: 0, hinweis: "alles da" }],
};
const PRUEFUNG_OFFEN = {
  bereit: false, offenGesamt: 6,
  punkte: [{ id: "ist", label: "Ist-Zeiten", offen: 6, hinweis: "6 warten" }],
};
const LOHN_RES = { summe: { brutto: 12000, auszahlung: 9400, mitarbeiter: 4, netMin: 9600 }, rows: [] };

const rendre = (pruefung) => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}>
    <MonatsAbschluss monat="2026-08" monatLabel="August 2026" pruefung={pruefung}
      lohnRes={LOHN_RES} drole="master" toast={() => {}} goto={() => {}} />
  </QueryClientProvider>,
);

describe("A1-2 · le rendu — les deux portes de clôture sont bien là", () => {
  beforeEach(() => { queryClient.clear(); });

  it("un mois PRÊT montre « Monat schließen »", async () => {
    // Le premier rendu part en chargement (`if (laedt) return null`) : on
    // laisse TanStack Query poser sa réponse avant de regarder.
    queryClient.setQueryData(["abschluss", "2026-08"], null);
    const html = rendre(PRUEFUNG_BEREIT);
    expect(html).toContain("MONATSABSCHLUSS");
    expect(html).toContain("Monat schließen");
  });

  it("un mois AVEC des points ouverts montre « Trotzdem schließen » et le compte", () => {
    queryClient.setQueryData(["abschluss", "2026-08"], null);
    const html = rendre(PRUEFUNG_OFFEN);
    expect(html).toContain("Trotzdem schließen");
    expect(html).toContain("6");
  });

  it("un mois DÉJÀ fermé n'offre plus la clôture, mais garde sa porte de retour", () => {
    queryClient.setQueryData(["abschluss", "2026-08"], {
      status: "geschlossen", geschlossenVon: "Chefin", schnappschuss: null, verlauf: [],
    });
    const html = rendre(PRUEFUNG_BEREIT);
    expect(html).not.toContain("Trotzdem schließen");
    expect(html).toContain("Monat wieder öffnen");
  });
});

describe("A1-2 · la source — la boîte est posée AVANT l'écriture", () => {
  it("`frage` est enfin importé dans le module abschluss", () => {
    expect(SRC, "l'audit du 04.09 : `grep frage` rendait zéro dans ce module")
      .toContain('import { frage } from "../../../lib/frage.js";');
  });

  it("l'appel à `frage()` précède `abschlussRepository.schliessen`", () => {
    const i = SRC.indexOf("const schliessen = async (erzwungen) => {");
    expect(i).toBeGreaterThan(0);
    const boite = SRC.indexOf("await frage({", i);
    const porte = SRC.indexOf("abschlussRepository.schliessen({", i);
    expect(boite, "aucune question devant la clôture d'un mois de paie").toBeGreaterThan(0);
    expect(boite, "la question doit précéder l'écriture, jamais la suivre").toBeLessThan(porte);
  });

  it("un « non » arrête tout — et « trotzdem » sans motif aussi (17-M3, 30.10.2026)", () => {
    // 17-M3 (Business-Audit 30.10) : « Trotzdem schließen » demande désormais un
    // motif OBLIGATOIRE (`grundBeiErzwungen`) ; la réponse passe par
    // `schliessenNotiz`, qui rend `false` pour un « non » comme pour un motif vide.
    const i = SRC.indexOf("const schliessen = async (erzwungen) => {");
    const bloc = SRC.slice(i, SRC.indexOf("abschlussRepository.schliessen({", i));
    expect(bloc).toContain("if (notiz === false) return;");
    expect(bloc, "et setBusy ne doit pas s'allumer avant l'accord")
      .toMatch(/if \(notiz === false\) return;\s*setBusy\(true\);/);
  });

  it("elle DIT que c'est endgültig — l'un des trois mots de la doctrine", () => {
    const i = SRC.indexOf("const schliessen = async (erzwungen) => {");
    const bloc = SRC.slice(i, SRC.indexOf("if (notiz === false) return;", i));
    expect(bloc, "unwiderruflich / kann nicht rückgängig gemacht werden / endgültig")
      .toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
  });

  it("elle porte le rouge, le mot à taper, et un okLabel qui NOMME l'acte (n°145)", () => {
    const i = SRC.indexOf("const schliessen = async (erzwungen) => {");
    const bloc = SRC.slice(i, SRC.indexOf("if (notiz === false) return;", i));
    expect(bloc).toContain("gefahr: true");
    expect(bloc, "un mois de paie emporte beaucoup : le mot est exigé").toContain('wort: "SCHLIESSEN"');
    expect(bloc).toContain('okLabel: tt("Monat schließen")');
    expect(bloc, "un okLabel générique (« OK », « Ja ») ne nomme aucun acte")
      .not.toMatch(/okLabel:\s*tt\("(OK|Ja)"\)/);
  });

  it("« Trotzdem schließen » porte le compte de points restés ouverts", () => {
    const i = SRC.indexOf("const schliessen = async (erzwungen) => {");
    const bloc = SRC.slice(i, SRC.indexOf("if (notiz === false) return;", i));
    expect(bloc).toContain("erzwungen && offen");
    expect(bloc).toContain("pruefung.offenGesamt");
  });
});

describe("RÈGLE (3) · le motif de réouverture a la taille d'un motif", () => {
  it("le champ est une textarea de la maison, sous un label visible", () => {
    const i = SRC.indexOf("Warum wird der Monat wieder geöffnet?");
    expect(i).toBeGreaterThan(0);
    const bloc = SRC.slice(i - 200, i + 400);
    expect(bloc, "audit-felder B/territoire 2, l.238 : label + textarea rows≥3")
      .toContain('<textarea className="inp ta" rows={3}');
    expect(bloc).toContain('<label className="lbl');
  });

  it("le placeholder-étiquette a disparu : plus un seul `<input className=\"inp\"` nu ici", () => {
    expect(SRC).not.toContain('<input className="inp" value={grund}');
  });
});
