// 08.11.2026 · KOMM-DESIGN-3 — les rubriques de Team (Mitteilungen, Postfach, Anträge), l'épinglé et les Termine.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { mitteilungZeile, mitteilungenFiltern, mitteilungenDesFadens, postZeile, antragZeile, antragPasst } from "../komm/kommRubriken.js";
import { terminAnzeige, GRUPPE_ANHANG_SERVER } from "../kommServer.js";
import { chatZeilen, FIX } from "../komm/kommAnsicht.js";

const JETZT = new Date(2026, 10, 12, 10, 0).getTime();
const iso = (h, m, tage = 0) => new Date(2026, 10, 12 - tage, h, m).toISOString();

describe("komm-rubriken · lecture", () => {
  it("Mitteilung : expéditeur, étiquettes, non lu ; les filtres de la maquette", () => {
    const z = mitteilungZeile({ id: "n1", titel: "MA-1 · Dispo", text: "Empfehlung: Akkus", created_at: iso(9, 31), gelesen_am: null,
      daten: { von: "MA-1", art: "empfehlung", erwaehnt: true } }, JETZT);
    expect(z).toMatchObject({ wer: "MA-1", ini: "M1", tm: "09:31", tags: "Empfehlung · Erwähnt", ungelesen: true });
    const gelesen = mitteilungZeile({ id: "n2", titel: "MA-5 · Lager", text: "x", created_at: iso(8, 0, 1), gelesen_am: iso(8, 1, 1) }, JETZT);
    expect(mitteilungenFiltern([z, gelesen], "ungelesen").map((x) => x.id)).toEqual(["n1"]);
    expect(mitteilungenFiltern([z, gelesen], "erwaehnt").map((x) => x.id)).toEqual(["n1"]);
  });
  it("Mitteilung : l'emoji de tête 🎤 / 📊 devient l'icône de la maquette (pvIcon), le texte reste", () => {
    const sprach = mitteilungZeile({ id: "n3", titel: "MA-2 · Dispo", text: "🎤 0:14", created_at: iso(9, 20) }, JETZT);
    expect(sprach).toMatchObject({ pvIc: "mic", pv: "0:14" });
    const umfrage = mitteilungZeile({ id: "n4", titel: "MA-2 · Dispo", text: "📊 Umfrage: Wann?", created_at: iso(8, 30) }, JETZT);
    expect(umfrage).toMatchObject({ pvIc: "poll", pv: "Umfrage: Wann?", aufgabe: true });
    expect(mitteilungZeile({ id: "n5", titel: "x", text: "Hallo 🎤", created_at: iso(8, 0) }, JETZT)).toMatchObject({ pvIc: null, pv: "Hallo 🎤" });
  });
  it("Mitteilungen d'un fil : ouvrir le fil lit ses Mitteilungen non lues (palette : cloche 10 → 9 à l'ouverture de Alle)", () => {
    const L = [{ id: "a", gelesen_am: null, daten: { chat: "alle" } }, { id: "b", gelesen_am: "x", daten: { chat: "alle" } },
      { id: "c", gelesen_am: null, daten: { chat: "team" } }, { id: "d", gelesen_am: null }];
    expect(mitteilungenDesFadens(L, "alle")).toEqual(["a"]);
    expect(mitteilungenDesFadens(L, "")).toEqual([]);
    expect(mitteilungenDesFadens(null, "alle")).toEqual([]);
  });
  it("Postfach : l'Abteilung, son sigle, le dernier mot", () => {
    const z = postZeile({ konvId: "k", abteilung: { label: "LN-Management" }, letzteTs: iso(16, 30, 1), letzterVon: "MA-21", letzterText: "abgelehnt", ungelesen: 2 }, JETZT);
    expect(z).toMatchObject({ titel: "LN-Management", kuerzel: "LN", tm: "Gestern", pv: "MA-21: abgelehnt", u: 2 });
  });
  it("Anträge : filtres Zu entscheiden / Wartet / Erledigt, comme la maquette (6 · 1 · 3)", () => {
    const A = [["eingereicht", "urlaub"], ["eingereicht", "krank"], ["eingereicht", "krank"], ["pruefung", "tausch"], ["beantragt", "vorschuss"], ["eingereicht", "gespraech"],
      ["kollege", "tausch"], ["genehmigt", "urlaub"], ["abgelehnt", "sonst"], ["genehmigt", "urlaub"]].map(([status, typ], i) => ({ id: "a" + i, status, typ }));
    expect(["todo", "offen", "zu", "alle"].map((f) => A.filter((a) => antragPasst(a, f)).length)).toEqual([6, 1, 3, 10]);
    const z = antragZeile({ id: "a", name: "MA-17", typ: "urlaub", status: "eingereicht", erstellt: iso(6, 58), von: "2026-12-23", bis: "2027-01-02" }, JETZT);
    expect(z).toMatchObject({ titel: "MA-17 · Urlaub / Abwesenheit", tm: "Heute 06:58", pv: "Mi., 23.12.2026 – Sa., 02.01.2027", status: { l: "offen", k: "or" } });
  });
  it("Termin : la pastille et la ligne", () => {
    expect(terminAnzeige({ beginn: new Date(2026, 10, 14, 7, 0).toISOString(), ort: "Halle 1", zusagen: 3 }))
      .toEqual({ monat: "NOV", tag: "14", zeile: "Sa., 14. Nov. · 07:00 Uhr · Halle 1", zusagen: "3 Zusagen" });
    expect(terminAnzeige({ beginn: "kaputt" })).toBeNull();
  });
  // HOTFIX 09.11 (décision de Proprietaire, via A) : les côtés Dispo puis Mitarbeiter, jamais mélangés ; « Eingänge von Mitarbeitern »
  //  (flux d'avis automatiques) n'est plus une ligne de chat — ce banc figeait l'ancien rendu, il dit le nouveau.
  it("D10 : Ganzes Team du côté Dispo ; Alle et Schwarzes Brett épinglés du côté Mitarbeiter ; plus de ligne Eingänge ; Archiv Showroom sous « Archiviert »", () => {
    const z = chatZeilen({ brett: [{ titel: "Unterweisung", von: "MA-1", ts: iso(7, 30) }], eingaenge: [{ art: "urlaub", wer: "MA-17", ts: iso(6, 58) }], jetzt: JETZT, archiv: false });
    expect(z.map((x) => x.id)).toEqual([FIX.team, FIX.alle, FIX.brett]);
    expect(z.map((x) => x.seite)).toEqual(["dispo", "ma", "ma"]);
    expect(z[2].pv).toBe("Aushang: Unterweisung");
    expect(chatZeilen({ jetzt: JETZT, archiv: true }).map((x) => x.id)).toEqual([FIX.archiv]);
  });
});

describe("komm-rubriken · ce qui n'existe pas au serveur", () => {
  it("pièce jointe dans un groupe : drapeau fermé (240500 non livré), aucun envoi", () => {
    expect(GRUPPE_ANHANG_SERVER).toBe(false);
    const src = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(src).toMatch(/if \(istGruppe && !GRUPPE_ANHANG_SERVER\) \{ if \(toast\) toast\(tt\("Anhänge in Gruppen kommen bald\."\), "info"\); return; \}/);
  });
  it("les RPC branchées sont celles posées en staging (noms exacts)", () => {
    const src = readFileSync("src/modules/dispoteam/kommServer.js", "utf8");
    for (const n of ["dispo_chat_angeheftet_lesen", "dispo_gruppe_anheften", "dispo_nachricht_anheften", "dispo_chat_termine_lesen", "dispo_chat_termin_zusagen"]) {
      expect(src).toContain('"' + n + '"');
      expect(readFileSync("supabase/migrations/" + (n.includes("termin") ? "20261108240400_team_dispo_umfragen_termine.sql" : "20261108240000_team_dispo_anheften.sql"), "utf8")).toContain("function public." + n + "(");
    }
  });
  it("D7 (MJ2) : la brute de maquette (TeamAppRoh) est retirée — aucun fichier roh/ sous src/, aucun import ne la cite", () => {
    const tous = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? tous(d + "/" + e.name) : [d + "/" + e.name]));
    const fichiers = tous("src");
    expect(fichiers.filter((f) => /\/roh\//.test(f))).toEqual([]);
    expect(fichiers.filter((f) => /\.(jsx?|mjs)$/.test(f) && !/__tests__/.test(f)
      && /TeamAppRoh|from\s+["'][^"']*\/roh\/|import\(\s*["'][^"']*\/roh\//.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});
