// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — « ABGERECHNET ALS », À L'ÉCRAN ET DANS LA PIÈCE
//  (profil einsatzleiter, preuves n°3 et n°4 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE :
//   ① l'écran DIT la règle avant de produire la pièce : « In dieser Abteilung
//     zählt ausschließlich der Mitarbeiter, der in der Spalte „Abgerechnet
//     als" steht. » — et cette ligne ne paraît QUE pour l'Einsatzleitung ;
//   ② « 📄 Als PDF herunterladen » sur un jour du cahier dépose vraiment un
//     fichier, nommé `Josan_Dokumentation_Einsatzleitung_Tag_<jour>.pdf`, qui
//     commence par « %PDF » ; dans son texte : la colonne « Abgerechnet als »,
//     le marqueur « [nur gemeldet — nicht abgerechnet] », et AUCUN nom de
//     Mitarbeiter dans la partie Verlauf qui ne soit pas un nom abgerechnet.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · DokumentationBereich.jsx : la ligne de règle est rendue sous condition
//     `abteilungId === "einsatzleitung"` — d'où la mesure ① en deux temps
//     (elle est là sous Einsatzleitung, elle disparaît sous Bestätigungen).
//   · logic.js l.155 : `{ id:"einsatzleitung", label:"Einsatzleitung",
//     ikone:"🧭", domaenen:["plan","planung","einsatzsteuerung"],
//     profile:["einsatzleiter"] }` ; le profil voit aussi « ✅ Bestätigungen »
//     et « 🏗 Durchführung » (ABTEILUNGEN l.157-161), l'Einsatzleitung en
//     tête — c'est donc elle qui est choisie d'emblée.
//   · logic.js#einsatzZeilen l.383 : n'entrent dans le tableau QUE les
//     Schichten qui portent réellement un « ab » ; `nurGemeldet` nomme ceux
//     qui, sur la période, ne paraissent QUE comme gemeldet ; `MASKE_TEXT`
//     l.412 = « [nur gemeldet — nicht abgerechnet] ».
//   · logic.js#dokumentBauen l.507-512 : quand au moins un nom est masqué, la
//     pièce porte le paragraphe « Anordnung vom 11.09.2026: … N Name(n) … sind
//     im Verlauf durch „[nur gemeldet — nicht abgerechnet]“ ersetzt. » Ce
//     paragraphe CONTIENT donc déjà le marqueur : une occurrence prouve que la
//     règle est ÉNONCÉE, deux prouvent qu'un nom a vraiment été remplacé. La
//     recette compte les deux et ne confond pas les deux.
//   · logic.js#dokuDateiname l.238 et repository.js#einsatzleitung l.78 (le
//     titre de section et l'avertissement « Erfasste Schichten im Zeitraum: N
//     — davon ohne Eintrag in „Abgerechnet als“ … »).
//   · DEUX TYPOGRAPHIES POUR UNE SEULE RÈGLE (constat, pas correctif) :
//     l'écran ferme par un guillemet droit (`„Abgerechnet als"`), la pièce par
//     un guillemet courbe (`„Abgerechnet als“`). Les comparaisons passent par
//     `ohneAnfuehrung`.
//
//  LE JOUR SE CHERCHE, IL NE SE DEVINE PAS. Au relevé du monde du 11.09
//  (WELT-VOLL-DUMP.json, les trois `plan:week:*` du cahier : 420 cellules,
//  162 avec un « gemeldet », ZÉRO avec un « abgerechnet »), aucune Schicht ne
//  portait encore de remplacement. La recette balaie donc les quatorze jours
//  du cahier par l'APERÇU (qui compte les lignes de la section sans rien
//  écrire) et retient le premier jour dont le tableau « Abgerechnet als »
//  porte au moins une ligne ; à défaut, le jour le plus chargé en Vorgänge.
//  Dans ce second cas, le nom abgerechnet ne peut pas être prouvé (il n'en
//  existe aucun) et l'assertion devient SANS MESURE, nommée — jamais un vert
//  fabriqué ; les deux autres moitiés de la preuve (le marqueur, et aucun nom
//  de « seulement gemeldet » dans la pièce) restent, elles, mesurables.
//  `JOSAN_V10_DOK_TAG=2026-10-01` impose un jour et saute le balayage.
//
//  CE QU'ELLE ÉCRIT DANS LE MONDE : rien du métier. Le bouton PDF appelle
//  `erstellen` (repository.js l.552), qui journalise « Dokumentation erstellt »
//  dans le domaine `dokumentation` — c'est la trace de l'acte, voulue par le
//  module, et le seul effet de cette recette.
//
//  Se joue sous profil-vt2609-einsatzleiter, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --filtre rz-dok-einsatzleiter
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen,
  abteilungWaehlen, zeitraumWaehlen, datumSetzen, inhaltAnzeigen,
  fangeDownload, ablage, pdfLesen, pdfItems, klick,
  KAMPAGNE_TAGE, MA_NAMEN, DATENSATZ, dateinameFuer, enthaelt, ohneAnfuehrung, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Einsatzleitung";
const TAG_VORGABE = process.env.JOSAN_V10_DOK_TAG || "";
/** Combien de jours au plus sont ouverts en aperçu avant de trancher. Chaque
 *  aperçu relit TOUTES les semaines du plan : huit suffisent à traverser la
 *  phase de perturbation, et le lauf ne s'étire pas sur vingt minutes. */
const MAX_TAGE = Number(process.env.JOSAN_V10_DOK_MAX_TAGE || 8);

/** L'ordre du balayage : la phase « PERTURBER » du cahier d'abord (c'est là
 *  que le Drehbuch fait bouger les équipes — Tausch accepté, Ersatzplanung),
 *  le reste ensuite. Les bornes viennent de `DATENSATZ.phasen`, jamais d'une
 *  date écrite à la main. */
function kandidatenOrdnen(tage) {
  const phasen = (DATENSATZ && DATENSATZ.phasen) || [];
  const stoerung = phasen.find((p) => /PERTURB/i.test(String(p && p.name))) || phasen[1] || null;
  if (!stoerung) return [...tage];
  const drin = tage.filter((t) => t >= stoerung.von && t <= stoerung.bis);
  return [...drin, ...tage.filter((t) => !drin.includes(t))];
}

const zahlAus = (s) => { const m = /(-?\d+)/.exec(String(s || "")); return m ? Number(m[1]) : null; };

/** Les noms du monde qui paraissent dans une tranche d'items du PDF. */
const namenIn = (items, von, bis) => {
  const txt = items.slice(Math.max(0, von), bis < 0 ? items.length : bis).join(" ");
  return MA_NAMEN.filter((n) => txt.includes(n));
};

/** L'index du premier item qui contient `mot` (guillemets normalisés). */
const itemIndex = (items, mot) => items.findIndex((s) => enthaelt(s, mot));

export const probe = {
  nom: "rz-dok-einsatzleiter",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuves 3 et 4 : la règle « Abgerechnet als » à l'écran, puis dans le PDF",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const nav = await zumDokumentation(page, o);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuEintrag} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;

    const schirm = await schirmLesen(page);
    o.mesure("schirm", schirm);
    if (!schirm) { o.ok(false, "la section 📘 de la Dokumentation est rendue"); return; }
    const libelles = (schirm.abteilungen || []).map((x) => x.text);
    o.mesure("abteilungen_angeboten", libelles);
    o.ok(libelles.includes(WORTE.abtEinsatz), `« ${WORTE.abtEinsatz} » est offerte au profil (lu : ${JSON.stringify(libelles)})`);
    o.ok(schirm.abteilungGewaehlt === WORTE.abtEinsatz,
      `l'Einsatzleitung est choisie d'emblée (lu : « ${schirm.abteilungGewaehlt} »)`);

    // ---------- ① la règle se lit AVANT de produire la pièce ----------
    const regelDa = (schirm.hinweise || []).some((h) => enthaelt(h, WORTE.regelEinsatzSchirm));
    o.mesure("hinweise_einsatzleitung", schirm.hinweise);
    o.ok(regelDa,
      `l'écran porte la règle « ${WORTE.regelEinsatzSchirm} » (lu : ${JSON.stringify(schirm.hinweise)})`);

    // …et elle appartient à CETTE Abteilung : sous une autre, elle disparaît.
    if (libelles.includes(WORTE.abtBestaetigung)) {
      await abteilungWaehlen(page, WORTE.abtBestaetigung);
      await warten(600);
      const andere = await schirmLesen(page);
      const regelNochDa = (andere.hinweise || []).some((h) => enthaelt(h, WORTE.regelEinsatzSchirm));
      o.mesure("hinweise_bestaetigungen", andere.hinweise);
      o.ok(!regelNochDa,
        `la règle ne paraît QUE pour l'Einsatzleitung — sous « ${WORTE.abtBestaetigung} » elle n'est plus là`);
      await abteilungWaehlen(page, WORTE.abtEinsatz);
      await warten(600);
    } else {
      o.ohneMessung(`« ${WORTE.abtBestaetigung} » n'est pas offerte à ce profil : l'exclusivité de la règle n'a pas pu être mesurée`);
    }

    // ---------- ② le jour du monde : celui qui porte un « abgerechnet als » ----------
    await zeitraumWaehlen(page, "Tag");
    const kandidaten = TAG_VORGABE ? [TAG_VORGABE] : kandidatenOrdnen(KAMPAGNE_TAGE).slice(0, MAX_TAGE);
    o.mesure("kandidaten", kandidaten);
    const balayage = [];
    let gewaehlt = null;
    for (const tag of kandidaten) {
      if (!(await datumSetzen(page, tag))) { balayage.push({ tag, fehler: "champ Datum introuvable" }); continue; }
      const vor = await inhaltAnzeigen(page, { sekunden: 90 });
      if (!vor.ok) { balayage.push({ tag, fehler: vor.grund }); continue; }
      const v = vor.vorschau;
      const sec = (v.abschnitte || []).find((s) => enthaelt(s.titel, WORTE.abschnittEinsatz))
        || (v.abschnitte || [])[0] || null;
      const zeilen = sec ? zahlAus(sec.chip) : null;
      const vorgaenge = zahlAus(((v.kopfChips || []).find((c) => enthaelt(c.text, WORTE.vorgaenge)) || {}).text);
      balayage.push({ tag, abschnitt: sec && sec.titel, zeilen, vorgaenge, dauer_s: vor.dauer_s });
      if (zeilen && zeilen > 0) { gewaehlt = { tag, zeilen, vorgaenge, wie: "une Schicht porte un « Abgerechnet als »" }; break; }
    }
    o.mesure("tagesbalayage", balayage);
    if (!gewaehlt) {
      const mitVorgaengen = balayage.filter((b) => b.vorgaenge != null)
        .sort((x, y) => (y.vorgaenge || 0) - (x.vorgaenge || 0))[0];
      if (!mitVorgaengen) { o.ok(false, `aucun des ${kandidaten.length} jours du cahier n'a rendu d'aperçu — la pièce ne peut pas être produite`); return; }
      gewaehlt = { tag: mitVorgaengen.tag, zeilen: mitVorgaengen.zeilen || 0, vorgaenge: mitVorgaengen.vorgaenge,
        wie: "aucune Schicht du cahier ne porte de « Abgerechnet als » : jour le plus chargé en Vorgänge" };
    }
    o.mesure("tag_gewaehlt", gewaehlt);

    await datumSetzen(page, gewaehlt.tag);
    await warten(600);
    const kopf = await schirmLesen(page);
    const erwarteterName = dateinameFuer("Einsatzleitung", "Tag", gewaehlt.tag);
    o.mesure("dateiname_am_schirm", kopf && kopf.dateiname);
    o.ok(!!kopf && kopf.dateiname === erwarteterName,
      `l'écran annonce « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} »)`);

    // ---------- le téléchargement, capturé par CDP ----------
    const ordner = ablage("einsatzleiter");
    const fang = await fangeDownload(page, o, {
      ordner, mindestens: 1, sekunden: 150,
      tun: () => klick(page, WORTE.pdf, { tag: "button" }),
    });
    o.mesure("download", fang);
    o.ok(fang.ok, `« 📄 ${WORTE.pdf} » dépose un fichier dans ${ordner}`
      + `${fang.ok ? ` en ${fang.dauer_s}s` : " — " + fang.grund + " · toasts : " + JSON.stringify(fang.toasts)}`);
    if (!fang.ok) return;

    const datei = fang.dateien[0];
    o.ok(fang.dateien.length === 1, `un seul fichier est tombé (lu : ${JSON.stringify(fang.dateien.map((d) => d.name))})`);
    o.ok(datei.name === erwarteterName,
      `le fichier déposé porte le nom promis : « ${erwarteterName} » (lu : « ${datei.name} »)`);

    const lu = await pdfLesen(`${ordner}/${datei.name}`);
    o.mesure("pdf", { groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl || 0, fehler: lu.fehler,
      textAnfang: String(lu.text || "").slice(0, 400) });
    o.ok(lu.kopf.slice(0, 4) === "%PDF", `le fichier est un vrai PDF (en-tête lu : « ${lu.kopf} », ${datei.groesse} octets)`);
    if (lu.fehler) { o.ok(false, `le texte du PDF se lit (pdfjs) — ${lu.fehler}`); return; }

    const items = pdfItems(lu).map((s) => String(s).replace(/\s+/g, " ").trim());
    const texte = ohneAnfuehrung(lu.text);
    o.ok(enthaelt(texte, WORTE.abschnittEinsatz),
      `la pièce porte la section « ${WORTE.abschnittEinsatz} »`);
    o.ok(enthaelt(texte, WORTE.spalteAbgerechnet),
      `la colonne « ${WORTE.spalteAbgerechnet} » est dans la pièce`);
    o.ok(enthaelt(texte, WORTE.kpiVorgaenge), `la pièce porte le KPI « ${WORTE.kpiVorgaenge} »`);

    // ---- le marqueur : énoncé de la règle, et remplacement réel ----
    const markeRe = new RegExp(WORTE.maske.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    const markeAnzahl = (String(lu.text).match(markeRe) || []).length;
    const anordnungDa = enthaelt(texte, WORTE.anordnungAnfang);
    o.mesure("maske", { anzahl: markeAnzahl, anordnung_paragraph: anordnungDa });
    if (anordnungDa) {
      o.ok(markeAnzahl >= 1,
        `le marqueur « ${WORTE.maske} » est dans la pièce (occurrences : ${markeAnzahl} ; une seule = la règle est énoncée, deux et plus = un nom a vraiment été remplacé dans le Verlauf)`);
    } else {
      o.ohneMessung("la pièce ne porte pas le paragraphe « Anordnung vom 11.09.2026 » : aucun nom n'était à masquer"
        + " sur ce jour, le marqueur n'a donc rien à couvrir (logic.js l.507 : le paragraphe n'est écrit que si"
        + " au moins un nom est seulement gemeldet).");
    }

    // ---- les noms : ceux du tableau, ceux du Verlauf ----
    const iSchichten = itemIndex(items, WORTE.abschnittEinsatz);
    const iVerlauf = itemIndex(items, WORTE.abschnittVerlauf);
    const namenSchichten = iSchichten >= 0 ? namenIn(items, iSchichten, iVerlauf >= 0 ? iVerlauf : -1) : [];
    const namenVerlauf = iVerlauf >= 0 ? namenIn(items, iVerlauf, -1) : [];
    const namenGesamt = MA_NAMEN.filter((n) => String(lu.text).includes(n));
    o.mesure("namen", { im_tableau: namenSchichten, im_verlauf: namenVerlauf, im_ganzen_dokument: namenGesamt,
      index_schichten: iSchichten, index_verlauf: iVerlauf });

    if (gewaehlt.zeilen > 0) {
      o.ok(namenSchichten.length > 0,
        `le nom « abgerechnet als » est dans le tableau des Schichten (lu : ${JSON.stringify(namenSchichten)})`);
    } else {
      o.ohneMessung("aucune Schicht du cahier ne porte de « Abgerechnet als » (relevé du monde du 11.09 : 420 cellules,"
        + " 162 gemeldet, 0 abgerechnet) : le nom abgerechnet ne peut pas être prouvé ici. Ce qui SE prouve, juste"
        + " en dessous : aucun nom de « seulement gemeldet » ne paraît dans la pièce.");
    }

    const verbotene = namenVerlauf.filter((n) => !namenSchichten.includes(n));
    o.ok(verbotene.length === 0,
      `aucun nom qui n'est pas « abgerechnet als » ne paraît dans le Verlauf de la pièce`
      + ` (intrus : ${JSON.stringify(verbotene)} — la règle ne masque JAMAIS la colonne « Wer » de l'acteur, logic.js l.330 :`
      + ` un intrus ici est soit un remplacé mal masqué, soit un Mitarbeiter qui a agi lui-même dans ce domaine)`);
    const ausserhalb = namenGesamt.filter((n) => !namenSchichten.includes(n));
    o.mesure("namen_ausserhalb_des_tableaus", ausserhalb);
  },
};
