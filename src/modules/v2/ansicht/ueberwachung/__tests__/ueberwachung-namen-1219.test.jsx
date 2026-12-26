// ============================================================
//  HOTFIX 19.12.2026 (COORD 08:12Z) — clé fix:v2_ueberwachung_namen_1219 : l'écran « Überwachung » ne montre plus aucun nom
//  technique de job pg_cron. Clé AN : un libellé allemand par job (namen1219.js), « eine Hintergrundaufgabe » pour un inconnu,
//  l'id reste en data-job. Clé AUS (absente, "aus", "AUS", "", false) : l'écran à l'octet du code de la prod caa573cb95.
//  Contre-épreuve : sur la prod sans le lot, le describe AUS est vert et le describe AN rouge (module absent).
//  Données inventées ; aucune paie (ni lue, ni importée, ni affichée).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { UeberwachungAnsicht } from "../V2Ueberwachung.jsx";
import { SERVER_JOBS } from "../register.js";
import { SERVER_JOBS_1219 } from "../server1219.js";

const K = "fix:v2_ueberwachung_namen_1219";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const sha = (s) => createHash("sha256").update(String(s)).digest("hex").slice(0, 16);
const ROH = {
  stand: "2026-12-18T18:00:00Z",
  jobs: [
    { name: "waechter-uhr", aktiv: true, zeitplan: "*/5 * * * *", zuletzt: "2026-12-18T17:55:00Z", status: "succeeded" },
    { name: "fuhrpark-fs-60", aktiv: false, zeitplan: "27 4,5 * * *", zuletzt: "2026-12-18T04:27:00Z", status: "failed" },
    { name: "komm-autopilot-1214", aktiv: true, zeitplan: "11,41 * * * *", zuletzt: null, status: null },
  ],
  quellen: [{ quelle: "kompass", herkunft: "a", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 1, ohne_grund: 0 }],
};
// le sha de l'écran sur la prod caa573cb95 SANS le lot (UTC et Europe/Berlin), mesuré avant tout changement
// 24.12 (677000) : une tâche de nuit de plus dans SERVER_JOBS, « zwilling-tag-vorbei » ; avant elle : b57a975f2410e1a3 et 22915ce82f0753e4
// 24.12 (LOTS-RESTES) : 21 jobs planifiés en production de plus, huit jobs fondus sous leur job commun ; avant : a50e1412cc6c8bad et 187b434368e0f580
// 24.12 (Z0) : une tâche de nuit de plus, « ketten-medizin-kopie-weg », posée en production avec 20261224000400 ; avant : c87c25f36ecc3a80 et e251a78f750eb5bf
// 24.12 (Zug 25) : six tâches de plus (Selbstheilung, Nachprüfung, Sicherung, Glocken) ; avant : 05e0d3d32b56d562 et e323f8274aa5a26e
// 24.12 (Z2) : une tâche de plus, « zwilling-ereignis-ausgang » (007600) ; avant : 4208635721344fc4 et 154065c45c38055f
// 24.12 (Z4) : « glocken-rest-geregelt » (007100) ; avant : 3407605c208a3e78 et d6056c19de719988
// 24.12 (COORD) : les deux ensemble, « glocken-rest-geregelt » (007100) et « ks-schaetz-waechter » (008400) ; avant : f273876b78322b37 et 9d7ba87512067202
// 25.12 (Z1) : « zwilling-nacht » (015900) ; avant : bd1a7d526b84b719 et d7304ab7cf00ea75
// 25.12 (FONCTIONS-1) : quatre tâches de plus, « tagesbericht-frist-erinnern » (019200), « zwilling-ersatz » (016200), « zwilling-geprueft-weg » (017800), « zwilling-vorwarnung » (019100) ; avant : cb2347aca7d7f81b et 581ad27f1621d277
// 26.12 (LOTS-RESTES) : « dateien-nacht » (20261226010300, K7) ; avant : 162768e4b6322161 et f89c67068c5d0ab3
const AUS_SHA = { lu: "a6f09b46172a8472", ohneJobs: "e6b4e89817b277a4" };
const sichtbar = (html) => html.replace(/<[^>]*>/g, " ");   // le texte seul : les attributs data-* gardent l'id, c'est voulu

describe("clé AUS : l'écran à l'octet", () => {
  for (const [n, k] of [["absente", {}], ["aus", { [K]: "aus" }], ["AUS", { [K]: "AUS" }], ["vide", { [K]: "" }], ["false", { [K]: false }]]) {
    it(`${n} : même sha que la prod`, () => {
      karte(k);
      expect(sha(r(h(UeberwachungAnsicht, { roh: ROH })))).toBe(AUS_SHA.lu);
      expect(sha(r(h(UeberwachungAnsicht, { roh: { ...ROH, jobs: null } })))).toBe(AUS_SHA.ohneJobs);
    });
  }
});

describe("clé AN : aucun id technique à l'écran", () => {
  it("chaque job du registre a un libellé, et seulement eux", async () => {
    const { JOB_NAMEN } = await import("../namen1219.js");
    expect(Object.keys(JOB_NAMEN).sort()).toEqual([...SERVER_JOBS, ...SERVER_JOBS_1219].sort());
    for (const [id, t] of Object.entries(JOB_NAMEN)) {
      expect(t, id).toMatch(/^[A-ZÄÖÜ]/);
      expect(t, id).not.toMatch(/\b[a-z0-9]+-[a-z0-9-]+\b|_|\d{4}|\bpx\b|<select/);
      for (const j of SERVER_JOBS) expect(t.includes(j), `${id} contient ${j}`).toBe(false);
    }
  });
  it("le texte visible ne contient aucun id de job ; les libellés sont là ; l'id vit en data-job", async () => {
    await import("../namen1219.js");
    karte({ [K]: "an" });
    for (const roh of [ROH, { ...ROH, jobs: null }]) {
      const html = r(h(UeberwachungAnsicht, { roh }));
      const text = sichtbar(html);
      for (const j of SERVER_JOBS) expect(text.includes(j), j).toBe(false);
      expect(html).toContain('data-job="fuhrpark-fs-60"');
      expect(html).toContain('data-job="vernetzung-tick"');
    }
    const html = r(h(UeberwachungAnsicht, { roh: ROH }));
    for (const t of ["Fuhrpark: Führerschein läuft in 60 Tagen ab", "Kommunikation: läuft von allein", "Wächter-Uhr (Fristen und Erinnerungen)",
      "durch Wächter-Uhr (Fristen und Erinnerungen)", "Der Server macht sie fällig (Vernetzung: fällige Aufträge bereitstellen)"]) expect(html).toContain(t);
  });
  it("job inconnu → « eine Hintergrundaufgabe » ; texte sans id inchangé", async () => {
    const { jobName, ohneJobIds } = await import("../namen1219.js");
    expect(jobName("x-neu-99")).toBe("eine Hintergrundaufgabe");
    expect(jobName(undefined)).toBe("eine Hintergrundaufgabe");
    expect(jobName("constructor")).toBe("eine Hintergrundaufgabe");
    expect(ohneJobIds("eingeplant")).toBe("eingeplant");
    expect(ohneJobIds("durch push-uhr · ausgeschaltet")).toBe("durch Push: Uhr der Benachrichtigungen · ausgeschaltet");
    expect(ohneJobIds("push-uhr-kehraus")).toBe("Push: alte Laufprotokolle aufräumen");
    expect(ohneJobIds(null)).toBe(null);
  });
});
