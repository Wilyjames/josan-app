// ============================================================
//  M1.r24 · lot 5 — LE VERROU DES MOIS CLOS SE LIT UN NOM APRÈS L'AUTRE (N+1).
//
//  `kaskadeLohnmonateGesperrt` (lib/baustelleCascade.js) appelle
//  `baustelle_lohnmonate_gesperrt` dans une boucle `for … await` : un
//  aller-retour serveur par nom, en SÉRIE. Le nettoyage des orphelins
//  (`verwaisteBaustellendatenBereinigen`) passe TOUS ses noms d'un coup — 215
//  noms mesurés en production (n°122) — et lit ce verrou deux fois (avant le
//  backup, puis dans la cascade), avant la passe à blanc et la suppression,
//  elles aussi nom par nom.
//  La doctrine de la maison est écrite dans ce même fichier (n°77, Wortlaut
//  77 « LA SUPPRESSION MANUELLE D'UNE BAUSTELLE DOIT ÊTRE RAPIDE ET FIABLE ») :
//  « TOUTES les lectures partent d'un coup ». Ce sont des LECTURES pures.
//
//  Mesure : 40 noms, 25 ms par réponse. Juste : les lectures partent ensemble.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { kaskadeLohnmonateGesperrt } from "../../lib/baustelleCascade.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

globalThis.__l5n1 = { imFlug: 0, max: 0, aufrufe: 0 };
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom) => {
      const z = globalThis.__l5n1;
      if (nom !== "baustelle_lohnmonate_gesperrt") return Promise.resolve({ data: null, error: null });
      z.aufrufe += 1; z.imFlug += 1; z.max = Math.max(z.max, z.imFlug);
      return new Promise((ok) => { setTimeout(() => { z.imFlug -= 1; ok({ data: [], error: null }); }, 25); });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  globalThis.__l5n1 = { imFlug: 0, max: 0, aufrufe: 0 };
  setVerlaufAkteur({ name: "Banc", drole: "master" });
});

describe("lot 5 · le verrou des mois clos ne se lit pas en série", () => {
  it("40 noms : les 40 lectures partent ensemble, pas l'une après l'autre", async () => {
    const namen = Array.from({ length: 40 }, (_, i) => "L5-WAISE-" + String(i + 1).padStart(2, "0"));
    const t0 = Date.now();
    const zu = await kaskadeLohnmonateGesperrt({ baustelle: "", baustellen: namen });
    const ms = Date.now() - t0;
    const z = globalThis.__l5n1;
    console.log(`[l5] kaskadeLohnmonateGesperrt : ${z.aufrufe} appels, ${z.max} en vol au plus, ${ms} ms`);
    expect(zu).toEqual([]);
    expect(z.aufrufe).toBe(40);
    expect(z.max, `lectures simultanées (mesuré : ${ms} ms pour 40 noms à 25 ms)`).toBeGreaterThan(1);
  });
});
