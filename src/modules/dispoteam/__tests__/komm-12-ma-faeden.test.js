// 09.11 · KOMM-12 — le propriétaire : « liste de tous les Mitarbeiter dans Team côté Dispo, écrire à n'importe quel Mitarbeiter ;
// Neue Nachricht montre n'importe quel Mitarbeiter ; le Baustelle-Chat intégré dans Team ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maFaden, maFaedenListe, maNachricht, maGelesen, maSuche, maIdAus, maZeilenId, erlaubteThemen } from "../komm/maFaeden.js";
import { chatZeilen } from "../komm/kommAnsicht.js";
const lies = (r) => readFileSync(new URL(r, import.meta.url), "utf8");

const MSGS = [
  { id: "1", maId: "a", from: "ma", topic: "allgemein", text: "Hallo", ts: "2026-11-09T08:00:00Z", rd: false },
  { id: "2", maId: "a", from: "dispo", topic: "lohn", text: "Lohn", ts: "2026-11-09T09:00:00Z", rd: true },
  { id: "3", maId: "b", from: "ma", topic: "problem", text: "Panne", ts: "2026-11-09T07:00:00Z", rd: false },
];
const MAS = [{ id: "a", name: "Anna" }, { id: "b", name: "Bert" }, { id: "c", name: "Cem" }];

describe("KOMM-12 · fils Dispo ↔ Mitarbeiter (pur)", () => {
  it("les thèmes du profil bornent le fil ; [] = rien, absent = tous", () => {
    expect(maFaden(MSGS, "a", ["allgemein"]).map((m) => m.id)).toEqual(["1"]);
    expect(maFaden(MSGS, "a", undefined).map((m) => m.id)).toEqual(["1", "2"]);
    expect(maFaden(MSGS, "a", [])).toEqual([]);
    expect(erlaubteThemen([])).toEqual([]);
  });
  it("une ligne par Mitarbeiter qui a un message visible, avec le dernier et les non-lus", () => {
    const l = maFaedenListe(MAS, MSGS, ["allgemein", "problem"]);
    expect(l.map((x) => [x.ma.name, x.letzte.id, x.u])).toEqual([["Anna", "1", 1], ["Bert", "3", 1]]);
  });
  it("le message part à la forme exacte de MsgsView", () => {
    const m = maNachricht({ ma: MAS[2], text: "Hi", topic: "allgemein", von: "Lea", id: "x", jetzt: new Date("2026-11-09T10:00:00Z") });
    expect(m).toEqual({ id: "x", maId: "c", name: "Cem", from: "dispo", von: "Lea", topic: "allgemein", text: "Hi", ts: "2026-11-09T10:00:00.000Z", rd: true, rm: false });
  });
  it("lire : seuls les messages du Mitarbeiter, des thèmes permis ; rien ne change → même liste", () => {
    const n = maGelesen(MSGS, "a", ["allgemein"]);
    expect(n.find((m) => m.id === "1").rd).toBe(true);
    expect(maGelesen(n, "a", ["allgemein"])).toBe(n);
    expect(maGelesen(MSGS, "b", ["allgemein"])).toBe(MSGS);   // thème « problem » non permis : pas lu
  });
  it("recherche triée, ids de ligne", () => {
    expect(maSuche(MAS, "e").map((m) => m.name)).toEqual(["Bert", "Cem"]);
    expect(maIdAus(maZeilenId("a"))).toBe("a");
    expect(maIdAus("dm:x")).toBe("");
  });
  it("chatZeilen : les fils MA sont des lignes « ma: » (hors filtre Gruppen)", () => {
    const z = chatZeilen({ maFaeden: maFaedenListe(MAS, MSGS), jetzt: Date.parse("2026-11-09T12:00:00Z") });
    expect(z.filter((x) => x.art === "ma").map((x) => x.id)).toEqual(["ma:a", "ma:b"]);
    expect(chatZeilen({ maFaeden: maFaedenListe(MAS, MSGS), filter: "gruppen" }).some((x) => x.art === "ma")).toBe(false);
  });
});

describe("KOMM-12 · câblage", () => {
  const s = lies("../komm/KommTeam.jsx");
  it("Neuer Chat liste tous les Mitarbeiter et ouvre leur fil dans Team", () => {
    expect(s).toContain("<NeuMitarbeiter mitarbeiter={maVerz} onWahl={(m) => oeffnen(maZeilenId(m.id))} />");
    expect(s).toContain("ma={maOffen} msgs={msgs} setMsgs={setMsgs} themen={themen}");
  });
  it("le fil de chantier s'ouvre DANS Team (DispoFaden), plus d'aller vers l'ancien écran quand le fil est connu", () => {
    expect(s).toContain('data-anker="team.baustelle.faden"');
    expect(s).toMatch(/String\(id\)\.startsWith\("bs:"\) && bsFaeden\.some/);
  });
  it("l'hôte donne les msgs et les thèmes du profil (aucun droit neuf)", () => {
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain("msgs={Array.isArray(props.msgs)?props.msgs:null} setMsgs={props.setMsgs||null} themen={topics}");
    const f = lies("../komm/MaFaden.jsx");
    expect(f).toContain("mitteilungNotif(ma.id,");
    expect(f).toContain("const kann = !nurLesen && !!setMsgs && erlaubt.length > 0;");
  });
});

describe("KOMM-12 · Aktionen d'un Mitarbeiter (« bien plus que Schulung »)", () => {
  it("gestes rapides : écrire, appeler, et ses écrans de prod — seulement ceux que le profil a déjà (allow)", async () => {
    const { SCHNELL } = await import("../komm/postfachAktionen.js");
    expect(SCHNELL.map(([v]) => v)).toEqual(["plan", "abwesenheiten", "stamm", "ln", "dokumente", "schulungen"]);
    const f = lies("../komm/PostfachAktionen.jsx");
    expect(f).toContain("SCHNELL.filter(([v]) => Array.isArray(ansichten) && ansichten.includes(v))");
    expect(f).toContain('data-anker="team.akte.schreiben"');
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain("themen={topics} ansichten={allow}");
    const s = lies("../komm/KommTeam.jsx");
    expect(s).toContain("onAktionen={nurLesen ? null : () => setMaAkte(maOffen)}");
  });
});
