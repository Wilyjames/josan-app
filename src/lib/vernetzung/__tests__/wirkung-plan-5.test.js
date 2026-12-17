// ============================================================
//  VERNETZUNG V6.plan.5 (17.12.2026) — le rappel d'une Anforderung en retard (wirkung/plan.js) :
//   ① seules les Anforderungen « ueberfaellig » (ni erledigt, ni zurückgezogen, ni dans les temps) ; lecture illisible → rien
//   ② une proposition par Anforderung et par jour de Berlin (la clé porte le jour) ; brouillon : l'id et le nombre ouvert
//   ③ niveau 4 réglé : plafonné à 3 (wartet_ja) ; Ja → anforderungenRepository.erinnern([id]) ; clé plan AUS : rien
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ liste: [], rufe: [] }));
vi.mock("../../../modules/anforderungen/anforderungen.js", async (orig) => ({ ...(await orig()), anforderungenRepository: {
  lesen: async () => R.liste, erinnern: async (ids) => { R.rufe.push(ids); return ids.length; } } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, _bancLaufLeeren } from "../lauf.js";
import { _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { jaSagen } from "../ausfuehren.js";
import { PLAN_AUSLOESER } from "../wirkung/plan.js";

const ID = "pl.anforderungen.anforderungStellen.anforderungErinnern";
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:plan_1214"].includes(k)); autopilotStufenSetzen({ plan: n }); };
const finden = (jetzt) => PLAN_AUSLOESER.find((a) => a.id === ID).finden(new Map(), jetzt);
const ANF = (id, x = {}) => ({ id, typ: "dokument", gesamt: 3, erledigt: 1, ueberfaellig: 0, zurueckgezogen_am: null, details: { text: "Max Beispiel" }, ...x });
function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => {} };
}
beforeEach(() => { R.liste = []; R.rufe = []; _bancLaufLeeren(); _bancGestenLeeren(); });
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.plan.5 · ① ② le déclencheur", () => {
  it("seulement les Anforderungen en retard ; clé par jour de Berlin ; lecture illisible → rien", async () => {
    R.liste = [ANF("a1", { ueberfaellig: 2 }), ANF("a2"), ANF("a3", { ueberfaellig: 1, erledigt: 3 }), ANF("a4", { ueberfaellig: 1, zurueckgezogen_am: "2026-12-16T08:00:00Z" })];
    expect(await finden(new Date("2026-12-17T22:30:00Z"))).toEqual([{ schluessel: "pl.anforderungErinnern:a1:2026-12-17", ctx: { anforderung: "a1", offen: "2" } }]);
    expect((await finden(new Date("2026-12-17T23:30:00Z")))[0].schluessel).toBe("pl.anforderungErinnern:a1:2026-12-18");   // minuit à Berlin
    R.liste = null; expect(await finden(new Date("2026-12-17T10:00:00Z"))).toEqual([]);
  });
});

describe("V6.plan.5 · ③ niveaux et exécution", () => {
  it("clé plan AUS : rien ; AN niveau 4 : wartet_ja (plafond 3) ; Ja → erinnern([id]) ; aucun nom dans le brouillon", async () => {
    R.liste = [ANF("a1", { ueberfaellig: 2 })];
    autopilot(4);
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); await wirkungLaden();
    const S0 = server(); await vernetzungLauf(S0); expect(S0.db.size).toBe(0);
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("plan")]); await wirkungLaden();
    const S = server(); await vernetzungLauf(S);
    const a = [...S.db.values()].find((x) => x.geste === ID);
    expect(a.status).toBe("wartet_ja");
    expect(JSON.stringify(a.entwurf)).not.toMatch(/Beispiel/);
    expect(await jaSagen(a, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.rufe).toEqual([["a1"]]);
  }, 60000);
});
