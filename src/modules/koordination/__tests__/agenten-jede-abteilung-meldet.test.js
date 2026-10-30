// ============================================================
//  04.09.2026 (14 h 20), ordre de WILFRID : « verifie enfin que CHAQUE
//  Abteilung (profil) peut envoyer son Bericht ».
//
//  LA CHAINE COMPLETE, profil par profil, et rien de moins :
//    ① le coin todo (`TodoEcke`) est MONTE pour ce profil — App.jsx rend
//      l ecran sur `view === "todos"`, et `go()` filtre sur `DISPO_ALLOW` :
//      un profil sans « todos » dans sa liste n atteindrait JAMAIS l ecran,
//      donc jamais le formulaire ;
//    ② le formulaire « BERICHT AN DIE LEITUNG » y est rendu — sans condition
//      de role, et avec `abteilung: drole` : un profil ne remonte QUE pour
//      lui-meme, jamais par un select libre ;
//    ③ la porte l accepte — `berichtFehler` refuse tout ce qui n est pas dans
//      `KOORD_ROLLEN` ; c est la liste ecrite a la main a cote de la matrice,
//      celle qui a deja diverge d elle le 09.08 (Unterkunft, Fahrgemeinschaft,
//      Projektmanager traites d « Unbekannte Rolle » sur leur propre ecran) ;
//    ④ les LECTEURS le voient — la GF et l Administrator sur leur ecran
//      `berichte`, le Teamleiter dans son cockpit `koord` (14 h 25 : « un
//      Bericht remonte au Teamleiter, a la Geschaeftsfuehrung ou a l Admin »),
//      chacun sous le libelle de son Abteilung (`DROLE_LABEL`) ;
//    ⑤ chacun des trois recoit une CLOCHE — sinon le rapport arrive dans une
//      liste que personne ne sait devoir ouvrir (famille du declencheur
//      manquant) ;
//    ⑥ et le rapport s ARCHIVE sans rien perdre (14 h 32), avec un retour
//      motive : ranger n est pas effacer.
//
//  Ce banc JOUE le repository sur le magasin en memoire (MEM/DEMO, comme ses
//  voisins de koordination) et relit par les vrais lecteurs — `berichteVon`,
//  `letzteBerichte`, `verlaufListe`, `notificationsRepository.list`. Il ne lit
//  le TEXTE des sources que la ou il s agit de montage et de rendu (App.jsx,
//  TodoEcke, TeamleiterBereich) : un ecran ne se joue pas ici, mais l absence
//  d un montage se mesure noir sur blanc.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_ORDER, DROLE_LABEL, DISPO_ALLOW } from "../../../lib/roles.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  KOORD_ROLLEN, berichtFehler, berichteVon, letzteBerichte,
  archivierteBerichte, darfBerichtArchivieren, berichtGemeldetNotifs,
  BERICHT_LESER, BERICHT_ZIEL, klickbar,
} from "../logic.js";

// Les profils de la Disposition, plus l Administrator : ceux que l ecran de
// choix de profil propose, exactement.
const PROFILE = [...DROLE_ORDER, "master"];
const LESER = ["chefin", "master", "teamleiter"];

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const TODOECKE = lies("src/modules/todo/components/TodoEcke.jsx");
const TLBEREICH = lies("src/modules/koordination/components/TeamleiterBereich.jsx");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid Nya", rolle: "Administrator" });
});

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const melden = (abteilung, extra = {}) => koordinationRepository.berichtSpeichern({
  abteilung, titel: `Lage der Woche — ${abteilung}`,
  text: "Alles im Plan, zwei Punkte offen.", periode: "woche", ...extra,
});

// ============================================================
//  ① LE COIN TODO EST MONTE POUR CHAQUE PROFIL
// ============================================================
describe("① Le coin todo — monte pour les quatorze profils", () => {
  it("App.jsx rend `TodoEcke` sur la vue « todos », en lui passant le profil courant", () => {
    expect(APP).toMatch(/const TodoEcke=faul\(\(\)=>import\("\.\.\/modules\/todo\/components\/TodoEcke\.jsx"\)\);/);
    expect(APP, "le coin todo n'est monte nulle part")
      .toMatch(/\{view==="todos"&&<TodoEcke drole=\{drole\}/);
    // Le menu qui y mene existe, et il est commun a tous (filtre par `allow`).
    expect(APP).toMatch(/\["MEINE AUFGABEN",\[\["todos","Meine Aufgaben"/);
  });

  it("« todos » est dans DISPO_ALLOW de CHAQUE profil — sinon `go()` l ignore en silence", () => {
    const ohne = PROFILE.filter((r) => !(DISPO_ALLOW[r] || []).includes("todos"));
    expect(ohne, `ces profils n atteignent jamais leur coin todo : ${ohne.join(", ")}`).toEqual([]);
  });
});

// ============================================================
//  ② LE FORMULAIRE EST RENDU, SANS CONDITION DE ROLE, ET IL SIGNE
//     DU PROFIL COURANT
// ============================================================
describe("② Le formulaire « Bericht an die Leitung » — rendu pour tous, signe du profil", () => {
  it("`BerichtBox` est monte dans TodoEcke SANS condition de role : aucun profil n en est prive", () => {
    // 05.09.2026 (09 h 05), ordre de Wilfrid : la boite porte en plus l AUTEUR
    // (`akteur`) — « l auteur voit toujours SES Berichte » et « accuse visible
    // chez l auteur » demandent tous deux de savoir QUI ecrit. Le banc se
    // RESSERRE : le montage reste SANS condition de role, et il signe.
    // 30.10.2026 · QCM K23.13b — la boite recoit en plus le monde que ses
    // Kennzahlen mesurent (semaine, LN, effectif, plan). Le montage reste SANS
    // condition de role : c est ce que ce banc garde, et il le garde encore.
    expect(TODOECKE).toMatch(/<BerichtBox drole=\{drole\} toast=\{toast\} akteur=\{kontoId \|\| ""\}\s*\n\s*week=\{week\} lnState=\{lnState\} mitarbeiter=\{mitarbeiter\} data=\{data\} \/>/);
    // Aucun `drole === …` ni `.includes(drole)` ne garde ce montage.
    const i = TODOECKE.indexOf("<BerichtBox");
    const zeile = TODOECKE.slice(TODOECKE.lastIndexOf("\n", i), TODOECKE.indexOf("\n", i));
    expect(zeile).not.toMatch(/drole\s*===|includes\(drole\)|\?\s*</);
  });

  it("le formulaire porte son titre, ses deux champs et son bouton d envoi", () => {
    const box = TODOECKE.slice(TODOECKE.indexOf("function BerichtBox("),
      TODOECKE.indexOf("const tagLbl ="));
    expect(box).toMatch(/tt\("BERICHT AN DIE LEITUNG"\)/);
    expect(box).toMatch(/tt\("Titel"\)/);
    expect(box).toMatch(/tt\("Text"\)/);
    expect(box).toMatch(/tt\("Senden"\)/);
  });

  it("GARDE DE ROLE — `abteilung` est le profil COURANT, jamais un select libre", () => {
    const box = TODOECKE.slice(TODOECKE.indexOf("function BerichtBox("),
      TODOECKE.indexOf("const tagLbl ="));
    expect(box).toMatch(/ko\.berichtSpeichern\(\{ abteilung: drole,/);
    // Pas de <select> d Abteilung ici : on ne remonte pas au nom d un autre.
    expect(box, "un select d Abteilung permettrait de signer pour autrui")
      .not.toMatch(/<select/);
    expect(box).not.toMatch(/KOORD_ROLLEN/);
  });
});

// ============================================================
//  ③ LA PORTE ACCEPTE CHAQUE PROFIL — ET REFUSE CE QUI N EN EST PAS UN
// ============================================================
describe("③ berichtSpeichern — chaque Abteilung est admise", () => {
  it("KOORD_ROLLEN ne diverge pas de la matrice : les quatorze profils y sont", () => {
    const manquants = PROFILE.filter((r) => !KOORD_ROLLEN.includes(r));
    expect(manquants, `refuses par leur propre validation : ${manquants.join(", ")}`).toEqual([]);
    const inconnus = KOORD_ROLLEN.filter((r) => !DISPO_ALLOW[r]);
    expect(inconnus, `KOORD_ROLLEN nomme des profils que la matrice ignore : ${inconnus.join(", ")}`).toEqual([]);
  });

  it.each(PROFILE)("« %s » depose son Bericht et le relit dans les DEUX lecteurs", async (profil) => {
    expect(berichtFehler({ abteilung: profil, titel: "T" }),
      `la porte refuse « ${profil} »`).toBeNull();
    const b = await melden(profil);
    expect(b.id).toBeTruthy();
    expect(b.abteilung).toBe(profil);
    expect(b.periode).toBe("woche");

    const { berichte } = await koordinationRepository.uebersicht();
    const meine = berichteVon(berichte, profil);
    expect(meine, `le rapport de « ${profil} » n est pas relu`).toHaveLength(1);
    expect(meine[0].titel).toBe(`Lage der Woche — ${profil}`);
    expect(meine[0].text).toBe("Alles im Plan, zwei Punkte offen.");

    const letzte = letzteBerichte(berichte);
    expect(letzte.get(profil), `« ${profil} » n a pas de tuile « dernier rapport »`).toBeTruthy();
    expect(letzte.get(profil).id).toBe(b.id);
  });

  it("les quatorze rapports coexistent — une tuile par Abteilung, sous SON libelle", async () => {
    for (const p of PROFILE) await melden(p);
    const { berichte } = await koordinationRepository.uebersicht();
    expect(berichteVon(berichte)).toHaveLength(PROFILE.length);
    const letzte = letzteBerichte(berichte);
    expect([...letzte.keys()].sort()).toEqual([...PROFILE].sort());
    for (const p of PROFILE) {
      expect(DROLE_LABEL[p], `« ${p} » n a pas de libelle : la GF lirait un identifiant`).toBeTruthy();
    }
  });

  it("un profil INCONNU est refuse — et il ne laisse aucune trace", async () => {
    for (const faux of ["kein_profil", "praktikant", "toString", "constructor", "", null]) {
      expect(berichtFehler({ abteilung: faux, titel: "T" })).toBe("Abteilung wählen");
      await expect(koordinationRepository.berichtSpeichern({ abteilung: faux, titel: "T" }))
        .rejects.toThrow("Abteilung wählen");
    }
    expect(await verlaufListe("koordination"), "un depot refuse a laisse une ligne").toEqual([]);
  });
});

// ============================================================
//  ④ LES LECTEURS — la GF, l Admin, et le TEAMLEITER
// ============================================================
describe("④ Les rapports sont LUS — GF, Administrator, Teamleiter", () => {
  it("l ecran `berichte` appartient a la GF et a l Administrator", () => {
    expect(DISPO_ALLOW.chefin).toContain("berichte");
    expect(DISPO_ALLOW.master).toContain("berichte");
  });

  it("le TEAMLEITER, qui n a PAS cet ecran, lit les rapports dans son cockpit `koord`", () => {
    // Le fait qui rend ce bloc necessaire : la matrice ne lui donne pas
    // « berichte ». S il l obtenait un jour, ce bloc resterait juste — mais
    // ce test dirait pourquoi il a ete construit.
    expect(DISPO_ALLOW.teamleiter).not.toContain("berichte");
    expect(DISPO_ALLOW.teamleiter).toContain("koord");
    // Le bloc existe, et il est MONTE dans le cockpit (pas seulement ecrit).
    // 05.09.2026 (09 h 05), ordre de Wilfrid : le bloc porte en plus le PROFIL
    // qui lit (`drole`, qui retombe sur `akteur` — App.jsx passe le profil sous
    // ce nom depuis toujours), parce que la lecture est desormais gardee par
    // `berichte_lesen` et que « gelesen von … » doit nommer quelqu un. Le banc
    // se RESSERRE : il exige les trois arguments d hier ET le quatrieme.
    // 30.09.2026 · D5 — LE BANC SE RESSERRE ENCORE : « gelesen von … » DOIT
    // NOMMER UN HOMME. `akteur` porte le PROFIL depuis toujours (App.jsx passe
    // `akteur={drole}`), et la phrase disait donc « Geschäftsführung » là où le
    // Wortlaut n°159 veut un nom. La personne descend désormais sous `person`,
    // et `wer = person || akteur` est ce que la porte reçoit — le repli reste
    // le profil, parce que taire le lecteur serait pire que le nommer par son
    // rôle. Le banc exige les DEUX : la personne d'abord, le profil ensuite.
    expect(TLBEREICH).toMatch(/function BerichteBlock\(\{ ko, toast, akteur, drole = akteur, person = "" \}\)/);
    expect(TLBEREICH, "le bloc des Berichte n est monte nulle part")
      .toMatch(/<BerichteBlock ko=\{ko\} toast=\{toast\} akteur=\{akteur\} person=\{person\} \/>/);
    // Il lit par les MEMES fonctions que la GF — et depuis le 05.09 la liste
    // courante ET l archive passent toutes deux par `berichteEingang` (elle
    // porte le drapeau `archiv`), la seule autorite de tri et de filtre des
    // deux ecrans. `klickbar` reste la porte au clic et au clavier.
    expect(TLBEREICH).toMatch(/letzteBerichte, klickbar,/);
    expect(TLBEREICH).toMatch(/berichteEingang, berichteZaehler, berichtStatus,/);
  });

  it("LE MEME LECTEUR que la GF — et cette fois c est vrai : un composant, deux ecrans", () => {
    const bloc = TLBEREICH.slice(TLBEREICH.indexOf("function BerichteBlock("),
      TLBEREICH.indexOf("function KoordCockpit("));
    // ------------------------------------------------------------
    //  29.09.2026 · MISSION D3 (update 6) — CE BANC EST REECRIT AVEC L ECRAN,
    //  ET IL NE S AFFAIBLIT PAS.
    //
    //  IL EXIGEAIT « la MEME boite de lecture que la GF » en exigeant deux
    //  fois la MEME FORME LITTERALE — dans deux fichiers. C etait une COPIE
    //  mesuree comme si elle etait une source unique : les deux `lesenText`
    //  et les deux `kopf` avaient deja diverge d un commentaire. Le banc
    //  garantissait la ressemblance, jamais l unicite.
    //
    //  IL EXIGE DESORMAIS L UNICITE ELLE-MEME : le composant `BerichtLeser`,
    //  importe et monte ici comme chez la GF. Il n y a plus rien a recopier,
    //  donc plus rien qui puisse diverger — et la boite de confirmation qui
    //  servait de lecteur ne peut plus revenir, pas meme a moitie.
    // ------------------------------------------------------------
    expect(TLBEREICH).toMatch(/import BerichtLeser from "\.\/BerichtLeser\.jsx";/);
    expect(bloc).toMatch(/<BerichtLeser\b/);
    expect(bloc).toMatch(/bericht=\{offen\}/);
    expect(bloc).toMatch(/onStatus=\{setzeStatus\}/);
    expect(bloc).toMatch(/onSchliessen=\{\(\) => setOffenId\(null\)\}/);
    expect(bloc, "le corps de l ancienne boite de lecture est encore la")
      .not.toMatch(/const lesenText = /);
    expect(bloc, "un rapport passe encore par frage\\(\\) pour se lire")
      .not.toMatch(/details: lesenText\(b\)/);
    expect(bloc, "le bouton « Schliessen » d une boite de lecture est encore la")
      .not.toMatch(/okLabel: tt\("Schließen"\)/);
    // 05.09.2026 (09 h 05) · ORDRE DE WILFRID — « “gelesen von <nom> le
    // <date>” trace, accuse visible chez l auteur ». OUVRIR, C EST LIRE : la
    // lecture pose la marque a l ouverture, donc `lesen` reste `async`, et
    // elle est BEST-EFFORT — une porte muette n empeche jamais de lire.
    expect(bloc).toMatch(/const lesen = async \(b\) => \{/);
    expect(bloc, "ouvrir un rapport ne l ouvre pas").toMatch(/setOffenId\(b\.id\);/);
    expect(bloc, "le lecteur n est plus nomme par son nom")
      .toMatch(/const wer = person \|\| akteur;/);
    expect(bloc, "ouvrir un rapport ne le marque pas lu")
      .toMatch(/await tor\(\{ id: b\.id, akteur: wer, rolle: drole \}\)/);
    expect(bloc, "la marque n est plus posee par sa porte dediee")
      .toMatch(/ko\.berichtAlsGelesen \|\| ko\.berichtGelesen/);
    // Le retour n a qu un chemin, et il ne touche pas aux filtres de la boite.
    expect((bloc.match(/setOffenId\(null\)/g) || []).length).toBe(1);
    expect((bloc.match(/setF\(/g) || []), "fermer le panneau touche aux filtres").toEqual([]);
    expect(bloc, "le texte d un rapport est tronque").not.toMatch(/\.slice\(0, ?\d+\)/);
    expect(bloc).toMatch(/📖 \{tt\("Lesen"\)\}/);
  });

  it("le Teamleiter LIT et RANGE — il n a PAS le 🗑 : la suppression reste a la GF et a l Admin", () => {
    const bloc = TLBEREICH.slice(TLBEREICH.indexOf("function BerichteBlock("),
      TLBEREICH.indexOf("function KoordCockpit("));
    expect(bloc, "le Teamleiter peut effacer la serie statistique d une Abteilung")
      .not.toMatch(/berichtLoeschen/);
    expect(bloc).toMatch(/🗂 \{tt\("Archivieren"\)\}/);
    expect(bloc).toMatch(/↩ \{tt\("Wiederherstellen"\)\}/);
  });

  it("Wilfrid, 14 h 30 : la LIGNE ENTIERE s ouvre au clic — et chaque bouton stoppe la propagation", () => {
    const bloc = TLBEREICH.slice(TLBEREICH.indexOf("function BerichteBlock("),
      TLBEREICH.indexOf("function KoordCockpit("));
    // Deux listes (les rapports, puis l archive) : les DEUX sont cliquables.
    expect(bloc.split('className="kf-item klickbar" {...klickbar(() => lesen(b))}').length - 1).toBe(2);
    expect(bloc).not.toMatch(/<button className="linkbtn" onClick=\{\(\) =>/);
    for (const geste of ["lesen", "archivieren", "wiederherstellen"]) {
      expect(bloc, `« ${geste} » n arrete pas la propagation : le clic ouvrirait AUSSI la carte`)
        .toMatch(new RegExp(`onClick=\\{\\(e\\) => \\{ e\\.stopPropagation\\(\\); ${geste}\\(b\\); \\}\\}`));
    }
  });

  it("`klickbar` ouvre a la souris ET au clavier — Enter, Espace, et rien d autre", () => {
    let n = 0; let verhindert = 0;
    const p = klickbar(() => { n++; });
    expect(p.role).toBe("button");
    expect(p.tabIndex).toBe(0);
    p.onClick();
    p.onKeyDown({ key: "Enter", preventDefault: () => { verhindert++; } });
    p.onKeyDown({ key: " ", preventDefault: () => { verhindert++; } });
    expect(n).toBe(3);
    expect(verhindert, "Espace sans preventDefault fait defiler la page").toBe(2);
    p.onKeyDown({ key: "Tab", preventDefault: () => { verhindert++; } });
    expect(n, "une touche quelconque ouvre la boite").toBe(3);
  });
});

// ============================================================
//  ⑤ LES TROIS CLOCHES (Wilfrid, 14 h 25)
// ============================================================
describe("⑤ La cloche — « au Teamleiter, a la Geschaeftsfuehrung ou a l Admin »", () => {
  it("les trois lecteurs sont nommes une seule fois, et leur ecran de lecture avec", () => {
    expect(BERICHT_LESER).toEqual(LESER);
    expect(BERICHT_ZIEL.chefin).toBe("berichte");
    expect(BERICHT_ZIEL.master).toBe("berichte");
    // Le Teamleiter n a PAS l ecran `berichte` : l y envoyer ferait un clic
    // mort (`go()` filtre sur `allow` et ignore en silence).
    expect(BERICHT_ZIEL.teamleiter).toBe("koord");
    for (const r of LESER) {
      expect(DISPO_ALLOW[r], `« ${r} » ne peut pas atteindre son propre ecran de lecture`)
        .toContain(BERICHT_ZIEL[r]);
    }
  });

  it.each(PROFILE)("le Bericht de « %s » sonne chez les TROIS lecteurs", async (profil) => {
    const b = await melden(profil);
    for (const r of LESER) {
      const n = (await glockeDispo(r)).find((x) => x.id === `bericht:${b.id}:${r}`);
      expect(n, `« ${r} » n apprend pas que « ${profil} » a remonte son Bericht`).toBeTruthy();
      expect(n.typ).toBe("bericht_gemeldet");
      expect(n.prioritaet).toBe("wichtig");
      expect(n.titel).toBe("Neuer Bericht einer Abteilung");
      expect(n.text).toContain(profil);
      expect(n.text).toContain("Lage der Woche");
      expect(n.ziel).toEqual({ view: BERICHT_ZIEL[r] });
    }
  });

  it("un rapport CORRIGE remplace sa propre cloche — il n en empile pas une seconde", async () => {
    const b = await melden("fuhrpark");
    await koordinationRepository.berichtSpeichern({ id: b.id, abteilung: "fuhrpark",
      titel: "Lage der Woche — fuhrpark (korrigiert)", periode: "woche" });
    for (const r of LESER) {
      // L id est l ADRESSE du fait : « ce rapport-ci, pour ce lecteur-la ».
      // (Le Master voit la boite de tous les profils Dispo — on ne compte donc
      // pas par `typ`, sinon on compterait les cloches des deux autres.)
      const treffer = (await glockeDispo(r)).filter((x) => x.id === `bericht:${b.id}:${r}`);
      expect(treffer, `« ${r} » recoit deux cloches pour un seul rapport`).toHaveLength(1);
      expect(treffer[0].text).toContain("(korrigiert)");
    }
  });

  it("l id est DETERMINISTE et l Abteilung n est pas devinee : sans id ni Abteilung, aucune cloche", () => {
    // 05.09.2026 (09 h 05) · ORDRE DE WILFRID — « les Berichte ne peuvent etre
    // lus QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ». La liste des
    // destinataires ne vit plus a cote de la porte : elle EST le domaine
    // `berichte_lesen` de la matrice, reglable par la Geschaeftsfuehrung. Le
    // banc se RESSERRE au lieu de se desarmer : il exige toujours les MEMES
    // TROIS adresses, une par lecteur — mais il les lit desormais a la source
    // du droit, et non a une copie gravee. L ORDRE de la matrice met `master`
    // en tete (comme toute la table `SCHREIB_BEREICHE`) : c est un detail de
    // rangement, pas un droit ; on mesure donc l ENSEMBLE, et separement que
    // personne n a ete gagne ni perdu (`BERICHT_LESER` a l identique, ci-dessus).
    const ids = berichtGemeldetNotifs({ id: "b1", abteilung: "lohn", titel: "T", periode: "woche", datum: "2026-09-04" })
      .map((n) => n.id);
    expect(ids).toHaveLength(LESER.length);
    expect([...ids].sort()).toEqual([...LESER].map((r) => `bericht:b1:${r}`).sort());
    // …et la surcharge de la GF est OPPOSABLE a la cloche : ouvrir le droit a
    // un profil de plus lui envoie le rapport, sans qu aucune liste voisine
    // n ait a etre retouchee.
    expect(berichtGemeldetNotifs({ id: "b1", abteilung: "lohn", titel: "T", periode: "woche", datum: "2026-09-04" },
      { berichte_lesen: ["chefin", "lohn"] }).map((n) => n.an).sort())
      .toEqual(["dispo:chefin", "dispo:lohn", "dispo:master"]);
    expect(berichtGemeldetNotifs({ abteilung: "lohn", titel: "T" })).toEqual([]);
    expect(berichtGemeldetNotifs({ id: "b1", titel: "T" })).toEqual([]);
    expect(berichtGemeldetNotifs(null)).toEqual([]);
  });

  it("la cloche ne remplace pas la trace : le Verlauf porte le meme depot (n158)", async () => {
    const b = await melden("material");
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "bericht_erstellt" && x.ref === b.id);
    expect(e, "le depot d un Bericht n atteint pas le Verlauf").toBeTruthy();
    expect(e.details.abteilung).toBe("material");
  });
});

// ============================================================
//  ⑥ L ARCHIVE (Wilfrid, 14 h 32) — ranger n est pas effacer
// ============================================================
describe("⑥ Archivieren / Wiederherstellen — le rapport sort des listes et ne perd RIEN", () => {
  it("qui range : les trois lecteurs, et personne d autre", () => {
    for (const r of LESER) expect(darfBerichtArchivieren(r), `« ${r} » ne peut pas ranger`).toBe(true);
    for (const r of PROFILE.filter((x) => !LESER.includes(x))) {
      expect(darfBerichtArchivieren(r), `« ${r} » range les rapports des autres`).toBe(false);
    }
    expect(darfBerichtArchivieren(null)).toBe(false);
    expect(darfBerichtArchivieren("toString")).toBe(false);
  });

  it("archive : le rapport quitte la liste et la tuile, garde TOUT, et se relit dans l archive", async () => {
    const b = await melden("kraftstoff", { kennzahlen: { liter: 812, kosten: 1490 } });
    await koordinationRepository.berichtArchivieren({ id: b.id, akteur: "Wilfrid Nya", rolle: "teamleiter" });

    const { berichte } = await koordinationRepository.uebersicht();
    expect(berichteVon(berichte, "kraftstoff"), "un rapport archive reste dans la liste courante").toEqual([]);
    expect(letzteBerichte(berichte).get("kraftstoff"),
      "la tuile « dernier rapport » montre une archive").toBeUndefined();

    const [a] = archivierteBerichte(berichte, "kraftstoff");
    expect(a, "le rapport archive est introuvable").toBeTruthy();
    expect(a.archiviert).toBe(true);
    expect(a.archiviertAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(a.archiviertVon).toBe("Wilfrid Nya");
    // RIEN n est perdu : c est toute la difference avec la suppression.
    expect(a.titel).toBe(b.titel);
    expect(a.text).toBe(b.text);
    expect(a.kennzahlen).toEqual({ liter: 812, kosten: 1490 });
    expect(a.datum).toBe(b.datum);
  });

  it("la trace n158 dit le passage, dans les deux sens, et NOMME le motif du retour", async () => {
    const b = await melden("lnb");
    await koordinationRepository.berichtArchivieren({ id: b.id, akteur: "Wilfrid Nya", rolle: "chefin" });
    const [ea] = (await verlaufListe("koordination"))
      .filter((x) => x.aktion === "bericht_archiviert" && x.ref === b.id);
    expect(ea, "l archivage est muet").toBeTruthy();
    expect(ea.vorher).toBe("aktiv");
    expect(ea.nachher).toBe("archiviert");
    expect(ea.akteur, "n159 : la personne dans « qui »").toBe("Wilfrid Nya");
    expect(ea.rolle, "n159 : le profil dans SA colonne").toBe("chefin");
    expect(ea.details.abteilung).toBe("lnb");

    await koordinationRepository.berichtWiederherstellen({ id: b.id,
      grund: "Von der GF fuer die Quartalsauswertung zurueckgeholt.",
      akteur: "Wilfrid Nya", rolle: "chefin" });
    const [ew] = (await verlaufListe("koordination"))
      .filter((x) => x.aktion === "bericht_wiederhergestellt" && x.ref === b.id);
    expect(ew, "la restauration est muette").toBeTruthy();
    expect(ew.vorher).toBe("archiviert");
    expect(ew.nachher).toBe("aktiv");
    expect(ew.grund, "un aller-retour que rien n explique").toContain("Quartalsauswertung");
  });

  it("le retour ramene le rapport dans la liste, avec son motif inscrit sur lui", async () => {
    const b = await melden("verwaltung");
    await koordinationRepository.berichtArchivieren({ id: b.id, rolle: "master" });
    await koordinationRepository.berichtWiederherstellen({ id: b.id, grund: "Irrtum.", rolle: "master" });
    const { berichte } = await koordinationRepository.uebersicht();
    expect(archivierteBerichte(berichte)).toEqual([]);
    const [z] = berichteVon(berichte, "verwaltung");
    expect(z, "le rapport n est pas revenu").toBeTruthy();
    expect(z.archiviert).toBe(false);
    expect(z.wiederhergestelltGrund).toBe("Irrtum.");
    expect(letzteBerichte(berichte).get("verwaltung").id).toBe(b.id);
  });

  it("SANS MOTIF, rien ne revient — et le rapport reste range", async () => {
    const b = await melden("lohn");
    await koordinationRepository.berichtArchivieren({ id: b.id, rolle: "chefin" });
    for (const grund of ["", "   ", undefined]) {
      await expect(koordinationRepository.berichtWiederherstellen({ id: b.id, grund, rolle: "chefin" }))
        .rejects.toThrow("Grund ist Pflicht");
    }
    const { berichte } = await koordinationRepository.uebersicht();
    expect(archivierteBerichte(berichte)).toHaveLength(1);
    expect(await verlaufListe("koordination"))
      .not.toContainEqual(expect.objectContaining({ aktion: "bericht_wiederhergestellt" }));
  });

  it("SANS DROIT, ni l archivage ni le retour n ont lieu — et le journal ne ment pas", async () => {
    const b = await melden("statistiker");
    for (const r of ["statistiker", "einsatzleiter", "material", null]) {
      await expect(koordinationRepository.berichtArchivieren({ id: b.id, rolle: r }))
        .rejects.toThrow("Keine Berechtigung");
    }
    await koordinationRepository.berichtArchivieren({ id: b.id, rolle: "teamleiter" });
    await expect(koordinationRepository.berichtWiederherstellen({ id: b.id, grund: "Weil.", rolle: "material" }))
      .rejects.toThrow("Keine Berechtigung");

    const log = await verlaufListe("koordination");
    expect(log.filter((x) => x.aktion === "bericht_archiviert"),
      "un refus a laisse une trace d archivage").toHaveLength(1);
    expect(log.filter((x) => x.aktion === "bericht_wiederhergestellt")).toHaveLength(0);
  });

  it("archiver un rapport inexistant se dit — on ne range pas un fantome", async () => {
    await expect(koordinationRepository.berichtArchivieren({ id: "kein-bericht", rolle: "chefin" }))
      .rejects.toThrow("Bericht nicht gefunden");
    await expect(koordinationRepository.berichtWiederherstellen({ id: "kein-bericht", grund: "x", rolle: "chefin" }))
      .rejects.toThrow("Bericht nicht gefunden");
  });

  it("les DEUX ecrans portent le bloc « Archiv », replie et compte", () => {
    const GF = lies("src/modules/koordination/components/GfCockpit.jsx");
    for (const [wo, src] of [["GfCockpit", GF], ["TeamleiterBereich", TLBEREICH]]) {
      expect(src, `${wo} n a pas de bloc Archiv`).toMatch(/\{tt\("ARCHIV"\)\} \(\{archiv\.length\}\)/);
      expect(src, `${wo} : le bloc Archiv ne se replie pas`)
        .toMatch(/const \[archivOffen, setArchivOffen\] = useState\(false\);/);
      expect(src, `${wo} : l archive n est pas lisible`).toMatch(/tt\("Kein archivierter Bericht\."\)/);
    }
  });
});
