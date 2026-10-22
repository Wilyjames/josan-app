// ============================================================
//  SIM5 · FAMILLE ABW-FUHRPARK-01 — STATISTIK, LA LISTE DEJA OUVERTE.
//
//  L ECART D ORIGINE, PROUVE A L ECRAN (ce banc ne le re-prouve pas) :
//  ABW-FUHRPARK-01, train Fuhrpark, BROWSER_STAGING, p-rolle-fuhrpark,
//  build index-DDW1eYaE.js, trois fois sur trois ecrans. Cause lue par O6
//  dans `src/modules/fuhrpark/hooks.js:24-33` et corrigee par 536eb7bf8 :
//  l emballage `aktion` rendait la main des que l ECRITURE etait passee en
//  ayant seulement DEMANDE une relecture (`invalidateQueries`, qui part et
//  ne s attend pas), tandis que l ecran enchaine AU RETOUR de l action.
//
//  CE BANC MESURE LE MEME MOTIF DANS LE MODULE STATISTIK, ou les deux moities
//  de la cause sont reunies, lues et non supposees :
//    (1) `src/modules/statistik/hooks.js:220-228` — meme emballage `aktion`,
//        meme `refresh` non attendu, trois clefs (["statistik"],
//        ["verwaltung"], ["fuhrpark"]) ;
//    (2) `src/modules/statistik/components/StatistikBereich.jsx:1428-1432` —
//        `await st.eigeneKostenSpeichern(…); rufRef.current = null;
//        setForm(leer);` : l ecran REMET SON FORMULAIRE A VIDE au retour de
//        l action, donc il se repeint sur le magasin de requetes tel qu il
//        est A CET INSTANT ;
//    (3) et la liste qu il montre vient bien de cette file :
//        `st.eigeneKosten.length` (l.1630) et `st.eigeneKosten.map(…)`
//        (l.1636), ou `st.eigeneKosten` est `q.data`.
//  La SUPPRESSION (l.1463) et le RETOUR DE CORBEILLE (l.1476) sont le cas le
//  plus visible des trois, pour la raison exacte que le Fuhrpark a montree :
//  ils ne changent AUCUN etat local, donc ils ne provoquent meme pas le
//  repeint qui aurait pu rattraper la relecture au passage.
//
//  LES DEUX PIEGES DU BANC D O6, REPRIS ICI MOT POUR MOT.
//  ① LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE TOUR DE BOUCLE
//    DE L APPEL (`ANTWORT_MS`). Un magasin qui repondrait dans le tour de
//    boucle de son appelant n existe nulle part — ni staging, ni production.
//    Sans ce fait, le banc mesure une course de micro-taches et VERDIT sur le
//    code fautif : c est ainsi que le banc d O6 a verdi deux fois avant de
//    rougir.
//  ② LA QUESTION SE POSE A L INSTANT PRECIS OU L ECRAN SE REPEINT : AU RETOUR
//    DE L ACTION, avant toute autre attente.
//
//  LES DATES SONT EN NOVEMBRE 2026 (semaine de la fixture SIM5) : octobre est
//  CLOS, et `monatsWache` refuserait une ecriture qui s y poserait — le banc
//  mesurerait alors la serrure du mois, pas la vue.
//
//  Chaque clause rouge prouve D ABORD, par une relecture A FROID du magasin,
//  que l ECRITURE A BIEN EU LIEU : le rouge porte sur la VUE, jamais sur la
//  donnee.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryObserver } from "@tanstack/react-query";

/** Le temps d un aller-retour au magasin d equipe. Court, mais pas nul :
 *  aucune reponse de serveur ne revient dans le tour de boucle qui l a
 *  demandee. */
const ANTWORT_MS = 15;
const antwortet = () => new Promise((r) => setTimeout(r, ANTWORT_MS));

/** Un magasin d EQUIPE minimal, avec le compare-and-swap de la maison :
 *  une version par clef. Meme forme que le banc d O6. */
function stubWelt() {
  const server = new Map();
  const lager = new Map();
  return {
    server,
    localStorageStub: {
      getItem: (k) => (lager.has(k) ? lager.get(k) : null),
      setItem: (k, v) => lager.set(k, v),
      removeItem: (k) => lager.delete(k),
      key: (i) => [...lager.keys()][i] ?? null,
      get length() { return lager.size; },
    },
    teamSpeicher: {
      kontoId() { return "konto-banc"; },
      async get(k) {
        await antwortet();
        const r = server.get(k);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(k, v, erwartung) {
        await antwortet();
        const alt = server.get(k);
        if (erwartung && erwartung.da && erwartung.v != null && alt && alt.version !== erwartung.v) {
          const e = new Error("Kollision: " + k); e.kollision = true; throw e;
        }
        const version = (alt ? alt.version : 0) + 1;
        server.set(k, { value: v, version });
        return { version };
      },
      subscribe() { return () => {}; },
    },
  };
}

let welt;
beforeEach(() => {
  welt = stubWelt();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", welt.localStorageStub);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Une position de coûts propre au Statistiker, dans la semaine de la
 *  fixture. `drole` est volontairement absent : `rollenWacheGeregelt`
 *  (repository.js:108-111) ne refuse pas ce qu elle ne sait pas, et ce banc
 *  mesure la VUE, pas la matrice des droits. */
const POSITION = {
  kategorie: "frei", kategorieFrei: "Nachunternehmer-Zuschlag",
  bezeichnung: "Fremdleistung Sicherung", betrag: 45, datum: "2026-11-04",
  baustelle: "Guterbahnhof Karlsruhe", verteilungsregel: "direkt",
};

/** Le monde de la Statistik, pose par les portes REELLES du module, et les
 *  actions du hook telles que l ecran les tient. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { statistikRepository } = await import("../repository.js");
  const { useStatistik } = await import("../hooks.js");

  const position = await statistikRepository.eigeneKostenSpeichern({ ...POSITION });

  // Les actions du hook, VERITABLES : le hook est rendu, `st` est capture.
  let st = null;
  function Sonde() { st = useStatistik(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  expect(st, "le hook a rendu ses actions").toBeTruthy();

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran.
  const liste = new QueryObserver(queryClient, {
    queryKey: ["statistik", "uebersicht"],
    queryFn: () => statistikRepository.uebersicht(),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  const amSchirm = () => liste.getCurrentResult().data;

  return { st, statistikRepository, position, liste, amSchirm, abmelden, queryClient };
}

describe("FAMILLE ABW-FUHRPARK-01 · statistik — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① le montant corrige, juste apres le Speichern (l ecran remet son formulaire a vide)", async () => {
    const m = await maisonPosen();
    try {
      const zeile = m.amSchirm().eigeneKosten[0];
      expect(zeile.betrag, "l etat de depart").toBe(45);

      await m.st.eigeneKostenSpeichern({ ...zeile, betrag: 55 });
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que `setForm(leer)` repeint l ecran.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (la relecture « a froid » du magasin).
      const kalt = await m.statistikRepository.uebersicht();
      expect(kalt.eigeneKosten.length, "une seule ligne, pas un doublon").toBe(1);
      expect(kalt.eigeneKosten[0].betrag, "le magasin porte 55").toBe(55);

      // Et c est CE QUE L ECRAN MONTRE qui est en cause.
      expect(amSchirm.eigeneKosten[0].betrag,
        "le tableau deja ouvert montre 55, pas 45").toBe(55);
    } finally { m.abmelden(); }
  });

  it("② la nouvelle position apparait dans « EIGENE KOSTEN » deja ouvert", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().eigeneKosten.length, "une seule position au depart").toBe(1);

      const neu = await m.st.eigeneKostenSpeichern({
        ...POSITION, bezeichnung: "Kranmiete", betrag: 980, datum: "2026-11-05",
      });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.statistikRepository.uebersicht();
      expect(kalt.eigeneKosten.some((k) => k.id === neu.id), "le magasin porte la position").toBe(true);

      expect(amSchirm.eigeneKosten.some((k) => k.id === neu.id),
        "la liste deja ouverte montre la nouvelle position").toBe(true);
    } finally { m.abmelden(); }
  });

  it("③ la position supprimee avec motif a quitte la liste deja ouverte (aucun etat local ne change)", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().eigeneKosten.some((k) => k.id === m.position.id), "elle est a l ecran").toBe(true);

      await m.st.eigeneKostenLoeschen(m.position.id, "Statistiker", { grund: "Testeintrag entfernt" });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.statistikRepository.uebersicht();
      expect(kalt.eigeneKosten.some((k) => k.id === m.position.id), "le magasin ne la porte plus").toBe(false);

      expect(amSchirm.eigeneKosten.some((k) => k.id === m.position.id),
        "la liste deja ouverte ne la montre plus").toBe(false);
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      const zeile = m.amSchirm().eigeneKosten[0];
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "statistik")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.st.eigeneKostenSpeichern({ ...zeile, betrag: 77 }),
        "l ecriture reussie reste reussie").resolves.toBeTruthy();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.statistikRepository.uebersicht();
      expect(kalt.eigeneKosten[0].betrag, "et elle a bien eu lieu").toBe(77);
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // La porte exige le motif depuis le 23.09 (Gate Sweep ⑤) : sans lui,
      // elle refuse (repository.js:647).
      await expect(m.st.eigeneKostenLoeschen(m.position.id, "Statistiker", { grund: "" }),
        "le refus traverse l emballage").rejects.toThrow(/Grund/);
      const kalt = await m.statistikRepository.uebersicht();
      expect(kalt.eigeneKosten.some((k) => k.id === m.position.id), "et rien n a ete efface").toBe(true);
    } finally { m.abmelden(); }
  });

  it("⑥ l action rend ce que le magasin a ecrit, pas ce que la relecture ramene", async () => {
    const m = await maisonPosen();
    try {
      const neu = await m.st.eigeneKostenSpeichern({
        ...POSITION, bezeichnung: "Bremsen", betrag: 210, datum: "2026-11-05",
      });
      expect(neu && neu.betrag, "la ligne ecrite revient a l appelant").toBe(210);
      expect(neu && neu.id, "avec son identite").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
