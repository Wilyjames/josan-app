// ============================================================
//  HOTFIX 15.11 · LENTEUR — « L'APP DÉMARRE DEUX FOIS AU TÉLÉPHONE ».
//  Journal de la prod : session reprise, démarrage complet, puis sortie trois
//  secondes plus tard, puis connexion par mot de passe et second démarrage.
//  La sortie venait du garde d'inactivité (G31), qui ne lisait son tampon
//  qu'une fois l'app montée. Le même verdict se rend maintenant À LA PORTE,
//  avant que la session soit posée. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sitzungStartTor } from "../../lib/sitzungStartTor.js";
import { STEMPEL_KEY } from "../../lib/sitzungsStempel.js";
import { SITZUNG_FRIST_MS } from "../../lib/sitzungsablauf.js";

const magazin = (anfang = {}) => {
  const m = new Map(Object.entries(anfang));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, hat: (k) => m.has(k) };
};
const JETZT = 1_800_000_000_000;
const sitzung = (id) => ({ user: { id }, access_token: "erfunden" });
const stempel = (konto, at) => ({ [STEMPEL_KEY]: JSON.stringify({ konto, at }) });
const ruhe = () => new Promise((r) => setTimeout(r, 0));

describe("s14 · le tampon d'inactivité échu se juge à la porte", () => {
  it("① tampon échu : la session reprise n'entre pas, la sortie part une fois, le tampon est retiré", async () => {
    const m = magazin(stempel("konto-a", JETZT - SITZUNG_FRIST_MS - 60_000));
    let frei; const offen = new Promise((r) => { frei = r; });
    let schluesse = 0;
    const tor = sitzungStartTor({ speicher: m, jetzt: () => JETZT, schliessen: () => { schluesse += 1; return offen; } });
    expect(tor.pruefen(sitzung("konto-a"))).toBe(null);
    expect(m.hat(STEMPEL_KEY)).toBe(false);
    //  la seconde lecture du démarrage croise la première : elle reste dehors aussi
    expect(tor.pruefen(sitzung("konto-a"))).toBe(null);
    await ruhe();
    expect(schluesse).toBe(1);
    expect(tor.zu()).toBe(true);
    frei(); await ruhe();
    expect(tor.zu()).toBe(false);
    //  la connexion par mot de passe qui suit entre
    const neu = sitzung("konto-a");
    expect(tor.pruefen(neu)).toBe(neu);
    expect(schluesse).toBe(1);
  });

  it("② tampon vif, absent ou d'un autre compte : la session entre, rien ne se ferme", async () => {
    for (const anfang of [stempel("konto-a", JETZT - 5 * 60_000), {}, stempel("konto-b", JETZT - SITZUNG_FRIST_MS - 60_000), { [STEMPEL_KEY]: "kaputt" }]) {
      let schluesse = 0;
      const tor = sitzungStartTor({ speicher: magazin(anfang), jetzt: () => JETZT, schliessen: () => { schluesse += 1; } });
      const s = sitzung("konto-a");
      expect(tor.pruefen(s)).toBe(s);
      await ruhe();
      expect(schluesse).toBe(0);
    }
  });

  it("③ le verdict ne se rend qu'une fois : en pleine session, c'est le garde monté qui compte", async () => {
    const m = magazin();
    let schluesse = 0;
    const tor = sitzungStartTor({ speicher: m, jetzt: () => JETZT, schliessen: () => { schluesse += 1; } });
    expect(tor.pruefen(null)).toBe(null);            // pas de session : rien à juger, le verdict reste à rendre
    const s = sitzung("konto-a");
    expect(tor.pruefen(s)).toBe(s);
    m.setItem(STEMPEL_KEY, JSON.stringify({ konto: "konto-a", at: JETZT - SITZUNG_FRIST_MS - 60_000 }));
    expect(tor.pruefen(s)).toBe(s);                  // un rafraîchissement de jeton ne ferme rien ici
    await ruhe();
    expect(schluesse).toBe(0);
    expect(m.hat(STEMPEL_KEY)).toBe(true);
  });

  it("③b `durch` rend la réponse de getSession, sa session passée par le verdict", () => {
    const tor = sitzungStartTor({ speicher: magazin(stempel("konto-a", JETZT - SITZUNG_FRIST_MS - 1)), jetzt: () => JETZT, schliessen: () => null });
    expect(tor.durch({ data: { session: sitzung("konto-a") }, error: null })).toEqual({ data: { session: null }, error: null });
    const frei = sitzungStartTor({ speicher: magazin(), jetzt: () => JETZT, schliessen: () => null });
    const s = sitzung("konto-a");
    expect(frei.durch({ data: { session: s }, error: null }).data.session).toBe(s);
    expect(frei.durch({ data: { session: null }, error: null }).data.session).toBe(null);
  });

  it("④ une sortie qui échoue ne laisse pas la porte fermée pour toujours", async () => {
    const tor = sitzungStartTor({ speicher: magazin(stempel("konto-a", JETZT - SITZUNG_FRIST_MS - 1)), jetzt: () => JETZT, schliessen: () => { throw new Error("erfunden"); } });
    expect(tor.pruefen(sitzung("konto-a"))).toBe(null);
    await ruhe();
    expect(tor.zu()).toBe(false);
  });

  it("⑥ une connexion par mot de passe efface le vieux tampon : la session qui naît entre (réserve du contrôle)", async () => {
    const m = magazin(stempel("konto-a", JETZT - SITZUNG_FRIST_MS - 60_000));
    let schluesse = 0;
    const tor = sitzungStartTor({ speicher: m, jetzt: () => JETZT, schliessen: () => { schluesse += 1; } });
    expect(tor.pruefen(null)).toBe(null);            // session tombée : l'écran de connexion, le vieux tampon est resté
    tor.anmeldung();
    expect(m.hat(STEMPEL_KEY)).toBe(false);           // le garde monté ne le trouvera pas non plus
    const s = sitzung("konto-a");
    expect(tor.pruefen(s)).toBe(s);
    await ruhe();
    expect(schluesse).toBe(0);
    const q = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    expect(q).toContain("weltMerken(email, mode); if (startTor.current) startTor.current.anmeldung();");
  });

  it("⑤ la porte d'entrée passe les DEUX lectures du démarrage par ce verdict", () => {
    const q = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    expect(q).toContain("sitzungLesen(supabase.auth).then(startTor.current.durch).then(({ data }) => {");
    expect(q).toMatch(/onAuthStateChange\(\(event, s\) => \{\n\s+setZustand\(zustandBeiNeuerSitzung\); s = startTor\.current\.pruefen\(s \|\| \(event === "INITIAL_SESSION" \? sitzungVomGeraet\(supabase\.auth\) : null\)\);[^\n]*\n\s+setSession\(s\);/);
    expect(q).toContain('abmeldeGrundSetzen("inaktiv"); try { await startSchluss.current(); }');   // sortie « inaktiv » : le push reste au téléphone (G30)
    expect(q).toContain("useEffect(() => { startSchluss.current = signOut; });");
  });
});
