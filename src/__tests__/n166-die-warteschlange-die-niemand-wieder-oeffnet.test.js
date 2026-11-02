// ============================================================
//  15.08 · TEST 8 · DÉFAUT n°166 — AU DÉMARRAGE, PERSONNE NE ROUVRAIT LA FILE.
//
//  Joué en production : saisie hors ligne, page rechargée avec le réseau
//  REVENU — le cas « fermée dans le tunnel, rouverte au bureau ». Le bandeau
//  annonçait
//
//      « Wieder online — 2 Änderungen warten — nichts geht verloren,
//        sie werden automatisch gesendet. »
//
//  et trente-quatre secondes plus tard rien n'était parti : la file portait
//  toujours `state:projekte` et `state:eventlog`, le serveur ignorait
//  P-TEST8-B. Le clic manuel sur « Jetzt senden » les envoyait aussitôt.
//
//  CAUSE, famille (iii) — un déclencheur manquant. `ausstandSenden()` n'avait
//  que deux appelants : l'événement `online` du navigateur, et le bouton du
//  bandeau. Or `online` est un événement de TRANSITION : une application qui
//  DÉMARRE déjà en ligne n'en reçoit jamais. Personne ne regardait la file au
//  chargement — et la phrase du bandeau promettait le contraire.
//
//  RÉFÉRENCE : le n°98 explique pourquoi le module ne peut pas s'en charger
//  seul — il est évalué AVANT le corps qui installe `window.storage`. La
//  reprise appartient donc à l'app montée, pas au chargement du module.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { beimStartSenden } from "../lib/storage.js";

describe("n°166 · UNIT — quand faut-il rouvrir la file ?", () => {
  const start = (o) => beimStartSenden({ team: true, online: true, offen: 2, ...o });

  it("① le cas du défaut : en ligne au démarrage, deux écritures en attente", () => {
    expect(start({})).toBe(true);
  });

  it("② rien en attente : on ne réveille rien", () => {
    expect(start({ offen: 0 })).toBe(false);
  });

  it("③ démarrage HORS ligne : on ne tente pas — l'événement `online` viendra", () => {
    // Ce n'est pas une omission : tenter maintenant échouerait, et le vrai
    // déclencheur existe déjà pour ce cas-là.
    expect(start({ online: false })).toBe(false);
  });

  it("④ mode local : rien n'attend un réseau, donc rien à rouvrir", () => {
    expect(start({ team: false })).toBe(false);
  });

  it("⑤ une fois par page — pas à chaque remontage du bandeau", () => {
    expect(start({ schonGesendet: true })).toBe(false);
  });

  it("⑥ appelé sans rien, il ne décide JAMAIS d'envoyer", () => {
    expect(beimStartSenden()).toBe(false);
    expect(beimStartSenden({})).toBe(false);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai storage.js, le vrai bandeau, et le pont entre.
//  Sens 1 (module -> conso) : une écriture refusée par le réseau part bien
//    au démarrage suivant, et la file que LIT le bandeau se vide.
//  Sens 2 (conso -> module) : le vrai OfflineLeiste.jsx appelle la reprise
//    dans son effet de montage — sinon le déclencheur manque toujours.
//  Seule l'E/S est simulée (window.storage, localStorage) ; toute la logique
//  de file est la vraie.
// ------------------------------------------------------------
const echterSpeicher = globalThis.localStorage;

describe("n°166 · KETTE — ce qui a été saisi dans le tunnel repart au bureau", () => {
  afterEach(() => {
    globalThis.localStorage = echterSpeicher;
    if (typeof window !== "undefined") delete window.storage;
  });

  it("⑦ hors ligne on met en file ; au démarrage suivant, ça PART", async () => {
    const laden = {};
    globalThis.localStorage = {
      getItem: (k) => (k in laden ? laden[k] : null),
      setItem: (k, v) => { laden[k] = v; },
      removeItem: (k) => { delete laden[k]; },
    };
    globalThis.window = globalThis.window || {};

    // --- session 1 : le tunnel. L'écriture est refusée par le transport.
    window.storage = {
      get: async () => { throw new Error("offline"); },
      set: async () => { throw new Error("offline"); },
    };
    const s1 = await import("../lib/storage.js?n166a");
    s1.setDemo(false);
    await s1.sSet("state:projekte", [{ titel: "im Tunnel erfasst" }]);
    expect(s1.ausstehendeSchreibungen().map((e) => e.key),
      "la saisie du tunnel doit être en file").toContain("state:projekte");

    // --- session 2 : l'app rouvre AU BUREAU. Le réseau marche, et surtout
    //     aucun événement `online` ne se produit : la page démarre en ligne.
    const gesendet = [];
    window.storage = { get: async () => null, set: async (k, v) => { gesendet.push([k, v]); } };
    const s2 = await import("../lib/storage.js?n166b");
    s2.setDemo(false);
    expect(s2.ausstehendeSchreibungen().length,
      "la file survit au rechargement — c'est tout son intérêt").toBeGreaterThan(0);

    // LE DÉFAUT, REJOUÉ : charger l'application n'envoie RIEN par lui-même.
    // Aucun événement `online` ne se produit — la page démarre en ligne.
    await new Promise((r2) => setTimeout(r2, 20));
    expect(gesendet, "si le chargement suffisait, ce banc ne mesurerait rien").toEqual([]);

    const r = await s2.ausstandBeimStart();
    expect(r.gesendet, "rien n'est parti au démarrage — le défaut n°166").toBeGreaterThan(0);
    expect(gesendet.map((g) => g[0])).toContain("state:projekte");
    expect(s2.ausstehendeSchreibungen().length, "la file doit être vide après l'envoi").toBe(0);
  });

  it("⑧ et sans rien en attente, le démarrage ne touche pas au réseau", async () => {
    const laden = {};
    globalThis.localStorage = {
      getItem: (k) => (k in laden ? laden[k] : null),
      setItem: (k, v) => { laden[k] = v; },
      removeItem: (k) => { delete laden[k]; },
    };
    globalThis.window = globalThis.window || {};
    let beruehrt = 0;
    window.storage = { get: async () => null, set: async () => { beruehrt++; } };
    const s = await import("../lib/storage.js?n166c");
    s.setDemo(false);
    const r = await s.ausstandBeimStart();
    expect(r.gesendet).toBe(0);
    expect(beruehrt, "un démarrage propre ne doit rien envoyer").toBe(0);
  });
});

const LEISTE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const STORAGE = readFileSync(new URL("../lib/storage.js", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°166 · KETTE — le déclencheur est bien CÂBLÉ, pas seulement écrit", () => {
  it("⑨ le bandeau rouvre la file dans son effet de montage", () => {
    // Le n°? de cette campagne revient sans cesse : une règle juste que rien
    // n'appelle ne protège personne.
    expect(LEISTE).toMatch(/import\s*\{[^}]*ausstandBeimStart[^}]*\}\s*from\s*["']\.\.\/lib\/storage\.js["']/);
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'appel doit être DANS l'effet de montage").toMatch(/ausstandBeimStart\(\)/);
  });

  it("⑩ la reprise passe par la décision, et l'événement `online` reste", () => {
    expect(STORAGE).toMatch(/export async function ausstandBeimStart\(\)/);
    const f = (STORAGE.match(/export async function ausstandBeimStart\(\)\{[\s\S]*?\n\}/) || [""])[0];
    expect(f).toMatch(/beimStartSenden\(/);
    expect(f).toMatch(/ausstandSenden\(\)/);
    // le déclencheur d'origine ne disparaît pas : les deux couvrent deux cas
    expect(STORAGE).toMatch(/addEventListener\("online"/);
  });

  it("⑪ le module ne se rouvre PAS tout seul à l'évaluation (piège du n°98)", () => {
    // `window.storage` n'existe pas encore quand ce module est évalué : un
    // appel au niveau du fichier conclurait « pas de mode équipe » et se
    // marquerait comme fait. La reprise doit rester un appel de l'app.
    const oberflaeche = STORAGE.replace(/^(export )?(async )?function [\s\S]*?\n\}/gm, "");
    expect(oberflaeche).not.toMatch(/^\s*ausstandBeimStart\(\)/m);
  });
});
