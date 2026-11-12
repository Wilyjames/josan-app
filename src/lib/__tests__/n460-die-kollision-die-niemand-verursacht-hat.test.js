// ============================================================
//  28.09.2026 — DÉFAUT n°460 : « EIN ANDERES GERÄT WAR SCHNELLER »
//  QUAND PERSONNE D'AUTRE N'A TOUCHÉ À RIEN.
//
//  LE FAIT, mot pour mot (le propriétaire, 28.09.2026) : « a chaque fois qu on change
//  quelque chose dans l app..on dit tjrs ein anderer gerate war schneller,,,
//  "deine anderung war nicht gespeichert.."a peine on change quelque choses
//  dans l app il ya ce genre d erreur ».
//
//  Le compare-and-swap du 06.08 est juste : une écriture porte la version
//  lue, le serveur la refuse si elle a bougé. Ce que ce banc met en cause,
//  c'est la façon dont CE navigateur tient sa propre version — deux chemins
//  par lesquels il se périme TOUT SEUL, sans qu'aucun second appareil existe.
//
//    ① DEUX ÉCRITURES QUI SE CHEVAUCHENT. `spiegelSchreiben` (App.jsx) appelle
//       `sSet` directement, hors file. Deux gestes rapprochés sur la même clé
//       partent donc avec LA MÊME version : la seconde se fait refuser par le
//       serveur — et c'est notre propre première écriture qui l'a refusée.
//
//    ② UNE LECTURE PARTIE AVANT, REVENUE APRÈS. Le cycle temps réel relit une
//       vingtaine de clés à chaque écho. `sGet` pose la version reçue SANS
//       CONDITION. Une lecture commencée avant notre écriture revient avec la
//       version d'AVANT et écrase la nôtre : l'écriture suivante se fait
//       refuser. Le n°283 avait posé exactement cette garde pour la VALEUR
//       (`antwortAnwenden`) ; la VERSION, elle, était restée dehors.
//
//  Ce banc joue un serveur à vraie sémantique CAS (version qui s'incrémente,
//  refus sur version périmée) et un seul onglet. Toute collision observée ici
//  n'a donc qu'un seul auteur possible : nous.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/** Un magasin d'équipe avec la VRAIE sémantique du compare-and-swap de
 *  `supabase.js#window.storage.set` : la version s'incrémente à chaque
 *  écriture, et une écriture qui porte une version périmée est refusée.
 *  `lenken` retient une réponse pour la rendre plus tard — c'est ainsi qu'on
 *  fabrique un chevauchement sans dépendre d'un vrai réseau. */
function casSpeicher() {
  const lager = new Map();          // key -> { value, version }
  const kollisionen = [];
  let getHalt = null;               // { key, weiter } — une lecture retenue
  const speicher = {
    kontoId() { return "u-test"; },
    async get(k) {
      const antwort = lager.has(k)
        ? { value: lager.get(k).value, version: lager.get(k).version, da: true } : null;
      if (getHalt && getHalt.key === k) {
        const h = getHalt; getHalt = null;
        await new Promise((r) => { h.weiter = () => r(); });
      }
      return antwort;
    },
    async set(k, v, erw) {
      const da = lager.get(k);
      const casMoeglich = !!(erw && erw.v != null && erw.da);
      if (casMoeglich) {
        if (!da || da.version !== erw.v) {
          kollisionen.push({ k, erwartet: erw.v, tatsaechlich: da ? da.version : null });
          const f = new Error("Kollision: " + k); f.kollision = true; throw f;
        }
        lager.set(k, { value: v, version: da.version + 1 });
        return { version: da.version + 1 };
      }
      if (erw && erw.da === false && da) {
        kollisionen.push({ k, erwartet: "neu", tatsaechlich: da.version });
        const f = new Error("Kollision: " + k); f.kollision = true; throw f;
      }
      lager.set(k, { value: v, version: (da ? da.version : 0) + 1 });
      return { version: (da ? da.version : 0) + 1 };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, lager, kollisionen,
    /** La PROCHAINE lecture de `key` sera retenue ; rend la main pour la relâcher. */
    lesungAnhalten(key) {
      const h = { key, weiter: null };
      getHalt = h;
      return () => new Promise((r) => { const t = setInterval(() => {
        if (h.weiter) { clearInterval(t); h.weiter(); r(); } }, 0); });
    },
    version: (k) => (lager.has(k) ? lager.get(k).version : null),
    wert: (k) => (lager.has(k) ? JSON.parse(lager.get(k).value) : null),
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

const KEY = "state:conf";

describe("n°460 — la collision que personne n'a causée", () => {
  let welt, S;
  beforeEach(async () => {
    welt = casSpeicher();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.speicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① deux gestes rapprochés sur la même clé : le second ne se fait pas refuser par le premier", async () => {
    await S.sSet(KEY, { a: 1 });                     // la clé existe, version 1
    await S.sGet(KEY, {});                           // on connaît sa version
    expect(welt.version(KEY)).toBe(1);

    // Deux gestes de l'écran, l'un derrière l'autre, sans attendre le réseau :
    // c'est exactement ce que fait `spiegelSchreiben` quand on tape.
    const p1 = S.sSet(KEY, { a: 2 });
    const p2 = S.sSet(KEY, { a: 3 });
    const r = await Promise.allSettled([p1, p2]);

    const refus = r.filter((x) => x.status === "rejected" && x.reason && x.reason.kollision);
    expect(refus, "une collision sans second appareil").toHaveLength(0);
    expect(welt.kollisionen, "le serveur n'a refusé personne").toEqual([]);
    // Le dernier geste est celui qui reste : rien de ce que la personne a tapé
    // n'est retourné à l'état d'avant.
    expect(welt.wert(KEY)).toEqual({ a: 3 });
  });

  it("② une lecture partie AVANT l'écriture ne rajeunit pas la version d'hier", async () => {
    await S.sSet(KEY, { a: 1 });
    await S.sGet(KEY, {});
    expect(welt.version(KEY)).toBe(1);

    // Le cycle temps réel part lire la clé ; sa réponse est retenue en vol.
    const loslassen = welt.lesungAnhalten(KEY);
    const lesung = S.sGet(KEY, {});
    await Promise.resolve();

    // Pendant ce temps, la personne enregistre. L'écriture passe : version 2.
    await S.sSet(KEY, { a: 2 });
    expect(welt.version(KEY)).toBe(2);

    // La lecture revient enfin, avec la version 1 — celle d'AVANT.
    await loslassen();
    await lesung;

    // Le geste suivant ne doit pas être refusé par notre propre écho.
    await expect(S.sSet(KEY, { a: 3 })).resolves.not.toThrow();
    expect(welt.kollisionen, "la lecture périmée a fait refuser l'écriture").toEqual([]);
    expect(welt.wert(KEY)).toEqual({ a: 3 });
  });

  it("④ après un refus, la clé se rouvre tout de suite — une collision n'en fabrique pas vingt", async () => {
    await S.sSet(KEY, { a: 1 });
    await S.sGet(KEY, {});
    await welt.speicher.set(KEY, JSON.stringify({ a: 99 }), null);   // l'autre appareil
    await expect(S.sSet(KEY, { a: 2 })).rejects.toMatchObject({ kollision: true });

    // C'EST ICI QUE ÇA SE JOUAIT. L'horodatage d'écriture est posé AVANT le
    // réseau : même refusée, la clé passait pour « fraîchement écrite », et le
    // cycle de rafraîchissement la sautait (`lade` → `kuerzlichGeschrieben`).
    // Tant qu'aucune lecture ne passait, `sSet` refusait tout net.
    S.schreibMarkeVergessen(KEY);
    expect(S.kuerzlichGeschrieben(KEY), "la garde anti-écho ne bloque plus la relecture").toBe(false);

    // La relecture que l'écran annonce (« Die Ansicht wird aktualisiert »).
    expect(await S.sGet(KEY, {})).toEqual({ a: 99 });
    // Et le geste suivant passe, sur l'état frais.
    await expect(S.sSet(KEY, { a: 100 })).resolves.not.toThrow();
    expect(welt.wert(KEY)).toEqual({ a: 100 });
  });

  it("⑤ l'écran fait les deux gestes : il lâche la garde ET relit la clé refusée", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("schreibMarkeVergessen(key);");
    expect(APP).toContain("frischLesen.current({key})");
    expect(APP).toContain("frischLesen.current=refresh;");
  });

  it("③ une VRAIE collision reste une collision : l'autre appareil se fait entendre", async () => {
    await S.sSet(KEY, { a: 1 });
    await S.sGet(KEY, {});
    // Un autre appareil écrit directement au magasin : la version bouge sans
    // que ce navigateur le sache.
    await welt.speicher.set(KEY, JSON.stringify({ a: 99 }), null);
    expect(welt.version(KEY)).toBe(2);

    await expect(S.sSet(KEY, { a: 2 })).rejects.toMatchObject({ kollision: true });
    expect(welt.wert(KEY), "l'écriture de l'autre est préservée").toEqual({ a: 99 });
  });
});
