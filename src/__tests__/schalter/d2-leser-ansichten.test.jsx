// Bank K3-SCHALTER-D2 (#20 6500331232, EGRESS #43) : JE ANSICHT, et BYTES JE BOOT.
//
// Chaque vue est rendue (renderToStaticMarkup) ; `useQuery` est intercepté et
// la requête de la liste des documents est jouée contre un magasin compté :
// `dokumentAblage.liste()` rend la ligne ENTIÈRE, `dokumenteKoepfe()` les
// têtes. Sous kv : la ligne, comme aujourd'hui. Sous tables : les têtes seules.
// Puis le boot : les six vues ensemble, une lecture par clé de cache (le
// partage de react-query) — les octets sous kv et sous tables.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Buffer } from "node:buffer";

const h = vi.hoisted(() => ({ modus: "kv", erfasst: [], katalog: [], koepfe: [], zaehler: { katalog: 0, koepfe: 0 } }));

vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: (o) => { h.erfasst.push(o); return leer; },
    useQueries: ({ queries = [] } = {}) => queries.map((o) => { h.erfasst.push(o); return leer; }),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, modusFuer: (d) => (d === "kvs:dokumente" ? h.modus : m.modusFuer(d)) };
});
vi.mock("../../lib/dokument/koepfe.js", async (orig) => {
  const m = await orig();
  return { ...m, dokumenteKoepfe: async () => { h.zaehler.koepfe += 1; return h.koepfe; } };
});

const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { dokumentKopf } = await import("../../lib/dokument/koepfe.js");
const { normDokument } = await import("../../lib/dokument/objekt.js");
dokumentAblage.liste = async () => { h.zaehler.katalog += 1; return h.katalog; };

const LnPostfach = (await import("../../modules/ln/components/LnPostfach.jsx")).default;
const LnwTab = (await import("../../modules/ln/components/LnwTab.jsx")).default;
const { useLnDossiers } = await import("../../modules/ln/useLnDossiers.js");
const AkteAnsicht = (await import("../../modules/projekte/components/AkteAnsicht.jsx")).default;
const BaustellenPostfach = (await import("../../modules/dateien/components/BaustellenPostfach.jsx")).default;
const GlobalSearch = (await import("../../components/GlobalSearch.jsx")).default;

// 400 fiches LN « pleines » : un tableau de jours et une signature en PNG.
const fiche = (i) => normDokument({
  id: `dok-${i}`, wurzel: `dok-${i}`, version: 1, vorlage: "LNW-INFRAGO", zustand: "entwurf",
  akte: `AKTE-${i % 20}`, baustelle: `40|${i % 7}`, sids: [`s-${i}`],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
  felder: { anr: { wert: `A-${i}` }, lnNr: { wert: `LN-${i}` }, baustelle: { wert: "Muster" }, bemerkung: { wert: "x".repeat(400) } },
  tabellen: { zeilen: Array.from({ length: 30 }, (_, t) => ({ tag: t, menge: 130, text: "Gleisbau Musterstrecke ".repeat(4) })) },
  unterschriften: i % 3 ? [] : [{ zone: "kunde", name: "Kunde", zeit: "2026-10-01T10:00:00Z", bild: "data:image/png;base64," + "A".repeat(4000) }],
  zuErgaenzen: [{ feld: "lnNr", label: "LN-Nummer", pflicht: true }],
});
h.katalog = Array.from({ length: 400 }, (_, i) => fiche(i));
h.koepfe = h.katalog.map((d) => normDokument(dokumentKopf(d)));
const bytes = (v) => Buffer.byteLength(JSON.stringify(v ?? null), "utf8");
const ZEILE = bytes(h.katalog);

const DATA = { weeks: [], stammdaten: { mitarbeiter: [] } };
function Dossiers() { useLnDossiers([]); return null; }
const ANSICHTEN = {
  LnPostfach: () => createElement(LnPostfach, { data: DATA, lnState: {}, toast: () => {} }),
  LnwTab: () => createElement(LnwTab, { data: DATA, toast: () => {} }),
  useLnDossiers: () => createElement(Dossiers),
  AkteAnsicht: () => createElement(AkteAnsicht, { data: DATA, baustelleKey: "40|0", toast: () => {} }),
  BaustellenPostfach: () => createElement(BaustellenPostfach, { data: DATA, lnState: {}, toast: () => {} }),
  GlobalSearch: () => createElement(GlobalSearch, { data: DATA, allow: [], onNavigate: () => {}, onClose: () => {} }),
};

const istDok = (o) => o && Array.isArray(o.queryKey) && o.queryKey[0] === "dokumente";
function dokAbfragen(name) {
  h.erfasst = [];
  try { renderToStaticMarkup(ANSICHTEN[name]()); } catch { /* le rendu peut s'arrêter plus loin : la requête est déjà posée */ }
  return h.erfasst.filter(istDok);
}
async function spielen(abfragen) {
  const gesehen = new Map();
  for (const o of abfragen) {
    const k = JSON.stringify(o.queryKey);
    if (!gesehen.has(k)) gesehen.set(k, await o.queryFn());
  }
  return [...gesehen.values()].reduce((s, v) => s + bytes(v), 0);
}

beforeEach(() => { h.zaehler.katalog = 0; h.zaehler.koepfe = 0; });

describe("D2 · je Ansicht : kv wie heute, tables nur Köpfe", () => {
  for (const name of Object.keys(ANSICHTEN)) {
    it(`${name} · kv : la ligne entière, clé ["dokumente"]`, async () => {
      h.modus = "kv";
      const q = dokAbfragen(name);
      expect(q.length, "la vue pose sa requête de documents").toBeGreaterThan(0);
      expect(q.map((o) => o.queryKey)).toContainEqual(["dokumente"]);
      expect(await spielen(q)).toBe(ZEILE);
      expect(h.zaehler.koepfe).toBe(0);
    });
    it(`${name} · tables : les têtes seules, jamais la ligne`, async () => {
      h.modus = "tables";
      const q = dokAbfragen(name);
      expect(q.length).toBeGreaterThan(0);
      const b = await spielen(q);
      expect(h.zaehler.katalog, "aucune lecture de state:dokumente").toBe(0);
      expect(b).toBe(bytes(h.koepfe));
    });
  }
});

describe("D2 · Bytes je Boot (les six vues, une lecture par clé)", () => {
  const boot = async (modus) => { h.modus = modus; return spielen(Object.keys(ANSICHTEN).flatMap(dokAbfragen)); };
  it("kv : une ligne entière ; tables : les têtes, au moins cinq fois moins", async () => {
    const vorher = await boot("kv");
    const nachher = await boot("tables");
    expect(vorher).toBe(ZEILE);
    expect(nachher).toBe(bytes(h.koepfe));
    expect(nachher * 5).toBeLessThan(vorher);
    console.log(`[d2] Bytes je Boot (Bank, 400 Fiches) : kv ${vorher} → tables ${nachher} (× ${(vorher / nachher).toFixed(1)})`);
  });
  it("dual : comme kv (rien ne change avant tables)", async () => {
    expect(await boot("dual")).toBe(ZEILE);
  });
});
