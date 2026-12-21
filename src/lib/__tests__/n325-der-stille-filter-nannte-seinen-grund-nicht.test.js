// ============================================================
//  DEFAUT n325 — « NIEMAND FREI », ET PAS UN MOT DE PLUS (22.08.2026).
//
//  MESURE D'ECRAN QUI FONDE CE BANC. Semaine 17.08-23.08.26, production.
//  Le bouton rend « 🧠 Assistent: 0 » sur Dienstag, Mittwoch et Donnerstag.
//  Panneau ouvert sur Dienstag : « 🎓 Schein für 100 SI → niemand frei »,
//  puis « 🔒 Nicht verfügbar → T14-MA-C · KRANK ». Les mots « gesperrt » et
//  « ⛔ » apparaissent ZERO fois sur toute la page.
//
//  POURQUOI CE ZERO DESIGNE LA PORTE, SANS AUTRE HYPOTHESE. Ce jour-la
//  PERSONNE n'est planifie (trois postes « (offen) ») : `busy` est donc vide,
//  et `frei = alle.filter(n => !busy.has(n) && !zu(n))` se reduit a
//  `alle.filter(n => !zu(n))`. Un resultat vide sur 69 noms prouve que `zu(n)`
//  est vrai pour les 69. Cause relevee a la donnee : `state:verwaltung` v142
//  porte CINQ types `pflicht: true` sous `dokumentRegel = "auch_fehlend"`,
//  pour 69 Mitarbeiter et 17 documents seulement.
//
//  CE QUI N'EST PAS LE DEFAUT. Le regime `auch_fehlend` et les cinq Pflicht
//  sont une decision de Proprietaire. Ce banc ne la juge pas et ne la change pas.
//
//  LE DEFAUT EST LE SILENCE — famille (ii), une valeur que personne ne lit.
//  L'information EXISTE : `darfEingeplantWerden` rend `{erlaubt, gruende}`
//  depuis la decision du 09.08 (« un refus exige son motif »). C'est `zu(n)`
//  qui n'en gardait que le booleen, et `kandidatenBefund` qui rendait
//  `gefiltert` / `inReserve` / `keinScheinHinterlegt` / `abgelaufen` — tout,
//  sauf le nombre de bloques par la porte. Le code se contredisait lui-meme :
//  le commentaire de `kandidatenBefund` ecrit « un filtre silencieux est un
//  filtre dangereux », regle posee pour le titre et jamais appliquee a la
//  porte, qui ecarte pourtant le plus de monde.
//
//  D'OU VIENNENT LES VALEURS ATTENDUES. De la decision du 09.08 et de l'etat
//  de production mesure ci-dessus — jamais de l'implementation sous test :
//  ce banc a ete ecrit contre le comportement VOULU, et l'ancien code ne
//  possede meme pas le champ `gesperrt` qu'il interroge.
//
//  DEUX ETAGES, comme l'exige la campagne.
//   · UNIT  : la surface exportee de `planungsAssistent` — `tuerLage` et
//             `kandidatenBefund`.
//   · KETTE : les VRAIS modules voisins, dans les deux sens.
//        amont  einsatzsteuerung/logic#darfEingeplantWerden o
//               verwaltung/logic#maPlanbar  ->  l'assistant
//        aval   l'assistant  ->  einsatzsteuerung/logic#sperrText, le
//               rendu que l'ecran appelle reellement, plus le cablage de
//               App.jsx lui-meme.
//     Aucune logique metier voisine n'est simulee : la porte et le rendu du
//     refus sont les fonctions de production, importees telles quelles.
// ============================================================
import { describe, it, expect } from "vitest";
import { namensSchluessel } from "../format.js"; // n°345 : les cartes d heures sont a cle abaissee
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tuerLage, kandidatenBefund, freieKandidaten } from "../planungsAssistent.js";
import { sperrText, SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const SD = {
  mitarbeiter: [
    { id: "ma-dan", name: "Enno Sandmark" },
    { id: "ma-mes", name: "Sverre Morgental" },
    { id: "ma-ted", name: "Linus Tannreich" },
  ],
};
/** Une semaine vide : personne n'est encore planifie — la situation exacte du
 *  Dienstag mesure, ou `busy` ne peut rien expliquer. */
const semaine = (pers = []) => ({
  tag: "KW32", monday: new Date("2026-08-03T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00", kunde: "", anr: "", status: "" })),
    pers, mat: [],
  }],
});

const CTX = { sd: SD, namen: SD.mitarbeiter.map((m) => m.name) };

/** LE CONTEXTE DE LA PORTE, tel que la production le porte le 22.08 : un type
 *  `pflicht: true`, le regime `auch_fehlend`, et des dossiers vides. C'est ce
 *  qui bloque les 69 — reproduit ici a trois. */
const TYP_BAHNARZT = { id: "typ-bahnarzt", name: "Bahnarzt-Untersuchung", pflicht: true };
const TYP_ERLAUBNIS = { id: "typ-erlaubnis", name: "Arbeitserlaubnis", pflicht: true };

const porte = ({ typen = [TYP_BAHNARZT], dokumente = [], antraege = [], schulungen = [],
  verfuegbarkeit = {} } = {}) => ({
  stammdaten: { dokumentRegel: "auch_fehlend" },
  maDokumente: dokumente, dokumentTypen: typen, maFunktionen: {},
  antraege, schulungen, verfuegbarkeit,
});

// ============================================================
//  ETAGE UNIT — la surface exportee du module
// ============================================================
describe("UNIT · la porte repond, et sa reponse ne se jette plus sur le pas", () => {
  it("`tuerLage` rend les DEUX moities : qui passe, et qui est ecarte AVEC son motif", () => {
    const lage = tuerLage(semaine(), 0, { ...CTX, tuerKontext: porte() }, { funktion: "100 SI" });
    expect(lage.frei, "regime auch_fehlend, dossiers vides : personne ne passe").toEqual([]);
    expect(lage.abgewiesen).toHaveLength(3);
    for (const p of lage.abgewiesen) {
      expect(p.gruende.length, `${p.name} est refuse sans motif`).toBeGreaterThan(0);
      expect(p.gruende[0].code).toBe(SPERRE.DOKUMENT);
      expect(p.gruende[0].text, "le motif nomme LE document, pas « Dokument »")
        .toBe("Bahnarzt-Untersuchung");
      expect(p.gruende[0].fehlt, "et il dit que le document MANQUE").toBe(true);
    }
  });

  it("le Befund COMPTE les bloques — sans ce nombre, « niemand frei » ment", () => {
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: porte() }, { funktion: "100 SI" });
    expect(b.kandidaten, "l'ecran mesure : zero candidat").toEqual([]);
    // LE DEFAUT, EXACTEMENT : ce nombre n'existait pas.
    expect(b.gesperrt.anzahl, "trois hommes ecartes, et l'ecran doit pouvoir le dire").toBe(3);
    expect(b.gesperrt.nachCode[SPERRE.DOKUMENT], "et dire POURQUOI").toBe(3);
    expect(b.gesperrt.personen.map((p) => p.name), "et dire LESQUELS")
      .toEqual(["Enno Sandmark", "Sverre Morgental", "Linus Tannreich"]);
  });

  it("un homme a DEUX motifs compte une fois par motif — et la somme peut depasser le total", () => {
    // Sinon l'ecran afficherait « 3 bloques · Dokument 3 · Urlaub 1 » comme
    // une arithmetique fausse. La regle est dite, pas subie.
    const ktx = porte({
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-dan",
        von: "2026-08-01", bis: "2026-08-05", name: "Enno Sandmark" }],
    });
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: ktx }, { funktion: "100 SI" });
    expect(b.gesperrt.anzahl, "trois PERSONNES").toBe(3);
    expect(b.gesperrt.nachCode[SPERRE.DOKUMENT]).toBe(3);
    expect(b.gesperrt.nachCode[SPERRE.ABWESEND], "le conge est compte a part").toBe(1);
    const somme = Object.values(b.gesperrt.nachCode).reduce((s, n) => s + n, 0);
    expect(somme, "4 motifs pour 3 personnes : c'est normal, et l'ecran le dit")
      .toBeGreaterThan(b.gesperrt.anzahl);
    const enno = b.gesperrt.personen.find((p) => p.name === "Enno Sandmark");
    expect(enno.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
    expect(enno.gruende.map((g) => g.code)).toContain(SPERRE.DOKUMENT);
  });

  it("le cas RARE passe en tete — l'ecran ne montre qu'une dizaine de noms", () => {
    // MESURE DE PRODUCTION, 22.08 : 68 hommes bloques par les memes cinq
    // documents, UN par un arret maladie EN PLUS. Dans l'ordre des Stammdaten
    // ce dernier tombe hors de la fenetre d'affichage — et l'ecran d'AVANT le
    // montrait, lui, sous « 🔒 Nicht verfügbar ». Fermer un silence en en
    // ouvrant un autre ne ferme rien. Le groupe rare passe donc devant : c'est
    // le seul que le planificateur puisse traiter autrement.
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (Proprietaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // La question est posée SANS fonction : la porte lit alors ces trois hommes (aucune fonction au registre) comme
    // Helfer (Meldung 10), et le Bahnarzt ne les ferme plus. « Les mêmes documents » qui bloquent le grand groupe
    // sont donc ici un Pflicht que la décision ne touche pas (l'Arbeitserlaubnis) ; le Bahnarzt est mesuré en dessous.
    const krank = [{ typ: "krank", status: "genehmigt", mitarbeiterId: "ma-ted",
      von: "2026-08-03", bis: "2026-08-03", name: "Linus Tannreich" }];
    const ktx = porte({ typen: [TYP_ERLAUBNIS], antraege: krank });
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: ktx }, {});
    expect(b.gesperrt.personen[0].name,
      "le seul malade passe devant les deux bloques par les memes documents")
      .toBe("Linus Tannreich");
    // et le grand groupe garde l'ordre des Stammdaten a l'interieur de lui-meme
    expect(b.gesperrt.personen.slice(1).map((p) => p.name))
      .toEqual(["Enno Sandmark", "Sverre Morgental"]);
    // 10.11.2026 — le Bahnarzt manquant : sans fonction demandée (Helfer), seul le malade reste écarté ; demandés
    // comme Sipo, les trois sont de nouveau fermés par le document.
    const arzt = porte({ typen: [TYP_BAHNARZT], antraege: krank });
    const alsHelfer = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: arzt }, {});
    expect(alsHelfer.gesperrt.personen.map((p) => p.name)).toEqual(["Linus Tannreich"]);
    expect(alsHelfer.gesperrt.nachCode[SPERRE.DOKUMENT] || 0, "aucun refus pour document").toBe(0);
    for (const fn of ["200 HELFER", "250 BAE", "300 SAS"])
      expect(kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: arzt }, { funktion: fn }).gesperrt.nachCode[SPERRE.DOKUMENT] || 0, fn).toBe(0);
    const alsSipo = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: arzt }, { funktion: "100 SI" });
    expect(alsSipo.gesperrt.nachCode[SPERRE.DOKUMENT]).toBe(3);
  });

  it("un predicat d'appelant qui ne dit rien est compte AINSI — on ne lui invente pas de motif", () => {
    const b = kandidatenBefund(semaine(), 0,
      { ...CTX, gesperrt: (n) => n === "Sverre Morgental" }, {});
    expect(b.gesperrt.anzahl).toBe(1);
    expect(b.gesperrt.ohneGrund, "le refus est reel, le motif est absent : les deux se disent").toBe(1);
    expect(b.gesperrt.nachCode, "aucun code fabrique").toEqual({});
  });

  it("« deja planifie ce jour » n'est PAS un refus de la porte", () => {
    // La Doppelschicht reste un cas metier reel : ce filtre est une convenance
    // de proposition, pas un interdit. Le compter comme bloque ferait dire a
    // l'ecran une chose que la porte n'a pas dite.
    const pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "" })) }];
    pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Sverre Morgental", abgerechnet: "" };
    const b = kandidatenBefund(semaine(pers), 0, { ...CTX }, {});
    expect(b.kandidaten, "il travaille deja ce jour-la").not.toContain("Sverre Morgental");
    expect(b.gesperrt.anzahl, "mais rien ne le BLOQUE").toBe(0);
  });

  it("aucun des champs deja rendus n'a bouge — le correctif AJOUTE, il ne deplace rien", () => {
    const quali = [{ maId: "ma-dan", name: "SIPO-Schein", ablauf: "2030-01-01" }];
    const ctx = { ...CTX, qualis: quali };
    const b = kandidatenBefund(semaine(), 0, ctx, { funktion: "100 SI" });
    // n°409 : le titulaire sort en tete, les autres RECULENT, ils ne disparaissent plus.
    expect(b.kandidaten, "le titulaire du Schein sort en tete, les deux autres suivent")
      .toEqual(["Enno Sandmark", "Sverre Morgental", "Linus Tannreich"]);
    expect(b.nachgereiht.anzahl, "deux reculent faute de titre").toBe(2);
    expect(b.nachgereiht.namen.sort()).toEqual(["Linus Tannreich", "Sverre Morgental"]);
    expect(b.keinScheinHinterlegt).toBe(false);
    expect(b.abgelaufen).toEqual([]);
    expect(b.gesperrt.anzahl, "et personne n'est bloque : la porte n'a pas ete saisie").toBe(0);
  });

  it("`freieKandidaten` rend exactement ce qu'il rendait — meme liste, meme ordre", () => {
    // Le classement a change de fonction interne (`rangliste`) : il ne doit
    // pas avoir change de resultat. Le tri se fait desormais sur une COPIE,
    // parce que la liste des libres est partagee par les deux classements du
    // Befund — sans la copie, le premier tri reordonnerait le second.
    const ctx = { ...CTX, monatsMinuten: { [namensSchluessel("Sverre Morgental")]: 4000 }, wochenMinuten: {} }; // n°345
    const noms = freieKandidaten(semaine(), 0, ctx, {});
    expect(noms).toHaveLength(3);
    expect(noms[noms.length - 1], "celui qui a le plus d'heures passe dernier").toBe("Sverre Morgental");
    const b = kandidatenBefund(semaine(), 0, ctx, {});
    expect(b.kandidaten).toEqual(noms);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("KETTE · amont : la porte reelle (documents + Verwaltung) parle a l'assistant", () => {
  it("verwaltung#maPlanbar -> einsatzsteuerung#darfEingeplantWerden -> l'assistant", () => {
    // Aucune de ces trois regles n'est simulee : `porte()` ne fournit que des
    // DONNEES (types de documents, regime, dossiers), et la chaine complete
    // s'execute. C'est le regime `auch_fehlend` de la Verwaltung qui fabrique
    // le motif `fehlt`, la porte qui le met en forme, l'assistant qui le rend.
    const b = kandidatenBefund(semaine(), 0,
      { ...CTX, tuerKontext: porte({ typen: [TYP_BAHNARZT, TYP_ERLAUBNIS] }) },
      { funktion: "100 SI" });
    expect(b.kandidaten).toEqual([]);
    expect(b.gesperrt.anzahl).toBe(3);
    // DEUX types Pflicht manquants : chacun est un motif, la personne compte
    // une seule fois dans la colonne « dokument ».
    expect(b.gesperrt.nachCode[SPERRE.DOKUMENT]).toBe(3);
    const noms = b.gesperrt.personen[0].gruende.map((g) => g.text).sort();
    expect(noms, "les DEUX documents manquants sont nommes")
      .toEqual(["Arbeitserlaubnis", "Bahnarzt-Untersuchung"]);
  });

  it("un dossier COMPLET rouvre la porte — la chaine repond dans les deux sens", () => {
    // Le differentiel : meme semaine, meme regime, meme fonction. Seule la
    // DONNEE change. Sans lui, un banc qui voit « 3 bloques » ne prouve pas
    // que le nombre suit la realite — il prouve seulement qu'il existe.
    const dossierPlein = SD.mitarbeiter.map((m) => ({
      id: `dok-${m.id}`, mitarbeiterId: m.id, typId: TYP_BAHNARZT.id,
      ablaufAm: "2030-12-31", pruefung: { status: "geprueft" },
    }));
    const b = kandidatenBefund(semaine(), 0,
      { ...CTX, tuerKontext: porte({ dokumente: dossierPlein }) }, {});
    expect(b.gesperrt.anzahl, "documents valables et controles : plus personne n'est bloque").toBe(0);
    expect(b.kandidaten, "et les trois redeviennent proposables").toHaveLength(3);
  });

  it("le motif d'un CONGE approuve traverse la porte avec ses dates", () => {
    const ktx = porte({
      typen: [],   // aucun document exige : le conge est seul en cause
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-ted",
        von: "2026-08-01", bis: "2026-08-07", name: "Linus Tannreich" }],
    });
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: ktx }, {});
    expect(b.gesperrt.anzahl).toBe(1);
    const linus = b.gesperrt.personen[0];
    expect(linus.name).toBe("Linus Tannreich");
    expect(linus.gruende[0].code).toBe(SPERRE.ABWESEND);
    expect(linus.gruende[0].von, "les dates voyagent — sans elles il faut aller les chercher ailleurs")
      .toBe("2026-08-01");
    expect(linus.gruende[0].bis).toBe("2026-08-07");
  });
});

describe("KETTE · aval : ce que l'assistant tend est consommable par l'ecran", () => {
  it("assistant -> einsatzsteuerung#sperrText : le motif devient le texte que l'ecran affiche", () => {
    // C'est LE rendu de production : `setP` et « Team vom Vortag » appellent
    // deja `sperrText` sur les memes `gruende`. Un seul texte de refus dans la
    // maison — donc un refus qui ne peut pas se contredire d'un ecran a
    // l'autre. Si l'assistant tendait une autre forme, ceci casserait.
    const ktx = porte({
      antraege: [{ typ: "krank", status: "genehmigt", mitarbeiterId: "ma-mes",
        von: "2026-08-03", bis: "2026-08-03", name: "Sverre Morgental" }],
    });
    const b = kandidatenBefund(semaine(), 0, { ...CTX, tuerKontext: ktx }, { funktion: "100 SI" });
    const sverre = b.gesperrt.personen.find((p) => p.name === "Sverre Morgental");
    const txt = sperrText(sverre.gruende, (x) => x);
    expect(txt, "l'arret maladie est nomme").toContain("Krank");
    expect(txt, "et le document manquant aussi, dans le meme texte")
      .toContain("Bahnarzt-Untersuchung (fehlt)");
  });

  it("un refus sans motif ne fabrique pas de texte — l'ecran le dira autrement", () => {
    const b = kandidatenBefund(semaine(), 0,
      { ...CTX, gesperrt: () => true }, {});
    expect(b.gesperrt.anzahl).toBe(3);
    expect(sperrText(b.gesperrt.personen[0].gruende, (x) => x)).toBe("");
  });

  it("l'ecran est CABLE : App.jsx lit le compte, les motifs et les noms", () => {
    // La fonction pure peut rendre le meilleur objet du monde — si personne ne
    // l'affiche, le defaut reste entier. C'est exactement la forme du n°325 :
    // l'information existait a un etage et n'atteignait pas l'ecran.
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(src, "le panneau lit le champ").toContain("befund.gesperrt");
    expect(src, "le compte s'affiche").toContain("gs.anzahl");
    expect(src, "la ventilation par motif s'affiche").toContain("gs.nachCode");
    expect(src, "les noms s'affichent").toContain("gs.personen");
    expect(src, "et le motif passe par le rendu commun")
      .toContain("sperrText(p.gruende,tt,dateLabel)");
    // Le bouton aussi : c'est le seul endroit ou le nombre change une decision
    // sans qu'on ouvre le panneau — « Assistent: 0 » tout seul n'en change
    // aucune, il fait fermer la page.
    const btn = src.slice(src.indexOf("🧠 {tt(\"Assistent\")}"), src.indexOf("🧠 {tt(\"Assistent\")}") + 200);
    expect(btn, "le compteur du bouton porte le nombre de bloques").toContain("gs.anzahl");
    // Et personne ne paraît deux fois sur le meme panneau.
    expect(src, "« Nicht verfügbar » exclut ceux que le bloc des bloques nomme deja")
      .toContain("!gesperrtNamen.has(n)");
  });
});
