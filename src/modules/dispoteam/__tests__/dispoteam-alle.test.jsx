// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE GANZE DISPOSITION, NICHT NUR WER ONLINE IST.
//  Inhaber (06.11) : « pour l'instant ça ne prend que ceux qui sont online…
//  améliore le concept ». Rot auf c8c924263 (das Fenster warf das Offline
//  weg, ausser bei Ungelesenem), grün mit den drei Gruppen.
//  Alle Namen und Adressen sind ERFUNDEN (example.test).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import { teamListe, teamGruppen, schnellwahl, leerTitel, offlineHinweis, suchePasst, nachrichtVorschau } from "../logic.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const ICH = { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter", kontoId: "k-ida" };
const PROFILE = {
  ida: { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter", id: "k-ida" },
  olaf: { email: "olaf@example.test", name: "Olaf Online", drole: "verwaltung", id: "k-olaf" },
  fred: { email: "fred@example.test", name: "Fred Faden", drole: "verwaltung", id: "k-fred" },
  tina: { email: "tina@example.test", name: "Tina Team", drole: "einsatzleiter", id: "k-tina" },
  zoe: { email: "zoe@example.test", name: "Zoë Zürn", drole: "verwaltung", id: "k-zoe" },
};
const T = (min) => new Date(Date.UTC(2026, 10, 6, 8, min)).toISOString();
const PRAESENZ = {
  personen: [
    { email: "olaf@example.test", name: "Olaf Online", kontoId: "k-olaf", seit: T(0) },
    { email: "", name: "Nora Namenlos", kontoId: "k-nora", seit: T(1) },
  ],
  zuletzt: { "tina@example.test": Date.parse(T(5)) },
};
const MSGS = [
  { id: "m1", from: "fred@example.test", fromId: "k-fred", to: ["ida@example.test"], toIds: ["k-ida"], text: "Hallo   Ida\nzweite Zeile", ts: T(10), readBy: [] },
  { id: "m2", from: "ida@example.test", fromId: "k-ida", to: ["zoe@example.test"], text: "", dateiId: "d1", dateiName: "plan.pdf", ts: T(20), readBy: [] },
  // Ein Faden zwischen zwei ANDEREN : nicht meiner — Olaf bleibt « Online », Tina « Team ».
  { id: "m4", from: "olaf@example.test", to: ["tina@example.test"], text: "unter uns", ts: T(40), readBy: [] },
  // Ein Mitarbeiter (nicht Disposition) — er erscheint NIE.
  { id: "m3", from: "max.mitarbeiter@example.test", to: ["ida@example.test"], text: "Frage", ts: T(30), readBy: [] },
];
const gruppen = (suche = "") => teamGruppen({
  team: teamListe({ dispoProfiles: PROFILE, praesenz: PRAESENZ, ich: ICH.email }), msgs: MSGS, ich: ICH, suche,
});
const mails = (l) => l.map((k) => k.email || k.kennung);

describe("Dispo-Team · alle aus der Disposition, in drei Gruppen", () => {
  it("ein Offline ohne Faden steht unter « Team »", () => {
    expect(mails(gruppen().team)).toContain("tina@example.test");
  });

  it("ein Faden sortiert vor einem Online ohne Faden ; Fäden neueste zuerst", () => {
    const g = gruppen();
    expect(mails(g.gespraeche)).toEqual(["zoe@example.test", "fred@example.test"]);
    expect(mails(g.online)).toEqual(["olaf@example.test", "konto:k-nora"]);
    const reihe = mails([...g.gespraeche, ...g.online, ...g.team]);
    expect(reihe.indexOf("fred@example.test")).toBeLessThan(reihe.indexOf("olaf@example.test"));
  });

  it("die Vorschau : eine Zeile, « Du » bei mir, « Datei » / « Empfehlung » nach Art", () => {
    const g = gruppen();
    const fred = g.gespraeche.find((k) => k.email === "fred@example.test").letzte;
    expect(fred).toMatchObject({ mein: false, art: "", inhalt: "Hallo Ida zweite Zeile" });
    const zoe = g.gespraeche.find((k) => k.email === "zoe@example.test").letzte;
    expect(zoe).toMatchObject({ mein: true, art: "Datei", inhalt: "plan.pdf" });
    expect(nachrichtVorschau({ art: "empfehlung", titel: "Tor 3", text: "x", from: "a@example.test" }, ICH).art).toBe("Empfehlung");
  });

  it("die Suche filtert nach Name oder Profil, ohne Groß/klein und Akzente", () => {
    const g = gruppen("ZOE");
    expect(mails([...g.gespraeche, ...g.online, ...g.team])).toEqual(["zoe@example.test"]);
    expect(gruppen("zurn").treffer).toBe(1);
    expect(suchePasst({ name: "X", drole: "verwaltung" }, "verw")).toBe(true);
    expect(gruppen("niemand-so").treffer).toBe(0);
  });

  it("die Kopfzahl : N online · M im Team (ohne mich)", () => {
    const g = gruppen("zoe");
    expect(g.zahlOnline).toBe(2);
    expect(g.zahlTeam).toBe(5);   // olaf, nora (ohne Adresse), fred, tina, zoe — ohne ida
  });

  it("nie ein Mitarbeiter, nie ich", () => {
    const alle = mails([...gruppen().gespraeche, ...gruppen().online, ...gruppen().team]);
    expect(alle).not.toContain("max.mitarbeiter@example.test");
    expect(alle).not.toContain("ida@example.test");
  });

  it("leeres Gespräch : bis zu 4 Abkürzungen (Fäden, Online, Rest), Titel nicht still", () => {
    expect(mails(schnellwahl(gruppen()))).toEqual(["zoe@example.test", "fred@example.test", "olaf@example.test", "tina@example.test"]);
    expect(leerTitel(3)).toBe("Mit wem möchtest du sprechen?");
    expect(leerTitel(0)).toBe("Gerade ist es still im Team");
    expect(offlineHinweis({ email: "tina@example.test", name: "Tina Team", online: false })).toContain("Tina Team ist gerade offline");
    expect(offlineHinweis({ email: "olaf@example.test", online: true })).toBeNull();
  });
});

describe("Dispo-Team · das Fenster malt alle", () => {
  const html = (p = {}) => mal(<DispoTeamPanel ich={ICH} dispoProfiles={PROFILE} dispoMsgs={MSGS} praesenz={PRAESENZ} onListe={() => {}} onClose={() => {}} {...p} />);

  it("drei Gruppen mit Anker, Suche, Kopf « N online · M im Team »", () => {
    const h = html();
    for (const a of ["dispoteam.suche", "dispoteam.gruppe.gespraeche", "dispoteam.gruppe.online", "dispoteam.gruppe.team"])
      expect(h).toContain('data-anker="' + a + '"');
    expect(h).toContain('data-anker="dispoteam.kollege.tina@example.test"');
    expect(h).toContain("2 online · 5 im Team");
    expect(h).toContain("Du: Datei: plan.pdf");
    expect(h).not.toContain("max.mitarbeiter");
    expect(h).not.toContain('data-anker="dispoteam.kollege.ida@example.test"');
  });

  it("ohne Adresse sichtbar, aber nicht anklickbar", () => {
    const h = html();
    const zeile = h.match(/<button[^>]*data-anker="dispoteam\.kollege\.konto:k-nora"[^>]*>/);
    expect(zeile).not.toBeNull();
    expect(zeile[0]).toContain("disabled");
  });

  it("leer rechts : « Mit wem möchtest du sprechen? », auch wenn niemand online ist", () => {
    const h = mal(<DispoTeamPanel ich={ICH} dispoProfiles={PROFILE} dispoMsgs={[]} praesenz={{}} onListe={() => {}} onClose={() => {}} />);
    expect(h).toContain("Mit wem möchtest du sprechen?");
    expect(h).not.toContain("Gerade ist es still im Team");
    expect((h.match(/class="dt-schnell-k"/g) || []).length).toBe(4);
  });

  it("an einen Offline schreiben : der Hinweis in der Eingabe", () => {
    const h = html({ start: "tina@example.test" });
    expect(h).toContain("Tina Team ist gerade offline — die Nachricht wartet beim nächsten Öffnen");
    expect(h).toContain('data-anker="dispoteam.senden"');
  });
});

// 06.11.2026 · Inhaber : « qu'on ne voie plus les e-mails ; tous ceux de la Dispo doivent avoir au moins un prénom ».
import { nameAusEmail, dispoName, dispoVorname } from "../../../lib/roles.js";
import { dispoIch } from "../../chat/logic.js";
import DispoTeamLeiste from "../components/DispoTeamLeiste.jsx";

describe("Dispo-Team · nie eine Adresse als Name", () => {
  it("nameAusEmail : acht Formen", () => {
    expect(nameAusEmail("anna.meier@example.test")).toBe("Anna Meier");
    expect(nameAusEmail("p.nom@example.test")).toBe("P. Nom");
    expect(nameAusEmail("bertram@example.test")).toBe("Bertram");
    expect(nameAusEmail("jean-paul.dupont@example.test")).toBe("Jean-Paul Dupont");
    expect(nameAusEmail("ANNA.MEIER2@example.test")).toBe("Anna Meier");
    expect(nameAusEmail("max_mustermann@example.test")).toBe("Max Mustermann");
    expect(nameAusEmail("zoë.zürn@example.test")).toBe("Zoë Zürn");
    expect(nameAusEmail("dispo+1@example.test")).toBe("Dispo");
    expect(nameAusEmail("1234@example.test")).toBe("");
    expect(nameAusEmail("")).toBe("");
    expect(nameAusEmail(null)).toBe("");
  });

  it("dispoName : Name → aus der Adresse → Profil → « Kollege » ; dispoVorname : nur ein ganzes Wort", () => {
    const P = { "anna.meier@example.test": { email: "anna.meier@example.test", name: "", drole: "verwaltung" } };
    expect(dispoName("anna.meier@example.test", P)).toBe("Anna Meier");
    expect(dispoName("1234@example.test", { "1234@example.test": { drole: "verwaltung" } })).not.toContain("@");
    expect(dispoName("", {})).toBe("Kollege");
    expect(dispoVorname("anna.meier@example.test", P)).toBe("Anna");
    expect(dispoVorname("p.nom@example.test", {})).toBe("");
    expect(dispoIch("anna.meier@example.test", P).name).toBe("Anna Meier");
  });

  it("ohne Namen im Register : kein « @ » im sichtbaren Text des Fensters", () => {
    const P = {
      a: { email: "ida@example.test", name: "", drole: "einsatzleiter", id: "k-ida" },
      b: { email: "olga.ohne@example.test", name: "", drole: "verwaltung", id: "k-olga" },
      c: { email: "x.y@example.test", name: "", drole: "verwaltung", id: "k-xy" },
      d: { email: "7@example.test", name: "", drole: "verwaltung", id: "k-7" },
    };
    const PR = { personen: [{ email: "olga.ohne@example.test", name: "", kontoId: "k-olga", seit: T(0) }] };
    const M = [{ id: "z", from: "x.y@example.test", to: ["ida@example.test"], text: "Hallo", ts: T(3), readBy: [] }];
    const ICH0 = { email: "ida@example.test", name: "", drole: "einsatzleiter", kontoId: "k-ida" };
    const sichtbar = (h) => [h.replace(/<[^>]*>/g, " "), ...[...h.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)].map((x) => x[1])].join(" ");
    for (const p of [{}, { start: "olga.ohne@example.test" }, { start: "x.y@example.test" }, { start: "7@example.test" }]) {
      const h = mal(<DispoTeamPanel ich={ICH0} dispoProfiles={P} dispoMsgs={M} praesenz={PR} onListe={() => {}} onClose={() => {}} {...p} />);
      expect(sichtbar(h)).not.toContain("@");
      expect(h).toContain("Olga Ohne");
    }
    const l = mal(<DispoTeamLeiste view="msgs" nav={[["Kommunikation", [["msgs", "Nachrichten", "chat"]]]]} account={{ id: "k-ida", email: "ida@example.test" }} dispoProfiles={P} dispoMsgs={[]} />);
    expect(sichtbar(l)).not.toContain("@");
  });
});
