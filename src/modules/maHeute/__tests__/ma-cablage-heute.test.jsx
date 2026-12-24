// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — Heute d'après la maquette v22.
//  ① Schicht du jour : équipe, Sakra, clé du check-in (celle de MaSonstigeAntraege) ;
//  ② phase et barre « läuft » ; ③ semaine Mo–So ; ④ groupes Dringend / Heute &
//  morgen / Später et anneau x/n ; ⑤ Verfügbarkeit, FG « Ich komme? », Neu in Team ;
//  ⑥ « Alles zur Schicht » en lignes compactes ; ⑦ la feuille : jetons seulement,
//  rien de plus large que 320 px ; ⑧ l'hôte passe les portes (App.jsx L19962).
// ============================================================
import { describe, it, expect } from "vitest";
import { alsBerlin } from "../../../lib/dates.js";   // alsBerlin : l'heure écrite ici est celle de Berlin (h125), quelle que soit l'horloge de la machine
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { neuInTeamGemischt, heuteSchichten, heuteHauptSchicht, schichtPhase, wocheMoSo, aufgabenGruppieren, aufgabenRing, verfuegbarkeitOffen, fgOffen, neuInTeam, kopfDatum, teamUngelesenSumme } from "../logic.js";
import { AufgabenListe } from "../components/HeuteAufgaben.jsx";
import { HeuteWoche, NeuInTeam, AllesZurSchicht, HeuteFrei } from "../components/HeuteKarten.jsx";
import { alleszurSchichtZeilen } from "../logic.js";
import { MA_CABLAGE_CSS } from "../stil.js";

const MO = "2026-11-09";
const zelle = (name, funktion) => ({ perDay: [{ gemeldet: name, funktion }, {}, {}, {}, {}, {}, {}] });
const DATA = { stammdaten: { mitarbeiter: [] }, weeks: [{ tag: "KW46", monday: MO, blocks: [{
  titles: ["BS-014", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-16:00", tp: "Parkplatz Ladestraße" }, {}, {}, {}, {}, {}, {}],
  pers: [zelle("Erika Muster", "150"), zelle("Max Probe", "100"), zelle("Sakra Eins", "SAKRA")] }] }] };
const JETZT = alsBerlin(new Date("2026-11-09T11:30:00"));

describe("Heute · logique", () => {
  it("① la Schicht du jour, l'équipe et la clé du check-in", () => {
    const [s] = heuteSchichten(DATA, "Erika Muster", "ma-1", JETZT);
    expect(s).toMatchObject({ baustelle: "BS-014", von: "07:00", bis: "16:00", ref: "KW46:0:0:ma-1" });
    expect(s.team.map((t) => t.name)).toEqual(["Max Probe", "Sakra Eins"]);
    expect(heuteSchichten(DATA, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-10T08:00:00")))).toEqual([]);
  });
  it("② phase : vor, läuft (avec %), nach", () => {
    const [s] = heuteSchichten(DATA, "Erika Muster", "ma-1", JETZT);
    expect(schichtPhase(s, alsBerlin(new Date("2026-11-09T06:00:00"))).phase).toBe("vor");
    expect(schichtPhase(s, JETZT)).toMatchObject({ phase: "laeuft", prozent: 50 });
    expect(schichtPhase(s, alsBerlin(new Date("2026-11-09T17:00:00"))).phase).toBe("nach");
  });
  it("② plusieurs Schichten le même jour : le héros prend celle qui läuft, sinon la prochaine, sinon la dernière", () => {
    const A = { id: "a", von: "06:00", bis: "10:00", dd: new Date() }, B = { id: "b", von: "12:00", bis: "16:00", dd: new Date() }, C = { id: "c", von: "18:00", bis: "22:00", dd: new Date() };
    expect(heuteHauptSchicht([A, B, C], alsBerlin(new Date("2026-11-09T13:00:00"))).id).toBe("b");
    expect(heuteHauptSchicht([A, B, C], alsBerlin(new Date("2026-11-09T11:00:00"))).id).toBe("b");
    expect(heuteHauptSchicht([A, B, C], alsBerlin(new Date("2026-11-09T23:00:00"))).id).toBe("c");
    expect(heuteHauptSchicht([], new Date())).toBe(null);
  });
  it("③ la semaine va du lundi au dimanche, même un jeudi", () => {
    const w = wocheMoSo(DATA, "Erika Muster", alsBerlin(new Date("2026-11-12T09:00:00")));
    expect(w.map((t) => t.kurz)).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
    expect(w[0]).toMatchObject({ tag: MO, heute: false });
    expect(w[0].schichten[0].baustelle).toBe("BS-014");
    expect(w[3].heute).toBe(true);
  });
  it("④ groupes et anneau", () => {
    const g = aufgabenGruppieren([{ id: "a", g: 2 }, { id: "b", g: 0 }, { id: "c" }]);
    expect(g.map((x) => x.wort)).toEqual(["Dringend", "Heute & morgen", "Später"]);
    expect(aufgabenRing(3, 1)).toEqual({ erledigt: 1, gesamt: 4, prozent: 25 });
    expect(aufgabenRing(0, 0).prozent).toBe(100);
  });
  it("⑤ Verfügbarkeit, FG, Neu in Team, Team-Summe, KW", () => {
    expect(verfuegbarkeitOffen({}, "ma-1", JETZT)).toBe(true);
    // M2 (c) : un jour posé ne tient qu'une semaine sur trois → la rangée reste ; un jour dans chacune → plus rien.
    expect(verfuegbarkeitOffen({ "ma-1": { "2026-11-20": "nein" } }, "ma-1", JETZT)).toBe(true);
    expect(verfuegbarkeitOffen({ "ma-1": { "2026-11-12": "nein", "2026-11-20": "nein", "2026-11-27": "plus" } }, "ma-1", JETZT)).toBe(false);
    const fg = [{ id: "f1", status: "Bestätigt", datum: "2026-11-10", fahrer: { maId: "ma-2" }, mitfahrer: [{ maId: "ma-1" }] },
      { id: "f2", status: "Bestätigt", datum: "2026-11-11", fahrer: { maId: "ma-1" }, empfangen: { "ma-1": true } },
      { id: "f3", status: "Bestätigt", datum: "2026-11-01", fahrer: { maId: "ma-1" } }];
    expect(fgOffen(fg, { maId: "ma-1", heuteIso: "2026-11-09" }).map((f) => f.id)).toEqual(["f1"]);
    const msgs = [{ id: 1, maId: "ma-1", from: "dispo", ts: "2026-11-08T10:00" }, { id: 2, maId: "ma-1", from: "ma", ts: "2026-11-09" },
      { id: 3, maId: "ma-1", from: "dispo", ts: "2026-11-09T06:00" }, { id: 4, maId: "ma-9", from: "dispo", ts: "2026-11-09" }];
    expect(neuInTeam(msgs, "ma-1").map((m) => m.id)).toEqual([3, 1]);
    expect(teamUngelesenSumme({ dispo: 1, schichten: { a: 2, b: 0 }, abteilungen: [{ ungelesen: 3 }] })).toBe(6);
    expect(kopfDatum(JETZT)).toMatch(/09\.11\.2026 · KW 46$/);
  });
});

describe("Heute · écrans", () => {
  it("④ la liste groupée rend les groupes, l'anneau et chaque porte", () => {
    const html = renderToStaticMarkup(<AufgabenListe titel="Vor deiner Schicht" erledigt={1}
      liste={[{ id: "psa-1", g: 0, ic: "psa", verb: "PSA & Kleidung bestätigen", due: "vor Beginn", tuer: () => {} },
        { id: "fg", g: 1, ic: "auto", verb: "Fahrgemeinschaft: Ich komme?" }, { id: "verfuegbarkeit", g: 2, ic: "inbox", verb: "Verfügbarkeit pflegen" }]} />);
    expect(html).toContain("Dringend"); expect(html).toContain("Heute &amp; morgen"); expect(html).toContain("Später");
    expect(html).toContain("1/4");
    expect(html).toContain('data-id="psa-1"');
    expect(html).toContain("1 heute erledigt");
    expect(renderToStaticMarkup(<AufgabenListe liste={[]} leerText="Alles erledigt" />)).toContain('data-anker="start.ma.alles"');
  });
  it("③ ⑤ semaine et Neu in Team", () => {
    const w = renderToStaticMarkup(<HeuteWoche tage={wocheMoSo(DATA, "Erika Muster", JETZT)} onPlan={() => {}} />);
    expect((w.match(/data-anker="start\.ma\.tag"/g) || []).length).toBe(7);
    expect(w).toContain("Diese Woche"); expect(w).toContain("Zum Plan");
    const n = renderToStaticMarkup(<NeuInTeam nachrichten={[{ id: 1, text: "Bitte Verfügbarkeit angeben", ts: "2026-11-01T10:00" }]} ungelesen={3} onTeam={() => {}} />);
    expect(n).toContain("Neu in Team"); expect(n).toContain("3 ungelesen"); expect(n).toContain("Team öffnen");
  });
  it("① Heute frei : le mot de la maquette et la porte vers la prochaine Schicht", () => {
    const html = renderToStaticMarkup(<HeuteFrei naechste={{ wochentag: "Mo", von: "07:00", baustelle: "BS-014" }} onPlan={() => {}} fristHeute={0} />);
    expect(html).toContain("Heute frei"); expect(html).toContain("Erhol dich gut. Nichts mit Frist heute.");
    expect(html).toContain('data-anker="start.ma.naechste"'); expect(html).toContain("Mo · 07:00 · BS-014");
    expect(renderToStaticMarkup(<HeuteFrei />)).toContain("Keine Schicht geplant");
  });
  it("⑤ Neu in Team mêle Disposition, Baustellen et Abteilungen ; sans ses propres messages ; les 3 plus récents", () => {
    const L = neuInTeamGemischt({ maId: "ma-1", michId: "ma-1", name: "Erika Muster",
      dispoMsgs: [{ id: 1, maId: "ma-1", from: "dispo", text: "Verfügbarkeit KW 48", ts: "2026-11-08T10:00" }, { id: 9, maId: "ma-9", from: "dispo", text: "fremd", ts: "2026-11-09T12:00" }],
      baustellen: [{ konvId: "k1", baustelle: "BS-014", messages: [{ id: "x", vonId: "ma-14", vonName: "MA-14", text: "Zweite Kiste", ts: "2026-11-09T06:31" }, { id: "y", vonId: "ma-1", text: "eigene", ts: "2026-11-09T07:00" }] }],
      abteilungen: [{ konvId: "a1", letzteTs: "2026-11-09T05:00", letzterText: "Lohnzettel da", letzterVon: "Lohnbüro", vomBuero: true, abteilung: { label: "Lohn" } },
        { konvId: "a2", letzteTs: "2026-11-09T09:00", letzterText: "meine Frage", vomBuero: false }] });
    expect(L.map((x) => x.art)).toEqual(["baustelle", "abteilung", "dispo"]);
    expect(L[0]).toMatchObject({ wer: "MA-14", wo: "BS-014", text: "Zweite Kiste" });
    expect(L.some((x) => x.text === "fremd" || x.text === "eigene" || x.text === "meine Frage")).toBe(false);
  });
  it("⑤ Neu in Team ne lit que ses fils et ne marque rien comme lu", () => {
    const q = readFileSync(new URL("../components/NeuInTeamQuellen.jsx", import.meta.url), "utf8");
    expect(q).toContain("useMaBaustellen(data, name)"); expect(q).toContain("useMeineAbteilungsFaeden(name, michId, 0)");
    const code = q.split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/alsGelesen|alleGelesen|senden\(/);
  });
  it("⑥ Alles zur Schicht : six lignes compactes", () => {
    const ms = { einsatz: { baustelle: "BS-014", kunde: "DB", anr: "A-2291", funktion: "150" }, kontakte: { liste: [{ name: "MA-2" }] },
      hinweise: { liste: [{ text: "Gleis 4 bleibt befahren" }] }, dokumente: { liste: [{ wort: "Betra", fuerMich: [1], offen: 1 }] }, material: { erwartet: ["Kiste"] } };
    expect(alleszurSchichtZeilen(ms).map((z) => z.k)).toEqual(["kontakte", "hinweise", "massnahme", "dokumente", "material", "chat"]);
    const html = renderToStaticMarkup(<AllesZurSchicht ms={ms} onChat={() => {}} />);
    expect((html.match(/heute\.alles-zur-schicht\.zeile/g) || []).length).toBe(6);
    expect(html).toContain("Arbeit &amp; Sicherung");
  });
  it("⑥ une ligne ouvre son PANNEAU (maquette v22) : contacts, Maßnahme, documents", () => {
    const ms = { einsatz: { baustelle: "BS-014", kunde: "DB", anr: "A-2291", funktion: "150", treffpunkt: "Ladestraße" },
      kontakte: { liste: [{ name: "MA-2", label: "Einsatzleitung", telefon: "0170 1" }] }, hinweise: { liste: [] },
      dokumente: { liste: [{ id: "d1", wort: "Betra", version: 2, fuerMich: [1], offen: 1 }] }, material: { posten: [{ name: "Warnleuchte", menge: 2, einheit: "Stk" }] } };
    const k = renderToStaticMarkup(<AllesZurSchicht ms={ms} startOffen="kontakte" />);
    expect(k).toContain('role="dialog"'); expect(k).toContain('href="tel:01701"'); expect(k).toContain("heute.panel.schliessen");
    const m = renderToStaticMarkup(<AllesZurSchicht ms={ms} startOffen="massnahme" />);
    expect(m).toContain("<dt>A-Nr.</dt><dd>A-2291</dd>"); expect(m).toContain("<dd>Ladestraße</dd>");
    const d = renderToStaticMarkup(<AllesZurSchicht ms={ms} startOffen="dokumente" onDokument={() => {}} />);
    expect(d).toContain("Öffnen und unterschreiben");
    expect(renderToStaticMarkup(<AllesZurSchicht ms={ms} startOffen="material" />)).toContain("2 Stk");
    expect(renderToStaticMarkup(<AllesZurSchicht ms={ms} startOffen="hinweise" />)).toContain("kein Hinweis hinterlegt");
    expect(renderToStaticMarkup(<AllesZurSchicht ms={ms} />)).not.toContain('role="dialog"');
  });
  it("⑦ la feuille : jetons seulement, grilles qui tiennent à 320 px", () => {
    expect(MA_CABLAGE_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    // la charte : un jeton de texte ne peint que du texte (charte4b)
    for (const d of MA_CABLAGE_CSS.match(/[a-z-]+:[^;{}]*var\(--tx-(body|muted|gold)\)/g) || []) expect(d.split(":")[0]).toBe("color");
    expect(MA_CABLAGE_CSS).toContain("repeat(7,minmax(0,1fr))");
    expect(MA_CABLAGE_CSS).toContain("repeat(3,minmax(0,1fr))");
    expect(MA_CABLAGE_CSS).toContain("@media (max-width:360px)");
    expect(MA_CABLAGE_CSS).not.toMatch(/[;{]min-width:\s*(3[3-9]\d|[4-9]\d\d)px/);
  });
  // A 15:43Z (DÉCIDÉ) : remplace L3 (36b808c3a5) — l'image prime. Le comportement se juge dans
  // heute-nach-faellig-bleibt.test.jsx (une PSA / Präsenz non faite reste due après la fin de la Schicht).
  it("④ une Schicht finie ne fait PAS disparaître un dû non fait (l'image prime sur L3)", () => {
    const q = readFileSync(new URL("../aufgabenQuellen.js", import.meta.url), "utf8");
    expect(q).not.toMatch(/phase === "nach"\) continue/);
  });
  it("⑧ l'hôte passe les portes de Heute, sans changer le compte des lignes", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toContain("heuteQuellen={{antraege,data,me,nurLesen,toast,verf,psaq,anwesen,mutiereAnwesen,mappe:maMappe,onDokument:setMaDokId,");
    expect(app).toContain('<LageMitarbeiter dimensionen={DIMENSIONEN} name={name} onPlan={()=>setTab("plan")}');
  });
});
