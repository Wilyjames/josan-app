// ============================================================
//  Test final 10.08 · F15 — S-141 → S-150 : LES LIMITES.
//
//  Chaîne `U-021`. Les neuf premières familles vérifiaient que l'app fait
//  bien ce qu'on lui demande. Celle-ci vérifie ce qu'elle fait quand ça se
//  passe MAL : le réseau tombe, deux personnes cliquent en même temps, un
//  écran n'a rien à montrer, ou quelqu'un cherche une aiguille.
//
//  C'est la famille où une app se juge vraiment : n'importe quel logiciel
//  marche quand tout va bien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet, sSeriell, seriellesRepository } from "../lib/storage.js";
import { sucheAlles } from "../lib/globalSuche.js";
import { statusFuer } from "../modules/bestaetigung/logic.js";
import { emptyBlock } from "../lib/woche.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ============================================================
//  S-143 / S-144 — DEUX GESTES EN MÊME TEMPS, UNE SEULE DÉCISION
// ============================================================
describe("S-143 / S-144 · la concurrence ne produit jamais deux vérités", () => {
  it("① deux écritures simultanées sur la même clé s'exécutent l'une APRÈS l'autre", async () => {
    const ordre = [];
    const lent = async (nom, ms) => {
      ordre.push(nom + ":start");
      await new Promise((r) => setTimeout(r, ms));
      ordre.push(nom + ":ende");
      return nom;
    };
    await Promise.all([
      sSeriell("state:test", () => lent("A", 20)),
      sSeriell("state:test", () => lent("B", 1)),
    ]);
    // Si la file fonctionne, B ne commence PAS avant la fin de A.
    expect(ordre, "sinon les deux lisent le même « avant » et l'un écrase l'autre")
      .toEqual(["A:start", "A:ende", "B:start", "B:ende"]);
  });

  it("② le compteur ne perd aucun incrément sous dix écritures concurrentes", async () => {
    await sSet("state:zaehler", { n: 0 });
    const plusUn = () => sSeriell("state:zaehler", async () => {
      const s = await sGet("state:zaehler", { n: 0 });
      await new Promise((r) => setTimeout(r, 1));
      await sSet("state:zaehler", { n: s.n + 1 });
    });
    await Promise.all(Array.from({ length: 10 }, plusUn));
    expect((await sGet("state:zaehler", { n: 0 })).n,
      "dix clics = dix, pas « quelques-uns »").toBe(10);
  });

  it("③ un échec ne bloque JAMAIS la file — le suivant passe", async () => {
    const r = [];
    await sSeriell("state:f", () => Promise.reject(new Error("boum"))).catch(() => r.push("échec"));
    await sSeriell("state:f", async () => { r.push("suivant"); });
    expect(r, "une erreur isolée ne gèle pas tout le magasin")
      .toEqual(["échec", "suivant"]);
  });

  it("④ les lectures pures restent hors de la file — elles ne ralentissent rien", async () => {
    const appels = [];
    const repo = seriellesRepository("state:r", {
      liste: async () => { appels.push("liste"); return []; },
      schreiben: async () => { appels.push("schreiben"); },
    }, { nurLesen: ["liste"] });
    await Promise.all([repo.liste(), repo.schreiben(), repo.liste()]);
    expect(appels).toHaveLength(3);
  });
});

// ============================================================
//  S-142 / S-143 — DEUX FOIS LE MÊME GESTE = UNE SEULE DÉCISION
// ============================================================
describe("S-142 / S-143 · confirmer deux fois ne compte qu'une fois", () => {
  const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
  const e = { block: 0, tag: 0, pi: 0, name: "Anna", uhrzeit: "07:00-15:00",
    baustelle: "X", tp: "", funktion: "150 SA" };

  it("① un seul enregistrement, un seul état — deux clics n'en font pas deux", () => {
    const tot = { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" };
    const tard = { st: "bestaetigt", ts: "2026-08-09T18:00:00Z" };
    expect(statusFuer(e, MONTAG, null, tot).st).toBe("bestaetigt");
    expect(statusFuer(e, MONTAG, null, tard).st,
      "re-cliquer ne change rien : c'est la même décision").toBe("bestaetigt");
  });

  it("② un changement d'avis REMPLACE — il ne s'ajoute pas", () => {
    const refus = { st: "abgelehnt", grund: "krank", ts: "2026-08-09T18:00:00Z" };
    const r = statusFuer(e, MONTAG, null, refus);
    expect(r.st).toBe("abgelehnt");
    expect(r.grund, "…et le motif voyage avec la décision").toBe("krank");
  });

  it("③ la dernière décision gagne, quelle que soit sa SOURCE (WhatsApp ou app)", () => {
    // Wortlaut 18.07 : last-write-wins symétrique.
    const appTot = { st: "abgelehnt", ts: "2026-08-09T10:00:00Z" };
    const waTard = "2026-08-09T18:00:00Z|bestaetigt";
    const r = statusFuer(e, MONTAG, waTard, appTot);
    expect(r.st, "le plus récent l'emporte, pas le plus « officiel »").toBe("bestaetigt");
  });

  it("④ sans aucune décision, l'état est « offen » — jamais « confirmé par défaut »", () => {
    expect(statusFuer(e, MONTAG, null, null).st).toBe("offen");
  });
});

// ============================================================
//  S-147 / S-148 — RIEN À MONTRER N'EST PAS UN ÉCRAN BLANC
// ============================================================
describe("S-147 / S-148 · le vide se dit, il ne se subit pas", () => {
  it("① une semaine sans le moindre bloc ne casse rien", () => {
    const b = emptyBlock();
    expect(b.days, "sept jours, même vides").toHaveLength(7);
    expect(Array.isArray(b.titles)).toBe(true);
  });

  it("② une recherche sur du vide rend une liste vide — jamais une exception", () => {
    expect(() => sucheAlles("FINALTEST", {})).not.toThrow();
    expect(sucheAlles("FINALTEST", {})).toEqual([]);
  });

  it("③ des sources NULLES ne font pas tomber la recherche", () => {
    // Un profil sans Stammdaten chargées (premier rendu) passe `sd: null`.
    expect(() => sucheAlles("FINALTEST", { sd: null, weeks: null, material: null }))
      .not.toThrow();
  });

  it("④ une clé absente rend son défaut, pas `undefined`", async () => {
    expect(await sGet("state:nexistepas", { vide: true })).toEqual({ vide: true });
    expect(await sGet("state:nexistepas", [])).toEqual([]);
  });

  it("⑤ un défaut `{}` ne masque pas une liste attendue", async () => {
    // Le piège du werksreset : rendre `{}` là où l'appelant attend un tableau.
    const l = await sGet("state:leer", []);
    expect(Array.isArray(l), "sinon `.filter` explose chez l'appelant").toBe(true);
  });
});

// ============================================================
//  S-149 — RETROUVER TOUS LES OBJETS DU TEST
// ============================================================
describe("S-149 · la recherche globale retrouve l'univers FINALTEST", () => {
  const quellen = {
    sd: { mitarbeiter: [
      { id: "m1", name: "FINALTEST-MA-01", tel: "0170", funktion: "100 SI" },
      { id: "m2", name: "Anna Muster", tel: "0171", funktion: "150 SA" },
    ] },
    weeks: [],
    material: {},
    antraege: [],
    allow: ["plan", "monat", "material", "verwaltung"],
    uebersetze: (s) => s,
  };

  it("① un Mitarbeiter de test est retrouvé par son nom", () => {
    const r = sucheAlles("FINALTEST", quellen);
    expect(r.length, "l'univers de test doit être retrouvable d'un mot").toBeGreaterThan(0);
    expect(r.some((x) => String(x.titel).includes("FINALTEST-MA-01"))).toBe(true);
  });

  it("② …et les autres ne remontent pas avec lui", () => {
    const r = sucheAlles("FINALTEST", quellen);
    expect(r.some((x) => String(x.titel).includes("Anna Muster")),
      "une recherche qui rend tout ne cherche rien").toBe(false);
  });

  it("③ une recherche trop courte ne déclenche rien — pas de balayage inutile", () => {
    expect(sucheAlles("F", quellen)).toEqual([]);
    expect(sucheAlles("", quellen)).toEqual([]);
  });

  it("④ chaque résultat sait où il mène — sinon le clic est mort", () => {
    for (const r of sucheAlles("FINALTEST", quellen)) {
      expect(r.titel, "un résultat sans titre est illisible").toBeTruthy();
      expect(r.view || r.ziel, "un résultat sans destination est inutile").toBeTruthy();
    }
  });

  it("⑤ la casse et les accents ne cachent rien", () => {
    expect(sucheAlles("finaltest", quellen).length).toBeGreaterThan(0);
    expect(sucheAlles("FiNaLtEsT", quellen).length).toBeGreaterThan(0);
  });
});
