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
// ============================================================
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
    it(`${nom} : la saisie est RETENUE sous « verweigert », et le rejeu le nomme`, async () => {
      const S = await laden();
      await imTunnelGetippt(S);
      U.zustand.fehler = refus;           // le réseau revient ; le serveur dit NON
      const r = await S.ausstandSenden();
      const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
      expect(e, "rien n'est perdu : la saisie reste dans la file").toBeTruthy();
      expect(e.grund, "le refus n'est plus appelé « Kein Netz »").toBe("verweigert");
      expect(e.wartetAufBestaetigung, "ce qui ne repartira jamais seul attend un geste — le bandeau se lève").toBe(true);
      expect(r.gesendet, "rien n'est parti").toBe(0);
      expect(r.zurueckgehalten, "et c'est compté comme retenu").toBe(1);
      expect(r.abbruchGrund, "l'arrêt se nomme, comme la collision nomme le sien").toBe("verweigert");
    });
  }

  it("et il ne se renvoie PLUS tout seul à chaque tour (la boucle muette des dix secondes)", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = REFUS_403;
    await S.ausstandSenden();
    const n = U.versuche.length;
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(U.versuche.length, "le refus ne se rejoue pas contre le serveur").toBe(n);
  });

  it("une saisie RELÂCHÉE par la personne et refusée encore redevient « verweigert »", async () => {
    const S = await laden();
    U.zustand.fehler = REFUS_403;
    await expect(S.sSet(KEY, { B1: "F1" }), "sSet annonce le refus (02.09)").rejects.toBeTruthy();
    expect(S.ausstandBestaetigen(KEY), "« Prüfen & senden »").toBe(true);
    const r = await S.ausstandSenden();
    const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY);
    expect(e.grund, "pas « bestaetigt » : elle repartirait seule, refusée, en silence").toBe("verweigert");
    expect(e.wartetAufBestaetigung).toBe(true);
    expect(r.abbruchGrund).toBe("verweigert");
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

  it("une collision reste une collision", async () => {
    const S = await laden();
    await imTunnelGetippt(S);
    U.zustand.fehler = () => { const k = new Error("Kollision: " + KEY); k.kollision = true; k.status = 409; return k; };
    const r = await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().find((x) => x.key === KEY).grund).toBe("kollision");
    expect(r.abbruchGrund).toBe("kollision");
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
