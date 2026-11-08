// ============================================================
//  06.11.2026 · DISPO-TEAM — KORREKTUR DER PARTIE 1 (Relecture der
//  Koordination : B1, M1–M5, m1–m9). Rot auf 66817c1c6, grün hier.
//  Alle Namen und Adressen sind ERFUNDEN (example.test).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { nameAusEmail, dispoVorname, dispoName, unterzeichnerName, nameSauber, FUNKTIONS_ADRESSEN } from "../../../lib/roles.js";
import { dispoIch, vonNameAnzeige } from "../../chat/logic.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import DispoTeamKopf from "../components/DispoTeamKopf.jsx";
import { empfehlungAlsAufgabe, dmGlocke, suchePasst, teamListe, teamGruppen, gruppenFiltern, anzeigeName } from "../logic.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const sichtbar = (h) => [h.replace(/<[^>]*>/g, " "), ...[...h.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)].map((x) => x[1])].join(" ");

describe("B1 · dispoVorname rend jamais un rôle ni une adresse de fonction", () => {
  it("verwaltung@, teamleiter@, lohn@, dispo@, master@ → « » ; anna.meier@ → « Anna »", () => {
    for (const a of ["verwaltung@example.test", "teamleiter@example.test", "lohn@example.test", "dispo@example.test",
      "master@example.test", "info@example.test", "Geschaeftsfuehrung@example.test", "einsatzleitung@example.test"])
      expect(dispoVorname(a, {}), a).toBe("");
    expect(dispoVorname("anna.meier@example.test", {})).toBe("Anna");
    expect(FUNKTIONS_ADRESSEN).toContain("buero");
    expect(unterzeichnerName("verwaltung@example.test", {})).toBe("");
  });
});

describe("M5 · un nom qui contient @ est vide (nameSauber)", () => {
  it("dispoIch, dispoName, dispoVorname, unterzeichnerName", () => {
    const P = { "a.b@example.test": { email: "a.b@example.test", name: "a.b@example.test" } };
    expect(nameSauber("x@y")).toBe("");
    expect(nameSauber(42)).toBe("");
    expect(dispoIch("a.b@example.test", P).name).toBe("A. B.");
    expect(dispoName("a.b@example.test", P)).toBe("A. B.");
    expect(dispoVorname("anna.meier@example.test", { "anna.meier@example.test": { name: "anna.meier@example.test" } })).toBe("Anna");
    expect(unterzeichnerName("a.b@example.test", P)).toBe("A. B.");
  });
});

describe("M1 · Empfehlung → Aufgabe : nie eine Adresse, auch aus einem alten fromName", () => {
  it("fromName = Adresse (vor dem 06.11 geschrieben)", () => {
    const m = { id: "e1", art: "empfehlung", titel: "T", text: "x", from: "anna.meier@example.test", fromName: "anna.meier@example.test" };
    const t = empfehlungAlsAufgabe(m, { drole: "einsatzleiter" });
    expect(t.beschreibung).toContain("Empfehlung von Anna Meier");
    expect(JSON.stringify(t)).not.toContain("@");
  });
});

describe("M2 · alte Chat-Nachrichten mit vonName = Adresse", () => {
  it("vonNameAnzeige liest das Verzeichnis, sonst die Kette — nie die Adresse ; die Blase und der Verlauf nutzen sie", () => {
    expect(vonNameAnzeige("nina.brandt@example.test")).toBe("Nina Brandt");
    expect(vonNameAnzeige("nina.brandt@example.test", { "nina.brandt@example.test": { name: "Nina B." } })).toBe("Nina B.");
    expect(vonNameAnzeige("Hans Muster")).toBe("Hans Muster");
    const blase = fs.readFileSync("src/modules/chat/components/DispoChatFaeden.jsx", "utf8");
    expect(blase).toContain("{vonNameAnzeige(m.vonName)}");
    const repo = fs.readFileSync("src/modules/chat/repository.js", "utf8");
    expect(repo.match(/akteur: \(alt\.vonName && alt\.vonName !== "—"\) \? \(vonNameAnzeige\(alt\.vonName\)/g) || []).toHaveLength(2);
  });
});

describe("M3 · gelöschte oder deaktivierte Zugänge : nicht im Team, Faden nur lesbar (« Ehemalige »)", () => {
  const P = {
    a: { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter" },
    b: { email: "alt.weg@example.test", name: "Alt Weg", drole: "verwaltung" },
    c: { email: "nie.da@example.test", name: "Nie Da", drole: "verwaltung" },
    d: { email: "bleibt@example.test", name: "Bleibt Hier", drole: "verwaltung" },
  };
  const ICH = { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter" };
  const MSGS = [{ id: "m1", from: "alt.weg@example.test", to: ["ida@example.test"], text: "letzte Worte", ts: "2026-11-05T10:00:00Z", readBy: [] }];
  const KONTEN = [{ email: "ida@example.test", aktiv: true }, { email: "bleibt@example.test", aktiv: true }, { email: "alt.weg@example.test", aktiv: false }];
  it("teamGruppen mit Konten", () => {
    const g = teamGruppen({ team: teamListe({ dispoProfiles: P, ich: ICH.email }), msgs: MSGS, ich: ICH, konten: KONTEN });
    expect(g.team.map((k) => k.email)).toEqual(["bleibt@example.test"]);
    expect(g.gespraeche).toHaveLength(0);
    expect(g.ehemalige.map((k) => k.email)).toEqual(["alt.weg@example.test"]);
    expect(g.zahlTeam).toBe(1);
    expect(gruppenFiltern(g, "alt").ehemalige).toHaveLength(1);
    // ohne Lesung : das Verzeichnis wie bisher
    const ohne = teamGruppen({ team: teamListe({ dispoProfiles: P, ich: ICH.email }), msgs: MSGS, ich: ICH, konten: null });
    expect(ohne.zahlTeam).toBe(3);
  });
  it("das Fenster : Gruppe « Ehemalige », nur lesen (kein Senden)", () => {
    const h = mal(<DispoTeamPanel ich={ICH} dispoProfiles={P} dispoMsgs={MSGS} praesenz={{}} konten={KONTEN} start="alt.weg@example.test" onListe={() => {}} onClose={() => {}} />);
    expect(h).toContain('data-anker="dispoteam.gruppe.ehemalige"');
    expect(h).toContain('data-anker="dispoteam.nur-lesen"');
    expect(h).not.toContain('data-anker="dispoteam.senden"');
    expect(h).toContain("1 im Team");
    expect(h).not.toContain('data-anker="dispoteam.kollege.nie.da@example.test"');
  });
});

describe("M4 · die Glocke nennt nie nur eine Initiale", () => {
  it("« Neue Nachricht von P. Nom »", () => {
    expect(dmGlocke({ id: "x", from: "p.nom@example.test", fromName: "P. Nom" }, "k").titel).toBe("Neue Nachricht von P. Nom");
    expect(dmGlocke({ id: "x", from: "p.nom@example.test", fromName: "p.nom@example.test" }, "k").titel).toBe("Neue Nachricht von P. Nom");
    expect(dmGlocke({ id: "x", from: "anna.meier@example.test", fromName: "Anna Meier" }, "k").titel).toBe("Neue Nachricht von Anna Meier");   // 06.11 (P2C MJ1) : der VOLLE Name
  });
});

describe("m1 · ohne Namen fällt das Fenster auf das Profil zurück, nicht auf « Kollege »", () => {
  it("7@ in verwaltung → « Verwaltung »", () => {
    const P = { a: { email: "ida@example.test", name: "Ida", drole: "einsatzleiter" }, b: { email: "7@example.test", name: "", drole: "verwaltung" } };
    const h = mal(<DispoTeamPanel ich={{ email: "ida@example.test", name: "Ida", drole: "einsatzleiter" }} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} onListe={() => {}} onClose={() => {}} />);
    expect(h).toMatch(/dt-zeile-name">Verwaltung</);
    expect(sichtbar(h)).not.toContain("@");
  });
});

describe("m2 · ß = ss in der Suche", () => {
  it("« strauss » findet « Strauß »", () => {
    expect(suchePasst({ name: "Gerd Strauß", drole: "lohn" }, "strauss")).toBe(true);
    expect(anzeigeName({ name: "", email: "gerd.strauß@example.test" })).toBe("Gerd Strauß");
  });
});

describe("m3 · nameAusEmail, Grenzfälle", () => {
  it("o'brien, +tag, ß, NFC, keine Zeichenkette", () => {
    expect(nameAusEmail("o'brien@example.test")).toBe("O'Brien");
    expect(nameAusEmail("anna+test@example.test")).toBe("Anna");
    expect(nameAusEmail("ß@example.test")).toBe("ß");
    expect(nameAusEmail("josé@example.test")).toBe("José");
    expect(nameAusEmail({})).toBe("");
    expect(nameAusEmail(["a@b"])).toBe("");
  });
});

describe("m5 · die Pastille zählt nur, was das Fenster zeigt", () => {
  it("ein Absender außerhalb des Verzeichnisses bringt keinen Zähler", () => {
    const P = { a: { email: "ida@example.test", name: "Ida", drole: "einsatzleiter" } };
    const fremd = [{ id: "z", from: "unbekannt@example.test", to: ["ida@example.test"], text: "?", ts: "2026-11-06T10:00:00Z", readBy: [] }];
    const h = mal(<DispoTeamKopf account={{ id: "k", email: "ida@example.test" }} drole="einsatzleiter" dispoProfiles={P} dispoMsgs={fremd} />);
    expect(h).not.toContain("nbell-badge");
  });
});

describe("m9 · Lesbarkeit", () => {
  it("die Zeile rollt in den Blick ; Zeiten und Profilköpfe im Token --tx-body ; Punkt an der ersten Zeile", () => {
    const src = fs.readFileSync("src/modules/dispoteam/components/DispoTeamPanel.jsx", "utf8");
    expect(src).toContain('scrollIntoView({ block: "nearest" })');
    const css = fs.readFileSync("src/styles/dispoTeam.js", "utf8");
    expect(css).toMatch(/\.dt-zeile-zeit\{[^}]*color:var\(--tx-body\)/);
    expect(css).toMatch(/\.dt-profil-t\{[^}]*color:var\(--tx-body\)/);
    expect(css).toMatch(/\.dt-offline\{[^}]*align-items:flex-start/);
  });
});

describe("Verweis ohne geladene Daten", () => {
  it("der Knopf « Verweis » fehlt, wenn data fehlt und kein Cache da ist", () => {
    const P = { a: { email: "ida@example.test", name: "Ida", drole: "teamleiter" }, b: { email: "eva@example.test", name: "Eva", drole: "verwaltung" } };
    const ICH = { email: "ida@example.test", name: "Ida", drole: "teamleiter" };
    const ohne = mal(<DispoTeamPanel ich={ICH} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} start="eva@example.test" onListe={() => {}} onClose={() => {}} />);
    expect(ohne).not.toContain('data-anker="dispoteam.art.verweis"');
    expect(ohne).toContain('data-anker="dispoteam.art.frage"');
    const mit = mal(<DispoTeamPanel ich={ICH} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} konten={null} start="eva@example.test" data={{ weeks: [], stammdaten: { mitarbeiter: [] } }} onListe={() => {}} onClose={() => {}} />);
    expect(mit).toContain('data-anker="dispoteam.art.verweis"');
  });
});
