// ============================================================
//  K3-FIX-W1M-RECHTE · 30.10.2026 — Audit 20 (Rechte und Rollen), Paket W1-m.
//
//  ① 20-H1 · la Disposition suit un droit changé sans clic : le numéro de la
//    table change à chaque pose (instantané de useSyncExternalStore), la racine
//    `Dispo` s'y abonne AVANT de calculer menu et écran, et le menu tombe ;
//  ② 20-M1 · l'accueil vient du menu vivant : `ansicht.lage` (ou l'écran de
//    métier) retiré n'est plus l'accueil ; sans table, rien ne change ;
//  ③ 20-M7 · une rafale temps réel (40 lignes) = UNE relecture, après 0,3 s (23.12.2026,
//    ordre de COORD2 : un droit changé se voit en moins de 3 s ; avant : 2 s) ; deux relectures restent espacées de 2 s ;
//  ④ 20-M7 · la session « Mitarbeiter » ne lit pas la table au login ni au
//    temps réel ; la première question d'un droit la lit, une fois ;
//    la session « Disposition » lit au login, comme avant.
//  ROUGE SANS LE FIX : ① ② ③ ④.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };

async function frisch() {
  vi.resetModules();
  const sp = await import("../../lib/rechteSpeicher.js");
  const kat = await import("../../lib/rechteKatalog.js");
  const roles = await import("../../lib/roles.js");
  const zeilen = [];
  for (const e of kat.rechteKatalog()) for (const d of e.standard) if (sp.DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: sp.DROLE_ZU_ROLLE[d], permission: e.recht });
  return { sp, roles, zeilen };
}
const ohne = (zeilen, drole, sp, ...rechte) => zeilen.filter((z) => !(z.rolle === sp.DROLE_ZU_ROLLE[drole] && rechte.includes(z.permission)));

describe("W1-m · 20-H1 · la Dispo suit la table", () => {
  it("① le numéro change à chaque pose, la racine Dispo s'abonne, le menu tombe", async () => {
    const { sp, roles, zeilen } = await frisch();
    expect(typeof sp.rechteStand, "rechteStand (instantané)").toBe("function");
    let gerufen = 0; const ab = sp.rechteAbonnieren(() => { gerufen++; });
    sp.setRechteZeilen(zeilen); const s1 = sp.rechteStand();
    expect(roles.ansichtenVon("qm")).toContain("postfach");
    sp.setRechteZeilen(ohne(zeilen, "qm", sp, "ansicht.postfach")); const s2 = sp.rechteStand();
    expect(s2, "un nouvel instantané : React rend de nouveau").not.toBe(s1);
    expect(gerufen).toBe(2);
    expect(roles.ansichtenVon("qm")).not.toContain("postfach");
    ab();
    const live = readFileSync(new URL("../../lib/rechteLive.js", import.meta.url), "utf8");
    expect(live).toMatch(/useSyncExternalStore\(rechteAbonnieren, rechteStand/);
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const dispo = app.slice(app.indexOf("function Dispo(props){"), app.indexOf("const sitzung=dispoSitzung({drole,droleList:props.droleList"));
    // DROITS-FUITES B2 (06.11.2026) : la racine passe son profil (oui / non médical du serveur, verwaltung/medizinUrteil.js).
    expect(dispo, "Dispo appelle useRechteStand(drole) avant dispoSitzung").toMatch(/useRechteStand\(drole\);/);
    expect(app).toMatch(/import \{ useRechteStand \} from "\.\.\/lib\/rechteLive\.js";/);
  });
});

describe("W1-m · 20-M1 · l'accueil vient du menu vivant", () => {
  it("② lage retirée → écran de métier ; métier retiré aussi → premier du menu ; sans table → comme avant", async () => {
    const { sp, roles, zeilen } = await frisch();
    const vorher = Object.fromEntries(roles.ALLE_PROFILE.map((d) => [d, roles.startAnsicht(d)]));
    expect(vorher.qm).toBe("lage");
    sp.setRechteZeilen(zeilen);
    for (const d of roles.ALLE_PROFILE) expect(roles.startAnsicht(d), d + " : table = code").toBe(vorher[d]);
    //  31.10.2026 · Zug r363.4s — DIE REGEL STEHT IM TITEL, NICHT IM SCHIRMNAMEN.
    //  Hier stand `toBe("postfach")`. Das war richtig, solange `qm` keinen
    //  eigenen Schirm des Metiers hatte: `startAnsicht` fiel auf den ersten des
    //  Menüs, und das war `postfach`. Mit `ef032e588` (QCM LOS-R2 ·
    //  Inhaber-Entscheid C9, « écran QM comme écran métier ») steht
    //  `DROLE_START.qm = "qmcockpit"` (`roles.js:648`) und `qmcockpit` zuerst in
    //  `DISPO_ALLOW.qm` (`roles.js:540`) — `lage` entzogen landet `qm` jetzt auf
    //  seinem Metier. Der Titel dieser Klausel sagt genau das (« lage retirée
    //  → écran de métier »): rot war das Literal, nicht die Regel.
    //
    //  Darum steht hier kein Schirmname mehr. Der Schirm des Metiers wird
    //  gefragt (`metierAnsicht`), nicht notiert — ein Inhaber-Entscheid darf ihn
    //  verschieben, ohne diese Bank zur Lügnerin zu machen.
    sp.setRechteZeilen(ohne(zeilen, "qm", sp, "ansicht.lage"));
    expect(roles.ansichtenVon("qm")).not.toContain("lage");
    const metier = roles.metierAnsicht("qm");
    expect(roles.startAnsicht("qm"), "lage entzogen → der Schirm des Metiers").toBe(metier);
    //  Und das Metier dazu entzogen → der erste des LEBENDEN Menüs. Vorher nahm
    //  dieser Schritt `ansicht.postfach` weg und ließ das Metier stehen; seit C9
    //  prüfte er damit gar nicht mehr, was sein eigener Satz verspricht. Jetzt
    //  fällt der Schirm des Metiers wirklich weg — und `postfach` kommt als
    //  erster des Menüs von selbst wieder, ohne irgendwo zu stehen.
    sp.setRechteZeilen(ohne(zeilen, "qm", sp, "ansicht.lage", "ansicht." + metier));
    const menu = roles.ansichtenVon("qm");
    expect(menu, "der Schirm des Metiers ist wirklich entzogen").not.toContain(metier);
    expect(roles.startAnsicht("qm")).toBe(menu[0]);
    expect(menu).toContain(roles.startAnsicht("qm"));
    for (const d of roles.ALLE_PROFILE) expect(roles.ansichtenVon(d), d).toContain(roles.startAnsicht(d));
  });
});

function faux(session) {
  const f = { lesungen: 0, authCb: null, rtCb: null, sitzung: session };
  f.supabase = {
    from: (t) => ({ select: () => ({ order: () => ({ order: () => ({ range: async (ab) => { if (t === "role_permissions" && ab === 0) f.lesungen++; await flush(); return { data: t === "role_permissions" ? [{ rolle: "qualitaetsmanagement", permission: "x.y" }] : [], error: null }; } }),
      range: async () => ({ data: [], error: null }) }) }) }),
    auth: { onAuthStateChange: (cb) => { f.authCb = cb; }, getSession: async () => ({ data: { session: f.sitzung } }) },
    channel: () => ({ on: (_e, _o, cb) => { f.rtCb = cb; return { subscribe: () => ({}) }; } }),
  };
  return f;
}
const SPEICHER = new Map();
beforeEach(() => { SPEICHER.clear(); globalThis.localStorage = { getItem: (k) => (SPEICHER.has(k) ? SPEICHER.get(k) : null), setItem: (k, v) => SPEICHER.set(k, String(v)), removeItem: (k) => SPEICHER.delete(k) }; });
afterEach(() => { vi.useRealTimers(); delete globalThis.localStorage; });

describe("W1-m · 20-M7 · moins de lectures de role_permissions", () => {
  it("③ 40 événements temps réel → une relecture, 0,3 s après le premier ; la suivante pas avant 2 s", async () => {
    vi.resetModules(); vi.useFakeTimers();
    const { starteRechte } = await import("../../lib/rechte.js");
    const f = faux({ user: { id: "u1", email: "dispo@example.test" } });
    starteRechte(f.supabase);
    await vi.advanceTimersByTimeAsync(10);
    expect(f.lesungen, "login").toBe(1);
    for (let i = 0; i < 40; i++) f.rtCb();
    await vi.advanceTimersByTimeAsync(250);
    expect(f.lesungen, "pas encore").toBe(1);
    await vi.advanceTimersByTimeAsync(200);
    expect(f.lesungen, "une seule relecture").toBe(2);
    f.rtCb(); await vi.advanceTimersByTimeAsync(1500);
    expect(f.lesungen, "espacées de 2 s").toBe(2);
    await vi.advanceTimersByTimeAsync(600);
    expect(f.lesungen).toBe(3);
    await vi.advanceTimersByTimeAsync(5000); f.rtCb(); await vi.advanceTimersByTimeAsync(350);
    expect(f.lesungen, "au calme : tout de suite").toBe(4);
  });

  it("④ onglet « Mitarbeiter » : rien au login ni au temps réel ; la première question lit, une fois", async () => {
    vi.resetModules(); vi.useFakeTimers();
    const { ANMELDE_WELT_KEY } = await import("../../lib/geraete-schluessel.js");
    SPEICHER.set(ANMELDE_WELT_KEY, JSON.stringify({ email: "ma@example.test", welt: "mitarbeiter" }));
    const { starteRechte } = await import("../../lib/rechte.js");
    const sp = await import("../../lib/rechteSpeicher.js");
    const f = faux({ user: { id: "u2", email: "ma@example.test" } });
    starteRechte(f.supabase);
    f.authCb("INITIAL_SESSION", f.sitzung);
    await vi.advanceTimersByTimeAsync(10);
    expect(f.lesungen, "MA : pas de lecture au login").toBe(0);
    f.rtCb(); await vi.advanceTimersByTimeAsync(2500);
    expect(f.lesungen, "MA : pas de relecture temps réel").toBe(0);
    expect(sp.liveRollen("x.y")).toBe(null);          // la première question : standard tout de suite…
    await vi.advanceTimersByTimeAsync(10);
    expect(f.lesungen, "…et la table lue").toBe(1);
    expect(sp.liveRollen("x.y")).toEqual(["qm"]);
    sp.liveRollen("autre"); await vi.advanceTimersByTimeAsync(10);
    expect(f.lesungen).toBe(1);
    f.rtCb(); await vi.advanceTimersByTimeAsync(2100);
    expect(f.lesungen, "lue une fois : le temps réel relit").toBe(2);
  });

  it("④ onglet « Disposition » (même appareil, autre compte) : lecture au login, comme avant", async () => {
    vi.resetModules(); vi.useFakeTimers();
    const { ANMELDE_WELT_KEY } = await import("../../lib/geraete-schluessel.js");
    SPEICHER.set(ANMELDE_WELT_KEY, JSON.stringify({ email: "dispo@example.test", welt: "disposition" }));
    const { starteRechte } = await import("../../lib/rechte.js");
    const f = faux({ user: { id: "u3", email: "dispo@example.test" } });
    starteRechte(f.supabase);
    await vi.advanceTimersByTimeAsync(10);
    expect(f.lesungen).toBe(1);
  });
});
