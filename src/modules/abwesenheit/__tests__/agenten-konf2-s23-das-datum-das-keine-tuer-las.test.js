// ------------------------------------------------------------
//  S23 · CONFIRMATION KONF2 — « 61005-02-20 », ET SIX PORTES SE SONT TUES.
//
//  D'OU CE BANC VIENT. La confirmation a l'ecran du 05.09 (voie 3,
//  s22-s24-konf2-voie3.schirm.mjs) rend S23 ROUGE sur UNE ligne : la ②
//  (`belegteTageAusFakten` marque « UP » le jour couvert par une
//  Gruppenschulung). La lecture n'a rien prouve, et le rendu du mesureur dit
//  pourquoi, mot pour mot : « l'Urlaubsantrag depose pour l'exercer a vu sa
//  date CORROMPUE par l'instrument (champ AntragModal), visible en clair sur
//  la carte genehmigt (« 61005-02-20 » au lieu de 2026-10-05) ».
//
//  LA FRAPPE EST UN ACCIDENT D'INSTRUMENT — le silence est le defaut.
//  La sonde faisait `.type("2026-10-05")` dans un `input[type=date]`. Chrome,
//  clavier allemand, lit TT.MM.JJJJ segment par segment et ignore les tirets :
//  « 20 » -> jour 20 · « 2 » -> mois 02 (auto-avance, 2x > 12) · « 6 1 0 0 5 »
//  -> annee 61005. Le champ rend donc `61005-02-20`, une valeur PARFAITEMENT
//  legale pour un champ de date HTML (l'annee y monte a 275760).
//
//  CE QUE LA MAISON EN A FAIT, ET C'EST CELA QUI EST REPARE :
//   ① la garde du chevauchement (S25/S36) n'a rien vu — tout le vocabulaire
//      des dates tranche a dix caracteres (`tag`, `slice(0,10)`) et compare
//      « 61005-02- », qui n'est en conflit avec rien ;
//   ② la porte a ECRIT ; le journal a trace ; QUATRE bureaux ont recu la
//      cloche (`ANTRAG_ZIELE.urlaub`) ;
//   ③ la Verwaltung l'a APPROUVE, et la carte a affiche « 61005-02-20 » ;
//   ④ « Genommen 2026 » n'a pas bouge d'un jour : l'annee lue vaut « 6100 ».
//  Un conge accorde que personne ne decompte est de l'argent qui ne se voit
//  nulle part — dans les deux sens.
//
//  CE QUE CE BANC MESURE. Chaque scenario PROUVE d'abord que l'ancien chemin
//  se taisait (la regle du chevauchement ne voit toujours rien : elle n'a pas
//  a juger la forme), puis que la PORTE refuse, ne laisse rien dans le
//  magasin, et NOMME le champ et la valeur. Retirer `abwesenheitDatumFehler`
//  de `erfassen` fait rougir ②, ③ et ⑤ sur-le-champ.
//
//  CE QU'IL NE TOUCHE PAS. Aucune borne d'annee, aucun « pas dans le passe » :
//  ce sont des regles de metier, elles appartiennent a Wilfrid. Ici, la FORME
//  seule — un jour du calendrier ecrit AAAA-MM-JJ.
//
//  Aucun ecran, aucune sonde, aucun serveur : le magasin est celui de la
//  maison (`MEM` en mode demo) et l'ecrivain unique est la fonction qu'on
//  passe a la porte, exactement comme `setAntraege` en exploitation.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import {
  abwesenheitDatumFehler, DATUM_UNGUELTIG_TEXT, abwesenheitUeberschneidung,
} from "../logic.js";
import { istTagesDatum } from "../../../lib/dates.js";
import { belegteTageAusFakten } from "../../verwaltung/logic.js";
import { ttFor } from "../../../i18n.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

/** LA VALEUR LUE A L'ECRAN LE 05.09, mot pour mot (S23.confirm.json). */
const KAPUTT = "61005-02-20";
/** Ce que l'homme voulait : le lundi 05.10.2026, sous la Gruppenschulung. */
const GEWOLLT = "2026-10-05";
const TEMOIN = "P-R01-VOLLZEIT";

const geschrieben = [];
const schreibe = async (liste) => {
  geschrieben.push(liste);
  await sSet(ABWESENHEIT_KEY, liste);
  return true;
};

const urlaub = (id, von, bis = von, name = TEMOIN, status = "eingereicht") =>
  ({ id, typ: "urlaub", name, status, von, bis, erstellt: "2026-09-05T18:30:00.000Z" });

const magazin = () => sGet(ABWESENHEIT_KEY, []);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  geschrieben.length = 0;
  await sSet(ABWESENHEIT_KEY, []);
});

// ============================================================
//  ① LE JUGE DE FORME — un jour de la maison a dix caracteres
// ============================================================
describe("S23 KONF2 ① · `istTagesDatum` — la forme d'un jour, et rien d'autre", () => {
  it("la valeur exacte lue a l'ecran le 05.09 n'est PAS un jour", () => {
    expect(istTagesDatum(KAPUTT), `« ${KAPUTT} » — la carte genehmigt du 05.09`).toBe(false);
  });

  it("le jour que l'homme voulait en est un, et le voisinage aussi", () => {
    // 2024 est bissextile, 2026 ne l'est pas — le juge le sait, il ne se
    // contente pas de la forme (meme famille qu'`istMonat`, abschluss l.33).
    for (const bon of [GEWOLLT, "2026-10-06", "2024-02-29", "1999-12-31", "2026-02-28"])
      expect(istTagesDatum(bon), `« ${bon} » est un jour du calendrier`).toBe(true);
    expect(istTagesDatum("2026-02-29"), "2026 n'est pas bissextile").toBe(false);
  });

  it("ni le 30 fevrier, ni le mois 13, ni une chaine vide, ni un objet", () => {
    for (const faux of ["2026-02-30", "2026-13-01", "2026-00-10", "2026-10-32",
      "2026-1-05", "2026-10-5", "2026-10-05T00:00:00", "",
      null, undefined, {}, 20261005])
      expect(istTagesDatum(faux), `« ${JSON.stringify(faux)} » n'est pas un jour`).toBe(false);
    // Une espace autour NE fait pas la faute : la maison la mange.
    expect(istTagesDatum(" 2026-10-05 ")).toBe(true);
  });

  it("POURQUOI dix : `slice(0,10)` fait de l'annee a cinq chiffres une chaine qui compare", () => {
    // C'est LE mecanisme du silence, pas une paraphrase : la maison entiere
    // tranche a dix (abwesenheit/logic.js l.26, verwaltung/logic.js l.804).
    expect(String(KAPUTT).slice(0, 10)).toBe("61005-02-2");
    expect(String(KAPUTT).slice(0, 10) > "2026-12-31",
      "elle se range APRES tout le calendrier de la maison — donc en conflit avec rien").toBe(true);
    expect(String(KAPUTT).slice(0, 4), "et l'annee lue par les compteurs").toBe("6100");
  });
});

// ============================================================
//  ② LA REGLE PURE — elle nomme le champ ET la valeur, jamais une phrase
// ============================================================
describe("S23 KONF2 ② · `abwesenheitDatumFehler` — le champ et la valeur brute", () => {
  it("`von` corrompu : le champ est nomme, la valeur rendue TELLE QUELLE", () => {
    const f = abwesenheitDatumFehler({ typ: "urlaub", von: KAPUTT, bis: KAPUTT });
    expect(f, "la faute existe").toBeTruthy();
    expect(f.feld, "`von` d'abord — c'est lui qui porte la periode").toBe("von");
    expect(f.wert, "la valeur n'est ni reformatee ni tronquee").toBe(KAPUTT);
  });

  it("`von` bon, `bis` corrompu : c'est `bis` qui est nomme", () => {
    const f = abwesenheitDatumFehler({ typ: "urlaub", von: GEWOLLT, bis: KAPUTT });
    expect(f.feld).toBe("bis");
    expect(f.wert).toBe(KAPUTT);
  });

  it("une periode saine ne rend RIEN — et un `bis` absent n'est pas une faute", () => {
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: GEWOLLT, bis: "2026-10-06" })).toBeNull();
    expect(abwesenheitDatumFehler({ typ: "krank", von: GEWOLLT })).toBeNull();
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: GEWOLLT, bis: "" })).toBeNull();
  });

  it("elle ne juge QUE les deux types qui occupent des jours", () => {
    // Un Vorschuss, un Schichttausch, un « sonstiger Antrag » ne portent pas de
    // periode : leur imposer la forme d'un jour inventerait une regle.
    for (const typ of ["vorschuss", "tausch", "sonstige", "gespraech", "", null])
      expect(abwesenheitDatumFehler({ typ, von: KAPUTT }), `typ « ${typ} »`).toBeNull();
    expect(abwesenheitDatumFehler(null)).toBeNull();
  });

  it("le mot du refus est une phrase FIXE — la valeur se pose a cote, chez le lecteur", () => {
    expect(DATUM_UNGUELTIG_TEXT).toBe("kein gültiges Datum — Tag, Monat und Jahr prüfen");
    expect(DATUM_UNGUELTIG_TEXT, "aucun gabarit : un gabarit ne se traduit pas")
      .not.toMatch(/\$\{|%s|\{\d\}/);
  });
});

// ============================================================
//  ③ LA PORTE — elle refuse AVANT d'ecrire, et le magasin reste propre
// ============================================================
describe("S23 KONF2 ③ · la porte des absences refuse ce qu'elle ne sait pas lire", () => {
  it("① l'ancien chemin se TAISAIT : la garde du chevauchement ne voit rien", async () => {
    // Le sol porte deja le vrai conge du temoin. La date corrompue ne le
    // touche pas : elle ne touche RIEN, et c'est exactement le defaut.
    const sol = [urlaub("p-echt", GEWOLLT, "2026-10-06", TEMOIN, "genehmigt")];
    expect(abwesenheitUeberschneidung(sol, { typ: "urlaub", name: TEMOIN, von: KAPUTT, bis: KAPUTT }),
      "la regle du chevauchement n'a pas a juger la forme — et ne la juge pas").toBeNull();
  });

  it("② la porte, elle, REFUSE — rien n'est ecrit, l'ecrivain n'est jamais appele", async () => {
    const r = await abwesenheitTor.erfassen({ neu: urlaub("p-kaputt", KAPUTT), schreibe });
    expect(r.ok, "le depot ne passe pas").toBe(false);
    expect(r.datumFehler, "et la porte sait POURQUOI").toEqual({ feld: "von", wert: KAPUTT });
    expect(r.konflikt, "ce n'est PAS un chevauchement — ne pas confondre les deux motifs").toBeNull();
    expect(r.doppelt).toBe(false);
    expect(geschrieben, "l'unique ecrivain n'a pas ete derange").toEqual([]);
    expect(await magazin(), "le magasin est reste vide").toEqual([]);
  });

  it("③ la forme tombe AVANT le chevauchement — deux motifs ne se melangent pas", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("p-echt", GEWOLLT, "2026-10-09"), schreibe });
    geschrieben.length = 0;
    // Meme homme, memes jours en apparence, mais `bis` illisible.
    const r = await abwesenheitTor.erfassen({
      neu: urlaub("p-zwei", GEWOLLT, "2026-02-30"), schreibe });
    expect(r.datumFehler, "la forme d'abord").toEqual({ feld: "bis", wert: "2026-02-30" });
    expect(geschrieben).toEqual([]);
    expect((await magazin()).length, "le vrai conge du temoin survit").toBe(1);
  });

  it("④ une periode SAINE passe toujours — la porte n'a pas ferme la maison", async () => {
    const r = await abwesenheitTor.erfassen({ neu: urlaub("p-gut", GEWOLLT, "2026-10-06"), schreibe });
    expect(r.ok).toBe(true);
    expect(r.datumFehler).toBeNull();
    expect((await magazin()).map((a) => a.von)).toEqual([GEWOLLT]);
  });

  it("⑤ la SAISIE BUREAU passe par la meme porte — une regle vaut ses portes", async () => {
    // `telErfassen` (n°103) et `submit` (S25) appellent tous deux `erfassen` :
    // le refus est donc le meme des deux cotes, sans second `if` ecrit ailleurs.
    const r = await abwesenheitTor.erfassen({
      neu: { ...urlaub("p-buero", KAPUTT), typ: "krank", quelle: "buero" }, schreibe });
    expect(r.ok).toBe(false);
    expect(r.datumFehler.wert).toBe(KAPUTT);
    expect(await magazin()).toEqual([]);
  });
});

// ============================================================
//  ④ L'ECRAN — le refus se lit la ou le geste a eu lieu (n°124)
// ============================================================
describe("S23 KONF2 ④ · les trois ecrans qui deposent lisent le refus de la porte", () => {
  it("① `AntragModal` refuse AVANT d'envoyer, dans le formulaire", () => {
    const bloc = APP.slice(APP.indexOf("function AntragModal("));
    expect(bloc.slice(0, 4000), "la garde vit dans `ok()`, avec setFehler")
      .toMatch(/abwesenheitDatumFehler\(\{typ,von,bis:bis\|\|von\}\)[\s\S]{0,120}setFehler\(datumFehlerWort/);
  });

  it("② `submit` (depot du telephone) refuse AVANT le fichier joint", () => {
    const i = APP.indexOf("const submit=async(typ,payload)=>{");
    expect(i, "le depot du Mitarbeiter existe").toBeGreaterThan(0);
    const bloc = koerperAb(APP, i);
    const gardePos = bloc.indexOf("abwesenheitDatumFehler(");
    const dateiPos = bloc.indexOf("saveFile(");
    expect(gardePos, "la garde de forme est posee").toBeGreaterThan(0);
    expect(dateiPos, "le fichier joint est ecrit plus bas").toBeGreaterThan(0);
    expect(gardePos, "un depot refuse ne laisse pas de piece jointe orpheline")
      .toBeLessThan(dateiPos);
  });

  it("③ `telErfassen` (saisie bureau) refuse AVANT la garde du chevauchement", () => {
    const i = APP.indexOf("const telErfassen=async()=>{");
    const bloc = koerperAb(APP, i);
    const forme = bloc.indexOf("abwesenheitDatumFehler(");
    const chevauchement = bloc.indexOf("abwesenheitUeberschneidung(");
    expect(forme).toBeGreaterThan(0);
    expect(forme, "une periode qui n'est pas faite de jours ne chevauche rien")
      .toBeLessThan(chevauchement);
  });

  it("④ les DEUX portes relisent le verdict apres l'aller-retour, pas seulement leur `if`", () => {
    // Entre la garde d'ecran et l'ecriture, un autre poste a pu passer : c'est
    // la lecon de S36. Les deux appelants d'`erfassen` lisent donc AUSSI ce que
    // la porte rend — une fois pour trancher, une fois pour nommer la valeur.
    expect((APP.match(/if\(tor\.datumFehler\)/g) || []).length,
      "`submit` et `telErfassen` — deux appelants, deux relectures").toBe(2);
    expect((APP.match(/datumFehlerWort\(tor\.datumFehler\)/g) || []).length,
      "et chacun NOMME la valeur refusee").toBe(2);
    expect((APP.match(/abwesenheitTor\.erfassen\(/g) || []).length,
      "il n'existe que ces deux appelants — un troisieme sans relecture serait un trou")
      .toBe(2);
  });

  it("⑤ le mot du refus NOMME le champ et la valeur — et passe par tt()", () => {
    expect(APP, "la phrase vient du module, jamais d'un litteral neuf dans l'ecran")
      .toContain("tt(DATUM_UNGUELTIG_TEXT)");
    expect(APP, "« Von » / « Bis » sont deja au dictionnaire").toMatch(
      /datumFehlerWort=\(f\)=>tt\(DATUM_UNGUELTIG_TEXT\)\+" — "\+tt\(f&&f\.feld==="bis"\?"Bis":"Von"\)\+": "/);
    // Les deux etiquettes rendues au lecteur existent dans les cinq langues.
    for (const l of ["fr", "en", "tr", "pl", "ro"])
      for (const w of ["Von", "Bis"])
        expect(ttFor(l, w), `« ${w} » reste en allemand en ${l}`).not.toBe(w);
  });
});

// ============================================================
//  ⑤ CE QUE LA DATE CORROMPUE COUTAIT — la ligne ② de S23, en chiffres
// ============================================================
describe("S23 KONF2 ⑤ · pourquoi la lecture du 05.09 ne pouvait rien prouver", () => {
  const ma = { id: "ma-temoin", name: TEMOIN };

  it("① avec la date VOULUE, la Gruppenschulung declasse le jour : « UP » (repariert ②)", () => {
    const belegt = belegteTageAusFakten({
      ma,
      antraege: [urlaub("p-echt", GEWOLLT, GEWOLLT, TEMOIN, "genehmigt")],
      // Une Gruppenschulung : AUCUN Mitarbeiter nomme = tout le monde
      // (decision de Wilfrid du 02.09, n°425).
      schulungen: [{ id: "s-gruppe", thema: "P-KETTE-S23", von: GEWOLLT, bis: "2026-10-06" }],
    });
    expect(belegt[GEWOLLT], "le jour d'Urlaub cede a la formation").toBe("UP");
    expect(belegt["2026-10-06"], "le second jour de la formation aussi").toBe("UP");
  });

  it("② avec la date CORROMPUE, la carte des jours est VIDE — la lecture du 05.09 ne prouvait rien", () => {
    const belegt = belegteTageAusFakten({
      ma,
      antraege: [urlaub("p-kaputt", KAPUTT, KAPUTT, TEMOIN, "genehmigt")],
      schulungen: [{ id: "s-gruppe", thema: "P-KETTE-S23", von: GEWOLLT, bis: "2026-10-06" }],
    });
    expect(belegt[GEWOLLT], "l'Urlaub corrompu n'a jamais rencontre la formation").toBe("UP");
    // Et surtout : rien du cote de la date corrompue — aucun jour d'Urlaub a
    // declasser, donc aucun chip « verdrangt » a lire. Le ROUGE du mesureur
    // etait un ROUGE d'instrument, pas de code.
    expect(Object.entries(belegt).filter(([, k]) => k === "Urlaub"),
      "aucun jour d'Urlaub dans la carte — il n'y avait rien a declasser").toEqual([]);
  });

  it("③ une Schulung NOMMEE ne prouve pas la ligne ② non plus — elle passait deja avant", () => {
    // Le mesureur a choisi un destinataire NOMME pour ne pas sonner chez les
    // 66 hommes reels. Consequence : la branche corrigee (`wer` vide) n'est
    // jamais empruntee, et le « UP » qu'on lit vient de l'ancien chemin.
    const nurSeine = belegteTageAusFakten({
      ma, antraege: [],
      schulungen: [{ id: "s-nom", thema: "P-KETTE-S23", mitarbeiterId: ma.id,
        von: GEWOLLT, bis: GEWOLLT }],
    });
    expect(nurSeine[GEWOLLT], "la Schulung nommee marquait deja UP avant la correction").toBe("UP");
    // La preuve de la correction est AILLEURS : une Schulung sans nom marque le
    // jour d'un homme qui n'y est pas nomme.
    const gruppe = belegteTageAusFakten({
      ma, antraege: [],
      schulungen: [{ id: "s-gruppe", thema: "P-KETTE-S23", von: GEWOLLT, bis: GEWOLLT }],
    });
    expect(gruppe[GEWOLLT], "SANS nom = tout le monde (n°425)").toBe("UP");
    // Et la Schulung nommee de QUELQU'UN D'AUTRE ne prend pas sa journee.
    const fremd = belegteTageAusFakten({
      ma, antraege: [],
      schulungen: [{ id: "s-fremd", thema: "P-KETTE-S23", mitarbeiterId: "ma-autre",
        von: GEWOLLT, bis: GEWOLLT }],
    });
    expect(fremd[GEWOLLT], "la formation d'un autre ne ferme pas ma journee").toBeUndefined();
  });
});
