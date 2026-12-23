// ============================================================
//  r7xm · FAUTE VerbrauchWoche.jsx:236 (useEffect de VerbrauchAlarm) — M2.fautes-serveur, 12.11.2026.
//
//  CAUSE (lue sur ed7fbec01e) :
//   · la cloche « Kraftstoff über der Wochenschätzung » porte le MONTANT payé dans son texte
//     (verbrauchSchaetzung.js, verbrauchAlarmGlocken) ;
//   · glocke_senden (20261107170000, l. 477-488) réécrit une cloche dont le texte change :
//     created_at = now(), « lu » effacé, push remis à zéro — elle re-sonne ;
//   · T40 (a/t40-1112, migration 20261112402140) fait poser cette cloche UNE fois par le serveur,
//     derrière read_from["kraftstoff:alarm_server"] = "an". Le navigateur, lui, continuait :
//     à chaque montant il renvoyait la cloche (sendeAlle) et balayait le préfixe (raeumeAuf)
//     en même temps que le serveur — deux porteurs pour une famille.
//  CORRECTIF : sous ce même interrupteur (même valeur « an » que la RPC), le navigateur se tait.
//  AUS (absent, ou toute autre valeur) : aujourd'hui à l'identique — le navigateur envoie et balaie.
//  Sans le correctif, ① et ② sont ROUGES ; ③ et ④ sont verts avant comme après.
//  Aucun navigateur, aucun DOM : le composant est appelé comme une fonction, ses effets sont joués.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const HEUTE = "2026-11-12";

/** Un React minimal qui JOUE les effets dont les dépendances ont changé (après le rendu). */
function miniReact() {
  const lager = { st: [], memo: [], eff: [], i: 0, m: 0, e: 0, offen: [] };
  const gleich = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const hooks = {
    useSyncExternalStore: (_, lesen) => lesen(),   // 23.12 : la porte des automates (lib/automatikTor.js)
    useState: (init) => {
      const i = lager.i++;
      if (!(i in lager.st)) lager.st[i] = typeof init === "function" ? init() : init;
      return [lager.st[i], (v) => { lager.st[i] = typeof v === "function" ? v(lager.st[i]) : v; }];
    },
    useMemo: (f, deps) => { const i = lager.m++; const alt = lager.memo[i]; if (alt && gleich(alt.deps, deps)) return alt.wert; const wert = f(); lager.memo[i] = { deps, wert }; return wert; },
    useEffect: (f, deps) => { const i = lager.e++; const alt = lager.eff[i]; if (alt && gleich(alt, deps)) return; lager.eff[i] = deps; lager.offen.push(f); },
    useCallback: (f) => f,
    useRef: (init) => ({ current: init }),
  };
  const rendern = (fn) => { lager.i = 0; lager.m = 0; lager.e = 0; lager.offen = []; const baum = fn(); for (const f of lager.offen) f(); return baum; };
  return { hooks, rendern };
}

/** Une semaine dont UNE personne dépasse l'estimation, avec un montant payé donné. */
const woche = (ausgezahlt) => ({
  weekTag: "KW46", schwelle: 20,
  zeilen: [{ ueberSchwelle: true, maId: "ma-r7xm", name: "Probe R7xm", ausgezahlt, schaetzung: { eur: 100 }, abweichungPz: ausgezahlt - 100 }],
});

const ruhe = async () => { for (let k = 0; k < 6; k += 1) await new Promise((r) => setTimeout(r, 0)); };

afterEach(() => {
  vi.useRealTimers(); vi.resetModules();
  vi.doUnmock("react"); vi.doUnmock("../../modules/kraftstoff/hooks.js"); vi.doUnmock("../../modules/notifications/repository.js");
  vi.doUnmock("../../lib/dates.js");
});

/** Monte VerbrauchAlarm avec `readFrom` comme carte d'interrupteurs ; rend le geste « le montant change ». */
async function montieren(readFrom) {
  vi.resetModules();
  const mini = miniReact();
  vi.doMock("react", async (orig) => ({ ...(await orig()), ...mini.hooks }));
  const stand = { wochen: null };
  vi.doMock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()), useVerbrauchsWochen: () => ({ wochen: stand.wochen }) }));
  const repo = { sendeAlle: vi.fn(async () => ({})), raeumeAuf: vi.fn(async () => ({})) };
  vi.doMock("../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: repo }));
  vi.doMock("../../lib/dates.js", async (orig) => ({ ...(await orig()), heuteIso: () => HEUTE }));
  const flag = await import("../../data/backendFlag.js");
  flag._readFromFuerBank(readFrom);
  const { VerbrauchAlarm } = await import("../../modules/kraftstoff/components/VerbrauchWoche.jsx");
  const props = { lt: null, weeks: [{ tag: "KW46", days: ["09.11.2026", "10.11.2026", "11.11.2026", "12.11.2026", "13.11.2026"] }], mitarbeiter: [] };
  const montant = async (eur) => { stand.wochen = [woche(eur)]; mini.rendern(() => VerbrauchAlarm(props)); await ruhe(); };
  return { repo, montant };
}

describe("r7xm · VerbrauchAlarm se tait quand le serveur mène (read_from[\"kraftstoff:alarm_server\"] = \"an\")", () => {
  it("① AN : le montant change deux fois → le navigateur n'envoie AUCUNE cloche", async () => {
    const { repo, montant } = await montieren({ "kraftstoff:alarm_server": "an" });
    await montant(150); await montant(180); await montant(210);
    expect(repo.sendeAlle).not.toHaveBeenCalled();
  });

  it("② AN : le navigateur ne balaie pas le préfixe de la semaine (le serveur le fait seul)", async () => {
    const { repo, montant } = await montieren({ "kraftstoff:alarm_server": "an" });
    await montant(150); await montant(180);
    expect(repo.raeumeAuf).not.toHaveBeenCalled();
  });

  it("③ AUS (interrupteur absent) : aujourd'hui à l'identique — la cloche part, le texte porte le montant, et elle repart quand il change", async () => {
    const { repo, montant } = await montieren({});
    await montant(150);
    expect(repo.sendeAlle).toHaveBeenCalledTimes(1);
    const [lot] = repo.sendeAlle.mock.calls[0];
    expect(lot[0].id).toMatch(/^ks-schaetzung:KW46:/);
    expect(lot[0].text).toMatch(/150/);
    expect(repo.raeumeAuf).toHaveBeenCalledWith(expect.objectContaining({ praefix: "ks-schaetzung:KW46:" }));
    await montant(180);
    expect(repo.sendeAlle).toHaveBeenCalledTimes(2);
    expect(repo.sendeAlle.mock.calls[1][0][0].text).toMatch(/180/);
  });

  it("④ une autre valeur que « an » (p. ex. « ein », « aus ») ne fait pas mener le serveur : le navigateur envoie, comme la RPC qui ne lit que « an »", async () => {
    for (const wert of ["ein", "aus"]) {
      const { repo, montant } = await montieren({ "kraftstoff:alarm_server": wert });
      await montant(150);
      expect(repo.sendeAlle, wert).toHaveBeenCalledTimes(1);
    }
  });
});
