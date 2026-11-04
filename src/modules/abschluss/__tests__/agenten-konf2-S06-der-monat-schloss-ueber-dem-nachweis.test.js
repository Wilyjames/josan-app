// ============================================================
//  05.09.2026 (KONF2) · S06 — « DER LEISTUNGSNACHWEIS, DEN DER KUNDE
//  ZURÜCKSCHICKT ». Second étage de la correction du ROUGE d'écran.
//
//  ─────────── D'OÙ VIENT CE BANC ───────────
//
//  Le mesureur a rendu S06 ROUGE (S06.confirm.json, voie 2) : « Table
//  'table.tbl tbody tr' : 0 ligne. Recherche texte 'P-KETTE-V2-S0456' :
//  absente. » Cause trouvée et corrigée le même soir dans `LNView`
//  (App.jsx) : la table des Leistungsnachweise exigeait une ÉQUIPE NOMMÉE
//  pour former une ligne, alors qu'un Nachweis appartient à la JOURNÉE de
//  chantier — la porte de dépôt (`zielBefund`) ne demande, elle, qu'un jour
//  actif. Banc de cette première correction :
//  `src/modules/ln/__tests__/agenten-konf2-S06-der-nachweis-ohne-zeile.test.js`.
//
//  CE BANC-CI TIENT LA PORTE SUIVANTE, sur le chemin que cette correction
//  vient d'ouvrir. Le tableau d'impact de S06 porte une cellule de plus :
//
//    | Abschluss | le point « LN vollständig » repasse à 1 puis 0
//    | `Monatsabschluss 2026-09` | `offen: 1` entre 11:20 et 16:40 |
//
//  Or `abschlussPruefung` n'énumérait les Leistungsnachweise QUE par les
//  Einsätze — et `weekEinsaetze` écarte en silence tout poste sans nom
//  (`const name=ab||gm; if(!name)return;`, woche.js l.379). Sur la journée
//  que S06 fait vivre — un Kasten réel, un LN déposé, PERSONNE au plan — le
//  point « Leistungsnachweise vollständig » restait donc à `offen: 0`, et le
//  mois se déclarait `bereit` AVEC, sur la table, un Nachweis que le client
//  vient de renvoyer REFUSÉ. La cellule attendue par S06 était illisible.
//
//  C'est la faute JUMELLE de celle de `LNView`, une porte plus loin : deux
//  lecteurs du même jour qui ne disent pas la même chose (famille du n°50),
//  parce que l'un d'eux demande un nom là où le document n'en demande pas.
//
//  ─────────── LA LIGNE QU'ON NE FRANCHIT PAS ───────────
//
//  ON N'INVENTE AUCUN MANQUE. Une journée de chantier sans équipe ET sans
//  rec ne compte pas : personne n'a jamais dit qu'un Nachweis y était dû.
//  Ce qui compte, c'est ce que la maison AFFIRME DÉJÀ TENIR — un rec qui
//  existe et qui n'est pas accepté. C'est mot pour mot la règle de la garde
//  posée dans `LNView` le même soir.
//
//  ET AUCUNE JOURNÉE QUI A ENCORE UN NOM NE CHANGE DE VERDICT : l'exclusion
//  se fait sur TOUS les Einsätze du mois, pas sur les seuls `zaehlende`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { abschlussPruefung } from "../logic.js";
import { blockDays, weekEinsaetze } from "../../../lib/woche.js";
import { lnKey } from "../../ln/logic.js";
import { dayDate } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lire = (rel) => readFileSync(join(RACINE, rel), "utf8");
const sansCommentaires = (rel) => lire(rel)
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/^[ \t]*\/\/.*$/gm, " ");

// ---------------------------------------------------------------
//  LE SOL DE S06, À L'IDENTIQUE. KW37 = Mo 07.09 → So 13.09.2026 ; le jour
//  du scénario est le JEUDI 10.09 (index 3). Le Kasten porte son horaire,
//  son client et son A-Nummer — et AUCUN nom : c'est exactement l'état
//  mesuré à l'écran (« aucun Einsatz n'a jamais pu s'écrire sur le Kasten »).
// ---------------------------------------------------------------
const TAG = "07.09-13.09.26";
const MONDAY = "2026-09-07T00:00:00";
const DO = 3;
const KEY = lnKey(TAG, 0, DO);
const MONAT = "2026-09";

const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "" });
function kw37({ storniert = false, name = "" } = {}) {
  const tage = [0, 1, 2, 3, 4, 5, 6].map((d) => (d === DO
    ? { uhrzeit: "13:00-23:00", kunde: "DB Netz AG", anr: "AU-2026-0912",
      ...(storniert ? { status: "Storniert" } : {}) }
    : leererTag()));
  const perDay = [0, 1, 2, 3, 4, 5, 6].map((d) => (d === DO && name
    ? { gemeldet: name, funktion: "100 SI" } : {}));
  return {
    tag: TAG, monday: MONDAY,
    blocks: [{
      titles: ["", "", "", "P-KETTE-V2-S0456", "", "", ""],
      days: tage,
      pers: [{ name: name || "", perDay }],
    }],
  };
}

// La liste que le lecteur (`LohnBereich`) construit et passe à la clôture.
// Elle est recopiée ici DANS LA MÊME FORME, à partir des mêmes portes —
// `blockDays` pour la journée, `clean(status)` pour l'annulation.
const nachweisTageVon = (w) => blockDays(w)
  .filter((x) => clean(x.status) !== "Storniert")
  .map((x) => ({ key: lnKey(w.tag, x.block, x.tag), date: dayDate(w.monday, x.tag) }))
  .filter((x) => x.date);

const lnPunkt = (p) => p.punkte.find((x) => x.id === "ln");
const pruefe = (extra = {}) => abschlussPruefung({ monat: MONAT, einsaetze: [], ...extra });

// ═══════════════════════════════════════════════════════════════
describe("KONF2 · S06 ① le sol : la journée existe, personne ne la porte", () => {
  it("le Kasten est réel — et `weekEinsaetze` n'en tire AUCUN Einsatz", () => {
    const w = kw37();
    expect(weekEinsaetze(w), "aucun poste nommé : c'est l'état mesuré à l'écran").toHaveLength(0);
  });

  it("…mais la JOURNÉE, elle, existe pour la maison : `blockDays` la voit", () => {
    const jours = blockDays(kw37());
    expect(jours, "une seule journée active dans la semaine").toHaveLength(1);
    expect(jours[0].tag).toBe(DO);
    expect(jours[0].block).toBe(0);
    expect(jours[0].name).toBe("P-KETTE-V2-S0456");
  });

  it("et cette journée tombe bien le jeudi 10.09.2026, dans le mois de S06", () => {
    const [t] = nachweisTageVon(kw37());
    expect(t.key, "la clé d'un LN : tag|bloc|jour").toBe(KEY);
    expect(t.date.toDateString()).toBe("Thu Sep 10 2026");
  });
});

// ═══════════════════════════════════════════════════════════════
describe("KONF2 · S06 ② la clôture ne voyait pas le Nachweis refusé", () => {
  const lnState = { [KEY]: { st: "abgelehnt", wer: "Tobias Lang", motiv: "Donnerstag: nur 9,00 h gemeldet" } };

  it("SANS l'annuaire des journées, le mois se déclare PRÊT — la panne mesurée", () => {
    const p = pruefe({ lnState });
    expect(lnPunkt(p).offen, "aucune clé : le LN refusé n'existe pas pour la clôture").toBe(0);
    expect(p.bereit, "et le mois s'ouvre à la fermeture, Nachweis refusé sur la table").toBe(true);
  });

  it("AVEC l'annuaire des journées, le point passe à 1 — la cellule de S06", () => {
    const p = pruefe({ lnState, nachweisTage: nachweisTageVon(kw37()) });
    expect(lnPunkt(p).offen, "« offen: 1 entre 11:20 et 16:40 »").toBe(1);
    expect(p.bereit, "un mois ne se ferme pas au-dessus d'un LN refusé").toBe(false);
  });

  it("…et il retombe à 0 dès que le client accepte et que le LN repasse geprüft", () => {
    const p = pruefe({ lnState: { [KEY]: { st: "geprueft" } }, nachweisTage: nachweisTageVon(kw37()) });
    expect(lnPunkt(p).offen, "« puis 0 » — 16:40").toBe(0);
    expect(p.bereit).toBe(true);
  });

  it("les TROIS mots qui valent acceptation sont les mêmes que dans la table des LN", () => {
    for (const st of ["geprueft", "excel", "whatsapp"]) {
      const p = pruefe({ lnState: { [KEY]: { st } }, nachweisTage: nachweisTageVon(kw37()) });
      expect(lnPunkt(p).offen, `« ${st} » = le Nachweis est là`).toBe(0);
    }
    for (const st of ["hochgeladen", "digital", "abgelehnt"]) {
      const p = pruefe({ lnState: { [KEY]: { st } }, nachweisTage: nachweisTageVon(kw37()) });
      expect(lnPunkt(p).offen, `« ${st} » = pas encore accepté`).toBe(1);
    }
  });
});

// ═══════════════════════════════════════════════════════════════
describe("KONF2 · S06 ③ la ligne qu'on ne franchit pas", () => {
  it("AUCUN manque inventé : une journée sans équipe ET sans rec ne compte pas", () => {
    const p = pruefe({ lnState: {}, nachweisTage: nachweisTageVon(kw37()) });
    expect(lnPunkt(p).offen, "personne n'a dit qu'un Nachweis y était dû").toBe(0);
    expect(p.bereit, "et le mois reste fermable — exactement comme avant").toBe(true);
  });

  it("un jour ANNULÉ ne doit plus rien, même avec un rec refusé dessus (n°116)", () => {
    const tage = nachweisTageVon(kw37({ storniert: true }));
    expect(tage, "le jour storniert ne monte pas dans l'annuaire").toHaveLength(0);
    const p = pruefe({ lnState: { [KEY]: { st: "abgelehnt" } }, nachweisTage: tage });
    expect(lnPunkt(p).offen, "sinon le mois ne se fermerait plus JAMAIS").toBe(0);
  });

  it("le mois VOISIN ne compte pas : un Nachweis d'août ne bloque pas septembre", () => {
    const aout = { ...kw37(), tag: "31.08-06.09.26", monday: "2026-08-31T00:00:00" };
    const keyAout = lnKey(aout.tag, 0, DO); // jeudi 03.09 — septembre, lui
    const juillet = { ...kw37(), tag: "20.07-26.07.26", monday: "2026-07-20T00:00:00" };
    const keyJuli = lnKey(juillet.tag, 0, DO); // jeudi 23.07
    const p = pruefe({
      lnState: { [keyAout]: { st: "abgelehnt" }, [keyJuli]: { st: "abgelehnt" } },
      nachweisTage: [...nachweisTageVon(aout), ...nachweisTageVon(juillet)],
    });
    expect(lnPunkt(p).offen, "seul le jeudi 03.09 tombe dans 2026-09").toBe(1);
  });

  it("sans mois nommé, ce compte ne conclut rien non plus", () => {
    const p = abschlussPruefung({ einsaetze: [], lnState: { [KEY]: { st: "abgelehnt" } },
      nachweisTage: nachweisTageVon(kw37()) });
    expect(lnPunkt(p).offen, "« un contrôle qui ne sait pas de quel mois il parle ne compte rien »").toBe(0);
  });

  it("l'entrée est OPTIONNELLE : l'ignorer rend exactement le verdict d'avant", () => {
    const lnState = { [KEY]: { st: "abgelehnt" } };
    expect(pruefe({ lnState })).toEqual(pruefe({ lnState, nachweisTage: [] }));
  });
});

// ═══════════════════════════════════════════════════════════════
describe("KONF2 · S06 ④ aucune journée qui a encore un nom ne change de verdict", () => {
  // L'Einsatz tel que la clôture le reçoit : `weekEinsaetze` + la date que
  // `LohnBereich` construit (`dayDate(monday, tag)`).
  const einsatzDo = (wirk) => ({ id: "x", weekTag: TAG, block: 0, tag: DO,
    date: dayDate(MONDAY, DO), wirk });

  it("un jour PORTÉ, LN manquant : 1 seule fois — jamais compté deux fois", () => {
    const einsaetze = [einsatzDo({ zaehlt: true }), einsatzDo({ zaehlt: true })];
    const avant = abschlussPruefung({ monat: MONAT, einsaetze, lnState: {} });
    const apres = abschlussPruefung({ monat: MONAT, einsaetze, lnState: {},
      nachweisTage: nachweisTageVon(kw37({ name: "Marek Nowak" })) });
    expect(lnPunkt(avant).offen, "deux hommes, UN seul Nachweis dû (correction 08.08)").toBe(1);
    expect(lnPunkt(apres).offen, "et l'annuaire des journées n'en rajoute pas un second").toBe(1);
  });

  it("un jour PORTÉ par une Schicht qui ne compte pas garde son verdict d'avant", () => {
    // `zaehlende` l'écarte (ni `zaehlt` ni `unbestaetigt`) : la clôture n'a
    // jamais réclamé de LN pour cette journée-là. L'exclusion se faisant sur
    // TOUS les Einsätze du mois, ce silence-là est préservé tel quel.
    const einsaetze = [einsatzDo({ zaehlt: false })];
    const lnState = { [KEY]: { st: "abgelehnt" } };
    const avant = abschlussPruefung({ monat: MONAT, einsaetze, lnState });
    const apres = abschlussPruefung({ monat: MONAT, einsaetze, lnState,
      nachweisTage: nachweisTageVon(kw37({ name: "Marek Nowak" })) });
    expect(lnPunkt(avant).offen).toBe(0);
    expect(lnPunkt(apres).offen, "le nouveau compte ne parle QUE des journées sans nom").toBe(0);
  });

  it("les autres points de la clôture ne bougent pas d'un chiffre", () => {
    const p = pruefe({ lnState: { [KEY]: { st: "abgelehnt" } },
      nachweisTage: nachweisTageVon(kw37()), offeneBelege: 2, offeneIstZeiten: 1 });
    expect(p.punkte.find((x) => x.id === "belege").offen).toBe(2);
    expect(p.punkte.find((x) => x.id === "ist").offen).toBe(1);
    expect(p.offenGesamt, "2 + 1 + le LN refusé").toBe(4);
  });
});

// ═══════════════════════════════════════════════════════════════
describe("KONF2 · S06 ⑤ la source : une seule définition, et le lecteur qui la nourrit", () => {
  const LOGIC = sansCommentaires("modules/abschluss/logic.js");
  const LOHN = lire("modules/lohn/components/LohnBereich.jsx");
  const LOHN_CODE = sansCommentaires("modules/lohn/components/LohnBereich.jsx");
  const MATRIX_CODE = sansCommentaires("modules/lohn/components/StundensatzMatrix.jsx");

  it("« ce LN est encore ouvert » est écrit UNE fois et lu par les DEUX comptes", () => {
    expect((LOGIC.match(/const lnOffen\s*=/g) || []), "une seule définition").toHaveLength(1);
    expect(LOGIC).toMatch(/lnOffen\(lnState\[k\]\)/);
    expect(LOGIC).toMatch(/lnOffen\(rec\)/);
    expect(LOGIC, "et c'est la somme des deux qui sort au point « ln »")
      .toMatch(/id: "ln".*offen: ohneLnGesamt/s);
  });

  it("l'entrée porte son défaut vide — aucun appelant existant ne change", () => {
    expect(LOGIC).toMatch(/nachweisTage\s*=\s*\[\]/);
  });

  it("le lecteur du mois passe l'annuaire, et il le tire de `blockDays`", () => {
    // 31.10.2026 (FEHLER 56) — BANC ADAPTE SUR SON MOTIF. La regle est « le
    // lecteur de la paie tient les symboles de la porte `lib/woche.js` et
    // nourrit `nachweisTage` depuis `blockDays` ». Le motif epinglait les TROIS
    // symboles sur UNE SEULE ligne d'import de `LohnBereich.jsx`. Depuis
    // `bc2594ed9`, la matrice des Stundensaetze vit dans son propre composant :
    // `FUNKTIONEN` est importe — du MEME `lib/woche.js` — par
    // `StundensatzMatrix.jsx`, et `blockDays` reste dans `LohnBereich.jsx` ou il
    // sert toujours. On lit donc les deux adresses, chacune chez elle, ET on
    // NOMME la source dans les deux cas : la garantie ne faiblit pas, elle
    // cesse d'exiger une cohabitation que la maison a defaite.
    // 04.11.2026 · AUD-D16-G5-012 : les Einsätze de la paie viennent de
    // `lohnEinsaetzeAus` (lohn/lohnMonatQuelle.js, lue aussi par la sous-vue de
    // l'App) ; `allEinsaetze` y est importé de la MÊME porte, `blockDays` reste ici.
    expect(LOHN_CODE, "l'import de la porte").toMatch(/import \{ blockDays \} from "\.\.\/\.\.\/\.\.\/lib\/woche\.js"/);
    expect(sansCommentaires("modules/lohn/lohnMonatQuelle.js"), "allEinsaetze vient de la MEME porte")
      .toMatch(/import \{ allEinsaetze \} from "\.\.\/\.\.\/lib\/woche\.js"/);
    expect(MATRIX_CODE, "`FUNKTIONEN` vient de la MEME porte, dans la matrice")
      .toMatch(/import \{ FUNKTIONEN \} from "\.\.\/\.\.\/\.\.\/lib\/woche\.js"/);
    // 31.10.2026 (auflage A1 du verificateur) — NOMMER LA PORTE NE SUFFIT PAS.
    // L'import pouvait rester intact et la matrice se donner quand meme sa
    // propre `const FUNKTIONEN`, qui OMBRE la porte : le banc restait vert.
    // On reprend donc la forme que la clause `lnOffen` tient deja plus haut
    // dans ce fichier (« une seule définition ») : la seule definition de
    // `FUNKTIONEN` est celle qui vient de `lib/woche.js`, aucune dans le corps.
    expect((MATRIX_CODE.match(/(?:const|let|var|function)\s+FUNKTIONEN\b/g) || []),
      "eine eigene Definition von FUNKTIONEN überschattet die Pforte").toHaveLength(0);
    expect(LOHN_CODE).toMatch(/const nachweisTage = useMemo\(/);
    expect(LOHN_CODE).toMatch(/blockDays\(w\)/);
    expect(LOHN_CODE, "n°116 : le jour annulé reste dehors")
      .toMatch(/clean\(x\.status\) !== "Storniert"/);
    expect(LOHN_CODE, "et il arrive jusqu'à la clôture").toMatch(/offeneKlaerungen: offeneKlaerungen\.length, nachweisTage/);
  });

  it("MonatTab le REÇOIT, sans jamais emprunter `data` au voisin (banc R01)", () => {
    const zeilen = LOHN.split("\n");
    const debut = zeilen.findIndex((l) => l.startsWith("function MonatTab("));
    expect(debut, "MonatTab existe").toBeGreaterThan(-1);
    expect(zeilen[debut], "sa signature ne nomme toujours pas `data`").not.toMatch(/\bdata\b/);
    const rest = zeilen.slice(debut + 1).findIndex((l) => /^(function|export default function) /.test(l));
    const corps = zeilen.slice(debut, debut + 1 + (rest === -1 ? zeilen.length : rest)).join("\n")
      .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    expect(corps, "le prop est reçu ici").toMatch(/nachweisTage\s*=\s*\[\]/);
    expect(corps, "et `data` nu reste interdit — on n'affaiblit pas le banc R01")
      .not.toMatch(/(?<![.\w$])data\b(?!-)/);
  });

  it("le premier étage de S06 tient toujours : la table des LN ouvre sur ce que la maison TIENT", () => {
    const APP = sansCommentaires("legacy/App.jsx");
    expect(APP, "la garde qui rendait 0 ligne à l'écran est bien partie")
      .toMatch(/if\(!team\.length&&!rec0&&!isX\(D\.ln\)\)continue;/);
  });
});
