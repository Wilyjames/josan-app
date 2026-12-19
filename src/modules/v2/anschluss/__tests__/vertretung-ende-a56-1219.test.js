// ============================================================
//  A56 n°29 (19.12.2026, V2-SELBST) — vertretungSicht1219.js : la fin réelle de la suppléance retire la vue V2.
//  ⓪ AUS : même objet, aucune lecture du serveur ; ① jour Berlin → minutes (été, hiver) ; ② AN pendant : les droits du
//  profil remplacé s'ajoutent (table des droits, aucun nom de rôle) ; ③ à 00:00 Berlin du jour du retour : plus rien ;
//  ④ bis null : tant que la lecture le dit ; ⑤ même fonction pour l'écran, le lien enregistré, l'assistant (verdiktFuerLeser) ;
//  ⑥ erreur / 42883 / 42501 → aucune suppléance ; ⑦ autre compte : rien de l'ancien ; ⑧ l'assistant de src/lib non branché.
// ============================================================
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";
import { leserAus, verdiktFuerLeser, aktuellerLeser } from "../sicht.js";
import { setRechteZeilen, rechteStand } from "../../../../lib/rechteSpeicher.js";
import { VERTRETUNG_ENDE_SCHALTER, berlinTagBeginnMin, zeilenLesen, gueltige, mitVertretung1219, vertretungStand1219,
  vertretungLesen1219, _vertretungLeeren1219 } from "../vertretungSicht1219.js";

const ROLLEN = { "ansicht.plan": ["einsatzleiter", "fuhrpark"], "ansicht.fzliste": ["fuhrpark"] };
const rollen = (r) => ROLLEN[r] || [];
const leser = (o) => leserAus({ ...o, rollen });
const an = () => schalterLeserSetzen(() => ({ [VERTRETUNG_ENDE_SCHALTER]: "an" }));
const ms = (iso) => Date.parse(iso);
const ZEILE = { profil: "fuhrpark", durch: "einsatzleiter", datum: "2026-12-19", bis: "2026-12-22" };
function client(antwort) { const c = { n: 0, rpc: async (name) => { c.n += 1; c.name = name; if (antwort instanceof Error) throw antwort; return antwort; } }; return c; }
const warte = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); akteurLeserSetzen(null); _appTorLeeren(); _vertretungLeeren1219(); });

describe("A56 n°29 — fin réelle de la suppléance dans le lecteur V2", () => {
  it("⓪ AUS : même objet, clé de mémo 0, aucune lecture", async () => {
    const c = client({ data: [ZEILE], error: null }); appTorSetzen({ supabase: () => c });
    akteurLeserSetzen(() => ({ name: "A", drole: "einsatzleiter" }));
    const L = leser({ profil: "einsatzleiter" });
    expect(vertretungStand1219(ms("2026-12-20T10:00:00Z"))).toBe(0);
    expect(mitVertretung1219(L, leser, ms("2026-12-20T10:00:00Z"), zeilenLesen([ZEILE]))).toBe(L);
    await warte(); expect(c.n).toBe(0);
  });

  it("① 00:00 Europe/Berlin en minutes (hiver +1, été +2) ; illisible → null", () => {
    expect(berlinTagBeginnMin("2026-12-22") * 60000).toBe(ms("2026-12-21T23:00:00Z"));
    expect(berlinTagBeginnMin("2026-07-01") * 60000).toBe(ms("2026-06-30T22:00:00Z"));
    expect(berlinTagBeginnMin("2026-03-29") * 60000).toBe(ms("2026-03-28T23:00:00Z"));   // jour du passage à l'heure d'été
    expect(berlinTagBeginnMin("2026-10-25") * 60000).toBe(ms("2026-10-24T22:00:00Z"));   // jour du retour à l'heure d'hiver
    expect(berlinTagBeginnMin("morgen")).toBeNull();
    expect(zeilenLesen([{ profil: "x", datum: "nie" }, { profil: "", datum: "2026-12-19" }, { profil: "y", datum: "2026-12-19", bis: "??" }])).toEqual([]);
  });

  it("② pendant : droits du profil remplacé ajoutés ; ③ à 00:00 Berlin du retour : retirés", () => {
    an();
    const z = zeilenLesen([ZEILE]);
    const L = leser({ profil: "einsatzleiter" });
    expect(L.darf.fuhrpark).toBe(false);
    const M = mitVertretung1219(L, leser, ms("2026-12-21T22:59:00Z"), z);
    expect(M.darf.fuhrpark).toBe(true);
    expect(M.darf.plan).toBe(true);
    expect(M.profil).toBe("einsatzleiter");
    expect(M.vertretung).toEqual([{ profil: "fuhrpark", bis: "2026-12-22" }]);
    expect(Object.isFrozen(M) && Object.isFrozen(M.darf)).toBe(true);
    expect(mitVertretung1219(L, leser, ms("2026-12-21T23:00:00Z"), z)).toBe(L);
    expect(mitVertretung1219(L, leser, ms("2026-12-18T22:59:00Z"), z)).toBe(L);   // avant le jour de la lecture
  });

  it("④ bis null : valide tant que la lecture le dit (pas de date inventée)", () => {
    an();
    const z = zeilenLesen([{ ...ZEILE, bis: null }]);
    expect(z[0].bis).toBeNull();
    expect(gueltige(z, Math.floor(ms("2027-01-30T10:00:00Z") / 60000)).length).toBe(1);
    expect(mitVertretung1219(leser({ profil: "einsatzleiter" }), leser, ms("2026-12-25T10:00:00Z"), z).vertretung).toEqual([{ profil: "fuhrpark", bis: null }]);
  });

  it("⑤ même lecteur pour écran, lien enregistré et assistant : le verdict Fahrzeug suit l'échéance", () => {
    an();
    const z = zeilenLesen([ZEILE]);
    const v = { id: "v1", domaene: "fahrzeug", zustand: "bereit", zeile: "Fahrzeug frei", gruende: [], fehlend: [], quellen: {} };
    const L = leser({ profil: "einsatzleiter" });
    expect(verdiktFuerLeser(v, L)).toBeNull();
    expect(verdiktFuerLeser(v, mitVertretung1219(L, leser, ms("2026-12-20T08:00:00Z"), z))).not.toBeNull();
    expect(verdiktFuerLeser(v, mitVertretung1219(L, leser, ms("2026-12-22T08:00:00Z"), z))).toBeNull();
    const src = readFileSync(new URL("../vertretungSicht1219.js", import.meta.url), "utf8");
    expect(src).toMatch(/import \{ zugriff \} from "\.\.\/propagation\/sichtbarkeit\.js"/);
    expect(src).not.toMatch(/chefin|einsatzleiter|teamleiter|fuhrpark|supabase\.js|lohn/i);   // aucun nom de rôle, aucune paie
  });

  it("⑥ lecture : la fonction du serveur ; erreur, 42883, 42501, exception → aucune suppléance", async () => {
    an(); akteurLeserSetzen(() => ({ name: "A", drole: "einsatzleiter" }));
    const ok = client({ data: [ZEILE], error: null });
    expect(await vertretungLesen1219(ok, ms("2026-12-20T08:00:00Z"))).toHaveLength(1);
    expect(ok.name).toBe("zwilling_vertretung_bis_lesen");
    for (const a of [{ data: null, error: { code: "42883" } }, { data: null, error: { code: "42501" } }, new Error("netz")]) {
      expect(await vertretungLesen1219(client(a), ms("2026-12-20T08:00:00Z"))).toEqual([]);
    }
    expect(await vertretungLesen1219(null)).toEqual([]);
  });

  it("⑦ clé de mémo : lit une fois par compte, change à l'échéance ; autre compte : rien de l'ancien", async () => {
    an();
    const c = client({ data: [ZEILE], error: null }); appTorSetzen({ supabase: () => c });
    let a = { name: "A", drole: "einsatzleiter" }; akteurLeserSetzen(() => a);
    const t = ms("2026-12-20T08:00:00Z");
    expect(vertretungStand1219(t)).toBe("|v:");   // lecture partie, pas encore là
    await warte();
    expect(vertretungStand1219(t + 1000)).toBe("|v:fuhrpark");
    expect(vertretungStand1219(t + 9 * 60000)).toBe("|v:fuhrpark");
    expect(c.n).toBe(1);   // une lecture par compte et par 10 min
    const ende = ms("2026-12-21T23:00:00Z");
    expect(vertretungStand1219(ende - 1)).toBe("|v:fuhrpark"); await warte(); expect(c.n).toBe(2);   // relue après 10 min
    expect(vertretungStand1219(ende)).toBe("|v:");   // échéance : la clé change, le lecteur est refait
    a = { name: "B", drole: "einsatzleiter" };
    expect(vertretungStand1219(t + 2000)).toBe("|v:");
    expect(mitVertretung1219(leser({ profil: "einsatzleiter" }), leser, t + 2000).darf.fuhrpark).toBe(false);
    await warte(); expect(c.n).toBe(3);
  });

  it("⑧ limite : l'assistant de src/lib ne lit aucune suppléance (AssistentFrage.jsx épinglé, rien branché)", () => {
    const src = readFileSync(new URL("../vertretungSicht1219.js", import.meta.url), "utf8");
    expect(src).toMatch(/Limite : src\/lib\/assistent/);
    expect(src).not.toMatch(/from "[^"]*lib\/assistent/);
  });
  it("⑨ sicht.js#aktuellerLeser, clé AUS : le lecteur d'hier (mêmes valeurs, même objet mémo, aucune lecture)", async () => {
    const c = client({ data: [ZEILE], error: null }); appTorSetzen({ supabase: () => c });
    setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "fuhrpark", permission: "ansicht.fzliste" }]);
    akteurLeserSetzen(() => ({ name: "A9", drole: "einsatzleiter" }));
    const L = aktuellerLeser();
    expect(L).toEqual(leserAus({ profil: "einsatzleiter" }));
    expect("vertretung" in L).toBe(false);
    expect(aktuellerLeser()).toBe(L);
    expect(rechteStand() + vertretungStand1219()).toBe(rechteStand());   // clé de mémo : le nombre d'hier
    await warte(); expect(c.n).toBe(0);
    const src = readFileSync(new URL("../sicht.js", import.meta.url), "utf8").split("\n");
    expect(src.length).toBe(202);   // 201 lignes + fin de fichier : aucune ligne ajoutée
    expect(src.filter((l) => /\bVERTR\b|vertretungPorteSetzen/.test(l))).toHaveLength(3);   // QUELLEN 19.12 : les 3 lignes A56 passent par la porte (import → porte, stand, mit) ; sicht.js n'importe plus vertretungSicht1219
  });

  it("⑩ sicht.js#aktuellerLeser, clé AN : vue Fuhrpark pendant, retirée à 00:00 Berlin du jour du retour", async () => {
    an(); vi.useFakeTimers({ toFake: ["Date"] });
    const c = client({ data: [ZEILE], error: null }); appTorSetzen({ supabase: () => c });
    setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "fuhrpark", permission: "ansicht.fzliste" }]);
    akteurLeserSetzen(() => ({ name: "A10", drole: "einsatzleiter" }));
    vi.setSystemTime(new Date("2026-12-21T22:55:00Z"));
    expect(aktuellerLeser().darf.fuhrpark).toBe(false);   // lecture partie
    await warte();
    vi.setSystemTime(new Date("2026-12-21T22:59:59Z"));   // 23:59:59 Berlin
    const M = aktuellerLeser();
    expect(M.darf.fuhrpark).toBe(true);
    expect(M.vertretung).toEqual([{ profil: "fuhrpark", bis: "2026-12-22" }]);
    expect(JSON.stringify(M)).not.toMatch(/krank|urlaub|abwesen|grund/i);   // jamais de motif d'absence
    vi.setSystemTime(new Date("2026-12-21T23:00:00Z"));   // 00:00 Berlin, jour du retour
    const N = aktuellerLeser();
    expect(N.darf.fuhrpark).toBe(false);
    expect("vertretung" in N).toBe(false);
    expect(c.n).toBe(1);
  });
});
