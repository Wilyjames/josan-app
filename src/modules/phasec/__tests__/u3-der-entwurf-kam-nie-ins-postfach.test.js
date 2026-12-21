// ============================================================
//  U3 · 29.09.2026 — LE BROUILLON N'ARRIVAIT JAMAIS AU POSTFACH.
//
//  LE FAIT, mesuré sur 49bfc2b6. Trois défauts d'intégration autour du
//  second geste de la Checkliste de la phase C :
//    ① « Entwurf in das Baustellen-Postfach legen » n'avait aucun fil :
//      PhaseCSchirme ne passait pas `onEntwurfSpeichern`, et le bouton
//      n'existait jamais à l'écran ;
//    ② la Checkliste recevait TOUS les documents de la maison comme chaîne de
//      ses versions : elle listait les pièces des autres chantiers, et son
//      bouton disait « Neue Version » dès qu'un document existait ailleurs ;
//    ③ un clic sur une version passait le document ENTIER là où la porte de
//      la phase C attend un id : « [object Object] », puis « Dieses Dokument
//      gibt es nicht mehr ».
//  Et aucune porte ne tenait la règle « une Checkliste par Baustelle »
//  (Wortlaut 235) : `entwurfAnlegen` ouvre une chaîne neuve à chaque appel.
//
//  LE CORRECTIF (Wortlaut 244, « fais le câblage »). `dokumentAblage.
//  nachfuehren` tient la pièce unique du dossier : posée si elle manque,
//  inchangée si le plan n'a pas bougé, version neuve reliée sinon. L'hôte
//  passe le geste sous le droit « dateien », la chaîne de CETTE Checkliste
//  seule, et l'id du document à ouvrir.
//
//  DEUX ÉTAGES.
//    UNITÉ  — la porte contre un serveur versionné (le VRAI storage.js),
//             puis l'hôte rendu par react-dom/server : la chaîne passée,
//             l'ouverture d'une version, le droit du geste.
//    CHAÎNE — le geste joué comme un clic : la vraie Checkliste calcule son
//             brouillon, l'hôte le dépose, la relecture montre « Version 1 »
//             et le bouton « Neue Version » ; puis la porte des AKTE ouvre le
//             dossier, et le dépôt suivant relie une version qui porte le
//             numéro.
//
//  DONNÉES INVENTÉES : « Beispielbaustelle », « Musterkunde », 2099.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), checkliste: null }));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../projekte/components/Checkliste.jsx", async (orig) => {
  const echt = await orig();
  const react = await import("react");
  return { default: (props) => { Q.checkliste = props; return react.createElement(echt.default, props); } };
});
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

await import("../PhaseCSchirme.jsx");
vi.resetModules();

const DOKUMENTE = "state:dokumente";
const AKTEN = "state:akten";
const CARNET = "state:dokumentationen";
const JAHR = String(new Date().getFullYear());
const VORLAGE = "baustellen-checkliste";
const ENTWURF_KNOPF = "Entwurf in das Baustellen-Postfach legen";
const VERSION_KNOPF = "Neue Version aus dem aktuellen Plan erzeugen";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function wochen() {
  const b = emptyBlock();
  b.titles[0] = "Beispielbaustelle";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "Musterkunde", anr: "A-9999" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const KEY = "05.01-11.01.99|0";

function lesen({ akten = null, carnet = null, dokumente = [] } = {}) {
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(["akten", "raw"]), akten);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), carnet);
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), dokumente);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// 20.11.2026 · hotfix 2 (OUI M3 56t2, OK CTRL c18m) : l'attente se mesure à l'HORLOGE (≤ 5 s), plus en
// 400 tours de pause(1) — sous une suite chargée, 400 tours ne suffisaient plus à un geste qui prend 0,2 s seul.
// Ce n'est pas une borne : le banc vérifie un comportement (quels toasts, combien de dossiers), pas une durée ;
// mêmes conditions, mêmes expect, mêmes textes. La condition atteinte, on n'attend pas une milliseconde de plus.
const warteBis = async (bedingung, ms = 5000) => {
  const bis = Date.now() + ms;
  while (!bedingung() && Date.now() < bis) await pause(1);
  return bedingung();
};
const ohneKommentare = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

/** LE MAGASIN, tel que supabase.js le sert : CAS quand l'attente est
 *  lisible, upsert sinon ; `verweigertAuf` : la RLS qui dit non. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { verweigertAuf: new Set() };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => lager.set(k, String(v)),
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value, erwartung) {
        if (zustand.verweigertAuf.has(key)) {
          const v = new Error("permission denied for table app_state"); v.status = 403; v.code = "42501"; throw v;
        }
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
  return {
    tisch, zustand,
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    version: (key) => { const r = tisch.get(key); return r ? r.version : 0; },
    spuren: (aktion) => {
      const r = tisch.get("state:eventlog");
      return (r ? JSON.parse(r.value) : []).filter((e) => e.aktion === aktion);
    },
  };
}

async function checklisteRendern({ drole = "chefin", toast = () => {} } = {}) {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  Q.checkliste = null;
  const html = renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: KEY },
    data: { weeks: wochen() }, drole, akteur: "Beispiel Chefin", schreibRechte: null, toast,
  }));
  return { html, props: Q.checkliste };
}

/** Le brouillon que la VRAIE Checkliste calcule et passe à son geste. */
async function entwurfVon(gruppe, akte = null) {
  const { postfachDerGruppe, checklisteEntwurf } = await import("../../../lib/checkliste.js");
  return checklisteEntwurf(postfachDerGruppe(wochen(), gruppe), { akte });
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); Q.antworten.clear(); Q.checkliste = null; });

describe("UNITÉ · la pièce unique du dossier (dokumentAblage.nachfuehren)", () => {
  it("① posée si elle manque, inchangée si rien ne bouge, version neuve reliée quand le numéro d'AKTE arrive", async () => {
    const U = welt();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const { gruppeAusBaustelleKey } = await import("../gruppe.js");
    const g = gruppeAusBaustelleKey(wochen(), KEY);
    const e1 = await entwurfVon(g);
    const a = await dokumentAblage.nachfuehren({ ...e1, baustellen: [KEY], von: "Beispiel Chefin" });
    expect([a.art, a.dokument.version, a.dokument.vorlage, a.dokument.baustelle, a.dokument.akte])
      .toEqual(["angelegt", 1, VORLAGE, KEY, null]);
    const vorher = U.version(DOKUMENTE);
    const b = await dokumentAblage.nachfuehren({ ...e1, baustellen: [KEY], von: "Beispiel Chefin" });
    expect(b.art).toBe("unveraendert");
    expect(U.version(DOKUMENTE), "rien n'est écrit").toBe(vorher);
    // Le dossier a maintenant son numéro : la chaîne se retrouve par la clé
    // du Kasten, et la version neuve porte le numéro.
    const nummer = `AKTE-${JAHR}-0001`;
    const c = await dokumentAblage.nachfuehren({ ...(await entwurfVon(g, nummer)), baustellen: [KEY], von: "Beispiel Chefin" });
    expect([c.art, c.dokument.version, c.dokument.akte]).toEqual(["neue_version", 2, nummer]);
    const alle = U.lies(DOKUMENTE);
    expect(alle).toHaveLength(2);
    expect(new Set(alle.map((d) => d.wurzel || d.id)).size, "UNE chaîne").toBe(1);
    // La porte trace sans attendre sa trace (dokumentSpur, comme ses voisines) :
    // on l'attend ici, puis on la compte.
    await warteBis(() => U.spuren("ausgangsdokument_version").length > 0);
    expect(U.spuren("ausgangsdokument_erzeugt")).toHaveLength(1);
    expect(U.spuren("ausgangsdokument_version")).toHaveLength(1);
  });

  it("② deux appels au même instant ne posent jamais deux chaînes", async () => {
    const U = welt();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const { gruppeAusBaustelleKey } = await import("../gruppe.js");
    const e1 = await entwurfVon(gruppeAusBaustelleKey(wochen(), KEY));
    const [x, y] = await Promise.all([
      dokumentAblage.nachfuehren({ ...e1, baustellen: [KEY] }),
      dokumentAblage.nachfuehren({ ...e1, baustellen: [KEY] }),
    ]);
    expect([x.art, y.art].sort()).toEqual(["angelegt", "unveraendert"]);
    expect(U.lies(DOKUMENTE)).toHaveLength(1);
  });

  it("③ sans modèle, la porte refuse avec son motif et n'écrit rien", async () => {
    const U = welt();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const r = await dokumentAblage.nachfuehren({ baustelle: KEY });
    expect(r.refus && r.refus.code).toBe("kein_feldname");
    expect(String(r.refus.text).length).toBeGreaterThan(0);
    expect(U.lies(DOKUMENTE)).toBeNull();
  });
});

describe("UNITÉ · l'hôte passe à la Checkliste SA chaîne, son geste et l'id à ouvrir", () => {
  it("④ la chaîne est celle de CETTE Checkliste : ni les pièces d'un autre chantier, ni la Kontrolle du même, ni une autre A-Nummer", async () => {
    // Wortlaut 246 : une Checkliste par A-NUMMER. Le Kasten est le même, l'AKTE
    // aussi peut l'être — c'est l'A-Nummer qui dit à quelle chaîne une pièce
    // appartient, et une pièce sans A-Nummer n'appartient à aucune.
    const eigene = { id: "dok-a", vorlage: VORLAGE, baustelle: KEY, anr: "A-9999", version: 1, zustand: "Entwurf" };
    const andere = { id: "dok-b", vorlage: VORLAGE, baustelle: "05.01-11.01.99|3", anr: "A-9999", version: 1, zustand: "Entwurf" };
    const kontrolle = { id: "dok-c", vorlage: "baustellenkontrolle", baustelle: KEY, anr: "A-9999", version: 1, zustand: "Entwurf" };
    const andereAnr = { id: "dok-d", vorlage: VORLAGE, baustelle: KEY, anr: "A-8888", version: 1, zustand: "Entwurf" };
    const ohneAnr = { id: "dok-e", vorlage: VORLAGE, baustelle: KEY, version: 1, zustand: "Entwurf" };
    lesen({ dokumente: [andere, kontrolle, andereAnr, ohneAnr, eigene] });
    const { props, html } = await checklisteRendern({ drole: "chefin" });
    expect(props.dokumente.map((d) => d.id)).toEqual(["dok-a"]);
    expect(props.gruppe.nurAnr, "la Checkliste est celle de l'A-Nummer du Kasten").toBe("A-9999");
    expect(html, "la chaîne existe : le geste dit « nouvelle version »").toContain(VERSION_KNOPF);
    lesen({ dokumente: [andere, kontrolle, andereAnr, ohneAnr] });
    const leer = await checklisteRendern({ drole: "chefin" });
    expect(leer.props.dokumente).toEqual([]);
    expect(leer.html, "aucune pièce de ce dossier : le geste dépose le premier brouillon").toContain(ENTWURF_KNOPF);
  });

  it("⑤ un clic sur une version ouvre CE document, par son id", async () => {
    lesen({ dokumente: [{ id: "dok-a", vorlage: VORLAGE, baustelle: KEY, anr: "A-9999", version: 1, zustand: "Entwurf" }] });
    const { props } = await checklisteRendern({ drole: "chefin" });
    const phasec = await import("../../../lib/phasec.js");
    const gesehen = [];
    phasec.phaseCHostSetzen((ziel) => gesehen.push(ziel));
    props.onDokumentOeffnen(props.dokumente[0]);
    phasec.phaseCZuruecksetzen();
    expect(gesehen.map((z) => [z.schirm, z.dokumentId])).toEqual([[PHASEC_SCHIRME.DOKUMENT, "dok-a"]]);
  });

  it("⑥ le dépôt est offert à qui écrit les documents, et à lui seul", async () => {
    lesen();
    expect(typeof (await checklisteRendern({ drole: "chefin" })).props.onEntwurfSpeichern).toBe("function");
    expect(typeof (await checklisteRendern({ drole: "einsatzleiter" })).props.onEntwurfSpeichern).toBe("function");
    expect((await checklisteRendern({ drole: "projektmanager" })).props.onEntwurfSpeichern).toBeUndefined();
  });
});

describe("CHAÎNE · le geste joué comme un clic, jusqu'à la version qui porte le numéro", () => {
  it("⑦ le premier dépôt pose la Checkliste au Postfach ; la relecture montre « Version 1 » et le bouton « Neue Version »", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    props.onEntwurfSpeichern(await entwurfVon(props.gruppe), null);
    expect(await warteBis(() => toast.mock.calls.length > 0)).toBe(true);
    expect(toast.mock.calls[0]).toEqual(["Checkliste im Baustellen-Postfach abgelegt.", undefined]);
    const alle = U.lies(DOKUMENTE);
    expect(alle.map((d) => [d.vorlage, d.baustelle, d.version])).toEqual([[VORLAGE, KEY, 1]]);
    lesen({ dokumente: alle });
    const danach = await checklisteRendern({ drole: "chefin", toast });
    expect(danach.html).toContain("Version 1");
    expect(danach.html).toContain(VERSION_KNOPF);
    expect(danach.html).not.toContain(ENTWURF_KNOPF);
  });

  it("⑧ un second dépôt sans changement du plan n'écrit rien, et le dit", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    const e = await entwurfVon(props.gruppe);
    props.onEntwurfSpeichern(e, null);
    expect(await warteBis(() => toast.mock.calls.length > 0)).toBe(true);
    const vorher = U.version(DOKUMENTE);
    props.onEntwurfSpeichern(e, null);
    expect(await warteBis(() => toast.mock.calls.length > 1)).toBe(true);
    expect(toast.mock.calls[1][0]).toBe("Keine Änderung seit der letzten Version — nichts neu erzeugt.");
    expect(U.version(DOKUMENTE)).toBe(vorher);
  });

  it("⑨ la porte des AKTE ouvre le dossier ; le dépôt suivant relie la version 2, qui porte le numéro, dans la même chaîne", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    props.onEntwurfSpeichern(await entwurfVon(props.gruppe), null);
    expect(await warteBis(() => toast.mock.calls.length > 0)).toBe(true);
    props.onAkteAnlegen(props.gruppe);
    expect(await warteBis(() => toast.mock.calls.length > 1)).toBe(true);
    const nummer = `AKTE-${JAHR}-0001`;
    expect(toast.mock.calls[1][0]).toBe(`Akte angelegt: ${nummer}`);
    // La Checkliste se relit : son brouillon porte maintenant le numéro.
    lesen({ akten: U.lies(AKTEN), carnet: U.lies(CARNET), dokumente: U.lies(DOKUMENTE) });
    const neu = await checklisteRendern({ drole: "chefin", toast });
    const { akteSchluessel } = await import("../../../lib/akte.js");
    expect(U.lies(AKTEN).eintraege[0].schluessel).toEqual(akteSchluessel(neu.props.gruppe));
    neu.props.onEntwurfSpeichern(await entwurfVon(neu.props.gruppe, nummer), { nummer });
    expect(await warteBis(() => toast.mock.calls.length > 2)).toBe(true);
    expect(toast.mock.calls[2][0]).toBe("Neue Version der Checkliste angelegt: Version 2");
    const alle = U.lies(DOKUMENTE);
    expect(alle.map((d) => [d.version, d.akte])).toEqual([[1, null], [2, nummer]]);
    expect(new Set(alle.map((d) => d.wurzel || d.id)).size, "une seule Checkliste pour ce chantier").toBe(1);
  });

  it("⑩ un double clic ne pose qu'un brouillon ; un refus du serveur se dit, et le geste se rejoue", async () => {
    const U = welt();
    lesen();
    const toast = vi.fn();
    const { props } = await checklisteRendern({ drole: "chefin", toast });
    const e = await entwurfVon(props.gruppe);
    U.zustand.verweigertAuf.add(DOKUMENTE);
    props.onEntwurfSpeichern(e, null);
    expect(await warteBis(() => toast.mock.calls.length > 0)).toBe(true);
    expect(toast.mock.calls[0][1]).toBe("err");
    expect(U.lies(DOKUMENTE)).toBeNull();
    U.zustand.verweigertAuf.clear();
    props.onEntwurfSpeichern(e, null);
    props.onEntwurfSpeichern(e, null);
    expect(await warteBis(() => toast.mock.calls.length > 1)).toBe(true);
    await pause(30);
    expect(toast.mock.calls.slice(1).map((c) => c[0])).toEqual(["Checkliste im Baustellen-Postfach abgelegt."]);
    expect(U.lies(DOKUMENTE)).toHaveLength(1);
  });

  it("⑪ SOURCE — l'hôte passe la chaîne et non tous les documents, le geste sous « dateien », l'id du document ; la porte n'appelle aucune autre méthode d'elle-même", () => {
    const hote = ohneKommentare(readFileSync(new URL("../PhaseCSchirme.jsx", import.meta.url), "utf8"));
    const checkliste = hote.slice(hote.indexOf("<Checkliste"), hote.indexOf("/>", hote.indexOf("<Checkliste")));
    expect(checkliste).toMatch(/dokumente=\{checklistenKette\}/);
    expect(checkliste).not.toMatch(/dokumente=\{alleDok\}/);
    expect(checkliste).toMatch(/onEntwurfSpeichern=\{kannEntwurfLegen \? entwurfLegen : undefined\}/);
    expect(checkliste).toMatch(/dokumentId: d && typeof d === "object" \? d\.id : d/);
    expect(hote).toMatch(/const kannEntwurfLegen = kannSchreiben;/);
    const ablage = ohneKommentare(readFileSync(new URL("../../../lib/dokument/ablage.js", import.meta.url), "utf8"));
    const start = ablage.indexOf("async nachfuehren(");
    const koerper = ablage.slice(start, ablage.indexOf("\n  },", start));
    expect(start).toBeGreaterThan(0);
    expect(koerper, "une méthode de la même porte attendrait la file qu'elle tient").not.toMatch(/\b(?:this|dokumentAblage)\.\w+\(/);
  });
});
