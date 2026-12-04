// ============================================================
//  R21 · DATEIEN — QUALITE ET DOUBLONS DES DOCUMENTS (agent V10, 02.09.26)
//
//  CE QUI A FAIT NAITRE CE BANC : `src/modules/dateien/qualitaet.js` est lu
//  par l'ecran `DokumentPruefung` du Datencenter (l.15 : dubletten,
//  vollstaendigkeit, qualitaet). Le dossier R21 lui demande trois choses :
//  A5 les bords (le fichier de zero octet, le format inconnu), A11 l'argent
//  (« les justificatifs SONT des preuves d'argent »), A12 le temps (le mois
//  clos, la photo datee — fuseau Berlin).
//
//  CE QUI EST MESURE : la sortie des trois fonctions PURES, exercee avec des
//  bords reels (minuit a Berlin, zero page, la meme facture scannee deux
//  fois), plus le TEXTE des sources la ou une regle deja payee doit tenir.
//  Jamais suppose : chaque scenario porte ses entrees et la sortie mesuree.
//  02.09.2026 (les 245) : les bancs sont tous verts — les `it.fails` ont ete
//  soit reparees dans la source, soit, pour A11, retournees en bancs SAINS
//  parce que le scenario ne pouvait pas naitre (voir le pave section II).
//
//  03.09.2026 (nuit, agent de reparation R21) : aucun `it.fails` ne restait
//  debout ici. Deux choses ont ete faites a la place.
//   (1) Les titres qui racontaient encore l'etat DISPARU (« … est declare
//       vorhanden », « … passe pour gut ») disaient le contraire de ce que
//       leur `expect` verifie depuis la reparation du 02.09 : ils portent
//       maintenant l'affirmation VRAIE, et le pave de mesure au-dessus garde
//       le recit du defaut.
//   (2) La reparation n°252 du 02.09 n'avait ete faite qu'A MOITIE : seul
//       `heute` lisait le jour en heure locale. `datum` et `gueltigBis`
//       restaient sur une coupe a 10 caracteres = le jour UTC, alors que le
//       Datencenter livre des HORODATAGES. Mesure et reparation en section IV.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dubletten, qualitaet, vollstaendigkeit, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";

// A12 juge le jour de BERLIN tel que l'appareil le lit (isoDay, lib/dates.js n°252 : le jour LOCAL, jamais UTC) ; l'appareil
// réel est à Berlin. Le fuseau est épinglé au chargement, comme les autres bancs datés (M13, 03.12 : rouge en UTC).
process.env.TZ = "Europe/Berlin";

const QUAL_SRC = readFileSync(new URL("../qualitaet.js", import.meta.url), "utf8");
const DATES_SRC = readFileSync(new URL("../../../lib/dates.js", import.meta.url), "utf8");

// ============================================================
//  I. A12 · « QUEL JOUR SOMMES-NOUS ? » — LE FUSEAU BERLIN
// ============================================================
describe("R21 · A12 · la validite d'un document et le jour de Berlin", () => {
  // SAIN — en pleine journee, la peremption se dit juste.
  it("SAIN · a 12:00 a Berlin, un document echu la veille est bien « abgelaufen »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T12:00:00+01:00"),
    });
    expect(v.zeilen[0].zustand).toBe("abgelaufen");
    expect(v.vollstaendig).toBe(false);
  });

  // SCENARIO MESURE : la Disposition ouvre le Postfach a 00:30, heure de
  // Berlin, le mardi 02.03.27 (hiver, UTC+1). Le Sicherheitsplan du chantier
  // etait valable jusqu'au 01.03.27 — il est PERIME depuis une demi-heure.
  //   `vollstaendigkeit` faisait alors
  //       tag(heute instanceof Date ? heute.toISOString() : heute)
  //   soit "2027-03-01T23:30:00.000Z" -> h = "2027-03-01" : le jour UTC, la
  //   VEILLE. La comparaison "2027-03-01" < "2027-03-01" est fausse
  //   -> zustand = "vorhanden", quote = 100 %, vollstaendig = true.
  //   L'ecran declare le chantier en regle avec un plan de securite perime.
  // La maison a DEJA paye cette famille : lib/dates.js, n°252 — « QUEL JOUR
  // SOMMES-NOUS ? NE SE DEMANDE PAS A UTC ».
  it("A12 · REPARE — a 00:30 a Berlin, un document perime la veille est « abgelaufen »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T00:30:00+01:00"),
    });
    expect(v.zeilen[0].zustand, "il est le 02.03 a Berlin : le plan est echu").toBe("abgelaufen");
  });

  it("A12 · REPARE — et le verdict de completude ne ment plus avec lui : pas « vollstaendig »", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date("2027-03-02T00:30:00+01:00"),
    });
    expect(v.vollstaendig, "un plan perime n'est pas un dossier complet").toBe(false);
  });

  // REPARE le 02.09 : `heute` passe par `tagLokal`, qui delegue a `isoDay`.
  // 03.09 : la MOITIE qui manquait — la date du DOCUMENT — est en section IV.

  // La chaine : la regle payee vit dans lib/dates.js, et ce module la lit.
  it("KETTE · REPARE — la regle n°252 est ecrite dans lib/dates.js, et qualitaet.js la lit", () => {
    expect(DATES_SRC, "la maison a paye la regle").toMatch(/NE SE DEMANDE PAS À UTC/);
    expect(QUAL_SRC, "le jour se lit en heure locale, pas en toISOString()")
      .not.toMatch(/heute instanceof Date \? heute\.toISOString\(\)/);
  });
});

// ============================================================
//  II. A11 · L'ARGENT — LA MEME FACTURE, DEUX FOIS
// ============================================================
describe("R21 · A11 · les doublons de justificatifs", () => {
  // SAIN — deux pieces vraiment differentes du meme fournisseur ne sont pas
  // rapprochees : la mesure ci-dessous ne reclame pas un faux positif.
  it("SAIN · deux Belegnummern differentes du meme fournisseur restent deux pieces", () => {
    expect(dubletten([
      { id: "a", name: "Shell.pdf", lieferant: "Shell", referenz: "R-1", betragCt: 6240 },
      { id: "b", name: "Shell.pdf", lieferant: "Shell", referenz: "R-2", betragCt: 6240 },
    ])).toEqual([]);
  });

  // ------------------------------------------------------------
  //  02.09.2026 — decision de Proprietaire, les 245 : ICI LA REFUTATION EST
  //  RETENUE. LE CODE N'EST PAS TOUCHE, LA MESURE DEVIENT UN BANC SAIN.
  //
  //  Le fait mesure etait exact — la chaine `if / else if` de `dubletten`
  //  (qualitaet.js l.46-62) fait qu'un fichier porteur d'un `hash` n'est plus
  //  compare qu'aux `hash`. Mais le PREJUDICE annonce (le Tankbeleg Shell
  //  R-1, 62,40 €, photographie puis scanne, rembourse deux fois) ne peut pas
  //  se produire : le SEUL appelant de `dubletten` dans toute l'app est
  //  src/modules/datencenter/components/DokumentPruefung.jsx (l.31-33), et il
  //  passe { id, name, hash: d.dateiId || "", referenz: d.bezug, datum } —
  //  ni `lieferant`, ni `betragCt`. Un document ne peut donc jamais arriver
  //  avec une empreinte ET une identite economique : les niveaux ② et ③ ne
  //  sont pas « rendus inatteignables » par la chaine, ils ne sont pas encore
  //  alimentes.
  //  03.09.2026 — la phrase disait alors « seul qualitaet.js nomme
  //  lieferant|betragCt hors __tests__ » : c'est FAUX aujourd'hui (kraftstoff,
  //  verwaltung, projekte, statistik, lib/aktionen, lib/diagnose les nomment).
  //  Le fait qui porte la refutation n'est pas celui-la, il est plus court :
  //  le `map` de DokumentPruefung l.31-33 ne recopie que cinq champs, donc
  //  AUCUN producteur, present ou futur, ne peut faire entrer `lieferant` ou
  //  `betragCt` dans `dubletten` sans qu'on touche d'abord a ces trois lignes.
  //  Les trois `it` qui suivent fixent le comportement JUSTE — celui que
  //  l'ecran obtient reellement — au lieu de reclamer un rapprochement dont
  //  aucune donnee de production ne porte les entrees.
  // ------------------------------------------------------------

  // 03.09.2026 — REJEU DES REFUTES (R21, ordre de Proprietaire : « tout ce qui a ete
  // mis en faux positif doit etre REJOUE et RE-EVALUE »). Cette mesure fixait
  // `toEqual([])` — deux empreintes differentes = deux fichiers, point final.
  // Rejouee par le producteur reel (banc agenten-nachspiel-dublette-zweimal-
  // gescannt.test.js), la regle produisait le prejudice meme que le grave R21
  // denoncait : le Tankbeleg Shell R-1, 62,40 EUR, photographie PUIS scanne,
  // porte deux `dateiId` donc deux empreintes, et n'etait jamais signale. Le
  // `else if` contredisait l'en-tete du module (qualitaet.js l.8-12 : « jamais
  // le meme octet, toujours le meme argent — d'ou DEUX niveaux »). Repare :
  // l'empreinte AJOUTE au lieu d'exclure. Ce qui est conserve de la decision du
  // 02.09 : l'empreinte ne se laisse pas contredire SUR SON PROPRE terrain —
  // deux octets differents ne sont jamais dits « identisch », seulement
  // « sehr wahrscheinlich » ; le module rapproche, il ne supprime rien.
  it("DEFAUT REPARE · meme Lieferant et meme Belegnummer sous deux empreintes : le doublon EST signale", () => {
    const d = dubletten([
      { id: "foto", name: "IMG_2291.jpg", hash: "a1b2", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "scan", name: "Shell_R-1.pdf", hash: "c3d4", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
    ]);
    expect(d, "un seul argent, deux papiers : le controle doit le voir").toHaveLength(1);
    expect(d[0].art, "deux octets differents ne sont jamais dits identiques").toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(d[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
    expect(d[0].dateien.map((x) => x.id)).toEqual(["foto", "scan"]);
  });

  // Le garde de l'autre bord : deux Belegnummern DIFFERENTES du meme
  // fournisseur, meme sous des empreintes differentes, restent deux pieces.
  it("SAIN · deux empreintes differentes ET deux Belegnummern differentes restent deux fichiers", () => {
    expect(dubletten([
      { id: "foto", name: "IMG_2291.jpg", hash: "a1b2", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "scan", name: "Shell_R-2.pdf", hash: "c3d4", lieferant: "Shell", referenz: "R-2", betragCt: 6240, datum: "2027-08-10" },
    ])).toEqual([]);
  });

  // Et la promesse de l'en-tete (l.8-12) tient LA OU elle s'applique : sur les
  // pieces sans empreinte, l'identite economique rapproche bien.
  it("SAIN · sans empreinte, meme Lieferant et meme Belegnummer sont rapproches « sehr wahrscheinlich »", () => {
    const d = dubletten([
      { id: "a", name: "Shell.pdf", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "b", name: "Tankbeleg_scan.pdf", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
    ]);
    expect(d, "un seul argent, deux papiers").toHaveLength(1);
    expect(d[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
  });

  // La forme REELLE que DokumentPruefung passe (l.31-33) : le meme fichier
  // depose deux fois sous deux noms est bien signale, par l'empreinte.
  it("SAIN · forme reelle du Datencenter (id, name, hash, referenz, datum) : le meme fichier depose deux fois est signale", () => {
    const d = dubletten([
      { id: "1", name: "Tankbeleg.pdf", hash: "datei-9", referenz: "P-KL", datum: "2027-08-10" },
      { id: "2", name: "Tankbeleg (1).pdf", hash: "datei-9", referenz: "P-KL", datum: "2027-08-10" },
    ]);
    expect(d, "meme dateiId : l'ecran doit le dire").toHaveLength(1);
    expect(d[0].anzahl).toBe(2);
  });
});

// ============================================================
//  III. A5 · LES BORDS — LE DOCUMENT DE ZERO PAGE
// ============================================================
describe("R21 · A5 · le document vide passe le controle de qualite", () => {
  // SAIN — une page qui manque sur trois est bien reprochee (la mesure sait
  // faire, quand le compte est > 0).
  it("SAIN · 1 page sur 3 attendues : « schlecht », et le texte le dit", () => {
    const q = qualitaet({ lesbar: true, seiten: 1, seitenErwartet: 3 });
    expect(q.stufe).toBe("schlecht");
    expect(q.maengel[0].text).toBe("1 von 3 Seiten");
  });

  // SCENARIO MESURE : un PDF depose au Postfach est illisible pour le lecteur
  // de pages (fichier tronque a l'envoi) : `seiten = 0`, alors que le LN en
  // attend 3 ; le fichier s'ouvre quand meme (`lesbar: true`).
  //   `qualitaet` (qualitaet.js l.96) exige `+d.seiten > 0` AVANT de comparer
  //   a `seitenErwartet` — donc zero page ne declenche ni « seite_fehlt »
  //   (l.97) ni « unvollstaendig » (l.98-99, qui exige lui aussi > 0).
  //   -> { maengel: [], stufe: "gut", text: "in Ordnung", brauchbar: true }
  //   L'ecran de controle affiche « in Ordnung » sur un document de zero page,
  //   et le §12.2 le compte comme « vorhanden ».
  //   REPARE le 02.09 : `seitenGemessen` remplace les deux `+d.seiten > 0`. Un
  //   compte de pages MESURE est un fait meme quand il vaut 0 ou qu'il est
  //   negatif ; seul un `seiten` absent (ou "") reste « non mesure ».
  it("A5 · REPARE — zero page sur trois attendues n'est plus « in Ordnung » : « seite_fehlt »", () => {
    const q = qualitaet({ lesbar: true, seiten: 0, seitenErwartet: 3 });
    expect(q.maengel.map((m) => m.art), "0 von 3 Seiten est le manque le plus grand")
      .toContain("seite_fehlt");
  });

  it("A5 · REPARE — et un nombre de pages NEGATIF (import errone) ne passe plus pour « gut »", () => {
    const q = qualitaet({ lesbar: true, seiten: -2, seitenErwartet: 3 });
    expect(q.stufe, "un compte de pages negatif n'est pas un bon document").not.toBe("gut");
  });
});

// ============================================================
//  IV. A11/A12 · LE JOUR D'UN DOCUMENT — LA MOITIE DE n°252 QUI MANQUAIT
//      (mesure et reparation du 03.09.2026, nuit)
//
//  CE QUI A FAIT NAITRE CETTE SECTION : la reparation du 02.09 avait mis
//  `heute` en heure locale (section I) mais avait laisse `datum` et
//  `gueltigBis` sur `String(d).slice(0, 10)` — le jour UTC. Comparer un jour
//  local a un jour UTC, c'est le defaut n°252 lui-meme, a l'envers.
//
//  ET LE SCENARIO EXISTE, lui : le Datencenter ne livre pas des jours nus, il
//  livre des HORODATAGES. `dok()` (datencenter/logic.js l.112-123) passe tout
//  `datum` par `toISOString()`, et un Leistungsnachweis sans `ts` naît de
//  `dayDate(w.monday, d)` (logic.js l.155) = MINUIT LOCAL. Pour le mardi
//  10.08.2027, en heure d'ete, cela s'ecrit "2027-08-09T22:00:00.000Z".
//
//  MESURE avant reparation, sur `dubletten` :
//    · le LN du mardi 10.08 sans `ts`      -> clef de jour "2027-08-09"
//    · sa copie horodatee le 10.08 a midi  -> clef de jour "2027-08-10"
//      => deux clefs, AUCUN rapprochement : le meme LN depose deux fois
//         passait sous le radar de l'ecran §12.1.
//    · le LN du LUNDI 09.08 a midi         -> clef de jour "2027-08-09"
//      => meme clef que le LN du mardi : l'ecran annoncait « 2x LN … —
//         gleicher Name, gleiche Zuordnung, gleicher Tag » sur DEUX jours de
//         travail differents. Un faux doublon sur un justificatif de chantier.
//
//  Les instants sont construits ici comme la production les construit
//  (minuit LOCAL puis toISOString) : la mesure vaut donc sous n'importe quel
//  fuseau, et pas seulement sur une machine reglee sur Berlin.
// ============================================================
/** Ce que `dayDate()` + `dok()` produisent : minuit LOCAL, ecrit en UTC. */
const mitternachtLokal = (j, m, t) => new Date(j, m - 1, t).toISOString();
/** Un `ts` pris en pleine journee de travail. */
const mittagsLokal = (j, m, t) => new Date(j, m - 1, t, 12, 0, 0).toISOString();

describe("R21 · A11/A12 · le jour d'un document se lit en heure locale, des deux cotes", () => {
  const LN = { name: "LN Kaiserslautern.pdf", referenz: "Kaiserslautern Bf" };

  it("A11 · REPARE — le LN du mardi sans `ts` et sa copie horodatee du mardi sont un seul doublon", () => {
    const d = dubletten([
      { id: "ln-ohne-ts", ...LN, datum: mitternachtLokal(2027, 8, 10) },
      { id: "ln-mit-ts", ...LN, datum: mittagsLokal(2027, 8, 10) },
    ]);
    expect(d, "minuit local et midi local sont le MEME mardi 10.08").toHaveLength(1);
    expect(d[0].anzahl).toBe(2);
    expect(d[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
  });

  it("A11 · REPARE — le LN du lundi et celui du mardi ne sont plus un faux doublon", () => {
    const d = dubletten([
      { id: "ln-montag", ...LN, datum: mittagsLokal(2027, 8, 9) },
      { id: "ln-dienstag", ...LN, datum: mitternachtLokal(2027, 8, 10) },
    ]);
    expect(d, "deux journees de travail ne sont pas « gleicher Tag »").toEqual([]);
  });

  it("A11 · SAIN · un jour NU reste lu tel quel — un jour n'est pas un instant, on ne le reparse pas", () => {
    const d = dubletten([
      { id: "a", ...LN, datum: "2027-08-10" },
      { id: "b", ...LN, datum: "2027-08-10" },
    ]);
    expect(d, "lib/dates.js, 11.08 : reparser « 2027-08-10 » le decalerait d'un fuseau")
      .toHaveLength(1);
    expect(dubletten([
      { id: "a", ...LN, datum: "2027-08-09" },
      { id: "b", ...LN, datum: "2027-08-10" },
    ])).toEqual([]);
  });

  it("A12 · REPARE — un `gueltigBis` horodate a minuit local n'est plus echu le jour meme", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: mitternachtLokal(2027, 3, 2) }],
      heute: new Date(2027, 2, 2, 12, 0, 0),
    });
    expect(v.zeilen[0].zustand, "valable JUSQU'AU 02.03 : le 02.03 il est encore valable")
      .toBe("vorhanden");
  });

  it("A12 · REPARE — un `gueltigBis` porte par un objet Date s'echoit, au lieu de ne jamais expirer", () => {
    const v = vollstaendigkeit({
      baustelle: "P-KL",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: new Date(2027, 2, 1) }],
      heute: new Date(2027, 2, 2, 12, 0, 0),
    });
    expect(v.zeilen[0].zustand, "la coupe a 10 caracteres rendait « Mon Mar 0 », plus grand que tout jour ISO")
      .toBe("abgelaufen");
    expect(v.vollstaendig).toBe(false);
  });

  it("KETTE · aucune lecture de jour ne passe plus par une coupe brute a 10 caracteres", () => {
    expect(QUAL_SRC, "le jour se demande a `tagLokal`, jamais a String(x).slice(0, 10)")
      .not.toMatch(/const tag = \(d\) => String/);
    expect(QUAL_SRC, "`tagLokal` delegue a l'autorite isoDay de lib/dates.js")
      .toMatch(/tagLokal[\s\S]{0,400}isoDay/);
  });
});
