// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — l'écran, clé AN et AUS. Données INVENTÉES (erfunden).
//   ① AUS : ProjekteBereich ne charge rien du module (import paresseux, garde `projektDokuAn() &&`), aucune ligne d'App.jsx
//   ② AN, rien d'enregistré : un onglet par Los, la KW de la semaine écoulée, le bouton « Dokumentation erzeugen »
//   ③ AN, fassung signée : contenu ENREGISTRÉ montré (pas le plan), figé, aucun champ d'édition, signature avec nom et
//      fonction, « Neu erstellen » ; historique des fassungen ersetzt
//   ④ un profil sans droit d'écriture (Lohn) : ni « erzeugen », ni « Neu erstellen », ni « Unterschreiben »
//      + « PDF herunterladen » en bouton doré une fois signé (téléchargement réel : scripts/dok-1214/captures.mjs, ⑤b)
//   ⑥ l'onglet « Dokumentation » du MODULE (ordre Z1, Q1) : AUS rien (mêmes objets) ; AN + l'onglet, une fois ;
//      choix du projet : plusieurs Baustellen d'abord, Offenbach en tête, archivés exclus ; ProjekteBereich sans hook neuf
//   ⑤ garde de l'écran : pas de <select>, pas de type date/time, pas de px hors 1px, aucun message technique brut
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { heuteIso } from "../../../lib/dates.js";
import ProjektDokumentation from "../components/ProjektDokumentation.jsx";
import { PROJEKT_DOKU_QK } from "../projektDokuRepository.js";
import { projektDokuAn, PROJEKT_DOKU_SCHALTER, kwVorwoche, dokuInhalt, baustellenDesProjekts, dokuProjektListe } from "../projektDoku1214.js";
import { PJ_BEREICHE, PJ_REITER_LABEL, PJ_DOKU_BEREICH, pjDokuEinstieg } from "../pjBereiche.js";
import { lnVersandEinstieg } from "../lnVersand/lnVersandEinstieg.js";
import ProjektDokuModul from "../components/ProjektDokuModul.jsx";

const projekt = { id: "pj-of", titel: "Offenbach (erfunden)", kunde: "Auftraggeber (erfunden)", pnr: "", anrs: [],
  lose: [{ id: "l1", projektNr: "OF-101", titel: "Nord" }, { id: "l2", projektNr: "OF-102", titel: "Süd" }, { id: "l3", projektNr: "OF-103", titel: "Ost" }, { id: "l4", projektNr: "OF-104", titel: "West" }] };
const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const rendre = (drole = "chefin") => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}><ProjektDokumentation projekt={projekt} weeks={[]} nachtraege={[]} drole={drole} toast={() => {}} /></QueryClientProvider>);
afterEach(() => { queryClient.clear(); _readFromFuerBank(null); });

describe("DOK 1214 · l'écran Dokumentation", () => {
  it("① AUS : rien n'est monté ni chargé ; App.jsx et AssistentFrage.jsx non touchés", () => {
    _readFromFuerBank({});
    expect(projektDokuAn()).toBe(false);
    _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "ein" });
    expect(projektDokuAn(), "seul « an » allume").toBe(false);
    const pb = quelle("../components/ProjekteBereich.jsx");
    expect(pb).toMatch(/const ProjektDokumentation = faul\(\(\) => import\("\.\/ProjektDokumentation\.jsx"\), \{ still: true \}\)/);
    expect(pb).toMatch(/\{projektDokuAn\(\) && <Suspense fallback=\{null\}><ProjektDokumentation /);
    expect(pb).not.toMatch(/^import ProjektDokumentation/m);
    expect(quelle("../../../legacy/App.jsx")).not.toMatch(/ProjektDokumentation|dokumentation_1214/);
  });

  it("② AN, rien d'enregistré : les 4 Lose, la semaine écoulée, le bouton", () => {
    _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "an" });
    queryClient.setQueryData([...PROJEKT_DOKU_QK, projekt.id], []);
    const html = rendre();
    for (const t of ["Los 101 · Nord", "Los 102 · Süd", "Los 103 · Ost", "Los 104 · West"]) expect(html).toContain(t);
    expect(html).toContain(kwVorwoche(heuteIso()).label);
    expect(html).toContain("Dokumentation erzeugen");
    expect(html).not.toContain("pd-blatt");
  });

  it("③ AN, fassung signée : le contenu enregistré, figé, signé avec nom et fonction", () => {
    _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "an" });
    const kw = kwVorwoche(heuteIso()).kw;
    const bst = baustellenDesProjekts(projekt, [])[0];
    const inhalt = { ...dokuInhalt({ projekt, baustelle: bst, kw, weeks: [], jetzt: "2026-12-14T07:00:00Z" }) };
    inhalt.personal = [{ datum: "2026-12-07", tag: "Mo", name: "Gespeichert Erfunden", funktion: "100 SI", von: "07:00", bis: "15:00", stunden: 7.5, stand: "geplant" }];
    inhalt.summe = { personen: 1, schichten: 1, stunden: 7.5, jeFunktion: [{ funktion: "100 SI", stunden: 7.5 }] };
    const bild = "data:image/png;base64,iVBORw0KGgo" + "A".repeat(300);
    queryClient.setQueryData([...PROJEKT_DOKU_QK, projekt.id], [
      { id: "d2", projektId: projekt.id, baustelle: bst.id, kw, zustand: "unterschrieben", fassung: 2, inhalt, zonen: [{ zone: "k1", funktion: "Baustellenkoordination" }],
        unterschriften: [{ zone: "k1", name: "Kai Erfunden", funktion: "Teamleiter", zeit: "2026-12-14T08:00:00Z", bild }], unterschriebenAm: "2026-12-14T08:00:00Z" },
      { id: "d1", projektId: projekt.id, baustelle: bst.id, kw, zustand: "ersetzt", fassung: 1, inhalt, zonen: [{ zone: "k1", funktion: "Baustellenkoordination" }],
        unterschriften: [], ersetztAm: "2026-12-14T07:50:00Z", ersetztGrund: "Plan korrigiert (erfunden)" },
    ]);
    const html = rendre("teamleiter");
    expect(html).toContain("Gespeichert Erfunden");
    expect(html).toContain("7,5 Std.");
    expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/\d\s*h(?![a-zA-Zäöüß0-9])/);   // DOKFIX (texte visible, hors balises/base64) : une durée s'écrit « Std. », jamais « h »
    expect(html).toContain("Unterschrieben · eingefroren seit 14.12.2026, 09:00");
    expect(html).toContain("Kai Erfunden"); expect(html).toContain("Teamleiter · 14.12.2026, 09:00");
    expect(html).toContain("Neu erstellen");
    expect(html).toContain("Frühere Fassungen");
    expect(html).toContain("Plan korrigiert (erfunden)");
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain("pd-signieren-");
    expect(html).not.toContain("Dokumentation erzeugen");
    expect(html).toContain("Keine Einträge in dieser Woche");
    // signé : « PDF herunterladen » est le bouton principal (doré) ; l'image de la signature est à l'écran
    expect(html).toMatch(/class="btn-dark pd-gold-knopf"[^>]*data-testid="pd-pdf"[^>]*>.*?PDF herunterladen/);
    expect(html).toContain(bild);
  });

  it("④ Lohn : lecture seule", () => {
    _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "an" });
    queryClient.setQueryData([...PROJEKT_DOKU_QK, projekt.id], []);
    const html = rendre("lohn");
    expect(html).not.toContain("Dokumentation erzeugen");
    expect(html).toContain("Noch keine Dokumentation für diese Woche.");
  });

  it("⑥ l'onglet du module : AUS rien ; AN l'onglet, le choix du projet (plusieurs Baustellen, Offenbach en tête)", () => {
    _readFromFuerBank({});
    const aus = lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, "chefin");
    const ausB = aus.bereiche, ausR = aus.reiter;
    expect(pjDokuEinstieg(aus)).toBe(aus);
    expect(aus.bereiche, "AUS : la liste reçue, même référence").toBe(ausB);
    expect(aus.reiter).toBe(ausR);
    _readFromFuerBank({ [PROJEKT_DOKU_SCHALTER]: "an" });
    const an = pjDokuEinstieg(lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, "chefin"));
    expect(an.bereiche.map((b) => b.id)).toContain("dokumentation");
    expect(an.reiter.dokumentation).toBe("Dokumentation");
    expect(pjDokuEinstieg(an).bereiche.filter((b) => b.id === "dokumentation")).toHaveLength(1);
    expect(PJ_BEREICHE.map((b) => b.id), "les constantes figées ne bougent pas").toEqual(["projekte", "register", "katalog"]);
    expect(PJ_DOKU_BEREICH.segs).toEqual(["dokumentation"]);
    // l'ordre du choix
    const einzeln = { id: "pj-a", titel: "Aschaffenburg (erfunden)", lose: [] };
    const zwei = { id: "pj-b", titel: "Bahnhof Zwei (erfunden)", lose: [{ id: "x1", projektNr: "B-1", titel: "A" }, { id: "x2", projektNr: "B-2", titel: "B" }] };
    const fuenf = { id: "pj-c", titel: "Celle Fünf (erfunden)", lose: [1, 2, 3, 4, 5].map((i) => ({ id: "c" + i, projektNr: "C-" + i, titel: "L" + i })) };
    const archiv = { ...zwei, id: "pj-z", titel: "Archiv (erfunden)", archiviert: true };
    const reihe = dokuProjektListe([einzeln, fuenf, archiv, zwei, projekt], []).map((x) => x.projekt.id);
    expect(reihe).toEqual(["pj-of", "pj-c", "pj-b", "pj-a"]);
    // l'écran de l'onglet : le choix du projet dans le bandeau, Offenbach choisi d'abord, ses 4 Lose
    queryClient.setQueryData([...PROJEKT_DOKU_QK, projekt.id], []);
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjektDokuModul projekte={[einzeln, zwei, projekt]} weeks={[]} nachtraege={[]} drole="teamleiter" /></QueryClientProvider>);
    expect(html).toContain('data-pj-teil="dokumentation"');
    expect(html).toContain('data-testid="pd-projekt"');
    expect(html).toContain("Offenbach (erfunden) · 4 Baustellen");
    expect(html).toContain('data-testid="pd-bst-los:l4"');
    expect(html).toContain("Dokumentation erzeugen");
    const leer = renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjektDokuModul projekte={[]} weeks={[]} drole="chefin" /></QueryClientProvider>);
    expect(leer).toContain("Noch kein Projekt");
    // câblage : 3 lignes dans ProjekteBereich, aucun hook neuf, montage seulement l'onglet choisi, import paresseux
    const pb = quelle("../components/ProjekteBereich.jsx");
    expect(pb).toContain("const pjListe = lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, drole); pjDokuEinstieg(pjListe);");
    expect(pb).toMatch(/const ProjektDokuModul = faul\(\(\) => import\("\.\/ProjektDokuModul\.jsx"\), \{ still: true \}\)/);
    expect(pb).toContain('{pjGruppe === "dokumentation" && <Suspense fallback={null}><ProjektDokuModul ');
    expect(pb).not.toMatch(/^import ProjektDokuModul/m);
  });

  it("⑤ garde de l'écran", () => {
    for (const f of ["../components/ProjektDokuModul.jsx", "../components/ProjektDokumentation.jsx"]) {
      const q = quelle(f);
      expect(q, f).not.toMatch(/<select\b/);
      expect(q, f).not.toMatch(/type=["'](date|time|datetime-local)["']/);
    }
    const jsx = quelle("../components/ProjektDokumentation.jsx");
    const css = quelle("../components/projektDoku.css");
    expect(jsx).not.toMatch(/<select\b/);
    expect(jsx).not.toMatch(/type=["'](date|time|datetime-local)["']/);
    expect(css.replace(/\/\*[\s\S]*?\*\//g, "").match(/-?\d*\.?\d+px/g).filter((x) => !/^-?1px$/.test(x))).toEqual([]);
    expect(css).not.toMatch(/#000\b|#000000\b/i);
    expect(jsx).not.toMatch(/error\.message|e\.stack|JSON\.stringify\(err/);
  });
});
