// ============================================================
//  PN-11 (train 41, couloir C3b, 14.11.2026) : banc repris de sim5/korrektur-o5 @756bcb667c, rejoué sur le gel 39 @cad00277cf :
//  ROUGE sans le correctif (2 échecs), VERT avec (6/6). Les numéros de ligne ci-dessous sont ceux d origine.
//  SIM5 · FAMILLE ABW-FUHRPARK-01 — PROJEKTE, LA LISTE DEJA OUVERTE.
//
//  L ECART D ORIGINE, PROUVE A L ECRAN (ce banc ne le re-prouve pas) :
//  ABW-FUHRPARK-01, train Fuhrpark, BROWSER_STAGING, p-rolle-fuhrpark,
//  build index-DDW1eYaE.js, trois fois sur trois ecrans. Cause lue par O6
//  dans `src/modules/fuhrpark/hooks.js:24-33` et corrigee par 536eb7bf8 :
//  le geste d ecriture rendait la main des que l ECRITURE etait passee en
//  ayant seulement DEMANDE une relecture (`invalidateQueries`, qui part et
//  ne s attend pas), tandis que l ecran enchaine AU RETOUR de l action.
//
//  CE BANC MESURE LE MEME MOTIF DANS LE MODULE PROJEKTE. Ici l emballage
//  n est pas un hook : c est le repository lui-meme qui demande la relecture,
//  `invalidiere()` (`src/modules/projekte/repository.js:191`), appelee a une
//  vingtaine d endroits JUSTE AVANT le `return` de la porte — elle part et
//  ne s attend pas, exactement comme `refresh` au Fuhrpark. Les deux moities
//  de la cause sont reunies, lues et non supposees :
//    (1) `repository.js:191` + `:265` (anlegen) et `:346` (loeschen) — la
//        porte rend la main sur une relecture seulement DEMANDEE ;
//    (2) `src/modules/projekte/components/ProjekteBereich.jsx:269-271` —
//        `const neu = await projekteRepository.anlegen(f, akteur);
//        setNeuOffen(false); setForm({…}); setOffenId(neu.id);` : l ecran
//        FERME son formulaire ET OUVRE LE PROJET NEUF au retour de l action ;
//    (3) et la liste dans laquelle il va chercher ce projet vient bien de
//        cette file : `q = useQuery({ queryKey: PROJEKTE_QK, … })` (l.159) et
//        `projekte = useMemo(() => (q.data && q.data.projekte) || [], …)`
//        (l.164), ou `PROJEKTE_QK` est `["projekte"]` (repository.js:31).
//  La consequence est plus dure qu au Fuhrpark : `setOffenId(neu.id)` designe
//  un projet que la liste deja ouverte NE CONTIENT PAS ENCORE — l ecran ouvre
//  donc un dossier introuvable, sur une creation qui a parfaitement abouti.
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
//  Chaque clause rouge prouve D ABORD, par une relecture A FROID du magasin,
//  que l ECRITURE A BIEN EU LIEU : le rouge porte sur la VUE, jamais sur la
//  donnee.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";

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

/** Le monde des Projekte, pose par les portes REELLES du module. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { projekteRepository, PROJEKTE_QK } = await import("../repository.js");

  const projekt = await projekteRepository.anlegen(
    { titel: "Guterbahnhof Karlsruhe", kunde: "DB Netz AG", pnr: "P-SIM5-01", anrs: ["A-4711"] },
    "Projektmanager");

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran,
  // et de la MEME forme (`ProjekteBereich.jsx:159-163`).
  const liste = new QueryObserver(queryClient, {
    queryKey: PROJEKTE_QK,
    queryFn: async () => ({
      projekte: await projekteRepository.liste(),
      nachtraege: await projekteRepository.nachtraege(),
      kataloge: await projekteRepository.kataloge(),
    }),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  /** Ce que l ecran lit : `(q.data && q.data.projekte) || []` (l.164). */
  const amSchirm = () => (liste.getCurrentResult().data || {}).projekte || [];

  return { projekteRepository, projekt, liste, amSchirm, abmelden, queryClient };
}

describe("FAMILLE ABW-FUHRPARK-01 · projekte — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① le projet neuf, que l ecran OUVRE aussitot par `setOffenId(neu.id)`", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().length, "un seul projet au depart").toBe(1);

      const neu = await m.projekteRepository.anlegen(
        { titel: "Mannheim Rbf", kunde: "DB Netz AG", pnr: "P-SIM5-02" }, "Projektmanager");
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que l ecran ferme son formulaire et
      // ouvre `neu.id`.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (la relecture « a froid » du magasin).
      const kalt = await m.projekteRepository.liste();
      expect(kalt.some((p) => p.id === neu.id), "le magasin porte le projet").toBe(true);

      // Et c est CE QUE L ECRAN MONTRE qui est en cause : le dossier qu il
      // vient d ouvrir doit exister dans la liste qu il tient.
      expect(amSchirm.find((p) => p.id === neu.id),
        "la liste deja ouverte contient le projet que l ecran vient d ouvrir").toBeTruthy();
    } finally { m.abmelden(); }
  });

  it("② le champ corrige, juste apres le blur (`aendern` ne change aucun etat local)", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm()[0].kunde, "l etat de depart").toBe("DB Netz AG");

      await m.projekteRepository.aendern(m.projekt.id, { kunde: "DB InfraGO AG" }, "Projektmanager");
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.projekteRepository.liste();
      expect(kalt[0].kunde, "le magasin porte le nouveau client").toBe("DB InfraGO AG");

      expect(amSchirm[0].kunde,
        "la liste deja ouverte montre le nouveau client").toBe("DB InfraGO AG");
    } finally { m.abmelden(); }
  });

  it("③ le projet supprime avec motif a quitte la liste deja ouverte", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().some((p) => p.id === m.projekt.id), "il est a l ecran").toBe(true);

      await m.projekteRepository.loeschen(m.projekt.id, "Projektmanager", "Testdaten");
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.projekteRepository.liste();
      expect(kalt.some((p) => p.id === m.projekt.id), "le magasin ne le porte plus").toBe(false);

      expect(amSchirm.some((p) => p.id === m.projekt.id),
        "la liste deja ouverte ne le montre plus").toBe(false);
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "projekte")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.projekteRepository.aendern(m.projekt.id, { kunde: "DB InfraGO AG" }, "Projektmanager"),
        "l ecriture reussie reste reussie").resolves.not.toThrow();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.projekteRepository.liste();
      expect(kalt[0].kunde, "et elle a bien eu lieu").toBe("DB InfraGO AG");
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // La porte exige un titre OU un numero (repository.js:229-230).
      await expect(m.projekteRepository.anlegen({ titel: "", pnr: "" }, "Projektmanager"),
        "le refus traverse la porte").rejects.toThrow(/Titel oder Projekt-Nr/);
      const kalt = await m.projekteRepository.liste();
      expect(kalt.length, "et rien n a ete cree").toBe(1);
    } finally { m.abmelden(); }
  });

  it("⑥ l action rend ce que le magasin a ecrit, pas ce que la relecture ramene", async () => {
    const m = await maisonPosen();
    try {
      const neu = await m.projekteRepository.anlegen(
        { titel: "Offenburg", kunde: "DB Netz AG", pnr: "P-SIM5-03" }, "Projektmanager");
      expect(neu && neu.titel, "la ligne ecrite revient a l appelant").toBe("Offenburg");
      expect(neu && neu.id, "avec son identite").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
