// ============================================================
//  SIM5 · FAMILLE DE ABW-FUHRPARK-01, LIGNE O7 (le serveur et les avis).
//
//  L ECART D ORIGINE, prouve a l ecran du staging par le train Fuhrpark
//  (BROWSER_STAGING, p-rolle-fuhrpark, build index-DDW1eYaE.js), trois fois
//  sur trois ecrans, et corrige par O6 (536eb7bf8,
//  src/modules/fuhrpark/hooks.js:24-33) : l emballage d ecriture d un hook de
//  module rendait la main des que l ECRITURE etait passee, en ayant seulement
//  DEMANDE une relecture (`invalidateQueries`, qui part et ne s attend pas).
//  L ecran enchaine au retour de l action — `setForm(null)`, `setBearbeite(null)`,
//  un toast « Erledigt » — et se repeint donc sur le magasin de requetes TEL
//  QU IL EST A CET INSTANT, c est a dire sur l etat d AVANT l ecriture. Une
//  ecriture reussie qui ne se voit pas, et que l utilisateur retente.
//
//  CE BANC CHERCHE LE MEME MOTIF DANS LE PERIMETRE O7, et il le pose par
//  module. Chaque clause a DEUX questions, dans cet ordre, et l ordre est la
//  clef de lecture :
//    (a) l ecriture a-t-elle abouti ? — relecture A FROID du magasin. Si non,
//        le banc ne parle pas de cette famille.
//    (b) la liste DEJA OUVERTE porte-t-elle le nouvel etat au retour de
//        l action ? — c est l instant precis ou l ecran se repeint.
//  Le rouge porte donc toujours sur la VUE, jamais sur la donnee.
//
//  LES DEUX PIEGES DU BANC D O6, REPRIS TELS QUELS (son banc a VERDI DEUX FOIS
//  sur le code fautif avant de rougir) :
//   ① LE MAGASIN DOUBLE REPOND EN UN ALLER-RETOUR, PAS DANS LE MEME TOUR DE
//      BOUCLE (`ANTWORT_MS`). Un magasin qui repondrait dans le tour de boucle
//      de son appelant n existe nulle part — ni au staging, ni en production.
//      Sans ce fait, le banc mesure une course de micro-taches et verdit sur
//      le code fautif.
//   ② « LA LISTE DEJA OUVERTE » EST UN ABONNE VIVANT de la meme clef
//      (`QueryObserver` + `subscribe`, ce dont `useQuery` est fait). Une
//      requete SANS abonne n est pas relue par `invalidateQueries` : le banc
//      verdirait alors pour une raison qui n est pas celle de l ecran.
//
//  Aucune dependance ajoutee : `renderToStaticMarkup` est l outil de la maison
//  pour capturer les actions VERITABLES d un hook sans monter un DOM.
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
      kontoId() { return "konto-banc-o7"; },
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

/** Le socle commun : le mode EQUIPE, le magasin double, le client de requetes. */
async function sockel() {
  const S = await import("../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;
  const { queryClient } = await import("../data/queryClient.js");
  return { queryClient };
}

/** Rend un hook pour en CAPTURER les actions veritables (celles que l ecran
 *  tient), sans monter de DOM. */
function hookPosen(queryClient, useHook) {
  let gehalten = null;
  function Sonde() { gehalten = useHook(); return null; }
  renderToStaticMarkup(
    createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde))
  );
  expect(gehalten, "le hook a rendu ses actions").toBeTruthy();
  return gehalten;
}

/** « La liste deja ouverte » : un abonne VIVANT de la meme clef que l ecran. */
async function offeneListe(queryClient, queryKey, queryFn) {
  const liste = new QueryObserver(queryClient, { queryKey, queryFn });
  const abmelden = liste.subscribe(() => {});
  await liste.refetch();
  return { amSchirm: () => liste.getCurrentResult().data, abmelden };
}

describe("FAMILLE-FUHRPARK-01 · O7 — apres une ecriture reussie, la liste deja ouverte porte le nouvel etat", () => {
  // ------------------------------------------------------------
  //  ① KOORDINATION — `useKoordination`, emballage `aktion` (hooks.js:60-64),
  //  partage par ses VINGT-CINQ portes d ecriture. L ecran enchaine :
  //  TeamleiterBereich.jsx:1311 `setForm(null)` apres `await ko.zielSpeichern`,
  //  l.998-1000 le toast « Aufgabe zugewiesen » apres `await ko.todoSpeichern`.
  // ------------------------------------------------------------
  it("① Koordination — la tache ecrite, dans la liste deja ouverte du Teamleiter", async () => {
    const { queryClient } = await sockel();
    const { koordinationRepository } = await import("../modules/koordination/repository.js");
    const { useKoordination } = await import("../modules/koordination/hooks.js");

    await koordinationRepository.todoSpeichern({ titel: "Bestand pruefen", besitzerRolle: "lohn" });

    const ko = hookPosen(queryClient, () => useKoordination());
    // La clef EXACTE du hook rendu sans argument : drole="", akteur="", rechte="".
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      ["koordination", "uebersicht", "", "", ""],
      () => koordinationRepository.uebersicht({ drole: "", akteur: "", schreibRechte: null }));
    try {
      expect(amSchirm().todos.length, "l etat de depart").toBe(1);

      await ko.todoSpeichern({ titel: "SIM5-O7 Nachtschicht melden", besitzerRolle: "lohn" });
      // L INSTANT DE LA MESURE : au retour de l action — c est a cet instant
      // que l ecran se repeint (`setForm(null)`, le toast).
      const schirm = amSchirm();

      const kalt = await koordinationRepository.uebersicht({ drole: "", akteur: "", schreibRechte: null });
      expect(kalt.todos.some((t) => t.titel === "SIM5-O7 Nachtschicht melden"),
        "le magasin porte la tache").toBe(true);

      expect(schirm.todos.some((t) => t.titel === "SIM5-O7 Nachtschicht melden"),
        "la liste deja ouverte montre la tache").toBe(true);
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  ② TODO — `useMeineTodos`, emballage `aktion` (hooks.js:24-28). L ecran
  //  enchaine : TodoEcke.jsx:802-804, `setForm(false)` au retour de
  //  `await td.todoSpeichern`.
  // ------------------------------------------------------------
  it("② Todo — la tache ecrite, dans « MEINE AUFGABEN » deja ouvert", async () => {
    const { queryClient } = await sockel();
    const { koordinationRepository } = await import("../modules/koordination/repository.js");
    const { todoRepository } = await import("../modules/todo/repository.js");
    const { useMeineTodos } = await import("../modules/todo/hooks.js");

    await koordinationRepository.todoSpeichern({ titel: "Altbestand", besitzerRolle: "lohn" });

    const td = hookPosen(queryClient, () => useMeineTodos({ rolle: "dispo", id: "m05" }));
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      ["koordination", "uebersicht"], () => todoRepository.uebersicht());
    try {
      expect(amSchirm().todos.length, "l etat de depart").toBe(1);

      await td.todoSpeichern({ titel: "SIM5-O7 Werkzeug holen", besitzerRolle: "lohn" });
      const schirm = amSchirm();   // l instant du repeint (`setForm(false)`)

      const kalt = await todoRepository.uebersicht();
      expect(kalt.todos.some((t) => t.titel === "SIM5-O7 Werkzeug holen"),
        "le magasin porte la tache").toBe(true);

      expect(schirm.todos.some((t) => t.titel === "SIM5-O7 Werkzeug holen"),
        "la liste deja ouverte montre la tache").toBe(true);
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  ③ CHAT — `useKonversation`, cinq gestes qui appellent `refresh()` sans
  //  l attendre (hooks.js:45-72). L ecran enchaine : MaChatSchichten.jsx:341-343
  //  `setBearbeite(null); setEntwurf(""); setHinweis(null);` au retour de
  //  `await konv.bearbeiten`.
  // ------------------------------------------------------------
  it("③ Chat — le message envoye, dans le fil deja ouvert", async () => {
    const { queryClient } = await sockel();
    const { chatRepository, chatQK } = await import("../modules/chat/repository.js");
    const { useKonversation } = await import("../modules/chat/hooks.js");

    const konvId = "sim5-o7-schicht";
    await chatRepository.senden(konvId, { vonId: "m03", vonName: "Cem Muster", text: "Erste Nachricht" });

    const konv = hookPosen(queryClient, () => useKonversation(konvId, "m05", { michName: "Alice Muster" }));
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      chatQK(konvId), () => chatRepository.nachrichten(konvId));
    try {
      expect(amSchirm().length, "l etat de depart").toBe(1);

      await konv.senden({ text: "SIM5-O7 Material fehlt" });
      const schirm = amSchirm();   // l instant du repeint (`setBearbeite(null)`)

      const kalt = await chatRepository.nachrichten(konvId);
      expect(kalt.some((n) => n && n.text === "SIM5-O7 Material fehlt"),
        "le magasin porte le message").toBe(true);

      expect(schirm.some((n) => n && n.text === "SIM5-O7 Material fehlt"),
        "le fil deja ouvert montre le message").toBe(true);
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  ④ ANSCHLAEGE — `useAnschlaege`, `refetch()` lance les DEUX relectures
  //  sans les attendre (hooks.js:100). L ecran enchaine :
  //  SchwarzesBrett.jsx:147-149, `setTitel(""); setText(""); …` au retour de
  //  `await an.erstellen`.
  // ------------------------------------------------------------
  it("④ Anschlaege — l avis publie, au Schwarzes Brett deja ouvert", async () => {
    const { queryClient } = await sockel();
    const { anschlaegeRepository, ANSCHLAEGE_QK } = await import("../modules/anschlaege/repository.js");
    const { useAnschlaege } = await import("../modules/anschlaege/hooks.js");

    await anschlaegeRepository.erstellen({ titel: "Alter Aushang", text: "Bestand", zielgruppe: "alle" });

    const an = hookPosen(queryClient,
      () => useAnschlaege({ istDispo: true, drole: "dispo", id: "m05", name: "Alice Muster" }, { verwalten: true }));
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      ANSCHLAEGE_QK, () => anschlaegeRepository.list());
    try {
      expect(amSchirm().items.length, "l etat de depart").toBe(1);

      // `von` et `vonRolle` voyagent DANS la charge : le hook lit sinon son
      // `ref`, que seul un effet remplit — et un effet ne tourne pas au rendu
      // de serveur. Le banc ne mesure pas cet artefact-la, il mesure l attente.
      await an.erstellen({ titel: "SIM5-O7 Sicherheitsunterweisung", text: "Montag 7 Uhr",
        zielgruppe: "alle", von: "Alice Muster", vonRolle: "chefin" });
      const schirm = amSchirm();   // l instant du repeint (`setTitel("")`)

      const kalt = await anschlaegeRepository.list();
      expect(kalt.items.some((a) => a && a.titel === "SIM5-O7 Sicherheitsunterweisung"),
        "le magasin porte l avis").toBe(true);

      expect(schirm.items.some((a) => a && a.titel === "SIM5-O7 Sicherheitsunterweisung"),
        "le Brett deja ouvert montre l avis").toBe(true);
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  ⑤ SMART / WOERTERBUCH — `useWoerterbuch`, emballage `geste`
  //  (hooks.js:20-24), dont l en-tete dit lui-meme « meme forme que
  //  `useFuhrpark` ». L ecran enchaine : App.jsx:6031, le toast de refus au
  //  retour de `await smartWb.annehmen`, la liste restant celle du hook.
  // ------------------------------------------------------------
  it("⑤ Woerterbuch — le mot accepte, dans la liste deja ouverte", async () => {
    const { queryClient } = await sockel();
    const { woerterbuchRepository, WOERTERBUCH_QK } = await import("../modules/smart/woerterbuchRepository.js");
    const { useWoerterbuch } = await import("../modules/smart/hooks.js");

    const v = await woerterbuchRepository.vorschlagen({
      wort: "SIM5-O7-Wort", bedeutung: { art: "person", name: "Alice Muster" },
      von: "Alice Muster", rolle: "master" });
    expect(v && v.refus, "la proposition passe la porte des droits").toBeFalsy();
    const id = v.eintrag.id;

    const wb = hookPosen(queryClient, () => useWoerterbuch());
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      WOERTERBUCH_QK, () => woerterbuchRepository.liste());
    try {
      expect(amSchirm().find((e) => e.id === id).stand, "l etat de depart").not.toBe("angenommen");

      await wb.annehmen({ id, wer: "Alice Muster", rolle: "master" });
      const schirm = amSchirm();   // l instant du repeint

      const kalt = await woerterbuchRepository.liste();
      expect(kalt.find((e) => e.id === id).stand, "le magasin porte la decision").toBe("angenommen");

      expect(schirm.find((e) => e.id === id).stand,
        "la liste deja ouverte montre la decision").toBe("angenommen");
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  ⑥ NOTIFICATIONS — les gestes SANS avance optimiste. `geste`
  //  (hooks.js:74-77) pose d abord la marque sur la cloche (`glockeVorab`,
  //  Wortlaut 532) : ces trois-la sont deja couverts. `markUngelesen`,
  //  `quittungZuruecknehmen`, `ablehnungGrundKorrigieren`, `erinnern` et
  //  `letzteLesemarkierungZuruecknehmen` (l.97-119) n en ont PAS, et l ecran
  //  enchaine : NotificationBell.jsx:204-211, le toast « Erledigt » au retour.
  // ------------------------------------------------------------
  it("⑥ Glocke — la marque retiree, dans la liste de la cloche deja ouverte", async () => {
    const { queryClient } = await sockel();
    const { notificationsRepository, notifKey } = await import("../modules/notifications/repository.js");
    const { useNotifications } = await import("../modules/notifications/hooks.js");
    // 23.12 : tant que app_config n'est pas lue, une cloche attend dans la file de l'appareil. Ici la carte est lue, et vide.
    (await import("../data/backendFlag.js"))._readFromFuerBank({});

    const who = { art: "dispo", drole: "dispo" };
    await notificationsRepository.sende({
      id: "sim5-o7-avis", an: "dispo", typ: "info", prioritaet: "info",
      titel: "SIM5-O7 Hinweis", text: "Bitte lesen" });
    const key = notifKey(who);
    await notificationsRepository.markGelesen(who, "sim5-o7-avis");

    const gl = hookPosen(queryClient, () => useNotifications(who));
    const { amSchirm, abmelden } = await offeneListe(queryClient,
      ["notifications", key], () => notificationsRepository.list(who));
    try {
      const vorher = amSchirm().find((n) => n && n.id === "sim5-o7-avis");
      expect(vorher && vorher.gelesen_am, "l etat de depart : la cloche est lue").toBeTruthy();

      await gl.markUngelesen("sim5-o7-avis", "Versehentlich gelesen");
      const schirm = amSchirm();   // l instant du repeint (le toast « Erledigt »)

      const kalt = await notificationsRepository.list(who);
      expect(kalt.find((n) => n && n.id === "sim5-o7-avis").gelesen_am,
        "le magasin a retire la marque").toBeFalsy();

      expect(schirm.find((n) => n && n.id === "sim5-o7-avis").gelesen_am,
        "la cloche deja ouverte ne montre plus la marque").toBeFalsy();
    } finally { abmelden(); }
  });

  // ------------------------------------------------------------
  //  LES DEUX GARDES DU CORRECTIF. Elles passent AVANT comme APRES : c est
  //  precisement ce qu elles existent pour tenir. Attendre la relecture ne
  //  doit NI faire dire « echec » a une ecriture passee, NI laisser passer un
  //  vrai refus d ecriture.
  // ------------------------------------------------------------
  it("⑦ une relecture qui echoue ne change pas une ecriture reussie en echec", async () => {
    const { queryClient } = await sockel();
    const { koordinationRepository } = await import("../modules/koordination/repository.js");
    const { useKoordination } = await import("../modules/koordination/hooks.js");

    const ko = hookPosen(queryClient, () => useKoordination());
    const echte = queryClient.invalidateQueries.bind(queryClient);
    try {
      // La relecture tombe (tunnel, 500, RLS). L ECRITURE, elle, est passee :
      // dire « echec » a qui a reussi est le defaut que ce banc interdit.
      queryClient.invalidateQueries = (filtre) =>
        (filtre && filtre.queryKey && filtre.queryKey[0] === "koordination")
          ? Promise.reject(new Error("Netz weg"))
          : echte(filtre);
      await expect(ko.todoSpeichern({ titel: "SIM5-O7 trotz Netzausfall", besitzerRolle: "lohn" }),
        "l ecriture reussie reste reussie").resolves.toBeTruthy();
      queryClient.invalidateQueries = echte;
      const kalt = await koordinationRepository.uebersicht({ drole: "", akteur: "", schreibRechte: null });
      expect(kalt.todos.some((t) => t.titel === "SIM5-O7 trotz Netzausfall"),
        "et elle a bien eu lieu").toBe(true);
    } finally { queryClient.invalidateQueries = echte; }
  });

  it("⑧ une ecriture REFUSEE se dit toujours refusee", async () => {
    const { queryClient } = await sockel();
    const { koordinationRepository } = await import("../modules/koordination/repository.js");
    const { useKoordination } = await import("../modules/koordination/hooks.js");

    const ko = hookPosen(queryClient, () => useKoordination());
    // La porte refuse une tache sans titre : le refus doit traverser l emballage.
    await expect(ko.todoSpeichern({ titel: "   ", besitzerRolle: "lohn" }),
      "le refus traverse l emballage").rejects.toThrow();
    const kalt = await koordinationRepository.uebersicht({ drole: "", akteur: "", schreibRechte: null });
    expect(kalt.todos.length, "et rien n a ete ecrit").toBe(0);
  });
});
