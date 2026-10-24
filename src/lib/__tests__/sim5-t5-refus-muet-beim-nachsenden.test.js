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
//
//  LOT CORBEILLE 1424 (24.10.2026, ordre nominatif de Wilfrid « oui pour le
//  lot corbeille ») — LA RE-VISÉE CI-DESSUS AVAIT ÉTÉ FAITE SUR DU CODE MORT.
//  Le chemin de `99af3856b` pour le refus essuyé AU REJEU (storage.js l.1424)
//  n'était pas exécuté : la l.1421, posée ici même le 23.10 à 12:54, `continue`
//  trois lignes plus haut. Les clauses mesuraient donc le DÉTOUR — la saisie
//  retenue un tour, puis mise de côté au tour suivant par le chemin des
//  `HALTEGRUENDE` (l.1351) — et non le geste écrit. Preuve par mutation : un
//  `throw` dans la l.1424 laissait ce banc et urgence-2210 entièrement verts.
//  La l.1421 porte désormais le geste de Wilfrid d'abord et ne retombe sur
//  celui de SIM5 que si la mise de côté n'aboutit pas ; les clauses mesurent
//  l'un ET l'autre.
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
  const zustand = { fehler: null, korbDicht: false };
  const versuche = [];
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => {
      // Le disque plein, vu du seul papierkorb : `korbSchreiben` rend alors
      // `false` et la mise de côté n'aboutit pas (storage.js l.1074).
      if (zustand.korbDicht && k === "ausstand:papierkorb") throw new Error("QuotaExceededError");
      lager.set(k, String(v));
    },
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
  return { zustand, versuche, bloquiereKorb: () => { zustand.korbDicht = true; } };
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
      const n0 = U.versuche.length;       // `versuche` compte déjà la tentative du tunnel
      const r = await S.ausstandSenden();
      //  24.10.2026 · LOT CORBEILLE 1424 — CE QUE CETTE CLAUSE MESURAIT ÉTAIT
      //  L'ÉTAT INTERMÉDIAIRE DU CODE MORT. Le chemin que `99af3856b` a écrit
      //  pour CE cas-ci (storage.js l.1424, `ausstandSelbstErledigen` avec
      //  `schonAbgelehnt`) ne s'exécutait pas : la l.1421, trois lignes plus
      //  haut, `continue`ait avant lui. La saisie restait donc en file un tour
      //  de plus — retenue 1, `abbruchGrund: "verweigert"` — et c'était le
      //  chemin des `HALTEGRUENDE` (l.1351) qui la mettait de côté AU TOUR
      //  SUIVANT. Mesuré sur la tête d'avant (40455466) : corbeille au tour 2,
      //  deux envois au serveur. Le chemin de Wilfrid rétabli, la mise de côté
      //  se fait au MÊME tour : il n'y a plus d'état intermédiaire à mesurer,
      //  donc plus de retenue ni de coupure annoncée pour un refus que la file
      //  règle seule. La raison d'être du `continue` d'ABW-REFUS-MUET-
      //  NACHSENDEN-01 — un refus ne garde pas `netz` et ne repart pas en
      //  silence toutes les dix secondes — tient toujours, et la clause qui
      //  suit la mesure là où il lui reste à agir.
      expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY),
        "plus en file dès CE tour-ci : rien n'attend un OK (ordre du 22.10)").toBeFalsy();
      const k = S.verworfeneSchreibungen().filter((x) => x.key === KEY);
      expect(k, "rien n'est perdu : UNE seule entrée à la corbeille, récupérable").toHaveLength(1);
      expect(String(k[0].grund), "le motif est dit en clair — le refus ne se tait pas").toMatch(/abgelehnt|beiseitegelegt/);
      expect(r.gesendet, "rien n'est parti").toBe(0);
      expect(r.zurueckgehalten, "rien n'est RETENU : la saisie est réglée, elle n'attend pas").toBe(0);
      expect(r.abbruchGrund, "aucune coupure annoncée pour un refus que la file règle seule").toBe(null);
      expect(U.versuche.length - n0, "un seul envoi : le serveur qui vient de refuser n'est pas redemandé dans la même seconde").toBe(1);
    });
  }

  it("la corbeille impossible (disque plein) : LE FILET de la l.1421 tient — motif, retenue, arrêt nommé", async () => {
    //  LA RAISON D'ÊTRE du `continue` d'ABW-REFUS-MUET-NACHSENDEN-01, bornée
    //  au seul cas qui lui reste. Quand la mise de côté n'aboutit PAS
    //  (`korbSchreiben` rend `false`, ou le pas est figé et `mitFrist` rend
    //  « offen »), la saisie ne doit pas garder `netz` et repartir toutes les
    //  dix secondes, refusée, sans un mot — le trou que SIM5 a bouché le
    //  23.10. Elle prend alors le motif `verweigert`, elle est comptée retenue
    //  et l'arrêt se nomme : le geste de SIM5, mot pour mot.
    const S = await laden();
    await imTunnelGetippt(S);
    U.bloquiereKorb();                  // le papierkorb n'est plus écrivable
    U.zustand.fehler = REFUS_403;
    const r = await S.ausstandSenden();
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(e, "rien n'est perdu : la saisie reste dans la file").toBeTruthy();
    expect(e.grund, "le refus n'est plus appelé « Kein Netz »").toBe("verweigert");
    expect(e.wartetAufBestaetigung, "le bandeau ne se lève pas pour autant (ordre du 16.10)").toBe(false);
    expect(S.verworfeneSchreibungen().find((x) => x.key === KEY), "la corbeille n'a pas pris").toBeFalsy();
    expect(r.zurueckgehalten, "et c'est compté comme retenu").toBe(1);
    expect(r.abbruchGrund, "l'arrêt se nomme, comme la collision nomme le sien").toBe("verweigert");
  });

  it("et il ne se renvoie PLUS tout seul à chaque tour (la boucle muette des dix secondes)", async () => {
    //  24.10.2026 · LOT CORBEILLE 1424 — la règle du 22.10 (`99af3856b`)
    //  accorde UNE retentative au cas qui entre par `sSet` (la file est déjà
    //  garée : c'est la l.1351 qui la règle, un droit a pu être accordé
    //  depuis), et ZÉRO au refus qui tombe AU REJEU — celui-là vient d'essuyer
    //  le NON, on ne le redemande pas dans la même seconde (`schonAbgelehnt`).
    //  Ce que la clause interdit ne change pas : le rejeu À CHAQUE TOUR,
    //  toutes les dix secondes.
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = REFUS_403;
    const n0 = U.versuche.length;        // la tentative du tunnel, déjà comptée
    await S.ausstandSenden();            // le refus part à la corbeille, au même tour
    const n = U.versuche.length;
    expect(n - n0, "un seul envoi : celui qui a essuyé le refus").toBe(1);
    await S.ausstandSenden(); await S.ausstandSenden(); await S.ausstandSenden();
    expect(U.versuche.length, "ET PLUS JAMAIS ENSUITE : c'est la boucle muette qui est interdite, "
      + "et plus rien ne la nourrit").toBe(n);
    expect(S.verworfeneSchreibungen().map((x) => x.key), "et elle a fini à la corbeille").toContain(KEY);
  });

  it("une saisie RELÂCHÉE par la personne et refusée encore part à la corbeille, pas en boucle", async () => {
    const S = await laden();
    U.zustand.fehler = REFUS_403;
    await expect(S.sSet(KEY, { B1: "F1" }), "sSet annonce le refus (02.09)").rejects.toBeTruthy();
    expect(S.ausstandBestaetigen(KEY), "« Prüfen & senden »").toBe(true);
    //  « bestaetigt » n'est pas un `HALTEGRUND` : le rejeu la TENTE, le serveur
    //  refuse encore, et c'est donc le corps de la boucle qui tranche — le
    //  chemin rétabli, au même tour.
    const r = await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY),
      "plus en file : elle ne repartira pas seule, refusée, en silence").toBeFalsy();
    const k = S.verworfeneSchreibungen().filter((x) => x.key === KEY);
    expect(k, "elle est à la corbeille, récupérable — rien n'est perdu, et une seule fois").toHaveLength(1);
    expect(String(k[0].grund)).toMatch(/abgelehnt|beiseitegelegt/);
    expect(r.abbruchGrund, "la file l'a réglée seule : aucune coupure à annoncer").toBe(null);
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
