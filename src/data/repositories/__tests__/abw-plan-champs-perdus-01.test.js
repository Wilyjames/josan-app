// ============================================================
//  ABW-PLAN-CHAMPS-PERDUS-01 · SIM5, 22.10.2026 — UN CHAMP DU WOCHENPLAN
//  ENREGISTRE SANS ERREUR, ABSENT APRES RECHARGEMENT.
//
//  LE FAIT MESURE A L'ECRAN (S1-planung, KW45 2-6.11.2026, build
//  index-DDW1eYaE.js, compte p-rolle-einsatzleiter) : des champs
//  `GeduldigesFeld` du Kasten (kasten-uhrzeit, kasten-pnr, k2-kunde-feld,
//  kasten-adresse) restent VIDES apres ecriture puis relecture par
//  rechargement complet. Aucune erreur, aucun refus, aucun toast, et le
//  phenomene survit a toutes les methodes de saisie essayees — un champ par
//  cycle, un rechargement entre chaque, la frappe caractere par caractere.
//  Preuves : RUN/evidence/S027-bis-KW45 a S027-six-fix-final.
//
//  CE QUE LE RESEAU DES PREUVES DIT, ET QUI ORIENTE CE BANC. Les trois
//  releves portent, au milieu des 200, les reponses suivantes :
//    · `PATCH /rest/v1/app_state` → 500 (1 fois, 4 fois, 1 fois)
//    · `POST /rest/v1/rpc/plan_woche_schreiben` → 500 (1 fois)
//    · `POST /rest/v1/rpc/plan_woche_lesen` → 500 (1 fois)
//  et le staging a montre 80 « statement timeout » entre 09:02 et 09:36 UTC,
//  c'est-a-dire DANS la fenetre de ces trois releves (08:55 → 09:29 UTC).
//  `plan_woche_schreiben` y culmine a 7,46 s pour un budget de 8 s.
//
//  LA SEMAINE S'ECRIT A DEUX ENDROITS, ET UN SEUL PARLE QUAND IL TOMBE.
//  En backend `tables`, `wocheAblage.ablegen` fait DEUX ecritures de suite :
//  la transaction du serveur (`plan_woche_schreiben`) PUIS la copie KV
//  (`kvKopie` → `sSet("plan:week:<tag>")`, le `PATCH app_state` du releve).
//  La premiere leve et sa phrase atteint l'ecran. La seconde est avalee :
//  deux essais, puis `logSyncFehler` — une ligne de console et une entree de
//  `localStorage`, rien pour l'appelant. L'ecriture se declare donc REUSSIE
//  alors que les deux magasins ne disent plus la meme chose.
//
//  ET LA RELECTURE SUIVANTE DEFAIT LA SAISIE. `tabellenAbgleichen` tranche
//  cette divergence SANS AUCUNE PREUVE DE SENS : « si les deux divergent,
//  quelqu'un a donc ecrit le KV sans passer par la table : le KV gagne ».
//  Cette regle ne sait pas distinguer un KV ecrit par un AUTRE chemin (le cas
//  du 10.10 qu'elle a ete ecrite pour couvrir) d'un KV que CE geste-ci n'a pas
//  reussi a mettre a jour. Au rechargement, la semaine PERIMEE du KV est donc
//  reecrite dans les tables par-dessus la saisie qui venait d'y entrer, et la
//  page rend cette semaine-la. Le champ a disparu des DEUX magasins, sans un
//  mot : c'est exactement le symptome.
//
//  LES TROIS CAUSES A DEPARTAGER (coordination, 22.10 12 h 40) sont mesurees
//  ici chacune par son cas, et une cause ECARTEE l'est par un cas VERT :
//    ① (b) la copie KV qui tombe ne se dit pas            → ROUGE attendu
//    ② (b) et la relecture suivante EFFACE la saisie      → ROUGE attendu
//    ③ (b) l'autre moitie, elle, parle : `plan_woche_schreiben` qui depasse
//          son delai remonte avec sa phrase                → VERT = ecartee
//    ④ (a) deux ecritures successives du MEME utilisateur sur la meme
//          semaine ne se marchent pas dessus               → VERT = ecartee
//    ⑤ un jour qui ne porte QUE des numeros de facturation n'atteint pas
//          les tables du tout                              → ROUGE attendu
//  La cause (c) — une ecriture retenue dans la file `sSeriell` — vit dans
//  `src/lib/storage.js` : hors du perimetre de cette ligne, portee par O2.
//
//  LE MONDE N'EST PAS UNE FICTION : le magasin KV est celui du banc du n°428
//  (attente de version → UPDATE conditionnel ; sans attente → upsert), et les
//  tables sont servies par un faux `supabase` qui ne fait que ce que les deux
//  fonctions serveur font. Toutes les fixtures sont INVENTEES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Meme raison que le banc W2 voisin : chaque session reconstruit un graphe de
// modules entier, et ce travail-la n'avance plus quand deux mille fichiers se
// partagent la machine. La montre est posee pour ce que le fichier FAIT.
vi.setConfig({ testTimeout: 60000, hookTimeout: 60000 });

const TAG = "2026-KW45";
const KEY = "plan:week:" + TAG;

// ------------------------------------------------------------
//  LE MAGASIN KV — la mecanique de `supabase.js` (banc du n°428), plus UN
//  interrupteur : `kvTot(true)` fait tomber l'ecriture de `plan:week:*`
//  exactement comme le `PATCH /rest/v1/app_state → 500` du releve.
// ------------------------------------------------------------
function welt() {
  const tisch = new Map();
  let kvKaputt = false;
  const speicher = {
    async get(key) {
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      if (kvKaputt && key.includes("plan:week:")) {
        const e = new Error("statement timeout (app_state)"); e.status = 500; throw e;
      }
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, tisch,
    kvTot: (an) => { kvKaputt = !!an; },
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

// ------------------------------------------------------------
//  LES TABLES — ce que les deux fonctions serveur font, et rien de plus :
//  `plan_woche_lesen` rend la semaine compacte et les empreintes lues,
//  `plan_woche_schreiben` depose la semaine et rend ce qu'elle tient.
//  `rpcTot("plan_woche_schreiben")` rend l'erreur 57014 du staging.
// ------------------------------------------------------------
function tabellen() {
  let gespeichert = null;   // la semaine compacte (forme packWeek)
  let totFuer = null;
  const api = {
    saeen: (packed) => { gespeichert = JSON.parse(JSON.stringify(packed)); },
    lies: () => (gespeichert ? JSON.parse(JSON.stringify(gespeichert)) : null),
    rpcTot: (fn) => { totFuer = fn; },
    supabase: {
      async rpc(name, args) {
        if (totFuer === name) {
          return { data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } };
        }
        if (name === "plan_woche_lesen") {
          if (!gespeichert) return { data: {}, error: null };
          return { data: { woche: api.lies(), gelesen: { struktur: "s1" } }, error: null };
        }
        if (name === "plan_woche_schreiben") {
          gespeichert = JSON.parse(JSON.stringify(args.p_woche));
          return { data: { ok: true, woche: api.lies(), gelesen: { struktur: "s1" } }, error: null };
        }
        return { data: null, error: null };
      },
      from() {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) };
      },
    },
  };
  return api;
}

function stubLocalStorage() {
  const m = new Map([["v2:read_from", "tables"]]);
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
}

// ------------------------------------------------------------
//  LA SEMAINE D'ESSAI — un Kasten de la KW45, du lundi au vendredi, avec les
//  champs que l'ecran a vus perdus. Les `sid` sont POSES : sans identite, la
//  fusion retombe sur la position et ce banc mesurerait autre chose.
// ------------------------------------------------------------
const tag0 = (sid, von) => ({
  uhrzeit: von || "", kunde: von ? "KUNDE-MUSTER" : "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid,
});
const SEMAINE = {
  tag: TAG, monday: "2026-11-02T00:00:00.000Z",
  blocks: [{
    addr: "Musterstadt", rechnr: "", titles: Array(7).fill("Musterstadt B - imprevus"),
    days: [
      tag0("s-b-0", "08:00-16:30"), tag0("s-b-1", "08:00-16:30"), tag0("s-b-2", "08:00-16:30"),
      tag0("s-b-3", "08:00-16:30"), tag0("s-b-4", "08:00-16:30"), tag0("s-b-5"), tag0("s-b-6"),
    ],
    pers: [], mat: [],
  }],
};

let w, t, spiegel;
beforeEach(() => {
  w = welt();
  t = tabellen();
  spiegel = stubLocalStorage();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", spiegel);
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  vi.doUnmock("../../../supabase.js");
});

/** Une SESSION = une PAGE : son propre graphe de modules, donc sa propre base
 *  de fusion (`planBasis`) et ses propres empreintes lues. Deux sessions de
 *  suite, c'est un rechargement complet. */
async function seite() {
  vi.resetModules();
  window.storage = w.speicher;
  vi.doMock("../../../supabase.js", () => ({ supabase: t.supabase, default: t.supabase }));
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: "Planer SIM5", rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const W = await import("../../../lib/woche.js");
  const P = await import("../planung.js");
  // R3.4 : le rapprochement à la lecture est COUPÉ en production ; ce banc joue le
  // rapprochement lui-même (⑥), donc l'interrupteur de banc est allumé dans le module frais.
  (await import("../../quellenRegister.js"))._abgleichFuerBank("planung", true);
  return { S, V, W, P, repo: P.planungRepository };
}

/** Semer les DEUX magasins avec la meme semaine : l'etat d'une KW45 deja
 *  enregistree, tel que la page la trouve au chargement. */
async function saeenBeide() {
  const W = await import("../../../lib/woche.js");
  const packed = W.packWeek(SEMAINE);
  t.saeen(packed);
  w.saeen(KEY, packed);
}

// ------------------------------------------------------------
//  ① LA COPIE KV QUI TOMBE NE SE DIT PAS.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ① la moitie muette de l'ecriture de la semaine", () => {
  it("la copie KV refusee par le serveur n'atteint PAS l'appelant : l'ecriture se declare reussie", async () => {
    await saeenBeide();
    const A = await seite();
    const woche = await A.repo.readWeek(TAG);
    expect(woche.blocks[0].days[1].pnr || "").toBe("");
    woche.blocks[0].days[1].pnr = "SIM-B";

    w.kvTot(true);                       // le `PATCH /rest/v1/app_state → 500` du releve
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, woche);

    // La transaction du serveur, elle, a bien pris la saisie.
    expect(r.gespeichert).toBe(true);
    expect(t.lies().blocks[0].d[1][10], "les tables portent la Projekt-Nr.").toBe("SIM-B");
    // Et le KV est reste sur la semaine PERIMEE — les deux magasins divergent.
    expect(w.lies(KEY).blocks[0].d[1][10] || "", "le KV n'a pas pris la copie").toBe("");

    // CE QUI MANQUE : l'appelant doit l'APPRENDRE. Une ecriture a demi faite
    // qui se declare reussie est une saisie perdue avec l'air d'etre la.
    expect(Array.isArray(r.hinweise), "la porte rend toujours ses hinweise").toBe(true);
    expect(r.hinweise, "la copie KV manquee doit etre NOMMEE a l'appelant")
      .toContain("kv_kopie_misslungen");
  });
});

// ------------------------------------------------------------
//  ② ET LA RELECTURE SUIVANTE EFFACE LA SAISIE.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ② le rechargement defait l'enregistrement, sans un mot", () => {
  it("le champ enregistre au serveur est ABSENT apres rechargement, et il a quitte les tables aussi", async () => {
    await saeenBeide();
    const A = await seite();
    const woche = await A.repo.readWeek(TAG);
    woche.blocks[0].days[1].pnr = "SIM-B";
    w.kvTot(true);
    await A.repo.writeWeekZusammengefuehrt(TAG, woche);
    w.kvTot(false);                      // le reseau revient, comme au staging
    expect(t.lies().blocks[0].d[1][10]).toBe("SIM-B");

    // LE RECHARGEMENT COMPLET : une page neuve, qui relit la semaine.
    const B = await seite();
    const relu = await B.repo.readWeek(TAG);

    expect(relu.blocks[0].days[1].pnr, "la Projekt-Nr. enregistree doit etre la").toBe("SIM-B");
    expect(t.lies().blocks[0].d[1][10], "et la relecture ne doit pas l'avoir retiree des tables").toBe("SIM-B");
  });
});

// ------------------------------------------------------------
//  ③ L'AUTRE MOITIE PARLE — cause (b) ECARTEE de ce cote.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ③ le depassement de delai de `plan_woche_schreiben` REMONTE", () => {
  it("un 57014 sur la transaction du serveur leve avec sa phrase : cette moitie de (b) n'est pas muette", async () => {
    await saeenBeide();
    const A = await seite();
    const woche = await A.repo.readWeek(TAG);
    woche.blocks[0].days[1].pnr = "SIM-B";
    t.rpcTot("plan_woche_schreiben");

    let refus = null;
    try { await A.repo.writeWeekZusammengefuehrt(TAG, woche); } catch (e) { refus = e; }
    expect(refus, "un echec de la transaction DOIT atteindre l'appelant").not.toBeNull();
    expect(String(refus.message)).toMatch(/plan_woche_schreiben/);
    expect(String(refus.message)).toMatch(/statement timeout/);
  });
});

// ------------------------------------------------------------
//  ④ DEUX ECRITURES SUCCESSIVES DU MEME UTILISATEUR — cause (a) ECARTEE.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ④ un seul utilisateur, deux champs, deux enregistrements", () => {
  it("la seconde ecriture ne reprend pas la premiere, meme sans reposer la semaine rendue", async () => {
    await saeenBeide();
    const A = await seite();
    const ecran = await A.repo.readWeek(TAG);

    // Premier champ, premier enregistrement.
    ecran.blocks[0].days[1].pnr = "SIM-B";
    const r1 = await A.repo.writeWeekZusammengefuehrt(TAG, ecran);
    expect(r1.gespeichert).toBe(true);

    // Second champ pose sur le MEME objet d'ecran — l'appelant n'a PAS repose
    // `r1.woche`. C'est le pire cas de la clause ⑥ bis, et il doit tenir.
    ecran.blocks[0].days[2].pnr = "SIM-B2";
    const r2 = await A.repo.writeWeekZusammengefuehrt(TAG, ecran);
    expect(r2.gespeichert).toBe(true);
    expect(r2.konflikte).toEqual([]);

    const B = await seite();
    const relu = await B.repo.readWeek(TAG);
    expect(relu.blocks[0].days[1].pnr, "le premier champ tient").toBe("SIM-B");
    expect(relu.blocks[0].days[2].pnr, "le second champ tient").toBe("SIM-B2");
  });
});

// ------------------------------------------------------------
//  ⑤ UN JOUR QUI NE PORTE QUE SES NUMEROS N'ATTEINT PAS LES TABLES.
//
//  `weekToRows` juge un jour « occupe » par `tagGeplant` (uhrzeit, kunde, anr
//  ou la marque `geplant`), le titre, le personnel, le materiel ou le Zusatz.
//  La Projekt-Nr., la Share-ID et la SAP-Nr. n'y sont PAS : un jour qui ne
//  porte qu'eux est saute (`continue`), et il ne reste rien de lui.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ⑤ la Projekt-Nr. seule ne rend pas un jour occupe", () => {
  it("un jour qui ne porte qu'une Projekt-Nr. la perd en silence au passage par les tables", async () => {
    const A = await seite();
    const semaine = JSON.parse(JSON.stringify(SEMAINE));
    // Le vendredi n'a ni heure, ni Kunde, ni A-Nr. — seulement son numero.
    semaine.blocks[0].days[4] = { ...tag0("s-b-4"), pnr: "SIM-B-FR" };
    const rows = A.P.weekToRows(semaine);
    const retour = A.P.rowsToWeek(TAG, rows.schichten);

    expect(retour, "la semaine revient des tables").toBeTruthy();
    expect(retour.blocks[0].days[4].pnr, "la Projekt-Nr. du vendredi traverse les tables").toBe("SIM-B-FR");
  });
});

// ------------------------------------------------------------
//  ⑥ LA CAUSE — UN RAPPROCHEMENT QUI A ECHOUE SE LIT COMME L'ETAT DU SERVEUR,
//  ET L'ENREGISTREMENT SUIVANT CONCLUT « RIEN N'A CHANGE ».
//
//  LE MONDE DE CE CAS EST CELUI DU RELEVE, PAS UNE FICTION. Quand une
//  ecriture de `plan:week:` ne part pas (le `PATCH /rest/v1/app_state → 500`
//  du releve), `sSet` ne leve pas : il DEPOSE dans la file hors-ligne et met a
//  jour le MIROIR LOCAL — le cas ① le montre, et la console du banc le dit
//  (« hors ligne — mis en attente »). A partir de la, `kv.readWeek` rend MA
//  semaine, lue au miroir, alors que le serveur ne l'a pas.
//
//  `tabellenAbgleichen` voit donc KV ≠ tables et essaie de deposer le KV dans
//  les tables. Au staging, cet essai tombe aussi (`plan_woche_schreiben → 500`,
//  observe ; 80 « statement timeout » entre 09:02 et 09:36 UTC, et la fonction
//  culmine a 7,46 s pour 8 s). L'echec est avale — `logSyncFehler`, une ligne
//  de console — et la fonction rend `ausKv` : LA SEMAINE DU MIROIR, rendue a
//  l'appelant comme si elle venait du serveur, et retenue comme BASE de la
//  fusion (`basisMerken(..., { vomServer: !!w })`).
//
//  L'ENREGISTREMENT SUIVANT SE COMPARE ALORS A LUI-MEME. `server` et `week`
//  portent la meme saisie, `gleichwertig` est vrai, et la porte sort par le
//  raccourci « le second enregistrement qui ne change rien ne part pas » :
//  `{ gespeichert: false, unveraendert: true }`. Aucune ecriture ne part,
//  aucune erreur, aucun refus, aucun toast — et la verite de ce backend, les
//  tables, n'a toujours pas le champ. L'ecran, lui, le montre : il tient sa
//  propre copie. Au rechargement suivant, quand le miroir ou la file hors
//  ligne ne le portent plus, le champ n'est NULLE PART.
//
//  C'est la forme exacte du constat : « confirme sans erreur », et vide apres
//  rechargement — une garde qui se compare a elle-meme reste verte.
// ------------------------------------------------------------
describe("ABW-PLAN-CHAMPS-PERDUS-01 ⑥ « unveraendert » conclu sur une lecture non rapprochee", () => {
  it("la saisie ne part JAMAIS aux tables, et la porte repond « rien n'a change »", async () => {
    // Les tables sont en retard d'un champ ; le KV (miroir local + file hors
    // ligne d'une ecriture qui n'est pas partie) porte la saisie.
    const W0 = await import("../../../lib/woche.js");
    const alt = W0.packWeek(SEMAINE);
    const neu = JSON.parse(JSON.stringify(alt));
    neu.blocks[0].d[1][10] = "SIM-B";          // la Projekt-Nr. du mardi
    t.saeen(alt);
    w.saeen(KEY, neu);
    t.rpcTot("plan_woche_schreiben");          // le rapprochement tombe, comme au staging

    const A = await seite();
    const relu = await A.repo.readWeek(TAG);
    expect(relu.blocks[0].days[1].pnr, "la lecture rend bien la semaine du KV").toBe("SIM-B");

    // L'ecran enregistre cette semaine-la : c'est le geste suivant du planificateur.
    // LE SOLL, et il n'a que deux branches : OU l'ecriture part et la verite de
    // ce backend porte la saisie, OU le refus atteint l'appelant avec son motif.
    // JAMAIS un silence qui a l'air d'un enregistrement.
    let refus = null, r = null;
    try { r = await A.repo.writeWeekZusammengefuehrt(TAG, relu); } catch (e) { refus = e; }

    if (!refus) {
      expect(r.unveraendert,
        "une lecture qui n'a PAS pu etre rapprochee ne prouve pas que rien n'a change")
        .not.toBe(true);
      expect(t.lies().blocks[0].d[1][10] || "", "les tables portent la saisie").toBe("SIM-B");
    } else {
      expect(String(refus.message), "le refus porte son motif").toMatch(/plan_woche_schreiben/);
      expect(String(refus.message)).toMatch(/statement timeout/);
    }
  });

  it("et des que le serveur repond, la saisie part VRAIMENT aux tables", async () => {
    const W0 = await import("../../../lib/woche.js");
    const alt = W0.packWeek(SEMAINE);
    const neu = JSON.parse(JSON.stringify(alt));
    neu.blocks[0].d[1][10] = "SIM-B";
    t.saeen(alt);
    w.saeen(KEY, neu);
    t.rpcTot("plan_woche_schreiben");

    const A = await seite();
    const relu = await A.repo.readWeek(TAG);       // rapprochement impossible : tag NOMME
    t.rpcTot(null);                                // le serveur revient, comme au staging
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, relu);

    // Le raccourci `unveraendert` redevient LEGITIME ici, et seulement ici : la
    // lecture de ce geste-ci a RAPPROCHE les deux magasins, donc « rien n'a
    // change » est un fait mesure, plus une supposition faite sur un echec tu.
    expect(r.gespeichert === true || r.unveraendert === true, "le geste a un verdict").toBe(true);
    expect(t.lies().blocks[0].d[1][10], "la Projekt-Nr. est dans les tables").toBe("SIM-B");
    const B = await seite();
    expect((await B.repo.readWeek(TAG)).blocks[0].days[1].pnr, "et elle y reste").toBe("SIM-B");
  });
});
