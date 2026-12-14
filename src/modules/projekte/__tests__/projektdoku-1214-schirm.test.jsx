// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — l'écran, clé AN et AUS. Données INVENTÉES (erfunden).
//   ① AUS : ProjekteBereich ne charge rien du module (import paresseux, garde `projektDokuAn() &&`), aucune ligne d'App.jsx
//   ② AN, rien d'enregistré : un onglet par Los, la KW de la semaine écoulée, le bouton « Dokumentation erzeugen »
//   ③ AN, fassung signée : contenu ENREGISTRÉ montré (pas le plan), figé, aucun champ d'édition, signature avec nom et
//      fonction, « Neu erstellen » ; historique des fassungen ersetzt
//   ④ un profil sans droit d'écriture (Lohn) : ni « erzeugen », ni « Neu erstellen », ni « Unterschreiben »
//      + « PDF herunterladen » en bouton doré une fois signé (téléchargement réel : scripts/dok-1214/captures.mjs, ⑤b)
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
import { projektDokuAn, PROJEKT_DOKU_SCHALTER, kwVorwoche, dokuInhalt, baustellenDesProjekts } from "../projektDoku1214.js";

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
    expect(pb).toMatch(/const ProjektDokumentation = lazy\(\(\) => import\("\.\/ProjektDokumentation\.jsx"\)\)/);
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
    expect(html).toContain("7,5 h");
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

  it("⑤ garde de l'écran", () => {
    const jsx = quelle("../components/ProjektDokumentation.jsx");
    const css = quelle("../components/projektDoku.css");
    expect(jsx).not.toMatch(/<select\b/);
    expect(jsx).not.toMatch(/type=["'](date|time|datetime-local)["']/);
    expect(css.replace(/\/\*[\s\S]*?\*\//g, "").match(/-?\d*\.?\d+px/g).filter((x) => !/^-?1px$/.test(x))).toEqual([]);
    expect(css).not.toMatch(/#000\b|#000000\b/i);
    expect(jsx).not.toMatch(/error\.message|e\.stack|JSON\.stringify\(err/);
  });
});
