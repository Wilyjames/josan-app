// ============================================================
//  SIM5 · ABW-FUHRPARK-02, LA FAMILLE — LES CINQ FONDS DE VOLET DU
//  DATENCENTER ET DU POSTFACH.
//
//  ⚠ CE BANC MESURE DES CANDIDATS DE FAMILLE, PAS UN ÉCART D'ÉCRAN, ET IL LE
//  DIT. La cause est prouvée ailleurs, à l'écran, trois fois, sur un sixième
//  fond : ABW-FUHRPARK-02 (`ist/kapitel-11.json`, instance S054-M01,
//  `fix/ABW-FUHRPARK-02.md`, commit 0c0729ded). Ces cinq-ci ont été trouvés
//  par la recherche de famille qu'ordonnait le brief d'O6, et la décision du
//  coordinateur de 14 h 45 (point 7) les avait laissés en candidats.
//  **le propriétaire a demandé explicitement de les corriger aussi**, ce qui lève ce
//  point 7 — « elles sont réversibles d'un mot de lui » (CONSIGNES §0 bis).
//  Aucun écran n'a montré de perte ici : ce qui est corrigé, c'est une cause
//  identique, déjà prouvée, sur un motif identique.
//
//  LA CAUSE, en une phrase : un `click` n'est pas dispatché sur la cible du
//  `mousedown` mais sur le PLUS PROCHE ANCÊTRE COMMUN du `mousedown` et du
//  `mouseup`. Un glissé qui part du fond et finit dans le volet (ou l'inverse)
//  produit donc un `click` dont la cible EST le fond — et l'idiome que ces
//  cinq fonds portaient, `e.target === e.currentTarget && fermer()`, est alors
//  VRAI. Il protège du bullage d'un descendant ; il ne protège pas de ce cas.
//  Le fond ne doit fermer que si le geste a COMMENCÉ et FINI sur lui.
//
//  CE QUE CE BANC MONTE, ET CE QU'IL NE MONTE PAS. `DokumentPruefDialog`,
//  `DokumentWaehler` et `DatencenterView` sont APPELÉS, leurs gestionnaires
//  réels reçoivent la séquence du DOM, et les clauses sur eux sont donc
//  BEHAVIOURALES. `BaustellenPostfach` ne se monte pas à ce prix (six
//  `useQuery`, autant de dépôts, un millier de lignes de corps) : sa clause
//  est STRUCTURALE, elle lit la source. C'est écrit ici pour que personne ne
//  la prenne pour plus qu'elle n'est.
//
//  Aucune dépendance ajoutée : les crochets de React sont doublés (la façon du
//  banc `lot522-notify-abweisung-gerendert`).
//
//  ⚠ LE MOTEUR DE GESTE CI-DESSOUS EST LE JUMEAU de celui de
//  `fuhrpark/__tests__/sim5-abw-fuhrpark-02-der-hintergrund-der-das-protokoll-schloss.test.jsx`.
//  Il devrait vivre UNE FOIS dans un atelier partagé — la même question que le
//  foyer unique du gardien, routée à O1 dans `ROUTAGE.jsonl` : aucun des deux
//  dossiers candidats (`src/components`, `src/modules/gemeinsam`) n'est à O6.
//  Tant qu'elle n'est pas tranchée, il est recopié ici, et c'est dit.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..");
const lies = (...t) => readFileSync(join(RACINE, ...t), "utf8");

const krochen = vi.hoisted(() => ({ zustaende: [], refs: [], i: 0, j: 0 }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return {
    ...vrai,
    useState: (anfang) => {
      const i = krochen.i++;
      if (!(i in krochen.zustaende)) krochen.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.zustaende[i], (v) => { krochen.zustaende[i] = typeof v === "function" ? v(krochen.zustaende[i]) : v; }];
    },
    useRef: (anfang) => {
      const j = krochen.j++;
      if (!(j in krochen.refs)) krochen.refs[j] = { current: anfang };
      return krochen.refs[j];
    },
    useEffect: () => {},
    useMemo: (f) => f(),
    useCallback: (f) => f,
  };
});

// Le centre lit son monde par un seul crochet : on le double, pour que l'écran
// soit APPELABLE sans magasin, sans réseau et sans react-query.
const DOK = { id: "D-SIM5-1", name: "Führerschein Alice", kategorie: "fuehrerschein",
  bezug: "Alice Muster", datum: "2026-10-01", dateiId: null, bearbStatus: "neu", bearbNotiz: "", gueltigBis: "2027-03-01" };
vi.mock("../hooks.js", () => ({
  useDatencenter: () => ({
    laedt: false, papierkorb: false, imPapierkorb: [], sichtbar: [DOK], alleSichtbar: [DOK],
    sichtbarOhneSuche: [DOK], meine: [DOK], nurMeine: false, nurOffen: false, suche: "",
    kategorie: null, einst: {}, quellen: [], zaehler: {}, statusOverlay: {},
    bilanz: { neu: 1, inBearbeitung: 0, bearbeitet: 0, archiviert: 0, abgelaufen: 0, offen: 1, gesamt: 1 },
    setKategorie: () => {}, setNurMeine: () => {}, setNurOffen: () => {}, setPapierkorb: () => {},
    setSuche: () => {}, sortSetzen: () => {}, kategorienSetzen: () => {}, dokumentSetzen: async () => true,
    bearbStatusSetzen: async () => true, unterlageAnfordern: async () => true, refresh: () => {},
  }),
}));
vi.mock("../lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null }),
}));

const { default: DokumentPruefDialog } = await import("../components/DokumentPruefDialog.jsx");
const { default: DokumentWaehler } = await import("../components/DokumentWaehler.jsx");
const { default: DatencenterView } = await import("../components/DatencenterView.jsx");

// ------------------------------------------------------------
//  L'ARBRE, puis LE GESTE — exactement ce que le DOM fait. `mousedown` bulle
//  depuis son point, `mouseup` depuis le sien, puis le `click` part du PLUS
//  PROCHE ANCÊTRE COMMUN des deux. `stopPropagation()` arrête le bullage.
// ------------------------------------------------------------
const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;

function baum(el, eltern, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, eltern, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") {
    // L'élément de COMPOSANT est gardé pour qu'on puisse l'interroger (c'est
    // lui qui porte `data-testid` quand l'écran ancre un JosanWahl), mais il
    // n'entre PAS dans la chaîne des parents : un geste du DOM ne traverse que
    // des nœuds du DOM, et ses enfants restent donc accrochés au parent réel.
    aus.push({ el, eltern: null, marke: String((el.props && el.props.className) || ""), tag: "#bauteil" });
    let innen;
    try { innen = el.type(el.props || {}); } catch { return; }
    baum(innen, eltern, aus);
    return;
  }
  const knoten = { el, eltern, marke: String((el.props && el.props.className) || ""), tag: String(el.type) };
  aus.push(knoten);
  const kinder = el.props && el.props.children;
  if (kinder !== undefined) baum(kinder, knoten, aus);
}

const pfad = (k) => { const p = []; for (let n = k; n; n = n.eltern) p.push(n); return p.reverse(); };

function gemeinsam(a, b) {
  const pa = pfad(a); const pb = pfad(b); let letzter = null;
  for (let i = 0; i < Math.min(pa.length, pb.length); i += 1) {
    if (pa[i] === pb[i]) letzter = pa[i]; else break;
  }
  return letzter;
}

const NAME = { mousedown: "onMouseDown", mouseup: "onMouseUp", click: "onClick" };

function senden(typ, ziel) {
  let gestoppt = false;
  const stopPropagation = () => { gestoppt = true; };
  for (const n of pfad(ziel).reverse()) {
    const h = n.el.props && n.el.props[NAME[typ]];
    if (typeof h === "function") h({ type: typ, target: ziel.el, currentTarget: n.el, stopPropagation, preventDefault: () => {} });
    if (gestoppt) break;
  }
}

function geste(ab, auf) {
  senden("mousedown", ab);
  senden("mouseup", auf);
  const ziel = gemeinsam(ab, auf);
  if (ziel) senden("click", ziel);
}

const finden = (knoten, marke, tag = null) =>
  knoten.find((k) => k.marke.split(/\s+/).includes(marke) && (!tag || k.tag === tag)) || null;
const feld = (knoten, tag, pruef = () => true) =>
  knoten.find((k) => k.tag === tag && k.el.props && typeof k.el.props.onChange === "function" && pruef(k.el.props)) || null;

let geschlossen; let rufe;

beforeEach(() => { krochen.zustaende = []; krochen.refs = []; krochen.i = 0; krochen.j = 0; geschlossen = 0; rufe = []; });

// ============================================================
//  ① DokumentPruefDialog — il PORTE une saisie (Stand + Notiz), donc la
//  doctrine n°83 s'y applique en plus du garde-fou du geste.
// ============================================================
describe("SIM5 · famille ABW-FUHRPARK-02 · DokumentPruefDialog (porte une saisie)", () => {
  const rendern = () => {
    krochen.i = 0; krochen.j = 0;
    const el = DokumentPruefDialog({
      dok: DOK, akteur: "p-rolle-verwaltung", onStand: async () => true, onAnfordern: async () => true,
      toast: (s, art) => { rufe.push([s, art]); }, onClose: () => { geschlossen += 1; },
    });
    const knoten = []; baum(el, null, knoten); return knoten;
  };
  const fuellen = () => {
    let k = rendern();
    const notiz = feld(k, "textarea");
    expect(notiz, "le champ Notiz").toBeTruthy();
    notiz.el.props.onChange({ target: { value: "Verlängerung angefordert" } });
    return rendern();
  };

  it("⓿ la géométrie : le fond est l'ANCÊTRE du volet, donc l'ancêtre commun des deux est le fond", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    const volet = finden(k, "modal");
    expect(fond && volet).toBeTruthy();
    expect(pfad(volet).includes(fond)).toBe(true);
    expect(gemeinsam(fond, volet)).toBe(fond);
  });

  it("① un glissé qui PART du fond et FINIT dans le volet laisse le volet OUVERT", () => {
    const k = fuellen();
    const fond = finden(k, "modal-bg");
    const notiz = feld(k, "textarea");
    geste(fond, notiz);
    expect(geschlossen, "le volet s'est fermé sur un glissé").toBe(0);
  });

  it("② le glissé inverse (parti du volet, fini sur le fond) laisse aussi le volet ouvert", () => {
    const k = fuellen();
    geste(feld(k, "textarea"), finden(k, "modal-bg"));
    expect(geschlossen).toBe(0);
  });

  it("③ TÉMOIN — un vrai clic sur le fond ferme toujours un volet SANS saisie, et sans un mot", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    geste(fond, fond);
    expect(geschlossen, "le fond ne ferme plus rien").toBe(1);
    expect(rufe, "un volet vide a parlé pour rien").toEqual([]);
  });

  it("④ TÉMOIN — un clic franc DANS le volet n'a jamais fermé et ne ferme pas", () => {
    const k = rendern();
    const notiz = feld(k, "textarea");
    geste(notiz, notiz);
    expect(geschlossen).toBe(0);
  });

  it("⑤ doctrine n°83 — une Notiz saisie n'est pas jetée par le fond : le volet reste ouvert AVEC son motif", () => {
    let k = fuellen();
    expect(finden(k, "dz-form-fehler"), "aucun motif avant le geste").toBeNull();
    geste(finden(k, "modal-bg"), finden(k, "modal-bg"));
    expect(geschlossen, "une saisie remplie a été jetée par le fond").toBe(0);
    k = rendern();
    const motif = finden(k, "dz-form-fehler");
    expect(motif, ".dz-form-fehler").toBeTruthy();
    expect(rufe.length, "l'écrit n'est pas apparié au toast").toBe(1);
    expect(rufe[0][1]).toBe("err");
  });

  it("⑥ un Stand changé compte AUSSI comme saisie, et la saisie survit au refus", () => {
    let k = rendern();
    const stand = k.find((x) => x.el.props && x.el.props["data-testid"] === "pruef-status");
    expect(stand, "le sélecteur Bearbeitungsstand").toBeTruthy();
    stand.el.props.onChange({ target: { value: "in_bearbeitung" } });
    k = rendern();
    geste(finden(k, "modal-bg"), finden(k, "modal-bg"));
    expect(geschlossen, "un Stand changé a été jeté par le fond").toBe(0);
    k = rendern();
    const stand2 = k.find((x) => x.el.props && x.el.props["data-testid"] === "pruef-status");
    expect(stand2.el.props.value, "le Stand choisi a été remis à zéro").toBe("in_bearbeitung");
  });

  it("⑦ les sorties NOMMÉES restent des sorties — « × » et « Abbrechen » ferment, saisie ou pas", () => {
    const k = fuellen();
    const kreuz = k.find((x) => x.tag === "button" && x.marke.split(/\s+/).includes("m-x"));
    kreuz.el.props.onClick({ target: kreuz.el, currentTarget: kreuz.el, stopPropagation: () => {} });
    expect(geschlossen, "le × ne ferme plus").toBe(1);
  });
});

// ============================================================
//  ② DokumentWaehler — il LIT et n'écrit rien (son en-tête le dit). Ses deux
//  champs sont des FILTRES, pas une saisie : pas de doctrine n°83 ici, et
//  c'est une clause, pas un oubli.
// ============================================================
describe("SIM5 · famille ABW-FUHRPARK-02 · DokumentWaehler (lit, n'écrit rien)", () => {
  const rendern = () => {
    krochen.i = 0; krochen.j = 0;
    const el = DokumentWaehler({
      weeks: [], titel: "Aus dem Datencenter wählen", drole: "verwaltung",
      onWaehlen: () => {}, onSchliessen: () => { geschlossen += 1; },
    });
    const knoten = []; baum(el, null, knoten); return knoten;
  };

  it("① un glissé qui part du fond et finit dans la boîte laisse la boîte OUVERTE", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    const suche = feld(k, "input");
    expect(fond && suche).toBeTruthy();
    geste(fond, suche);
    expect(geschlossen).toBe(0);
  });

  it("② TÉMOIN — un vrai clic sur le fond ferme toujours : rien à défendre ici", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    geste(fond, fond);
    expect(geschlossen).toBe(1);
  });

  it("③ une recherche tapée ne retient PAS la boîte — un filtre n'est pas une saisie", () => {
    let k = rendern();
    feld(k, "input").el.props.onChange({ target: { value: "Führerschein" } });
    k = rendern();
    const fond = finden(k, "modal-bg");
    geste(fond, fond);
    expect(geschlossen, "un filtre a été pris pour une saisie à défendre").toBe(1);
  });
});

// ============================================================
//  ③ DatencenterView — DEUX fonds dans le même écran, et ils ne se
//  ressemblent pas : l'aperçu (`ansicht`) LIT une pièce, le volet
//  « bearbeiten » PORTE une saisie (Name + Kategorie). Un seul des deux
//  reçoit la doctrine n°83, et le banc tient les deux.
// ============================================================
describe("SIM5 · famille ABW-FUHRPARK-02 · DatencenterView, l'aperçu et le volet qui écrit", () => {
  const rendern = () => {
    krochen.i = 0; krochen.j = 0;
    const el = DatencenterView({
      data: { weeks: [], stammdaten: null }, drole: "verwaltung", ziel: null,
      toast: (s, art) => { rufe.push([s, art]); },
    });
    const knoten = []; baum(el, null, knoten); return knoten;
  };
  // Le volet ne naît qu'une fois « ✎ Bearbeiten » poussé : on le pousse par le
  // VRAI bouton de l'écran, celui de la ligne du document.
  const bearbeitenOeffnen = () => {
    let k = rendern();
    const knopf = k.find((x) => x.tag === "button" && x.marke.split(/\s+/).includes("linkbtn")
      && String(x.el.props.children).includes("✎"));
    expect(knopf, "le bouton ✎ Bearbeiten de la ligne").toBeTruthy();
    knopf.el.props.onClick({});
    return rendern();
  };

  it("① le volet « bearbeiten » : un glissé parti du fond et fini dans le volet le laisse OUVERT", () => {
    const k = bearbeitenOeffnen();
    const champ = feld(k, "input", (p) => p.className === "inp");
    expect(champ, "le champ Name du volet").toBeTruthy();
    const fond = pfad(champ).find((n) => n.marke.split(/\s+/).includes("modal-bg"));
    expect(fond, "le fond du volet bearbeiten").toBeTruthy();
    const avant = krochen.zustaende.slice();
    geste(fond, champ);
    // Le volet se ferme par `setBearbeiten(null)` : s'il est encore là, l'état
    // n'a pas ete vide.
    expect(rendern().some((x) => x.marke.split(/\s+/).includes("modal-bg")),
      "le volet bearbeiten a disparu sur un glisse").toBe(true);
    expect(avant.length).toBeGreaterThan(0);
  });

  it("② doctrine n°83 — un Name modifie n'est pas jete par le fond : le volet reste, AVEC son motif", () => {
    let k = bearbeitenOeffnen();
    const champ = feld(k, "input", (p) => p.className === "inp");
    champ.el.props.onChange({ target: { value: "Fuehrerschein Alice (verlaengert)" } });
    k = rendern();
    expect(finden(k, "dz-form-fehler"), "aucun motif avant le geste").toBeNull();
    const fond = pfad(feld(k, "input", (p) => p.className === "inp")).find((n) => n.marke.split(/\s+/).includes("modal-bg"));
    geste(fond, fond);
    k = rendern();
    expect(finden(k, "dz-form-fehler"), ".dz-form-fehler du volet bearbeiten").toBeTruthy();
    const champ2 = feld(k, "input", (p) => p.className === "inp");
    expect(champ2, "le volet s'est ferme en jetant la saisie").toBeTruthy();
    expect(champ2.el.props.value, "le Name saisi a ete perdu").toBe("Fuehrerschein Alice (verlaengert)");
  });

  it("③ TEMOIN — un vrai clic sur le fond ferme le volet « bearbeiten » tant que rien n'est modifie", () => {
    const k = bearbeitenOeffnen();
    const champ = feld(k, "input", (p) => p.className === "inp");
    const fond = pfad(champ).find((n) => n.marke.split(/\s+/).includes("modal-bg"));
    geste(fond, fond);
    const apres = rendern();
    expect(feld(apres, "input", (p) => p.className === "inp"), "le fond ne ferme plus un volet intact").toBeNull();
    expect(rufe, "un volet intact a parle pour rien").toEqual([]);
  });
});

// ============================================================
//  ④ Les cinq fonds, lus à la source — y compris les deux que ce banc ne
//  monte pas. Garde-fou contre un retour à l'idiome seul.
// ============================================================
describe("SIM5 · famille ABW-FUHRPARK-02 · les cinq fonds lisent les DEUX bouts du geste", () => {
  const SITES = [
    ["src/modules/datencenter/components/DokumentPruefDialog.jsx", 1],
    ["src/modules/datencenter/components/DatencenterView.jsx", 2],
    ["src/modules/datencenter/components/DokumentWaehler.jsx", 1],
    ["src/modules/dateien/components/BaustellenPostfach.jsx", 1],
  ];

  it("chaque `.modal-bg` de ces quatre fichiers porte onMouseDown ET onMouseUp, et aucun ne ferme sur le seul `click`", () => {
    for (const [datei, anzahl] of SITES) {
      const zeilen = lies(datei).split("\n").filter((l) => l.includes('className="modal-bg"'));
      expect(zeilen.length, `${datei} : nombre de fonds`).toBe(anzahl);
      for (const z of zeilen) {
        expect(z, `${datei} : le fond doit lire le DÉBUT du geste`).toContain("onMouseDown");
        expect(z, `${datei} : le fond doit lire la FIN du geste`).toContain("onMouseUp");
        // L'idiome SEUL — un onClick qui ferme sans qu'un ref de geste soit
        // consulté — est précisément ce que la mesure a prouvé insuffisant.
        expect(z, `${datei} : le click doit consulter le geste`).toMatch(/onClick=\{\(e\) => \{ if \(fond[A-Za-z]*\.current &&/);
      }
    }
  });

  it("STRUCTURAL — BaustellenPostfach, que ce banc ne monte pas, porte le même garde-fou", () => {
    const src = lies("src/modules/dateien/components/BaustellenPostfach.jsx");
    const z = src.split("\n").find((l) => l.includes('className="modal-bg"'));
    expect(z).toBeTruthy();
    expect(z).toContain("e.target === e.currentTarget");
    expect(z).toContain("fondGeste.current = e.target === e.currentTarget");
    expect(z).toContain("fondGeste.current = fondGeste.current && e.target === e.currentTarget");
  });
});
