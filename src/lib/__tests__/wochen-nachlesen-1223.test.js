// K11 · 23.12.2026, clé perf:wochen_nachlesen_1223 : beaucoup de semaines se relisent par vagues. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { wochenVorleser, vorgelesen, wochenNachlesenAn, spaeterInGruppen, _vorgelesenLeeren } from "../wochenNachlesen1223.js";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerErneut, leseFehlerListe, leseFehlerLeserSetzen, leseFehlerRelesenSetzen, _leseFehlerVergessen } from "../leseFehler.js";

const an = (v = "an") => schalterLeserSetzen(() => ({ "perf:wochen_nachlesen_1223": v }));
afterEach(() => { schalterLeserSetzen(null); _vorgelesenLeeren(); _leseFehlerVergessen(); leseFehlerLeserSetzen(null); leseFehlerRelesenSetzen(null); });
const TAGS = Array.from({ length: 26 }, (_, i) => `W${i + 1}`), woche = (t) => ({ tag: t });
/** La boucle d'App.jsx, réduite à ses lectures. */
const lauf = async (tags, lesen, einzeln, o = {}) => { const v = wochenVorleser(tags, { lesen, ...o }), aus = []; for (const t of tags) { const am = await v(t), vor = vorgelesen(t); aus.push([t, vor ? vor.w : await einzeln(t), am]); } return aus; };

describe("la relecture par vagues", () => {
  it("clé absente ou autre : rien n'est lu d'avance", async () => {
    const lesen = vi.fn(), einzeln = vi.fn(async (t) => woche(t)); await lauf(TAGS, lesen, einzeln); an("1"); expect(wochenNachlesenAn()).toBe(false); await lauf(TAGS, lesen, einzeln); expect(lesen).not.toHaveBeenCalled(); expect(einzeln).toHaveBeenCalledTimes(52);
  });
  it("26 semaines : deux vagues, aucune lecture isolée ; chacune porte l'instant où SA vague est partie", async () => {
    an(); let uhr = 0; const lesen = vi.fn(async (l) => { uhr += 100; return l.map(woche); }), einzeln = vi.fn(), r = await lauf(TAGS, lesen, einzeln, { jetzt: () => uhr });
    expect(lesen.mock.calls.map(([l]) => l.length)).toEqual([20, 6]); expect(einzeln).not.toHaveBeenCalled(); expect(r.map(([t, w]) => [t, w.tag])).toEqual(TAGS.map((t) => [t, t])); expect([r[0][2], r[19][2], r[20][2]]).toEqual([0, 0, 100]);
  });
  it("une à trois semaines : comme avant", async () => { an(); const lesen = vi.fn(), einzeln = vi.fn(async (t) => woche(t)); await lauf(TAGS.slice(0, 3), lesen, einzeln); expect(lesen).not.toHaveBeenCalled(); expect(einzeln).toHaveBeenCalledTimes(3); });
  it("la vague tombe : semaine par semaine, une seule fois par vague", async () => { an(); const lesen = vi.fn(async () => { throw new Error("weg"); }), einzeln = vi.fn(async (t) => woche(t)); await lauf(TAGS.slice(0, 8), lesen, einzeln); expect(lesen).toHaveBeenCalledTimes(1); expect(einzeln).toHaveBeenCalledTimes(8); });
  it("supprimée = null, rendue telle quelle ; en cours de frappe : pas dans la vague", async () => {
    an(); const lesen = vi.fn(async (l) => l.map((t) => (t === "W2" ? null : woche(t)))), r = await lauf(TAGS.slice(0, 5), lesen, vi.fn(async () => "einzeln"), { tippt: (t) => t === "W4" });
    expect(lesen.mock.calls[0][0]).toEqual(["W1", "W2", "W3", "W5"]); expect(r[1][1]).toBe(null);
  });
  it("ce qui a été pris n'est plus rendu", async () => { an(); await wochenVorleser(TAGS, { lesen: async (l) => l.map(woche) })("W1"); expect(vorgelesen("W1").w.tag).toBe("W1"); expect(vorgelesen("W1")).toBe(null); });
  it("App.jsx : la garde de frappe et l'ordre des réponses restent ; l'instant vient de la vague", () => {
    const s = fs.readFileSync("src/legacy/App.jsx", "utf8"), i = s.indexOf("const losAm=await vorleser(tag);"), b = s.slice(i, i + 900); expect(i).toBeGreaterThan(0); expect(b).toMatch(/const w=await planungRepository\.readWeek\(tag,\{basis:false\}\)/); expect(b).toMatch(/!inTipparbeit\(tag\)&&antwortAnwenden\("plan:week:"\+tag,losAm\)/); expect(s).toMatch(/wochenLesen\(l,\{basis:false,werfen:true\}\)/);
  });
});

describe("« Erneut laden »", () => {
  const KEYS = [...TAGS.slice(0, 6).map((t) => "plan:week:" + t), "state:material"], fallen = () => KEYS.forEach((k) => leseFehlerMelden(k, new Error("Netz")));
  const spiel = async (heilt = () => true) => { const gelesen = []; leseFehlerLeserSetzen(async (k) => { gelesen.push(k); leseFehlerFrei(k); }); leseFehlerRelesenSetzen(async (keys) => { gelesen.push("ALLE " + keys.length); keys.filter(heilt).forEach(leseFehlerFrei); }); fallen(); const noch = await leseFehlerErneut(null); return { gelesen, noch }; };
  it("AUS : chaque clé seule, puis l'écran", async () => { const { gelesen } = await spiel(); expect(gelesen).toEqual([...KEYS, "ALLE 7"]); });
  it("AN : les semaines partent avec l'écran, le reste seul ; tout est guéri", async () => { an(); const { gelesen, noch } = await spiel(); expect(gelesen).toEqual(["state:material", "ALLE 7"]); expect(noch).toBe(false); expect(leseFehlerListe()).toEqual([]); });
  it("AN : une semaine que l'écran n'a pas relue (frappe en cours) est lue seule après", async () => { an(); const { gelesen, noch } = await spiel((k) => k !== "plan:week:W3"); expect(gelesen).toEqual(["state:material", "ALLE 7", "plan:week:W3"]); expect(noch).toBe(false); });
  it("sans l'écran, ou peu de semaines : comme avant", () => { an(); expect(spaeterInGruppen(KEYS, false).size).toBe(0); expect(spaeterInGruppen(KEYS.slice(0, 3), true).size).toBe(0); });
});
