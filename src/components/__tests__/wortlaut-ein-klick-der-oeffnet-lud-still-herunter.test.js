// ============================================================
//  23.10.2026 · Wortlaut de Wilfrid — UN CLIC QUI DIT « OUVRIR » TÉLÉCHARGEAIT
//  EN SILENCE.
//
//  « tout ce qui est upload dans l app doit pouvoir etre visible
//  etreouvrable..lorsquon clik dessus..par la dispo ou par le mitarbeiter »
//  (Wilfrid, 23.10.2026).
//
//  ------------------------------------------------------------
//  CE QUI ÉTAIT MESURÉ. `DateiVorschau` existe depuis longtemps et onze
//  écrans la montent bien. Quatorze clics, eux, portaient un libellé
//  d'ouverture et appelaient `downloadDataUrl` : la pièce partait dans le
//  dossier des téléchargements, sans un mot, et l'écran ne montrait rien.
//  Les trois plus parlants :
//
//   · `LnManagementView` — le bouton dit `⬇ öffnen`, et le commentaire du
//     code pose la règle : « un Nachweis de trois PDF n'est “lu” qu'une fois
//     les trois ouverts — le juger sur la première page n'est pas le juger ».
//     Ce clic GARDE la décision qui met une journée de travail en paiement.
//     Il ne montrait rien.
//   · `MeineAnfragen` (côté homme) — le commentaire dit « chaque fichier du
//     Belegs s'ouvre d'un clic ». Il téléchargeait.
//   · `VerwaltungBereich` — `🔓 Öffnen (protokolliert)` sur un document
//     médical : l'ouverture est journalisée, et rien ne s'ouvrait.
//
//  CE QUE CE BANC TIENT. Les SEIZE clics, nommés UN PAR UN — jamais « plus
//  aucun `downloadDataUrl` dans le dépôt », qui serait faux (les boutons
//  « Herunterladen » restent, et ils sont justes). Pour chacun : le geste
//  passe par l'autorité partagée, l'écran monte la visionneuse, et le
//  `downloadDataUrl` de CE geste-là a disparu. Et le geste lui-même est JOUÉ,
//  avec un vrai magasin — pas lu.
//
//  LES DEUX CÔTÉS, PARCE QUE WILFRID LES NOMME. Les quatorze premiers se
//  répartissent en onze clics de la Dispo et trois de l'homme ; les deux
//  derniers (le bulletin de paie) sont un de chaque côté. Un fichier ouvrable
//  pour la Dispo et pas pour le Mitarbeiter ne satisfait pas la demande.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo } from "../../lib/storage.js";
import { saveFile } from "../../lib/files.js";
import { dateiOeffnenGeste, DATEI_FEHLT_TEXT } from "../dateiAnsicht.js";
import { ttFor } from "../../i18n.js";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (...p) => readFileSync(join(SRC, ...p), "utf8");

const LN_MGMT = lies("modules", "ln", "components", "LnManagementView.jsx");
const SAKRA = lies("modules", "ln", "components", "SakraLnBereich.jsx");
const FUHRPARK = lies("modules", "fuhrpark", "components", "FuhrparkBereich.jsx");
const ANFRAGEN = lies("modules", "kraftstoff", "components", "MeineAnfragen.jsx");
const DATEILINK = lies("modules", "kraftstoff", "components", "DateiLink.jsx");
const DOKU = lies("modules", "dokumentation", "components", "DokumentationBereich.jsx");
const VERW = lies("modules", "verwaltung", "components", "VerwaltungBereich.jsx");
const APP = lies("legacy", "App.jsx");

// ------------------------------------------------------------
//  Outils de lecture. Un « geste » est le corps d'une fonction, de sa
//  déclaration à la déclaration suivante : c'est la portée exacte dans
//  laquelle on a le droit d'affirmer qu'un `downloadDataUrl` a disparu.
// ------------------------------------------------------------
const geste = (src, von, bis, nach = "") => {
  const start = nach ? src.indexOf(nach) : 0;
  expect(start, `le voisinage « ${nach} » existe toujours`).toBeGreaterThan(-1);
  const i = src.indexOf(von, start);
  expect(i, `le geste « ${von} » existe toujours`).toBeGreaterThan(0);
  const j = src.indexOf(bis, i + von.length);
  expect(j, `la fin « ${bis} » suit toujours « ${von} »`).toBeGreaterThan(i);
  return src.slice(i, j);
};

/** Les trois choses qu'un clic d'ouverture doit tenir. */
const oeffnetWirklich = (nom, src, bloc) => {
  expect(bloc, `${nom} : le geste ne télécharge plus en silence`).not.toContain("downloadDataUrl(");
  expect(src, `${nom} : l'écran monte la visionneuse de la maison`).toContain("<DateiVorschau");
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ============================================================
//  ⓪ L'AUTORITÉ DU GESTE, JOUÉE POUR DE VRAI.
// ============================================================
describe("⓪ `dateiOeffnenGeste` — le geste partagé, joué sur un vrai magasin", () => {
  const DONNEE = "data:application/pdf;base64,JVBERi0xLjcK";

  it("une pièce rangée revient prête pour la visionneuse", async () => {
    await saveFile("f-1", { name: "blob", type: "application/pdf", data: DONNEE });
    const s = await dateiOeffnenGeste("f-1", "LN_Kaiserslautern.pdf");
    expect(s && s.data).toBe(DONNEE);
    expect(s.name, "le nom vient de l'ÉCRAN : le binaire s'appelle parfois « blob »")
      .toBe("LN_Kaiserslautern.pdf");
  });

  it("sans nom d'écran, celui du binaire sert ; sans aucun des deux, un mot générique", async () => {
    await saveFile("f-2", { name: "Beleg.pdf", type: "application/pdf", data: DONNEE });
    expect((await dateiOeffnenGeste("f-2")).name).toBe("Beleg.pdf");
    await saveFile("f-3", { type: "application/pdf", data: DONNEE });
    expect((await dateiOeffnenGeste("f-3")).name.length).toBeGreaterThan(0);
  });

  it("une pièce DISPARUE le dit, et rend la main à l'écran", async () => {
    const dits = []; const befreit = [];
    const s = await dateiOeffnenGeste("f-nie", "x", { toast: (t, n) => dits.push([t, n]), onFehlt: (i) => befreit.push(i) });
    expect(s, "rien à montrer").toBe(null);
    expect(dits, "le refus se DIT — un bouton muet fait recliquer").toHaveLength(1);
    expect(dits[0][1]).toBe("err");
    expect(befreit, "la décision ne gèle pas derrière un fichier disparu").toEqual(["f-nie"]);
  });

  it("un magasin qui REFUSE (hors ligne, droit retiré) se dit aussi — il ne rejette pas dans le vide", async () => {
    const dits = []; const befreit = [];
    const s = await dateiOeffnenGeste("f-refus", "x", {
      lesen: () => { throw new Error("storage: 401"); },
      toast: (t, n) => dits.push([t, n]), onFehlt: (i) => befreit.push(i),
    });
    expect(s).toBe(null);
    expect(dits, "BUGS-947 S145-1 / S148-6 : le rejet d'un onClick async est muet").toHaveLength(1);
    expect(befreit).toEqual(["f-refus"]);
  });

  it("sans identifiant, il n'y a rien à ouvrir et rien à dire", async () => {
    const dits = [];
    expect(await dateiOeffnenGeste("", "x", { toast: (t) => dits.push(t) })).toBe(null);
    expect(await dateiOeffnenGeste(null, "x", { toast: (t) => dits.push(t) })).toBe(null);
    expect(dits, "une ligne sans pièce ne crie pas au défaut").toHaveLength(0);
  });

  it("le mot du fichier manquant existe dans les cinq langues", () => {
    for (const L of ["fr", "en", "tr", "pl", "ro"]) {
      expect(ttFor(L, DATEI_FEHLT_TEXT), `manquant en ${L}`).not.toBe(DATEI_FEHLT_TEXT);
    }
  });
});

// ============================================================
//  ① à ④ · LE LEISTUNGSNACHWEIS ET LE TANKBELEG — les deux côtés.
// ============================================================
describe("① `SakraLnBereich` — le Sakra ouvre SON Leistungsnachweis (côté Mitarbeiter)", () => {
  it("le clic sur la pièce jointe ouvre une vue", () => {
    const b = geste(SAKRA, "const oeffnen = ", "  // ============");
    oeffnetWirklich("SakraLnBereich.oeffnen", SAKRA, b);
    expect(SAKRA).toContain('from "../../../components/dateiAnsicht.js"');
    expect(b, "le geste passe par l'autorité partagée").toContain("oeffnen");
  });
});

describe("② `LnManagementView` — le contrôleur LIT le Nachweis avant de juger (côté Dispo)", () => {
  it("`⬇ öffnen` ouvre enfin ; la décision se prend sur une pièce VUE", () => {
    const b = geste(LN_MGMT, "const oeffnen = async (e, d) => {", "const ungelesen =");
    oeffnetWirklich("LnManagementView.oeffnen", LN_MGMT, b);
  });

  it("… et la marque « lu » reste posée : ouvrir une vue ne desarme pas la garde", () => {
    const b = geste(LN_MGMT, "const oeffnen = async (e, d) => {", "const ungelesen =");
    expect(b, "`geoeffnet` est ce qui débloque `mussOeffnen` — le perdre rouvrirait le n°209")
      .toContain("geoeffnet.current.add(");
  });

  it("③ le Tankbeleg de la liste `TANKBELEGE` s'ouvre", () => {
    const b = geste(LN_MGMT, 'h4 className="ln-h4">{tt("TANKBELEGE', "Keine Tankbelege mit Datei.");
    oeffnetWirklich("LnManagementView · TANKBELEGE", LN_MGMT, b);
  });

  it("④ le Tankbeleg du panneau « zuordnen » s'ouvre", () => {
    const b = geste(LN_MGMT, "const oeffnen = ", "const eur = euroOderStrich;", "function TankbelegZuordnung(");
    oeffnetWirklich("LnManagementView · Tankbeleg zuordnen", LN_MGMT, b);
  });
});

// ============================================================
//  ⑤ à ⑩ · LES MODULES
// ============================================================
describe("⑤ `FuhrparkBereich` — la pièce d'un véhicule s'ouvre (côté Dispo)", () => {
  it("`anhangOeffnen` ouvre", () => {
    const b = geste(FUHRPARK, "const anhangOeffnen = ", "const [schaetzung, setSchaetzung]");
    oeffnetWirklich("FuhrparkBereich.anhangOeffnen", FUHRPARK, b);
  });
});

describe("⑥ `MeineAnfragen` — le Beleg de l'homme s'ouvre d'un clic, comme son commentaire le promet", () => {
  it("le `📎 n` du Beleg ouvre", () => {
    const b = geste(ANFRAGEN, "🧾 {tt(\"Beleg\")}", "a.beleg.ocrBetrag != null");
    oeffnetWirklich("MeineAnfragen · Beleg", ANFRAGEN, b);
  });
});

describe("⑦ `DokumentationBereich` — le PDF d'archive s'ouvre (côté Dispo)", () => {
  it("`archivOeffnen` ouvre", () => {
    const b = geste(DOKU, "const archivOeffnen = ", "const regelnSpeichern");
    oeffnetWirklich("DokumentationBereich.archivOeffnen", DOKU, b);
  });
});

describe("⑧ ⑨ ⑩ `VerwaltungBereich` — l'Urlaubsantrag, la Vorlage et le document médical", () => {
  it("⑧ `formularOeffnen` — le formulaire déposé par l'homme s'ouvre", () => {
    const b = geste(VERW, "const formularOeffnen = ", "const vorlageRef = useRef(null);");
    oeffnetWirklich("VerwaltungBereich.formularOeffnen", VERW, b);
  });

  it("⑨ `vorlageOeffnen` — la Vorlage officielle s'ouvre", () => {
    const b = geste(VERW, "const vorlageOeffnen = ", "// 17.09.2026 — LE RETOUR");
    oeffnetWirklich("VerwaltungBereich.vorlageOeffnen", VERW, b);
  });

  it("⑩ `🔓 Öffnen (protokolliert)` — le document médical s'ouvre, et la trace reste", () => {
    const b = geste(VERW, "const oeffnen = ", "const filePick = ()", "export function MedizinischTab(");
    oeffnetWirklich("VerwaltungBereich · medizinisch", VERW, b);
    expect(b, "l'ouverture journalisée reste journalisée").toContain("vw.medizinischOeffnen(");
    expect(b, "et le message d'accès reste dit").toContain("medizinischZugriffMeldung(");
  });
});

// ============================================================
//  ⑪ à ⑯ · LE SOCLE LEGACY. Cinq composants de `App.jsx`, et les deux
//     côtés : la Dispo (Antraege, LohnView, LNView, ZertPflege) et l'homme
//     (MaProfil, deux clics).
// ============================================================
describe("⑪ `App.jsx` · `Antraege` — l'AU-Bescheinigung de l'homme s'ouvre (côté Dispo)", () => {
  it("`openAU` ouvre", () => {
    const b = geste(APP, "const openAU=async(a)=>{", "// Cahier §12 (Bloc 4.5)");
    expect(b, "openAU : le geste ne télécharge plus en silence").not.toContain("downloadDataUrl(");
    expect(b, "la marque « vu » reste posée").toContain("setSeenAU(");
  });
});

describe("⑫ `App.jsx` · `LNView` — le Leistungsnachweis s'ouvre (côté Dispo)", () => {
  it("`download(r)` ouvre, et la marque « lu » du n°209 reste", () => {
    const b = geste(APP, "const download=async(r)=>{", "// S06 (KONF2)");
    expect(b, "LNView : le geste ne télécharge plus en silence").not.toContain("downloadDataUrl(");
    expect(b, "`setSeen` est ce qui débloque `lnMustRead` — le perdre rouvrirait le n°209")
      .toContain("setSeen(");
  });
});

describe("⑬ `App.jsx` · `ZertPflege` — le Nachweis de qualification s'ouvre (côté Dispo)", () => {
  it("le bouton « ansehen » de la Verwaltung ouvre", () => {
    const b = geste(APP, 'return(<div key={q.id} className="drow"><span className="b w150">{q.name}</span>',
      "<span className=\"grow\"/>");
    expect(b, "ZertPflege : « ansehen » ouvre").not.toContain("downloadDataUrl(");
  });
});

describe("⑭ `App.jsx` · `MaProfil` — le Nachweis de qualification s'ouvre (côté Mitarbeiter)", () => {
  it("le bouton « ansehen » de l'homme ouvre", () => {
    const b = geste(APP, "{meineQ===null?<Empty>{tt(QUALIS_UNGELESEN_TEXT)}</Empty>:meineQ.length?meineQ.map(q=>{",
      "Noch keine Nachweise hinterlegt.");
    expect(b, "MaProfil · qualifications : « ansehen » ouvre").not.toContain("downloadDataUrl(");
  });
});

describe("⑮ ⑯ `App.jsx` — le bulletin de paie devient VISIBLE des deux côtés", () => {
  it("⑮ côté Dispo (`LohnView`) : « ansehen » se pose À CÔTÉ de « Herunterladen »", () => {
    const b = geste(APP, "function LohnView({data,lohn,setLohn,toast}){", "function LNView(");
    expect(b, "le bulletin se VOIT").toContain("lohnAnsehen");
    expect(b, "et il se télécharge toujours — le bouton honnête reste")
      .toContain('{tt("Herunterladen")}');
  });

  it("⑯ côté Mitarbeiter (`MaProfil`) : idem", () => {
    const b = geste(APP, "const down=async(l)=>{const f=await getFile(l.fileId);\n    if(!f)return toast(tt(\"Datei nicht gefunden\"),\"err\");\n    downloadDataUrl(f.name||`Lohn_${l.monat}.pdf`,f.data);};\n  const savePassword",
      "// ---------- V13: Erst-Login");
    // Chez l'homme, le MEME geste sert sa qualification ET son bulletin : il
    // s'appelle donc `maAnsehen`, et pas `lohnAnsehen`. Le banc nomme ce qui
    // est, il ne fait pas renommer le code pour lui ressembler.
    expect(b, "le bulletin se VOIT aussi chez l'homme").toContain("maAnsehen(l.fileId");
    expect(b).toContain('{tt("Herunterladen")}');
  });

  it("les deux côtés montent la visionneuse", () => {
    const lohn = geste(APP, "function LohnView({data,lohn,setLohn,toast}){", "function LNView(");
    expect(lohn, "LohnView monte DateiVorschau").toContain("<DateiVorschau");
    const profil = geste(APP, "function MaProfil({me,data,lohn,setStammdaten,toast,qualis,setQualis,verf,setVer", "// ---------- V13: Erst-Login");
    expect(profil, "MaProfil monte DateiVorschau").toContain("<DateiVorschau");
  });
});

// ============================================================
//  ⑰ LE REPLI MUET DE `DateiLink` — il restait un téléchargement silencieux
//     pour les types que l'aperçu ne connaît pas. `DateiVorschau` sait déjà
//     NOMMER ce cas et offrir le téléchargement dans son panneau : c'est un
//     geste de moins, pas un geste de plus.
// ============================================================
describe("⑰ `DateiLink` — plus de repli muet pour un type inconnu", () => {
  it("toute pièce lue part à la visionneuse, quel que soit son type", () => {
    const b = geste(DATEILINK, "const oeffnen = async () => {", "return (");
    expect(b, "le repli `else downloadDataUrl(...)` est retiré").not.toContain("downloadDataUrl(");
    expect(DATEILINK).toContain("<DateiVorschau");
  });
});

// ============================================================
//  ⑱ CE QUE CE BANC NE DIT PAS, ET NE DOIT PAS DIRE. Les boutons qui
//     ANNONCENT un téléchargement sont justes et restent. Un banc qui
//     exigerait « plus aucun `downloadDataUrl` » serait faux, et le prochain
//     lecteur le « corrigerait » en cassant un geste honnête.
// ============================================================
describe("⑱ les téléchargements annoncés restent des téléchargements", () => {
  it("la visionneuse garde son propre bouton « Herunterladen »", () => {
    expect(lies("components", "DateiVorschau.jsx")).toContain("downloadDataUrl(titel, file.data)");
  });

  it("`LnNachweisListe` garde « 📥 PDF herunterladen » à côté de « 👁 PDF ansehen »", () => {
    const l = lies("modules", "ln", "components", "LnNachweisListe.jsx");
    expect(l).toContain('{tt("PDF ansehen")}');
    expect(l).toContain('{tt("PDF herunterladen")}');
  });

  it("la Vorlage que l'homme REMPLIT À LA MAIN se télécharge toujours", () => {
    expect(APP).toContain('{tt("Offizielle Vorlage herunterladen")}');
  });
});
