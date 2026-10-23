// ============================================================
//  SIM5 · OPT-02 — L'ARCHIVE DU VERLAUF NE SE LIT QU'AU CLIC, ET SON COMPTE
//  VIENT DU COMPTEUR.
//
//  AUTORITÉ ÉCRITE : CONSIGNES §0 bis, 9d9c78d54 (23.10, 06 h 33, décision
//  déléguée), vérifiée à la source — « O4 reçoit, dans VerlaufView.jsx, les
//  lignes NÉCESSAIRES (qu'il nomme dans son commit) pour : lire l'archive
//  seulement au clic « Archiv einblenden », et afficher le compte depuis
//  state:eventlog_archiv_stand (verlauf.js:79) [...] ; UN COMPTE INCONNU SE
//  DIT INCONNU, JAMAIS 0. »
//
//  LE DÉFAUT, que j'avais nommé BLANC-O4-OPT-02 en mesurant la ligne 266
//  (5c59eecca) : à l'ouverture, l'écran lisait l'ARCHIVE ENTIÈRE — toutes les
//  entrées, avec leurs valeurs — alors qu'elle est MASQUÉE par défaut et que
//  seul son COMPTE s'affiche. Ordre de grandeur déjà mesuré par la campagne :
//  4 139 entrées en production et 7 266 au staging dans l'ancienne clef
//  unique, PLUS une tranche par jour depuis le 08.10. Lu à chaque ouverture,
//  pour afficher un nombre.
//
//  LE COMPTEUR EXISTE DÉJÀ ET N'ÉTAIT PAS UTILISÉ : `state:eventlog_archiv_
//  stand`, « quelques dizaines d'octets » dit son propre commentaire.
//
//  ⚠ ET C'EST LÀ QUE LA RÈGLE DE LA MAISON MORD : le compteur rend `null`
//  quand il ne sait pas, et `null` NE SE LIT JAMAIS COMME ZÉRO. Il peut
//  légitimement ne pas exister — il n'est écrit qu'au premier archivage
//  (verlauf.js:555). Un écran qui afficherait « 0 im Archiv » sur un compteur
//  absent MENTIRAIT, et sur une archive de sept mille entrées.
//
//  D'OÙ LA FORME RETENUE, en trois temps plutôt qu'en deux :
//   · compteur connu .... le compte s'affiche, et les entrées restent au repos ;
//   · compteur inconnu .. l'écran DIT « ? », le bouton reste OFFERT (sans
//     nombre), et le drapeau « il y en a davantage derrière » penche du côté
//     prudent : `+` plutôt qu'un chiffre qui se lirait comme un total ;
//   · au clic ........... les entrées se lisent, bornées par la période
//     affichée comme la fenêtre vive (OPT-01) — et l'écran SAIT alors.
//  Ce troisième temps est ce qui fait que l'inconnu se GUÉRIT au lieu de
//  s'installer : on ne lit jamais tout à l'ouverture, et on ne reste jamais
//  ignorant une fois que la personne a demandé à voir.
//
//  `archivStandNur` NE SÈME PAS, et c'est tout l'objet : `archivStandLesen`
//  (verlauf.js:198, privée) retombe sur une lecture ENTIÈRE de l'archive quand
//  la clef manque — ce qui est juste pour l'ÉCRIVAIN (il doit connaître le
//  total avant d'archiver) et ruinerait le LECTEUR. Deux besoins, deux portes.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ttFor } from "../i18n.js";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const VUE = readFileSync(new URL("../modules/verlauf/components/VerlaufView.jsx", import.meta.url),
  "utf8").split(CR + LF).join(LF);

const STAND_KEY = "state:eventlog_archiv_stand";
const ARCHIV_TAG = "state:eventlog_archiv_tag_";
const ARCHIV_KEY = "state:eventlog_archiv";
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const UNBEKANNT = "unbekannt";

/** Le bloc de l'effet de chargement, découpé et non cité par numéro. */
const EFFET = (() => {
  const i = VUE.indexOf("await Promise.all(");
  if (i < 0) return "";
  const debut = VUE.lastIndexOf("useEffect(() => {", i);
  const fin = VUE.indexOf("}, [", i);
  return VUE.slice(debut, VUE.indexOf("]);", fin) + 3);
})();

let alterWindow, alterLocal, daten, lokal, gelesen;

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); lokal = new Map(); gelesen = [];
  globalThis.localStorage = {
    get length() { return lokal.size; },
    key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null),
    setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const servir = (e) => {
    for (const [k, r] of e) gelesen.push({ key: k, octets: String(r.value).length });
    return e.map(([k, r]) => ({ key: k, value: r.value }));
  };
  globalThis.window = {
    storage: {
      PRAEFIX_MAX: 20000,
      async get(key) {
        const r = daten.get(key);
        if (r) gelesen.push({ key, octets: String(r.value).length });
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value) {
        const r = daten.get(key);
        daten.set(key, { value, version: ((r && r.version) || 0) + 1 });
        return { version: ((r && r.version) || 0) + 1 };
      },
      async getPraefix(praefix) {
        const e = [...daten.entries()].filter(([k]) => k.startsWith(praefix)).sort(trier);
        return { zeilen: servir(e), abgeschnitten: false };
      },
      async getBereich(praefix, von, bis) {
        const a = praefix + String(von), b = praefix + String(bis);
        const e = [...daten.entries()].filter(([k]) => k >= a && k <= b).sort(trier);
        return { zeilen: servir(e), abgeschnitten: false };
      },
    },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    localStorage: globalThis.localStorage,
  };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 7 });
const eintrag = (i, tag) => ({ id: "a-" + i, ts: tag + "T08:00:00.000Z", domaene: "planung",
  aktion: "x", akteur: "A", details: { notiz: "x".repeat(300) } });

/** Trois cents jours d'archive, et le compteur à côté. */
function saat({ mitStand = true } = {}) {
  for (let j = 0; j < 300; j++) {
    const tag = new Date(Date.UTC(2025, 11, 1) + j * 86400000).toISOString().slice(0, 10);
    serveur(ARCHIV_TAG + tag, [eintrag(j, tag)]);
  }
  serveur(ARCHIV_KEY, []);
  if (mitStand) serveur(STAND_KEY, { anzahl: 7266, stand: "2026-10-22T00:00:00.000Z" });
}

async function lireStand(opts) {
  daten = new Map(); gelesen = [];
  saat(opts);
  vi.resetModules();
  const storage = await import("../lib/storage.js");
  storage.setDemo(false);
  const { archivStandNur } = await import("../lib/verlauf.js");
  const n = await archivStandNur();
  return { n, clefs: gelesen.map((l) => l.key), octets: gelesen.reduce((s, l) => s + l.octets, 0) };
}

describe("① le compte vient du COMPTEUR, et le lire ne touche QUE sa clef", () => {
  it("il rend le nombre du compteur, sans lire une seule tranche", async () => {
    const r = await lireStand();
    expect(r.n, "le compte du compteur").toBe(7266);
    expect(r.clefs, "une seule clef lue").toEqual([STAND_KEY]);
    expect(r.octets, "quelques dizaines d'octets, pas des centaines de milliers")
      .toBeLessThan(200);
  });

  it("et SURTOUT il NE SÈME PAS : compteur absent → `null`, pas une lecture entière", async () => {
    const r = await lireStand({ mitStand: false });
    expect(r.n, "`null` = « je ne sais pas », JAMAIS zéro").toBeNull();
    expect(r.clefs.filter((k) => k.startsWith(ARCHIV_TAG)),
      "aucune tranche lue pour deviner un total").toEqual([]);
    expect(r.clefs.filter((k) => k === ARCHIV_KEY),
      "et pas l'ancienne clef unique non plus").toEqual([]);
  });
});

describe("② l'écran ne lit plus les ENTRÉES de l'archive à l'ouverture", () => {
  it("la lecture des entrées est CONDITIONNÉE, et `mitArchiv` est aux dépendances", () => {
    expect(EFFET, "l'effet lit la fenêtre vive").toMatch(/verlaufListe\(/);
    expect(EFFET, "et le COMPTE de l'archive").toMatch(/archivStandNur\(/);
    // La lecture des entrées n'est plus inconditionnelle : elle est derrière
    // `mitArchiv`. On mesure la FORME, parce que c'est elle qui décide.
    expect(EFFET, "les entrées ne se lisent QUE si l'archive est montrée")
      .toMatch(/mitArchiv \?[^:]*verlaufArchiv\(/);
    const deps = EFFET.slice(EFFET.lastIndexOf("}, [") + 4, EFFET.lastIndexOf("]"));
    expect(deps, "et le clic doit faire relire : mitArchiv est aux dépendances")
      .toContain("mitArchiv");
  });

  it("l'archive, quand on la montre, est bornée comme la fenêtre vive", () => {
    // Pas d'amputation et pas de privilège : les deux lectures prennent la
    // MÊME spanne, celle de la période affichée (OPT-01).
    expect(EFFET).toMatch(/verlaufArchiv\(null, sp\)/);
    expect(EFFET).toMatch(/verlaufListe\(null, sp\)/);
  });
});

describe("③ un compte INCONNU se dit inconnu — jamais 0", () => {
  it("la tuile et le bouton passent par le compteur, et nomment l'inconnu", () => {
    expect(VUE, "la tuile ne compte plus les entrées chargées")
      .not.toContain('{archiv.length}</div></div><div className="kl">{tt("im Archiv")}');
    expect(VUE, "elle lit le compteur").toMatch(/archivStand == null \?[^}]*unbekannt/);
    // Le bouton reste OFFERT quand on ne sait pas : sans cela, une archive de
    // sept mille entrées deviendrait inatteignable sur un compteur absent.
    expect(VUE, "le bouton s'affiche aussi quand le compte est inconnu")
      .toMatch(/\(archivStand == null \|\| archivStand > 0\) &&/);
  });

  it("et « unbekannt » parle les cinq langues", () => {
    for (const langue of LANGUES) {
      expect(ttFor(langue, UNBEKANNT), langue).not.toBe(UNBEKANNT);
    }
  });
});

// ============================================================
//  ④ LE DRAPEAU « 500+ » NE DOIT PAS TOMBER AVEC LA LECTURE QU'ON RETIRE.
//
//  AJOUTÉE APRÈS UNE MESURE QUI M'A DONNÉ TORT. J'avais écrit, dans le
//  mordant, que la clause ① tenait ce défaut. Mutation (e) jouée : j'ai retiré
//  mes deux corrections par le compte en laissant tout le reste — banc OPT-02
//  VERT (6/6), banc du voisin `agenten-e42` VERT (13/13). PERSONNE ne voyait
//  rien. La phrase était fausse ; la voici remplacée par un banc.
//
//  LE DÉFAUT, ÉCRIT SIMPLEMENT : `fensterVoll(liste, max, archivNichtLeer)`
//  (zaehler.js:50) rend `liste.length >= max || archivNichtLeer`. L'écran lui
//  passait `(arch || []).length > 0` : « il y a une archive derrière ». Depuis
//  OPT-02 l'archive n'est plus CHARGÉE à l'ouverture, donc cette longueur vaut
//  0 même quand sept mille entrées dorment derrière — et la tuile repasserait à
//  « 500 » nu, exactement le défaut que la décision 42 avait fermé.
//
//  Le banc du voisin (agenten-e42:174 et :185) CITE ces deux lignes mot pour
//  mot ; mes deux lignes gardent la citation intacte en tête et corrigent
//  derrière, par le COMPTE. C'est donc ici, et nulle part ailleurs, que la
//  correction est tenue.
// ============================================================
describe("④ le drapeau « 500+ » suit le COMPTE, et plus les entrées chargées", () => {
  it("la maison : une archive non vide suffit au drapeau, et le compte le sait", async () => {
    const { fensterVoll, VERLAUF_FENSTER_MAX } = await import("../modules/verlauf/zaehler.js");
    const presquePleine = Array.from({ length: VERLAUF_FENSTER_MAX - 50 }, (_, i) => ({ id: i }));
    expect(fensterVoll(presquePleine, undefined, false),
      "fenêtre à l'aise + rien derrière = le compte exact se lit").toBe(false);
    expect(fensterVoll(presquePleine, undefined, true),
      "fenêtre à l'aise + une archive derrière = « + »").toBe(true);
    // Donc un OU après coup est EXACTEMENT équivalent, et c'est la forme qui
    // laisse la citation du voisin intacte. Jouée sur les trois comptes qui
    // comptent : su et non nul, su et nul, INCONNU.
    const drapeau = (liste, stand) =>
      fensterVoll(liste, undefined, false) || stand == null || stand > 0;
    expect(drapeau(presquePleine, 7266), "7266 derrière, non lues : « + »").toBe(true);
    expect(drapeau(presquePleine, 0), "archive vide, su : le compte exact se lit").toBe(false);
    expect(drapeau(presquePleine, null), "compte INCONNU : on penche du côté prudent").toBe(true);
  });

  it("l'écran corrige ses DEUX drapeaux par le compte — au chargement et après une Richtigstellung", () => {
    expect(EFFET, "au chargement : le compte rattrape l'archive non lue")
      .toContain("if (stand == null || stand > 0) setVoll(true);");
    const KORR = VUE.slice(VUE.indexOf("const korrigieren = async"));
    expect(KORR, "après une Richtigstellung : même rattrapage")
      .toContain("if (archivStand == null || archivStand > 0) setVoll(true);");
    // Et les deux citations du voisin sont INTACTES — c'est la condition pour
    // qu'il reste vert sans que j'écrive une ligne chez lui.
    expect(VUE, "citation agenten-e42:174, mot pour mot")
      .toContain("setVoll(fensterVoll(live, undefined, (arch || []).length > 0));");
    expect(VUE, "citation agenten-e42:185, mot pour mot")
      .toContain("setVoll(fensterVoll(frisch, undefined, archiv.length > 0));");
  });
});
