// ============================================================
//  13.11.2026 · M3.vitesse — W1 pour le 37. preuves-36 (…zjqj) : au navigateur,
//  Wochenplan (Dispo), `rpc/verlauf_seite` part encore DEUX fois avec la borne
//  arrondie. CAUSE (lecture du code, reproduite ici) : les deux lectures n'ont
//  pas le même DOMAINE.
//   - RichtigstellungMarke.jsx:50 → verlaufFuerMarke(verlaufListe) : hors mode
//     « tables » (le monde du banc : read_from.verlauf absent = « kv »), repli
//     `verlaufListe()` → tabelleLesen({ domaene: null }) ;
//   - App.jsx:7031 (PlanEdit, style de planification) → verlaufListe("plan")
//     → tabelleLesen({ domaene: "plan" }).
//  Deux clés de partage en vol (verlaufTabelle.js:160) → deux verlauf_seite.
//  La Marke est un ENFANT de l'écran : son useEffect part avant celui du parent,
//  la lecture large est donc en vol quand « plan » arrive.
//  CORRECTION (verlaufTabelle.js, tabelleLesen) : un domaine précis se prend
//  dans la lecture large EN VOL (même fenêtre, sans ref), filtrée comme le
//  serveur (domaene ≠ "app") ; large coupée ou en échec → sa propre lecture.
//  Le serveur doublé ci-dessous filtre et pagine comme verlauf_seite (SQL
//  20261103177500 : domaene = p OU domaene_roh = p ; rendu coalesce(roh, domaene)).
//  ROUGE sur le 36 (2 verlauf_seite), VERT avec la correction. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";

const Z = vi.hoisted(() => ({ rufe: [], los: null, zeilen: [], fehler: false }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, a) => {
  Z.rufe.push([name, a]);
  if (Z.los) await Z.los;
  if (name === "app_state_schreibbar") return { data: false, error: null };
  if (name !== "verlauf_seite") return { data: [], error: null };
  if (Z.fehler && a.p_domaene == null) return { data: null, error: { code: "57014", message: "Zeitüberschreitung (doublée)" } };
  const passt = (z) => (a.p_domaene == null || z.domaene_db === a.p_domaene || z.roh === a.p_domaene)
    && (!a.p_von || z.ts >= a.p_von) && (!a.p_bis || z.ts < a.p_bis)
    && (!a.p_vor_am || z.ts < a.p_vor_am || (z.ts === a.p_vor_am && z.server_id < a.p_vor_id));
  const data = Z.zeilen.filter(passt).sort((x, y) => (x.ts < y.ts ? 1 : x.ts > y.ts ? -1 : y.server_id - x.server_id)).slice(0, a.p_limit)
    .map((z) => ({ id: z.id, server_id: z.server_id, ts: z.ts, domaene: z.roh ?? z.domaene_db, aktion: z.aktion }));
  return { data, error: null };
} } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "kv" }));

const JETZT = Date.parse("2026-11-13T07:00:00.100Z");
const welt = (n) => {
  const D = ["plan", "notifications", "lohn", "app", "plan", "zeitbefund"];
  Z.zeilen = Array.from({ length: n }, (_, i) => {
    const d = D[i % D.length];
    return { id: "e" + i, server_id: i + 1, ts: new Date(JETZT - (i % 900) * 600000 - i).toISOString(), domaene_db: d, roh: d === "app" ? "plan" : undefined, aktion: "a" + (i % 7) };
  });   // « app » porte un domaene_roh = "plan" : le serveur le rend comme « plan » et le trouve AUSSI sous p_domaene = "plan"
};
const seiten = () => Z.rufe.filter(([n]) => n === "verlauf_seite");
/** Le montage du Wochenplan : la Marke (enfant) d'abord, PlanEdit ensuite, à 3 ms. */
async function montage() {
  const { verlaufListe } = await import("../../lib/verlauf.js");
  const { verlaufFuerMarke } = await import("../../lib/verlaufMarke.js");
  vi.setSystemTime(JETZT);
  let frei; Z.los = new Promise((r) => { frei = r; });
  const marke = verlaufFuerMarke(verlaufListe);
  await Promise.resolve();
  vi.setSystemTime(JETZT + 3);
  const plan = verlaufListe("plan");
  await new Promise((r) => setTimeout(r, 30));
  Z.los = null; frei();
  return { marke: await marke, plan: await plan };
}
/** La lecture « plan » SEULE, comme avant (référence d'égalité). */
async function planAllein() {
  const { verlaufListe } = await import("../../lib/verlauf.js");
  vi.setSystemTime(JETZT + 3);
  return verlaufListe("plan");
}
const nackt = (l) => JSON.parse(JSON.stringify(l));

describe("W1-37 · Wochenplan : un seul verlauf_seite (Marke + PlanEdit)", () => {
  beforeAll(async () => { await import("../../supabase.js"); vi.useFakeTimers({ toFake: ["Date"] }); });
  afterEach(() => { Z.los = null; Z.fehler = false; Z.rufe.length = 0; });

  it("montage : 1 verlauf_seite ; « plan » rend EXACTEMENT ce que sa propre lecture rendait", async () => {
    welt(300);
    const { marke, plan } = await montage();
    expect(seiten().map(([, a]) => a.p_domaene), "verlauf_seite par ouverture").toEqual([null]);
    Z.rufe.length = 0;
    const ref = await planAllein();
    expect(seiten().map(([, a]) => a.p_domaene), "la référence lit bien sous « plan »").toEqual(["plan"]);
    expect(plan.length).toBeGreaterThan(0);
    expect(nackt(plan)).toEqual(nackt(ref));
    expect(plan.some((e) => e.id === "e3"), "la ligne « app » au domaene_roh « plan » est là, comme au serveur").toBe(true);
    expect(marke.length).toBe(300);
    plan[0].aktion = "x";
    expect(marke.find((e) => e.id === plan[0].id).aktion, "copies séparées").not.toBe("x");
  });

  it("lecture large COUPÉE (> 5000 lignes) : « plan » refait sa propre lecture, résultat identique", async () => {
    welt(5300);
    const { plan } = await montage();
    expect(seiten().filter(([, a]) => a.p_domaene === "plan").length, "« plan » relu à part").toBeGreaterThan(0);
    Z.rufe.length = 0;
    expect(nackt(plan)).toEqual(nackt(await planAllein()));
  }, 60000);

  it("lecture large en ÉCHEC : « plan » refait sa propre lecture et la rend", async () => {
    welt(120);
    Z.fehler = true;
    const { plan } = await montage();
    expect(seiten().filter(([, a]) => a.p_domaene === "plan").length).toBe(1);
    Z.fehler = false; Z.rufe.length = 0;
    expect(nackt(plan)).toEqual(nackt(await planAllein()));
  });

  it("le domaine « app » ne se prend jamais dans la lecture large (domaene_roh)", async () => {
    welt(60);
    const { verlaufListe } = await import("../../lib/verlauf.js");
    vi.setSystemTime(JETZT);
    let frei; Z.los = new Promise((r) => { frei = r; });
    const a = verlaufListe(); const b = verlaufListe("app");
    await new Promise((r) => setTimeout(r, 30)); Z.los = null; frei();
    await Promise.all([a, b]);
    expect(seiten().map(([, x]) => x.p_domaene).sort()).toEqual(["app", null].sort());
  });
});
