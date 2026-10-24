// ============================================================
//  SIM5 · TRAIN 5 · §9.3 « REFUS MUETS » — storage.js, LE REJEU DE LA FILE.
//  ABW-REFUS-MUET-NACHSENDEN-01 (23.10.2026)
//
//  LE MOTIF SUIVI est celui du train 3 et d'X05 : un refus du serveur NE SE
//  TAIT PAS. Il remonte (throw) ou il se DIT par le miroir qui existe déjà —
//  ici, le bandeau de la file (`OfflineLeiste`, `haltGrundSatz`), qui sait
//  dire « Der Server hat diese Eingabe abgelehnt — sie wird nie von allein
//  gesendet. » en cinq langues depuis le 14.10.
//
//  LE TROU. `sSet` classe un refus de droit (`istVerweigert`, 403 / 42501 /
//  « Keine Berechtigung ») : la saisie entre dans la file sous le motif
//  `verweigert`, elle est RETENUE (`HALTEGRUENDE`) et le bandeau la dit. Le
//  REJEU (`ausstandSendenIntern`), lui, ne connaît que trois sorts : session
//  morte, collision, et « toujours hors ligne : on garde, on réessaiera ».
//  Un refus de droit essuyé AU REJEU tombait dans le troisième :
//
//   · une saisie tapée dans le tunnel (motif `netz`) que le serveur refuse au
//     retour du réseau GARDAIT `netz` — donc `wartetAufBestaetigung: false`,
//     et EN LIGNE le bandeau ne se lève plus pour une file purement
//     automatique (ordre de Wilfrid du 16.10, OfflineLeiste.jsx:209) ;
//   · `automatischSenden` la renvoyait toutes les dix secondes, refus après
//     refus, sans un mot ;
//   · une saisie que la personne avait relâchée (« Prüfen & senden » →
//     `bestaetigt`) et que le serveur refusait ENCORE restait `bestaetigt` :
//     même boucle, même silence.
//
//  L'intention n'est pas neuve, elle est écrite deux fois dans ce fichier :
//  `sSet` (« un refus définitif se dit à l'appelant, et il attend un geste au
//  lieu de repartir à chaque retour de réseau ») et S97 (« une saisie que le
//  serveur a REFUSÉE ne repartira jamais »). Le rejeu ne la tenait pas.
//
//  LE CORRECTIF ne change RIEN d'autre : le refus prend au rejeu le motif que
//  `sSet` lui donne déjà, il est compté comme retenu, et il nomme l'arrêt
//  (`abbruchGrund: "verweigert"`) comme la collision nomme le sien. Aucune
//  phrase neuve : celle du bandeau existe dans les cinq langues.
//
//  RE-VISÉE DU 24.10.2026 (d2, sur l'ordre de Wilfrid dit trois fois : « rien
//  n'attend un OK, aucune bande jaune en ligne », posé par 99af3856b) : un
//  refus de droit au rejeu ne RESTE plus en file à attendre un geste — il est
//  mis de côté, À LA CORBEILLE (`verweigertBeiseitelegen`, spure
//  `ausstand_automatisch_beiseitegelegt`), récupérable par « Verwerfen »/
//  Papierkorb, et le serveur n'est plus jamais martelé. Une collision se
//  fusionne et repart seule (la valeur remplacée est gardée). Les clauses
//  ci-dessous épinglent CE comportement-là ; l'ancien (« RETENUE + bandeau »)
//  était celui d'avant la règle. Voir aussi urgence-2210-nichts-wartet-auf-ok.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import auto from "../../i18n.auto.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const KEY = "state:tankbelegzuordnung";
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le magasin, tel que `supabase.js` le sert : `fehler` est ce que le serveur
 *  répond à l'écriture de `KEY` (null = il l'accepte). */
function welt() {
  const lager = new Map();
  const zustand = { fehler: null };
  const versuche = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
    key: (i) => [...lager.keys()][i] ?? null,
    get length() { return lager.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get() { return null; },
      async set(key, value) {
        if (key === KEY) {
          versuche.push(value);
          if (zustand.fehler) { const f = zustand.fehler(); throw f; }
        }
        return { version: 1 };
      },
      subscribe() { return () => {}; },
    },
  });
  return { zustand, versuche };
}

const fehlerAus = (o) => () => Object.assign(new Error(o.message || "x"), o);
const TUNNEL = fehlerAus({ message: "Failed to fetch" });
const REFUS_403 = fehlerAus({ message: "new row violates row-level security policy for table app_state", status: 403, code: "42501" });
const REFUS_NU = fehlerAus({ message: "permission denied for table app_state", code: "42501" });   // supabase-js, sans status (X05 ②)
const REFUS_MAISON = fehlerAus({ message: "Keine Berechtigung — Tankbelege" });

let U;
const laden = () => import("../storage.js");
beforeEach(() => { vi.resetModules(); U = welt(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Une saisie tapée dans le tunnel : elle attend dans la file sous `netz`. */
async function imTunnelGetippt(S) {
  U.zustand.fehler = TUNNEL;
  await S.sSet(KEY, { B1: "F1" });       // le tunnel ne jette pas : la file promet
  const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
  expect(e && e.grund, "point de départ : la saisie attend le réseau").toBe("netz");
}

describe("① un refus essuyé AU REJEU prend le motif que sSet lui donne déjà", () => {
  for (const [nom, refus] of [["403 + 42501", REFUS_403], ["42501 sans status", REFUS_NU], ["« Keine Berechtigung »", REFUS_MAISON]]) {
    it(`${nom} : le refus au rejeu part À LA CORBEILLE — motif dit, rien n'attend un OK`, async () => {
      const S = await laden();
      await imTunnelGetippt(S);
      U.zustand.fehler = refus;           // le réseau revient ; le serveur dit NON
      const r = await S.ausstandSenden();
      const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
      expect(e, "rien n'est perdu : la saisie reste dans la file").toBeTruthy();
      expect(e.grund, "le refus n'est plus appelé « Kein Netz »").toBe("verweigert");
      //  24.10.2026 — `true` ici exigeait la BANDE JAUNE, que Wilfrid a interdite
      //  trois fois (14.10, 16.10, 22.10) : « je ne veux plus voir ces bandes
      //  jaunes. tout doit se faire automatiquement, sans qu'on ne clique sur
      //  ok ». `99af3856b` rend `wartetAufBestaetigung` TOUJOURS faux. Ce que
      //  la clause annonce dans son titre tient toujours et reste mesuré ici :
      //  la saisie est RETENUE sous « verweigert », rien n'est perdu, et
      //  l'arrêt se nomme.
      expect(e.wartetAufBestaetigung, "plus rien n'attend un geste : le bandeau ne se lève plus en ligne").toBe(false);
      expect(r.gesendet, "rien n'est parti").toBe(0);
      expect(r.zurueckgehalten, "et c'est compté comme retenu").toBe(1);
      expect(r.abbruchGrund, "l'arrêt se nomme, comme la collision nomme le sien").toBe("verweigert");
      //  PUIS LE TOUR SUIVANT : la mise de côté différée se joue, et c'est là
      //  que le refus quitte la file. Les deux instants sont mesurés, parce que
      //  le fabricant en a deux (storage.js l.1421 retient, l.1424 met de côté).
      await S.ausstandSenden();
      expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY),
        "plus en file : rien n'attend un OK (ordre du 24.10)").toBeFalsy();
      const k = S.verworfeneSchreibungen().find((x) => x.key === KEY);
      expect(k, "rien n'est perdu : la saisie est à la corbeille, récupérable").toBeTruthy();
      expect(String(k.grund), "le motif est dit en clair").toMatch(/abgelehnt|beiseitegelegt/);
    });
  }

  it("et il ne se renvoie PLUS tout seul à chaque tour (la boucle muette des dix secondes)", async () => {
    //  24.10.2026 — CETTE CLAUSE EXIGEAIT ZÉRO RETENTATIVE. La règle du 22.10
    //  (`99af3856b`) en accorde UNE, puis la corbeille : « refus de droit :
    //  retente une fois, puis à la corbeille de la file (récupérable), jamais
    //  martelé. » Une retentative unique n'est pas la boucle muette que cette
    //  clause existe pour interdire — la boucle, c'est le rejeu À CHAQUE TOUR,
    //  toutes les dix secondes. On mesure donc exactement cela : le deuxième
    //  envoi retente UNE fois, le troisième ne retente plus JAMAIS.
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = REFUS_403;
    await S.ausstandSenden();            // le refus se classe (retenté une fois au plus)
    await S.ausstandSenden();            // la mise de côté différée se joue
    const n = U.versuche.length;
    await S.ausstandSenden();
    const apresUn = U.versuche.length;
    expect(apresUn - n, "la règle du 22.10 accorde UNE retentative, pas zéro").toBeLessThanOrEqual(1);
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(U.versuche.length, "ET PLUS JAMAIS ENSUITE : c'est la boucle muette qui est interdite, "
      + "pas la première retentative").toBe(apresUn);
    expect(S.verworfeneSchreibungen().map((x) => x.key), "et elle a fini à la corbeille").toContain(KEY);
  });

  it("une saisie RELÂCHÉE par la personne et refusée encore part à la corbeille, pas en boucle", async () => {
    const S = await laden();
    U.zustand.fehler = REFUS_403;
    await expect(S.sSet(KEY, { B1: "F1" }), "sSet annonce le refus (02.09)").rejects.toBeTruthy();
    expect(S.ausstandBestaetigen(KEY), "« Prüfen & senden »").toBe(true);
    const r = await S.ausstandSenden();
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(e.grund, "pas « bestaetigt » : elle repartirait seule, refusée, en silence").toBe("verweigert");
    //  même règle du 22.10 : re-classée « verweigert » — ce que la clause
    //  mesure — mais plus rien n'attend un OK.
    expect(e.wartetAufBestaetigung).toBe(false);
    expect(r.abbruchGrund).toBe("verweigert");
    await S.ausstandSenden();            // la mise de côté différée se joue
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY),
      "plus en file : elle ne repartira pas seule, refusée, en silence").toBeFalsy();
    const k = S.verworfeneSchreibungen().find((x) => x.key === KEY);
    expect(k, "elle est à la corbeille, récupérable — rien n'est perdu").toBeTruthy();
    expect(String(k.grund)).toMatch(/abgelehnt|beiseitegelegt/);
  });
});

describe("② rien d'autre ne change", () => {
  it("un tunnel reste un tunnel : `netz`, et il repart seul", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    const r = await S.ausstandSenden();     // toujours dans le tunnel
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(e.grund).toBe("netz");
    expect(e.wartetAufBestaetigung).toBe(false);
    expect(r.abbruchGrund, "un tunnel qui dure n'est pas une coupure (S89)").toBe(null);
  });

  it("la borne des trente secondes (408) reste un « réessaie »", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = fehlerAus({ message: "Schreiben hat nicht geantwortet: " + KEY, status: 408, frist: true });
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY).grund).toBe("netz");
  });

  it("une session morte reste une session morte (401)", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = fehlerAus({ message: "JWT expired", status: 401, code: "PGRST301" });
    const r = await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY).grund).toBe("sitzung");
    expect(r.abbruchGrund).toBe("sitzung_tot");
  });

  it("une collision se fusionne et repart seule — rien n'attend un OK (ordre du 24.10)", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = () => { const k = new Error("Kollision: " + KEY); k.kollision = true; k.status = 409; return k; };
    const r = await S.ausstandSenden();
    //  24.10.2026 — CETTE CLAUSE S'APPELAIT « une collision reste une collision »
    //  et exigeait que l'entrée RESTE dans la file sous « kollision ». C'est
    //  précisément ce que la règle du 22.10 a changé (`99af3856b`, storage.js
    //  l.1415) : au rejeu, la collision est relue puis FUSIONNÉE à trois voies
    //  (`ausstandSelbstErledigen`) et elle REPART SEULE. Plus rien ne reste
    //  derrière « Prüfen & senden » — c'est l'ordre de Wilfrid, dit trois fois.
    //  Garder l'ancienne exigence, c'était exiger le retour de l'attente.
    //
    //  CE QUI NE CHANGE PAS ET RESTE MESURÉ : une collision est toujours
    //  RECONNUE comme telle (elle n'est pas confondue avec un refus de droit
    //  ni avec un tunnel), et elle ne se perd pas en silence.
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY),
      "la collision se fusionne et repart SEULE : elle ne reste plus en file").toBeFalsy();
    expect(["kollision", null, undefined]).toContain(r.abbruchGrund);
    //  et la règle est écrite dans le fabricant, pas seulement dans ce banc
    const SRC = readFileSync(fileURLToPath(new URL("../storage.js", import.meta.url)), "utf8");
    expect(SRC, "la collision du rejeu passe par la fusion à trois voies")
      .toMatch(/istKollision\(e\)[\s\S]{0,120}ausstandSelbstErledigen/);
  });

  it("une saisie que le serveur accepte au rejeu part et quitte la file", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = null;
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY)).toBeFalsy();
  });
});

describe("③ le miroir qui DIT le refus existe déjà, dans les cinq langues", () => {
  it("la phrase du bandeau pour « verweigert » est une clef des cinq langues", async () => {
    const { haltGrundSatz } = await import("../kollisionsText.js");
    const DE = "Der Server hat diese Eingabe abgelehnt — sie wird nie von allein gesendet.";
    expect(haltGrundSatz("verweigert"), "la phrase allemande de la maison").toBe(DE);
    for (const l of LANGUES) {
      expect(auto[l] && auto[l][DE], `traduite en ${l}`).toBeTruthy();
      expect(auto[l][DE]).not.toBe(DE);
    }
  });
});
