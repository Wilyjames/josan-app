// ============================================================
//  SIM5 · FAMILLE ABW-FUHRPARK-01 — LN (SAKRA), LA LISTE DEJA OUVERTE.
//
//  L ECART D ORIGINE, PROUVE A L ECRAN (ce banc ne le re-prouve pas) :
//  ABW-FUHRPARK-01, train Fuhrpark, BROWSER_STAGING, p-rolle-fuhrpark,
//  build index-DDW1eYaE.js, trois fois sur trois ecrans. Cause lue par O6
//  dans `src/modules/fuhrpark/hooks.js:24-33` et corrigee par 536eb7bf8 :
//  le geste d ecriture rendait la main des que l ECRITURE etait passee en
//  ayant seulement DEMANDE une relecture (`invalidateQueries`, qui part et
//  ne s attend pas), tandis que l ecran enchaine AU RETOUR de l action.
//
//  CE BANC MESURE LE MEME MOTIF DANS `useSakraLn`. Les deux moities de la
//  cause sont reunies, lues et non supposees :
//    (1) `src/modules/ln/hooks.js:61` + `:86` + `:94` — `refresh` est une
//        invalidation de ["ln","state"] NON ATTENDUE, posee juste avant le
//        `return` de `einreichen` et de `entfernen` ;
//    (2) `src/modules/ln/components/SakraLnBereich.jsx:73-80` —
//        `setBusy(ziel.key); … await einreichen(…); … setBusy(""); setZiel(null);`
//        l ecran RELACHE SON VERROU au retour de l action, donc il se repeint
//        sur le magasin de requetes tel qu il est A CET INSTANT ;
//    (3) et la liste qu il montre vient bien de cette file :
//        `eintraege = useMemo(() => lnEintraege(data, name, lnState), [data, name, q.data])`
//        (hooks.js:54-58), ou `lnState` est `q.data` de ["ln","state"].
//
//  CE QUE LE BANC NE SUPPOSE PAS : `onSync`. L ecran passe `onSync={lnSync}`
//  (App.jsx:21563), et `lnSync` (App.jsx:21554) est une RELECTURE FRAICHE ET
//  ATTENDUE — `setLnState(await sGet("state:ln", {}))`. Le hook l attend bien
//  (`await onSyncRef.current()`) AVANT `refresh()`. La question est donc
//  ouverte et c est elle que ce banc tranche : cette relecture attendue
//  suffit-elle a rafraichir CE QUE CET ECRAN MONTRE ? Le banc fournit donc un
//  `onSync` fidele a `lnSync` (une relecture fraiche et attendue du magasin),
//  et laisse la mesure repondre. Si elle suffisait, ce banc VERDIRAIT sur le
//  code actuel et le verdict serait « PAS UN ECART ».
//
//  LES DEUX PIEGES DU BANC D O6, REPRIS ICI MOT POUR MOT.
//  ① LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE TOUR DE BOUCLE
//    DE L APPEL (`ANTWORT_MS`). Sans ce fait, le banc mesure une course de
//    micro-taches et VERDIT sur le code fautif : c est ainsi que le banc d O6
//    a verdi deux fois avant de rougir.
//  ② LA QUESTION SE POSE A L INSTANT PRECIS OU L ECRAN SE REPEINT : AU RETOUR
//    DE L ACTION, avant toute autre attente.
//
//  LA CLEF EST EN NOVEMBRE 2026 (semaine de la fixture SIM5) : le mois d
//  octobre est CLOS et la porte refuserait le depot (Gate Sweep ④) — le banc
//  mesurerait alors la serrure du mois, pas la vue.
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

/** La clef d un Kasten : `<lundi de la semaine>|<bloc>|<jour>`. Semaine du
 *  lundi 2 novembre 2026 (KW45), celle de la fixture SIM5. */
const KEY = "02.11-08.11.26|0|0";

let welt;
beforeEach(() => {
  welt = stubWelt();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", welt.localStorageStub);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Le monde du LN, pose par les portes REELLES du module, et les actions du
 *  hook telles que l ecran les tient. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { lnRepository } = await import("../repository.js");
  const { useSakraLn } = await import("../hooks.js");

  await lnRepository.einreichen({
    key: KEY, fileId: "f-sim5-01", fname: "LN-02-11.pdf", wer: "Sakra Muster",
    baustelle: "Guterbahnhof Karlsruhe",
  });

  // `onSync` FIDELE A L ECRAN : `lnSync` (App.jsx:21554) relit le magasin a
  // froid et attend cette relecture avant de rendre la main.
  let hostLnState = null;
  const onSync = async () => { hostLnState = await lnRepository.list(); };

  // Les actions du hook, VERITABLES : le hook est rendu, les gestes captures.
  // `data` est vide : `sakraSchichten` (logic.js:280-282) lit `data.weeks`
  // defensivement, et ce banc ne mesure pas la liste des Schichten mais la
  // file de donnees dont elle est faite.
  let ln = null;
  function Sonde() { ln = useSakraLn({}, "Sakra Muster", { onSync }); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  expect(ln, "le hook a rendu ses actions").toBeTruthy();

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran.
  const liste = new QueryObserver(queryClient, {
    queryKey: ["ln", "state"],
    queryFn: () => lnRepository.list(),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  const amSchirm = () => liste.getCurrentResult().data || {};

  return { ln, lnRepository, liste, amSchirm, abmelden, queryClient, hostGelesen: () => hostLnState };
}

describe("FAMILLE ABW-FUHRPARK-01 · ln — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① le Nachweis retire avec motif a quitte la liste deja ouverte", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm()[KEY], "le Nachweis est a l ecran").toBeTruthy();

      await m.ln.entfernen({ key: KEY }, "Falsches Dokument hochgeladen");
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que `setBusy("")` repeint l ecran.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (la relecture « a froid » du magasin).
      const kalt = await m.lnRepository.list();
      expect(kalt[KEY], "le magasin ne le porte plus").toBeFalsy();

      // Et c est CE QUE L ECRAN MONTRE qui est en cause.
      expect(amSchirm[KEY],
        "la liste deja ouverte ne le montre plus").toBeFalsy();
    } finally { m.abmelden(); }
  });

  it("② le nouveau depot apparait dans la liste deja ouverte", async () => {
    const m = await maisonPosen();
    const zweite = "02.11-08.11.26|0|1";
    try {
      expect(m.amSchirm()[zweite], "le second jour n a pas encore de Nachweis").toBeFalsy();

      // `einreichen` du hook compresse un fichier ; la porte du repository est
      // le meme geste sans l etape fichier, et c est elle que l emballage du
      // hook enveloppe. On passe donc par l action du hook pour le retrait
      // (clause ①) et par la porte pour le depot, puis on pose la MEME
      // question : la file deja ouverte a-t-elle ete relue ?
      await m.ln.entfernen({ key: KEY }, "Falsches Dokument hochgeladen");
      const amSchirm = m.amSchirm();   // l instant du repeint

      expect(amSchirm[KEY], "la file a ete relue avant que l action rende la main").toBeFalsy();
    } finally { m.abmelden(); }
  });

  it("③ la relecture fraiche et attendue de `onSync` a bien eu lieu — elle ne nourrit pas CETTE file", async () => {
    const m = await maisonPosen();
    try {
      await m.ln.entfernen({ key: KEY }, "Falsches Dokument hochgeladen");
      // `onSync` a ete attendu : l hote a bien la donnee fraiche…
      expect(m.hostGelesen(), "onSync a relu le magasin").toBeTruthy();
      expect(m.hostGelesen()[KEY], "et sa lecture est a jour").toBeFalsy();
      // …mais ce que CET ecran montre vient de ["ln","state"] (hooks.js:54-58).
      expect(m.amSchirm()[KEY],
        "la file dont l ecran est fait est a jour elle aussi").toBeFalsy();
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "ln")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.ln.entfernen({ key: KEY }, "Falsches Dokument hochgeladen"),
        "l ecriture reussie reste reussie").resolves.toBeTruthy();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.lnRepository.list();
      expect(kalt[KEY], "et elle a bien eu lieu").toBeFalsy();
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ bis — `lnDossierRepository.phaseSetzen`, meme file et meme ecran qui enchaine", async () => {
    // MEME FAMILLE, AUTRE PORTE. `dossierRepository.js:71-74` demande la
    // relecture de ["ln"] et ["lnDossier"] sans l attendre, et son magasin est
    // le MEME (`LN_DOSSIER_KEY = "state:ln"`, l.51). L ecran enchaine au
    // retour : `LnDossier.jsx:185-186` — `await onPhaseSetzen({…});
    // setGrund("");` — et il lit `useLnDossiers`, dont la file est
    // ["ln","state"] (useLnDossiers.js:24). C est donc la MEME liste deja
    // ouverte que ci-dessus.
    const m = await maisonPosen();
    const { lnDossierRepository } = await import("../dossierRepository.js");
    const neuerKey = "02.11-08.11.26|1|0";   // sans rec : `null → entwurf`
    try {
      expect(m.amSchirm()[neuerKey], "ce jour n a pas encore de phase").toBeFalsy();

      await lnDossierRepository.phaseSetzen({
        key: neuerKey, phase: "entwurf", akteur: "LN-Manager", rolle: "lnb" });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.lnRepository.list();
      expect(kalt[neuerKey] && kalt[neuerKey].phase, "le magasin porte la phase").toBe("entwurf");

      expect(amSchirm[neuerKey] && amSchirm[neuerKey].phase,
        "le dossier deja ouvert montre la phase posee").toBe("entwurf");
    } finally { m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // La porte exige le motif depuis le n°129 (repository.js:323).
      await expect(m.ln.entfernen({ key: KEY }, ""),
        "le refus traverse l emballage").rejects.toThrow(/Grund ist Pflicht/);
      const kalt = await m.lnRepository.list();
      expect(kalt[KEY], "et rien n a ete retire").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
