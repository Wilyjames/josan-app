// ============================================================
//  F1 · 30.09.2026 — LA SIGNATURE A SES FILS DANS L'HÔTE DE LA DISPO.
//  Wortlaut 260 : « Oui, tous » (Checkliste, Kontrolle et LNW ; Einsatzleitung,
//  SA, Lagerist et Sakra signent chacun depuis leur compte, le client sur
//  l'appareil de la Sakra), puis « mais on doit aussi pouvoir signer sur la
//  version papier ».
//
//  LE FAIT, mesuré sur ffefba83 : DokumentAnsicht portait le pad de chaque
//  zone (aa6ac6a4), les gabarits portaient leurs ayants droit (376fbebb), et
//  AUCUN hôte ne passait `onUnterschreiben` ni `unterschriftPruefen`. Sans eux,
//  l'écran lit les zones et n'offre le pad à personne : sur la Checkliste, le
//  LNW et la Kontrolle, aucune zone ne se signait dans l'app.
//
//  CE QUE CE BANC JOUE. L'hôte rendu (react-dom/server) dans ses deux
//  branches, DOKUMENT (la Checkliste, et le LNW que LnwTab y rouvre) et
//  KONTROLLE ; ses gestes contre un serveur versionné (le vrai storage.js) et
//  la vraie porte `dokumentAblage.unterschreiben`. La personne qui signe est
//  celle de la session (`setVerlaufAkteur`, comme App.jsx la déclare).
//
//  DONNÉES INVENTÉES : « Beispielstrecke Ost », les « … Beispiel », 2099.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), ansicht: null }));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
// DokumentAnsicht reste la vraie ; on ne fait que lire ce que son hôte lui passe.
vi.mock("../../dateien/components/DokumentAnsicht.jsx", async (orig) => {
  const echt = await orig();
  const react = await import("react");
  return { default: (props) => { Q.ansicht = props; return react.createElement(echt.default, props); } };
});
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (jspdf, la phase C).
await import("../PhaseCSchirme.jsx");
await import("../../../lib/dokument/pdf.js");
vi.resetModules();

const DOKUMENTE = "state:dokumente";
const KEY = "05.01-11.01.99|0";
const ANR = "A-BSP-1";
const STRICH = "data:image/png;base64,iVBORw0KGgo=";

// ------------------------------------------------------------
//  LE MONDE : un chantier, deux jours. Le lundi, Anna est la SA ; le mardi,
//  Anna est « gemeldet » et Berta « abgerechnet » : c'est Berta qui compte ce
//  jour-là (Wortlaut 245). Cem est l'ARB des deux jours.
// ------------------------------------------------------------
function wochen() {
  const b = emptyBlock();
  // 16.10.2026 · BUGS-947 — LE KASTEN NOMME LE JOUR QU'ON CONTROLE.
  //
  // Le titre ne vivait qu'au jour 0, alors que ce banc planifie une Schicht
  // les jours 0 ET 1, et prepare sa Kontrolle sur le jour 1 (`kontrolleRangen`,
  // `tage: [1]`). Le nom de la Baustelle ne tombait donc juste que par le repli
  // « n'importe quel jour du Kasten » de `kontrolleVorbereiten` — repli que le
  // lot L03 retire a dessein (S069-1/2/3 : « le nom vient des jours choisis, et
  // d'aucun autre », pour que le MANQUE se signale au lieu d'etre comble par le
  // titre d'un autre jour). Sa correction est juste, et c'est le decor de ce
  // banc qui etait mince : un Baustellenkasten reel porte le nom de la
  // Baustelle sur chacun de ses jours planifies. Le decor le porte donc aussi,
  // et aucune assertion n'a bouge — celle du bas en gagne une.
  for (const d of [0, 1]) b.titles[d] = "Beispielstrecke Ost";
  b.addr = "Beispielweg 1, 00000 Beispielstadt";
  for (const d of [0, 1]) {
    b.days[d] = {
      ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Beispielkunde", anr: ANR,
      ap: "Herr Beispiel · 0900 000009", tp: "Treffpunkt Nordtor", sid: `s-bsp-${d}`,
      z: {
        eigentum: { massnahme: "josan" }, betra: "BETRA-BSP-1", sipla: "SIPLA-BSP-1",
        artDerArbeit: "Oberbauarbeiten", einweisung: { pflicht: true, status: "erfolgt" },
        kontakte: [{ art: "einweisung_sas", name: "Frau Beispiel", tel: "0170 0000000" }],
      },
    };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Anna Beispiel", abgerechnet: "Berta Beispiel", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Beispiel", funktion: "200 ARB" };
  b.pers[1].perDay[1] = { gemeldet: "Cem Beispiel", funktion: "200 ARB" };
  b.mat = [{ tag: 0, name: "FA Beispiel", menge: "300", einheit: "m" }];
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const STAMMDATEN = {
  mitarbeiter: [
    { id: "ma-anna", name: "Anna Beispiel", tel: "0170 1234567" },
    { id: "ma-berta", name: "Berta Beispiel", tel: "" },
  ],
};

/** Le serveur, tel que supabase.js le sert : CAS quand l'attente est lisible. */
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    open: () => null,
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  vi.stubGlobal("document", { createElement: () => ({ click() {}, remove() {} }), body: { appendChild: () => {} } });
  return {
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
  };
}

/** La personne de la session, déclarée comme App.jsx la déclare. */
async function sitzung(name, drole) {
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name, rolle: drole, drole });
}

function lesen(dokumente) {
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), dokumente);
  Q.antworten.set(JSON.stringify(["akten", "raw"]), null);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}

async function rendern(ziel, drole) {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  Q.ansicht = null;
  const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel, data: { weeks: wochen(), stammdaten: STAMMDATEN }, drole, akteur: "Beispiel Dispo",
    schreibRechte: null, toast: () => {},
  }));
  return { html: html.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"), props: Q.ansicht };
}
const alsDokument = (id) => ({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id });

/** Les zones du gabarit que l'hôte a passé à l'écran. */
async function zonen(gabarit) {
  const { zonenVon } = await import("../../../lib/dokument/unterschrift.js");
  const alle = zonenVon(gabarit);
  return (id) => alle.find((z) => z.id === id) || null;
}

/** Une Checkliste rangée par la vraie porte, sans case obligatoire ouverte. */
async function checklisteRangen() {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const { gruppeAusBaustelleKey } = await import("../gruppe.js");
  const C = await import("../../../lib/checkliste.js");
  const g = gruppeAusBaustelleKey(wochen(), KEY);
  const e = C.checklisteEntwurf(C.postfachDerGruppe(wochen(), { ...g, nurAnr: ANR }), { akte: "AKTE-2099-0001" });
  const r = await dokumentAblage.nachfuehren({ ...e, baustellen: [KEY], von: "Beispiel Dispo" });
  return r.dokument;
}

/** La Kontrolle du mardi, préparée comme l'écran la prépare, QM-Freigabe posée. */
async function kontrolleRangen() {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const K = await import("../../../lib/kontrolle.js");
  const r = K.kontrolleVorbereiten({
    week: wochen()[0], bi: 0, tage: [1], umfang: K.UMFANG_SCHICHT, sd: STAMMDATEN,
    akte: "AKTE-2099-0001", vorbereitetVon: "Beispiel Dispo",
    freigabe: { version: K.KONTROLLE_INTERNE_VERSION },
  });
  expect(r.refus, "kontrolleVorbereiten").toBeUndefined();
  const d = await dokumentAblage.nachfuehren({ ...r.entwurf, baustellen: [KEY], von: "Beispiel Dispo",
    grund: "Baustellenkontrolle aus dem aktuellen Plan erzeugt" });
  return d.dokument;
}

/** Un LNW InfraGO de la période, rangé comme LnwTab le range. */
async function lnwRangen() {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const { lnwEntwurf, lnwPerioden } = await import("../../../lib/lnw.js");
  const { normKunde, LNW_INFRAGO } = await import("../../../lib/kunden.js");
  const e = (datum, name) => ({ id: `${datum}-${name}`, datum, name, funktion: "150 SA", zweitfunktion: "",
    von: "06:00", bis: "14:00", status: "", sid: null });
  const r = lnwEntwurf({
    kunde: normKunde({ name: "Beispiel Infrastruktur", lnwTyp: LNW_INFRAGO }),
    periode: lnwPerioden({ von: "2099-01-05", bis: "2099-01-06" })[0],
    einsaetze: [e("2099-01-05", "Anna Beispiel"), e("2099-01-06", "Berta Beispiel")],
    kopf: { baustelle: "Beispielstrecke Ost", anr: ANR }, material: [], baustelleKey: KEY,
  });
  expect(r.refus, "lnwEntwurf").toBeUndefined();
  const d = await dokumentAblage.nachfuehren({ ...r.entwurf, baustellen: [KEY], von: "Beispiel Dispo",
    grund: "Leistungsnachweis aus dem aktuellen Plan erzeugt" });
  return d.dokument;
}

// 23.12 : la trace du geste (state:eventlog) part sans être attendue, exprès. Le banc la laisse finir avant de retirer la fausse fenêtre, sinon elle tombe
// sur « window is not defined » après le test (jamais dans un navigateur).
afterEach(async () => { await new Promise((r) => setTimeout(r, 60)); vi.unstubAllGlobals(); vi.resetModules(); Q.antworten.clear(); Q.ansicht = null; });

// ============================================================
describe("CHAÎNE · la branche DOKUMENT : la Checkliste se signe zone par zone", () => {
  it("① l'hôte passe les deux fils : l'Einsatzleitung a SON pad, et chaque autre zone dit qui la signe", async () => {
    welt();
    const dok = await checklisteRangen();
    const { offenePflicht } = await import("../../../lib/dokument/objekt.js");
    expect(offenePflicht(dok), "la Checkliste du banc n'a aucune case obligatoire ouverte").toEqual([]);
    lesen([dok]);
    await sitzung("Egon Beispiel", "einsatzleiter");
    const { html, props } = await rendern(alsDokument(dok.id), "einsatzleiter");
    expect(typeof props.unterschriftPruefen, "le droit de la zone se juge avant le clic").toBe("function");
    expect(typeof props.onUnterschreiben, "la porte est branchée").toBe("function");
    const z = await zonen(props.gabarit);
    expect(props.unterschriftPruefen(z("einsatzleitung"), { kundenName: "" })).toBeNull();
    expect(props.unterschriftPruefen(z("lagerist"), { kundenName: "" }).code).toBe("nicht_zustaendig");
    const sa = props.unterschriftPruefen(z("sa"), { kundenName: "" });
    expect(sa.code).toBe("nicht_zustaendig");
    expect(sa.personen, "le refus nomme les SA planifiées, « abgerechnet als » compris").toEqual(["Anna Beispiel", "Berta Beispiel"]);
    const zonenHtml = html.slice(html.indexOf('data-anker="dokument.unterschriften"'), html.indexOf('data-anker="dokument.rueckgabe"'));
    expect(zonenHtml.match(/data-anker="dokument\.unterschrift-oeffnen"/g) || [], "un seul pad offert : le sien").toHaveLength(1);
    expect(zonenHtml).toContain("(Anna Beispiel, Berta Beispiel)");
  });

  it("② la SA planifiée signe SA zone par la vraie porte : son nom, son trait, l'heure du geste", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    await sitzung("Berta Beispiel", "teamleiter");
    const { props } = await rendern(alsDokument(dok.id), "teamleiter");
    const vorher = U.version(DOKUMENTE);
    const r = await props.onUnterschreiben(dok.id, { zone: "sa", bild: STRICH, kundenName: "" });
    expect(r.refus).toBeUndefined();
    expect(r.vollstaendig, "deux zones restent ouvertes").toBe(false);
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === dok.id);
    expect(jetzt.unterschriften.map((u) => [u.zone, u.name, u.bild])).toEqual([["sa", "Berta Beispiel", STRICH]]);
    expect(Number.isNaN(Date.parse(jetzt.unterschriften[0].zeit)), "l'heure du geste, lue de l'appareil").toBe(false);
    expect(jetzt.zustand).not.toBe("unterschrieben");
    expect(U.version(DOKUMENTE), "une écriture, une seule").toBe(vorher + 1);
  });

  it("③ un compte sans droit sur la zone ne signe pas : refus nommé, qui dit qui signe, et rien n'est écrit", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    await sitzung("Cem Beispiel", "teamleiter");
    const { props } = await rendern(alsDokument(dok.id), "teamleiter");
    const vorher = U.version(DOKUMENTE);
    const r = await props.onUnterschreiben(dok.id, { zone: "sa", bild: STRICH });
    expect(r.refus.code).toBe("nicht_zustaendig");
    expect(r.refus.personen).toEqual(["Anna Beispiel", "Berta Beispiel"]);
    expect(U.version(DOKUMENTE), "la porte n'a rien écrit").toBe(vorher);
  });

  it("④ un rôle n'est pas une personne : une session sans nom ne signe rien, et la zone le dit", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    await sitzung("einsatzleiter", "einsatzleiter");
    const { props } = await rendern(alsDokument(dok.id), "einsatzleiter");
    const z = await zonen(props.gabarit);
    expect(props.unterschriftPruefen(z("einsatzleitung"), {}).code).toBe("ohne_person");
    const vorher = U.version(DOKUMENTE);
    const r = await props.onUnterschreiben(dok.id, { zone: "einsatzleitung", bild: STRICH });
    expect(r.refus.code).toBe("ohne_person");
    expect(U.version(DOKUMENTE)).toBe(vorher);
  });

  it("⑤ trois personnes, trois comptes, trois zones : le document passe « unterschrieben » et se fige", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    const reihe = [
      ["Egon Beispiel", "einsatzleiter", "einsatzleitung"],
      ["Berta Beispiel", "teamleiter", "sa"],
      ["Lina Beispiel", "material", "lagerist"],
    ];
    let r = null;
    for (const [name, drole, zone] of reihe) {
      lesen([U.lies(DOKUMENTE).find((x) => x.id === dok.id)]);
      await sitzung(name, drole);
      const { props } = await rendern(alsDokument(dok.id), drole);
      r = await props.onUnterschreiben(dok.id, { zone, bild: STRICH });
      expect(r.refus, `${name} · ${zone}`).toBeUndefined();
    }
    expect(r.vollstaendig).toBe(true);
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === dok.id);
    expect(jetzt.zustand).toBe("unterschrieben");
    expect(jetzt.unterschriften.map((u) => [u.zone, u.name])).toEqual([
      ["einsatzleitung", "Egon Beispiel"], ["sa", "Berta Beispiel"], ["lagerist", "Lina Beispiel"],
    ]);
  });
});

// ============================================================
describe("CHAÎNE · la branche KONTROLLE passe les mêmes fils", () => {
  it("⑥ le Kontrolleur (tout profil) signe ; la SA du jour est Berta « abgerechnet als », pas Anna « gemeldet »", async () => {
    const U = welt();
    const kon = await kontrolleRangen();
    const { offenePflicht } = await import("../../../lib/dokument/objekt.js");
    expect(offenePflicht(kon), "la Kontrolle du banc n'a aucune case obligatoire ouverte").toEqual([]);
    // 16.10.2026 · BUGS-947 — ET ON NOMME CE QU'ELLE A LU. Une liste vide dit
    // « rien ne manque » sans dire ce qui a ete trouve : quand le nom de la
    // Baustelle a cesse de se lire, ce banc montrait un tableau contre un
    // tableau vide, et il fallait fouiller `kontrolleVorbereiten` pour savoir
    // de quel champ il parlait. Il nomme desormais le champ, sa valeur et sa
    // provenance — le jour CONTROLE, pas un autre.
    expect(kon.felder.baustelle, "la Kontrolle lit le nom du jour qu'elle controle")
      .toMatchObject({ wert: "Beispielstrecke Ost", schicht: "plan", herkunft: "Wochenplan" });
    lesen([kon]);
    await sitzung("Gerda Beispiel", "chefin");
    let { props } = await rendern({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: KEY, tag: 1 }, "chefin");
    expect(props && props.dokument && props.dokument.id, "KontrolleVorbereiten monte la Kontrolle vivante").toBe(kon.id);
    expect(typeof props.onUnterschreiben, "KontrolleVorbereiten fait suivre la porte").toBe("function");
    const z = await zonen(props.gabarit);
    expect(props.unterschriftPruefen(z("kontrolleur"), {})).toBeNull();
    expect(props.unterschriftPruefen(z("sa"), {}).personen, "le mardi, la SA qui compte").toEqual(["Berta Beispiel"]);
    const r1 = await props.onUnterschreiben(kon.id, { zone: "kontrolleur", bild: STRICH });
    expect(r1.refus).toBeUndefined();

    lesen([U.lies(DOKUMENTE).find((x) => x.id === kon.id)]);
    await sitzung("Anna Beispiel", "teamleiter");
    ({ props } = await rendern({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: KEY, tag: 1 }, "teamleiter"));
    const vorher = U.version(DOKUMENTE);
    const nein = await props.onUnterschreiben(kon.id, { zone: "sa", bild: STRICH });
    expect(nein.refus.code, "Anna est « gemeldet », remplacée le mardi").toBe("nicht_zustaendig");
    expect(U.version(DOKUMENTE)).toBe(vorher);

    await sitzung("Berta Beispiel", "teamleiter");
    ({ props } = await rendern({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: KEY, tag: 1 }, "teamleiter"));
    const r2 = await props.onUnterschreiben(kon.id, { zone: "sa", bild: STRICH });
    expect(r2.refus).toBeUndefined();
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === kon.id);
    expect(jetzt.unterschriften.map((u) => [u.zone, u.name])).toEqual([
      ["kontrolleur", "Gerda Beispiel"], ["sa", "Berta Beispiel"],
    ]);
  });
});

// ============================================================
describe("CHAÎNE · le LNW rouvert par LnwTab arrive dans la branche DOKUMENT", () => {
  it("⑦ InfraGO : la Sakra signe sa zone ; le client signe sur son appareil, son nom tapé, et la fiche le dit", async () => {
    // AUD-D08-420 (04.11.2026) : on ne signe plus un LN AVANT le premier jour
    // de son Leistungszeitraum (refus « vor_der_leistung »). Le LNW inventé
    // court les 05–06.01.2099 : la signature se joue le 07.01.2099, après la
    // prestation, comme dans la vie. On ne fige que `Date`.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2099-01-07T10:00:00"));
    try { await siebtens(); } finally { vi.useRealTimers(); }
  });
  async function siebtens() {
    const U = welt();
    const lnw = await lnwRangen();
    const { offenePflicht } = await import("../../../lib/dokument/objekt.js");
    expect(offenePflicht(lnw), "le LNW du banc n'a aucune case obligatoire ouverte").toEqual([]);
    lesen([lnw]);
    await sitzung("Berta Beispiel", "teamleiter");
    let { props } = await rendern(alsDokument(lnw.id), "teamleiter");
    const z = await zonen(props.gabarit);
    expect(props.unterschriftPruefen(z("auftraggeber"), { kundenName: "" }).code,
      "le pad s'ouvre, l'enregistrement attend le nom").toBe("kunde_ohne_name");
    const r1 = await props.onUnterschreiben(lnw.id, { zone: "sakra", bild: STRICH });
    expect(r1.refus).toBeUndefined();

    lesen([U.lies(DOKUMENTE).find((x) => x.id === lnw.id)]);
    ({ props } = await rendern(alsDokument(lnw.id), "teamleiter"));
    const r2 = await props.onUnterschreiben(lnw.id, { zone: "auftraggeber", bild: STRICH, kundenName: "Herr Beispiel" });
    expect(r2.refus).toBeUndefined();
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === lnw.id);
    const kunde = jetzt.unterschriften.find((u) => u.zone === "auftraggeber");
    expect([kunde.name, kunde.geraet, kunde.von, kunde.maId]).toEqual(
      ["Herr Beispiel", "auf dem Gerät des Sakra Berta Beispiel", "Berta Beispiel", null]);
  }
});
