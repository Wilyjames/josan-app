// ============================================================
//  24.09.2026 · BLOC BE, ancre `material-annahme-korrigieren` — UNE
//  CORRECTION SE REPOSE SUR SA VALEUR DE DEPART.
//
//  CE QUI A FAIT NAITRE CE FICHIER — le tour 12 du bloc BE rendait :
//
//    « la correction est relue, mais la reponse n a PAS pu etre reposee sur
//      sa valeur de depart (voll) — la remise de ce lot reste corrigee, le
//      pupitre doit la rendre a la main »
//
//  avec `toast_remise` VIDE : ni confirmation, ni refus. La recette accusait
//  la porte. Ce banc mesure la porte, et elle tient : la remise repondue
//  « voll » se corrige en « abgelehnt » PUIS se repose sur « voll », par deux
//  appels reels a `annahmeKorrigieren`, et l ecran rend bien, sur une ligne
//  `abgelehnt`, le bouton « ✎ Doch voll erhalten » dont le retour a besoin.
//  La panne etait donc dans la recette — elle repartait d un index de ligne
//  perime et sans attendre que la premiere ecriture soit posee.
//
//  ET LE PIEGE QUI RENDAIT LE ROUGE MUET est mesure ici aussi : redemander
//  la reponse DEJA posee est un non-geste (`return alt`, sans trace et sans
//  ecriture). Une recette qui relit « l appel n a pas leve d erreur » y lit
//  un succes et ne repose rien. Seul l ETAT relu fait foi.
//
//  ET UN QUATRIEME CAS, ajoute a la relecture du correctif : la PASTILLE
//  « ✎ Annahme korrigiert (a → b) » ne prouve rien par sa seule presence. Sur
//  une ligne deja corrigee — celle que le tour 12 a laissee sur le staging —
//  elle est la AVANT le geste et y reste apres, et apres une correction
//  « abgelehnt → voll » elle dit « (voll → voll) ». Ce cas rend cette forme-la
//  et rejoue, sur les deux ecrans, la regle que la recette applique
//  desormais : la pastille doit NOMMER l etat qui vient d etre ecrit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";

const CHEF = "BE-MAT3";
const MANN = "M01 Jonas Weber";
const BAUSTELLE = "BE-EL2 Probekasten 2026-10-07";
const ARTIKEL = "BE-MAT4 Verlustprobe 2026-10-07";
/** Le role qui ecrit dans le domaine `material` (roles.js, MATERIAL_SCHREIBT). */
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
});

/** La remise du bloc BE : une piece deposee au point de remise, que l homme
 *  a CONFIRMEE en entier — c est l etat de depart de l ancre. */
async function remiseVollBestaetigt() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: ARTIKEL, kategorie: "absperrung", einheit: "Stück", bestand: 20, preis: 14 });
  const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 1, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN, empfaengerId: "ma-m01",
    uebergabeArt: "depot", notiz: "BE-MAT4-UEB 2026-10-07" });
  await materialRepository.uebergabeBestaetigen(b.id, MANN, { annahme: "voll" });
  return { artId: art.id, bId: b.id };
}

const lage = async (artId, bId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, stand: artikelStand(art, u.bewegungen),
    zeile: u.bewegungen.find((b) => b.id === bId),
    gegen: u.bewegungen.filter((b) => b.annahmeVon === bId) };
};

/** L ecran du Journal, rendu hors navigateur. C est le seul endroit ou la
 *  PASTILLE existe : le depot ne la porte pas, elle est composee a l affichage
 *  (MaterialVerfolgung.jsx l.1266). */
async function journalRendern() {
  const u = await materialRepository.uebersicht();
  const mat = { laedt: false, inventar: u.inventar, bewegungen: u.bewegungen,
    rueckgaben: u.rueckgaben, vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
    audit: [], refresh: () => {} };
  for (const k of ["inventarSpeichern", "inventarFeld", "inventarLoeschen", "bewegungBuchen",
    "bewegungLoeschen", "bewegungenLeeren", "uebergabeBestaetigen", "transferBuchen",
    "ausgabeStornieren", "fehlschlagVerbuchen", "fehlschlagAufheben", "qrEinzelKategorieSetzen",
    "vorschlagEntscheiden", "rueckgabeEinreichen", "rueckgabeEntscheiden", "rueckgabeNeuEntscheiden",
    "bewegungMengeKorrigieren", "annahmeKorrigieren", "stornoAufheben", "verlustBuchen"])
    mat[k] = async () => {};
  return renderToStaticMarkup(createElement(MaterialVerfolgung, { mat, weeks: [],
    mitarbeiter: [], wer: CHEF, toast: () => {}, drole: "material", startTab: "journal" }));
}

/** Les pastilles `.wchip` de l ecran, EXACTEMENT comme `journalLesen` les lit
 *  dans le navigateur (`n(c.innerText)`, material-3.mjs l.625) : le texte du
 *  `.wchip`, balises retirees, espaces normalises. */
function wchipsVonEcran(html) {
  return (String(html).match(/<span class="wchip[^"]*"[^>]*>[\s\S]*?<\/span>/g) || [])
    .map((s) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim());
}

/** LA REGLE DE LA RECETTE, LUE DANS LA RECETTE — pas recopiee ici.
 *  `ANNAHME_CHIP` vit dans la fermeture du geste `material-annahme-korrigieren`
 *  (scripts/v10/schirm/proben/be/material-3.mjs) et ne s exporte donc pas. On
 *  lit le litteral au fichier : une recopie divergerait en silence, et ce banc
 *  ne mesurerait plus que lui-meme. Meme facon de faire que le banc du
 *  registre des semoirs (src/__tests__/v10.be-semoire.test.js). */
const REZEPT = join(dirname(fileURLToPath(import.meta.url)),
  "..", "..", "..", "..", "scripts", "v10", "schirm", "proben", "be", "material-3.mjs");
function annahmeChipRegexAusDemRezept() {
  const quelle = readFileSync(REZEPT, "utf8");
  const m = /const ANNAHME_CHIP = \/(.+)\/([a-z]*);/.exec(quelle);
  if (!m) throw new Error("`const ANNAHME_CHIP = /…/;` est introuvable dans " + REZEPT);
  return new RegExp(m[1], m[2]);
}

// ============================================================
describe("BE-MAT3 · la reponse corrigee se repose sur sa valeur de depart", () => {
  it("voll → abgelehnt → voll : les DEUX corrections passent, et le stock revient d ou il venait", async () => {
    const { artId, bId } = await remiseVollBestaetigt();
    const anfang = await lage(artId, bId);
    expect(anfang.zeile.annahme, "l homme avait tout pris").toBe("voll");
    expect(anfang.stand.draussen, "la piece est chez lui").toBe(1);

    const hin = await materialRepository.annahmeKorrigieren(bId,
      { annahme: "abgelehnt", grund: "BE-MAT3 · Antwort des Mitarbeiters falsch erfasst" }, CHEF, RECHT);
    expect(hin.annahme).toBe("abgelehnt");
    const mitte = await lage(artId, bId);
    expect(mitte.stand.draussen, "la piece est rentree au Lager").toBe(0);
    expect(mitte.gegen.filter((b) => b.quelle === "annahme_abgelehnt"),
      "la contre-ecriture du refus existe").toHaveLength(1);

    // LE RETOUR. C est lui que le tour 12 declarait impossible.
    const zurueck = await materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "BE-MAT3 · Ursprüngliche Antwort wiederhergestellt" }, CHEF, RECHT);
    expect(zurueck.annahme, "la porte accepte une SECONDE correction").toBe("voll");

    const ende = await lage(artId, bId);
    expect(ende.zeile.annahme).toBe("voll");
    expect(ende.stand.draussen, "la piece est de nouveau chez l homme").toBe(1);
    expect(ende.stand.imLager, "et le Lager retrouve son compte").toBe(anfang.stand.imLager);
    expect(ende.gegen.filter((b) => b.quelle === "annahme_abgelehnt"),
      "la contre-ecriture du refus s en est allee avec lui").toHaveLength(0);
    expect(ende.zeile.ersteAnnahme, "la PREMIERE reponse du salarie reste lisible").toBe("voll");

    const spur = (await verlaufListe("material")).filter((x) => x.aktion === "annahme_korrigiert");
    expect(spur, "les deux gestes portent leur nom au Verlauf").toHaveLength(2);
    expect(spur.map((x) => x.nachher).sort()).toEqual(["abgelehnt", "bei Mitarbeiter"]);
  });

  it("sur une ligne abgelehnt, l ecran rend le bouton dont le retour a besoin", async () => {
    const { bId } = await remiseVollBestaetigt();
    // Etat « voll » : c est « ✎ Doch abgelehnt » qui corrige.
    const hVoll = await journalRendern();
    expect(hVoll).toMatch(/Doch abgelehnt/);
    expect(hVoll).not.toMatch(/Doch voll erhalten/);

    await materialRepository.annahmeKorrigieren(bId, { annahme: "abgelehnt", grund: "BE-MAT3" }, CHEF, RECHT);
    // Etat « abgelehnt » : c est « ✎ Doch voll erhalten » qui repose — le
    // bouton que la recette du bloc BE cherche pour le retour.
    const hAbg = await journalRendern();
    expect(hAbg, "le bouton du retour est bien la").toMatch(/Doch voll erhalten/);
    expect(hAbg).not.toMatch(/Doch abgelehnt/);
    expect(hAbg, "et la premiere reponse reste lisible sur la piece").toMatch(/voll → abgelehnt/);
  });

  // ============================================================
  //  LA PASTILLE NE PROUVE RIEN PAR SA SEULE PRESENCE.
  //
  //  Premiere version du correctif de l ancre : « il existe une pastille qui
  //  commence par ✎ et contient → ». Ce cas montre pourquoi elle etait
  //  vacueuse sur la SEULE ligne que le tri des candidats puisse choisir
  //  aujourd hui sur le staging — une ligne deja corrigee, laissee sur
  //  « abgelehnt » par le tour 12 :
  //    · `ersteAnnahme` est pose au PREMIER geste et ne bouge plus
  //      (repository.js l.1468) ;
  //    · l ecran rend la pastille des que ce champ est vrai, sans jamais le
  //      comparer a `annahme` (MaterialVerfolgung.jsx l.1266).
  //  Donc la pastille est la AVANT le geste, elle y reste apres, et apres une
  //  correction « abgelehnt → voll » elle dit « (voll → voll) ». C est CETTE
  //  forme-la que le registre aurait enregistree comme preuve que la premiere
  //  reponse du salarie reste lisible. La recette exige desormais que la
  //  pastille NOMME l etat qui vient d etre ecrit — assertion fausse avant le
  //  geste, vraie apres.
  // ============================================================
  it("LE FAUX VERT : sur une ligne DEJA corrigee, la pastille est la avant le geste — et dit « voll → voll » apres", async () => {
    const { bId } = await remiseVollBestaetigt();
    // Le monde que le tour 12 a laisse : une remise repondue « voll », puis
    // corrigee en « abgelehnt ». C est la ligne que la recette reprendra.
    await materialRepository.annahmeKorrigieren(bId,
      { annahme: "abgelehnt", grund: "BE-MAT3 · tour precedent" }, CHEF, RECHT);

    // L ANCIENNE ASSERTION, mot pour mot — celle que la recette portait :
    // « une pastille commence par ✎ et contient → ».
    const alteRegel = (chips) => (chips || []).some((c) => c.startsWith("✎") && c.includes("→"));
    // LA REGLE D AUJOURD HUI, lue dans la recette elle-meme.
    const ANNAHME_CHIP = annahmeChipRegexAusDemRezept();
    const nennt = (chip) => {
      const m = ANNAHME_CHIP.exec(chip || "");
      return m ? { erste: m[1].toLowerCase(), jetzt: m[2].toLowerCase() } : null;
    };
    const neueRegel = (chips, soll, ersteSoll) => {
      const n = nennt((chips || []).find((c) => ANNAHME_CHIP.test(c)) || null);
      return !!n && n.jetzt === soll && n.erste === ersteSoll;
    };

    const chipsAvant = wchipsVonEcran(await journalRendern());
    expect(chipsAvant, "la pastille est DEJA la, avant tout geste de ce tour")
      .toContain("✎ Annahme korrigiert (voll → abgelehnt)");
    expect(alteRegel(chipsAvant),
      "l ancienne assertion etait deja vraie AVANT le geste : elle ne mesurait rien").toBe(true);
    expect(neueRegel(chipsAvant, "voll", "voll"),
      "la regle d aujourd hui, elle, REFUSE cet ecran-la : le geste n a pas encore eu lieu").toBe(false);

    // Le geste de l ancre : « abgelehnt » -> « voll ».
    await materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "BE-MAT3 · Antwort des Mitarbeiters falsch erfasst" }, CHEF, RECHT);

    const chipsApres = wchipsVonEcran(await journalRendern());
    expect(chipsApres, "la forme que le monde reel produit, et que rien ne rendait jusqu ici")
      .toContain("✎ Annahme korrigiert (voll → voll)");
    expect(alteRegel(chipsApres),
      "l ancienne assertion reste vraie apres : elle ne separait pas les deux ecrans").toBe(true);
    expect(neueRegel(chipsApres, "voll", "voll"),
      "la regle d aujourd hui ACCEPTE, et seulement apres le geste").toBe(true);

    // Les DEUX bouts comptent : une pastille qui ne nommerait pas la bonne
    // premiere reponse est refusee elle aussi.
    expect(neueRegel(chipsApres, "voll", "abgelehnt"), "la premiere reponse est pesee, elle aussi").toBe(false);
    expect(neueRegel(chipsApres, "abgelehnt", "voll"), "et l etat ecrit aussi").toBe(false);
    // Et « ✎ Menge korrigiert (3 → 5) » (MaterialVerfolgung.jsx l.1263) n est
    // pas prise pour elle : ses deux bouts sont des NOMBRES.
    expect(ANNAHME_CHIP.test("✎ Menge korrigiert (3 → 5)"),
      "la pastille de la quantite n est pas confondue avec celle de la reponse").toBe(false);
  });

  it("LE PIEGE : redemander la reponse DEJA posee n ecrit rien et ne leve rien — seul l ETAT fait foi", async () => {
    const { artId, bId } = await remiseVollBestaetigt();
    await materialRepository.annahmeKorrigieren(bId, { annahme: "abgelehnt", grund: "BE-MAT3" }, CHEF, RECHT);
    const vorher = await lage(artId, bId);
    const spurVorher = (await verlaufListe("material")).length;

    // Un appel qui « n a pas leve d erreur » — et qui n a rien fait.
    const r = await materialRepository.annahmeKorrigieren(bId,
      { annahme: "abgelehnt", grund: "BE-MAT3 · noch einmal" }, CHEF, RECHT);
    expect(r.annahme, "la porte rend la piece telle quelle").toBe("abgelehnt");
    expect(r.annahmeKorrigiertGrund, "et le motif du non-geste n est pas retenu").not.toMatch(/noch einmal/);
    expect((await verlaufListe("material")).length, "aucune trace pour un non-geste").toBe(spurVorher);
    const nachher = await lage(artId, bId);
    expect(nachher.stand.draussen, "aucune piece n a bouge").toBe(vorher.stand.draussen);
    expect(nachher.gegen.length, "aucune contre-ecriture de plus").toBe(vorher.gegen.length);
  });
});
