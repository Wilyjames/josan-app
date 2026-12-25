// ============================================================
//  S10 · CONFIRMATION À L'ÉCRAN DU 05.09.2026 (soir) — `repariert[1]` EST
//  REVENU ROUGE, ET IL AVAIT RAISON : `spuelen()` VIDAIT DANS LE VIDE.
//
//  CE QUE LA CONFIRMATION A LU (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05-KONF2/S10.confirm.json, akte[1] — TROIS lauf consécutifs,
//  avec ET sans Tab avant le rechargement) :
//
//    « P-R01-VOLLZEIT » tapé sur une cellule Name vide du Kasten
//    « BS-KETTE-NORD », Tab, rechargement IMMÉDIAT → après retour :
//    present=false, valeurs=[]. Le nom n'est nulle part.
//
//  Le banc du matin (agenten-szenario-s10-schreibfile-letzter-atem) était
//  vert, et il l'est encore : il donnait à la file un `schreiben` de banc,
//  qui rend sa promesse tout de suite. LA VRAIE PORTE, ELLE, EST LE RÉSEAU
//  (`writeWeek` → `sSet` → `await window.storage.set`). Une requête lancée
//  pendant `pagehide` meurt avec le document : la page est détruite au
//  PREMIER point d'attente, la promesse n'est jamais reprise, et le `catch`
//  qui met en file (P8) n'est pas atteint non plus.
//
//  Le dernier souffle appelait donc le seul chemin qu'un dernier souffle ne
//  peut pas prendre. VIDER N'EST PAS DÉPOSER — et c'est déposer qu'il faut.
//
//  CE BANC MESURE LE DÉFAUT PUIS LE REMÈDE, jamais la seule intention :
//   ① la file, avec une porte qui NE REVIENT JAMAIS (la vraie forme d'un
//      `pagehide`) : sans notaire, rien n'est déposé — c'est le ROUGE de la
//      confirmation, reproduit ici ; avec le notaire, la valeur est en
//      sécurité AVANT la première attente, et pour TOUTES les clés ;
//   ② `schreibungVormerken` (storage.js) : le dépôt atterrit VRAIMENT sur
//      le disque, le miroir garde la frappe, et le démarrage suivant la
//      renvoie au serveur — le nom réapparaît là où il avait été tapé ;
//   ③ le câblage : la file reçoit son notaire, `pagehide` demande bien le
//      dernier souffle, et le dépôt porte la MÊME clé que l'écriture vraie
//      (sinon le rejeu écrirait un objet que `readWeek` ne saurait pas lire).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { schreibFile } from "../schreibfile.js";
import { packWeek } from "../woche.js";

const TUNNEL = () => new TypeError("Failed to fetch");

/** Une porte qui NE REVIENT JAMAIS : la forme exacte d'une requête réseau
 *  lancée pendant que le navigateur détruit la page. */
function toteTuer() {
  const gerufen = [];
  return { gerufen, schreiben: (k, v) => { gerufen.push({ k, v }); return new Promise(() => {}); } };
}

// ------------------------------------------------------------
//  ① LA FILE — le défaut, puis le remède, avec la vraie forme de la porte.
// ------------------------------------------------------------
describe("S10-KONF2 ① le dernier souffle : vider n'est pas déposer", () => {
  it("LE DÉFAUT MESURÉ — porte qui ne revient jamais, `spuelen()` sans notaire : RIEN n'est déposé", async () => {
    const tuer = toteTuer();
    const depot = [];
    const f = schreibFile({ schreiben: tuer.schreiben, verzoegerung: 400,
      vormerken: (k, v) => depot.push({ k, v }) });
    f.plane("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    f.spuelen();                       // l'ancien geste du `pagehide`
    expect(tuer.gerufen.length, "la porte réseau est bien sollicitée").toBe(1);
    expect(depot, "…et c'est tout : la page meurt là, la frappe n'existe nulle part").toEqual([]);
  });

  it("LE REMÈDE — `{letzterAtem:true}` dépose AVANT la première attente", () => {
    const tuer = toteTuer();
    const depot = [];
    const f = schreibFile({ schreiben: tuer.schreiben, verzoegerung: 400,
      vormerken: (k, v) => depot.push({ k, v }) });
    f.plane("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    f.spuelen(null, { letzterAtem: true });   // volontairement PAS attendu :
    // la page mourante n'attend rien. Ce qui est vrai à cet instant précis
    // est tout ce qui sera vrai.
    expect(depot.length, "le dépôt est fait en SYNCHRONE, sans un seul await").toBe(1);
    expect(depot[0].k).toBe("plan:week:KW37");
    expect(depot[0].v.nom).toBe("P-R01-VOLLZEIT");
  });

  it("L'ORDRE EST LA CORRECTION — le notaire couvre TOUTES les clés avant le premier await", () => {
    const tuer = toteTuer();
    const depot = [];
    const f = schreibFile({ schreiben: tuer.schreiben, verzoegerung: 400,
      vormerken: (k, v) => depot.push({ k, v }) });
    for (const tag of ["KW36", "KW37", "KW38"]) f.plane("plan:week:" + tag, { tag });
    f.spuelen(null, { letzterAtem: true });
    // Un dépôt fait clé par clé, chacun derrière son `await`, n'aurait
    // couvert que la PREMIÈRE : la porte ne revient jamais.
    expect(depot.map((d) => d.k)).toEqual(
      ["plan:week:KW36", "plan:week:KW37", "plan:week:KW38"]);
    expect(tuer.gerufen.length, "une seule écriture est partie — la boucle est bloquée là").toBe(1);
  });

  it("le notaire ne travaille QU'au dernier souffle — jamais sur le minuteur ordinaire", async () => {
    vi.useFakeTimers();
    try {
      const depot = [];
      const geschrieben = [];
      const f = schreibFile({ schreiben: async (k, v) => { geschrieben.push({ k, v }); },
        verzoegerung: 400, vormerken: (k, v) => depot.push({ k, v }) });
      f.plane("plan:week:KW37", { tag: "KW37" });
      await vi.advanceTimersByTimeAsync(500);
      expect(geschrieben.length, "le repos de 400 ms a bien écrit").toBe(1);
      expect(depot, "…et n'a mis personne dans la file d'attente").toEqual([]);
    } finally { vi.useRealTimers(); }
  });

  it("un notaire qui tombe ne fait pas tomber la sortie de page", async () => {
    const geschrieben = [];
    const f = schreibFile({ schreiben: async (k, v) => { geschrieben.push({ k, v }); },
      verzoegerung: 400, vormerken: () => { throw new Error("Quota"); } });
    f.plane("plan:week:KW37", { tag: "KW37" });
    await expect(f.spuelen(null, { letzterAtem: true })).resolves.toBe(1);
    expect(geschrieben.length).toBe(1);
  });

  it("le contrat d'avant ne bouge pas — `spuelen()` rend toujours le nombre parti", async () => {
    const f = schreibFile({ schreiben: async () => {}, verzoegerung: 400 });
    f.plane("a", 1); f.plane("b", 2);
    expect(await f.spuelen()).toBe(2);
    expect(await f.spuelen()).toBe(0);
    expect(f.offeneSchluessel()).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LE DÉPÔT — il atterrit sur le disque, il se relit, il repart.
// ------------------------------------------------------------
function stubWelt() {
  const lager = new Map();
  const schreibungen = [];
  let wirft = null;
  return {
    lager, schreibungen,
    wirf: (e) => { wirft = e; }, heile: () => { wirft = null; },
    teamSpeicher: {
      kontoId() { return "u-p-rolle-mitarbeiter"; },
      async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw }); lager.set(k, v); return { version: 2 }; },
      subscribe() { return () => {}; },
    },
  };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

describe("S10-KONF2 ② `schreibungVormerken` : le dépôt qui survit à la page", () => {
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("le dépôt est SYNCHRONE et il est sur le disque", () => {
    const ok = S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    expect(ok, "le disque a pris").toBe(true);
    const file = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(file), "la clé du plan attend sur le disque").toEqual(["plan:week:KW37"]);
    expect(JSON.parse(file["plan:week:KW37"].json).nom).toBe("P-R01-VOLLZEIT");
    expect(file["plan:week:KW37"].grund, "un tunnel : elle repart seule").toBe("netz");
  });

  it("le miroir garde la frappe — la personne la REVOIT au rechargement", async () => {
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    expect(JSON.parse(ls.getItem("spiegel:plan:week:KW37")).nom).toBe("P-R01-VOLLZEIT");
    // …et une lecture qui tombe la ressert : l'écran n'est pas vide au retour.
    welt.wirf(TUNNEL());
    const gelesen = await S.sGet("plan:week:KW37", null);
    expect(gelesen && gelesen.nom).toBe("P-R01-VOLLZEIT");
  });

  it("LE CHEMIN COMPLET — la page meurt, le démarrage suivant renvoie la frappe au serveur", async () => {
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    expect(S.ausstehendeSchreibungen().length).toBe(1);
    const r = await S.ausstandBeimStart();
    expect(r.gesendet, "une écriture est repartie toute seule").toBe(1);
    expect(welt.schreibungen.length).toBe(1);
    expect(welt.schreibungen[0].k).toBe("plan:week:KW37");
    expect(JSON.parse(welt.schreibungen[0].v).nom).toBe("P-R01-VOLLZEIT");
    expect(S.ausstehendeSchreibungen(), "la file est vide : plus rien n'attend").toEqual([]);
  });

  it("si la page SURVIT, le dépôt ne fait pas doublon — l'écriture vraie l'efface", async () => {
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    expect(S.ausstehendeSchreibungen().length).toBe(1);
    await S.sSet("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    expect(S.ausstehendeSchreibungen(), "l'écriture réseau aboutie retire le dépôt").toEqual([]);
    expect(welt.schreibungen.length, "UNE écriture, pas deux").toBe(1);
  });

  it("un binaire n'attend pas (n°416), la démo et le mode local n'ont rien à déposer", async () => {
    expect(S.schreibungVormerken("file:beleg-1", { gross: true })).toBe(false);
    expect(ls.getItem("ausstand:schreiben"), "aucune file n'est ouverte pour un PDF").toBeNull();
    S.setDemo(true);
    expect(S.schreibungVormerken("plan:week:KW37", { tag: "KW37" })).toBe(false);
    S.setDemo(false);
    delete window.storage;   // mode local : `sSet` écrit localStorage en synchrone
    expect(S.schreibungVormerken("plan:week:KW37", { tag: "KW37" })).toBe(false);
    expect(ls.getItem("ausstand:schreiben")).toBeNull();
  });

  // ----------------------------------------------------------
  //  LA SECONDE MOITIÉ DE LA PROMESSE : LE NOM DOIT SE REVOIR.
  //  Sans elle, la frappe n'est plus perdue — mais l'écran la fait quand même
  //  disparaître au rechargement (le serveur porte l'état d'AVANT et le sert
  //  comme du frais), puis la fait réapparaître seule au rejeu. Entre les
  //  deux, on aura montré à quelqu'un que sa saisie n'existe pas. C'est
  //  exactement la cellule que la sonde relit : `present=false`.
  // ----------------------------------------------------------
  it("LE RECHARGEMENT LE REVOIT — la lecture sert la saisie qui attend, pas l'état d'avant", async () => {
    welt.lager.set("plan:week:KW37", JSON.stringify({ tag: "KW37", nom: "" }));
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    // Page rechargée : le réseau répond, et il répond l'état d'AVANT.
    const w = await S.sGet("plan:week:KW37", null);
    expect(w && w.nom, "la cellule montre ce qui vient d'être tapé").toBe("P-R01-VOLLZEIT");
  });

  it("…et quand le rejeu a abouti, c'est de nouveau le serveur qui parle", async () => {
    welt.lager.set("plan:week:KW37", JSON.stringify({ tag: "KW37", nom: "" }));
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    const w = await S.sGet("plan:week:KW37", null);
    expect(w && w.nom).toBe("P-R01-VOLLZEIT");
    // Un autre écran change la cellule : plus rien n'attend ici, la vérité
    // redevient celle du serveur — la file ne fige pas la page.
    welt.lager.set("plan:week:KW37", JSON.stringify({ tag: "KW37", nom: "P-KETTE-MA2-V4" }));
    expect((await S.sGet("plan:week:KW37", null)).nom).toBe("P-KETTE-MA2-V4");
  });

  it("14.10.2026 : une saisie refusée par une session morte repart seule — elle EST servie à l'écran, comme un tunnel", async () => {
    welt.lager.set("state:lohnsaetze", JSON.stringify({ satz: 19 }));
    const tot = Object.assign(new Error("JWT expired"), { status: 401 });
    welt.wirf(tot);
    await S.sSet("state:lohnsaetze", { satz: 18 }).catch(() => {});
    welt.heile();
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund).toBe("sitzung");
    expect(e.wartetAufBestaetigung, "plus retenue (14.10)").toBe(false);
    const gelesen = await S.sGet("state:lohnsaetze", null);
    expect(gelesen && gelesen.satz, "ce qui attend encore de partir est ce que la personne doit revoir (S10)").toBe(18);
  });

  // 22.10.2026 (Proprietaire : « tout doit se faire automatiquement, sans qu'on ne
  // clique sur ok ») : la collision n'attend plus un geste, elle se RÈGLE.
  // La garde du n°428 tient toujours sur le fond : le dépôt ne part pas tel
  // quel par-dessus l'autre, il est relu et fusionné (storage.js, fin).
  it("n°428 — ce que le serveur a refusé ne part pas tel quel : relu, fusionné, renvoyé seul", async () => {
    // Une collision, puis plus aucune relecture : `sSet` refuse déjà d'écrire.
    const kollision = Object.assign(new Error("conflict"), { kollision: true });
    welt.wirf(kollision);
    await expect(S.sSet("plan:week:KW37", { tag: "KW37", a: 1 })).rejects.toBeTruthy();
    welt.heile();
    S.schreibungVormerken("plan:week:KW37", { tag: "KW37", nom: "P-R01-VOLLZEIT" });
    const [eintrag] = S.ausstehendeSchreibungen();
    expect(eintrag.grund, "la cause reste écrite").toBe("kollision");
    expect(eintrag.wartetAufBestaetigung, "plus aucun OK à donner").toBe(false);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "réglée sans geste").toBe(1);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ③ LE CÂBLAGE — l'écran demande bien le dernier souffle, et le dépôt
//     porte la MÊME clé et la MÊME forme que l'écriture vraie.
// ------------------------------------------------------------
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("S10-KONF2 ③ le câblage de l'écran", () => {
  const app = lies("../../legacy/App.jsx");
  const plan = lies("../../data/repositories/planung.js");

  it("la file du Wochenplan reçoit son notaire", () => {
    expect(app).toMatch(/vormerken:\(tag,w\)=>planungRepository\.vormerkenWeek\(tag,w\)/);
  });

  it("`pagehide` et le passage en arrière-plan demandent le DERNIER SOUFFLE", () => {
    expect(app).toMatch(/spuelen\(null,letzterAtem\?\{letzterAtem:true\}:null\)/);
    expect(app).toMatch(/addEventListener\("pagehide",beiWeg\)/);
    expect(app, "le téléphone qui passe en arrière-plan dépose aussi").toMatch(/document\.hidden\)spuelen\(true\)/);
  });

  it("le dépôt porte la MÊME clé et la MÊME forme pliée que `kv.writeWeek`", () => {
    expect(plan).toMatch(/async writeWeek\(tag, week\) \{ await sSet\("plan:week:" \+ tag, packWeek\(week\)\); \}/);
    expect(plan).toMatch(/schreibungVormerken\("plan:week:" \+ tag, packWeek\(week\)\)/);
  });

  it("et la forme pliée se déplie bien — le rejeu n'écrit pas un objet illisible", async () => {
    const { unpackWeek } = await import("../woche.js");
    const w = { tag: "KW37", monday: "07.09.2026", blocks: [] };
    const rund = unpackWeek(packWeek(w));
    expect(rund && rund.tag).toBe("KW37");
  });

  it("`vormerkenWeek` ne jette jamais — une sortie de page ne tombe pas sur elle-même", async () => {
    await vi.dynamicImportSettled();   // 25.12 : l'essai d'avant charge encore le client (Verlauf) ; fini APRÈS le nouveau `window`, il y posait un magasin
    vi.resetModules();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", stubLocalStorage());
    vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { planungRepository } = await import("../../data/repositories/planung.js");
      const zyklisch = {}; zyklisch.selbst = zyklisch;   // JSON.stringify jette
      expect(planungRepository.vormerkenWeek("KW37", zyklisch)).toBe(false);
    } finally { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); }
  });
});
