// ============================================================
//  05.09.2026 (23 h) · KONF2 · S07 — « L'INFO ÉTAIT EN BAS DU PANNEAU ».
//  Deuxième passe sur le ROUGE de la confirmation.
//
//  CE QUE LE MESUREUR AVAIT RENDU (S07.confirm.json, 19h45) — verdikt
//  ROUGE, `ecran_manquant:true` : « la cloche envoyée AU Mitarbeiter par
//  lohnRepository.nachweisErzeugt (an: ma:<id>) » n'a pas pu être lue.
//
//  LA PASSE DE 21 H a montré que ce rouge venait de l'INSTRUMENT (le nom
//  du salarié cherché au DÉBUT de `button.innerText`, alors que les
//  initiales de l'avatar y sont d'abord ; et une preuve d'absence rendue
//  `.slice(0, 30)`, coupée à la lettre J devant un nom en M). Elle a
//  réparé la sonde et posé `aria-hidden` sur la pastille d'initiales.
//
//  CE BANC-CI FERME LES DEUX TROUS QU'ELLE A LAISSÉS, et ils sont du
//  MÊME genre — une preuve coupée, un ornement dans le nom d'un bouton :
//
//   (A) LA MÊME COUPE, VINGT LIGNES PLUS BAS, ET ELLE ÉTAIT PIRE. La
//       lecture de la cloche rendait `.slice(0, 900)` du panneau. Or
//       l'enchaînement, lu bout à bout dans les VRAIS modules :
//         · `nachweisErzeugt` émet `prioritaet:"info"` ;
//         · `istOffen` rend FALSE pour `info` ;
//         · `gruppiere` la range donc dans `infos` ;
//         · `NotificationCenter` rend `infos` APRÈS la totalité de
//           « Zu erledigen » ET après son intitulé.
//       L'entrée que S07 doit prouver est, PAR CONSTRUCTION, la DERNIÈRE
//       du panneau : c'est la première qu'une lecture coupée par la tête
//       perd. Un second faux rouge attendait là. ⑫ le rejoue sur un
//       panneau réaliste : l'ancien prédicat dit ABSENT, le nouveau lit
//       l'entrée.
//
//   (B) LA PORTE DE S07 AVAIT LES DEUX MANQUES QU'ON VENAIT DE CORRIGER
//       UN ÉTAGE PLUS BAS. L'en-tête « Mitarbeiter-Ansicht » — le bouton
//       qu'il faut ouvrir AVANT de voir la liste — portait son chevron
//       `›` en TEXTE (le bouton s'annonçait « Mitarbeiter-Ansicht › »,
//       même asymétrie que la pastille d'initiales) et ne disait pas son
//       état alors qu'il DÉPLOIE. L'autre bouton du même chemin de S07 —
//       la cloche — porte `aria-expanded` depuis toujours.
//
//  TROIS ÉTAGES, comme le banc de 21 h :
//   PORTE  — les VRAIS modules : priorité, rangement, livraison, badge.
//   ÉCRAN  — le dépôt n'a ni jsdom ni testing-library : l'ORDRE de rendu
//            du panneau et les deux qualités du bouton se prouvent sur la
//            source, comme n°297/301/302/303.
//   SONDE  — l'ancienne coupe rejouée contre la neuve.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istOffen, gruppiere, passtZuWho, zaehleUngelesen } from "../logic.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const SRC_CENTER = lies("../components/NotificationCenter.jsx");
const SRC_BELL = lies("../components/NotificationBell.jsx");
const SRC_LOHN_REPO = lies("../../lohn/repository.js");
const SRC_APP = lies("../../../legacy/App.jsx");
const SRC_SONDE = lies("../../../../scripts/v10/schirm/proben/s07-08-09-konf2-voie3.schirm.mjs");
// Une sonde qui RACONTE sa faute passée cite forcément l'ancienne coupe dans
// son commentaire : on interdit la coupe au CODE, pas à la mémoire.
const CODE_SONDE = SRC_SONDE.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

// La tranche de source d'une fonction nommée — deux assertions voisines ne
// peuvent alors plus se valider l'une l'autre depuis deux endroits du fichier.
const tranche = (src, von, bis) => {
  const a = src.indexOf(von);
  expect(a, `repère absent : ${von}`).toBeGreaterThan(-1);
  const b = src.indexOf(bis, a + von.length);
  return src.slice(a, b > a ? b : a + 4000);
};

// L'avis que `nachweisErzeugt` envoie AU Mitarbeiter, tel que la porte le
// fabrique (lohn/repository.js) — reproduit ici à l'identique.
const AVIS = (maId, monat = "2026-09") => ({
  id: "nachweis-erzeugt:" + monat + "|" + maId,
  an: "ma:" + maId,
  typ: "nachweis_erzeugt",
  prioritaet: "info",
  titel: "Stundenzettel bereit",
  text: `Stundenzettel ${monat} bereit`,
  created_at: "2026-09-05T19:41:00.000Z",
  gelesen_am: null,
});

describe("KONF2 · S07 — la cloche du Stundenzettel est la DERNIÈRE ligne du panneau", () => {
  // ---------- PORTE ----------
  it("① la porte émet bien en `info` — c'est CE mot qui décide de la place de l'entrée", () => {
    const bloc = tranche(SRC_LOHN_REPO, "async nachweisErzeugt(", "return { schluessel");
    expect(bloc).toContain('an: "ma:" + id');
    expect(bloc).toContain('typ: "nachweis_erzeugt"');
    expect(bloc).toContain('prioritaet: "info"');
    expect(bloc).toContain('titel: "Stundenzettel bereit"');
  });

  it("② `info` n'est jamais « à faire » : istOffen le dit, quelle que soit la lecture", () => {
    expect(istOffen(AVIS("ma-marek"))).toBe(false);
    expect(istOffen({ ...AVIS("ma-marek"), gelesen_am: null })).toBe(false);
    // Contre-épreuve : les deux priorités qui, elles, ouvrent « Zu erledigen ».
    expect(istOffen({ prioritaet: "wichtig", gelesen_am: null })).toBe(true);
    expect(istOffen({ prioritaet: "kritisch", bestaetigt_am: null })).toBe(true);
  });

  it("③ `gruppiere` la range donc dans `infos`, JAMAIS dans `zuErledigen`", () => {
    const liste = [
      { id: "w1", prioritaet: "wichtig", gelesen_am: null, titel: "Schicht Mo" },
      { id: "w2", prioritaet: "wichtig", gelesen_am: null, titel: "Schicht Di" },
      AVIS("ma-marek"),
    ];
    const { zuErledigen, infos } = gruppiere(liste);
    expect(zuErledigen.map((n) => n.id)).toEqual(["w1", "w2"]);
    expect(infos.map((n) => n.id)).toEqual([AVIS("ma-marek").id]);
  });

  it("④ elle va à CET homme et à personne d'autre, et le badge la compte", () => {
    const n = AVIS("ma-marek");
    expect(passtZuWho(n, { art: "ma", id: "ma-marek" })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: "ma-piotr" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "master" })).toBe(false);
    // Non lue → elle pèse dans le badge de la cloche (la vue empruntée
    // n'accuse pas la lecture, n°302 : le badge doit donc rester).
    expect(zaehleUngelesen([n])).toBe(1);
  });

  // ---------- ÉCRAN : l'ORDRE du panneau ----------
  it("⑤ le panneau rend `infos` APRÈS tout « Zu erledigen » — l'entrée de S07 est la dernière", () => {
    const iGruppen = SRC_CENTER.indexOf("gruppen.map((g)");
    const iEinzeln = SRC_CENTER.indexOf("zuErledigen.map((n)");
    const iSecInfos = SRC_CENTER.indexOf('{infos.length > 0 && <div className="nc-sec">');
    // 08.10.2026 (477, clause 442) : la section Infos se lit par pages —
    // `infos.slice(0, infosZahl).map((n)` ; l'ordre prouvé ici ne change pas.
    const iInfos = SRC_CENTER.indexOf("infos.slice(0, infosZahl).map((n)");
    for (const [nom, i] of [["gruppen.map", iGruppen], ["zuErledigen.map", iEinzeln],
      ["section Infos", iSecInfos], ["infos.map", iInfos]]) {
      expect(i, `${nom} introuvable dans NotificationCenter.jsx`).toBeGreaterThan(-1);
    }
    expect(iInfos).toBeGreaterThan(iGruppen);
    expect(iInfos).toBeGreaterThan(iEinzeln);
    expect(iInfos).toBeGreaterThan(iSecInfos);
  });

  it("⑥ le panneau s'ouvre sur « Woche » et offre « Alle » — la sonde doit choisir, pas subir", () => {
    expect(SRC_CENTER).toContain('const [periode, setPeriode] = useState("woche")');
    expect(SRC_CENTER).toContain('["alle", "Alle"]');
    expect(SRC_CENTER).toContain('<div className="nc-filter" role="tablist"');
  });

  it("⑦ au-delà de six « à faire » le panneau REPLIE, et un groupe fermé n'a rien dans le DOM", () => {
    expect(SRC_CENTER).toContain("const GRUPPE_AB = 6");
    const g = tranche(SRC_CENTER, "function Gruppe({", "export default function NotificationCenter");
    expect(g).toContain("const [offen, setOffen] = useState(false)");   // fermé au départ
    expect(g).toContain("{offen && g.meldungen.map(");                   // rien avant l'ouverture
  });

  // ---------- ÉCRAN : la PORTE de S07 ----------
  it("⑧ l'en-tête « Mitarbeiter-Ansicht » ne met plus son chevron dans son nom", () => {
    const mvs = tranche(SRC_APP, "function MaViewSwitch({", "\n// =====");
    expect(mvs).toContain('<i className="grp-caret" aria-hidden="true">');
    // Le nom du bouton reste le NOM : le chevron est le SEUL ornement retiré.
    expect(mvs).toContain('<span>{tt("Mitarbeiter-Ansicht")}</span>');
    // ET LE GABARIT ÉPINGLÉ PAR S37 SURVIT — c'est la condition de cette
    // réparation : le banc voisin (agenten-konf2-s37…, ③④ « le groupe de menu… ») exige la
    // balise <button> au caractère près jusqu'au `</span>`. On la relit ici,
    // pour que personne ne la casse en croyant continuer ce travail.
    // 05.11.2026 — avec l'ancre data-anker="chefin-ma-ansicht" que le train 17 (a8813351a) y a posée.
    expect(mvs).toMatch(
      /<button data-anker="chefin-ma-ansicht" className="side-grp-h" onClick=\{\(\)=>setOpen\(o=>!o\)\}><span>\{tt\("Mitarbeiter-Ansicht"\)\}<\/span>/);
  });

  it("⑨ le manque qui RESTE est nommé : la porte déploie sans le dire, la cloche le dit", () => {
    const mvs = tranche(SRC_APP, "function MaViewSwitch({", "\n// =====");
    // La cloche du même chemin de S07 déclare son état…
    expect(SRC_BELL).toContain("aria-expanded={open}");
    // …et l'en-tête, non. C'est un `offen` de cette passe, pas un oubli :
    // le gabarit épinglé par S37 interdit d'y poser l'attribut seul.
    expect(mvs).not.toContain("aria-expanded");
  });

  it("⑩ la liste des salariés reste ENTIÈRE et porte le nom en clair (acquis du 21 h)", () => {
    const mvs = tranche(SRC_APP, "function MaViewSwitch({", "\n// =====");
    expect(mvs).toContain("<span>{m.name}</span>");
    expect(mvs).toContain("list.map(m=>");
    // Le motif du ROUGE — « seuls les 66 réels y figurent » — reste
    // impossible par construction : ni filtre, ni coupe entre la donnée
    // et l'écran.
    expect(mvs).not.toMatch(/list\s*\.\s*filter\s*\(/);
    expect(mvs).not.toMatch(/list\s*\.\s*slice\s*\(/);
    expect(SRC_APP).toContain("<MaViewSwitch list={data.stammdaten.mitarbeiter}");
    // Et la pastille d'initiales reste hors du nom (réparation de 21 h).
    const av = tranche(SRC_APP, 'return src?<img className="av-img"', "function LogoChip");
    expect(av).toContain('alt=""');
    expect(av).toContain('className="av" aria-hidden="true"');
  });

  it("⑪ la cloche de la vue empruntée est bien celle de CET homme, et n'accuse pas sa lecture", () => {
    // 14.10.2026 (n°487 suite) : la cloche porte AUSSI kontoId, pour les avis
    // konto:<uuid>. Elle lit toujours me.id, la fiche de CET homme ; et la vue
    // empruntée ne lui passe AUCUN kontoId (défaut null) : les avis personnels
    // de la Disposition qui regarde n'entrent pas dans la cloche d'un autre.
    expect(SRC_APP).toContain("<NotificationBell who={{art:\"ma\",id:me.id,kontoId}}");
    const emprunt = SRC_APP.split("\n").find((l) => l.includes("<MA {...shared} name={viewAsMa} viewAs")) || "";
    expect(emprunt, "la ligne de la vue empruntée existe").not.toBe("");
    expect(emprunt, "la vue empruntée ne passe pas de kontoId").not.toContain("kontoId");
    expect(SRC_APP).toContain("quittiert={maAnsichtLesequittung(viewAs).quittiert}");
  });

  // ---------- SONDE ----------
  it("⑫ l'ANCIENNE coupe rejouée : `.slice(0, 900)` perdait précisément l'entrée de S07", () => {
    // Un panneau réaliste : les « à faire » d'abord, l'intitulé « Infos »,
    // puis l'avis du Stundenzettel — l'ordre prouvé en ⑤.
    const aFaire = Array.from({ length: 8 }, (_, i) =>
      `Schicht-Zuweisung ${i + 1} Baustelle Hauptbahnhof Gleis ${i + 1} `
      + "Bitte bestätigen oder ablehnen vor Schichtbeginn vor 2 Tagen "
      + "Bestätigen Ablehnen Erinnerung").join(" ");
    const panneau = `Benachrichtigungen Alle als gelesen markieren Heute Woche Monat Alle `
      + `Zu erledigen 8 ${aFaire} Infos Stundenzettel bereit Stundenzettel 2026-09 bereit vor 1 Minute`;

    // La preuve que la coupe n'était pas théorique : la section Infos
    // commence APRÈS le 900e caractère.
    expect(panneau.length).toBeGreaterThan(900);
    expect(panneau.indexOf("Stundenzettel")).toBeGreaterThan(900);

    const ancien = (p) => /stundenzettel/i.test(p.slice(0, 900));   // ce que faisait la sonde
    const nouveau = (p) => /stundenzettel/i.test(p);                 // ce qu'elle fait
    expect(ancien(panneau)).toBe(false);      // ← le second faux rouge, reproduit
    expect(nouveau(panneau)).toBe(true);
    // Et le verdikt cite le MOIS : deux Stundenzettel du même homme ne se
    // confondent plus.
    expect(panneau.includes("2026-09")).toBe(true);
    expect(panneau.includes("2026-08")).toBe(false);
  });

  it("⑬ la sonde ne coupe plus rien, choisit « Alle », déplie les groupes et nomme le mois", () => {
    // Aucune des deux coupes ne peut revenir DANS LE CODE.
    expect(CODE_SONDE).not.toContain("slice(0, 900)");
    expect(CODE_SONDE).not.toContain("slice(0, 30)");
    // Mais la sonde DIT toujours d'où venaient les deux faux rouges.
    expect(SRC_SONDE).toContain("slice(0, 900)");
    expect(SRC_SONDE).toContain("slice(0, 30)");
    // Elle lit les entrées UNE À UNE et rend leur compte.
    expect(SRC_SONDE).toContain('querySelectorAll(".nc-item")');
    expect(SRC_SONDE).toContain("anzahl: eintraege.length");
    expect(SRC_SONDE).toContain("anzahl: items.length");
    // Les deux variables du panneau sont mises à zéro AVANT la lecture.
    expect(SRC_SONDE).toContain('querySelectorAll(".nc-filter button")');
    expect(SRC_SONDE).toContain('querySelectorAll(".nc-gruppe-h")');
    // Le mois est LU à l'écran, pas décrété.
    expect(SRC_SONDE).toContain("s07_k1_monat_des_nachweises");
    expect(SRC_SONDE).toContain("}, moisNachweis);");
    // Et le repère du nom reste le <span>, jamais le innerText du bouton.
    expect(CODE_SONDE).not.toMatch(/innerText[^\n]*\.startsWith\(nom\)/);
  });
});
