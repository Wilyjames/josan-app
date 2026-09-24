// ============================================================
//  V10 · BLOC BE — LE PLANCHER DU COMPTEUR EST ECRIT EN CAPITALES, ET LA
//  RECETTE LE LISAIT EN MINUSCULES.
//
//  CE QUE LE TOUR A MESURE (24.09.2026, registre
//  docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-fuhrpark.jsonl, ancre
//  fuhrpark-qr-selfservice-ma, 2026-09-24T13:09:59.875Z). Le verdict est
//  BLOCKED et son motif dit : « la fiche n ecrit aucun plancher de compteur
//  (`.fz-prot-kmvor` absent : ce vehicule ne porte aucun proces-verbal
//  anterieur) ». La MEME ligne du registre, trois champs plus haut, porte
//  pourtant, lue par `sheetLesen` (qui ne passe par aucune expression) :
//    "km_plancher": "📍 SON GİRİLEN: 10000 KM · ➡ DEVRALMA · 07.10.26"
//    "ausgangslage": { "hat_plancher": true }
//  Le plancher etait donc a l ecran, et le refus disait qu il n y etait pas.
//
//  LE MECANISME. `.fz-prot-kmvor` vit DANS le `<label class="lbl">` du
//  Kilometerstand (src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx
//  l.143) et `.lbl` porte `text-transform: uppercase` (src/styles.js l.97).
//  `innerText` ne rend pas la source : il rend le texte TRANSFORME, dans la
//  langue de la page — d ou « SON GİRİLEN » et « DEVRALMA », et d ou le « İ »
//  a point, que seule la mise en capitales turque produit. L expression de
//  `kmPlancher` (scripts/v10/schirm/proben/be/fuhrpark-4.mjs) exigeait un
//  « km » MINUSCULE, sans drapeau `i` : elle ne collait dans AUCUNE des cinq
//  langues, et son `null` se lisait plus bas comme une ABSENCE de dossier.
//  Seizieme visage de la famille « un format qui ne colle pas se lit comme une
//  absence » (date courte, eur(), capitales).
//
//  CE QUE LA MEPRISE A COUTE, AU-DELA DE L ANCRE. Les deux semoirs du lot
//  fuhrpark-2 (fp-pruefwagen-uebergabe / -rueckgabe) passent
//  `kmOhnePlancher: PRUEFWAGEN_START_KM` — le releve DECLARE du seul vehicule
//  d essai du bloc, a n employer que « tant qu elle ne porte aucun
//  proces-verbal VALIDE ; ensuite, toujours le plancher LU sur la fiche plus
//  7 ». Comme `kmPlancher` rendait TOUJOURS `null`, la branche « ensuite »
//  n a jamais ete prise : chaque proces-verbal de « BE-FP1 A » etait signe au
//  meme 10 000 km declare, tour apres tour.
//
//  CE QUE CE BANC TIENT, SANS NAVIGATEUR ET SANS RESEAU :
//   ① la ligne du registre, VERBATIM, se lit desormais (10000) ;
//   ② la ligne se lit dans les six langues de l ecran, dans les deux sens du
//     proces-verbal, avec et sans la date, et avec le separateur de milliers
//     allemand — chacune fabriquee comme l app l ecrit puis mise en capitales
//     comme le navigateur le fait, dans SA locale ;
//   ③ la garde n est pas affaiblie : une fiche sans ligne, une ligne sans
//     nombre et un nombre sans son unite restent `null`, et le refus de
//     signer sans plancher est toujours ecrit dans la recette ;
//   ④ la source le tient : le span est bien ecrit DANS le label en capitales,
//     l unite suit le nombre, et « km » reste « km » dans les cinq langues
//     (c est ce qui autorise a l exiger encore) ;
//   ⑤ les DEUX appelants de `protokollSchreiben` lisent la meme fiche de la
//     meme facon — voir ci-dessous.
//
//  ⑤ LE SECOND DEFAUT, TROUVE A LA RELECTURE. Nommer le refus « ligne
//  presente, chiffre illisible » ne suffisait pas : il n atteignait que
//  l appelant qui ne passe PAS de releve declare, c est-a-dire l ancre.
//  `pvSignieren` (scripts/v10/schirm/proben/be/fuhrpark-2.mjs l.901-902) passe
//  TOUJOURS `kmOhnePlancher: PRUEFWAGEN_START_KM`, pour ses deux ancres (S113,
//  S114) ET ses deux semoirs — exactement le chemin qui a grave les trois
//  proces-verbaux de « BE-FP1 A » au meme 10 000 km. Ce chemin-la retombait
//  donc en SILENCE sur le declare, alors que sa propre regle (fuhrpark-2.mjs
//  l.850-853) ne l autorise que « tant qu elle ne porte aucun proces-verbal
//  VALIDE » — et qu une ligne `.fz-prot-kmvor` PRESENTE est precisement la
//  preuve qu un tel proces-verbal existe (le span n est rendu que si `letzte`
//  existe, revoques exclus). Une fois le monde monte au-dessus de 10 000, le
//  declare serait un RECUL, `protokollFehler` l aurait refuse, et le tour
//  aurait rougi sur « Kilometerstand kann nicht zurückgehen » : un motif qui
//  accuse la porte au lieu de la lecture de la recette. Le repli declare est
//  desormais reserve a la ligne ABSENTE ; ce banc joue les deux appelants sur
//  la MEME fiche et exige d eux la meme reponse.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { kmPlancher, protokollSchreiben } from "../../scripts/v10/schirm/proben/be/fuhrpark-4.mjs";
import AUTO from "../i18n.auto.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lire = (p) => readFileSync(join(RACINE, p), "utf8");

const SHEET_JSX = "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx";
const STYLES = "src/styles.js";
const LOT4 = "scripts/v10/schirm/proben/be/fuhrpark-4.mjs";
const LOT2 = "scripts/v10/schirm/proben/be/fuhrpark-2.mjs";

/** LA LIGNE DU REGISTRE, telle que le tour 6c l a lue a l ecran. */
const ZEILE_DES_LAUFS = "📍 SON GİRİLEN: 10000 KM · ➡ DEVRALMA · 07.10.26";

const LANGUES = ["de", "fr", "en", "tr", "pl", "ro"];
/** `tt()` hors du navigateur : l allemand est la CLE elle-meme. */
const wort = (lang, cle) => (lang === "de" ? cle : (AUTO[lang] || {})[cle] || cle);

/** La ligne `.fz-prot-kmvor` telle que la fiche l ECRIT (l.143), puis telle
 *  que le navigateur la REND sous `.lbl` : mise en capitales dans la locale de
 *  la page — c est exactement ce que `innerText` remet a la recette. */
const wieGerendert = (lang, km, { art = "uebernahme", datum = "07.10.26" } = {}) => {
  const brut = `📍 ${wort(lang, "Zuletzt eingetragen")}: ${km} ${wort(lang, "km")} · `
    + (art === "uebernahme" ? "➡ " + wort(lang, "Übernahme") : "↩ " + wort(lang, "Rückgabe"))
    + (datum ? " · " + datum : "");
  return brut.toLocaleUpperCase(lang);
};

describe("V10 · BE — le plancher du compteur, rendu en capitales", () => {

  // ---------- ① LA LIGNE DU REGISTRE ----------
  it("lit le plancher sur la ligne que le tour 6c a vraiment lue a l ecran", () => {
    expect(kmPlancher({ km_plancher: ZEILE_DES_LAUFS })).toBe(10000);
  });

  it("le « İ » de la ligne du registre est bien la signature de la mise en capitales turque", () => {
    // Si un jour la ligne cessait d etre transformee, ce banc le dirait ici
    // AVANT qu une recette en tire une conclusion sur le dossier du vehicule.
    expect(wieGerendert("tr", 10000)).toBe(ZEILE_DES_LAUFS);
    expect(wort("tr", "Zuletzt eingetragen")).toBe("Son girilen");
  });

  // ---------- ② LES SIX LANGUES, LES DEUX SENS ----------
  it("lit le plancher dans les six langues de l ecran, dans les deux sens, avec et sans la date", () => {
    const manque = [];
    for (const lang of LANGUES) {
      for (const art of ["uebernahme", "rueckgabe"]) {
        for (const datum of ["07.10.26", ""]) {
          const zeile = wieGerendert(lang, 48250, { art, datum });
          const lu = kmPlancher({ km_plancher: zeile });
          if (lu !== 48250) manque.push(`${lang}/${art}/${datum || "sans date"} → ${lu} · « ${zeile} »`);
        }
      }
    }
    expect(manque, `lignes dont le compteur ne se lit pas :\n${manque.join("\n")}`).toEqual([]);
  });

  it("lit le separateur de milliers ecrit par l app (« 10.000 km ») comme 10000", () => {
    expect(kmPlancher({ km_plancher: "📍 ZULETZT EINGETRAGEN: 10.000 KM · ➡ ÜBERNAHME · 07.10.26" })).toBe(10000);
    expect(kmPlancher({ km_plancher: "📍 ZULETZT EINGETRAGEN: 10 000 KM · ↩ RÜCKGABE" })).toBe(10000);
    // Et la minuscule, qui reste ce que la source ecrit, se lit toujours.
    expect(kmPlancher({ km_plancher: "📍 Zuletzt eingetragen: 45000 km · ➡ Übernahme" })).toBe(45000);
  });

  // ---------- ③ LA GARDE N EST PAS AFFAIBLIE ----------
  it("une fiche sans ligne de plancher reste une ABSENCE", () => {
    expect(kmPlancher(null)).toBe(null);
    expect(kmPlancher({})).toBe(null);
    expect(kmPlancher({ km_plancher: null })).toBe(null);
    expect(kmPlancher({ km_plancher: "" })).toBe(null);
  });

  it("rien ne s invente : ni sur une ligne sans nombre, ni sur un nombre sans son unite", () => {
    expect(kmPlancher({ km_plancher: "📍 ZULETZT EINGETRAGEN: — · ➡ ÜBERNAHME" })).toBe(null);
    // La date seule (« 07.10.26 ») ne porte aucune unite : elle ne devient
    // jamais un compteur.
    expect(kmPlancher({ km_plancher: "📍 ZULETZT EINGETRAGEN: ➡ ÜBERNAHME · 07.10.26" })).toBe(null);
    expect(kmPlancher({ km_plancher: "📍 SON GİRİLEN: 10000 · ➡ DEVRALMA" })).toBe(null);
  });

  it("le refus de signer sans plancher est toujours ecrit dans la recette", () => {
    const src = lire(LOT4);
    expect(src).toContain("Ce lot ne grave pas un kilometrage devine dans le dossier d un");
    // Aucun repli chiffre n est revenu s asseoir a la place du plancher.
    expect(src).not.toMatch(/kmPlancher\(sheet\)\s*\|\|\s*\d/);
  });

  it("un plancher PRESENT mais illisible ne se dit plus « aucun proces-verbal anterieur »", () => {
    const src = lire(LOT4);
    expect(src).toContain("la fiche ECRIT bien sa ligne de plancher");
    expect(src).toContain("c est la LECTURE de cette recette (`kmPlancher`) qui ne colle pas");
  });

  // ---------- ④ LA SOURCE ----------
  it("le span du plancher est ECRIT dans le label en capitales — c est de la que vient la casse", () => {
    const jsx = lire(SHEET_JSX);
    const i = jsx.indexOf("fz-prot-kmvor");
    expect(i, "`.fz-prot-kmvor` a disparu de la fiche").toBeGreaterThan(-1);
    const avant = jsx.slice(0, i);
    const ouvre = avant.lastIndexOf("<label");
    expect(ouvre, "le span du plancher n est plus dans un `<label>`").toBeGreaterThan(-1);
    const etiquette = jsx.slice(ouvre, i);
    expect(etiquette, "le label qui porte le plancher n est plus `.lbl`").toContain('className="lbl"');
    expect(etiquette, "un `</label>` s est glisse entre le label et le span").not.toContain("</label>");

    const regle = lire(STYLES).split("\n").find((l) => l.includes(".lbl{"));
    expect(regle, "la regle `.lbl{…}` est introuvable dans styles.js").toBeTruthy();
    expect(regle, "`.lbl` ne met plus son contenu en capitales").toContain("text-transform:uppercase");
  });

  it("l unite suit le nombre, et elle vaut « km » dans les cinq langues", () => {
    expect(lire(SHEET_JSX)).toContain('{letzte.km} {tt("km")}');
    const autres = Object.keys(AUTO);
    expect(autres.length, `langues de i18n.auto.js : ${autres.join(", ")}`).toBe(5);
    for (const lang of autres) expect(AUTO[lang].km, `« km » en ${lang}`).toBe("km");
  });
});

// ============================================================
//  ⑤ LES DEUX APPELANTS DE `protokollSchreiben`, SUR LA MEME FICHE
//
//  Sans navigateur et sans reseau : une fausse `page` rend la fiche que
//  `sheetLesen` lirait, et NOTE le releve au moment ou il part vers le
//  formulaire (`sheetFelder`). Ce qui est mesure ici n est pas un ecran, c est
//  la BRANCHE que la recette prend — et c est la branche, pas la fiche, qui
//  etait fausse.
// ============================================================

/** La fiche du proces-verbal telle que `sheetLesen` la rend, avec, pour seule
 *  variable, la ligne `.fz-prot-kmvor`. Le bouton est OUVERT et le segment
 *  « Übernahme » deja choisi : rien d autre n arrete le geste, pour que la
 *  seule chose mesuree soit la lecture du plancher. */
const ficheMit = (zeile) => ({
  titel: "🚗 BE-FP1 A · BE-FP1 Prüfwagen",
  seg: [{ text: "➡ Übernahme", gewaehlt: true }, { text: "↩ Rückgabe", gewaehlt: false }],
  ma_feld_da: false,
  okrows: [],
  km_plancher: zeile,
  checks: [],
  signatur_fuss: "✍ …",
  knopf: { text: "✓ Übernahme verbindlich unterschreiben", aus: false, titel: "" },
  fehler: null,
});

/** Une `page` qui ne fait rien d autre que rendre cette fiche — sauf quand on
 *  lui demande de POSER les champs : la elle note le releve et s arrete, pour
 *  que rien ne soit jamais signe. `spur.felder` est donc la preuve, ou
 *  l absence de preuve, qu un kilometrage est parti vers la signature. */
const falschePage = (sheet) => {
  const spur = { felder: null };
  return {
    spur,
    evaluate: async (fn, arg) => {
      if (arg && typeof arg === "object" && "km" in arg && "tank" in arg) {
        spur.felder = arg;
        return { ok: false, grund: "banc : on s arrete avant de signer" };
      }
      return sheet;
    },
  };
};

/** Les deux appelants reels, dans leurs mots : l ancre de ce lot-ci ne passe
 *  aucun releve declare ; `pvSignieren` du lot fuhrpark-2 en passe TOUJOURS
 *  un (PRUEFWAGEN_START_KM = 10000) pour ses deux ancres et ses deux
 *  semoirs. */
const APPELANTS = [
  ["ANCRE fuhrpark-qr-selfservice-ma (aucun releve declare)", {}],
  ["pvSignieren du lot fuhrpark-2 (kmOhnePlancher = 10000)", { kmOhnePlancher: 10000 }],
];

const spielen = async (zeile, opts) => {
  const page = falschePage(ficheMit(zeile));
  const r = await protokollSchreiben(page, { art: "uebernahme", notiz: "banc", ...opts });
  return { r, felder: page.spur.felder };
};

describe("V10 · BE — la ligne du plancher decide, pour les DEUX appelants", () => {

  it("une ligne PRESENTE mais illisible REFUSE, meme quand un releve declare est passe", async () => {
    // La ligne est a l ecran (donc un proces-verbal valide existe) mais son
    // compteur ne se lit pas : c est un defaut de LECTURE, et aucun des deux
    // appelants n a le droit d y substituer un nombre.
    const ZEILE = "📍 SON GİRİLEN: 10000 · ➡ DEVRALMA · 07.10.26"; // l unite a disparu
    for (const [qui, opts] of APPELANTS) {
      const { r, felder } = await spielen(ZEILE, opts);
      expect(r.ok, `${qui} : le geste ne doit pas aboutir`).toBe(false);
      expect(r.gesperrt, `${qui} : le refus doit etre un BLOCKED nomme`).toBe(true);
      expect(r.km_plancher_zeile, `${qui} : le refus doit citer la ligne telle qu elle est rendue`).toBe(ZEILE);
      expect(String(r.grund), `${qui} : le motif doit accuser la LECTURE, pas le dossier`)
        .toContain("la fiche ECRIT bien sa ligne de plancher");
      expect(r.km_depart_declare, `${qui} : aucun releve declare ne prend la place du plancher`).toBe(undefined);
      expect(r.km, `${qui} : aucun kilometrage n est arrete`).toBe(undefined);
      expect(felder, `${qui} : AUCUN releve ne doit partir vers le formulaire`).toBe(null);
    }
  });

  it("une ligne ABSENTE laisse le premier proces-verbal se signer au releve declare — et lui seul", async () => {
    // La garde n est pas durcie au-dela de sa raison : sans ligne, il n y a
    // aucun proces-verbal valide, et la regle du lot 2 autorise alors son
    // releve de depart. L ancre, elle, n en passe pas : elle refuse.
    for (const zeile of [null, ""]) {
      const ancre = await spielen(zeile, {});
      expect(ancre.r.gesperrt, `ligne ${JSON.stringify(zeile)} · ancre : refus attendu`).toBe(true);
      expect(String(ancre.r.grund), "le motif doit nommer l ABSENCE, pas la lecture")
        .toContain("la fiche n ecrit aucun plancher de compteur");
      expect(ancre.felder, "ancre : rien ne part vers le formulaire").toBe(null);

      const semoir = await spielen(zeile, { kmOhnePlancher: 10000 });
      expect(semoir.r.gesperrt, `ligne ${JSON.stringify(zeile)} · semoir : le premier PV reste permis`).toBe(undefined);
      expect(semoir.r.km_depart_declare, "le releve declare du lot 2").toBe(10000);
      expect(semoir.r.km, "le premier proces-verbal se signe au releve declare").toBe(10000);
      expect(semoir.felder && semoir.felder.km, "c est bien ce releve qui part vers le formulaire").toBe("10000");
    }
  });

  it("une ligne LISIBLE fait signer au plancher LU plus 7 — pour les deux appelants", async () => {
    // Le coeur de la regle du lot 2 (« ensuite, toujours le plancher LU sur la
    // fiche plus 7 ») : elle n avait JAMAIS pu etre prise, faute de savoir
    // lire les capitales. Elle l est ici, et le declare s efface devant elle.
    for (const [qui, opts] of APPELANTS) {
      const { r, felder } = await spielen("📍 SON GİRİLEN: 10007 KM · ➡ DEVRALMA · 07.10.26", opts);
      expect(r.km_plancher, `${qui} : le plancher se lit`).toBe(10007);
      expect(r.km, `${qui} : plancher LU plus 7`).toBe(10014);
      expect(r.km_depart_declare, `${qui} : le releve declare ne sert plus`).toBe(undefined);
      expect(felder && felder.km, `${qui} : c est 10014 qui part vers le formulaire`).toBe("10014");
    }
  });

  it("le lot fuhrpark-2 passe bien TOUJOURS son releve declare — c est pour cela que ce banc existe", () => {
    const src2 = lire(LOT2);
    expect(src2, "`pvSignieren` ne passe plus `kmOhnePlancher` : relire ⑤ avant de retirer ce banc")
      .toContain("kmOhnePlancher: PRUEFWAGEN_START_KM");
    expect(src2, "la regle qui borne le releve declare a disparu de fuhrpark-2")
      .toContain("Tant qu elle ne porte aucun");
    // Et le lot 4 reserve le repli a la ligne ABSENTE, pas au chiffre absent.
    expect(lire(LOT4)).toContain("if (plancher == null && !plancherZeile && Number.isFinite(Number(kmOhnePlancher))");
  });
});
