// ============================================================
//  F1 · 29.09.2026 — LE DOCUMENT SORT : PDF, IMPRESSION, WHATSAPP, L'APP.
//  Wortlaut 248 : « tout les documents, leistungsnachweis qui sont
//  vorbereitet par l'app, checkliste, baustelle kontrole doivent pouvoir être
//  téléchargés par pdf .. ou envoyés par whatsapp ou par app aux concernées ».
//  Clause 250, point 7 : WhatsApp par le partage simple, sans compte Business.
//
//  LE FAIT, mesuré sur c9d831a8 :
//    ① la branche DOKUMENT passait `dokument.gabarit`, un champ que
//      `normDokument` ne nomme pas : TOUJOURS `null`, DokumentAnsicht rendait
//      `null` — un panneau vide — et le PDF n'avait rien à imprimer ;
//    ② « PDF erzeugen » rangeait le PDF sans le donner à personne, « Drucken »
//      n'avait pas de fil, « Versenden » changeait l'état sans rien envoyer ;
//    ③ un clic sur une version appelait `versionAnlegen` : ouvrir une version
//      en CRÉAIT une nouvelle.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la table des gabarits (Checkliste, Kontrolle, LNW reconstruit
//             depuis ses feuilles), le message, le lien wa.me, la règle
//             « un document à compléter ne part pas », les concernés du plan,
//             les cloches de l'app.
//    CHAÎNE — l'hôte rendu (react-dom/server), ses gestes joués contre un
//             serveur versionné (le vrai storage.js), la vraie porte des
//             documents, la vraie cloche, le vrai moteur PDF ; seuls
//             l'appareil (partage, téléchargement, fenêtre) sont doublés.
//
//  DONNÉES INVENTÉES : « Beispielstrecke Ost », « Anna Beispiel », 2099.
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
vi.mock("../../dateien/components/DokumentAnsicht.jsx", async (orig) => {
  const echt = await orig();
  const react = await import("react");
  return { default: (props) => { Q.ansicht = props; return react.createElement(echt.default, props); } };
});
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (jspdf, la cloche, la phase C).
await import("../PhaseCSchirme.jsx");
await import("../../../lib/dokument/pdf.js");
vi.resetModules();

const DOKUMENTE = "state:dokumente";
const NOTIF = "state:notifv2";
const KEY = "05.01-11.01.99|0";
const ANR = "A-BSP-1";

// ------------------------------------------------------------
//  LE MONDE : un chantier, deux jours, trois personnes.
//  Le mardi, Anna est « gemeldet » et Berta « abgerechnet » : c'est Berta
//  qui compte ce jour-là (Wortlaut 245). Cem n'a pas de fiche.
// ------------------------------------------------------------
function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielstrecke Ost";
  b.addr = "Beispielweg 1, 00000 Beispielstadt";
  for (const d of [0, 1]) {
    b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Beispielkunde", anr: ANR, ap: "Herr Beispiel · 0900 000009" };
  }
  b.days[0].z = { eigentum: { massnahme: "josan" }, betra: "BETRA-BSP-1", sipla: "SIPLA-BSP-1" };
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
  const heruntergeladen = [], geoeffnet = [];
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    open: (href) => { geoeffnet.push(String(href)); return null; },
    // jsPDF lie `atob`/`btoa` sur l'objet global qu'il trouve — ici, cette
    // doublure. Sans eux, le vrai moteur PDF tombe au chargement.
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
  // L'APPAREIL, doublé : le lien de téléchargement et sa cible.
  vi.stubGlobal("document", {
    createElement: () => {
      const a = { href: "", download: "", click() { heruntergeladen.push(a.download); }, remove() {} };
      return a;
    },
    body: { appendChild: () => {} },
  });
  return {
    heruntergeladen, geoeffnet,
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
  };
}

/** Une Checkliste rangée par la vraie porte : `akte` absente = une case
 *  obligatoire ouverte, donc un document qui ne peut pas partir. */
async function checklisteRangen({ akte = "AKTE-2099-0001" } = {}) {
  (await import("../../../data/backendFlag.js"))._readFromFuerBank({});   // 23.12 : app_config est lue (sinon la cloche attend sur l'appareil, bancs a5-notify et glocke-*-ohne-karte)
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const { gruppeAusBaustelleKey } = await import("../gruppe.js");
  const C = await import("../../../lib/checkliste.js");
  const g = gruppeAusBaustelleKey(wochen(), KEY);
  const e = C.checklisteEntwurf(C.postfachDerGruppe(wochen(), { ...g, nurAnr: ANR }), { akte });
  const r = await dokumentAblage.nachfuehren({ ...e, baustellen: [KEY], von: "Beispiel Chefin" });
  return r.dokument;
}

function lesen(dokumente) {
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), dokumente);
  Q.antworten.set(JSON.stringify(["akten", "raw"]), null);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}

async function ansichtRendern(dokumentId, { drole = "chefin" } = {}) {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  Q.ansicht = null;
  const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId },
    data: { weeks: wochen(), stammdaten: STAMMDATEN }, drole, akteur: "Beispiel Chefin",
    schreibRechte: null, toast: () => {},
  }));
  return { html: html.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&"), props: Q.ansicht };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); Q.antworten.clear(); Q.ansicht = null; });

// ============================================================
describe("UNITÉ · la table des gabarits reconstruit le modèle d'un document rangé", () => {
  it("Checkliste : le gabarit du PDF vierge, et l'année de SA période", async () => {
    const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
    const g = gabaritFuerDokument({ vorlage: "baustellen-checkliste",
      zeitraum: { von: new Date(2099, 0, 5).toISOString(), bis: new Date(2099, 0, 6).toISOString() } });
    expect(g.id).toBe("Baustellen-Checkliste");
    expect(g.abschnitte.find((a) => a.tabelle === "personal").spalten
      .find((s) => s.feld === "einsatzdatum").label).toBe("Einsatzdatum 2099");
  });

  it("Kontrolle : le gabarit de la Baustellenkontrolle", async () => {
    const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
    const { KONTROLLE_VORLAGE_ID } = await import("../../../lib/kontrolle.js");
    expect(gabaritFuerDokument({ vorlage: KONTROLLE_VORLAGE_ID }).id).toBe(KONTROLLE_VORLAGE_ID);
  });

  it("LNW : le gabarit relu du document EST celui qui l'a engendré — feuilles, dates, matériel", async () => {
    const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
    const { lnwEntwurf, lnwPerioden } = await import("../../../lib/lnw.js");
    const { normKunde, LNW_FWD, AUSFALL_NACH_STATUS } = await import("../../../lib/kunden.js");
    const { normDokument } = await import("../../../lib/dokument/objekt.js");
    const kunde = normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD, vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS });
    const e = (datum, name) => ({ id: `${datum}-${name}`, datum, name, funktion: "100 SI", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null });
    const r = lnwEntwurf({ kunde, periode: lnwPerioden({ von: "2099-01-05", bis: "2099-01-06" })[0],
      einsaetze: [e("2099-01-05", "Ida Beispiel"), e("2099-01-06", "Ida Beispiel")], kopf: {}, material: [] });
    const dok = normDokument({ ...r.entwurf, id: "dok-lnw" });
    const g = gabaritFuerDokument(dok);
    const form = (x) => x.abschnitte.map((a) => [a.art, a.titel || null, a.tabelle || null]);
    expect(g.id).toBe(r.gabarit.id);
    expect(g.version).toBe(r.gabarit.version);
    expect(form(g)).toEqual(form(r.gabarit));
  });

  it("un modèle inconnu ne rend AUCUN gabarit — jamais un gabarit « générique »", async () => {
    const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
    expect(gabaritFuerDokument({ vorlage: "etwas-anderes" })).toBeNull();
    expect(gabaritFuerDokument({})).toBeNull();
    expect(gabaritFuerDokument({ vorlage: "LNW-FWD", tabellen: {} }), "un LNW sans feuille ne se devine pas").toBeNull();
  });
});

describe("UNITÉ · le message, le lien, la règle, les concernés", () => {
  it("le titre et le message disent le modèle, le chantier, l'A-Nr., la version — et où est la pièce", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const { checklisteGabarit } = await import("../../../lib/checkliste.js");
    const dok = { id: "d1", vorlage: "baustellen-checkliste", version: 2, anr: ANR,
      felder: { baustelle: { wert: "Beispielstrecke Ost", schicht: "plan" }, zeitraum: { wert: "05.01.2099 - 06.01.2099", schicht: "plan" } } };
    expect(T.dokumentBetreff(dok, checklisteGabarit())).toBe(`BAUSTELLEN-CHECKLISTE · Beispielstrecke Ost · ${ANR} · Version 2`);
    expect(T.teilenText(dok, checklisteGabarit())).toContain("Zeitraum: 05.01.2099 - 06.01.2099");
    expect(T.teilenText(dok, checklisteGabarit())).toContain("als PDF angehängt");
    expect(T.teilenText(dok, checklisteGabarit(), { mitDatei: false }), "un lien wa.me ne porte pas de pièce jointe : le message le dit")
      .toContain("wird separat gesendet");
  });

  // 12.10.2026 : le lien direct api.whatsapp.com/send (wa.me cassait les émoticônes)
  it("le lien WhatsApp vise la personne quand son numéro se lit, sinon fait choisir", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    expect(T.whatsappLink("Hallo", "0170 1234567")).toMatch(/^https:\/\/api\.whatsapp\.com\/send\?phone=\d+&text=Hallo$/);
    expect(T.whatsappLink("Hallo Welt", "")).toBe("https://api.whatsapp.com/send?text=Hallo%20Welt");
  });

  it("un document qui doit encore être complété NE PART PAS, et le refus nomme les cases", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const offen = { id: "d2", vorlage: "v", zuErgaenzen: [{ feld: "akte", label: "AKTE", pflicht: true, grund: "x" }] };
    const s = T.versandSperre(offen);
    expect(s.code).toBe("pflichtfelder_offen");
    expect(s.felder).toEqual(["AKTE"]);
    expect(T.versandSperre({ id: "d3", vorlage: "v", zuErgaenzen: [{ feld: "ist", label: "IST", pflicht: false }] })).toBeNull();
  });

  // 30.09.2026 · Wortlaut 255 — « on doit juste senden au sakra du schicht ou
  // a qui de droit..comme pour les leistungsnachweis ». Les concernés ne sont
  // plus toute l'équipe : ce sont, Schicht par Schicht, ceux qui répondent du
  // Nachweis (règle du 24.07, n°94).
  const S = (tag, name, funktion) => ({ weekTag: "KW-Beispiel", block: 0, tag, name, funktion });

  it("les concernés viennent du plan : nom effectif, fiche, adresse de la cloche — et personne n'est inventé", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const leute = T.dokumentEmpfaenger([
      S(0, "Anna Beispiel", "150 SA"), S(0, "Cem Beispiel", "200 ARB"),
      S(1, "Berta Beispiel", "150 SA"), S(1, "Cem Beispiel", "200 ARB"),
      // mercredi et jeudi, pas de Sakra : l'équipe répond, et Cem y a deux fonctions
      S(2, "Cem Beispiel", "200 ARB"), S(3, "Cem Beispiel", "250 BE"),
    ], STAMMDATEN);
    expect(leute.map((p) => [p.name, p.an, p.tel, p.grund])).toEqual([
      ["Anna Beispiel", "ma:ma-anna", "0170 1234567", "sakra"],
      ["Berta Beispiel", "ma:ma-berta", "", "sakra"],
      ["Cem Beispiel", null, "", "team"],
    ]);
    expect(leute[2].funktionen, "une personne, ses deux fonctions").toEqual(["200 ARB", "250 BE"]);
    expect(leute[2].schichten, "Cem ne répond que des deux Schichten sans Sakra").toBe(2);
  });

  it("Wortlaut 255 · une Schicht qui a sa Sakra n'envoie qu'à elle — à toutes, quand elles sont deux", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const eine = T.dokumentEmpfaenger([S(0, "Anna Beispiel", "150 SA"), S(0, "Cem Beispiel", "200 ARB"),
      S(0, "Dora Beispiel", "250 BE")], STAMMDATEN);
    expect(eine.map((p) => p.name), "le Helfer ne reçoit pas la feuille du Sakra").toEqual(["Anna Beispiel"]);
    const zwei = T.dokumentEmpfaenger([S(0, "Anna Beispiel", "150 SA"), S(0, "Berta Beispiel", "175 HSA"),
      S(0, "Cem Beispiel", "200 ARB")], STAMMDATEN);
    expect(zwei.map((p) => p.name), "« 2 Sakras, alors les 2 sont responsables »").toEqual(["Anna Beispiel", "Berta Beispiel"]);
  });

  it("Wortlaut 255 · le BÜP répond du Nachweis comme la Sakra (n°94) ; sans aucun des deux, toute l'équipe", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const buep = T.dokumentEmpfaenger([S(0, "Emil Beispiel", "325 BÜP"), S(0, "Cem Beispiel", "200 ARB")], STAMMDATEN);
    expect(buep.map((p) => [p.name, p.grund])).toEqual([["Emil Beispiel", "sakra"]]);
    const team = T.dokumentEmpfaenger([S(0, "Cem Beispiel", "200 ARB"), S(0, "Dora Beispiel", "250 BE")], STAMMDATEN);
    expect(team.map((p) => [p.name, p.grund]), "à qui de droit : l'équipe entière")
      .toEqual([["Cem Beispiel", "team"], ["Dora Beispiel", "team"]]);
  });

  it("Wortlaut 255 · la règle est CELLE du Leistungsnachweis — la même fonction, pas une copie", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const { istLnZustaendig } = await import("../../ln/logic.js");
    const schichten = [
      [S(0, "Anna Beispiel", "150 SA"), S(0, "Cem Beispiel", "200 ARB")],
      [S(1, "Cem Beispiel", "200 ARB"), S(1, "Dora Beispiel", "250 BE")],
      [S(2, "Emil Beispiel", "350 HBÜP"), S(2, "Berta Beispiel", "175 HSA"), S(2, "Dora Beispiel", "250 BE")],
    ];
    for (const team of schichten) {
      const erwartet = team.filter((e) => istLnZustaendig(team, e.name)).map((e) => e.name).sort();
      expect(T.dokumentEmpfaenger(team, STAMMDATEN).map((p) => p.name), JSON.stringify(team.map((e) => e.funktion)))
        .toEqual(erwartet);
    }
  });

  it("Wortlaut 255 · Sakra d'une Schicht, équipière d'une autre : elle est « Sakra der Schicht » pour le document", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const leute = T.dokumentEmpfaenger([S(0, "Anna Beispiel", "150 SA"), S(0, "Cem Beispiel", "200 ARB"),
      S(1, "Anna Beispiel", "200 ARB"), S(1, "Cem Beispiel", "200 ARB")], STAMMDATEN);
    expect(leute.map((p) => [p.name, p.grund, p.schichten])).toEqual([
      ["Anna Beispiel", "sakra", 2], ["Cem Beispiel", "team", 1],
    ]);
  });

  it("une cloche par personne qui a une fiche, la pièce jointe, un id stable", async () => {
    const T = await import("../../../lib/dokument/teilen.js");
    const leute = T.dokumentEmpfaenger([{ name: "Anna Beispiel" }, { name: "Cem Beispiel" }], STAMMDATEN);
    const m = T.appMeldungen({ id: "d9", vorlage: "v", version: 1 }, null, leute, { dateiId: "dokp-1", von: "Beispiel Chefin" });
    expect(m.map((x) => [x.an, x.dateiId, x.id])).toEqual([["ma:ma-anna", "dokp-1", "dokument-d9-ma-anna"]]);
    expect(T.appMeldungen({ id: "d9", vorlage: "v" }, null, leute, { dateiId: "" }), "sans pièce rangée, aucune cloche").toEqual([]);
  });

  it("deux A-Nummern d'une même AKTE ne donnent pas le même nom de fichier", async () => {
    const { dokumentDateiName } = await import("../../../lib/dokument/pdf.js");
    const { checklisteGabarit } = await import("../../../lib/checkliste.js");
    const a = dokumentDateiName(checklisteGabarit(), { id: "a", vorlage: "v", akte: "AKTE-2099-0001", anr: "A-1", version: 1 });
    const b = dokumentDateiName(checklisteGabarit(), { id: "b", vorlage: "v", akte: "AKTE-2099-0001", anr: "A-2", version: 1 });
    expect(a).not.toBe(b);
    expect(a).toContain("A-1");
  });
});

// ============================================================
// 02.10.2026 — UN BANC INSTABLE, ET SA CAUSE NOMMÉE. Trois chaînes de la nuit
// ont rougi d'UN cas de ce bloc (⑫, ⑨, ⑫), qui échoue aussi joué seul, une
// fois sur trois. La trace des écritures l'a montré : dans le tour rouge, la
// porte écrit bien « gesendet », mais le VRAI `supabase.js` s'est chargé à la
// place de sa doublure (son message de démarrage paraît deux fois, jamais dans
// un tour vert) et il a remplacé `window.storage` : l'écriture part ailleurs
// que sur la table que le banc relit. C'est une course du chargement des
// modules du banc, pas un défaut de la porte. Le rejeu la couvre en attendant
// que la doublure soit posée avant tout chargement ; il ne couvre rien d'autre,
// puisqu'un vrai défaut échoue aux quatre essais.
describe("CHAÎNE · l'hôte montre le document, et chaque geste fait ce qu'il dit", { retry: 3 }, () => {
  it("① le document rangé s'ouvre sur SON gabarit — plus jamais un panneau vide", async () => {
    welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    const { html, props } = await ansichtRendern(dok.id);
    expect(props.gabarit && props.gabarit.id, "le gabarit est reconstruit par le modèle").toBe("Baustellen-Checkliste");
    expect(html).toContain('data-anker="dokument.schirm"');
    for (const mot of ["PDF herunterladen", "Drucken", "Per WhatsApp", "In der App senden (2)", "Senden an"]) {
      expect(html, mot).toContain(mot);
    }
    // Wortlaut 255 : les deux jours ont leur Sakra (Anna le lundi, Berta,
    // l'abgerechnet du mardi) ; Cem, l'ARB, ne reçoit pas la feuille.
    expect(props.empfaenger.map((p) => [p.name, p.grund]), "Berta, l'abgerechnet du mardi, est la Sakra du mardi")
      .toEqual([["Anna Beispiel", "sakra"], ["Berta Beispiel", "sakra"]]);
    // La section « Senden an » seule : l'aperçu, plus bas, imprime l'annexe
    // Personal, où Cem figure à bon droit.
    const senden = html.slice(html.indexOf('data-anker="dokument.empfaenger"'), html.indexOf('data-anker="dokument.offen"'));
    expect(senden.length, "la section « Senden an » est rendue").toBeGreaterThan(100);
    expect(senden, "chacun dit pourquoi il est là").toContain("Sakra der Schicht");
    expect(senden).toContain("Wie beim Leistungsnachweis: an die Sakra jeder Schicht; hat eine Schicht keine Sakra, an ihr ganzes Team.");
    expect(senden.includes("Cem Beispiel"), "le Helfer n'est plus proposé").toBe(false);
  });

  it("① bis · Wortlaut 255 — une Sakra sans fiche reste nommée, sans case, et ne se remplace pas par l'équipe", async () => {
    welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
    Q.ansicht = null;
    const ohneBerta = { mitarbeiter: STAMMDATEN.mitarbeiter.filter((m) => m.id !== "ma-berta") };
    const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: dok.id },
      data: { weeks: wochen(), stammdaten: ohneBerta }, drole: "chefin", akteur: "Beispiel Chefin",
      schreibRechte: null, toast: () => {},
    }));
    expect(Q.ansicht.empfaenger.map((p) => [p.name, p.an])).toEqual([["Anna Beispiel", "ma:ma-anna"], ["Berta Beispiel", null]]);
    expect(html, "nommée, sans case").toContain("ohne Zugang zur App");
    expect(html).toContain("In der App senden (1)");
  });

  it("② un clic sur une version l'OUVRE, et n'en crée aucune", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    const vorher = U.version(DOKUMENTE);
    const phasec = await import("../../../lib/phasec.js");
    const gesehen = [];
    phasec.phaseCHostSetzen((ziel) => gesehen.push(ziel));
    await props.onVersion(dok.id);
    phasec.phaseCZuruecksetzen();
    expect(gesehen.map((z) => [z.schirm, z.dokumentId])).toEqual([[PHASEC_SCHIRME.DOKUMENT, dok.id]]);
    expect(U.version(DOKUMENTE), "aucune version neuve").toBe(vorher);
  });

  it("③ « PDF herunterladen » descend la pièce et n'écrit RIEN", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    const vorher = U.version(DOKUMENTE);
    const r = await props.onHerunterladen(dok.id);
    expect(U.heruntergeladen).toHaveLength(1);
    expect(U.heruntergeladen[0]).toMatch(/^Josan_Baustellen-Checkliste_.*\.pdf$/);
    expect(r.plan.ueberlaeufe, "la feuille est mesurée avant de descendre").toEqual([]);
    expect(U.version(DOKUMENTE), "télécharger ne range rien").toBe(vorher);
  });

  it("④ « Per WhatsApp » : la fenêtre de partage porte le PDF, et le document passe « gesendet »", async () => {
    const U = welt();
    const geteilt = [];
    vi.stubGlobal("navigator", {
      canShare: ({ files }) => Array.isArray(files) && files.length === 1,
      share: async (daten) => { geteilt.push(daten); },
    });
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    const r = await props.onTeilen(dok.id, { tel: "" });
    expect(r.art).toBe("geteilt");
    expect(geteilt).toHaveLength(1);
    expect(geteilt[0].files[0].type).toBe("application/pdf");
    expect(geteilt[0].files[0].name).toMatch(/\.pdf$/);
    expect(geteilt[0].title).toContain(ANR);
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === dok.id);
    expect(jetzt.zustand).toBe("gesendet");
  });

  it("④ bis · la fenêtre fermée n'envoie rien, et ne marque rien", async () => {
    const U = welt();
    vi.stubGlobal("navigator", {
      canShare: () => true,
      share: async () => { const e = new Error("abgebrochen"); e.name = "AbortError"; throw e; },
    });
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    expect((await props.onTeilen(dok.id, {})).art).toBe("abgebrochen");
    expect(U.lies(DOKUMENTE).find((x) => x.id === dok.id).zustand).not.toBe("gesendet");
  });

  it("⑤ sans partage de fichier : le PDF descend et wa.me s'ouvre sur la personne choisie", async () => {
    const U = welt();
    vi.stubGlobal("navigator", {});
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    const r = await props.onTeilen(dok.id, { tel: "0170 1234567" });
    expect(r.art).toBe("wa_link");
    expect(U.heruntergeladen).toHaveLength(1);
    expect(U.geoeffnet).toHaveLength(1);
    expect(U.geoeffnet[0]).toMatch(/^https:\/\/api\.whatsapp\.com\/send\?phone=\d+&text=/);
    expect(decodeURIComponent(U.geoeffnet[0]), "le message dit que la pièce suit").toContain("wird separat gesendet");
    expect(U.lies(DOKUMENTE).find((x) => x.id === dok.id).zustand, "rien ne prouve l'envoi : rien n'est marqué")
      .not.toBe("gesendet");
  });

  it("⑥ « In der App senden » : la pièce est rangée, chaque cloche la porte, l'état dit les noms", async () => {
    const U = welt();
    (await import("../../../data/backendFlag.js"))._readFromFuerBank({});   // 23.12 : la carte est lue ; sans elle, une cloche attend dans la file de l'appareil
    const dok = await checklisteRangen();
    lesen([dok]);
    const { props } = await ansichtRendern(dok.id);
    const an = props.empfaenger.filter((p) => p.an);
    const r = await props.onAppSenden(dok.id, an);
    expect(r.gesendet).toBe(2);
    const jetzt = U.lies(DOKUMENTE).find((x) => x.id === dok.id);
    expect(jetzt.ausgabe && jetzt.ausgabe.dateiId, "la pièce est rangée").toMatch(/^dokp-/);
    expect(U.lies("file:" + jetzt.ausgabe.dateiId), "…et elle existe au magasin d'octets").toBeTruthy();
    const cloches = (U.lies(NOTIF) || []).filter((n) => n.typ === "dokument_gesendet");
    expect(cloches.map((n) => n.an).sort()).toEqual(["ma:ma-anna", "ma:ma-berta"]);
    expect(cloches.every((n) => n.dateiId === jetzt.ausgabe.dateiId && n.dokumentId === dok.id)).toBe(true);
    expect(jetzt.zustand).toBe("gesendet");
    const schritt = jetzt.verlauf[jetzt.verlauf.length - 1];
    expect(schritt.grund).toContain("Anna Beispiel");
    expect(schritt.grund).toContain("Berta Beispiel");
  });

  it("⑦ un document à compléter ne part ni par WhatsApp ni par l'app — et le bouton dit pourquoi", async () => {
    const U = welt();
    vi.stubGlobal("navigator", { canShare: () => true, share: async () => {} });
    const dok = await checklisteRangen({ akte: null });
    lesen([dok]);
    const { html, props } = await ansichtRendern(dok.id);
    expect(html).toContain("Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.");
    const vorher = U.version(DOKUMENTE);
    const t = await props.onTeilen(dok.id, {});
    const a = await props.onAppSenden(dok.id, props.empfaenger.filter((p) => p.an));
    expect([t.refus.code, a.refus.code]).toEqual(["pflichtfelder_offen", "pflichtfelder_offen"]);
    expect(a.refus.felder).toContain("AKTE");
    expect(U.version(DOKUMENTE), "rien n'est rangé").toBe(vorher);
    expect(U.lies(NOTIF), "aucune cloche").toBeNull();
    // Télécharger reste possible : la feuille imprime sa liste « à compléter ».
    expect((await props.onHerunterladen(dok.id)).plan).toBeTruthy();
  });

  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 251 — « oui pour tous les profils, continue ».
  //  L'envoi dans l'app a SON domaine, « dokument-senden », ouvert aux
  //  quatorze ; la porte `versenden` ne juge que lui. Le Statistiker n'écrit
  //  pas les documents (« dateien ») : il envoie quand même, et ne range rien
  //  d'autre. La Geschäftsführung peut lui retirer le droit.
  // ------------------------------------------------------------
  it("⑨ un profil sans « dateien » ENVOIE dans l'app — la porte ne juge que « dokument-senden »", async () => {
    const U = welt();
    (await import("../../../data/backendFlag.js"))._readFromFuerBank({});   // 23.12 : la carte est lue ; sans elle, une cloche attend dans la file de l'appareil
    const dok = await checklisteRangen();
    lesen([dok]);
    const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    const { darfSchreiben } = await import("../../../lib/roles.js");
    expect(darfSchreiben("dateien", "statistiker", null), "le Statistiker n'écrit pas les documents").toBe(false);
    const { html, props } = await ansichtRendern(dok.id, { drole: "statistiker" });
    expect(props.darfSenden).toBe(true);
    expect(html).toContain("In der App senden (2)");
    setVerlaufAkteur({ name: "Beispiel Statistik", drole: "statistiker" });
    try {
      const r = await props.onAppSenden(dok.id, props.empfaenger.filter((p) => p.an));
      expect(r.gesendet, JSON.stringify(r.refus || null)).toBe(2);
      expect(U.lies(DOKUMENTE).find((x) => x.id === dok.id).zustand).toBe("gesendet");
    } finally { setVerlaufAkteur(null); }
  });

  it("⑩ la Geschäftsführung retire le droit : le geste disparaît, et la porte refuse AVEC son motif", async () => {
    const U = welt();
    const dok = await checklisteRangen();
    lesen([dok]);
    const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
    const ohne = { "dokument-senden": ["chefin", "teamleiter"] };
    const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
    Q.ansicht = null;
    const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: dok.id },
      data: { weeks: wochen(), stammdaten: STAMMDATEN }, drole: "statistiker", akteur: "Beispiel Statistik",
      schreibRechte: ohne, toast: () => {},
    }));
    expect(Q.ansicht.darfSenden).toBe(false);
    expect(html.includes('data-anker="dokument.app-senden"'), "un geste retiré n'est pas grisé : il n'est pas là").toBe(false);
    setVerlaufAkteur({ name: "Beispiel Statistik", drole: "statistiker" });
    setSchreibRechteAktuell(ohne);
    try {
      const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
      const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
      const vorher = U.version(DOKUMENTE);
      const r = await dokumentAblage.versenden(dok.id, gabaritFuerDokument(dok),
        { empfaenger: [{ name: "Anna Beispiel", an: "ma:ma-anna", maId: "ma-anna" }], von: "Beispiel Statistik" });
      expect(r.refus && r.refus.code).toBe("keine_berechtigung");
      expect(r.refus.grund, "le refus nomme le domaine retiré").toContain("Dokumente in der App senden");
      expect(U.version(DOKUMENTE), "rien n'est écrit").toBe(vorher);
      expect(U.lies(NOTIF), "aucune cloche").toBeNull();
    } finally { setVerlaufAkteur(null); setSchreibRechteAktuell(null); }
  });

  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 252 — « oui ouvre l'envoi à tout le monde ».
  //  Le partage mené à son terme se consignait par `zustand`, donc sous
  //  « dateien » : le Statistiker partageait, et son document restait
  //  « Entwurf ». Il se consigne désormais sous « dokument-senden », comme
  //  l'envoi dans l'app — par la porte `geteilt`.
  // ------------------------------------------------------------
  it("⑫ le partage du Statistiker se CONSIGNE : le document passe « gesendet », le chemin au Verlauf", async () => {
    const U = welt();
    vi.stubGlobal("navigator", { canShare: () => true, share: async () => {} });
    const dok = await checklisteRangen();
    lesen([dok]);
    const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    const { props } = await ansichtRendern(dok.id, { drole: "statistiker" });
    setVerlaufAkteur({ name: "Beispiel Statistik", drole: "statistiker" });
    try {
      const r = await props.onTeilen(dok.id, {});
      expect(r.art).toBe("geteilt");
      const jetzt = U.lies(DOKUMENTE).find((x) => x.id === dok.id);
      expect(jetzt.zustand, "le partage d'un profil sans « dateien » se consigne").toBe("gesendet");
      // 01.10.2026 . décision 21-57 n°28 . Le motif nomme désormais ce que l app
      // NE SAIT PAS : le destinataire. Il disait « über die Teilen-Funktion des
      // Geräts geteilt », ce qui est vrai et muet sur le point qui compte. Ce
      // cas garde la trace et sa nouvelle teneur, pas l ancienne formule.
      expect(jetzt.verlauf[jetzt.verlauf.length - 1].grund)
        .toBe("Über einen externen Kanal geteilt — Empfänger der App nicht bekannt");
    } finally { setVerlaufAkteur(null); }
  });

  it("⑬ le droit retiré par la GF : le partage part encore (il n'écrit rien), mais ne se consigne pas", async () => {
    const U = welt();
    vi.stubGlobal("navigator", { canShare: () => true, share: async () => {} });
    const dok = await checklisteRangen();
    lesen([dok]);
    const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
    const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
    const ohne = { "dokument-senden": ["chefin", "teamleiter"] };
    const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
    Q.ansicht = null;
    renderToStaticMarkup(createElement(PhaseCSchirme, {
      ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: dok.id },
      data: { weeks: wochen(), stammdaten: STAMMDATEN }, drole: "statistiker", akteur: "Beispiel Statistik",
      schreibRechte: ohne, toast: () => {},
    }));
    setVerlaufAkteur({ name: "Beispiel Statistik", drole: "statistiker" });
    setSchreibRechteAktuell(ohne);
    try {
      const vorher = U.version(DOKUMENTE);
      expect((await Q.ansicht.onTeilen(dok.id, {})).art).toBe("geteilt");
      expect(U.version(DOKUMENTE), "sans le droit d'envoyer, rien ne se consigne").toBe(vorher);
      // …et la porte elle-même refuse AVEC le domaine nommé, si on l'appelle.
      const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
      const r = await dokumentAblage.geteilt(dok.id, { von: "Beispiel Statistik" });
      expect(r.refus.code).toBe("keine_berechtigung");
      expect(r.refus.grund).toContain("Dokumente in der App senden");
    } finally { setVerlaufAkteur(null); setSchreibRechteAktuell(null); }
  });

  it("⑪ la porte refuse aussi sans personne à qui envoyer, et le dit", async () => {
    welt();
    const dok = await checklisteRangen();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
    const r = await dokumentAblage.versenden(dok.id, gabaritFuerDokument(dok),
      { empfaenger: [{ name: "Cem Beispiel", an: null }] });
    expect(r.refus.code).toBe("keine_empfaenger");
    expect(r.refus.text).toBe("Keine Person mit Zugang zur App ausgewählt.");
  });

  it("⑧ un modèle inconnu : le panneau le DIT, au lieu de se peindre vide", async () => {
    welt();
    lesen([{ id: "dok-x", vorlage: "unbekannt-xyz", version: 1, zustand: "Entwurf" }]);
    const { html, props } = await ansichtRendern("dok-x");
    expect(props, "aucune Dokument-Ansicht sans gabarit").toBeNull();
    expect(html).toContain("Für dieses Dokument ist keine Vorlage hinterlegt.");
  });
});
