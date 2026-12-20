// ============================================================
//  TAGESBERICHT · TB-4 — LE PARCOURS COMPLET (banc de bout en bout, démo locale, aucun réseau).
//
//  Les composants RÉELS du module, la porte RÉELLE (repository.js) en mode démo, le magasin de démo RÉEL
//  (demo.js) ; seuls la coque et ses bords sont des doubles : la bande du Ressort (gemeinsam/enteteModell.js),
//  la liste des comptes (dispoteam/kontenLeser.js), la boîte frage(), le client Supabase (jamais appelé).
//  Le dépôt n'a ni jsdom ni @testing-library (node_modules est partagé : on n'installe rien). Deux moteurs, donc :
//   · RENDU (react-dom/server) avec les VRAIS hooks.js et le VRAI client TanStack de l'app : `ssr()` rend, lit le
//     cache, fait tourner chaque requête en attente par sa propre queryFn (la porte, le magasin), puis rend de
//     nouveau — l'écran tel qu'il est une fois ses lectures arrivées ;
//   · GESTES (moteur miniHooks du dépôt, comme tag-editor/schnell-ansicht) : la frappe, la pause, l'envoi, la
//     relecture. hooks.js y est doublé au plus mince (une lecture = un appel à la porte, relue après chaque
//     écriture acceptée ou 40001, comme TanStack) : la porte et le magasin restent les vrais. Les hooks des étapes
//     le sont de même : B (useDialog, usePunkteOffen, useDialogAktion → dialogRepository.js), E (useZiele,
//     useZieleJauge, useZieleSchreiben → zieleRepository) ;
//
//  TOUTES LES CLÉS DU MODULE ENSEMBLE : modul, erinnerung, datenschutz, schnell, lernen (obligatoires) ; et, SANS
//  les rendre obligatoires, vertretung, vorrat, dialog, ziele, auftrag, ablauf, vorschlag, josan, diktat,
//  zielgespraech : une clé est « présente » si schalter.js exporte sa constante "tagesbericht:<clé>" ou si sa fiche
//  docs/schalter/tagesbericht-<clé>.md existe ; présente, elle est allumée avec les autres et ses écrans (nouveaux
//  onglets de Mein/Team, lus dans le rendu) passent par les mêmes invariants. Le banc se rejoue à chaque
//  intégration sans réécriture.
//
//   ① la semaine de la personne de démo (Anna) : Tag ×5 (statut, heures, trois champs, pause → envoi), relecture
//     (KW, Tag, magasin), conflit 40001 de la démo ET PT409 du serveur réel sans perte de frappe, saisie éclair ;
//   ② côté GF : Team-Cockpit, Kalender, Lesen (une seule barre, un seul en-tête), Stamm + aperçu ;
//   ③ Vorschläge G3 (GF) ; ④ rappels, onglet Stand ; ⑤ Datenschutzhinweis + « Meine Daten » (Auskunft) ;
//   ⑥ aucun « undefined », « NaN », « Invalid Date », « [object Object] » dans le texte ni dans les aria-* / id ;
//   ⑦ console propre (aucun console.error ni warning React, « unique key » compris) ;
//   ⑧ aucune collision de styles (src/styles/tagesbericht.js) : aucun sélecteur .tb-* défini dans deux sections
//     d'étapes différentes, sections numérotées sans doublon, la §17 dernière ;
//   ⑨ toutes clés AUS = le rendu de la Stufe A (34f37f969b) AU BIT PRÈS (empreintes : parcours-referenz.json).
//  Témoins positifs pour chaque négatif (le détecteur trouve ce qu'il doit trouver).
//
//  REJOUER SUR UNE AUTRE TÊTE : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/parcours-complet.test.jsx`.
//  REGÉNÉRER LA RÉFÉRENCE ⑨ (seulement si la base de référence change, décision du propriétaire) : exporter la
//  base (`git archive <sha> | tar -x -C <dir>`, lier node_modules), y copier ce fichier, puis dans <dir> :
//    PARCOURS_WELT=<ce worktree>/src/modules/tagesbericht/demo.js PARCOURS_REFERENZ_SCHREIBEN=<ce worktree>/src/modules/tagesbericht/__tests__/parcours-referenz.json \
//    TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/parcours-complet.test.jsx
//  (PARCOURS_WELT : le MÊME monde de démo des deux côtés, sinon on comparerait deux mondes et non deux rendus.)
//  Données inventées (personnes de démo de demo.js). Aucune paie, aucun réseau, aucun uuid réel.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const W = vi.hoisted(() => ({ demo: true, band: new Set(), meldungen: [], frage: async () => true, rpc: null }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), get DEMO() { return W.demo; } }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: (v) => W.band.has(v),
  useModulBandMelden: (v, d) => { W.meldungen.push([v, d]); },
}));
vi.mock("../../dispoteam/kontenLeser.js", () => ({
  dispoKontenLesen: async () => {
    const { DEMO_KONTEN } = await import("../demo.js");
    return { konten: DEMO_KONTEN.map((k) => ({ id: k.profil_id, email: k.email, name: k.name })), grund: "demo" };
  },
}));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => W.frage(...a) }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    rpc: (...a) => (W.rpc ? W.rpc(...a) : Promise.reject(new Error("Parcours : aucun réseau"))),
  },
}));
// ⑨ : le monde de démo peut venir d'un autre arbre (PARCOURS_WELT), pour comparer deux RENDUS sur le même monde.
// C1-c (intégration TB.2) : « Als Aufgabe » du Wochenvorrat passe par useKoordination (koordination/hooks.js) ; ici
// une porte muette (aucune tâche, l'écriture rend ok) : le parcours ne teste pas la file des Aufgaben.
vi.mock("../../koordination/hooks.js", () => ({ useKoordination: () => ({ gelesen: true, todos: [], todoSpeichern: async () => ({ ok: true }) }) }));
vi.mock("../demo.js", async (orig) => (process.env.PARCOURS_WELT ? await import(/* @vite-ignore */ process.env.PARCOURS_WELT) : await orig()));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import * as SCHALTER from "../schalter.js";
import { queryClient } from "../../../data/queryClient.js";
import { _demoZuruecksetzen } from "../demo.js";
import * as REPO from "../repository.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

// ---------------------------------------------------------------- le monde
const WURZEL = process.cwd();
const HIER = path.dirname(fileURLToPath(import.meta.url));
const REFERENZ_DATEI = path.join(HIER, "parcours-referenz.json");
const REFERENZ_SCHREIBEN = process.env.PARCOURS_REFERENZ_SCHREIBEN || "";
const REFERENZ_BASIS = "34f37f969b";
/** Vendredi 27.11.2026, 15:00 à Berlin : la semaine du lundi 23 au vendredi 27 est saisissable (aucun jour futur). */
const JETZT = new Date("2026-11-27T14:00:00Z");
const HEUTE = "2026-11-27";
const WOCHE = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"];

const PFLICHT = ["modul", "erinnerung", "datenschutz", "schnell", "lernen"];
const OPTIONAL = ["vertretung", "vorrat", "dialog", "ziele", "auftrag", "ablauf", "vorschlag", "josan", "diktat", "zielgespraech"];
const schluessel = (k) => "tagesbericht:" + k;
const gross = (k) => k[0].toUpperCase() + k.slice(1);
/** Une clé facultative est présente sur cette base : sa constante est exportée par schalter.js, ou sa fiche existe. */
const vorhanden = (k) => Object.values(SCHALTER).includes(schluessel(k))
  || fs.existsSync(path.join(WURZEL, "docs", "schalter", `tagesbericht-${k}.md`));
const OPTIONAL_DA = OPTIONAL.filter(vorhanden);
/** La fonction « …An() » d'une clé, si schalter.js l'exporte (tagesberichtDatenschutzAn, …). */
const anFunktion = (k) => (typeof SCHALTER[`tagesbericht${gross(k)}An`] === "function" ? SCHALTER[`tagesbericht${gross(k)}An`] : null);
const karteAus = (liste) => Object.fromEntries(liste.map((k) => [schluessel(k), "an"]));
const ALLE_AN = karteAus([...PFLICHT, ...OPTIONAL_DA]);
const karte = (k) => schalterLeserSetzen(k == null ? null : () => k);

const sha = (x) => createHash("sha256").update(x).digest("hex");
/** A+2b r4 (concept v7) : la clé datenschutz ne s'allume qu'Angaben Art. 13 complètes — le monde des témoins « clé an »
 *  les remplit d'abord (inventées, comme hinweis-angaben.test.jsx), par la porte de la démo (leitung). */
const ANGABEN_VOLL = Object.freeze({
  verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt", kontakt: "datenschutz@beispiel.invalid",
  auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
  rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026", freigabe: "Die Geschäftsführung", freigabe_am: "2026-11-24",
});
async function angabenVoll(repo) {
  const r = await repo.hinweisAngabenSchreiben({ felder: { ...ANGABEN_VOLL }, version: 0 });
  expect(r && r.vollstaendig, JSON.stringify(r)).toBe(true);
}
/** Un uuid v4 (les profils de démo en sont) : jamais à l'écran. */
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-/;
/** `liste` contient `teile` dans cet ordre (d'autres onglets, ceux d'une clé facultative, peuvent s'intercaler). */
const inOrdnung = (liste, teile) => { let i = 0; for (const x of liste) if (x === teile[i]) i += 1; return i === teile.length; };
const TEAM_REITER = ["cockpit", "kalender", "lesen", "stamm", "stand", "vorschlaege"];
const REFERENZ_MODUS = !!REFERENZ_SCHREIBEN;

// ---------------------------------------------------------------- les détecteurs (⑥, ⑦) et leurs témoins
const VERBOTEN = /undefined|NaN|Invalid Date|\[object Object\]/;
const entitaeten = (s) => s.replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** ⑥ sur un rendu HTML : le texte (hors balises) et les attributs aria-* / id / for. → [« où : extrait »] */
export function htmlBefunde(html) {
  const raus = [];
  const text = entitaeten(String(html).replace(/<[^>]*>/g, " "));
  for (const m of text.matchAll(/undefined|NaN|Invalid Date|\[object Object\]/g)) raus.push(`texte : …${text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, " ")}…`);
  for (const m of String(html).matchAll(/\s(aria-[a-z-]+|id|for)="([^"]*)"/g)) if (VERBOTEN.test(entitaeten(m[2]))) raus.push(`${m[1]}="${m[2]}"`);
  return raus;
}
/** ⑥ sur un arbre du moteur miniHooks : même règle (texte, aria-*, id, htmlFor). */
function baumBefunde(baum) {
  const raus = [];
  const geh = (n) => {
    if (Array.isArray(n)) return n.forEach(geh);
    if (n == null || n === false || n === true) return;
    if (typeof n !== "object") { if (VERBOTEN.test(String(n))) raus.push(`texte : ${String(n).slice(0, 60)}`); return; }
    for (const [k, v] of Object.entries(n.props || {})) {
      if ((/^aria-/.test(k) || k === "id" || k === "htmlFor") && v != null && VERBOTEN.test(String(v))) raus.push(`${k}="${v}"`);
    }
    (n.kinder || []).forEach(geh);
  };
  geh(baum);
  return raus;
}

let KONSOLE = [];
const MELDUNG = (a) => a.map((x) => (x instanceof Error ? x.message : typeof x === "string" ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })())).join(" ");
function konsoleAbhoeren() {
  KONSOLE = [];
  for (const art of ["error", "warn"]) vi.spyOn(console, art).mockImplementation((...a) => { KONSOLE.push(`console.${art} : ${MELDUNG(a).slice(0, 300)}`); });
}

// ---------------------------------------------------------------- le rendu avec les vrais hooks (TanStack)
/** Rend, puis fait tourner chaque lecture en attente (sa propre queryFn : la porte, le magasin), puis rend de nouveau. */
async function ssr(element) {
  let html = "";
  for (let tour = 0; tour < 8; tour++) {
    html = renderToStaticMarkup(element);
    const offen = queryClient.getQueryCache().getAll().filter((q) => q.state.data === undefined && q.state.status !== "error"
      && q.state.fetchStatus === "idle" && q.options.enabled !== false && typeof q.options.queryFn === "function");
    if (!offen.length) return html;
    await Promise.all(offen.map((q) => q.fetch().catch(() => {})));
  }
  return html;
}
/** Un monde neuf : le magasin d'origine, aucune décision G3, le cache vide, la bande et les annonces à zéro. */
function neuerWelt() {
  _demoZuruecksetzen();
  if (typeof REPO._demoLernenZuruecksetzen === "function") REPO._demoLernenZuruecksetzen();
  queryClient.clear();
  W.band = new Set(); W.meldungen = []; W.demo = true; W.rpc = null;
}

/** Les écrans d'hier (Stufe A) : Mein (quatre vues, deux jours), la lecture d'une autre personne, Team (cinq onglets). */
const BEN = "7b000000-0000-4000-8000-00000000a002";
const MEIN_FAELLE = [
  ["mein jahr", { ansicht: "jahr" }], ["mein monat", { ansicht: "monat" }], ["mein kw", { ansicht: "kw" }],
  ["mein tag heute", { ansicht: "tag" }], ["mein tag mittwoch", { ansicht: "tag", datum: "2026-11-25" }],
  ["mein lesen ben", { profil: BEN, nurLesen: true, nameAnzeige: "Ben Bauer", bandMelden: false, ansicht: "monat" }],
];
const TEAM_HIER = ["cockpit", "kalender", "lesen", "stamm", "stand"];
async function referenzRendern(mitBand) {
  const out = {};
  for (const [name, p] of MEIN_FAELLE) {
    neuerWelt(); if (mitBand) W.band.add("tagesbericht");
    out[`${name}${mitBand ? " · bande" : ""}`] = await ssr(<MeinTagesbericht heute={HEUTE} {...p} />);
  }
  for (const r of TEAM_HIER) {
    neuerWelt(); if (mitBand) W.band.add("tagesberichte_team");
    out[`team ${r}${mitBand ? " · bande" : ""}`] = await ssr(<TagesberichteTeam heute={HEUTE} start={r} />);
  }
  return out;
}
const AUS_KARTEN = [["sans carte", null], ["module seul", { [schluessel("modul")]: "an" }],
  ["module + erinnerung", { [schluessel("modul")]: "an", [schluessel("erinnerung")]: "an" }]];

// ================================================================ ⑨ (et le mode « écrire la référence »)
/** L'useId de React (« _R_d_ ») ramené à un jeton : l'empreinte « à l'id près ». */
const ohneId = (h) => h.replace(/_R_[0-9a-zA-Z]+_/g, "_R_x_");
/** Les écarts NOMMÉS à la Stufe A, voulus par le propriétaire hors clé : l'empreinte au commit du correctif. */
const ANGENOMMEN = Object.freeze({
  "module + erinnerung · team stand": { commit: "f41a6d0929", sha: "47f7ad721d8115dcff1a0e4cc478150bd18798f5f18058b8e8aaec66555ac52a",
    grund: "FIX5 C1 : « Zuletzt erinnert » montre le seul jour de Berlin, plus jamais l'heure" },
  "module + erinnerung · team stand · bande": { commit: "f41a6d0929", sha: "4fb26674e489f8a4502dda4686a5ca2a7822ae2887b3a996f8337d3e7e8195e9",
    grund: "FIX5 C1 (bande allumée)" },
  // FIX8 (65df996b10, intégration D de TB.2, bus zn3z) : le Stamm n'a plus d'en-tête tb-kopf propre (la bande du Ressort
  // porte le titre) ; la région garde son nom accessible. Empreintes mesurées sur tb2/int après B+E.
  "sans carte · team stamm": { commit: "65df996b10", sha: "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
  "sans carte · team stamm · bande": { commit: "65df996b10", sha: "733b0eddc6b46edaba173bf64753fd2be9f32c9a4fcfe276024717248949b400",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
  "module seul · team stamm": { commit: "65df996b10", sha: "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
  "module seul · team stamm · bande": { commit: "65df996b10", sha: "733b0eddc6b46edaba173bf64753fd2be9f32c9a4fcfe276024717248949b400",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
  "module + erinnerung · team stamm": { commit: "65df996b10", sha: "1fe24eeb630d193f22f95e6e775ea21faf56aa5320e62ebdc59bd7f1abc8e66d",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
  "module + erinnerung · team stamm · bande": { commit: "65df996b10", sha: "733b0eddc6b46edaba173bf64753fd2be9f32c9a4fcfe276024717248949b400",
    grund: "FIX8 : plus de h2 tb-kopf au Stamm (section aria-label)" },
});
/** Les écrans de l'onglet Tag de « Mein Tagesbericht » : voir le défaut D1 plus bas. */
const istTagFall = (n) => /^mein tag /.test(n);

describe("⑨ toutes clés AUS = la Stufe A au bit près", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); konsoleAbhoeren(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); karte(null); neuerWelt(); });

  it.runIf(REFERENZ_MODUS)("écrire la référence (mode PARCOURS_REFERENZ_SCHREIBEN)", async () => {
    const ref = { basis: process.env.PARCOURS_REFERENZ_BASIS || REFERENZ_BASIS, jetzt: JETZT.toISOString(), faelle: {}, ohneId: {} };
    const roh = {};
    for (const [kname, k] of AUS_KARTEN) {
      karte(k);
      for (const band of [false, true]) {
        for (const [n, h] of Object.entries(await referenzRendern(band))) {
          ref.faelle[`${kname} · ${n}`] = sha(h); ref.ohneId[`${kname} · ${n}`] = sha(ohneId(h)); roh[`${kname} · ${n}`] = h;
        }
      }
    }
    for (const h of Object.values(roh)) expect(h).not.toMatch(/wird geladen|konnte nicht geladen/);   // le monde a répondu
    fs.writeFileSync(REFERENZ_SCHREIBEN, JSON.stringify(ref, null, 1) + "\n");
    if (process.env.PARCOURS_REFERENZ_HTML) fs.writeFileSync(process.env.PARCOURS_REFERENZ_HTML, JSON.stringify(roh));   // diagnostic : les rendus bruts
    expect(Object.keys(ref.faelle).length).toBe(AUS_KARTEN.length * 2 * (MEIN_FAELLE.length + TEAM_HIER.length));
  });

  describe.skipIf(REFERENZ_MODUS)("contre parcours-referenz.json", () => {
    const REF = REFERENZ_MODUS ? null : JSON.parse(fs.readFileSync(REFERENZ_DATEI, "utf8"));
    const DIAG = {};
    /** Les écrans d'une carte : { nom: { sha, ohneId } } (chaque rendu une fois par carte, mis en cache). */
    const CACHE = new Map();
    const rendus = async (kname, k) => {
      if (CACHE.has(kname)) return CACHE.get(kname);
      karte(k);
      const out = {};
      for (const band of [false, true]) {
        for (const [n, h] of Object.entries(await referenzRendern(band))) {
          expect(h, n).not.toMatch(/wird geladen|konnte nicht geladen/);
          out[n] = { sha: sha(h), ohneId: sha(ohneId(h)) };
          if (process.env.PARCOURS_REFERENZ_HTML) DIAG[`${kname} · ${n}`] = h;
        }
      }
      if (process.env.PARCOURS_REFERENZ_HTML) fs.writeFileSync(process.env.PARCOURS_REFERENZ_HTML, JSON.stringify(DIAG));
      CACHE.set(kname, out);
      return out;
    };
    const gleich = (key, r) => r.sha === REF.faelle[key] || (ANGENOMMEN[key] && r.sha === ANGENOMMEN[key].sha);

    it("la référence est celle de la Stufe A, et complète", () => {
      expect(REF.basis).toBe(REFERENZ_BASIS);
      const n = AUS_KARTEN.length * 2 * (MEIN_FAELLE.length + TEAM_HIER.length);
      expect(Object.keys(REF.faelle)).toHaveLength(n);
      expect(Object.keys(REF.ohneId)).toHaveLength(n);
      for (const k of Object.keys(ANGENOMMEN)) expect(REF.faelle[k], k).toBeTruthy();
    });
    it.each(AUS_KARTEN)("%s : chaque écran hors onglet Tag = l'empreinte de la Stufe A (bande éteinte et allumée ; écarts nommés seuls admis)", async (kname, k) => {
      const r = await rendus(kname, k);
      const anders = Object.entries(r).filter(([n]) => !istTagFall(n)).filter(([n, x]) => !gleich(`${kname} · ${n}`, x)).map(([n]) => n);
      expect(anders).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });
    it.each(AUS_KARTEN)("%s : l'onglet Tag = la Stufe A à l'useId près (le texte, les attributs, l'ordre : mêmes octets)", async (kname, k) => {
      const r = await rendus(kname, k);
      const anders = Object.entries(r).filter(([n]) => istTagFall(n)).filter(([n, x]) => x.ohneId !== REF.ohneId[`${kname} · ${n}`]).map(([n]) => n);
      expect(anders).toEqual([]);
    });
    // DÉFAUT D1 — CORRIGÉ par FIX8 (intégration D de TB.2 : la case du Hinweis dans le fragment d'hier) ; ces cas,
    // jusqu'ici en it.fails, passent en `it`. Historique : sous clé AUS, l'onglet Tag n'est plus la Stufe A au bit près : l'useId du TagEditor
    // passe de « _R_d_ » à « _R_f_ » (ids, for, aria-labelledby, list). Cause : A+2 (f393a55bc0) a ajouté dans le <div
    // className="tb-modul"> de MeinTagesbericht un emplacement d'enfant de plus, `{!nurLesen && datenschutzAn ?
    // <DatenschutzHinweis /> : null}` (aujourd'hui src/modules/tagesbericht/components/MeinTagesbericht.jsx:262-263), qui décale
    // la position des enfants suivants dans l'arbre et donc l'useId. Rien de visible ne change (les ids restent uniques et
    // cohérents) ; F1 a mesuré ses empreintes sur un rendu déjà décalé. Correctif possible (propriétaire du fichier) : poser
    // la case du Hinweis DANS le fragment d'hier, sans emplacement de plus. Quand il est corrigé, ce cas devient rouge : le
    // passer en `it` simple.
    for (const [kname, k] of AUS_KARTEN) {
      it(`${kname} : l'onglet Tag = la Stufe A au bit près (D1, corrigé par FIX8)`, async () => {
        const r = await rendus(kname, k);
        const anders = Object.entries(r).filter(([n]) => istTagFall(n)).filter(([n, x]) => !gleich(`${kname} · ${n}`, x)).map(([n]) => n);
        expect(anders).toEqual([]);
      });
    }
    it("témoin positif : une seule clé d'étape allumée (datenschutz) change l'empreinte de « mein jahr »", async () => {
      karte({ [schluessel("modul")]: "an", [schluessel("datenschutz")]: "an" });
      neuerWelt();
      await angabenVoll(REPO.tagesberichtRepository);   // r4 : la clé an suppose les Angaben complètes
      const h = await ssr(<MeinTagesbericht heute={HEUTE} ansicht="jahr" />);
      expect(sha(h)).not.toBe(REF.faelle["module seul · mein jahr"]);
      expect(sha(ohneId(h))).not.toBe(REF.ohneId["module seul · mein jahr"]);
    });
  });
});

// ================================================================ les clés
describe.skipIf(REFERENZ_MODUS)("les clés du module (obligatoires et facultatives)", () => {
  afterEach(() => karte(null));
  it("les cinq clés obligatoires sont présentes sur cette base, chacune avec sa fiche", () => {
    for (const k of PFLICHT.filter((x) => x !== "modul")) {
      expect(vorhanden(k), k).toBe(true);
      expect(fs.existsSync(path.join(WURZEL, "docs", "schalter", `tagesbericht-${k}.md`)), k).toBe(true);
    }
  });
  it("chaque clé d'étape présente : sa fonction …An() vaut vrai sous ALLE_AN, faux sans la clé du module, faux sans carte", () => {
    for (const k of [...PFLICHT, ...OPTIONAL_DA].filter((x) => x !== "modul" && x !== "erinnerung")) {
      const f = anFunktion(k);
      if (!f) continue;     // une clé facultative sans fonction exportée sous ce nom : ses écrans passent quand même par ⑥ ⑦
      karte(ALLE_AN); expect(f(), k).toBe(true);
      const ohne = { ...ALLE_AN }; delete ohne[schluessel("modul")];
      karte(ohne); expect(f(), k + " sans module").toBe(false);
      karte(null); expect(f(), k + " sans carte").toBe(false);
    }
  });
  it.each(OPTIONAL)("clé facultative « %s » : présente → allumée avec les autres ; absente → l'allumer ne change aucun écran", async (k) => {
    if (vorhanden(k)) { expect(ALLE_AN[schluessel(k)]).toBe("an"); return; }
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    try {
      const basis = { [schluessel("modul")]: "an", [schluessel("erinnerung")]: "an" };
      karte(basis); neuerWelt();
      const a = [await ssr(<MeinTagesbericht heute={HEUTE} ansicht="tag" />)];
      neuerWelt(); a.push(await ssr(<TagesberichteTeam heute={HEUTE} start="cockpit" />));
      karte({ ...basis, [schluessel(k)]: "an" }); neuerWelt();
      const b = [await ssr(<MeinTagesbericht heute={HEUTE} ansicht="tag" />)];
      neuerWelt(); b.push(await ssr(<TagesberichteTeam heute={HEUTE} start="cockpit" />));
      expect(b.map(sha)).toEqual(a.map(sha));
    } finally { vi.useRealTimers(); neuerWelt(); }
  });
});

// ================================================================ ⑥ ⑦ : tous les écrans, toutes les clés AN (rendu réel)
describe.skipIf(REFERENZ_MODUS)("⑥ ⑦ tous les écrans sous toutes les clés AN (vrais hooks, porte et magasin de démo)", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); konsoleAbhoeren(); karte(ALLE_AN); neuerWelt(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); karte(null); neuerWelt(); });

  it("témoins positifs du détecteur ⑥ : texte, aria-*, id, for ; et un rendu sain ne déclenche rien", () => {
    expect(htmlBefunde("<p>3 undefined Tage</p>")).toHaveLength(1);
    expect(htmlBefunde("<p>NaN h</p>")).toHaveLength(1);
    expect(htmlBefunde("<time>Invalid Date</time>")).toHaveLength(1);
    expect(htmlBefunde("<span>[object Object]</span>")).toHaveLength(1);
    expect(htmlBefunde('<b aria-label="KW undefined">x</b>')).toEqual(['aria-label="KW undefined"']);
    expect(htmlBefunde('<b id="tb-NaN">x</b>')).toEqual(['id="tb-NaN"']);
    expect(htmlBefunde('<label for="x-undefined">x</label>')).toEqual(['for="x-undefined"']);
    expect(htmlBefunde('<b aria-describedby="a b">Undefiniert, Nanometer, 12 Std.</b>')).toEqual([]);
    expect(baumBefunde({ type: "p", props: { "aria-label": "undefined" }, kinder: ["x"] })).toHaveLength(1);
    expect(baumBefunde({ type: "p", props: {}, kinder: ["NaN"] })).toHaveLength(1);
    expect("Ben · 7b000000-0000-4000-8000-00000000a002").toMatch(UUID);
    expect(inOrdnung(["a", "x", "b"], ["a", "b"])).toBe(true);
    expect(inOrdnung(["b", "a"], ["a", "b"])).toBe(false);
  });

  it("témoin positif du détecteur ⑦ : une liste sans clé dans ce rendu fait parler React (« unique key »)", async () => {
    const OhneKey = () => <ul>{["a", "b"].map((x) => <li>{x}</li>)}</ul>;   // eslint-disable-line react/jsx-key
    renderToStaticMarkup(<OhneKey />);
    expect(KONSOLE.join("\n")).toMatch(/unique "key"/);
  });

  it("Mein Tagesbericht : chaque vue (Jahr, Monat, KW, Tag) et chaque jour de la semaine, bande éteinte et allumée", async () => {
    const { ANSICHTEN } = await import("../konstanten.js");
    const befunde = [];
    for (const band of [false, true]) {
      for (const a of ANSICHTEN) {
        neuerWelt(); if (band) W.band.add("tagesbericht");
        const h = await ssr(<MeinTagesbericht heute={HEUTE} ansicht={a} />);
        expect(h).not.toMatch(/wird geladen/);
        befunde.push(...htmlBefunde(h).map((b) => `${a}${band ? " · bande" : ""} : ${b}`));
      }
      for (const d of WOCHE) {
        neuerWelt(); if (band) W.band.add("tagesbericht");
        befunde.push(...htmlBefunde(await ssr(<MeinTagesbericht heute={HEUTE} ansicht="tag" datum={d} />)).map((b) => `tag ${d} : ${b}`));
      }
    }
    expect(befunde).toEqual([]);
    expect(KONSOLE).toEqual([]);
  });

  it("Tagesberichte · Team : chaque onglet présent (lus dans le rendu : Stand, Vorschläge et ceux d'une clé facultative compris)", async () => {
    const h0 = await ssr(<TagesberichteTeam heute={HEUTE} start="cockpit" />);
    const reiter = [...h0.matchAll(/data-reiter="([^"]+)"/g)].map((m) => m[1]);
    expect(inOrdnung(reiter, TEAM_REITER), reiter.join(",")).toBe(true);
    const befunde = [];
    for (const band of [false, true]) {
      for (const r of reiter) {
        neuerWelt(); if (band) W.band.add("tagesberichte_team");
        const h = await ssr(<TagesberichteTeam heute={HEUTE} start={r} />);
        expect(h, r).toContain(`data-panel="${r}"`);
        befunde.push(...htmlBefunde(h).map((b) => `${r}${band ? " · bande" : ""} : ${b}`));
      }
    }
    expect(befunde).toEqual([]);
    expect(KONSOLE).toEqual([]);
  });

  it("la lecture d'une autre personne (GF) : chaque vue, sans « undefined » ni avertissement", async () => {
    const befunde = [];
    for (const a of ["jahr", "monat", "kw", "tag"]) {
      neuerWelt();
      befunde.push(...htmlBefunde(await ssr(<MeinTagesbericht heute={HEUTE} profil={BEN} nurLesen nameAnzeige="Ben Bauer" bandMelden={false} ansicht={a} datum="2026-11-24" />)).map((b) => `${a} : ${b}`));
    }
    expect(befunde).toEqual([]);
    expect(KONSOLE).toEqual([]);
  });
});

// ================================================================ ⑧ les styles
describe.skipIf(REFERENZ_MODUS)("⑧ aucune collision de styles (src/styles/tagesbericht.js)", async () => {
  const { TAGESBERICHT_CSS } = await import("../../../styles/tagesbericht.js");
  const QUELLE = fs.readFileSync(path.join(WURZEL, "src", "styles", "tagesbericht.js"), "utf8");
  const KOPF = /\/\* — (\d+) · /g;

  /** Les sections de la feuille construite : [{ nr, css }] dans l'ordre. */
  const sektionen = (css) => {
    const ms = [...css.matchAll(KOPF)];
    return ms.map((m, i) => ({ nr: Number(m[1]), css: css.slice(m.index, i + 1 < ms.length ? ms[i + 1].index : css.length) }));
  };
  /** L'étape d'une section : 1 à 17 = la Stufe A (une seule étape) ; toute autre section = une étape à elle. */
  const etappe = (nr) => (nr >= 1 && nr <= 17 ? "Stufe A" : `§${nr}`);
  /** Les sélecteurs .tb-* d'une section (listes dépliées, @media traversés ; les @keyframes ignorés). */
  const selektoren = (css) => {
    const raus = new Set();
    const ohne = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
    for (const m of ohne.matchAll(/([^{}@;]+)\{[^{}]*\}/g)) {
      for (const s of splitTop(m[1])) { const t = s.trim().replace(/\s+/g, " "); if (/\.tb-/.test(t)) raus.add(t); }
    }
    return raus;
  };
  /** « a,b:is(c,d) » → ["a", "b:is(c,d)"] : la virgule ne coupe qu'au niveau 0 des parenthèses. */
  function splitTop(s) { const out = []; let t = 0, cur = ""; for (const c of s) { if (c === "(") t++; if (c === ")") t--; if (c === "," && t === 0) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out; }
  /** Les collisions : un même sélecteur défini dans deux sections d'étapes DIFFÉRENTES. */
  const kollisionen = (css) => {
    const wo = new Map();
    for (const s of sektionen(css)) for (const sel of selektoren(s.css)) { if (!wo.has(sel)) wo.set(sel, new Map()); wo.get(sel).set(etappe(s.nr), s.nr); }
    return [...wo].filter(([, e]) => e.size > 1).map(([sel, e]) => `${sel} : ${[...e].map(([et, nr]) => `${et} (§${nr})`).join(" / ")}`);
  };
  const zeileVon = (sel) => { const i = QUELLE.indexOf(sel); return i < 0 ? "?" : QUELLE.slice(0, i).split("\n").length; };

  it("sections numérotées sans doublon, la §17 dernière", () => {
    const nrs = sektionen(TAGESBERICHT_CSS).map((s) => s.nr);
    expect(nrs.length).toBeGreaterThanOrEqual(17);
    expect(new Set(nrs).size).toBe(nrs.length);
    expect(nrs.at(-1)).toBe(17);
    for (let n = 1; n <= 17; n++) expect(nrs, `§${n}`).toContain(n);
  });
  it("aucun sélecteur .tb-* défini dans deux sections d'étapes différentes", () => {
    // non vide : chaque section définit des sélecteurs .tb-*, et la feuille en compte des centaines
    const s = sektionen(TAGESBERICHT_CSS);
    for (const x of s) expect(selektoren(x.css).size, `§${x.nr}`).toBeGreaterThan(0);
    expect(s.reduce((n, x) => n + selektoren(x.css).size, 0)).toBeGreaterThan(200);
    const k = kollisionen(TAGESBERICHT_CSS);
    expect(k.map((x) => `${x} (src/styles/tagesbericht.js:${zeileVon(x.split(" : ")[0])})`)).toEqual([]);
  });
  it("témoins positifs : un doublon de numéro, une §17 qui n'est plus la dernière, une collision entre deux étapes", () => {
    const faux = "/* — 1 · a — */\n.tb-x{color:red}\n/* — 17 · b — */\n.tb-y{}\n/* — 19 · c — */\n.tb-x{color:blue}\n/* — 19 · d — */\n";
    const nrs = sektionen(faux).map((s) => s.nr);
    expect(new Set(nrs).size).toBeLessThan(nrs.length);
    expect(nrs.at(-1)).not.toBe(17);
    expect(kollisionen(faux)).toEqual([".tb-x : Stufe A (§1) / §19 (§19)"]);
    // dans une même étape (Stufe A : §2 puis §14 au téléphone) ce n'est pas une collision
    expect(kollisionen("/* — 2 · a — */\n.tb-x{}\n/* — 14 · b — */\n@media(max-width:640px){.tb-x{}}\n/* — 17 · c — */\n")).toEqual([]);
    // @media traversé, listes dépliées, :is() non coupé
    expect([...selektoren("@media(x){.tb-a,.tb-b:is(.tb-c,.tb-d){}}")]).toEqual([".tb-a", ".tb-b:is(.tb-c,.tb-d)"]);
  });
});

// ================================================================ ①–⑤ : les gestes (moteur miniHooks)
describe.skipIf(REFERENZ_MODUS)("①–⑤ le parcours en gestes (miniHooks ; porte et magasin réels)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  const AUFRAEUMEN = new Set();
  vi.doMock("react", async () => {
    const m = miniReact(await vi.importActual("react"));
    const useEffect = (fn, deps) => m.useEffect(() => {
      const c = fn();
      if (typeof c !== "function") return c;
      const w = () => { AUFRAEUMEN.delete(w); c(); };
      AUFRAEUMEN.add(w);
      return w;
    }, deps);
    return { ...m, useEffect, default: { ...m.default, useEffect } };
  });
  // hooks.js au plus mince : une lecture = la porte ; relue (génération) après chaque écriture acceptée, et après un
  // 40001 — exactement ce que les invalidations de hooks.js déclenchent. Rien d'autre n'est doublé.
  const G = { gen: 0 };
  vi.doMock("../hooks.js", async () => {
    const echt = await vi.importActual("../hooks.js");
    const R = await import("react");
    const { tagesberichtRepository: repo, lernenRepository: lern, zieleRepository: ziele, vertretungRepository: vtr, istFehler, KONFLIKT_CODE } = await import("../repository.js");
    const { dialogRepository: dlg } = await import("../dialogRepository.js");
    const DIALOG_AKTIONEN = ["schreiben", "korrigieren", "zuruecknehmen", "gelesen", "punktSetzen", "punktZurueckziehen",
      "punktErledigen", "weitergabeAnbieten", "weitergabeEntscheiden", "weitergabeZurueckziehen"];
    const neu = () => { G.gen += 1; };
    const useAbfrage = (key, fn, an = true) => {
      const basis = JSON.stringify(key);
      const [st, set] = R.useState(() => ({ basis: null, r: null }));
      R.useEffect(() => {
        if (!an) return undefined;
        let lebt = true;
        Promise.resolve(fn()).then((r) => { if (lebt) set({ basis, r }); });
        return () => { lebt = false; };
      }, [basis, an, G.gen]);
      const da = an && st.basis === basis;
      return { daten: da && !istFehler(st.r) ? st.r : null, laedt: !!an && !da, fehler: da && istFehler(st.r) ? st.r : null, neuLaden: () => { neu(); return Promise.resolve(); } };
    };
    const schreibend = (fn, { auch40001 = false } = {}) => (...a) => Promise.resolve(fn(...a)).then((r) => {
      if (!istFehler(r) || (auch40001 && r.code === KONFLIKT_CODE)) neu();
      return r;
    });
    return {
      ...echt,
      tagesberichtNeuLaden: () => { neu(); return Promise.resolve(); },
      useBericht: (profil, von, bis) => { const q = useAbfrage(["b", profil, von, bis], () => repo.lesen({ profil: profil || null, von, bis }), !!von && !!bis); return { bericht: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useTagSpeichern: () => ({ speichern: schreibend((a) => repo.tagSchreiben(a || {}), { auch40001: true }), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
      useTeam: (von, bis) => { const q = useAbfrage(["t", von, bis], () => repo.team({ von, bis }), !!von && !!bis); return { team: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useStamm: () => { const q = useAbfrage(["s"], () => repo.stammLesen()); return { stamm: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden, schreiben: schreibend((ops) => repo.stammSchreiben(ops)), laeuft: false, schreibFehler: null }; },
      useStand: (von, bis) => { const q = useAbfrage(["st", von, bis], () => repo.standLesen({ von, bis }), !!von && !!bis); return { stand: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useErinnern: () => ({ erinnern: (a) => repo.erinnern(a || {}).then((r) => { neu(); return r; }), vermerken: (a) => repo.erinnerungVermerken(a || {}).then((r) => { neu(); return r; }), laeuft: false, fehler: null }),
      useHinweis: ({ an = true } = {}) => { const q = useAbfrage(["h"], () => repo.hinweisLesen(), an); return { hinweis: q.daten, laedt: q.laedt, fehler: q.fehler, bestaetigen: schreibend((f) => repo.hinweisBestaetigen(f)), laeuft: false, bestaetigenFehler: null }; },
      // A+2b · les Angaben Art. 13 (intégration TB.2 int2) : la vraie porte ; une écriture acceptée relit (le Hinweis aussi).
      useHinweisAngaben: ({ an = true } = {}) => { const q = useAbfrage(["ha"], () => repo.hinweisAngabenLesen(), !!an); return { angaben: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden, schreiben: schreibend((a) => repo.hinweisAngabenSchreiben(a || {}), { auch40001: true }), laeuft: false }; },
      useAuskunft: (jahr = null, { an = true } = {}) => { const q = useAbfrage(["a", jahr], () => repo.auskunft({ jahr }), an); return { auskunft: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      auskunftHolen: (jahr) => repo.auskunft({ jahr }),
      useSchwaerzen: () => ({ schwaerzen: schreibend((a) => repo.schwaerzen(a || {}), { auch40001: true }), laeuft: false, fehler: null }),
      useLernen: (von, bis, { an = true } = {}) => {
        const q = useAbfrage(["lq", von, bis], () => lern.quellen({ von, bis }), an && !!von && !!bis);
        const e = useAbfrage(["le"], () => lern.lesen(), an);
        return { quellen: q.daten, entscheide: e.daten, laedt: q.laedt || e.laedt, fehler: q.fehler || e.fehler, neuLaden: q.neuLaden,
          annehmen: schreibend((a) => lern.annehmen(a || {})), ablehnen: schreibend((a) => lern.ablehnen(a || {})), laeuft: false };
      },
      // B · Dialog (hooks.js section B) : la vraie porte dialogRepository.js (démo : demo.js section B). Toute action
      // relit (acceptée ou refusée : l'état a pu changer ailleurs), comme onSettled → dialogNeuLaden.
      dialogNeuLaden: () => { neu(); return Promise.resolve(); },
      useDialog: (profil, von, bis, { an = true } = {}) => { const q = useAbfrage(["d", profil, von, bis], () => dlg.lesen({ profil: profil || null, von, bis }), !!an && !!von && !!bis); return { dialog: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      usePunkteOffen: ({ an = true } = {}) => { const q = useAbfrage(["p"], () => dlg.punkteOffen(), !!an); return { offen: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useDialogAktion: () => ({
        ausfuehren: (name, args) => Promise.resolve(DIALOG_AKTIONEN.includes(name) ? dlg[name](args || {}) : { fehler: "Aktion unbekannt", code: "22023" }).then((r) => { neu(); return r; }),
        laeuft: false,
      }),
      // E · Ziele (hooks.js section E) : la vraie porte zieleRepository (repository.js ; démo : demo.js section E) ;
      // une écriture acceptée ou 40001 relit, « auszuege » (une lecture) ne relit rien.
      zieleNeuLaden: () => { neu(); return Promise.resolve(); },
      useZiele: (von, bis, { aktiv = true } = {}) => { const q = useAbfrage(["z", von, bis], () => ziele.zieleLesen({ von, bis }), !!aktiv && !!von && !!bis); return { ziele: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useZieleJauge: (von, bis, { aktiv = true } = {}) => { const q = useAbfrage(["zj", von, bis], () => ziele.zieleJauge({ von, bis }), !!aktiv && !!von && !!bis); return { jauge: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      // D · Vertretung (hooks.js section D2, intégration D de TB.2) : la vraie porte vertretungRepository (démo : demo.js D2) ;
      // une écriture acceptée ou en conflit relit, comme vertretungNeuLaden.
      vertretungNeuLaden: () => { neu(); return Promise.resolve(); },
      useVertretung: (von, bis, { an = true } = {}) => { const q = useAbfrage(["v", von, bis], () => vtr.lesen({ von, bis }), !!an && !!von && !!bis); return { vertretung: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useVertretungsplan: (von, bis, { an = true } = {}) => { const q = useAbfrage(["vp", von, bis], () => vtr.planLesen({ von, bis }), !!an && !!von && !!bis); return { plan: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useFensterSchreiben: () => ({ schreiben: schreibend((a) => vtr.fensterSchreiben(a || {}), { auch40001: true }), laeuft: false, fehler: null }),
      useKannNicht: () => ({ kannNicht: schreibend((a) => vtr.kannNicht(a || {}), { auch40001: true }), laeuft: false, fehler: null }),
      useRang: () => ({ rangSetzen: schreibend((z, r) => vtr.rangSetzen(z, r)), geteiltSetzen: schreibend((f, g) => vtr.geteiltSetzen(f, g)), laeuft: false, fehler: null }),
      // C · Wochenvorrat (hooks.js, intégration C de TB.2) : la vraie porte (démo : vorratDemo.js).
      useVorrat: ({ an = true } = {}) => { const q = useAbfrage(["vr"], () => repo.vorratLesen(), !!an); return { vorrat: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      // F2 · Vorschlag (hooks.js section F2, intégration TB.2 int2) : la vraie porte (démo : demo.js F2) ; « setzen » et
      // « abwaehlen » stables (comme les useCallback de hooks.js) : HerkunftQuelle les remonte au TagEditor par un effet.
      useVorschlag: (datum, { an = true } = {}) => { const q = useAbfrage(["vs", datum], () => repo.vorschlagLesen({ datum }), !!an && !!datum); return { vorschlag: q.daten, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden }; },
      useHerkunft: (datum, { an = true } = {}) => {
        const q = useAbfrage(["hk", datum], () => repo.herkunftLesen({ datum }), !!an && !!datum);
        const setzen = R.useCallback(schreibend(({ thema_id, feld, wert = null } = {}) => repo.herkunftSetzen({ datum, thema_id, feld, wert })), [datum]);
        const abwaehlen = R.useCallback(schreibend((aus) => repo.vorschlagAbwahl(aus)), []);
        return { herkunft: (q.daten && q.daten.herkunft) || null, laedt: q.laedt, fehler: q.fehler, neuLaden: q.neuLaden, setzen, abwaehlen, laeuft: false };
      },
      useZieleSchreiben: () => ({
        schreiben: schreibend((ops) => ziele.zieleSchreiben(ops), { auch40001: true }),
        messpunkt: schreibend((a) => ziele.messpunktSchreiben(a), { auch40001: true }),
        bezug: schreibend((a) => ziele.zielbezugSchreiben(a), { auch40001: true }),
        auszuege: (a) => ziele.hindernisAuszuege(a),
        laeuft: false,
      }),
    };
  });
  // E4 · Zielgespräch et D4 · Übergabe (intégration TB.2 int2) : leurs hooks vivent hors de hooks.js ; même moteur mince
  // (la vraie porte ; une écriture acceptée ou en conflit relit).
  vi.doMock("../zielgespraechHooks.js", async () => {
    const echt = await vi.importActual("../zielgespraechHooks.js");
    const RR = await import("react");
    const { istFehler, KONFLIKT_CODE } = await import("../repository.js");
    const { zielgespraechRepository: zg } = await import("../zielgespraechRepository.js");
    const lies = (key, fn, an) => {
      const basis = JSON.stringify(key);
      const [st, set] = RR.useState(() => ({ basis: null, r: null }));
      RR.useEffect(() => { if (!an) return undefined; let lebt = true; Promise.resolve(fn()).then((r) => { if (lebt) set({ basis, r }); }); return () => { lebt = false; }; }, [basis, an, G.gen]);
      const da = an && st.basis === basis;
      return { daten: da && !istFehler(st.r) ? st.r : null, laedt: !!an && !da, fehler: da && istFehler(st.r) ? st.r : null, neuLaden: () => { G.gen += 1; return Promise.resolve(); } };
    };
    return {
      ...echt,
      zielgespraechNeuLaden: () => { G.gen += 1; return Promise.resolve(); },
      useZielgespraeche: (profil = null, { aktiv = true } = {}) => lies(["zg", profil], () => zg.lesen({ profil }), !!aktiv),
      useZielgespraechUebersicht: ({ aktiv = true } = {}) => lies(["zgu"], () => zg.uebersicht(), !!aktiv),
      useZielgespraechSchreiben: () => ({ schreiben: (op) => Promise.resolve(zg.schreiben(op)).then((r) => { if (!istFehler(r) || r.code === KONFLIKT_CODE) G.gen += 1; return r; }), laeuft: false }),
    };
  });
  vi.doMock("../uebergabe.js", async () => {
    const echt = await vi.importActual("../uebergabe.js");
    const RR = await import("react");
    const { istFehler } = await import("../repository.js");
    return {
      ...echt,
      useUebergabe: ({ an = true } = {}) => {
        const [st, set] = RR.useState(() => ({ da: false, r: null }));
        RR.useEffect(() => { if (!an) return undefined; let lebt = true; Promise.resolve(echt.uebergabeRepository.lesen()).then((r) => { if (lebt) set({ da: true, r }); }); return () => { lebt = false; }; }, [an, G.gen]);
        const da = an && st.da;
        return { daten: da && !istFehler(st.r) ? st.r : null, laedt: !!an && !da, fehler: da && istFehler(st.r) ? st.r : null,
          schreiben: (notiz, version = null) => Promise.resolve(echt.uebergabeRepository.schreiben({ notiz, version })).then((r) => { G.gen += 1; return r; }), laeuft: false };
      },
    };
  });
  const R = await import("react");
  const SK = await import("../../../lib/schalterKarte.js");
  const DEMO = await import("../demo.js");
  const repoM = await import("../repository.js");
  const { default: MeinT } = await import("../components/MeinTagesbericht.jsx");
  const { default: TeamT } = await import("../components/TagesberichteTeam.jsx");
  const T = DEMO.DEMO_THEMEN;
  const an = (k) => SK.schalterLeserSetzen(k == null ? null : () => k);
  const store = () => DEMO.demoTagesbericht();
  const tagIm = (d) => (store().lesen({ von: d, bis: d }).tage || []).find((t) => t.datum === d) || null;

  const ruhe = async () => { for (let k = 0; k < 30; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const feld = (b, themaId, key) => { const f = alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key)); expect(f.length, themaId + key).toBe(1); return f[0]; };
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort));
  const knopf = (b, wort) => { const k = knoepfe(b, wort); expect(k.length, wort).toBeGreaterThan(0); return k[0]; };
  const attr = (b, a, w) => { const k = finden(b, a, w); expect(k.length, `${a}=${w}`).toBeGreaterThan(0); return k[0]; };
  const zeit = (b, welche) => alle(b, (n) => n.type === "input" && String(n.props.id).endsWith("-" + welche))[0];
  const tippen = (n, v) => n.props.onChange({ target: { value: v } });
  const stand = (b) => alle(b, (n) => n.props && String(n.props.className || "").includes("tb-gespeichert") && n.props.role === "status")[0];
  const demontieren = () => { for (const w of [...AUFRAEUMEN]) w(); };

  // un navigateur minimal (comme schnell-ansicht) : window/document EventTarget, localStorage en Map, en ligne
  const umgebung = ({ schmal = false } = {}) => {
    const daten = new Map();
    const ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { return ls; } });
    w.matchMedia = () => ({ matches: schmal, addEventListener() {}, removeEventListener() {} });
    const d = new EventTarget(); d.visibilityState = "visible";
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", { onLine: true });
    return { w, d, ls };
  };
  const statusWaehlen = async (b, e, wert) => {
    alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();
    b = await rendern(e, R, 1);
    alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === wert)[0].props.onClick();
    return rendern(e, R, 1);
  };

  beforeEach(() => {
    zuruecksetzen(); AUFRAEUMEN.clear(); vi.useFakeTimers(); vi.setSystemTime(JETZT); konsoleAbhoeren();
    DEMO._demoZuruecksetzen(); if (repoM._demoLernenZuruecksetzen) repoM._demoLernenZuruecksetzen();
    W.demo = true; W.band = new Set(); W.meldungen = []; W.rpc = null; W.frage = async () => true; G.gen = 0;
    repoM._bancClientSetzen(null);
    an(ALLE_AN); umgebung();
  });
  afterEach(() => { demontieren(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); an(null); repoM._bancClientSetzen(null); DEMO._demoZuruecksetzen(); });

  // ---------------------------------------------------------------- ①
  describe("① la semaine d'Anna", () => {
    const TEXTE = (d) => ({ erledigt: `Wochenplan ${d} erstellt`, geplant: `- Rückruf Baustelle ${d}`, zielbezug: `Ziel: Planung bis ${d.slice(8)}.` });
    const HEURES = [["08:00", "16:30"], ["07:45", "16:15"], ["08:30", "17:00"], ["08:00", "16:00"], ["09:00", "15:00"]];
    const STATUS = ["buero", "homeoffice", "buero", "buero", "homeoffice"];

    it("Tag ×5 sans saisie éclair : statut, heures, trois champs, pause → un envoi par jour ; relecture au magasin, en KW et au jour", async () => {
      an({ ...ALLE_AN, [schluessel("schnell")]: "aus" });
      const e = <MeinT heute={HEUTE} ansicht="tag" datum={WOCHE[0]} />;
      let b = await rendern(e, R);
      for (let i = 0; i < 5; i++) {
        const d = WOCHE[i];
        if (i > 0) { attr(b, "aria-label", "Nächster Tag").props.onClick(); b = await rendern(e, R); }
        expect(alle(b, (n) => n.type === "section" && String(n.props.className || "").includes("tb-tag")).length, d).toBeGreaterThan(0);
        b = await statusWaehlen(b, e, STATUS[i]);
        zeit(b, "von").props.onBlur({ target: { value: HEURES[i][0] } }); b = await rendern(e, R, 1);
        zeit(b, "bis").props.onBlur({ target: { value: HEURES[i][1] } }); b = await rendern(e, R, 1);
        for (const [k, v] of Object.entries(TEXTE(d))) { tippen(feld(b, T.einsatzplanung, k), v); b = await rendern(e, R, 1); }
        expect(text(stand(b)), d).toBe("Nicht gespeichert");
        vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R);
        expect(text(stand(b)), d).toBe("Gespeichert");
        expect(baumBefunde(b), d).toEqual([]);
        const t = tagIm(d);
        expect(t, d).toMatchObject({ status: STATUS[i], von: HEURES[i][0], bis: HEURES[i][1] });
        expect(t.eintraege.find((x) => x.thema_id === T.einsatzplanung), d).toMatchObject(TEXTE(d));
      }
      // relecture : un autre montage (rien en mémoire de l'éditeur) montre ce qui a été écrit
      demontieren(); zuruecksetzen();
      const kw = <MeinT heute={HEUTE} ansicht="kw" datum={WOCHE[2]} />;
      const bk = await rendern(kw, R);
      const leiste = alle(bk, (n) => n.type === "button" && String(n.props.className || "").includes("tb-kw-tag"));
      expect(leiste.length).toBe(7);
      const STD = ["8,5 Std.", "8,5 Std.", "8,5 Std.", "8 Std.", "6 Std."];
      WOCHE.forEach((d, i) => {
        const k = leiste.find((x) => x.props["data-datum"] === d);
        expect(k.props.className, d).toContain(`tb-status-${STATUS[i]}`);
        expect(k.props.className, d).toContain("tb-monat-tag--erfasst");
        expect(k.props["aria-label"], d).toContain(`erfasst · ${STD[i]}`);
      });
      expect(baumBefunde(bk)).toEqual([]);
      zuruecksetzen();
      const t3 = <MeinT heute={HEUTE} ansicht="tag" datum={WOCHE[2]} />;
      const bt = await rendern(t3, R);
      expect(feld(bt, T.einsatzplanung, "erledigt").props.value).toBe(TEXTE(WOCHE[2]).erledigt);
      expect(zeit(bt, "von").props.value).toBe(HEURES[2][0]);
      expect(KONSOLE).toEqual([]);
    });

    it("conflit 40001 (un autre appareil écrit pendant la frappe) : la frappe n'est jamais perdue ; reprise → les deux textes au magasin", async () => {
      an({ ...ALLE_AN, [schluessel("schnell")]: "aus" });
      const d = "2026-11-25";
      const v0 = tagIm(d).version;
      const e = <MeinT heute={HEUTE} ansicht="tag" datum={d} />;
      let b = await rendern(e, R);
      // l'autre appareil : le même jour, sur la version lue, une autre tâche
      const anderes = store().tagSchreiben({ datum: d, version: v0, tag: { ...tagIm(d), eintraege: [...tagIm(d).eintraege.filter((x) => x.thema_id !== T.fahrzeuge), { thema_id: T.fahrzeuge, erledigt: "Vom Handy: Transporter geprüft", geplant: null, zielbezug: null }] } });
      expect(anderes.version).toBe(v0 + 1);
      const MEIN = "Am Rechner getippt: Kolonne 3 umgeplant";
      tippen(feld(b, T.rueckfragen, "erledigt"), MEIN); b = await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R);
      // la version de l'autre appareil fait foi dans les champs ; la frappe est PROPOSÉE sous son champ, jamais perdue
      expect(feld(b, T.fahrzeuge, "erledigt").props.value).toBe("Vom Handy: Transporter geprüft");
      expect(text(b)).toContain("Deine nicht gespeicherte Eingabe");
      expect(text(b)).toContain(MEIN);
      expect(tagIm(d).version).toBe(v0 + 1);   // rien n'a écrasé l'autre appareil
      const nimm = alle(b, (n) => n.type === "button" && text(n) === "Übernehmen");
      expect(nimm.length).toBeGreaterThan(0);
      nimm[0].props.onClick(); b = await rendern(e, R, 1);
      expect(feld(b, T.rueckfragen, "erledigt").props.value).toBe(MEIN);
      vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R);
      const t = tagIm(d);
      expect(t.version).toBe(v0 + 2);
      expect(t.eintraege.find((x) => x.thema_id === T.fahrzeuge).erledigt).toBe("Vom Handy: Transporter geprüft");
      expect(t.eintraege.find((x) => x.thema_id === T.rueckfragen).erledigt).toBe(MEIN);
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });

    it("conflit PT409 du serveur réel (FIX6) : rendu comme le 40001, la frappe reste dans le champ, plus aucun envoi", async () => {
      an({ ...ALLE_AN, [schluessel("schnell")]: "aus" });
      const d = "2026-11-24";
      const e = <MeinT heute={HEUTE} ansicht="tag" datum={d} />;
      let b = await rendern(e, R);
      // le serveur réel (hors démo) : tagesbericht_tag_schreiben répond PT409 — via un client de banc, aucun réseau
      // (les lectures répondent par le magasin, comme le serveur ; seule l'écriture du jour répond PT409)
      const rufe = [];
      repoM._bancClientSetzen({ rpc: async (name, args) => {
        rufe.push([name, args]);
        if (name === "tagesbericht_lesen") return { data: store().lesen({ profil: args.p_profil, von: args.p_von, bis: args.p_bis }), error: null };
        if (name === "tagesbericht_hinweis_lesen") return { data: store().hinweisLesen(), error: null };
        return { data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } };
      } });
      const schreiben = () => rufe.filter((x) => !/_lesen$/.test(x[0]));
      W.demo = false;
      const MEIN = "Offline-Notiz: Material bestellt";
      tippen(feld(b, T.fahrzeuge, "geplant"), MEIN); b = await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R, 1);
      expect(schreiben().map((x) => x[0])).toEqual(["tagesbericht_tag_schreiben"]);
      expect(schreiben()[0][1].p_tag.eintraege.find((x) => x.thema_id === T.fahrzeuge).geplant).toBe(MEIN);
      expect(text(b)).toContain("Ein anderes Gerät war schneller");
      expect(feld(b, T.fahrzeuge, "geplant").props.value).toBe(MEIN);
      tippen(feld(b, T.fahrzeuge, "geplant"), MEIN + " und geliefert"); b = await rendern(e, R, 1);
      vi.advanceTimersByTime(5000); await ruhe();
      expect(schreiben()).toHaveLength(1);   // on n'écrase jamais l'autre appareil
      expect(feld(b, T.fahrzeuge, "geplant").props.value).toBe(MEIN + " und geliefert");
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
      W.demo = true;
    });

    it("saisie éclair (clé schnell) : puce de statut, « Wie immer », un champ, « Tag fertig » → envoyé tout de suite, puis « Nächster offener Tag »", async () => {
      const e = <MeinT heute={HEUTE} ansicht="tag" datum={HEUTE} />;
      let b = await rendern(e, R);
      expect(alle(b, (n) => n.props && n.props.role === "radiogroup").length).toBe(1);
      alle(b, (n) => n.type === "button" && n.props.role === "radio" && n.props["data-status"] === "buero")[0].props.onClick(); b = await rendern(e, R, 1);
      knopf(b, "Wie immer").props.onClick(); b = await rendern(e, R, 1);
      expect(zeit(b, "von").props.value).toMatch(/^\d{2}:\d{2}$/);
      tippen(feld(b, T.einsatzplanung, "erledigt"), "Freitag: Wochenplan fertig"); b = await rendern(e, R, 1);
      knopf(b, "Tag fertig").props.onClick(); await ruhe(); b = await rendern(e, R);
      const t = tagIm(HEUTE);
      expect(t).toMatchObject({ status: "buero" });
      expect(t.von).toMatch(/^\d{2}:\d{2}$/);
      expect(t.eintraege.find((x) => x.thema_id === T.einsatzplanung).erledigt).toBe("Freitag: Wochenplan fertig");
      expect(text(stand(b))).toMatch(/Gespeichert/);
      const weiter = knoepfe(b, "Nächster offener Tag");
      expect(weiter.length).toBe(1);
      weiter[0].props.onClick(); b = await rendern(e, R);
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });
  });

  // ---------------------------------------------------------------- ②
  describe("② côté GF", () => {
    // l'en-tête d'un écran : la ligne de titre du Team, ou la ligne de titre de MeinTagesbericht (div.tb-kopf[data-repli]) ;
    // les titres des blocs du Cockpit et celui du jour ouvert ne sont pas des en-têtes d'écran
    const enTete = (b) => alle(b, (n) => n.props && (n.props["data-anker"] === "tagesbericht.team.titel"
      || (String(n.props.className || "").split(" ").includes("tb-kopf") && n.props["data-repli"] === "ja")));
    const barren = (b) => alle(b, (n) => n.type === "nav" && String(n.props.className || "").includes("tb-navi"));
    const tablists = (b) => alle(b, (n) => n.props && n.props.role === "tablist" && n.props["aria-label"] === "Bereiche");

    it("Team-Cockpit → une personne → Lesen : une seule barre de période, un seul en-tête ; « Andere Person » rend la barre du Team", async () => {
      const e = <TeamT heute={HEUTE} start="cockpit" />;
      let b = await rendern(e, R);
      expect(tablists(b)).toHaveLength(1);
      expect(barren(b)).toHaveLength(1);
      expect(enTete(b)).toHaveLength(1);
      const karte1 = alle(b, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Tagesbericht öffnen"));
      expect(karte1.length).toBeGreaterThan(0);
      karte1[0].props.onClick(); b = await rendern(e, R, 6);
      expect(finden(b, "data-panel", "lesen")).toHaveLength(1);
      expect(barren(b)).toHaveLength(1);             // celle de MeinTagesbericht (PeriodenNavi), pas celle du Team
      expect(enTete(b)).toHaveLength(1);             // celui de MeinTagesbericht (nameAnzeige), pas la ligne du Team
      expect(text(enTete(b)[0])).toContain("Nur lesen");
      expect(baumBefunde(b)).toEqual([]);
      knopf(b, "Andere Person").props.onClick(); b = await rendern(e, R);
      expect(barren(b)).toHaveLength(1);
      expect(enTete(b)).toHaveLength(1);
      expect(KONSOLE).toEqual([]);
    });

    it("la bande allumée porte les onglets : l'écran n'en rend aucun, ni sa ligne de titre ; elle annonce les six onglets", async () => {
      W.band.add("tagesberichte_team");
      const b = await rendern(<TeamT heute={HEUTE} start="kalender" />, R);
      expect(tablists(b)).toHaveLength(0);
      expect(enTete(b)).toHaveLength(0);
      const m = W.meldungen.filter((x) => x[0] === "tagesberichte_team").at(-1)[1];
      expect(inOrdnung(m.bereiche.map((x) => x.id), TEAM_REITER)).toBe(true);
      expect(m.aktiv).toBe("kalender");
    });

    it("Kalender : une ligne par personne en activité, un jour par colonne ; un jour ouvre Lesen à cette date", async () => {
      const e = <TeamT heute={HEUTE} start="kalender" />;
      let b = await rendern(e, R);
      const zeilen = alle(b, (n) => String(n.props && n.props.className || "").split(" ").includes("tb-teamkal-zeile"));
      expect(zeilen.length).toBeGreaterThanOrEqual(4);
      const zelle = alle(b, (n) => n.type === "button" && String(n.props.className || "").includes("tb-teamkal-zelle"));
      expect(zelle.length).toBeGreaterThan(0);
      zelle[0].props.onClick(); b = await rendern(e, R, 6);
      expect(finden(b, "data-panel", "lesen")).toHaveLength(1);
      expect(barren(b)).toHaveLength(1);
      expect(enTete(b)).toHaveLength(1);
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });

    it("Stamm : renommer une fonction → l'aperçu « Was sich ändert » (rien n'est écrit) → Speichern → le magasin suit", async () => {
      const e = <TeamT heute={HEUTE} start="stamm" />;
      let b = await rendern(e, R);
      const input = alle(b, (n) => n.type === "input" && n.props.name === "fname.verwaltung")[0];
      expect(input).toBeTruthy();
      tippen(input, "Verwaltung und Empfang"); b = await rendern(e, R, 1);
      attr(b, "data-aktion", "fumbenennen.verwaltung").props.onClick(); b = await rendern(e, R, 1);
      const vorschau = finden(b, "data-vorschau", "");
      expect(vorschau).toHaveLength(1);
      expect(text(vorschau[0])).toContain("Was sich ändert");
      expect(text(vorschau[0])).toContain("Verwaltung und Empfang");
      expect(store().stammLesen().funktionen.find((f) => f.id === "verwaltung").name).toBe("Verwaltung");   // l'aperçu n'écrit rien
      expect(baumBefunde(b)).toEqual([]);
      attr(b, "data-aktion", "speichern").props.onClick(); await ruhe(); b = await rendern(e, R);
      expect(store().stammLesen().funktionen.find((f) => f.id === "verwaltung").name).toBe("Verwaltung und Empfang");
      expect(finden(b, "data-vorschau", "")).toHaveLength(0);
      expect(text(b)).toContain("Gespeichert — 1 Änderung");
      expect(KONSOLE).toEqual([]);
    });
  });

  // ---------------------------------------------------------------- ③
  describe("③ Vorschläge G3 (GF)", () => {
    it("l'onglet se monte sous la clé lernen, sans barre de période ; la GF décide ; jamais un uuid de profil à l'écran", async () => {
      const e = <TeamT heute={HEUTE} start="vorschlaege" />;
      let b = await rendern(e, R, 8);
      expect(finden(b, "data-panel", "vorschlaege")).toHaveLength(1);
      expect(alle(b, (n) => n.type === "nav" && String(n.props.className || "").includes("tb-navi"))).toHaveLength(0);
      const t = text(b);
      expect(t).not.toMatch(UUID);
      expect(baumBefunde(b)).toEqual([]);
      expect(t).toContain("Vorschläge für feste Aufgaben");
      // le monde de démo répète des textes dans plusieurs rapports d'une fonction : il y a des propositions
      const ja = finden(b, "data-geste", "annehmen");
      expect(ja.length).toBeGreaterThan(0);
      const n0 = ja.length;
      // « Als Thema übernehmen » ouvre le formulaire ; la confirmation crée la tâche au Stamm et la proposition part
      const vorher = store().stammLesen().themen.length;
      ja[0].props.onClick(); b = await rendern(e, R, 2);
      const ok = finden(b, "data-geste", "annehmen-ok")[0];
      expect(ok).toBeTruthy();
      expect(ok.props.disabled).toBe(false);
      ok.props.onClick(); await ruhe(); b = await rendern(e, R, 6);
      expect(store().stammLesen().themen.length).toBe(vorher + 1);
      expect(finden(b, "data-geste", "annehmen").length).toBe(n0 - 1);
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });

    it("clé lernen AUS : pas d'onglet « Vorschläge », start=vorschlaege retombe sur le Cockpit", async () => {
      an({ ...ALLE_AN, [schluessel("lernen")]: "aus" });
      const b = await rendern(<TeamT heute={HEUTE} start="vorschlaege" />, R);
      expect(finden(b, "data-reiter", "vorschlaege")).toHaveLength(0);
      expect(finden(b, "data-panel", "cockpit")).toHaveLength(1);
    });
  });

  // ---------------------------------------------------------------- ④
  describe("④ rappels, onglet Stand", () => {
    it("des personnes en retard ; « Erinnern » → l'aperçu → « Über Team senden » → le message part (canal simulé), le bouton se grise", async () => {
      const e = <TeamT heute={HEUTE} start="stand" />;
      let b = await rendern(e, R, 6);
      expect(finden(b, "data-panel", "stand")).toHaveLength(1);
      const knoepfeE = finden(b, "data-aktion", "erinnern").filter((k) => !k.props.disabled);
      expect(knoepfeE.length).toBeGreaterThan(0);
      const vorher = store()._stand().teamPost.length;
      knoepfeE[0].props.onClick(); b = await rendern(e, R, 1);
      const vs = alle(b, (n) => n.props && n.props["aria-label"] === "Vorschau der Erinnerung");
      expect(vs).toHaveLength(1);
      expect(text(vs[0])).toMatch(/Tagesbericht/);
      attr(b, "data-aktion", "senden").props.onClick(); await ruhe(); b = await rendern(e, R, 6);
      expect(store()._stand().teamPost.length).toBe(vorher + 1);
      expect(text(b)).toContain("Über Team gesendet.");
      expect(text(b)).toContain("Heute schon erinnert");
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });
  });

  // ---------------------------------------------------------------- ⑤
  describe("⑤ Datenschutzhinweis et « Meine Daten » (Auskunft)", () => {
    it("la carte Art. 13 tant qu'elle n'est pas confirmée ; « Verstanden » ; puis « Meine Daten » : le sommaire et une année", async () => {
      await angabenVoll(repoM.tagesberichtRepository);   // r4 : la clé an suppose les Angaben complètes
      const e = <MeinT heute={HEUTE} ansicht="kw" />;
      let b = await rendern(e, R, 6);
      const verstanden = finden(b, "data-anker", "tagesbericht.datenschutz.verstanden");
      expect(verstanden).toHaveLength(1);
      verstanden[0].props.onClick(); await ruhe(); b = await rendern(e, R, 6);
      expect(finden(b, "data-anker", "tagesbericht.datenschutz.verstanden")).toHaveLength(0);
      attr(b, "data-anker", "tagesbericht.datenschutz.daten").props.onClick(); b = await rendern(e, R, 6);
      const md = alle(b, (n) => String(n.props && n.props.className || "").split(" ").includes("tb-meine-daten"));
      expect(md.length).toBeGreaterThan(0);
      expect(text(md[0])).toMatch(/2026/);
      const zeigen = finden(b, "data-anker", "tagesbericht.meine-daten.anzeigen");
      expect(zeigen.length).toBeGreaterThan(0);
      zeigen[0].props.onClick(); b = await rendern(e, R, 6);
      expect(alle(b, (n) => String(n.props && n.props.className || "").includes("tb-meine-daten-tag")).length).toBeGreaterThan(0);
      expect(text(b)).not.toMatch(UUID);   // l'Auskunft ne montre pas d'uuid
      expect(baumBefunde(b)).toEqual([]);
      expect(KONSOLE).toEqual([]);
    });

    it("clé datenschutz AUS : « Wer liest meinen Bericht? » d'hier, aucune lecture du Hinweis", async () => {
      an({ ...ALLE_AN, [schluessel("datenschutz")]: "aus" });
      const b = await rendern(<MeinT heute={HEUTE} ansicht="kw" />, R, 6);
      expect(finden(b, "data-anker", "tagesbericht.datenschutz")).toHaveLength(1);
      expect(finden(b, "data-anker", "tagesbericht.datenschutz.verstanden")).toHaveLength(0);
    });
  });
});
