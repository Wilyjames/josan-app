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

const K = "fix:v2_ueberwachung_namen_1219";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
// 24.12 : l’onglet « Mein Zwilling » s’appelle « Mein Überblick » (f3de6b5487f) ; ce nom remis, l’écran reste celui de la prod à l’octet
const sha = (s) => createHash("sha256").update(String(s).replaceAll("Mein Überblick", "Mein Zwilling")).digest("hex").slice(0, 16);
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
const AUS_SHA = { lu: "a50e1412cc6c8bad", ohneJobs: "187b434368e0f580" };
// P1 (24.12) : f3de6b5487f nomme la page « Mein Überblick » (hier : « Mein Zwilling »), une phrase, une fois ; tout le reste à l'octet
const NAME_1224 = ["wenn jemand „Mein Überblick“ öffnet", "wenn jemand „Mein Zwilling“ öffnet"];
const vorName = (html) => { expect(html.split(NAME_1224[0]).length - 1).toBe(1); return html.replace(...NAME_1224); };
const sichtbar = (html) => html.replace(/<[^>]*>/g, " ");   // le texte seul : les attributs data-* gardent l'id, c'est voulu

describe("clé AUS : l'écran à l'octet", () => {
  for (const [n, k] of [["absente", {}], ["aus", { [K]: "aus" }], ["AUS", { [K]: "AUS" }], ["vide", { [K]: "" }], ["false", { [K]: false }]]) {
    it(`${n} : même sha que la prod`, () => {
      karte(k);
      expect(sha(vorName(r(h(UeberwachungAnsicht, { roh: ROH }))))).toBe(AUS_SHA.lu);
      expect(sha(vorName(r(h(UeberwachungAnsicht, { roh: { ...ROH, jobs: null } }))))).toBe(AUS_SHA.ohneJobs);
    });
  }
});

describe("clé AN : aucun id technique à l'écran", () => {
  it("chaque job du registre a un libellé, et seulement eux", async () => {
    const { JOB_NAMEN } = await import("../namen1219.js");
    expect(Object.keys(JOB_NAMEN).sort()).toEqual([...SERVER_JOBS].sort());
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
