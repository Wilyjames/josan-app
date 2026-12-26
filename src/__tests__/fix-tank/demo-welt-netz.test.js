// FIX-TANK · point 0 — en monde palette (DEV, ?dev=ma&welt=palette), le client Supabase ne joint JAMAIS une base réelle.
// Fuites mesurées le 08.11 (navigateur, hôtes externes coupés) : plan_wochen (Tank) et schulungen (Profil).
// Mutants : la garde retirée de supabase.js → ROUGE ; la garde qui laisse passer → ROUGE.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { demoWeltFetch, demoWeltOhneNetz } from "../../lib/demoWeltNetz.js";

const SUPA = readFileSync(fileURLToPath(new URL("../../supabase.js", import.meta.url)), "utf8");
// 14.11.2026 (train 41, M4.SOCLE-RESEAU, item C5) — LE MEMBRE `auth` DES OPTIONS EST ADMIS, LE FILET NE BOUGE PAS.
// C5 donne à auth-js un adaptateur de magasin (`sitzungsSpeicher`, lib/sitzungsmagazin.js : module FEUILLE sans
// aucun import, getItem/setItem/removeItem sur le localStorage — aucun fetch, aucune requête, donc rien de neuf
// à retenir pour la garde). Le câblage du fetch est inchangé, mot pour mot. Ce qui change ici : les options ne
// sont plus forcément le SEUL membre `global`, donc l'expression admet `, auth: { storage: sitzungsSpeicher(…) }`
// — et seulement lui, entre `global` et la fermeture : un second `global`, ou le câblage déplacé hors de `global`,
// restent ROUGES (les deux mutants ajoutés plus bas le mesurent).
// M13, 04.12 (016386a208, diag:fehler_zaehler, AUS) — le fetch du client est désormais enveloppé, AU-DEHORS, par
// `fehlerZaehlerFetch(…)` (lib/fehlerZaehler.js) : un pur observateur — chaque requête appelle la fonction intérieure,
// donc passe par demoWeltFetch ; son envoi (client_fehler_zaehlen) passe par supabase.rpc, donc par la même garde.
// L'expression l'admet en option, comme frischeFetch ; la garde demoWeltFetch reste exigée au cœur, mot pour mot.
// HOTFIX 25.12 (netz:lese_sammler_1225) : le sammler s'intercale AU-DEDANS ; il n'est admis que s'il a lui-même demoWeltFetch pour seul fetch.
const sammlerDicht = (q) => !q.includes("SAMMLER ||") || q.includes("var SAMMLER = sammelFetch((u, o) => demoWeltFetch(globalThis.fetch)(u, o), {");
const verdrahtet = (q) => sammlerDicht(q) && /import \{ demoWeltFetch \} from "\.\/lib\/demoWeltNetz\.js";/.test(q)
  && /createClient\(welt\.url, welt\.key, \{ global: \{ fetch: (?:fehlerZaehlerFetch\()?(?:frischeFetch\()?(?:teilenFetch\()?ohneSitzungFetch\(\(\) => (?:SAMMLER \|\| )?demoWeltFetch\(globalThis\.fetch\)\)\)?\)?\)? \}(?:, auth: \{ storage: sitzungsSpeicher\(.*?\) \})? \}\)/.test(q);

async function sendetNachAussen(wrap, aktiv) {
  const echt = vi.fn(async () => new Response("[]", { status: 200 }));
  const f = wrap(echt, () => aktiv);
  for (const u of ["https://uvtruhrykxkvjutbzkup.supabase.co/rest/v1/plan_wochen?select=tag,monday",
                   "https://uvtruhrykxkvjutbzkup.supabase.co/rest/v1/schulungen?select=id"]) await f(u).catch(() => {});
  return echt.mock.calls.length;
}

describe("Demo-Welt palette · kein Netz", () => {
  it("le monde palette se reconnaît en DEV seulement", () => {
    expect(demoWeltOhneNetz(true, "?dev=ma&welt=palette&mid=ma-13")).toBe(true);
    expect(demoWeltOhneNetz(true, "?demo=ma&welt=palette")).toBe(true);
    expect(demoWeltOhneNetz(false, "?dev=ma&welt=palette")).toBe(false);
    expect(demoWeltOhneNetz(true, "?dev=ma")).toBe(false);
    expect(demoWeltOhneNetz(true, "?dev=ma&welt=oktober")).toBe(false);
  });
  it("en palette : aucune requête ne part ; refus local 400 DEMO_WELT, que postgrest-js ne rejoue pas (ni 503/520, ni rejet réseau)", async () => {
    expect(await sendetNachAussen(demoWeltFetch, true)).toBe(0);
    const r = await demoWeltFetch(async () => new Response("[]"), () => true)("https://x.supabase.co/rest/v1/schulungen?select=id");
    expect(r.status).toBe(400); expect((await r.json()).code).toBe("DEMO_WELT");
  });
  it("hors palette : le fetch réel passe, inchangé", async () => {
    expect(await sendetNachAussen(demoWeltFetch, false)).toBe(2);
  });
  it("supabase.js passe chaque requête du client par la garde", () => { expect(verdrahtet(SUPA)).toBe(true); });
  it("Mutant : la garde retirée de supabase.js → ROUGE", () => {
    const mut = SUPA.replace("ohneSitzungFetch(() => SAMMLER || demoWeltFetch(globalThis.fetch))", "ohneSitzungFetch(() => SAMMLER || globalThis.fetch)");
    expect(mut).not.toBe(SUPA); expect(verdrahtet(mut)).toBe(false);
  });
  it("Mutant : le sammler lit sans la garde → ROUGE", () => {
    const mut = SUPA.replace("sammelFetch((u, o) => demoWeltFetch(globalThis.fetch)(u, o), {", "sammelFetch((u, o) => globalThis.fetch(u, o), {");
    expect(mut).not.toBe(SUPA); expect(verdrahtet(mut)).toBe(false);
  });
  it("Mutant : un SECOND `global: { fetch }` glissé après `auth` → ROUGE (il écraserait le filet)", () => {
    const mut = SUPA.replace(/(auth: \{ storage: sitzungsSpeicher\(.*?\) \})/, "$1, global: { fetch: globalThis.fetch }");
    expect(mut).not.toBe(SUPA); expect(verdrahtet(mut)).toBe(false);
  });
  it("Mutant : le câblage déplacé hors de `global` → ROUGE", () => {
    const mut = SUPA.replace("{ global: { fetch: fehlerZaehlerFetch(frischeFetch(teilenFetch(ohneSitzungFetch(() => SAMMLER || demoWeltFetch(globalThis.fetch))))) }",
      "{ global: { fetch: globalThis.fetch }, x: { fetch: fehlerZaehlerFetch(frischeFetch(teilenFetch(ohneSitzungFetch(() => SAMMLER || demoWeltFetch(globalThis.fetch))))) }");
    expect(mut).not.toBe(SUPA); expect(verdrahtet(mut)).toBe(false);
  });
  it("Mutant : une garde qui laisse passer → ROUGE", async () => {
    const durchlaessig = (f) => (i, o) => f(i, o);
    expect(await sendetNachAussen(durchlaessig, true)).not.toBe(0);
  });
});

// Les deux appelants mesurés (audit de C, 08.11) se taisent d'eux-mêmes en palette ; le filet du client n'a rien à retenir.
const PLAN = readFileSync(fileURLToPath(new URL("../../data/repositories/planung.js", import.meta.url)), "utf8");
const UW = readFileSync(fileURLToPath(new URL("../../lib/eigene-unterweisungen.js", import.meta.url)), "utf8");
const planStill = (q) => /async function listWeeksTables\(\) \{ if \(demoWeltOhneNetz\(\)\) return null;/.test(q) && /import \{ demoWeltOhneNetz \} from "\.\.\/\.\.\/lib\/demoWeltNetz\.js";/.test(q);
const uwStill = (q) => /if \(!r\.ok \|\| !supabase \|\| demoWeltOhneNetz\(\)\) return r;/.test(q) && /import \{ demoWeltOhneNetz \} from "\.\/demoWeltNetz\.js";/.test(q);
describe("Demo-Welt palette · les appelants se taisent", () => {
  it("planung.js · listWeeksTables (plan_wochen, Tank → useMeineWoche) ne part pas en palette", () => { expect(planStill(PLAN)).toBe(true); });
  it("eigene-unterweisungen.js · la table schulungen (Profil) ne part pas en palette", () => { expect(uwStill(UW)).toBe(true); });
  it("Mutant : garde de listWeeksTables retirée → ROUGE", () => {
    const mut = PLAN.replace("async function listWeeksTables() { if (demoWeltOhneNetz()) return null;", "async function listWeeksTables() {");
    expect(mut).not.toBe(PLAN); expect(planStill(mut)).toBe(false);
  });
  it("Mutant : garde d'eigeneUnterweisungen retirée → ROUGE", () => {
    const mut = UW.replace(" || demoWeltOhneNetz()) return r;", ") return r;");
    expect(mut).not.toBe(UW); expect(uwStill(mut)).toBe(false);
  });
});
