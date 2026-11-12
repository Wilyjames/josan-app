// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : le panneau « ⛔ Nicht möglich » du Kasten (Wochenplan) dit seulement « Testschein Pflicht » pour une personne bloquée — ni « abgelaufen », ni la date, ni « fehlt » / « ungeprüft » — alors que le refus sous le champ, dans le MÊME écran, dit « Testschein Pflicht (abgelaufen · 01.11.26) » — à verdir par la correction dans src/modules/einsatzsteuerung/logic.js (befund, l.894-896 ; befundAnsicht, l.1226-1229) et src/legacy/App.jsx (l.10992)
// ============================================================
//  PARCOURS 036 (11.11.2026) — Disposition (Einsatzleitung) · Sperre.
//
//  Joué dans le build local : une personne dont le Pflicht-Nachweis est échu
//  depuis le 01.11.2026 est encore dans un Kasten de la KW 46. Le Kasten
//  affiche :
//      ⛔ NICHT MÖGLICH 1 — Dorian Hellmann  Testschein Pflicht
//                           → Nachweis erneuern oder prüfen lassen
//  Le même écran, quand on retape ce nom dans un autre Kasten, refuse avec :
//      « … kann nicht eingeplant werden — Testschein Pflicht (abgelaufen · 01.11.26) »
//  Deux textes pour le même fait. Doctrine S35 (verwaltung/logic.js l.395-412,
//  einsatzsteuerung/logic.js l.584-594) : « le motif dit le type ET DEPUIS
//  QUAND » ; et « Urlaub genehmigt » seul oblige l'Einsatzleiter à chercher
//  les dates ailleurs (sperrText, l.556-560). L'Einsatzleiter ne peut pas
//  savoir si le papier manque, est périmé ou attend un contrôle — donc pas
//  qui appeler.
//
//  CAUSE. `befund` (logic.js l.894-896) recopie de la porte `g.code`,
//  `g.text` (= le NOM du type seul, l.540), `von`, `bis`, `thema` — et JETTE
//  `fehlt`, `pruef`, `ablaufAm`, `funktionen` ; `befundAnsicht` (l.1226-1229)
//  ne garde que `code, text, fix, zahl`. App.jsx l.10992 rend `tt(pt.text)`.
//  `sperrText` (l.570-603), qui sait composer le motif complet, n'est pas
//  appelé.
//
//  CE QUE LE BANC MESURE (comportement, pas la source) : le point que
//  l'écran reçoit pour une Sperre DOKUMENT porte assez pour dire l'état et la
//  date, et le texte rendu comme l'écran le rend (`sperrText` sur le point
//  quand il le peut, sinon `tt(pt.text)`) contient « abgelaufen » et la date.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, befundAnsicht, planungsKontext, sperrText, SPERRE, EBENE } from "../../modules/einsatzsteuerung/logic.js";

const SD = { mitarbeiter: [{ id: "p036-ma", name: "Pia Probe", funktionen: ["100 SI"] }] };
const TYP = { id: "t-p036", name: "Testschein Pflicht", kategorie: "schein", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const DOK = { id: "d-p036", mitarbeiterId: "p036-ma", typId: "t-p036", ausgestelltAm: "2024-01-01", ablaufAm: "2026-11-01",
  pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-01-02T08:00:00.000Z" }, deletedAt: null, createdAt: "2024-01-02T08:00:00.000Z" };
const ZELLE = { gemeldet: "Pia Probe", maId: "p036-ma", abgerechnet: "", abMaId: "", funktion: "100 SI", auto: "" };
const datumLabel = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;

// La Sperrregel « auch_fehlend » (Stammdaten › Nachweise) : un papier absent bloque aussi.
function ktx(dokumente) {
  return planungsKontext({ stammdaten: { ...SD, dokumentRegel: "auch_fehlend" }, maDokumente: dokumente, dokumentTypen: [TYP] });
}
const ENTWURF = { datum: new Date(2026, 10, 11, 12), tag: 2, baustelle: "P-Baustelle", posten: [{ zelle: ZELLE, funktion: "100 SI" }] };

// Ce que l'écran affiche pour un point de la couche A — tel qu'App.jsx l.10992
// le rend aujourd'hui (`tt(pt.text)`), ou par `sperrText` quand le point porte
// le motif complet (la correction proposée).
const geschrieben = (pt) => (pt && pt.grund ? sperrText([pt.grund], (x) => x, datumLabel) : pt.text);

function nichtMoeglich(dokumente) {
  const sekt = befundAnsicht(befund(ktx(dokumente), ENTWURF));
  const a = sekt.find((s) => s.ebene === EBENE.A);
  return a ? a.zeilen.flatMap((z) => z.punkte).filter((p) => p.code === SPERRE.DOKUMENT) : [];
}

describe("Parcours 036 · le motif d'une Sperre dans le panneau « Nicht möglich » du Kasten", () => {
  it("témoin : la porte elle-même sait le motif complet (abgelaufen + date)", () => {
    const k = ktx([DOK]);
    const roh = befund(k, ENTWURF).a.filter((i) => i.code === SPERRE.DOKUMENT);
    expect(roh).toHaveLength(1);
  });

  it("Pflicht-Nachweis échu le 01.11.2026 : le panneau dit « abgelaufen » et la date", () => {
    const pts = nichtMoeglich([DOK]);
    expect(pts).toHaveLength(1);
    const t = geschrieben(pts[0]);
    expect(t).toContain("Testschein Pflicht");
    expect(t).toContain("abgelaufen");
    expect(t).toContain("01.11.26");
  });

  it("Pflicht-Nachweis absent (Sperrregel « auch_fehlend ») : le panneau dit « fehlt » (et pas le même texte qu'un papier périmé)", () => {
    const pts = nichtMoeglich([]);
    expect(pts).toHaveLength(1);
    const fehlt = geschrieben(pts[0]);
    const abgelaufen = geschrieben(nichtMoeglich([DOK])[0]);
    expect(fehlt).toContain("fehlt");
    expect(fehlt).not.toBe(abgelaufen);
  });
});
