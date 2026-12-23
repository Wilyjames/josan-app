// ============================================================
//  QM3 · 01.10.2026 — LA LAGE DU QUALITÄTSMANAGEMENT : CE QU'IL A À FAIRE,
//  RANGÉ DANS LES SIX ESPACES DE SON CONCEPT.
//
//  POURQUOI CE FICHIER EXISTE. Proprietaire, le 01.10 : « Il manque un module dans
//  ce profil qui guide le Qualitätsmanager à avoir un Übersicht general de tt
//  ce qu il a a faire… il doit avoir en quelque sorte un QM assistant qui le
//  guide dans son analyse. » Mesuré le même jour : le profil ouvrait l'app sur
//  le Baustellen-Postfach, qui montre des documents de LN ; la file de
//  décision produisait SEIZE faits pour lui et il n'avait aucune porte pour en
//  voir un seul ; et il était le seul profil chargé de faits sans Kompass.
//
//  CE QUE CE FICHIER NE FAIT PAS, ET C'EST L'ESSENTIEL. Il ne calcule rien, il
//  ne juge rien, il n'ouvre aucune source. Il RANGE ce que la file unique dit
//  déjà, dans les six espaces que le §8 du concept nomme. Un second juge
//  diverge du premier au premier correctif, et la maison l'a payé assez
//  souvent pour qu'on ne recommence pas.
//
//  LA CLEF DE RANGEMENT EST FERMÉE, ET SON RESTE EST VISIBLE. Chaque règle de
//  `ENTSCHEIDUNG_REGELN` est nommée dans un espace, ou elle tombe dans le
//  septième tas, `ausserhalb`, qui se MONTRE. Une règle neuve que personne
//  n'aurait rangée s'y verrait le jour même, au lieu de disparaître dans un
//  total. C'est la seule façon qu'un rangement ne mente pas.
//
//  UN INCONNU N'EST PAS UN ZÉRO. Un fait « nicht gemessen » reste marqué comme
//  tel et il ne compte pas comme une tâche ouverte : il compte comme une
//  source qui n'a pas répondu, et l'espace le dit avec ses mots.
// ============================================================
import { entscheidungenFuer, entscheidungenFuerOhneVeroeffentlichung, ENTSCHEIDUNG_REGELN, zielFuer, regelVon, regelkreisLesen } from "../../lib/entscheidungen.js";
import { ansichtenVon } from "../../lib/roles.js";
import { zustandFehltNoch } from "../zwillingZustand/zustand.js";

/** Les six espaces fonctionnels du §8 du concept, dans son ordre, avec les
 *  Aufgaben du §2 qu'ils servent. Les libellés sont ceux du concept. */
export const QM_RAEUME = Object.freeze([
  {
    code: "einsatzbereitschaft",
    wort: "Einsatzbereitschaft",
    satz: "Nächste Schichten und dokumentierte Voraussetzungen, die noch offen sind.",
    aufgaben: [2],
    regeln: ["einweisung_fehlt", "schicht_unbestaetigt", "schicht_problem",
      "material_nicht_bereit", "unterkunft_fehlt"],
  },
  {
    code: "kontrollen",
    wort: "Baustellenkontrollen",
    satz: "Geplante Besuche, vorbereitete Mappen, Berichte, Feststellungen und ausstehende Unterschriften.",
    aufgaben: [3],
    regeln: ["kontrolle_offen"],
  },
  {
    code: "abweichungen",
    wort: "Abweichungen und Maßnahmen",
    satz: "Abweichungen, Maßnahmen, Verantwortliche, Fristen, Nachweise und Annahmen.",
    aufgaben: [4, 5],
    regeln: ["nk_bewertung_offen", "nk_wirksamkeit_offen", "nk_frist_ueberschritten"],   // QCM E4
  },
  {
    code: "qualifikationen",
    wort: "Qualifikationen und Entwicklung",
    satz: "Prüfungen, Freigaben, Fristen, Nachunterweisungen und dokumentierte Begleitungen.",
    aufgaben: [2],
    regeln: ["ma_nicht_planbar", "nachweis_laeuft_ab", "pflicht_vor_einsatz"],
  },
  {
    code: "audits",
    wort: "Audits und Wirksamkeit",
    satz: "Gezielte Prüfungen, Abdeckung, Wiederholungen, Wirksamkeit und Punkte für die Managementbewertung.",
    aufgaben: [6, 8],
    regeln: ["ln_fehlt", "ln_abgelehnt", "ln_unterschrift_fehlt", "ln_scan_ohne_zuordnung",
      "ln_freigabe_ohne_empfaenger", "ln_ruecklauf_zu_pruefen", "ln_korrektur_angefordert",
      "ln_zuordnung_abweichung", "bericht_kritisch"],
  },
  {
    code: "datenqualitaet",
    wort: "Datenqualität",
    satz: "Fehlende, widersprüchliche oder veraltete Daten; betroffene Module; zu prüfende Korrekturen.",
    aufgaben: [9],
    // 01.10.2026 — CET ESPACE NE SE REMPLIT PAS D UNE REGLE, et c est voulu :
    // sa matière est ce que les sources TAISENT. Il prend donc les faits que
    // la file marque « nicht gemessen », qui sont exactement les sources qui
    // n'ont pas répondu — l'Aufgabe 9 mot pour mot, « sans confusion entre
    // absence d'information et valeur nulle ».
    regeln: [],
    nimmtStumme: true,
  },
]);

const text = (v) => String(v == null ? "" : v).trim();

// R3.3 — DES CAS, PAS DES LIGNES (Wortlaut 294, la regle de
//  `zaehlerFuerMenue`). Une source qui ne rend qu'un COMPTE
//  (`bestaetigungOffen: 7`) fait UNE entree `anzahl: 7` : compter les entrees
//  ecrivait « 1 offen » la ou le menu disait 7.
const faelle = (fakten) => fakten.reduce(
  (n, e) => n + (Number.isFinite(e.anzahl) && e.anzahl > 0 ? e.anzahl : 1), 0);

/** A2-TERRAIN 1223 (n° 58, avec SRV2) — UN NACHWEIS QUI MANQUE À UNE SCHICHT EST UN CAS, PAS DEUX. `pflicht_vor_einsatz` (rot) et
 *  `nachweis_laeuft_ab` (orange) nomment la même personne, le même Nachweis et le même premier jour : le rot reste, il porte la phrase
 *  et la Frist de l'autre (`zusammen`), le total le compte une fois. À L'AFFICHAGE SEULEMENT : la file sert aussi d'autres profils et
 *  n'est pas touchée. Un champ qui manque, une Schicht différente : rien n'est réuni. */
const nachweisKey = (e) => { const o = Array.isArray(e.objekte) ? e.objekte[0] : null, teile = [e.person, typeof o === "string" ? o : o && (o.titel || o.title || o.name), text(e.tag).slice(0, 10)].map(text); return teile.every(Boolean) ? teile.join("|") : ""; };
export function nachweisZusammen(fakten) {
  const zwei = new Map();
  for (const e of fakten) { const k = e.regel === "nachweis_laeuft_ab" && !e.nichtGemessen ? nachweisKey(e) : ""; if (k && !zwei.has(k)) zwei.set(k, e); }
  const weg = new Set(), aus = fakten.map((e) => {
    const x = e.regel === "pflicht_vor_einsatz" && !e.nichtGemessen ? zwei.get(nachweisKey(e)) : null;
    if (!x || weg.has(x)) return e;
    weg.add(x);
    return { ...e, frist: [e.frist, x.frist].filter(Boolean).sort((a, b) => text(a).localeCompare(text(b)))[0] ?? null, grund: e.grund || x.grund, zusammen: [x] };
  });
  return weg.size ? aus.filter((e) => !weg.has(e)) : fakten;
}

/** L'index règle → espace, construit UNE fois à partir de la table ci-dessus.
 *  Une règle nommée dans deux espaces serait un fait compté deux fois : la
 *  construction le refuse, bruyamment, au chargement du module. */
const RAUM_JE_REGEL = (() => {
  const index = new Map();
  for (const r of QM_RAEUME) {
    for (const regel of r.regeln) {
      if (index.has(regel)) {
        throw new Error(`qmLage: la règle « ${regel} » est rangée deux fois `
          + `(${index.get(regel)} et ${r.code}) — un fait compterait double.`);
      }
      index.set(regel, r.code);
    }
  }
  return index;
})();

/** Les règles qu'aucun espace ne nomme. Elle se CALCULE, elle ne se recopie
 *  pas : une règle neuve y entre toute seule, et l'écran la montre. */
export function qmUngeordneteRegeln() {
  return ENTSCHEIDUNG_REGELN
    .map((r) => r.regel)
    .filter((regel) => !RAUM_JE_REGEL.has(regel));
}

// ============================================================
//  07.10.2026 · Q2 — LES TROIS PHASES DU CHANTIER.
//
//  ORDRE DE PROPRIETAIRE : « Pour le controle qualité son profil devrait etre
//  orienté en trois phase...preparation avant le baustelle ..le travail fait
//  pendant le baustelle et ce qui vient apres le baustelle. »
//
//  RIEN N EST INVENTÉ ICI, ET C EST TOUT L INTÉRÊT. La maison connaît déjà
//  ces trois couches, et elle les connaît depuis la provenance :
//  `HERKUNFT_SCHICHTEN = ["plan", "befund", "beleg"]` (lib/herkunft.js), et
//  CHAQUE règle de la file unique porte la sienne dans son champ `schicht`.
//  « plan » est ce qui est prévu, « befund » ce qui est constaté, « beleg »
//  ce qui se prouve. Ce sont mot pour mot l avant, le pendant et l après du
//  chantier. La phase se lit donc sur le FAIT, par sa règle, et non sur
//  l espace : un même espace porte des faits de deux phases, ce qui est
//  fidèle au travail réel — « Abweichungen und Maßnahmen » contient un écart
//  constaté sur place ET la preuve de sa correction, qui vient après.
//
//  CE QUE LE DÉCOUPAGE NE FAIT PAS. Il ne range pas les six espaces du §8 :
//  ils restent entiers, au même endroit, et `raeume` ne change pas d une
//  ligne. Les phases sont une SECONDE lecture des mêmes faits, jamais un
//  second comptage — `offen` reste la somme des espaces, et la somme des
//  phases lui est égale, ce que le banc vérifie.
//
//  UNE RÈGLE SANS COUCHE NE SE DEVINE PAS. Si `schicht` manque, le fait entre
//  dans `ohnePhase` et l écran le montre à part. Deviner « plan » par défaut
//  rangerait un inconnu parmi les faits mesurés, et ce serait la faute que
//  cette maison traque depuis le n°450.
// ============================================================
/** Les trois phases, dans l ordre du chantier. Les codes sont ceux de la
 *  provenance (`HERKUNFT_SCHICHTEN`) : une seule autorité pour les deux. */
export const QM_PHASEN = Object.freeze([
  {
    code: "plan", wort: "Vor der Baustelle",
    satz: "Was noch vermeidbar ist: Qualifikationen zum geplanten Tag, Unterweisung, Sicherungsplan, Material, freigegebene Vorlage.",
  },
  {
    code: "befund", wort: "Auf der Baustelle",
    satz: "Was sich nur vor Ort feststellen lässt und sich nachher nicht rekonstruieren lässt: Kontrolle, Feststellung, Abweichung.",
  },
  {
    code: "beleg", wort: "Nach der Baustelle",
    satz: "Was vor einem Dritten bestehen muss: Leistungsnachweis, Unterschrift, Wirksamkeit, Nachweis-Paket, Bericht.",
  },
]);

/** La phase d un fait, lue chez le PRODUCTEUR de la règle. `null` quand la
 *  règle n en nomme pas : un inconnu ne se range pas par défaut. */
export function phaseVonRegel(regel) {
  const r = regelVon(text(regel));
  const s = text(r && r.schicht).toLowerCase();
  return QM_PHASEN.some((p) => p.code === s) ? s : null;
}

/** La Lage du Qualitätsmanagement.
 *
 *  `welt` est le MÊME monde que celui de la file de décision : aucune source
 *  n'est relue ici. `null` quand il n'a pas été lu — l'écran écrit alors
 *  « nicht gemessen » et jamais « rien à faire ».
 *
 *  @returns {{raeume: Array, ausserhalb: Array, ungeordnet: string[],
 *             offen: number, stumm: number}|null}
 */
export function qmLage(welt, { profil = "qm" } = {}) {
  if (!welt || typeof welt !== "object") return null;
  const prof = text(profil) || "qm";
  const file = entscheidungenFuer(prof, welt);
  // A2-TERRAIN 1223 — MESURÉ ICI, PAS ENCORE REVENU DU SERVEUR. Sous la file unique, l'écran écrivait « Gelesen: … nichts offen »
  //  avec une Abweichung à évaluer dans les données. Une règle que la file ne porte pas encore prend les faits mesurés par ce
  //  navigateur, le temps de l'aller-retour (`zustandFehltNoch`) ; une règle déjà servie n'est jamais complétée ni doublée.
  const schonDa = new Set(file.map((e) => e.regel));
  const alle = nachweisZusammen([...file, ...entscheidungenFuerOhneVeroeffentlichung(prof, welt).filter((e) => !e.nichtGemessen && !schonDa.has(e.regel) && zustandFehltNoch([e.id]))]);
  // La MEME source de verite que la file : la vue d'arrivee de la regle pour
  // ce profil, et la liste de vues que la matrice lui donne. Rien n'est
  // recopie ici.
  const erreichbar = new Set(ansichtenVon(prof));

  const parRaum = new Map(QM_RAEUME.map((r) => [r.code, []]));
  const stumme = [];
  const ausserhalb = [];

  for (const e of alle) {
    if (e.nichtGemessen) { stumme.push(e); continue; }
    const code = RAUM_JE_REGEL.get(e.regel);
    if (code) parRaum.get(code).push(e);
    else ausserhalb.push(e);
  }

  // A2-TERRAIN 1223 — UN FAIT MESURÉ QUI VA À UN AUTRE N'EST PAS « RIEN ». Le catalogue du Zwilling donne des règles
  //  (Nachweis, Einweisung …) à d'autres profils ; la file de la QM ne les porte plus, et l'écran écrivait « Gelesen:
  //  … nichts offen » avec un Schein expiré planifié. `regelkreisLesen` dit par règle : à ce profil ? mesurée ? combien ?
  const lesung = regelkreisLesen(prof, QM_RAEUME.flatMap((r) => r.regeln), welt);
  const hier = new Set(alle.flatMap((e) => [e.regel, ...(e.zusammen || []).map((x) => x.regel)]));   // la file la lui montre : elle n'est plus « chez un autre »
  const beiAnderen = (regeln) => regeln.reduce((n, g) => n + (!hier.has(g) && lesung[g] && !lesung[g].gibt && lesung[g].faelle ? lesung[g].faelle : 0), 0);

  const raeume = QM_RAEUME.map((r) => {
    const fakten = parRaum.get(r.code) || [];
    // L'espace de la qualité des données prend les sources muettes : elles
    // SONT sa matière, et non un défaut de mesure de l'écran.
    const stummeHier = r.nimmtStumme ? stumme : [];
    // 01.10.2026 · QM3 — MESURÉ À L'ÉCRAN, ET CORRIGÉ LE JOUR MÊME.
    //  « Baustellenkontrollen » affichait zéro et la phrase « Gelesen: in
    //  diesem Raum steht nichts offen. » alors que sa SEULE règle,
    //  `kontrolle_offen`, n'avait pas été mesurée : la phrase affirmait une
    //  lecture qui n'avait pas eu lieu. Chaque espace sait donc désormais
    //  lesquelles de SES PROPRES sources se sont tues. Elles restent comptées
    //  une seule fois dans `offen` — elles n'y entrent pas du tout.
    const eigeneStumme = stumme.filter((e) => RAUM_JE_REGEL.get(e.regel) === r.code);
    // 01.10.2026 · QM3 — UN ESPACE SANS AUCUNE SOURCE VISIBLE PAR CE PROFIL
    //  NE DIT PAS « rien n'est ouvert ». Mesuré le 01.10 : pour le
    //  Qualitätsmanager, les trois règles de « Qualifikationen » et la seule
    //  de « Baustellenkontrollen » visent la vue `dokumente`, qui n'est pas
    //  dans sa liste ; la file les lui retire donc TOUTES, et ces deux espaces
    //  du §8 du concept restaient vides quoi qu'il arrive. Un écran qui
    //  afficherait là « rien n'est ouvert » dirait du droit qu'il est du
    //  calme. L'écran le nomme ; QUI A LE DROIT RESTE À PROPRIETAIRE.
    const quellen = r.regeln.filter((regel) => erreichbar.has(zielFuer(regel, prof)));
    return {
      code: r.code, wort: r.wort, satz: r.satz, aufgaben: r.aufgaben,
      fakten,
      stumm: stummeHier,
      eigeneStumme,
      // Les règles de cet espace que la file peut encore montrer a CE profil.
      // Vide : l'espace est hors de sa portée, ce qui n'est pas un zéro.
      quellen,
      ohneQuelle: quellen.length === 0 && !r.nimmtStumme,
      nimmtStumme: !!r.nimmtStumme,
      // Le compte des faits OUVERTS. Un inconnu n'y entre pas : il a sa propre
      // ligne, parce qu'une source qui se tait n'est pas une tâche faite.
      offen: faelle(fakten),
      beiAnderen: beiAnderen(r.regeln),
      ungemessen: stummeHier.length,
    };
  });

  // ------------------------------------------------------------
  //  Q2 — LA SECONDE LECTURE : les MÊMES faits, rangés par le temps du
  //  chantier. On repart de `raeume` et non de `alle`, pour que les deux
  //  lectures ne puissent pas diverger : un fait qui n'est dans aucun espace
  //  n'est dans aucune phase non plus, et il reste dans `ausserhalb`, où il
  //  était déjà. Les sources muettes ne sont pas réparties : « non mesuré »
  //  n'a pas de phase, et lui en donner une le ferait passer pour une tâche.
  // ------------------------------------------------------------
  const ohnePhase = [];
  const phasen = QM_PHASEN.map((p) => {
    const inhalt = raeume
      .map((r) => ({
        code: r.code, wort: r.wort, aufgaben: r.aufgaben,
        fakten: r.fakten.filter((e) => phaseVonRegel(e.regel) === p.code),
      }))
      .filter((r) => r.fakten.length)
      .map((r) => ({ ...r, offen: faelle(r.fakten) }));
    const offen = inhalt.reduce((n, r) => n + r.offen, 0);
    return {
      code: p.code, wort: p.wort, satz: p.satz,
      raeume: inhalt,
      offen,
      beiAnderen: beiAnderen(QM_RAEUME.flatMap((r) => r.regeln).filter((g) => phaseVonRegel(g) === p.code)),
      // Le fait le plus grave de la phase, pour que l'écran montre QUOI et
      // non seulement COMBIEN. `schwere` vient de la règle, comme partout.
      dringend: inhalt.flatMap((r) => r.fakten)
        .find((e) => e.schwere === "rot") || inhalt.flatMap((r) => r.fakten)[0] || null,
    };
  });
  for (const r of raeume)
    for (const e of r.fakten)
      if (!phaseVonRegel(e.regel)) ohnePhase.push(e);

  return {
    raeume,
    phasen,
    // Les faits rangés dans un espace dont la règle ne nomme aucune couche.
    // Vide aujourd'hui : les trente-trois règles en portent toutes une. Si
    // une règle neuve arrivait sans la sienne, l'écran le dirait au lieu de
    // la ranger au hasard.
    ohnePhase,
    ausserhalb,
    ungeordnet: qmUngeordneteRegeln(),
    offen: raeume.reduce((n, r) => n + r.offen, 0),
    stumm: stumme.length,
  };
}
