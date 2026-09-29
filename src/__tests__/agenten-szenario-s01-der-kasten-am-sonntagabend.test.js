// ------------------------------------------------------------
//  S01 « Der Kasten am Sonntagabend » — mesuré À L'ÉCRAN le 05.09.2026,
//  rendu ROUGE. Ce banc tient les trois corrections nées de cette mesure.
//
//  CE QUE L'ÉCRAN A MONTRÉ (voie de mesure, Kasten `BS-KETTE-NORD`, KW37) :
//    · le nom tapé dans la colonne « GEMELDET ALS » restait affiché plus de
//      7 s, après le Tab, après avoir quitté le champ — et revenait VIDE au
//      rechargement. `Funktion` et `Auto` de la MÊME ligne, eux, persistaient.
//    · conséquence lue : `Unbestätigt-Board` → « WER HAT NICHT BESTÄTIGT (0) »
//      au lieu de 20 lignes ; les cloches, l'Unterkunft, la Fahrgemeinschaft,
//      le Material et la Rentabilität ne pouvaient RIEN lire, faute de nom.
//    · `PROTOKOLL > Verlauf` : aucune ligne pour la création du Kasten.
//
//  CE QUE LE CODE DISAIT :
//    ① `StabilesFeld` garde le texte tapé (n°423) — y compris quand la porte
//       du plan l'a REFUSÉ. Son seul chemin de retour à la vérité est un
//       `useEffect` de dépendance `[extern]` : quand le magasin ne bouge pas
//       (c'est exactement le cas d'un refus), l'effet ne se rejoue JAMAIS.
//       L'écran affirmait donc une affectation qui n'existait nulle part.
//    ② `setP` a un retour muet pour la colonne des noms (le préfixe n°423).
//       Juste pendant la frappe ; muet de trop une fois le focus parti.
//    ③ `addB` / `addForDay` créaient un Kasten sans écrire au Verlauf, alors
//       que `delB` trace déjà sa suppression. n158 — kein Akt ohne Spur.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { uebernehmen } from "../lib/feldEcho.js";
import { istNamensPraefix } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const FELD = readFileSync(new URL("../components/StabilesFeld.jsx", import.meta.url), "utf8");

// La troupe de la tête du document (« ## LA TROUPE »), réduite aux quatre
// hommes que S01 met sur le Kasten du dimanche soir.
const SD = { mitarbeiter: [
  { id: "p1", name: "Ali Demir" }, { id: "p2", name: "Marek Nowak" },
  { id: "p3", name: "Hasan Yilmaz" }, { id: "p4", name: "Piotr Kowal" },
] };

describe("S01 — le champ du plan ne ment plus, et le Kasten laisse une trace", () => {
  it("① le focus parti, la vérité est celle du magasin — un refus ne reste pas à l'écran", () => {
    // Refus : le magasin n'a pas bougé (`extern` vide), le champ porte encore
    // la frappe. C'est LE cas mesuré à l'écran — il doit être repris.
    expect(uebernehmen({ extern: "", letzteEmission: "Ali Demir", hatFokus: false }),
      "un nom refusé doit disparaître du champ, pas survivre jusqu'au F5").toBe(true);
    // Écriture acceptée : rien ne bouge, pas un pixel — 24.07 et n°423 intacts.
    expect(uebernehmen({ extern: "Ali Demir", letzteEmission: "Ali Demir", hatFokus: false })).toBe(false);
    // Pendant la frappe, rien n'écrase quoi que ce soit : la règle 24.07 vit.
    expect(uebernehmen({ extern: "", letzteEmission: "Ali Dem", hatFokus: true })).toBe(false);
  });

  it("② StabilesFeld applique cette règle AU BLUR, sans toucher au chemin de synchro", () => {
    const bloc = FELD.slice(FELD.indexOf("onBlur:"), FELD.indexOf("onChange:"));
    expect(bloc, "le blur doit consulter la même règle, hatFokus: false")
      .toContain("uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: false })");
    expect(bloc, "et rendre au champ la valeur réellement enregistrée").toContain("setLokal(extern)");
    expect(bloc).toContain("letzteEmission.current = extern");
    // La garde de la frappe reste seule maîtresse pendant la saisie.
    expect(FELD).toContain("onFocus: (e) => { hatFokus.current = true;");
    // n°423 n'est pas désarmé : le champ reste un champ local.
    expect(FELD).toContain("const [lokal, setLokal] = useState(extern);");
  });

  it("③ un nom incomplet abandonné dit pourquoi il s'efface — et ne double jamais la porte", () => {
    // Ce que la garde attrape : un texte qui ne désigne encore personne.
    for (const t of ["A", "Ali", "Marek No", "piotr"]) expect(istNamensPraefix(SD, t), t).toBe(true);
    // Ce qu'elle laisse à la porte : un nom complet — `zellenRefusText` a déjà
    // parlé au dernier caractère, un second message serait du bruit.
    for (const t of ["Ali Demir", "Piotr Kowal"]) expect(istNamensPraefix(SD, t), t).toBe(false);
    // Et un inconnu franc : la porte le refuse en le nommant, pas cette garde.
    expect(istNamensPraefix(SD, "Zoltan Kiss")).toBe(false);

    // Wortlaut 249 (29.09) : la garde connaît sa colonne — « gemeldet als » ou « abgerechnet als ».
    expect(APP, "la garde vit à côté de setP").toContain('const nameEntgangen=(bi,pi,d,rohwert,feld="gemeldet")=>{');
    const garde = APP.slice(APP.indexOf("const nameEntgangen="), APP.indexOf("const nameEntgangen=") + 700);
    expect(garde, "silence si la cellule a bel et bien pris le nom").toContain("if(clean(zelle[feld])===t)return;");
    expect(garde, "silence si la porte a déjà parlé").toContain("if(!istNamensPraefix(data.stammdaten,t))return;");
    expect(garde, "les deux textes existent déjà dans les cinq langues").toContain('tt("kann nicht eingeplant werden")');
    expect(garde).toContain('tt("Kein Mitarbeiter mit diesem Namen")');
    // Le champ du plan la porte — et reste le StabilesFeld de n°423.
    expect(APP).toContain('onChange={e=>setP(bi,pi,d,"gemeldet",e.target.value)} onBlur={e=>nameEntgangen(bi,pi,d,e.target.value)}');
    expect(APP).toContain('<StabilesFeld list="k2-manames"');
    // Wortlaut 249 : la colonne « abgerechnet als » est le MÊME champ stable, jugée
    // à la sortie et par sa colonne — plus un <input> contrôlé nu qui refusait
    // lettre par lettre (« f kann nicht eingeplant werden », mesuré KW 40).
    expect(APP).toContain('<StabilesFeld list="k2-manames" className="k2-in cell" value={pd.abgerechnet||""} placeholder={tt("wie gemeldet")} onChange={e=>setP(bi,pi,d,"abgerechnet",e.target.value)} onBlur={e=>nameEntgangen(bi,pi,d,e.target.value,"abgerechnet")}/>');
    expect(APP).not.toContain('<input list="k2-manames" className="k2-in cell" value={pd.abgerechnet||""}');
  });

  it("④ le Kasten laisse une trace en NAISSANT, comme il en laisse une en mourant", () => {
    expect(APP, "n158 — kein Akt ohne Spur").toContain('aktion:"kasten_angelegt"');
    const spur = APP.slice(APP.indexOf("const kastenAngelegt="), APP.indexOf("const addB=("));
    expect(spur, "le journal du plan, comme schicht_zugewiesen").toContain('domaene:"plan"');
    expect(spur, "la semaine est la référence de la ligne").toContain("ref:week.tag");
    expect(spur, "rien n'existait avant : le Kasten naît vide").toContain("vorher:null");
    expect(spur, "la trace ne date pas d'avance des Einsätze qui n'existent pas")
      .not.toMatch(/Einsaetze|Einsätze/);
    // Les deux portes de création écrivent la même ligne.
    expect(APP).toContain("const addB=()=>{if(nurLesen)return;");
    expect(APP).toMatch(/const addB=\(\)=>\{[^}]*kastenAngelegt\(idx\);/);
    // La garde du mois clos reste EXACTEMENT en tête (banc bau7, six portes) ;
    // la lecture seule se pose derrière — une lecture ne fabrique NI Kasten
    // NI ligne de journal.
    expect(APP).toContain("const addForDay=(d)=>{if(monatSperrt(d))return;if(nurLesen)return;");
    expect(APP).toContain("kastenAngelegt(idx,d);");
  });
});
