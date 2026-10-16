// BUGS-947 / L03 — JOSAN-V2-R14 (et S061-3)
// `istDatum` accepte la date allemande et elle est gardee telle quelle comme
// `tag`, puis utilisee comme `frist` de repli. Mais `alsZeit` la passait a
// `new Date()`, qui lit l americaine MM.JJ : « 05.10.2026 » valait le 10 MAI,
// et « 13.10.2026 » ne valait rien du tout (Invalid Date).
// S061-3 : un jour nu ISO se lisait minuit UTC, donc 01:00/02:00 a Berlin.
import { describe, it, expect, afterAll } from "vitest";

import { entscheidungRang, RANG_IMPAKT } from "../../../lib/entscheidungen.js";

// Le defaut ne se voit qu a Berlin : sous TZ=UTC aucun jour ne dure 23 h.
// Le fuseau est donc pose pour CE fichier, et rendu a la fin — il est
// commun au processus, et les autres bancs de la maison lisent UTC.
const alterTz = globalThis.process ? globalThis.process.env.TZ : undefined;
if (globalThis.process) globalThis.process.env.TZ = "Europe/Berlin";

// Le rang monte quand le depart approche. On le lit donc comme un cadran :
// deux entrees identiques sauf la date, et c est la date qui departage.
const rang = (tag, jetzt) => entscheidungRang({ tag }, jetzt);

describe("JOSAN-V2-R14 — une date allemande se lit a l allemande", () => {
  it("05.10.2026 est le 5 octobre, pas le 10 mai", () => {
    const jetzt = new Date(2026, 9, 5, 0, 0, 0); // 05.10.2026 00:00 Berlin
    // Le 5 octobre a 00:00 : la Schicht commence maintenant, donc « elle roule ».
    expect(rang("05.10.2026", jetzt)).toBe(rang("2026-10-05", jetzt));
  });

  it("13.10.2026 n est pas une date invalide", () => {
    const jetzt = new Date(2026, 9, 13, 0, 0, 0);
    expect(rang("13.10.2026", jetzt)).toBe(rang("2026-10-13", jetzt));
    // Avant la correction, 13.10.2026 rendait Invalid Date : aucun rang de depart.
    expect(rang("13.10.2026", jetzt)).toBeGreaterThan(0);
  });

  it("la forme a deux chiffres d annee se lit aussi", () => {
    const jetzt = new Date(2026, 9, 5, 0, 0, 0);
    expect(rang("05.10.26", jetzt)).toBe(rang("2026-10-05", jetzt));
  });

  it("une date allemande qui n existe pas ne vaut rien", () => {
    const jetzt = new Date(2026, 1, 20, 0, 0, 0);
    expect(rang("31.02.2026", jetzt)).toBe(0);
  });

  it("une date limite allemande en retard compte son retard", () => {
    const jetzt = new Date(2026, 9, 20, 12, 0, 0);
    // frist = 05.10.2026 : quinze jours de retard.
    const avecFrist = entscheidungRang({ frist: "05.10.2026" }, jetzt);
    const avecIso = entscheidungRang({ frist: "2026-10-05" }, jetzt);
    expect(avecFrist).toBe(avecIso);
    expect(avecFrist).toBeGreaterThan(0);
  });
});

describe("S061-3 — un jour nu se lit a minuit de Berlin, pas minuit UTC", () => {
  it("a 01:30 heure de Berlin, la Schicht du jour a deja commence", () => {
    // 05.10.2026 01:30 a Berlin = 2026-10-04T23:30Z. Avec minuit UTC comme
    // depart, la Schicht du 05.10 serait encore « a venir dans 30 min ».
    const jetzt = new Date(2026, 9, 5, 1, 30, 0);
    const start = new Date(2026, 9, 5).getTime();
    expect(jetzt.getTime()).toBeGreaterThan(start);
    // Le depart est passe : le rang est celui du « ca roule », le plus haut.
    expect(rang("2026-10-05", jetzt)).toBe(rang("05.10.2026", jetzt));
    expect(rang("2026-10-05", jetzt)).toBeGreaterThanOrEqual(
      rang("2026-10-05", new Date(2026, 9, 4, 23, 0, 0)),
    );
  });
});

describe("l impact et la severite restent inchanges", () => {
  it("un impact connu compte toujours", () => {
    expect(entscheidungRang({ impakt: Object.keys(RANG_IMPAKT)[0] }, new Date(2026, 9, 5)))
      .toBe(RANG_IMPAKT[Object.keys(RANG_IMPAKT)[0]]);
  });
});

afterAll(() => {
  if (!globalThis.process) return;
  if (alterTz === undefined) delete globalThis.process.env.TZ;
  else globalThis.process.env.TZ = alterTz;
});
