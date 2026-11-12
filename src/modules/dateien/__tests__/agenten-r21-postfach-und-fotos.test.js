// ============================================================
//  R21 · DATEIEN ET POSTFACH — MESURE AUTOPILOT V10 (agent, 02.09.26)
//
//  CE QUI A FAIT NAITRE CE BANC : le dossier R21 (A3 le cycle de vie,
//  A6 la repetition, A10 orphelins et cascades, A13 la trace) demande que
//  le Baustellen-Postfach soit d'accord avec lui-meme. Le n°259 avait deja
//  paye UNE moitie du dossier — le volet MATERIAL dit desormais l'annulation
//  du jour. Le banc ci-dessous mesure les autres portes du MEME dossier avec
//  la MEME regle (Wortlaut n°116, 06.08 : « lorsque un schicht est storniert
//  ou manuellement gelöscht..tout ce qui concerne le schicht doit etre
//  storniert ou geloscht dans toute l application ») et les deux portes du
//  magasin des photos (`state:baustellenfotos`).
//
//  CE QUI EST MESURE : la sortie des fonctions pures de `logic.js`, l'etat
//  reel du KV apres un appel du repository, et le TEXTE des sources pour les
//  chaines. Rien n'est suppose : chaque cas porte le scenario complet,
//  entrees -> sortie mesuree.
//
//  ------------------------------------------------------------
//  ETAT AU 03.09.2026 — LES SEPT MESURES DE CE BANC SONT FERMEES.
//
//  Le banc etait ne en `it.fails` : la mesure PASSAIT parce que l'assertion
//  echouait. Les sept portes denoncees ont ete reparees dans le code de
//  l'app (02.09, agents ; Q37 tranchee par le propriétaire pour la trace du retrait),
//  les preuves ont ete retournees en `it(...)` — mais leurs TITRES annonçaient
//  encore le defaut, alors que les assertions, elles, epinglaient deja la
//  regle reparee. Un titre qui raconte un etat disparu est un mensonge de
//  plus : ils disent maintenant « REPARE · … » et l'affirmation vraie.
//  Chaque commentaire de scenario est GARDE tel quel — c'est la mesure
//  d'origine, elle ne s'efface pas ; le geste de reparation est nomme dessous.
//
//  OU VIT CHAQUE REPARATION (verifiee ligne a ligne le 03.09) :
//   · logic.js l.209/216-221   — `storniert` par jour, exclu de ohneLn/ohneRe
//                                et de `komplett` (n°116 applique au volet LN)
//   · repository.js l.104      — `fotoLoeschen` refuse en silence sans cle
//   · repository.js l.107-110  — rien retire ⇒ rien ecrit
//   · repository.js l.77-86    — l'id de la photo DERIVE du `fileId`
//   · repository.js l.95 + 120 — `wer` en signature + `logEreignis`
//   · SaatPanel.jsx l.190-194  — `baustellenLoeschplan` + cascade des sidecars
//  ------------------------------------------------------------
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { postfachBaustellen, baustelleAusKey, postfachLn } from "../logic.js";
import { dateienRepository } from "../repository.js";

const REPO_SRC = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const SAAT_SRC = readFileSync(new URL("../../einsatzsteuerung/components/SaatPanel.jsx", import.meta.url), "utf8");
const CASCADE_SRC = readFileSync(new URL("../../../lib/baustelleCascade.js", import.meta.url), "utf8");

const TAG = "15.02-21.02.27";
const MONDAY = new Date(2027, 1, 15).toISOString();

/** Le Kasten mesure : lundi travaille et complet (LN + RE), mardi ANNULE.
 *  C'est la forme exacte du cas T12-C du n°262, mais avec un jour vivant a
 *  cote — donc le dossier existe, et il se laisse lire. */
function mkWeekStorno() {
  const b = emptyBlock();
  b.titles[0] = "T12-B";
  b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-77", ln: "X", re: "X", status: "Erfolgreich" };
  b.days[1] = { ...b.days[1], uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-77", ln: "", re: "", status: "Storniert" };
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

/** Trois Kästen voisins — pour montrer que la cle du dossier est POSITIONNELLE. */
function mkWeek3() {
  const mk = (titel) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1" };
    return b;
  };
  return { tag: TAG, monday: MONDAY, blocks: [mk("Kaiserslautern Hbf"), mk("Mannheim Rbf"), mk("Berlin Ost")] };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ============================================================
//  I. LE VOLET LN DU DOSSIER RECLAME UN LIEFERSCHEIN POUR UN JOUR ANNULE
// ============================================================
describe("R21 · le dossier et le jour annule (logic.js · postfachLn)", () => {
  // SAIN — la mesure de reference : sur un jour NORMAL sans LN, le compte est
  // juste. C'est ce qui rend le defaut ci-dessous lisible : la fonction sait
  // compter, c'est le jour annule qu'elle ne sait pas lire.
  it("SAIN · un jour normal sans LN est bien compte comme manquant", () => {
    const w = mkWeekStorno();
    w.blocks[0].days[1].status = "Problem";        // jour vivant, LN vraiment du
    const volet = postfachLn(w, 0);
    expect(volet.tage).toHaveLength(2);
    expect(volet.ohneLn, "le mardi travaille et n'a pas de LN").toBe(1);
    expect(volet.komplett).toBe(false);
  });

  // SAIN — le mot du plan arrive bien jusqu'au volet (n°259 : le dossier ne
  // tait plus l'annulation). Le mot est la ; c'est le COMPTE qui l'ignore.
  it("SAIN · le volet LN porte le mot brut du plan sur le jour annule", () => {
    const volet = postfachLn(mkWeekStorno(), 0);
    expect(volet.tage[1].status).toBe("Storniert");
  });

  // SCENARIO MESURE : Kasten T12-B, semaine 15.02-21.02.27.
  //   lundi 15.02   08:00-16:00  Erfolgreich  ln=X  re=X
  //   mardi 16.02   08:00-16:00  STORNIERT    ln=""  re=""
  // Personne n'est alle sur le chantier mardi : aucun Lieferschein n'existe,
  // aucune Rechnung n'est due. `postfachBaustellen` (meme fichier, l.159-161)
  // et `zielBefund` (l.90) sautent deja ce jour au nom du n°116.
  // `postfachLn` (l.193-208), lui, le compte comme un jour ordinaire :
  //   -> { ohneLn: 1, ohneRe: 1, komplett: false }
  // L'ecran du Postfach reclamait donc pour toujours un papier qui n'existera
  // jamais, et le dossier ne pouvait PLUS etre declare complet.
  // REPARE (agents, cluster dateien) : `postfachLn` porte desormais un drapeau
  // `storniert` par jour (logic.js l.209), avec la MEME definition partagee
  // `tagStorniert` que `postfachBaustellen` et `zielBefund` — c'est leur
  // divergence qui avait fait le n°262. Le jour reste VISIBLE avec son mot
  // brut (n°259), il ne DOIT simplement plus rien.
  it("REPARE · un jour STORNIERT ne doit aucun Lieferschein (n°116 applique au volet LN)", () => {
    const volet = postfachLn(mkWeekStorno(), 0);
    expect(volet.ohneLn, "un jour annule ne doit aucun Lieferschein").toBe(0);
    expect(volet.ohneRe, "ni aucune Rechnung").toBe(0);
    // le jour n'a pas disparu du dossier pour autant — il est marque, pas cache
    expect(volet.tage, "les deux jours restent lisibles").toHaveLength(2);
    expect(volet.tage[1].storniert, "et le mardi porte le drapeau").toBe(true);
  });

  // REPARE : `komplett` se juge sur les jours TRAVAILLES (logic.js l.220-221)
  // — `gearbeitet > 0 && ohneLn === 0 && ohneRe === 0`. Le `gearbeitet > 0`
  // empeche l'exces symetrique : un dossier dont TOUS les jours sont annules
  // ne se declare pas complet par forfait.
  it("REPARE · le dossier dont le seul jour travaille est complet se declare komplett", () => {
    const volet = postfachLn(mkWeekStorno(), 0);
    expect(volet.komplett, "lundi a LN+RE, mardi est annule : le dossier est complet").toBe(true);
  });

  // La contre-mesure du meme geste : tout annuler ne fabrique pas un dossier
  // complet — sans quoi la reparation ci-dessus aurait creuse le trou inverse.
  it("SAIN · un dossier dont TOUS les jours sont annules ne se declare pas komplett", () => {
    const w = mkWeekStorno();
    w.blocks[0].days[0] = { ...w.blocks[0].days[0], status: "Storniert", ln: "", re: "" };
    const volet = postfachLn(w, 0);
    expect(volet.ohneLn).toBe(0);
    expect(volet.komplett, "aucun jour travaille : rien a declarer complet").toBe(false);
  });
});

// ============================================================
//  II. LES DEUX PORTES DU MAGASIN DES PHOTOS
// ============================================================
describe("R21 · state:baustellenfotos — retrait, repetition, trace", () => {
  const KEY = `${TAG}|0`;

  // SCENARIO MESURE : l'ecran appelle `fotoLoeschen(kasten.key, f.id)`
  // (BaustellenPostfach.jsx l.584). Si le Kasten n'est pas encore choisi,
  // `kasten` est nul et la cle vaut `undefined` ; si le dossier n'a jamais eu
  // de photo, la cle n'existe pas. `fotoLoeschen` (repository.js l.74-81)
  // n'avait AUCUN garde-fou — contrairement a `fotoHinzufuegen` (l.63) qui
  // refuse en silence. Elle lisait `S[cle] || []`, refiltrait le vide, et
  // REECRIVAIT le magasin : `{ "undefined": [] }`. Un dossier fantome etait ne,
  // sous le nom d'un chantier qui n'existe pas, et il partait au Backup
  // (state:baustellenfotos est dans backup.js l.16).
  // REPARE (repository.js l.104) : `if (!baustelleKey || !fotoId) return;` —
  // les deux portes du magasin disent maintenant la meme chose.
  it("REPARE · retirer une photo sans Kasten n'ecrit RIEN (refus silencieux)", async () => {
    await dateienRepository.fotoLoeschen(undefined, "foto-1");
    expect(await dateienRepository.fotosList(), "un refus n'ecrit rien").toEqual({});
    expect(MEM["state:baustellenfotos"], "aucune cle fantome au Backup").toBeUndefined();
  });

  // REPARE (repository.js l.107-110) : la photo visee est cherchee d'abord
  // (`weg`) ; si elle n'est pas la, on rend le magasin INCHANGE sans ecrire —
  // une ecriture sans objet creait un dossier vide pour un Kasten qui n'a
  // jamais eu de photo.
  it("REPARE · retirer une photo d'un dossier VIDE n'ecrit rien (aucune ecriture sans objet)", async () => {
    await dateienRepository.fotoLoeschen(`${TAG}|9`, "foto-inconnue");
    expect(await dateienRepository.fotosList(), "rien n'a ete retire, rien ne doit etre ecrit").toEqual({});
    expect(MEM["state:baustellenfotos"], "le magasin n'a pas ete touche").toBeUndefined();
  });

  // SCENARIO MESURE (A6, la repetition) : le chef de chantier clique deux fois
  // sur « Foto hinzufügen » — reseau lent, le premier clic n'a pas encore rendu
  // la main. `fotoHinzufuegen` (repository.js l.60-72) ne regarde jamais le
  // `fileId` deja present : elle forge un `id` ALEATOIRE
  // (`"foto-" + Math.random()...`, l.64) et ajoute une seconde ligne.
  //   -> le dossier montre deux fois « Gleisbereich (vorher) », meme binaire,
  //      meme auteur, meme seconde, et rien ne dit laquelle est la bonne.
  // La regle du lieu (R21 A6) : « UN exemplaire ou deux versions NOMMEES,
  // jamais un ecrasement muet » — deux jumeaux muets ne sont ni l'un ni l'autre.
  // REPARE (repository.js l.77-86) : le binaire porte deja son identite — l'id
  // en DERIVE (`"foto-" + fileId`) au lieu d'etre tire au sort. Le rejeu
  // retrouve donc LE MEME exemplaire ; le depot d'origine garde son heure et
  // son auteur (rien n'est efface), seuls le nom et la note — ce que l'ecran
  // vient de saisir — sont remis a jour.
  it("REPARE · le double clic retrouve LE MEME exemplaire (l'id derive du fileId)", async () => {
    const foto = { fileId: "foto-1", name: "Gleisbereich (vorher)", von: "Dorian Hellmann", ts: "2027-02-15T07:30:00Z" };
    await dateienRepository.fotoHinzufuegen(KEY, foto);
    await dateienRepository.fotoHinzufuegen(KEY, foto);
    const liste = (await dateienRepository.fotosList())[KEY];
    expect(liste.length === 1 || liste[0].name !== liste[1].name,
      "un exemplaire, ou deux versions NOMMEES").toBe(true);
    expect(liste, "un seul exemplaire pour un seul binaire").toHaveLength(1);
  });

  // Le pendant de la regle : rien n'est ECRASE MUETTEMENT. Le second depot
  // met le nom et la note a jour, mais l'heure et l'auteur du PREMIER depot
  // restent — c'est eux que le dossier date.
  it("REPARE · le rejeu garde l'heure et l'auteur du PREMIER depot", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "foto-1", name: "Gleisbereich (vorher)", von: "Dorian Hellmann", ts: "2027-02-15T07:30:00Z" });
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "foto-1", name: "Gleisbereich (vorher) — korrigiert", note: "Zustand bei Ankunft", von: "Timon Neuber", ts: "2027-02-15T09:00:00Z" });
    const [f] = (await dateienRepository.fotosList())[KEY];
    expect(f.ts, "l'heure du depot d'origine").toBe("2027-02-15T07:30:00Z");
    expect(f.von, "l'auteur du depot d'origine").toBe("Dorian Hellmann");
    expect(f.name, "le nom, lui, suit la derniere saisie").toBe("Gleisbereich (vorher) — korrigiert");
    expect(f.note).toBe("Zustand bei Ankunft");
  });

  // SCENARIO MESURE (A13, la trace) : le depot porte son auteur (`von`) et son
  // heure (`ts`). Le RETRAIT n'a pas de place pour un nom : la signature est
  // `fotoLoeschen(baustelleKey, fotoId)`. Le voisin de meme magasin,
  // `statusSetzen(dateiId, status, bearbeiter)`, en a une. Quand une photo de
  // chantier disparaissait, plus rien dans l'application ne disait qui l'avait
  // retiree.
  // REGLE METIER : la maison doit dire si le Verlauf des photos est du.
  // TRANCHE — Q37 (02.09.2026), le propriétaire : « bug franc, reparer comme la
  // recommandation de la page des 59 ». REPARE : la signature prend `wer`
  // (repository.js l.95), l'ecran le passe (BaustellenPostfach.jsx l.586, le
  // MEME `akteur` que les trois autres suppressions du panneau) et le retrait
  // laisse une entree de Verlauf (l.120, doctrine n°158).
  it("REPARE · A13 · la porte de retrait des photos recoit le nom de qui retire", () => {
    const sig = (REPO_SRC.match(/async fotoLoeschen\(([^)]*)\)/) || [])[1] || "";
    expect(sig, "le depot dit `von`, le retrait dit `wer`").toMatch(/wer|bearbeiter|akteur/);
  });

  // La signature seule ne prouve rien (un parametre peut n'etre jamais lu) :
  // on mesure l'ETAT REEL du journal apres le geste.
  it("REPARE · A13 · le retrait laisse au Verlauf le nom, la photo et son auteur d'origine", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, {
      fileId: "foto-1", name: "Gleisbereich (vorher)", von: "Dorian Hellmann", ts: "2027-02-15T07:30:00Z",
    });
    await dateienRepository.fotoLoeschen(KEY, "foto-foto-1", "Timon Neuber", "", "Falsch einsortiert");
    expect((await dateienRepository.fotosList())[KEY], "la photo est bien partie").toEqual([]);
    const log = await sGet(EVENTLOG_KEY, []);
    const e = log.find((x) => x && x.aktion === "foto_geloescht");
    expect(e, "le retrait laisse une trace").toBeTruthy();
    expect(e.domaene).toBe("dateien");
    expect(e.akteur, "QUI a retire").toBe("Timon Neuber");
    expect(e.ref, "QUOI — l'id de la photo").toBe("foto-foto-1");
    expect(e.vorher, "et ce qui disparait : le nom + qui l'avait deposee")
      .toBe("Gleisbereich (vorher) · Dorian Hellmann");
    expect(e.details.baustelleKey, "OU — le dossier du chantier").toBe(KEY);
  });
});

// ============================================================
//  III. CASCADE — LA CLE DU DOSSIER EST POSITIONNELLE
// ============================================================
describe("R21 · A10 · la cle `tag|bi` et la suppression d'un Kasten", () => {
  // SAIN (et c'est la mecanique qui rend le defaut suivant grave) : la cle du
  // dossier n'est pas un identifiant, c'est une PLACE. Retirer le Kasten 0
  // renomme tous les suivants.
  it("SAIN · la cle du dossier est une place : un splice renomme les Kästen suivants", () => {
    const weeks = [mkWeek3()];
    expect(baustelleAusKey(weeks, `${TAG}|1`).title).toBe("Mannheim Rbf");
    weeks[0].blocks.splice(0, 1);                  // le geste du SaatPanel
    expect(postfachBaustellen(weeks)).toHaveLength(2);
    expect(baustelleAusKey(weeks, `${TAG}|1`).title,
      "la MEME cle designe maintenant un AUTRE chantier").toBe("Berlin Ost");
  });

  // SAIN · la porte principale de suppression, elle, sait : `baustelleCascade`
  // reindexe `state:baustellenfotos` avec les autres sidecars a cle pipe.
  it("SAIN · la cascade nommee reindexe bien state:baustellenfotos", () => {
    expect(CASCADE_SRC).toMatch(/"state:baustellenfotos"/);
    expect(CASCADE_SRC).toMatch(/remapMap\(alt, plan\)/);
  });

  // SCENARIO MESURE : le SaatPanel supprime des Baustellen par
  // `w.blocks.splice(i, 1)` (SaatPanel.jsx l.177) SANS passer par
  // `baustelleSidecarsLoeschen`. Le commentaire de la cascade dit pourquoi
  // c'est grave, mot pour mot : « sans reindexation, un "nicht durchgefuehrt"
  // GLISSERAIT sur le chantier qui prend la place du supprime ».
  //   Semaine 15.02 : [0] Kaiserslautern, [1] Mannheim (3 photos), [2] Berlin.
  //   On supprime Kaiserslautern par le SaatPanel.
  //   -> `state:baustellenfotos["15.02-21.02.27|1"]` = les photos de Mannheim,
  //      et la cle `|1` designe desormais Berlin Ost : les photos de Mannheim
  //      s'affichent dans le dossier de Berlin, celles de Berlin (cle |2) ne
  //      s'affichent nulle part.
  // REPARE le 02.09.2026 (agents, cluster einsatzsteuerung) : la purge du
  // SaatPanel construit desormais un `baustellenLoeschplan` (par TITRE) et
  // appelle `baustelleSidecarsLoeschen` avant de retirer les blocs d'apres CE
  // plan — les photos suivent leur chantier.
  // La premiere assertion pinglait le GESTE DEFECTUEUX (`w.blocks.splice(i,1)`)
  // ; repare, ce geste n'existe plus. Elle mesure donc maintenant la REGLE :
  // le retrait passe par le plan de suppression, jamais par un splice aveugle.
  // 03.09.2026 — relu ligne a ligne : SaatPanel.jsx l.190 construit le plan
  // par TITRE, l.194 appelle `baustelleSidecarsLoeschen`, et les blocs ne
  // partent qu'ENSUITE, d'apres ce plan (l.196-200).
  it("REPARE · A10 · le SaatPanel passe par le plan de suppression : les photos suivent leur chantier", () => {
    expect(SAAT_SRC, "le retrait passe par le plan de suppression, pas par un splice aveugle")
      .toMatch(/baustellenLoeschplan\(/);
    expect(SAAT_SRC, "qui deplace les Kästen doit reindexer les sidecars a cle `tag|bi`")
      .toMatch(/baustelleSidecarsLoeschen|remapPipeKey|baustellenfotos/);
  });
});
