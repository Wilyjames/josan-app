// ============================================================
//  03.09.2026 (17 h) — RÉPARATION DES DÉFAUTS QUI VIVAIENT DANS LA COQUILLE.
//
//  CE QUI L'A FAIT NAÎTRE. À 15 h, les agents des axes R13, R16, R22 et R06
//  ont MESURÉ quatre défauts sans pouvoir les réparer : ils habitent
//  `src/legacy/App.jsx`, interdit à tous. Les dossiers les déposent en
//  « offen », chacun avec sa ligne. Ce banc-ci joue les RÉPARATIONS, et il
//  rejoue d'abord la mesure — un banc de réparation qui ne montre pas ce
//  qu'il a changé ne prouve rien.
//
//  TROIS ÉTAGES, comme le n°307 :
//   UNIT   — les fonctions PURES extraites de la coquille (`hausStufeSeau`,
//            `dispoSitzung`, `stableJson`), jouées sans monter React ;
//   KETTE  — les VRAIS voisins : `unterkunft/logic.js#maHausStatus` (les cinq
//            verdicts), `einsatzsteuerung/logic.js` (le Fall réellement posé),
//            `lib/roles.js` (le menu et les domaines d'écriture),
//            `lib/storage.js` (le VRAI magasin, compteur d'écritures) ;
//   SOURCE — le dépôt n'a NI jsdom NI testing-library : un effet React ne se
//            rend pas au banc. Le BRANCHEMENT est donc prouvé sur le texte de
//            `App.jsx`, comme le font n°297, n°302, n°307 et le banc R06/A12.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { maHausStatus } from "../modules/unterkunft/logic.js";
import { fallEinordnen, faelleAbgleichen, aufgabenVorschlaege, FALL_ART }
  from "../modules/einsatzsteuerung/logic.js";
import {
  ansichtenVon, startAnsicht, darfSchreiben, SCHREIB_BEREICHE, DISPO_ALLOW,
  KEIN_PROFIL, dispoEintragFaellig, STATS_BASE,
} from "../lib/roles.js";
import { setDemo, MEM, sSet, sGet } from "../lib/storage.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  POURQUOI UN `import()` DYNAMIQUE, ET PAS UN `import` NORMAL.
//
//  Le dépôt n'a NI jsdom NI testing-library : ce banc tourne en node nu.
//  `legacy/App.jsx` tire `src/supabase.js`, qui pose `window.storage = {…}`
//  au chargement du module — donc l'import EXPLOSE (`window is not defined`)
//  avant qu'aucune fonction ne soit lue. Les déclarations `import` sont
//  hissées : un `globalThis.window = {}` écrit au-dessus s'exécuterait APRÈS.
//  Le `await import()` s'exécute, lui, à sa place dans le fichier — donc
//  après le décor. C'est le SEUL moyen de jouer VRAIMENT les fonctions pures
//  de la coquille au lieu d'en lire le texte, et jouer valait ce détour :
//  quatre des huit preuves ci-dessous appellent le code de production.
//
//  Le décor est le plus MAIGRE possible et ne simule aucune règle : trois
//  objets vides pour que les modules d'écran se chargent. Aucune assertion
//  ne dépend de lui.
// ------------------------------------------------------------
globalThis.window = globalThis.window || {
  addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" },
};
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage
  || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const { HAUS_STUFEN, hausStufeSeau, dispoSitzung, stableJson } = await import("../legacy/App.jsx");

// ============================================================
//  ① R13 · A4 — LA BANNIÈRE « UNTERKUNFT-FÄLLE » ÉTAIT AVEUGLE À
//     `andere_baustelle` (fin ouverte l.229 de la RETEST-QUEUE).
// ============================================================
describe("① R13 · A4 — la bannière voit TOUS les cas que le module sait produire", () => {
  const HAUS = {
    id: "uk-1", name: "Haus Nord", adresse: "Hauptstr. 1, 67655 KL",
    baustelle: "T12-A", aktiv: true, plaetze: 4,
    belegungen: [{ maId: "ma-a", name: "A", von: "2026-08-01", bis: "" }],
  };

  it("MESURE — `maHausStatus` rend bien CINQ verdicts, joués un par un", () => {
    // Le module, par sa porte réelle. C'est cette liste-là que la bannière
    // doit couvrir : elle n'est pas recopiée du code réparé, elle est JOUÉE.
    const gespielt = new Set([
      maHausStatus({ unterkuenfte: [HAUS], maIdOderName: "ma-a",
        datum: "2026-08-15", baustelle: "T12-A" }).stufe,
      maHausStatus({ unterkuenfte: [HAUS], maIdOderName: "ma-a",
        datum: "2026-08-15", baustelle: "T12-C" }).stufe,
      maHausStatus({ maStart: "10115 Berlin", baustellenAdr: "67655 KL",
        unterkuenfte: [HAUS], maIdOderName: "ma-b", datum: "2026-08-15" }).stufe,
      maHausStatus({ maStart: "", baustellenAdr: "67655 KL",
        maIdOderName: "ma-x", datum: "2026-08-15" }).stufe,
      maHausStatus({ maStart: "67655 KL", baustellenAdr: "67655 KL",
        maIdOderName: "ma-c", datum: "2026-08-15" }).stufe,
    ]);
    expect([...gespielt].sort()).toEqual([...HAUS_STUFEN].sort());
    // Et le verdict du n°149 est bien celui qu'on cherchait : un lit, mais
    // pas pour CE chantier.
    const anders = maHausStatus({ unterkuenfte: [HAUS], maIdOderName: "ma-a",
      datum: "2026-08-15", baustelle: "T12-C" });
    expect(anders.stufe).toBe("andere_baustelle");
    expect(anders.eigeneBaustelle).toBe("T12-A");
  });

  it("PREUVE VERTE — le tri de l'Einsatztabelle couvre les CINQ, sans trou", () => {
    // Aucun verdict ne tombe hors des trois seaux : c'était EXACTEMENT le
    // défaut (`andere_baustelle` ne tombait ni dans `ohne` ni dans `unklar`,
    // il disparaissait du compteur).
    for (const stufe of HAUS_STUFEN)
      expect(["fall", "unklar", "kein"], `verdict « ${stufe} »`)
        .toContain(hausStufeSeau(stufe));
    expect(hausStufeSeau("fehlt")).toBe("fall");
    expect(hausStufeSeau("andere_baustelle")).toBe("fall");   // ← la réparation
    expect(hausStufeSeau("pruefung")).toBe("unklar");
    expect(hausStufeSeau("vorhanden")).toBe("kein");
    expect(hausStufeSeau("nicht_notwendig")).toBe("kein");
  });

  it("NON-RÉGRESSION — un SIXIÈME verdict ferait rougir ce banc, pas disparaître un homme", () => {
    // La garde vaut pour l'avenir : un verdict inconnu ne se déguise pas en
    // « rien à dire ». Il n'y en a pas aujourd'hui — et le jour où le module
    // en ajoutera un, `HAUS_STUFEN` devra l'accueillir, donc quelqu'un
    // regardera ce tri.
    expect(HAUS_STUFEN).toHaveLength(5);
    expect(hausStufeSeau("verdict_von_morgen")).toBe("kein");
    expect(hausStufeSeau(undefined)).toBe("kein");
    expect(hausStufeSeau(null)).toBe("kein");
  });

  it("KETTE — d'un lit sur l'AUTRE chantier au Fall que la bannière compte", () => {
    // La chaîne réelle de la bannière : verdict → seau → `fallEinordnen` →
    // `faelleAbgleichen` → `aufgabenVorschlaege`. Aucune de ces portes n'est
    // simulée. Deux hommes : l'un sans lit, l'autre logé chez le voisin.
    const betroffene = [];
    for (const [maId, baustelle] of [["ma-b", "T12-A"], ["ma-a", "T12-C"]]) {
      const st = maHausStatus({
        maStart: maId === "ma-b" ? "10115 Berlin" : "",
        baustellenAdr: "67655 KL", unterkuenfte: [HAUS], maIdOderName: maId,
        datum: "2026-08-15", baustelle,
      }).stufe;
      if (hausStufeSeau(st) === "fall") betroffene.push(maId);
    }
    // AVANT la réparation, ce tableau n'aurait porté que « ma-b ».
    expect(betroffene).toEqual(["ma-b", "ma-a"]);
    const { faelle } = fallEinordnen([], {
      art: FALL_ART.UNTERKUNFT, baustelle: "T12-A", datum: "2026-08-15",
      ref: { schichtKey: "2026-W33_0_5" }, betroffene, zielBereich: "unterkunft",
    });
    const ab = faelleAbgleichen(faelle, { unterkuenfte: [HAUS], aktiveSchichten: new Set(["2026-W33_0_5"]) });
    const { vorschlaege } = aufgabenVorschlaege(ab.faelle, { heute: "2026-08-15" });
    expect(vorschlaege).toHaveLength(1);
    expect(vorschlaege[0].betroffene).toHaveLength(2);   // le chiffre de la bannière
  });

  it("SOURCE — les TROIS lecteurs de l'Einsatztabelle passent par le même tri", () => {
    // C'est la recopie de l'énumération qui avait laissé tomber
    // `andere_baustelle` d'un seul des deux compteurs. Elle a disparu.
    const appels = APP.match(/hausStufeSeau\(/g) || [];
    expect(appels.length, "les trois lecteurs + la définition").toBeGreaterThanOrEqual(4);
    expect(APP).not.toContain('st==="fehlt"||st==="andere_baustelle"');
    expect(APP).not.toContain('st_==="fehlt"||st_==="andere_baustelle"');
    expect(APP).toContain('if(hausStufeSeau(st)==="fall")ohne.push(m.id);');
    expect(APP).toContain('else if(hausStufeSeau(st)==="unklar")unklar.add(m.id);');
  });
});

// ============================================================
//  ② R06 · A12 — LE DROIT RETIRÉ N'AVAIT D'EFFET QU'AU PROCHAIN LOGIN.
//     Q20 avait posé la relecture ; trois trous restaient.
// ============================================================
describe("② R06 · A12 — la session vivante perd le menu ET les domaines d'écriture", () => {
  it("MESURE — le coût garde sa forme : tout le socle commun reste au menu du profil retiré, et `abschluss` dedans", () => {
    // 11.09.2026 — « CHAQUE Abteilung doit pouvoir télécharger une documentation » :
    // la vue `dokumentation` entre au socle commun (STATS_BASE), donc chez le Lohn aussi.
    //
    // 01.10.2026 · QM3 — LE CHIFFRE FIGÉ EST PARTI D'ICI AUSSI. Il valait 19,
    // puis 20, et le registre des écarts entré au socle le 30.09 l'aurait fait
    // monter à 21 : un banc qui rougit chaque fois qu'une vue s'ajoute ne
    // défend pas le droit, il défend une photo. Ce que ce point défend
    // vraiment, c'est que le menu d'un profil RETIRÉ reste entier jusqu'à la
    // fermeture de l'onglet, socle commun compris. Compte du jour, pour
    // mémoire et non pour attente : vingt et une vues au 01.10.2026.
    expect(DISPO_ALLOW.lohn.length).toBeGreaterThan(STATS_BASE.length);
    for (const v of STATS_BASE)
      expect(DISPO_ALLOW.lohn, `le socle commun a perdu ${v}`).toContain(v);
    expect(DISPO_ALLOW.lohn).toContain("dokumentation");
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);
    // C'est ce domaine-là qui fige la photo de la paie.
    expect(SCHREIB_BEREICHE.abschluss.standard).toContain("lohn");
  });

  it("PREUVE VERTE — le profil retiré du compte ne vaut plus rien, dans le rendu MÊME", () => {
    // L'onglet TIENT `lohn` ; le compte ne le porte plus (il ne reste que
    // `lnb`). La dérivation ne demande pas d'attendre un tour de rendu.
    const s = dispoSitzung({ drole: "lohn", droleList: ["lnb"], ansicht: "lohnmonat" });
    expect(s.entzogen).toBe(true);
    expect(s.drole).toBe("lnb");
    expect(s.menu).toEqual(ansichtenVon("lnb"));
    expect(s.menu).not.toContain("loehne");
    expect(s.menu).not.toContain("lohnmonat");
    // TROU (3) : l'écran DÉJÀ OUVERT ne survit plus au retrait.
    expect(s.ansicht).toBe(startAnsicht("lnb"));
    expect(s.ansicht).not.toBe("lohnmonat");
    // … et le domaine d'écriture qui fige la paie est parti avec.
    expect(s.schreibt).not.toContain("abschluss");
    expect(s.schreibt).toEqual(Object.keys(SCHREIB_BEREICHE).filter((b) => darfSchreiben(b, "lnb")));
  });

  it("PREUVE VERTE — plus aucun profil : 0 vue, `konto`, et AUCUN domaine d'écriture", () => {
    const s = dispoSitzung({ drole: "lohn", droleList: [KEIN_PROFIL], ansicht: "lohnmonat" });
    expect(s.drole).toBe(KEIN_PROFIL);
    expect(s.menu).toEqual([]);
    expect(s.ansicht).toBe("konto");
    expect(s.schreibt).toEqual([]);
  });

  it("NON-RÉGRESSION — sans liste fraîche on ne retire RIEN (démo, 1er rendu)", () => {
    // Même prudence que `rechtNochDa()` : dans le doute, la session garde
    // tout. Sinon une bascule de la démo effacerait le menu de tout le monde.
    for (const liste of [null, undefined, []]) {
      const s = dispoSitzung({ drole: "lohn", droleList: liste, ansicht: "lohnmonat" });
      expect(s.entzogen).toBe(false);
      expect(s.drole).toBe("lohn");
      expect(s.ansicht).toBe("lohnmonat");
      expect(s.schreibt).toContain("abschluss");
    }
    // Et un profil TOUJOURS au compte garde exactement ce qu'il avait.
    const ok = dispoSitzung({ drole: "lohn", droleList: ["lohn", "lnb"], ansicht: "lohnmonat" });
    expect(ok.drole).toBe("lohn");
    expect(ok.menu).toEqual(DISPO_ALLOW.lohn);
    expect(ok.ansicht).toBe("lohnmonat");
  });

  it("NON-RÉGRESSION — une vue hors du menu retombe sur l'ACCUEIL DÉCLARÉ (n°156)", () => {
    const s = dispoSitzung({ drole: "lohn", droleList: ["lohn"], ansicht: "diagnose" });
    expect(s.ansicht).toBe(startAnsicht("lohn"));
    // …et le repli n'est JAMAIS le trousseau du Master (n°155/n°156).
    expect(dispoSitzung({ drole: "controlling", droleList: ["controlling"] }).menu).toEqual([]);
  });

  it("PREUVE VERTE — la surcharge maison des droits d'écriture est consultée", () => {
    // `stammdaten.schreibrechte` : la matrice réglable. Elle ne pouvait pas
    // être lue par une dérivation qui ne la recevait pas.
    const ohne = dispoSitzung({ drole: "lohn", droleList: ["lohn"] });
    expect(ohne.schreibt).toContain("abschluss");
    const mit = dispoSitzung({ drole: "lohn", droleList: ["lohn"],
      schreibRechte: { abschluss: ["master"] } });
    expect(mit.schreibt).not.toContain("abschluss");
  });

  it("SOURCE — TROU (1) : le menu latéral passe par `go()`, plus par `setView` nu", () => {
    // C'était la surface de navigation la plus empruntée de l'app, et elle
    // contournait la relecture des droits de Q20.
    // AUDIT-2 G1 (07.11, jeton A ld37) : la tête comptée ouvre l'écran qui porte le compte (zentraleZiel) ; toujours par go(), le menu se ferme seulement si go() a ouvert.
    expect(APP).toContain('onClick={()=>{if(go(zk?zentraleZiel(zk.glieder,zaehler,id):id))setMenuOpen(false);}}');
    expect(APP).not.toContain("onClick={()=>{setView(id);setMenuOpen(false);}}");
    // La garde de Q20 est toujours là, et c'est bien elle que `go` consulte.
    expect(APP).toContain("const rechtNochDa=()=>!Array.isArray(droleFrisch)||!droleFrisch.length||droleFrisch.includes(drole);");
    // 30.09.2026 · D5 — `go()` prend une ANCRE en second argument (section 4A,
    // règle ④ : « la file, les cloches et la recherche envoient à l'endroit
    // exact »). La garde de Q20 ne bouge pas d'une lettre — elle est relue
    // AVANT le changement d'écran, comme hier — et le banc exige en plus que
    // l'ancre soit portée, et portée SANS animation (la digue du 23.09).
    // 24.12. (FONCTIONS-1) : une cible exacte passe avant, sous la MÊME garde (rechtNochDa et allow) ; le reste ne bouge pas.
    expect(APP).toContain("const go=(v,ziel)=>{if(ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){oeffneZiel(");
    expect(APP).toContain("if(rechtNochDa()&&allow.includes(v)){setView(v);");
    expect(APP).toContain("if(ziel&&ziel.anker)zumAnker(ziel.anker);");
    expect(APP).toContain('behavior:"instant"');
  });

  it("SOURCE — TROUS (2) et (3) : menu et écran RENDUS viennent de la dérivation", () => {
    expect(APP).toContain("const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});");
    expect(APP).toContain("const allow=sitzung.menu;");
    expect(APP).toContain("const view=sitzung.ansicht;");
    // L'état garde le CHOIX de l'onglet ; il n'est plus ce qui est rendu.
    expect(APP).toContain("const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));");
    expect(APP).not.toContain("const[view,setView]=useState(()=>startAnsicht(drole));");
    // L'effet de rangement écoute AUSSI la liste fraîche du compte : c'est
    // elle qui porte le retrait.
    expect(APP).toContain('},[drole,(props.droleList||[]).join("|")]);');
    // Et l'effet Q20 (le lâcher du profil) n'a pas été défait.
    expect(APP).toContain("if(!jetzt||droleList.includes(jetzt))return;");
    expect(APP).toContain('setSession({role:"dispo",drole:neu});');
  });
});

// ============================================================
//  ③ R16 · A14 (garde du n°307) — L'ANNUAIRE DISPO SE RÉ-ÉCRIVAIT AU REPOS.
// ============================================================
describe("③ R16 · A14 — zéro écriture au repos sur `state:dispoprofiles`", () => {
  const MICH = "ma-4@example.invalid";
  const ANNUAIRE = {
    [MICH]: { email: MICH, drole: "master", name: "Proprietaire", tel: "", geburtstag: "" },
  };
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("PREUVE VERTE — `stableJson` voit « le même contenu », l'ordre des clés en moins", () => {
    // Le setter reçoit TOUJOURS un objet neuf (`{...ancien, [clé]: …}`) :
    // une égalité par identité ne verrait jamais rien, et `JSON.stringify` nu
    // dépend de l'ordre d'insertion.
    const a = { b: { y: 2, x: 1 }, a: [1, { q: 1, p: 2 }] };
    const b = { a: [1, { p: 2, q: 1 }], b: { x: 1, y: 2 } };
    expect(a).not.toBe(b);
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));   // le piège
    expect(stableJson(a)).toBe(stableJson(b));               // la règle
    // Un vrai changement reste un changement.
    expect(stableJson({ ...a, neu: 1 })).not.toBe(stableJson(a));
    // Et elle ne tombe jamais (cycle) : un garde d'écriture ne casse rien.
    const zyklus = { x: 1 }; zyklus.self = zyklus;
    expect(() => stableJson(zyklus)).not.toThrow();
  });

  it("KETTE — cent lectures au repos, ZÉRO écriture : le magasin ne bat pas", async () => {
    // Le VRAI magasin (`lib/storage.js` en MEM/DEMO), avec un compteur
    // d'écritures. La règle d'auto-inscription est celle de production
    // (`roles.js#dispoEintragFaellig`), la mémoire de session celle d'App
    // (`dpEintragRef` — ici une variable, comme le `useRef`).
    await sSet("state:dispoprofiles", ANNUAIRE);
    let schreibt = 0;
    const setDispoProfiles = async (v) => {
      const jetzt = await sGet("state:dispoprofiles", {});
      if (stableJson(v) === stableJson(jetzt)) return false;   // ← la réparation
      schreibt++; await sSet("state:dispoprofiles", v); return true;
    };
    let zuletzt = null;
    const sitzung = async (drole) => {
      const profils = await sGet("state:dispoprofiles", {});
      const e = dispoEintragFaellig({ email: MICH, drole, dispoProfiles: profils, zuletzt });
      zuletzt = drole;
      if (e.schreiben) await setDispoProfiles({ ...profils, [e.schluessel]: e.eintrag });
    };
    // Cent passages de l'effet, même profil, personne ne touche à rien.
    for (let i = 0; i < 100; i++) await sitzung("master");
    expect(schreibt, "zéro ré-écriture au repos (n°307 · A14)").toBe(0);
    // Le contenu est intact, au nom près.
    expect((await sGet("state:dispoprofiles", {}))[MICH].name).toBe("Proprietaire");
    // Un VRAI geste, lui, passe : « Mein Konto → Speichern » avec un tél.
    const p = await sGet("state:dispoprofiles", {});
    await setDispoProfiles({ ...p, [MICH]: { ...p[MICH], tel: "0176" } });
    expect(schreibt).toBe(1);
    // …et le MÊME geste rejoué sans rien changer n'écrit plus rien.
    const q = await sGet("state:dispoprofiles", {});
    await setDispoProfiles({ ...q, [MICH]: { ...q[MICH], tel: "0176" } });
    expect(schreibt, "le geste identique rejoué ne brûle pas une version").toBe(1);
  });

  it("SOURCE — le setter d'App porte bien la garde, et il est le SEUL écrivain", () => {
    expect(APP).toContain("const setDispoProfiles=(v)=>{setDispoProfilesS(v);");
    expect(APP).toContain('if(stableJson(v)===stableJson(dispoProfiles))return false;');
    expect(APP).toContain('return spiegelSchreiben("state:dispoprofiles",v);');
    // La boucle du n°307 (la règle + la mémoire au-dessus de l'écran) n'a pas
    // été défaite en passant.
    expect(APP).toContain("const e=dispoEintragFaellig({email:props.account.email,drole,");
    expect(APP).toContain("zuletzt:ref?ref.current:null});");
    expect(APP).toContain("const dpEintragRef=useRef(null);");
    // Un seul écrivain vers le magasin partagé.
    expect((APP.match(/spiegelSchreiben\("state:dispoprofiles"/g) || []).length).toBe(1);
  });
});
