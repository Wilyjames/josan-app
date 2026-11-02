// BUGS-947 / L03 — JOSAN-V2-R14 (et S061-3)
//
// `istDatum` accepte la date allemande (« 05.10.2026 », « 05.10.26 ») et elle
// est gardee telle quelle comme `tag`, puis servait de `frist` de repli. Mais
// `alsZeit` la passait a `new Date()`, qui lit l AMERICAINE MM.JJ :
// « 05.10.2026 » valait le 10 MAI — cinq mois d ecart sur le rang d urgence —
// et « 13.10.2026 » rendait Invalid Date, donc aucune urgence du tout.
//
// S061-3 : un jour nu ISO se lisait `new Date("2026-10-05")`, soit minuit UTC,
// soit 01:00 ou 02:00 a Berlin. Le jour commence maintenant a minuit A BERLIN,
// nomme par Intl — donc le MEME instant que la machine tourne en UTC, a Berlin
// ou ailleurs. Ce banc le verifie sans toucher au fuseau du processus.
import { describe, it, expect } from "vitest";
import { entscheidungRang, RANG_IMPAKT } from "../../../lib/entscheidungen.js";

// Minuit a Berlin le 05.10.2026 (heure d ete : UTC+2) = 04.10 22:00 UTC.
const MITTERNACHT_05_10 = Date.UTC(2026, 9, 4, 22, 0, 0);
// Minuit a Berlin le 13.10.2026 = 12.10 22:00 UTC.
const MITTERNACHT_13_10 = Date.UTC(2026, 9, 12, 22, 0, 0);
// Minuit a Berlin le 15.01.2026 (heure d hiver : UTC+1) = 14.01 23:00 UTC.
const MITTERNACHT_15_01 = Date.UTC(2026, 0, 14, 23, 0, 0);

const rang = (e, jetztMs) => entscheidungRang(e, new Date(jetztMs));

describe("JOSAN-V2-R14 — une date allemande se lit a l allemande", () => {
  it("05.10.2026 est le 5 octobre, pas le 10 mai", () => {
    // Juste avant minuit a Berlin : la Schicht est a venir, le rang est celui
    // d un depart dans moins de 24 h.
    const kurzDavor = MITTERNACHT_05_10 - 60 * 60 * 1000;
    expect(rang({ tag: "05.10.2026" }, kurzDavor)).toBe(rang({ tag: "2026-10-05" }, kurzDavor));
    // Et il n est PAS zero : une date lue le 10 mai serait a sept mois de la,
    // donc hors des 72 h, donc sans aucun rang de depart.
    expect(rang({ tag: "05.10.2026" }, kurzDavor)).toBeGreaterThan(0);
  });

  it("13.10.2026 n est pas une date invalide", () => {
    const kurzDavor = MITTERNACHT_13_10 - 60 * 60 * 1000;
    expect(rang({ tag: "13.10.2026" }, kurzDavor)).toBe(rang({ tag: "2026-10-13" }, kurzDavor));
    expect(rang({ tag: "13.10.2026" }, kurzDavor)).toBeGreaterThan(0);
  });

  it("la forme a deux chiffres d annee se lit aussi", () => {
    const kurzDavor = MITTERNACHT_05_10 - 60 * 60 * 1000;
    expect(rang({ tag: "05.10.26" }, kurzDavor)).toBe(rang({ tag: "2026-10-05" }, kurzDavor));
  });

  it("une date allemande qui n existe pas ne vaut rien", () => {
    expect(rang({ tag: "31.02.2026" }, Date.UTC(2026, 1, 20))).toBe(0);
    expect(rang({ tag: "00.10.2026" }, Date.UTC(2026, 9, 1))).toBe(0);
  });

  it("une date limite allemande en retard compte son retard, comme l ISO", () => {
    const jetzt = MITTERNACHT_05_10 + 15 * 24 * 3600 * 1000;
    const de = rang({ frist: "05.10.2026" }, jetzt);
    const iso = rang({ frist: "2026-10-05" }, jetzt);
    expect(de).toBe(iso);
    expect(de).toBeGreaterThan(0);
  });
});

describe("S061-3 — un jour nu commence a minuit DE BERLIN, pas minuit UTC", () => {
  it("une minute avant minuit a Berlin, la Schicht n a pas commence", () => {
    const r = rang({ tag: "2026-10-05" }, MITTERNACHT_05_10 - 60 * 1000);
    const schonGestartet = rang({ tag: "2026-10-05" }, MITTERNACHT_05_10 + 60 * 1000);
    // Le depart passe donne le rang le plus haut ; une minute avant, non.
    expect(schonGestartet).toBeGreaterThan(r);
  });

  it("une minute apres minuit a Berlin, la Schicht roule — en ete comme en hiver", () => {
    // 05.10.2026, heure d ete : minuit de Berlin est 22:00 UTC la veille.
    expect(rang({ tag: "2026-10-05" }, MITTERNACHT_05_10 + 60 * 1000))
      .toBe(rang({ tag: "05.10.2026" }, MITTERNACHT_05_10 + 60 * 1000));
    // 15.01.2026, heure d hiver : minuit de Berlin est 23:00 UTC la veille.
    // Le decalage n est donc PAS une constante, et le code ne l ecrit pas.
    expect(rang({ tag: "2026-01-15" }, MITTERNACHT_15_01 + 60 * 1000))
      .toBe(rang({ tag: "15.01.2026" }, MITTERNACHT_15_01 + 60 * 1000));
    expect(rang({ tag: "2026-01-15" }, MITTERNACHT_15_01 - 60 * 1000))
      .toBeLessThan(rang({ tag: "2026-01-15" }, MITTERNACHT_15_01 + 60 * 1000));
  });
});

describe("l impact et la severite restent inchanges", () => {
  it("un impact connu compte toujours", () => {
    const cle = Object.keys(RANG_IMPAKT)[0];
    expect(entscheidungRang({ impakt: cle }, new Date(MITTERNACHT_05_10))).toBe(RANG_IMPAKT[cle]);
  });
});
