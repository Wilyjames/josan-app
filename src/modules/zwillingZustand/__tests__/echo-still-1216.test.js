// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, A1) — côté client, clé zwilling:echo_still_1216 (src/modules/zwillingZustand/echoStill.js).
//   ① AUS : chaque signal relit (l'abonné d'hier, appelé tel quel)
//   ② AN : une relecture au plus toutes les 2 s ; les signaux d'une fenêtre = UNE relecture à sa fin ; rien après le départ
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { signalDrossel, ECHO_STILL_SCHALTER, ECHO_FENSTER_MS } from "../echoStill.js";
import { zwillingEchtzeit, ZWILLING_THEMA } from "../echtzeit.js";

afterEach(() => vi.useRealTimers());

const abo = () => {
  const s = { cb: null, weg: 0 };
  s.fn = (thema, keys, { beiNachricht }) => { expect(thema).toBe(ZWILLING_THEMA); s.cb = beiNachricht; return () => { s.weg += 1; }; };
  return s;
};

describe("① clé AUS", () => {
  it("l'abonné reçoit la fonction d'hier, chaque signal relit", () => {
    const s = abo(); const lies = vi.fn();
    const weg = zwillingEchtzeit(lies, { an: () => true, abonnieren: s.fn, still: () => false });
    expect(s.cb).toBe(lies);
    s.cb(); s.cb(); s.cb();
    expect(lies).toHaveBeenCalledTimes(3);
    weg(); expect(s.weg).toBe(1);
  });
  it("la clé porte le nom déclaré", () => { expect(ECHO_STILL_SCHALTER).toBe("zwilling:echo_still_1216"); expect(ECHO_FENSTER_MS).toBe(2000); });
});

describe("② clé AN", () => {
  it("premier signal : tout de suite ; rafale dans la fenêtre : une seule relecture à la fin", () => {
    vi.useFakeTimers();
    const s = abo(); const lies = vi.fn();
    const weg = zwillingEchtzeit(lies, { an: () => true, abonnieren: s.fn, still: () => true });
    s.cb();
    expect(lies).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 40; i++) { vi.advanceTimersByTime(25); s.cb(); }   // 40 signaux en 1 s
    expect(lies).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(lies).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(5000);
    expect(lies).toHaveBeenCalledTimes(2);   // plus de signal, plus de relecture
    s.cb();
    expect(lies).toHaveBeenCalledTimes(3);   // fenêtre passée : tout de suite
    s.cb(); weg();                           // dans la fenêtre : prévue… puis désabonné
    vi.advanceTimersByTime(5000);
    expect(lies).toHaveBeenCalledTimes(3);   // la relecture prévue est annulée
  });
  it("signalDrossel : horloge injectée", () => {
    let t = 0; const plan = []; const ruf = vi.fn();
    const d = signalDrossel(ruf, { ms: 2000, jetzt: () => t, planen: (f, ms) => { plan.push([f, ms]); return plan.length; }, abbrechen: () => {} });
    d.signal(); expect(ruf).toHaveBeenCalledTimes(1);
    t = 500; d.signal(); d.signal(); expect(plan.length).toBe(1); expect(plan[0][1]).toBe(1500);
    t = 2000; plan[0][0](); expect(ruf).toHaveBeenCalledTimes(2);
    t = 5000; d.signal(); expect(ruf).toHaveBeenCalledTimes(3);
    d.stop(); t = 9000; d.signal(); expect(ruf).toHaveBeenCalledTimes(3);
  });
});
