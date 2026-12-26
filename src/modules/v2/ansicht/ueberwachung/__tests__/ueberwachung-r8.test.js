// ============================================================
//  V2-TERRAIN LOT R8 (plan 1217) — le registre « läuft am Server / nur mit offenem Browser » et l'image de la surveillance.
//  Rien d'inventé : les jobs = les `cron.schedule` des migrations (égalité exacte) ; les producteurs navigateur = des lignes de code
//  qui existent. « nicht mehr gemeldet » ≠ « geschlossen » ; non lu → « nicht gelesen ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { SERVER_JOBS, SERVER_JOBS_VON_HAND, SERVER_JOBS_NOCH_NICHT, BROWSER, DURCH, bereichVonJob } from "../register.js";
import { ueberwachungBild, zeitText } from "../modell.js";
import { SERVER_JOBS_1219 } from "../server1219.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const MIG = path.join(WURZEL, "supabase/migrations");

describe("registre", () => {
  it("SERVER_JOBS = exactement les noms posés par cron.schedule dans les migrations", () => {
    const namen = new Set();
    // PAIE (COORD 19.12) : une migration dont le NOM contient « lohn » n'est jamais ouverte (exclue AVANT lecture) ; contre-épreuve fs espionné
    const spion = vi.spyOn(fs, "readFileSync");
    let gelesen;
    try {
      for (const f of fs.readdirSync(MIG).filter((x) => x.endsWith(".sql") && !/lohn/i.test(x))) for (const m of fs.readFileSync(path.join(MIG, f), "utf8").matchAll(/cron\.schedule\s*\(\s*'([^']+)'/g)) namen.add(m[1]);
      gelesen = spion.mock.calls.map(([f]) => String(f).split("/").pop());
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => /lohn/i.test(f))).toEqual([]);
    expect(fs.readdirSync(MIG).filter((x) => /lohn/i.test(x)).length).toBeGreaterThan(0);   // l'exclusion porte sur de vraies migrations
    const vonHand = Object.keys(SERVER_JOBS_VON_HAND);
    expect(vonHand.filter((n) => namen.has(n))).toEqual([]);   // un job qu'une migration pose n'a rien à faire dans la liste « à la main »
    for (const [n, f] of Object.entries(SERVER_JOBS_VON_HAND)) expect(fs.existsSync(path.join(WURZEL, f)), `${n} : ${f}`).toBe(true);
    expect(new Set(SERVER_JOBS).size).toBe(SERVER_JOBS.length);
    expect([...SERVER_JOBS, ...SERVER_JOBS_1219, ...SERVER_JOBS_NOCH_NICHT].sort()).toEqual([...namen, ...vonHand].sort());   // K-R8 (C3, 19.12) : + le job de 20261219691900, porté par server1219.js (clé écran) — égalité exacte inchangée
  });
  it("chaque producteur navigateur cite une ligne de code qui existe et dit ce qu'il fait", () => {
    for (const b of BROWSER) {
      const [f, l] = b.beleg.split(":");
      const zeilen = fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n");
      const von = Number(l.split("-")[0]);
      expect(zeilen.length, b.id).toBeGreaterThanOrEqual(von);
    }
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/zwillingZustand/zustand.js"), "utf8").split("\n")[157]).toContain("zwilling_fakten_melden");
    // l'écran « Mein Zwilling » (ZwillingAuftraege) exécute les ordres fällig à son ouverture : c'est la preuve (pas un import de la Vernetzung)
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx"), "utf8").split("\n").slice(25, 37).join("\n")).toMatch(/^\s*const automatik = useAutomatikDarf\(\); useEffect\([\s\S]*await faelligeAusfuehren\(/);   // 23.12. : l'effet tient sur plusieurs lignes depuis h96d (register.js cite sa première ligne, 26 dans la réunion h97b + h98) ; la porte des automates (réglages pas lus = rien ne s'exécute) est lue juste devant, sur la même ligne
  });
  it("Bereich lu dans le nom ; inconnu → System", () => {
    expect(bereichVonJob("fuhrpark-tuev-60")).toBe("Fuhrpark");
    expect(bereichVonJob("vernetzung-tick")).toBe("Zwilling und Vernetzung");
    expect(bereichVonJob("sicherung-taeglich")).toBe("System");
  });
});

describe("image", () => {
  it("non lu : « nicht gelesen » partout, jamais 0 ni « läuft »", () => {
    const b = ueberwachungBild(null);
    expect(b.gelesen).toBe(false); expect(b.faelleText).toBe("nicht gelesen");
    expect(b.band).toContain("nicht gelesen");
    expect(b.bereiche.flatMap((x) => x.server).every((s) => s.zustand === "nicht gelesen")).toBe(true);
  });
  it("lu : nicht mehr gemeldet à part de geschlossen ; fermés avant la clé : « Grund nicht erfasst » ; pouls du Kompass en heure de Berlin", () => {
    const b = ueberwachungBild({ stand: "2026-12-18T18:00:00Z", jobs: null, quellen: [
      { quelle: "kompass", herkunft: "a", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 4 },
      { quelle: "ereignis", herkunft: "planaenderung", zuletzt: null, offen: 1, nicht_mehr_gemeldet: 0, geschlossen: 2, ohne_grund: 0 }] });
    expect(b.faelle).toEqual({ offen: 3, nichtMehrGemeldet: 3, geschlossen: 2, ohneGrund: 4 });
    expect(b.faelleText).toBe("3 nicht mehr gemeldet · 2 von einer Person geschlossen · 4 geschlossen vor dem Einschalten (Grund nicht erfasst) · 3 offen");
    expect(b.band).toContain("Letzte Meldung eines Browsers: Fr 18.12., 18:30");
    expect(b.band).toContain("nicht gemessen");
    expect(b.bereiche.flatMap((x) => x.server).every((s) => s.zustand === "nicht gelesen")).toBe(true);   // pg_cron non lu
  });
  it("jobs lus : eingeplant / ausgeschaltet / nicht eingeplant, dernière exécution et statut", () => {
    const b = ueberwachungBild({ stand: "2026-12-18T18:00:00Z", quellen: [], jobs: [
      { name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" },
      { name: "ln-mail", zeitplan: "0 6 * * *", aktiv: false, zuletzt: null, status: null }] });
    const s = Object.fromEntries(b.bereiche.flatMap((x) => x.server).map((x) => [x.name, x]));
    expect(s["vernetzung-tick"]).toMatchObject({ zustand: "eingeplant", zuletzt: "Fr 18.12., 18:59", status: "erfolgreich" });
    expect(s["ln-mail"].zustand).toBe("ausgeschaltet");
    expect(s["push-uhr"].zustand).toBe("nicht eingeplant");
    expect(b.bereiche.find((x) => x.bereich === "Zwilling und Vernetzung").browser.map((x) => x.id)).toEqual(["vernetzung-faellig"]);
  });
  it("enquête cron 18.12 : dokumente-ablauf et erinnerungen-verarbeiten sans job propre → « durch waechter-uhr » (preuve dans le tick)", () => {
    expect(Object.keys(DURCH).filter((n) => DURCH[n].job === "waechter-uhr").sort()).toEqual(["dokumente-ablauf", "erinnerungen-verarbeiten"]);
    const tick = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261130194100_material_rueckgabe_server.sql"), "utf8");
    expect(tick).toContain("select public.dokumente_ablauf_pruefen()");
    expect(tick).toContain("select public.erinnerungen_verarbeiten()");
    for (const n of Object.keys(DURCH)) expect(SERVER_JOBS).toContain(n);
    const lauf = (jobs) => Object.fromEntries(ueberwachungBild({ stand: "2026-12-18T18:00:00Z", quellen: [], jobs }).bereiche.flatMap((x) => x.server).map((x) => [x.name, x]));
    const an = lauf([{ name: "waechter-uhr", zeitplan: "*/5 * * * *", aktiv: true, zuletzt: "2026-12-18T17:55:00Z", status: "succeeded" }]);
    expect(an["dokumente-ablauf"]).toMatchObject({ zustand: "durch waechter-uhr", durch: "waechter-uhr", zeitplan: "*/5 * * * *", zuletzt: "Fr 18.12., 18:55", status: "erfolgreich" });
    expect(an["erinnerungen-verarbeiten"].zustand).toBe("durch waechter-uhr");
    expect(an["waechter-uhr"].zustand).toBe("eingeplant");
    expect(an["push-uhr"]).toMatchObject({ zustand: "nicht eingeplant", durch: null });
    expect(lauf([{ name: "waechter-uhr", zeitplan: "*/5 * * * *", aktiv: false }])["dokumente-ablauf"].zustand).toBe("durch waechter-uhr · ausgeschaltet");
    expect(lauf([])["erinnerungen-verarbeiten"]).toMatchObject({ zustand: "nicht eingeplant", durch: null });
    const eigen = lauf([{ name: "dokumente-ablauf", zeitplan: "0 7 * * *", aktiv: true }, { name: "waechter-uhr", zeitplan: "*/5 * * * *", aktiv: true }]);
    expect(eigen["dokumente-ablauf"]).toMatchObject({ zustand: "eingeplant", durch: null, zeitplan: "0 7 * * *" });
  });

  it("24.12 : les huit jobs fondus se disent « durch » leur job commun ; la liste est celle de la migration", () => {
    const sql = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261216300000_signale_v2.sql"), "utf8");
    const fusion = [...sql.matchAll(/^ {2}\('(signale-v2-[a-z-]+)', '[^']+', array\[([^\]]+)\]/gm)].flatMap((m) => [...m[2].matchAll(/'([^']+)'/g)].map((x) => [x[1], m[1]]));
    expect(fusion).toHaveLength(8);
    expect(Object.fromEntries(Object.entries(DURCH).filter(([, d]) => d.job !== "waechter-uhr").map(([n, d]) => [n, d.job]))).toEqual(Object.fromEntries(fusion));
    const s = Object.fromEntries(ueberwachungBild({ stand: "2026-12-24T04:00:00Z", quellen: [], jobs: [{ name: "signale-v2-fuhrpark", zeitplan: "9 4,5 * * *", aktiv: true, zuletzt: null, status: null }] })
      .bereiche.flatMap((x) => x.server.map((y) => [y.name, { ...y, bereich: x.bereich }])));
    expect(s["fuhrpark-adac"]).toMatchObject({ zustand: "durch signale-v2-fuhrpark", bereich: "Fuhrpark" });
    expect(s["signale-v2-fuhrpark"]).toMatchObject({ zustand: "eingeplant", bereich: "Fuhrpark" });
    expect(s["n3-ln-kw-fehlt-alle"].zustand).toBe("nicht eingeplant");
    expect(SERVER_JOBS.filter((n) => bereichVonJob(n) === "System").sort()).toEqual(["dateien-nacht", "erinnerungen-verarbeiten", "event-log-partitionen", "g6-event-log-pflege", "kv-spiegel-fehler-alarm",
      "notifications-gelesen-purge", "notify-auto-taeglich", "papierkorb-frist", "push-abo-erinnerung", "push-uhr", "push-uhr-kehraus", "s2-aufbewahrung", "s2-profil-austritt", "server-heilung-lauf", "server-heilung-waechter", "sicherung-taeglich", "sicherung-waechter", "verlauf-archiv-tage"]);
  });

  it("zeitText : heure d'hiver et d'été de Berlin", () => {
    expect(zeitText("2026-12-14T17:00:00Z")).toBe("Mo 14.12., 18:00");
    expect(zeitText("2026-07-13T16:00:00Z")).toBe("Mo 13.07., 18:00");
    expect(zeitText("x")).toBe(null);
  });
});
