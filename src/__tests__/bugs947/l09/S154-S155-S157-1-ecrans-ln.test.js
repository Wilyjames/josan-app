// ============================================================
//  BUGS-947 · LOT L09 — LES ÉCRANS DU LN-MANAGEMENT.
//
//  S155-1 (`LnManagementView.jsx`) — cinq envois partaient sans `catch` :
//  `akzeptieren`, `ablehnenSenden`, `schreibenSenden`, `zeitraumManuellSenden`,
//  `boxAkzeptieren` et le choix du Datencenter. Le hook toaste son propre
//  refus, mais la PORTE jette aussi (mois clos depuis S159-1, droit
//  d'écriture) : la promesse rejetée finissait en `unhandledrejection` — le
//  clic ne faisait rien, sans un mot, et le panneau se refermait quand même.
//
//  S154-7 — `klaerDateien` n'était vidé qu'après un envoi RÉUSSI : des
//  fichiers choisis sur la Schicht A repartaient avec la question de la
//  Schicht B.
//
//  S154-8 — `entschTxt` était UNE chaîne pour tous les fils de Klärung :
//  taper dans l'un remplissait les autres, et « Abschließen » pouvait clore
//  un voisin avec le texte du premier — ou avec rien du tout.
//
//  S154-5 — `start(b)` d'un Tankbeleg reposait toujours lundi→dimanche et
//  ignorait la période déjà attribuée : rouvrir un Beleg pour corriger sa
//  NOTE le réattribuait à la semaine entière.
//
//  S154-4 — `LnPruefPanel` recevait `mgmt.liste` comme « alleWochen » : le
//  Mehrerlöspotenzial du §8.1 se calculait sur la seule semaine affichée.
//
//  S155-5 / S155-6 — la clôture documentaire d'une KW se décidait sur la
//  couverture AFFICHÉE (bornes de l'écran, filtre de chantier, filtres de
//  file). S155-7 / S155-8 — une période à moitié remplie partait à `null`,
//  une période à l'envers partait telle quelle. S155-2 — l'infobulle du
//  bouton promettait la clôture pendant qu'une écriture tournait.
//
//  S157-1 (`LnwTab.jsx`) — la clé de dédoublonnage couvrait les lignes
//  « alt » comme celles du plan : deux Kästen portant chacun une ligne
//  saisie à la main, mêmes bornes et même quantité, se repliaient en une.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb, bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { kwSpanneVonTag, kwVonIso } from "../../../modules/ln/postfach.js";
import { lnManagementListe } from "../../../modules/ln/management.js";
import { lmvQuelle } from "../../../modules/ln/__tests__/_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const VUE = lmvQuelle();
const POSTFACH_VUE = lies("../../../modules/ln/components/LnPostfach.jsx");
// LnwTab.jsx : le bloc S157-1 vit dans lib/lnwPlanEingaben.js (W2, lu au cas S157-1).
const HOOKS = lies("../../../modules/ln/hooks.js");

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}
const ohneKommentare = (s) => s.split("\n").filter((l) => {
  const t = l.trim();
  return !t.startsWith("//") && !t.startsWith("*") && !t.startsWith("/*") && !t.startsWith("{/*");
}).join("\n");

// ------------------------------------------------------------
describe("S155-1 — le refus de la porte se DIT, sur chacun de ces envois", () => {
  const faelle = [
    ["const akzeptieren = async (e) => {", "mgmt.akzeptieren("],
    ["const ablehnenSenden = async (e) => {", "mgmt.ablehnen("],
    ["const schreibenSenden = async (e) => {", "mgmt.sakraAnschreiben("],
    ["const zeitraumManuellSenden = async (box) => {", "mgmt.boxManuellZuordnen("],
  ];

  for (const [dekl, porte] of faelle) {
    it(`${dekl.split(" ")[1]} : l'appel est entouré, et le motif est montré`, () => {
      const k = ohneKommentare(korpus(VUE, dekl));
      expect(k, `${dekl} introuvable`).not.toBe("");
      expect(k).toContain(porte);
      const iTry = k.indexOf("try {");
      const iPorte = k.indexOf(porte);
      expect(iTry, "aucun try : c'était exactement le relevé S155-1").toBeGreaterThan(-1);
      expect(iTry).toBeLessThan(iPorte);
      expect(k).toMatch(/catch\s*\(\s*err\s*\)/);
      expect(k.slice(k.indexOf("catch"))).toMatch(/toast\(err\.message, "err"\)/);
    });
  }

  it("et sur un refus, le panneau NE SE REFERME PAS : la saisie reste", () => {
    for (const [dekl] of faelle) {
      const k = ohneKommentare(korpus(VUE, dekl));
      const iCatch = k.indexOf("catch");
      expect(koerperAb(k, iCatch), dekl).toMatch(/return toast/);
    }
    // `ablehnenSenden` et `schreibenSenden` vident leur champ APRÈS le try.
    const ab = ohneKommentare(korpus(VUE, "const ablehnenSenden = async (e) => {"));
    expect(ab.indexOf("setAblehnZiel(null)")).toBeGreaterThan(ab.indexOf("catch"));
    const sc = ohneKommentare(korpus(VUE, "const schreibenSenden = async (e) => {"));
    expect(sc.indexOf("setSchreibZiel(null)")).toBeGreaterThan(sc.indexOf("catch"));
  });

  it("le bouton « Vorschlag akzeptieren » d'une box capte son rejet", () => {
    expect(VUE).toMatch(/Promise\.resolve\(mgmt\.boxAkzeptieren\(box\)\)\s*\n?\s*\.catch\(\(err\) => toast && toast\(err\.message, "err"\)\)/);
  });

  it("le choix du Datencenter aussi — la fenêtre restait ouverte sans un mot", () => {
    const i = VUE.indexOf("onWaehlen={async (dok) => {");
    expect(i).toBeGreaterThan(-1);
    const bloc = ohneKommentare(VUE.slice(i, VUE.indexOf("onSchliessen", i)));
    expect(bloc.indexOf("try {")).toBeLessThan(bloc.indexOf("mgmt.lnAusDatencenter("));
    expect(bloc).toMatch(/catch \(err\) \{ return toast && toast\(err\.message, "err"\); \}/);
    expect(bloc.indexOf("setDcBox(null)")).toBeGreaterThan(bloc.indexOf("catch"));
  });
});

// ------------------------------------------------------------
describe("S154-7 — les pièces d'une question ne suivent plus d'une Schicht à l'autre", () => {
  it("ouvrir OU fermer le panneau vide la liste des pièces", () => {
    const i = VUE.indexOf('data-anker="lnb-klaerung-fragen"');
    expect(i).toBeGreaterThan(-1);
    const ouverture = ohneKommentare(koerperAb(VUE, VUE.indexOf("onClick", i)));
    expect(ouverture, "c'était exactement le relevé S154-7").toContain("setKlaerDateien([])");
  });

  it("« Abbrechen » du panneau de question la vide aussi", () => {
    expect(VUE).toMatch(/onClick=\{\(\) => \{ setKlaerZiel\(null\); setKlaerDateien\(\[\]\); \}\}/);
  });
});

// ------------------------------------------------------------
describe("S154-8 — un champ de décision PAR FIL, et jamais vide", () => {
  it("l'état est un objet indexé par l'id du fil, plus une chaîne unique", () => {
    expect(VUE).toContain("const [entschTxt, setEntschTxt] = useState({});");
    expect(VUE, "la chaîne unique a disparu").not.toContain("onChange={(ev) => setEntschTxt(ev.target.value)}");
    expect(VUE).toMatch(/const entschVon = \(id\) =>/);
    expect(VUE).toMatch(/const setzeEntsch = \(id, v\) =>/);
  });

  it("le champ et le bouton lisent CE fil-là, pas l'état global", () => {
    expect(VUE).toMatch(/value=\{entschVon\(k\.id\)\} onChange=\{\(ev\) => setzeEntsch\(k\.id, ev\.target\.value\)\}/);
    expect(VUE, "un fil vide ne se clôt pas").toMatch(/disabled=\{!entschVon\(k\.id\)\.trim\(\)\}/);
  });

  it("et l'envoi refuse un texte vide avant d'appeler la porte", () => {
    const i = VUE.indexOf("klaerungRepository.abschliessen(");
    const avant = VUE.slice(Math.max(0, i - 400), i);
    expect(avant).toMatch(/const txt = entschVon\(k\.id\)\.trim\(\);/);
    expect(avant).toMatch(/if \(!txt\) return;/);
    expect(VUE).toMatch(/abschliessen\(k\.id, txt, akteur\)/);
  });
});

// ------------------------------------------------------------
describe("S154-5 — rouvrir un Tankbeleg ne lui redonne plus toute la semaine", () => {
  const k = korpus(VUE, "  const start = (b) => {");

  it("la période stockée est lue, et l'index retrouvé par le jour ISO", () => {
    expect(k, "start introuvable").not.toBe("");
    expect(k).toContain("b.zrVon");
    expect(k).toContain("b.zrBis");
    expect(k).toMatch(/isoDay\(x\.dd\) === t/);
  });

  it("lundi→dimanche n'est plus que le REPLI, quand le Beleg n'a pas de période", () => {
    expect(k).toMatch(/setTbVon\(vonIdx != null \? vonIdx : \(wTage\[0\] \? wTage\[0\]\.d : null\)\)/);
    expect(k).toMatch(/setTbBis\(bisIdx != null \? bisIdx : \(wTage\.length \? wTage\[wTage\.length - 1\]\.d : null\)\)/);
    expect(k, "et la case « A-Nr. im Zeitraum » suit ce qui est stocké")
      .toMatch(/setTbAnrImZeitraum\(!!\(b\.modus === "anr" && \(vonIdx != null \|\| bisIdx != null\)\)\)/);
  });
});

// ------------------------------------------------------------
describe("S154-4 — « alleWochen » voit vraiment toutes les semaines", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null)
    .map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const mkWeek = (tag, monday, titel) => {
    const b = emptyBlock();
    b.titles[3] = titel;
    b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    b.pers = [mkPers()];
    b.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    return { tag, monday: monday.toISOString(), blocks: [b] };
  };

  it("le hook construit la liste de TOUTES les semaines par la même fonction", () => {
    expect(HOOKS).toMatch(/const alleWochenListe = useMemo\(\s*\n?\s*\(\) => \(\(data && data\.weeks\) \|\| \[\]\)\.flatMap\(\(w\) => lnManagementListe\(w, lnState, sd, dokumente\)\)/);
    expect(HOOKS, "et elle sort du hook").toMatch(/\n {6}alleWochenListe,/);
    expect(HOOKS, "et elle entre dans les dépendances du useMemo de sortie")
      .toMatch(/\}, \[liste, alleWochenListe, boxen,/);
  });

  it("l'écran la passe au panneau du §8.1 — plus la semaine affichée", () => {
    expect(VUE).toMatch(/<LnPruefPanel liste=\{mgmt\.liste \|\| \[\]\} alleWochen=\{mgmt\.alleWochenListe \|\| mgmt\.liste \|\| \[\]\} \/>/);
    expect(VUE, "c'était exactement le relevé S154-4")
      .not.toContain("alleWochen={mgmt.liste || []}");
  });

  it("et deux semaines donnent vraiment PLUS d'entrées qu'une", () => {
    const w1 = mkWeek("17.08-23.08.26", new Date(2026, 7, 17), "BAU-A");
    const w2 = mkWeek("24.08-30.08.26", new Date(2026, 7, 24), "BAU-B");
    const eine = lnManagementListe(w1, {}, null, null);
    const beide = [w1, w2].flatMap((w) => lnManagementListe(w, {}, null, null));
    expect(eine.length).toBeGreaterThan(0);
    expect(beide.length).toBe(eine.length * 2);
    expect([...new Set(beide.map((e) => e.title))].sort()).toEqual(["BAU-A", "BAU-B"]);
  });
});

// ------------------------------------------------------------
describe("S155-5 / S155-6 — la clôture d'une semaine se mesure sur la SEMAINE", () => {
  it("kwSpanneVonTag rend lundi→dimanche, quel que soit le jour montré", () => {
    for (const iso of ["2026-08-17", "2026-08-19", "2026-08-23"]) {
      expect(kwSpanneVonTag(iso), iso).toEqual({ von: "2026-08-17", bis: "2026-08-23" });
    }
  });

  it("une semaine à cheval sur deux années reste UNE semaine", () => {
    expect(kwSpanneVonTag("2027-01-01")).toEqual({ von: "2026-12-28", bis: "2027-01-03" });
    // et c'est bien la même KW ISO des deux côtés du 1er janvier
    expect(kwVonIso("2026-12-28").schluessel).toBe(kwVonIso("2027-01-03").schluessel);
  });

  it("un jour illisible ne désigne aucune semaine", () => {
    for (const x of ["", null, undefined, "irgendwas", "2026-02-31"]) {
      expect(kwSpanneVonTag(x), String(x)).toBe(null);
    }
  });

  it("l'écran mesure la clôture sur SON deck, sans filtre de chantier ni de file", () => {
    expect(POSTFACH_VUE).toMatch(/const abschlussErwartungen = useMemo\(/);
    expect(POSTFACH_VUE).toMatch(/const sp = kwSpanneVonTag\(clean\(von\)\);/);
    expect(POSTFACH_VUE).toMatch(/return e\.filter\(\(x\) => x\.datum >= sp\.von && x\.datum <= sp\.bis\);/);
    // R3.3 : « sans filtre de chantier » vaut aussi pour les DOSSIERS — la
    // lecture filtrée par Kasten (`lesung`) bloquait la clôture encastrée.
    expect(POSTFACH_VUE).toMatch(/const abschlussDeck = useMemo\(\(\) => deckung\(abschlussErwartungen, \(lesungAlle \|\| lesung\)\.dossiers/);
    expect(POSTFACH_VUE).toMatch(/const schliessbar = useMemo\(\(\) => kwSchliessbar\(abschlussDeck\), \[abschlussDeck\]\);/);
  });

  it("et le compte envoyé à la porte sort du même deck", () => {
    const k = korpus(POSTFACH_VUE, "const kwSchliessen = async () => {");
    expect(k).toContain("offen: abschlussDeck.gemessen ? abschlussDeck.offen : null");
    expect(k).toContain("(abschlussDeck.erwartungen || [])");
    expect(k, "c'était exactement le relevé S155-6").not.toMatch(/deck\.gemessen/);
  });
});

// ------------------------------------------------------------
describe("S155-7 / S155-8 — une période à moitié remplie ne part plus à null", () => {
  const k = ohneKommentare(korpus(POSTFACH_VUE, "const zuordnenSenden = async (d) => {"));

  it("une seule des deux dates : le geste est refusé AVANT la porte", () => {
    expect(k, "zuordnenSenden introuvable").not.toBe("");
    const iRefus = k.indexOf("if ((v && !b) || (!v && b))");
    const iPorte = k.indexOf("dokumentAblage.zuordnen(");
    expect(iRefus, "c'était exactement le relevé S155-7").toBeGreaterThan(-1);
    expect(iRefus).toBeLessThan(iPorte);
    expect(k.slice(iRefus, iPorte)).toMatch(/setFehler\(tt\("Bitte einen Zeitraum wählen"\)\)/);
  });

  it("une période à l'envers est refusée elle aussi", () => {
    const iRefus = k.indexOf("if (v && b && v > b)");
    expect(iRefus, "c'était exactement le relevé S155-8").toBeGreaterThan(-1);
    expect(iRefus).toBeLessThan(k.indexOf("dokumentAblage.zuordnen("));
    expect(k.slice(iRefus, k.indexOf("dokumentAblage.zuordnen(")))
      .toMatch(/setFehler\(tt\("Bitte einen gültigen Zeitraum wählen"\)\)/);
  });

  it("et la saisie reste à l'écran : on sort, on ne vide rien", () => {
    const iRefus = k.indexOf("if ((v && !b) || (!v && b))");
    expect(koerperAb(k, iRefus)).toMatch(/return;/);
  });
});

// ------------------------------------------------------------
describe("S155-2 — l'infobulle ne promet plus la clôture pendant une écriture", () => {
  it("`laeuft` entre dans la chaîne de titres, avant les autres motifs", () => {
    const i = POSTFACH_VUE.indexOf('data-anker="ln-postfach.kw-schliessen"');
    expect(i).toBeGreaterThan(-1);
    const bloc = ohneKommentare(bisMarke(POSTFACH_VUE, i, "</button>"));
    expect(bloc, "le bouton est bien grisé par `laeuft`").toMatch(/disabled=\{[^}]*laeuft/);
    const iLaeuft = bloc.indexOf(': laeuft ? tt("Wird gespeichert …")');
    expect(iLaeuft, "c'était exactement le relevé S155-2").toBeGreaterThan(-1);
    expect(iLaeuft).toBeLessThan(bloc.indexOf("Ohne Kalenderwoche wird nichts abgeschlossen."));
  });
});

// ------------------------------------------------------------
describe("S157-1 — la fusion des lignes ne déborde plus sur les lignes « alt »", () => {
  it("le Kasten entre dans la clé d'une ligne « alt », jamais dans celle du plan", () => {
    // W2 · 26.10.2026 : le bloc a déménagé, mot pour mot, dans la routine
    // commune de l'écran et du planFolger (lib/lnwPlanEingaben.js).
    const LNW = lies("../../../lib/lnwPlanEingaben.js");
    expect(LNW).toMatch(/for \(const \[kIdx, nw\] of \(proKasten\.length \? proKasten : \[null\]\)\.entries\(\)\)/);
    expect(LNW).toMatch(/const k = \(z\.quelle === "plan" \? "plan\|" : `alt\|\$\{kIdx\}\|`\)/);
    expect(LNW, "c'était exactement le relevé S157-1")
      .not.toMatch(/\(z\.quelle === "plan" \? "plan\|" : "alt\|"\)/);
  });

  it("la règle en clair : deux « alt » de deux Kästen ne se replient pas, le plan oui", () => {
    const cle = (quelle, kIdx, z) =>
      (quelle === "plan" ? "plan|" : `alt|${kIdx}|`) + JSON.stringify([z.artikel, z.von, z.bis, z.menge]);
    const z = { artikel: "Absperrung", von: 1, bis: 3, menge: 4 };
    expect(cle("alt", 0, z), "deux chantiers, deux commandes").not.toBe(cle("alt", 1, z));
    expect(cle("plan", 0, z), "une ligne du plan reste la même ligne").toBe(cle("plan", 1, z));
  });
});
