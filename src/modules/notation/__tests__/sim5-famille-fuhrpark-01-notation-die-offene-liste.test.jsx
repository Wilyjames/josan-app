// ============================================================
//  SIM5 · FAMILLE ABW-FUHRPARK-01 — NOTATION, LA LISTE DEJA OUVERTE.
//
//  L ECART D ORIGINE, PROUVE A L ECRAN (ce banc ne le re-prouve pas) :
//  ABW-FUHRPARK-01, train Fuhrpark, BROWSER_STAGING, p-rolle-fuhrpark,
//  build index-DDW1eYaE.js, trois fois sur trois ecrans. Cause lue par O6
//  dans `src/modules/fuhrpark/hooks.js:24-33` et corrigee par 536eb7bf8 :
//  l emballage `aktion` rendait la main des que l ECRITURE etait passee en
//  ayant seulement DEMANDE une relecture (`invalidateQueries`, qui part et
//  ne s attend pas), tandis que l ecran enchaine AU RETOUR de l action.
//
//  CE BANC MESURE LE MEME MOTIF DANS LE MODULE NOTATION, ou les deux moities
//  de la cause sont reunies, lues et non supposees :
//    (1) `src/modules/notation/hooks.js:27-32` — meme emballage `aktion`,
//        meme `refresh` non attendu, clef ["notation"] ;
//    (2) `src/modules/notation/components/StellungnahmeBereich.jsx:678` —
//        `await no.stellungnahmeSpeichern(s); … setForm(false);` : l ecran
//        FERME son formulaire au retour de l action, donc il se repeint sur
//        le magasin de requetes tel qu il est A CET INSTANT ;
//    (3) et la liste qu il montre vient bien de cette file :
//        `offen = useMemo(() => offeneStellungnahmen(no.stellungnahmen), …)`
//        (l.639-642), ou `no.stellungnahmen` est `q.data`.
//  Ce n est donc pas une liste memorisee qui ne relit pas, ni une liste
//  nourrie par le retour de la porte (c est ainsi que `useSakraLn` echappe
//  a cette famille, par `sync(r.ln)`) : c est la meme vue que le Fuhrpark.
//
//  LES DEUX PIEGES DU BANC D O6, REPRIS ICI MOT POUR MOT.
//  ① LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE TOUR DE BOUCLE
//    DE L APPEL (`ANTWORT_MS`). Un magasin qui repondrait dans le tour de
//    boucle de son appelant n existe nulle part — ni staging, ni production.
//    Sans ce fait, le banc mesure une course de micro-taches et VERDIT sur le
//    code fautif : c est ainsi que le banc d O6 a verdi deux fois avant de
//    rougir.
//  ② LA QUESTION SE POSE A L INSTANT PRECIS OU L ECRAN SE REPEINT : AU RETOUR
//    DE L ACTION, avant toute autre attente. Mesurer apres un `await` de plus
//    laisserait la relecture rentrer et peindrait un faux vert.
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

/** Le monde de la Notation, pose par les portes REELLES du module, et les
 *  actions du hook telles que l ecran les tient. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { notationRepository } = await import("../repository.js");
  const { useNotation } = await import("../hooks.js");

  const affaire = await notationRepository.stellungnahmeSpeichern({
    baustelle: "Guterbahnhof Karlsruhe", betreff: "Sicherung fehlte",
    text: "Absperrung am Gleis 4 nicht gestellt.", verursacher: ["m03"],
    erstelltVon: "Disposition",
  });

  // Les actions du hook, VERITABLES : le hook est rendu, `no` est capture.
  let no = null;
  function Sonde() { no = useNotation(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  expect(no, "le hook a rendu ses actions").toBeTruthy();

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran.
  const liste = new QueryObserver(queryClient, {
    queryKey: ["notation", "uebersicht"],
    queryFn: () => notationRepository.uebersicht(),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  const amSchirm = () => liste.getCurrentResult().data;

  return { no, notationRepository, affaire, liste, amSchirm, abmelden, queryClient };
}

describe("FAMILLE ABW-FUHRPARK-01 · notation — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① la nouvelle Stellungnahme, juste apres le Speichern (l ecran ferme son formulaire)", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().stellungnahmen.length, "une seule affaire au depart").toBe(1);

      const neu = await m.no.stellungnahmeSpeichern({
        baustelle: "Mannheim Rbf", betreff: "Helm fehlte",
        text: "Ohne Helm im Gleisbereich.", verursacher: ["m05"], erstelltVon: "Disposition",
      });
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que `setForm(false)` repeint l ecran.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (la relecture « a froid » du magasin).
      const kalt = await m.notationRepository.uebersicht();
      expect(kalt.stellungnahmen.some((s) => s.id === neu.id), "le magasin porte l affaire").toBe(true);

      // Et c est CE QUE L ECRAN MONTRE qui est en cause.
      expect(amSchirm.stellungnahmen.some((s) => s.id === neu.id),
        "la liste deja ouverte montre la nouvelle affaire").toBe(true);
    } finally { m.abmelden(); }
  });

  it("② le statut « erledigt », juste apres le clic (l ecran ne change aucun etat local)", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().stellungnahmen[0].status, "l etat de depart").toBe("offen");

      await m.no.stellungnahmeStatus({ id: m.affaire.id, status: "erledigt", wer: "Disposition" });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.notationRepository.uebersicht();
      expect(kalt.stellungnahmen[0].status, "le magasin porte « erledigt »").toBe("erledigt");

      expect(amSchirm.stellungnahmen[0].status,
        "la liste deja ouverte montre « erledigt », pas « offen »").toBe("erledigt");
    } finally { m.abmelden(); }
  });

  it("③ l affaire supprimee avec motif a quitte la liste deja ouverte", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().stellungnahmen.some((s) => s.id === m.affaire.id), "elle est a l ecran").toBe(true);

      await m.no.stellungnahmeLoeschen(m.affaire.id, "Testeintrag entfernt");
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.notationRepository.uebersicht();
      expect(kalt.stellungnahmen.some((s) => s.id === m.affaire.id), "le magasin ne la porte plus").toBe(false);

      expect(amSchirm.stellungnahmen.some((s) => s.id === m.affaire.id),
        "la liste deja ouverte ne la montre plus").toBe(false);
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "notation")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.no.stellungnahmeStatus({ id: m.affaire.id, status: "erledigt", wer: "Disposition" }),
        "l ecriture reussie reste reussie").resolves.toBeTruthy();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.notationRepository.uebersicht();
      expect(kalt.stellungnahmen[0].status, "et elle a bien eu lieu").toBe("erledigt");
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // `stellungnahmeFehler` (logic.js:282-287) exige le Betreff.
      await expect(m.no.stellungnahmeSpeichern({ baustelle: "Mannheim Rbf", betreff: "" }),
        "le refus traverse l emballage").rejects.toThrow(/Betreff ist Pflicht/);
      const kalt = await m.notationRepository.uebersicht();
      expect(kalt.stellungnahmen.length, "et rien n a ete ecrit").toBe(1);
    } finally { m.abmelden(); }
  });

  it("⑥ l action rend ce que le magasin a ecrit, pas ce que la relecture ramene", async () => {
    const m = await maisonPosen();
    try {
      const neu = await m.no.stellungnahmeSpeichern({
        baustelle: "Offenburg", betreff: "Warnweste fehlte",
        verursacher: ["m02"], erstelltVon: "Disposition",
      });
      expect(neu && neu.betreff, "la ligne ecrite revient a l appelant").toBe("Warnweste fehlte");
      expect(neu && neu.id, "avec son identite").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
