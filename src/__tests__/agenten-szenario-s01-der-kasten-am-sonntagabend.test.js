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

    // ============================================================
    //  30.09.2026 · W5, clause 241 ③ — LE MOTIF A CHANGÉ DE PLACE, PAS DE
    //  TEXTE, ET LA PROMESSE DE S01 EST INTACTE.
    //
    //  S01 est née le 05.09 d'une phrase juste : un nom abandonné disparaît,
    //  disparaître sans un mot est une faute. Le remède d'alors était un
    //  TOAST au blur (`nameEntgangen`), armé sur le seul préfixe pour ne
    //  jamais doubler le message de la porte.
    //  le propriétaire (clause 241 ③) : « ça ne doit plus faire de fehler ». Un
    //  toast rouge pour un nom qu'on tapait, ou tapé dans l'ordre inverse,
    //  EST ce Fehler-là. `NamensWahl` (W3) le remplace par un refus qui
    //  s'affiche SOUS le champ, en gardant le texte pour qu'il se corrige —
    //  et la liste propose avant, de sorte que le cas se présente moins.
    //  Le motif est le MÊME, composé des deux mêmes phrases : il a quitté la
    //  bulle pour la place où la personne regarde déjà.
    //
    //  CE QUI EST MESURÉ ICI est donc la promesse, pas son ancien véhicule :
    //  le refus existe, il est nommé, et il se lit à une ancre stable.
    // ============================================================
    expect(APP, "le toast au blur n'a plus lieu d'être").not.toContain("const nameEntgangen=");
    expect(APP, "les deux colonnes passent par le champ qui tient la frappe")
      .toContain('<NamensWahl anker="k2-gemeldet"');
    expect(APP).toContain('<NamensWahl anker="k2-abgerechnet"');
    // Le champ POSE le refus et son motif : les deux phrases, et l'ancre.
    const CHAMP = readFileSync(new URL("../modules/einsatzsteuerung/components/NamensWahl.jsx", import.meta.url), "utf8");
    expect(CHAMP, "les deux textes existent déjà dans les cinq langues").toContain('tt("kann nicht eingeplant werden")');
    expect(CHAMP).toContain('tt("Kein Mitarbeiter mit diesem Namen")');
    expect(CHAMP, "le refus se lit à une ancre stable, pas dans une bulle qui passe")
      .toContain("data-anker={`${anker}-refus`}");
    expect(CHAMP, "et il s'annonce aux lecteurs d'écran").toContain('role="status"');
    // Ni l'ancien <input> nu de la colonne « abgerechnet als », ni la
    // datalist native qui ne proposait rien sur un préfixe de mot.
    expect(APP).not.toContain('<input list="k2-manames" className="k2-in cell" value={pd.abgerechnet||""}');
    expect(APP).not.toContain('<StabilesFeld list="k2-manames"');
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
