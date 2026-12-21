// ============================================================
//  BLOQUANT P100-06 = P070-01, la suite (11.11.2026, poste A.l-horsligne).
//
//  La garde `navigator.onLine === false` (P070-01) ne couvre que le câble
//  débranché. `onLine` dit « vrai » dès qu'une interface est montée : WLAN
//  sans internet (portail d'hôtel, box sans ligne), VPN tombé, serveur muet.
//  « Neu laden » vidait alors quand même les caches josan-cockpit-* — la SEULE
//  copie de l'app sur l'appareil — puis rechargeait dans le vide : page
//  d'erreur du navigateur, Vorrat hors ligne du Mitarbeiter perdu.
//
//  LA RÈGLE : on ne vide le cache qu'avec la PREUVE du réseau. La preuve est
//  la question déjà posée au Worker (`registration.update()` va chercher
//  sw.js au serveur, sans passer par le cache) : elle passe AVANT, et un
//  refus garde le cache. Hors ligne sans Worker qui tient la page, on ne
//  recharge pas dans le vide : on attend `online`.
// ============================================================
import { describe, it, expect } from "vitest";
import { hartNeuLaden } from "../../lib/hartNeuLaden.js";

function fenster({ onLine, update = async () => {}, regs = 1, controller = {} } = {}) {
  const log = { geloescht: [], reload: 0, folge: [], hoert: {} };
  const f = {
    location: { reload: () => { log.reload++; log.folge.push("reload"); } },
    setTimeout: () => 1,
    addEventListener: (t, fn) => { (log.hoert[t] ||= []).push(fn); },
    navigator: { onLine, serviceWorker: { controller, getRegistrations: async () => Array.from({ length: regs }, () => ({ update: async () => { log.folge.push("update"); return update(); } })) } },
    caches: { keys: async () => ["josan-cockpit-v2", "josan-cockpit-v2-daten", "fremd"], delete: async (k) => { log.geloescht.push(k); log.folge.push("delete"); return true; } },
  };
  return { f, log };
}
const ruhe = () => new Promise((r) => setTimeout(r, 15));
const netzTot = async () => { throw new TypeError("Failed to update a ServiceWorker: An unknown error occurred when fetching the script."); };

describe("« Neu laden » ne vide le cache qu'avec la preuve du réseau", () => {
  it("onLine dit vrai, le serveur est injoignable (update() refuse) : AUCUN cache effacé, un rechargement (le Worker sert la coquille)", async () => {
    const { f, log } = fenster({ onLine: true, update: netzTot });
    expect(hartNeuLaden({ fenster: f })).toBe(true);
    await ruhe();
    expect(log.geloescht, "sans preuve du réseau, le cache est la seule copie de l'app").toEqual([]);
    expect(log.reload).toBe(1);
  });
  it("onLine absent (vieux navigateur) et serveur injoignable : pareil", async () => {
    const { f, log } = fenster({ onLine: undefined, update: netzTot });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht).toEqual([]);
    expect(log.reload).toBe(1);
  });
  it("le réseau répond : la question au Worker passe AVANT l'effacement, puis UN rechargement (règle du 03.11 tenue)", async () => {
    const { f, log } = fenster({ onLine: true });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.folge).toEqual(["update", "delete", "delete", "reload"]);
    expect(log.geloescht.sort()).toEqual(["josan-cockpit-v2", "josan-cockpit-v2-daten"]);
  });
  it("deux Worker, un seul répond : le réseau est prouvé, le cache part", async () => {
    let n = 0;
    const { f, log } = fenster({ onLine: true, regs: 2, update: () => (n++ === 0 ? netzTot() : undefined) });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht.length).toBe(2);
    expect(log.reload).toBe(1);
  });
  it("aucun Worker inscrit : personne ne sert ce cache, il part comme avant", async () => {
    const { f, log } = fenster({ onLine: true, regs: 0 });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht.length).toBe(2);
    expect(log.reload).toBe(1);
  });
});

describe("hors ligne, « Neu laden » ne recharge jamais dans le vide", () => {
  it("un Worker tient la page : rien d'effacé, UN rechargement (la coquille revient du cache)", async () => {
    const { f, log } = fenster({ onLine: false });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht).toEqual([]);
    expect(log.reload).toBe(1);
    expect(log.folge, "hors ligne, on ne questionne même pas le serveur").toEqual(["reload"]);
  });
  it("AUCUN Worker ne tient la page (premier passage, Maj+F5) : pas de rechargement, on attend `online`, puis le rechargement dur", async () => {
    const { f, log } = fenster({ onLine: false, controller: null });
    expect(hartNeuLaden({ fenster: f })).toBe(false);
    await ruhe();
    expect(log.reload, "recharger ici = page d'erreur du navigateur").toBe(0);
    expect(log.geloescht).toEqual([]);
    expect((log.hoert.online || []).length).toBe(1);
    f.navigator.onLine = true; f.navigator.serviceWorker.controller = {};
    log.hoert.online[0]();
    await ruhe();
    expect(log.reload).toBe(1);
    expect(log.geloescht.length).toBe(2);
  });
  it("deux clics hors ligne : UNE seule écoute de `online`", async () => {
    const { f, log } = fenster({ onLine: false, controller: null });
    hartNeuLaden({ fenster: f }); hartNeuLaden({ fenster: f });
    expect((log.hoert.online || []).length).toBe(1);
  });
});
