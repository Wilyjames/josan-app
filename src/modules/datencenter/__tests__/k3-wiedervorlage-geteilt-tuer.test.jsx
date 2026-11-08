// ============================================================
//  BANC K3/wiedervorlage-geteilt — LA PORTE ET L'ÉCRAN DU REPORT PARTAGÉ.
//  Aucun appel réseau : un faux client Supabase (from/select/upsert/update).
//  ROUGE avant : le report vivait dans localStorage, sans porte partagée, sans
//  trace au Verlauf. VERT après : la porte lit/écrit la table, trace, nomme le
//  refus du serveur, retombe sur le local si la table manque, et l'écran le dit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import * as tuer from "../zurueckRepository.js";
import DatencenterAuffaelligkeiten from "../components/DatencenterAuffaelligkeiten.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const lies = (...p) => readFileSync(join(ICI, "..", ...p), "utf8");

const SPEICHER = {};
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(SPEICHER)) delete SPEICHER[k];
  globalThis.localStorage = { getItem: (k) => (k in SPEICHER ? SPEICHER[k] : null), setItem: (k, v) => { SPEICHER[k] = String(v); }, removeItem: (k) => { delete SPEICHER[k]; } };
  setDemo(true);
  setVerlaufAkteur({ name: "Verwaltung Muster", rolle: "Verwaltung", drole: "chefin" });
});

/** Faux client : `zeilen` = la table ; `fehler` = { op: erreur } ; `aufrufe` = journal des appels. */
function fauxClient({ zeilen = [], fehler = {} } = {}) {
  const aufrufe = [];
  const client = {
    aufrufe, zeilen,
    from(tabelle) {
      const b = { tabelle, op: "select", werte: null, filter: null };
      const fertig = () => {
        aufrufe.push({ tabelle, op: b.op, werte: b.werte });
        if (fehler[b.op]) return { data: null, error: fehler[b.op] };
        if (b.op === "select") return { data: zeilen.filter((z) => !b.filter || z[b.filter[0]] === b.filter[1]), error: null };
        if (b.op === "upsert") { zeilen.push(b.werte); return { data: [b.werte], error: null }; }
        return { data: fehler.leer ? [] : [{ anomalie_id: "x" }], error: null };
      };
      const k = {
        select: () => k, eq: (c, v) => { b.filter = [c, v]; return k; },
        upsert: (w) => { b.op = "upsert"; b.werte = w; return k; },
        update: (w) => { b.op = "update"; b.werte = w; return k; },
        then: (ok, nok) => Promise.resolve(fertig()).then(ok, nok),
      };
      return k;
    },
  };
  return client;
}
const FEHLT = { code: "42P01", message: 'relation "public.datencenter_zurueckstellungen" does not exist' };
const RLS = { code: "42501", message: 'new row violates row-level security policy for table "datencenter_zurueckstellungen"' };

describe("erreichbar : l'écran passe par la porte partagée", () => {
  it("le composant appelle la porte ; la lecture se fait à l'ouverture, l'écriture seulement dans un clic", () => {
    const a = lies("components", "DatencenterAuffaelligkeiten.jsx");
    for (const t of ["tuer.reportLesen(", "tuer.zurueckstellen(", "tuer.zurueckholen("]) expect(a, t).toContain(t);
    expect(a).not.toMatch(/zurueckSchreiben/);
    const effekt = a.slice(a.indexOf("useEffect("), a.indexOf("const geteilt"));
    expect(effekt).toContain("reportLesen");
    expect(effekt).not.toMatch(/zurueckstellen|zurueckholen|upsert|update/);
  });
});

describe("la porte", () => {
  it("lit les reports actifs de la table (modus geteilt)", async () => {
    const c = fauxClient({ zeilen: [{ anomalie_id: "a1", bis: "2026-12-01", fakt: "F", zustand: "aktiv" }] });
    const r = await tuer.reportLesen({ client: c });
    expect(r).toEqual({ modus: "geteilt", report: { a1: { bis: "2026-12-01", fakt: "F" } } });
  });
  it("pose un report : écrit dans la table ET trace au Verlauf", async () => {
    const c = fauxClient();
    const r = await tuer.zurueckstellen({ id: "a1", bis: "2026-12-01", fakt: "F" }, { client: c });
    expect(r).toEqual({ ok: true, modus: "geteilt" });
    expect(c.aufrufe.find((x) => x.op === "upsert").werte).toMatchObject({ anomalie_id: "a1", bis: "2026-12-01", zustand: "aktiv" });
    expect((await verlaufListe()).map((e) => e.aktion)).toContain("datencenter_zurueckgestellt");
  });
  it("lever = zustand 'gehoben' (jamais un effacement) ET trace", async () => {
    const c = fauxClient();
    const r = await tuer.zurueckholen("a1", { client: c });
    expect(r.ok).toBe(true);
    expect(c.aufrufe.find((x) => x.op === "update").werte).toEqual({ zustand: "gehoben" });
    expect(c.aufrufe.some((x) => x.op === "delete")).toBe(false);
    expect((await verlaufListe()).map((e) => e.aktion)).toContain("datencenter_zurueckgeholt");
  });
  it("le refus du serveur est nommé, sans exception, rien n'est rangé en local ni tracé", async () => {
    const c = fauxClient({ fehler: { upsert: RLS } });
    const r = await tuer.zurueckstellen({ id: "a1", bis: "2026-12-01", fakt: "F" }, { client: c });
    expect(r).toMatchObject({ ok: false, grund: "verweigert" });
    expect(r.text).toContain("Dateien");
    expect(Object.keys(SPEICHER)).toHaveLength(0);
    expect((await verlaufListe()).map((e) => e.aktion)).not.toContain("datencenter_zurueckgestellt");
  });
  it("lever refusé (0 ligne touchée) : nommé aussi", async () => {
    const r = await tuer.zurueckholen("a1", { client: fauxClient({ fehler: { leer: true } }) });
    expect(r).toMatchObject({ ok: false, grund: "verweigert" });
  });
  it("table absente : repli sur le report local, le dit (modus lokal), sans exception", async () => {
    const c = fauxClient({ fehler: { select: FEHLT, upsert: FEHLT, update: FEHLT } });
    expect(await tuer.reportLesen({ client: c })).toMatchObject({ modus: "lokal", grund: "tabelle_fehlt", report: {} });
    const r = await tuer.zurueckstellen({ id: "a1", bis: "2026-12-01", fakt: "F" }, { client: c });
    expect(r).toEqual({ ok: true, modus: "lokal" });
    expect(JSON.parse(SPEICHER[Object.keys(SPEICHER)[0]]).a1.bis).toBe("2026-12-01");
    expect((await tuer.reportLesen({ client: c })).report.a1.bis).toBe("2026-12-01");
    expect((await verlaufListe()).map((e) => e.aktion)).not.toContain("datencenter_zurueckgestellt");
    expect((await tuer.zurueckholen("a1", { client: c })).modus).toBe("lokal");
    expect((await tuer.reportLesen({ client: c })).report).toEqual({});
  });
});

describe("l'écran dit où vit le report", () => {
  const ANOM = { id: "ohne_zeiger:w", art: "ohne_zeiger", text: "Dokument ohne Zuordnung", wurzeln: ["w"], vorschlag: { text: "Einen Zeiger setzen" } };
  const zeige = (props) => renderToStaticMarkup(createElement(DatencenterAuffaelligkeiten, {
    auffaelligkeiten: { anomalien: [ANOM], stand: { gelesen: true } }, darfSchreiben: true, onPlan: () => {}, toast: () => {}, heute: "2026-10-10", ...props }));
  it("partagé : « für alle Geräte geteilt », plus de « nur auf diesem Gerät »", () => {
    const h = zeige({ modus: "geteilt" });
    expect(h).toContain("für alle Geräte geteilt");
    expect(h).not.toContain("nur auf diesem Gerät");
  });
  it("repli : le dit, avec « noch nicht verfügbar »", () => {
    const h = zeige({ modus: "lokal" });
    expect(h).toContain("nur auf diesem Gerät");
    expect(h).toContain("noch nicht verfügbar");
  });
  it("avant la réponse du serveur : prudent, « nur auf diesem Gerät »", () => {
    expect(zeige({})).toContain("nur auf diesem Gerät");
  });
  it("la ligne reportée porte le même mot", () => {
    const rep = { [ANOM.id]: { bis: "2026-10-20", fakt: "x" } };
    expect(zeige({ zurueckgestellt: rep, modus: "geteilt" })).toContain("für alle Geräte geteilt");
  });
});
