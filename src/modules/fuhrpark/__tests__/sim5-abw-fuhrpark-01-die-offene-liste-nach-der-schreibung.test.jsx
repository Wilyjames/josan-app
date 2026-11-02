// ============================================================
//  SIM5 · ABW-FUHRPARK-01 — LA LISTE DEJA OUVERTE, APRES UNE ECRITURE REUSSIE.
//
//  Prouve a l ecran du staging par le train Fuhrpark (BROWSER_STAGING,
//  p-rolle-fuhrpark, build index-DDW1eYaE.js), trois fois, sur trois ecrans :
//    (1) /fzliste, section Fuehrerscheine : la colonne « Nr. » reste « — »
//        juste apres la creation du permis ;
//    (2) /fzkosten : le montant d une depense garde 45,00 EUR juste apres sa
//        correction a 55 EUR ;
//    (3) /fzzuord, Historie ouverte : la periode supprimee avec motif reste
//        visible.
//  Les trois ecritures ABOUTISSENT (relecture a froid) : ce n est pas une
//  perte de donnee, c est la vue deja ouverte qui porte encore l etat d avant.
//
//  CE QUE CE BANC MESURE, ET POURQUOI C EST LA BONNE MESURE. Les trois ecrans
//  lisent la MEME file de donnees (`useFuhrpark`, queryKey
//  ["fuhrpark","uebersicht"]) et les trois gestes passent par le MEME
//  emballage `aktion` (hooks.js). Cet emballage rend la main des que
//  l ECRITURE est passee, en ayant seulement DEMANDE une relecture
//  (`invalidateQueries`, qui part et ne s attend pas). L ecran, lui, enchaine
//  aussitot — `setForm(null)`, `setEdit(null)`, `setBusy(false)` — et se
//  repeint donc sur le magasin de requetes TEL QU IL EST A CET INSTANT, c est
//  a dire sur l etat d AVANT l ecriture. Le gestionnaire lit son geste comme
//  un echec et le retente.
//
//  Le banc rejoue exactement cela : une « liste deja ouverte » (un
//  QueryObserver abonne a la meme clef — ce dont `useQuery` est fait), les
//  actions VERITABLES du hook (capturees en rendant le hook), et la question
//  posee a l instant precis ou l ecran se repeint : AU RETOUR DE L ACTION.
//
//  LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE MEME TOUR DE
//  BOUCLE (`ANTWORT_MS`), et ce n est pas un ralentissement de confort : un
//  magasin qui repondrait dans le tour de boucle de l appel n existe nulle
//  part — ni le staging, ni la production, ni meme le localStorage derriere
//  une file d attente. Sans ce fait, le banc mesurerait une course de
//  micro-taches et non ce que le gestionnaire voit.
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

/** Un magasin d EQUIPE minimal (meme forme que le banc n°98), avec le
 *  compare-and-swap de la maison : une version par clef. */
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

/** Le monde du Fuhrpark, pose par les portes REELLES du module, et les
 *  actions du hook telles que l ecran les tient. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { fuhrparkRepository } = await import("../repository.js");
  const { useFuhrpark } = await import("../hooks.js");

  const fahrzeug = await fuhrparkRepository.speichern({ kennzeichen: "SIM5-VA", typ: "auto", verbrauch: "8" });
  await fuhrparkRepository.fuehrerscheinSetzen("m03", { nummer: "FS-SIM5-M03", klasse: "B", gueltigBis: "2029-12-31" });
  await fuhrparkRepository.zuordnungPeriodeSpeichern({
    fahrzeugId: fahrzeug.id, mitarbeiterId: "m03", mitarbeiterName: "Cem Muster",
    von: "2026-11-03", bis: "2026-11-03", akteur: "Fuhrpark-Manager",
  });
  await fuhrparkRepository.kfzKostenSpeichern({
    art: "sonstiges", fahrzeugId: fahrzeug.id, bezeichnung: "Sonstiges",
    betrag: 45, datum: "2026-11-04",
  });

  // Les actions du hook, VERITABLES : le hook est rendu, `fp` est capture.
  let fp = null;
  function Sonde() { fp = useFuhrpark(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  expect(fp, "le hook a rendu ses actions").toBeTruthy();

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran.
  const liste = new QueryObserver(queryClient, {
    queryKey: ["fuhrpark", "uebersicht"],
    queryFn: () => fuhrparkRepository.uebersicht(),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  const amSchirm = () => liste.getCurrentResult().data;

  return { fp, fuhrparkRepository, fahrzeug, liste, amSchirm, abmelden, queryClient };
}

describe("ABW-FUHRPARK-01 · apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① /fzliste — la colonne « Nr. » du permis, juste apres la creation", async () => {
    const m = await maisonPosen();
    try {
      expect(m.amSchirm().fuehrerscheine.m05, "le permis de M05 n existe pas encore").toBeUndefined();

      await m.fp.fuehrerscheinSetzen({ maId: "m05", nummer: "FS-SIM5-M05", klasse: "B", gueltigBis: "2029-12-31" });
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que l ecran se repeint.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (la relecture « a froid » du magasin).
      const kalt = await m.fuhrparkRepository.uebersicht();
      expect(kalt.fuehrerscheine.m05.nummer, "le magasin porte le numero").toBe("FS-SIM5-M05");

      // Et c est CE QUE L ECRAN MONTRE qui est en cause.
      expect(amSchirm.fuehrerscheine.m05 && amSchirm.fuehrerscheine.m05.nummer,
        "la table deja ouverte montre le numero, pas « — »").toBe("FS-SIM5-M05");
    } finally { m.abmelden(); }
  });

  it("② /fzkosten — le montant corrige, juste apres le Speichern", async () => {
    const m = await maisonPosen();
    try {
      const zeile = m.amSchirm().kfzKosten[0];
      expect(zeile.betrag, "l etat de depart").toBe(45);

      await m.fp.kfzKostenSpeichern({ ...zeile, betrag: 55 });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.fuhrparkRepository.uebersicht();
      expect(kalt.kfzKosten.length, "une seule ligne, pas un doublon").toBe(1);
      expect(kalt.kfzKosten[0].betrag, "le magasin porte 55").toBe(55);

      expect(amSchirm.kfzKosten[0].betrag,
        "le tableau deja ouvert montre 55, pas 45").toBe(55);
    } finally { m.abmelden(); }
  });

  it("③ /fzzuord — la periode supprimee avec motif, dans l Historie ouverte", async () => {
    const m = await maisonPosen();
    try {
      const periode = m.amSchirm().zuordnungen[0];
      expect(periode, "la periode est a l ecran").toBeTruthy();

      await m.fp.periodeLoeschen({ id: periode.id, grund: "Testeintrag entfernt" });
      const amSchirm = m.amSchirm();   // l instant du repeint

      const kalt = await m.fuhrparkRepository.uebersicht();
      expect(kalt.zuordnungen.some((z) => z.id === periode.id), "le magasin ne la porte plus").toBe(false);

      expect(amSchirm.zuordnungen.some((z) => z.id === periode.id),
        "l Historie deja ouverte ne la montre plus").toBe(false);
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      const zeile = m.amSchirm().kfzKosten[0];
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "fuhrpark")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.fp.kfzKostenSpeichern({ ...zeile, betrag: 77 }),
        "l ecriture reussie reste reussie").resolves.toBeTruthy();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.fuhrparkRepository.uebersicht();
      expect(kalt.kfzKosten[0].betrag, "et elle a bien eu lieu").toBe(77);
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // La porte exige le motif depuis le 17.09 : sans lui, elle refuse.
      const periode = m.amSchirm().zuordnungen[0];
      await expect(m.fp.periodeLoeschen({ id: periode.id, grund: "" }),
        "le refus traverse l emballage").rejects.toThrow(/Grund ist Pflicht/);
      const kalt = await m.fuhrparkRepository.uebersicht();
      expect(kalt.zuordnungen.some((z) => z.id === periode.id), "et rien n a ete efface").toBe(true);
    } finally { m.abmelden(); }
  });

  it("⑥ l action rend ce que le magasin a ecrit, pas ce que la relecture ramene", async () => {
    const m = await maisonPosen();
    try {
      const neu = await m.fp.kfzKostenSpeichern({
        art: "reparatur", fahrzeugId: m.fahrzeug.id, bezeichnung: "Bremsen", betrag: 210, datum: "2026-11-05",
      });
      expect(neu && neu.betrag, "la ligne ecrite revient a l appelant").toBe(210);
      expect(neu && neu.id, "avec son identite").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
