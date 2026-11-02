// ============================================================
//  SIM5 · FAMILLE-FUHRPARK-01 — LA LISTE DEJA OUVERTE, APRES UNE ECRITURE
//  REUSSIE : LE MEME MOTIF, DANS LE MODULE ANTRAEGE.
//
//  L ECART D ORIGINE EST PROUVE A L ECRAN, AILLEURS. Le train Fuhrpark l a
//  montre trois fois au staging (ABW-FUHRPARK-01, BROWSER_STAGING,
//  p-rolle-fuhrpark, build index-DDW1eYaE.js) : une ecriture qui aboutit, et
//  la vue deja ouverte qui porte encore l etat d AVANT. Cause lue par O6 dans
//  `src/modules/fuhrpark/hooks.js:24-33` : l emballage d action du hook rendait
//  la main des que l ECRITURE etait passee, en ayant seulement DEMANDE une
//  relecture (`invalidateQueries` part et ne s attend pas) ; l ecran, lui,
//  enchaine AU RETOUR de l action et se repeint sur le magasin de requetes tel
//  qu il est a cet instant.
//
//  CE BANC CHERCHE LA FAMILLE DE CET ECART, PAS UN ECART NEUF. Dans
//  `src/modules/antraege/hooks.js:27-33` vit le MEME emballage, mot pour mot :
//
//      const refresh = () => queryClient.invalidateQueries({ queryKey: [...] });
//      const aktion = (fn) => async (...args) => { const r = await fn(...args);
//        refresh(); queryClient.invalidateQueries(...); return r; };
//
//  et trois ecrans enchainent AU RETOUR, cites par leur acte :
//    ① `MaSonstigeAntraege.jsx` — `check()` : `await sa.checkinBuchen(...)` puis
//       le toast « Check-in gespeichert — du bist vor Ort », pendant que la
//       ligne lit `schonEingecheckt(sa.checkins, s.ref)` a chaque rendu (l.53-54).
//    ② `SonstigeAntraegeBereich.jsx` — `los()` : `await sa.checkinKorrigieren(...)`
//       puis `setOffen(false); setAm(""); setGrund("")` (l.405) : le formulaire
//       se FERME sur la liste des check-ins triee par `sa.checkins` (l.451).
//    ③ `MaSonstigeAntraege.jsx` — `stellen()` : `await sa.antragStellen(...)`
//       puis `setF({ ...LEER })` (l.182) : le formulaire se vide sur la liste
//       `antraegeVon(sa.antraege, ...)` (l.283).
//
//  CE QUE LE BANC MESURE. Une « liste deja ouverte » — un QueryObserver abonne
//  a la MEME clef que l ecran, ce dont `useQuery` est fait —, les actions
//  VERITABLES du hook (capturees en le rendant), et la question posee a
//  l instant precis ou l ecran se repeint : AU RETOUR DE L ACTION.
//
//  DEUX PIEGES, NOMMES PAR O6 PARCE QUE SON BANC A VERDI DEUX FOIS SUR LE CODE
//  FAUTIF AVANT DE ROUGIR :
//   · LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE TOUR DE BOUCLE
//     DE SON APPELANT (`ANTWORT_MS`). Un magasin qui repondrait dans le tour
//     de boucle n existe nulle part — ni au staging, ni en production, ni
//     derriere une file hors-ligne. Sans ce fait, le banc mesure une course de
//     micro-taches et non ce que l homme voit.
//   · LA LISTE DOIT ETRE UN ABONNE VIVANT (`subscribe`) : une clef sans
//     abonne n est pas re-lue par `invalidateQueries`, et le banc verdirait
//     pour une raison qui n est pas celle de l ecran.
//
//  LE ROUGE PORTE SUR LA VUE, JAMAIS SUR LA DONNEE : chaque clause prouve
//  d abord, par une relecture A FROID du magasin, que l ecriture a bien eu lieu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryObserver } from "@tanstack/react-query";

/** Le temps d un aller-retour au magasin d equipe. Court, mais pas nul. */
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

/** Le monde des Antraege, pose par les portes REELLES du module, et les
 *  actions du hook telles que l ecran les tient. */
async function maisonPosen() {
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;

  const { queryClient } = await import("../../../data/queryClient.js");
  const { sonstigeAntraegeRepository } = await import("../repository.js");
  const { useSonstigeAntraege } = await import("../hooks.js");

  // Un check-in deja pose : c est la ligne que l ecran ② corrige.
  const checkin = await sonstigeAntraegeRepository.checkinBuchen({
    zuweisungRef: "KW45:0:0:m03", mitarbeiterId: "m03",
    startIso: "2026-11-02T08:00:00.000Z", baustelle: "Baustelle A",
  });

  // Les actions du hook, VERITABLES : le hook est rendu, `sa` est capture.
  let sa = null;
  function Sonde() { sa = useSonstigeAntraege(); return null; }
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
  expect(sa, "le hook a rendu ses actions").toBeTruthy();

  // « La liste deja ouverte » : un abonne vivant de la MEME clef que l ecran.
  const liste = new QueryObserver(queryClient, {
    queryKey: ["sonstige_antraege", "uebersicht"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht(),
  });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  const amSchirm = () => liste.getCurrentResult().data;

  return { sa, sonstigeAntraegeRepository, checkin, liste, amSchirm, abmelden, queryClient };
}

describe("FAMILLE-FUHRPARK-01 · antraege — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  it("① le check-in du Mitarbeiter — la ligne dit « Vor Ort gemeldet » des que le toast le dit", async () => {
    const m = await maisonPosen();
    try {
      const ref = "KW45:0:1:m04";
      expect(m.amSchirm().checkins.some((c) => c.zuweisungRef === ref),
        "la Schicht de M04 n est pas encore pointee").toBe(false);

      await m.sa.checkinBuchen({
        zuweisungRef: ref, mitarbeiterId: "m04",
        startIso: "2026-11-03T08:00:00.000Z", baustelle: "Baustelle B",
      });
      // L INSTANT DE LA MESURE : au retour de l action, avant toute autre
      // attente — c est a cet instant que l ecran se repeint et toaste.
      const amSchirm = m.amSchirm();

      // L ecriture a bien abouti (relecture A FROID du magasin).
      const kalt = await m.sonstigeAntraegeRepository.uebersicht();
      expect(kalt.checkins.some((c) => c.zuweisungRef === ref),
        "le magasin porte la presence").toBe(true);

      // Et c est CE QUE L ECRAN MONTRE qui est en cause.
      expect(amSchirm.checkins.some((c) => c.zuweisungRef === ref),
        "la ligne deja ouverte montre le pointage, pas le bouton d avant").toBe(true);
    } finally { m.abmelden(); }
  });

  it("② le check-in corrige — la liste porte la nouvelle heure quand le formulaire se ferme", async () => {
    const m = await maisonPosen();
    try {
      const alt = m.amSchirm().checkins.find((c) => c.id === m.checkin.id);
      expect(alt, "le check-in de depart est a l ecran").toBeTruthy();
      const neuIso = "2026-11-02T06:00:00.000Z";

      await m.sa.checkinKorrigieren({
        checkinId: m.checkin.id, amNeu: neuIso,
        grund: "Ankunft war 06:00", akteur: "Einsatzleiter", rolle: "einsatzleiter",
      });
      const amSchirm = m.amSchirm();   // l instant ou `setOffen(false)` repeint

      const kalt = await m.sonstigeAntraegeRepository.uebersicht();
      expect(kalt.checkins.find((c) => c.id === m.checkin.id).am,
        "le magasin porte la nouvelle heure").toBe(neuIso);

      expect(amSchirm.checkins.find((c) => c.id === m.checkin.id).am,
        "la liste deja ouverte montre la nouvelle heure, pas l ancienne").toBe(neuIso);
    } finally { m.abmelden(); }
  });

  it("③ la demande deposee — elle est dans « meine » quand le formulaire se vide", async () => {
    const m = await maisonPosen();
    try {
      const id = "antrag-sim5-famille-01";
      expect(m.amSchirm().antraege.some((a) => a.id === id),
        "la demande n existe pas encore").toBe(false);

      await m.sa.antragStellen({
        id, typ: "vorschuss", betrag: 250, grund: "Vorschuss November",
        mitarbeiterId: "m03", name: "Cem Muster",
      });
      const amSchirm = m.amSchirm();   // l instant ou `setF({...LEER})` repeint

      const kalt = await m.sonstigeAntraegeRepository.uebersicht();
      expect(kalt.antraege.some((a) => a.id === id), "le magasin porte la demande").toBe(true);

      expect(amSchirm.antraege.some((a) => a.id === id),
        "la liste deja ouverte montre la demande deposee").toBe(true);
    } finally { m.abmelden(); }
  });

  it("④ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const m = await maisonPosen();
    const echte = m.queryClient.invalidateQueries.bind(m.queryClient);
    try {
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      m.queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "sonstige_antraege")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(m.sa.antragStellen({
        id: "antrag-sim5-famille-04", typ: "vorschuss", betrag: 90,
        grund: "Vorschuss trotz Netzausfall", mitarbeiterId: "m04", name: "Piotr Muster",
      }), "l ecriture reussie reste reussie").resolves.toBeTruthy();
      m.queryClient.invalidateQueries = echte;
      const kalt = await m.sonstigeAntraegeRepository.uebersicht();
      expect(kalt.antraege.some((a) => a.id === "antrag-sim5-famille-04"),
        "et elle a bien eu lieu").toBe(true);
    } finally { m.queryClient.invalidateQueries = echte; m.abmelden(); }
  });

  it("⑤ une ecriture REFUSEE se dit toujours refusee, et rend le mot du magasin", async () => {
    const m = await maisonPosen();
    try {
      // La porte exige le motif : sans lui, elle refuse.
      await expect(m.sa.checkinKorrigieren({
        checkinId: m.checkin.id, amNeu: "2026-11-02T05:30:00.000Z",
        grund: "", akteur: "Einsatzleiter", rolle: "einsatzleiter",
      }), "le refus traverse l emballage").rejects.toThrow(/braucht einen Grund/);
      const kalt = await m.sonstigeAntraegeRepository.uebersicht();
      expect(kalt.checkins.find((c) => c.id === m.checkin.id).am,
        "et rien n a bouge").toBe(m.checkin.am);
    } finally { m.abmelden(); }
  });

  it("⑥ l action rend ce que le magasin a ecrit, pas ce que la relecture ramene", async () => {
    const m = await maisonPosen();
    try {
      const neu = await m.sa.checkinBuchen({
        zuweisungRef: "KW45:0:2:m05", mitarbeiterId: "m05",
        startIso: "2026-11-04T08:00:00.000Z", baustelle: "Baustelle C",
      });
      expect(neu && neu.zuweisungRef, "la ligne ecrite revient a l appelant").toBe("KW45:0:2:m05");
      expect(neu && neu.id, "avec son identite").toBeTruthy();
    } finally { m.abmelden(); }
  });
});
