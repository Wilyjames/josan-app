// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — L'ANNÉE VA CHERCHER DANS LES ARCHIVES
//  (profil kraftstoff, preuve n°5 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE : sur « Zeitraum = Jahr », l'aperçu du Kraftstoff porte
//  la pastille « N aus dem Archiv », et la pièce produite porte la Kennzahl
//  « Davon aus dem Archiv » — les deux nombres disent la MÊME chose.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · lib/verlauf.js : le journal VIF ne garde que les 500 dernières entrées,
//     le reste part aux archives. repository.js#verlaufFuer l.479 lit les DEUX
//     sources, dédoublonne par `id`, et compte ce qui vient de l'archive
//     (`ausArchiv`).
//   · DokumentationBereich.jsx : `{vorschau.ausArchiv > 0 && <span
//     className="kf-chip grau">{vorschau.ausArchiv} {tt("aus dem Archiv")}</span>}`
//     — la pastille N'EXISTE PAS quand le compte est nul.
//   · logic.js#dokumentBauen l.505 : `if (archiv > 0) kpis.push({ label:
//     "Davon aus dem Archiv", … })`, plus un paragraphe qui explique la
//     fenêtre des 500. Même condition, même nombre : c'est l'invariant que
//     cette recette mesure — la pastille et la Kennzahl vivent ou manquent
//     ENSEMBLE. Cet invariant se mesure dans les DEUX mondes, celui qui a des
//     archives et celui qui n'en a pas ; le nombre, lui, ne se prouve que si
//     l'archive porte quelque chose.
//   · logic.js l.166 : `{ id:"kraftstoff", label:"Kraftstoff", ikone:"⛽",
//     domaenen:["kraftstoff"], profile:["kraftstoff"] }` — une seule Abteilung
//     pour ce profil. repository.js l.151-186 : SEPT sections, dont
//     « Tankbelege » et « Lohnabzüge ».
//
//  CE QUE LE MONDE PORTAIT AU 11.09 (WELT-VOLL-DUMP.json, relevé de 09:40,
//  et c'est pourquoi la recette prévoit les deux cas) : le journal vif
//  portait 128 entrées du domaine « kraftstoff » sur ses 500 ; le journal
//  ARCHIVÉ (267 entrées) n'en portait AUCUNE — ses domaines étaient
//  verwaltung (109), lohn (60), bestaetigung (28), fuhrpark (24), unterkunft
//  (21), statistik (17), material (8). Si la campagne n'a pas fait tourner
//  davantage d'entrées d'ici au lauf, la pastille sera légitimement ABSENTE :
//  la recette rend alors SANS MESURE, en nommant le motif, et prouve quand
//  même l'invariant. Le témoin sous material (`rz-dok-material`, période
//  « Jahr ») joue le même mécanisme là où le monde porte des archives.
//
//  CE QU'ELLE ÉCRIT DANS LE MONDE : rien du métier. Le bouton PDF journalise
//  « Dokumentation erstellt » (repository.js l.552), comme prévu par le module.
//
//  Se joue sous profil-vt2609-kraftstoff, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-kraftstoff
//      --filtre rz-dok-kraftstoff
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen,
  zeitraumWaehlen, datumSetzen, inhaltAnzeigen, protokollSetzen,
  fangeDownload, ablage, pdfLesen, klick,
  KAMPAGNE_TAGE, KAMPAGNE_JAHR, dateinameFuer, enthaelt, ohneAnfuehrung, warten,
} from "./_rz-dok-gemeinsam.mjs";

// ============================================================
//  AUDIT DU 08.10.2026 (lot 1) · L'ORACLE SUIT LE TANKBUCH.
//
//  08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision
//  ⑦ du 12.09 font foi. Les attentes ci-dessus (11.09) lisaient le collecteur
//  d'avant le Buch : sept sections « Kraftstoff-Anfragen … Rückzahlungen »,
//  la Kennzahl « Davon aus dem Archiv » et le KPI « Vorgänge im Verlauf ».
//  Depuis le 12.09 le Kraftstoff a un Buch (repository.js BUECHER.kraftstoff,
//  buecher/kraftstoff.js#tankbuch). Ce qui est lu chez le producteur :
//   · les objets de la chronique : un par Mitarbeiter, puis « Nach Fahrzeug »
//     et « Nach Baustelle » (l.165-166, nés dès qu'il y a un Vorgang), puis
//     sur fait seulement « Direkte Tankbelege (ohne Anfrage) » et
//     « Papierkorb der Tankbelege » ;
//   · les Kennzahlen sont celles du métier (l.184 : Vorgänge, Beantragt, …) :
//     AUCUN KPI de journal dans la pièce, ni « Vorgänge im Verlauf », ni
//     « Davon aus dem Archiv » (rz-dok-luecke et rz-dok-senden-drei exigent la
//     même absence) ;
//   · l'archive se dit par une PHRASE de l'annexe, case Vorgangsprotokoll
//     cochée (buch.js l.217) : « N der Vorgänge stammen aus dem
//     Verlaufs-Archiv », sous la même condition que la pastille de l'écran
//     (`ausArchiv > 0 && mitVerlauf`, DokumentationBereich.jsx l.352).
//  L'invariant mesuré reste le même : l'écran et la pièce disent la même
//  chose de l'archive, et le même nombre.
// ============================================================
const BUCH_ABSCHNITTE = ["Nach Fahrzeug", "Nach Baustelle"];
const ARCHIV_SATZ = /(\d+)\s+der\s+Vorgänge\s+stammen\s+aus\s+dem\s+Verlaufs-\s*Archiv/i;

const ROLLE = "Kraftstoff";
const TAG = process.env.JOSAN_V10_DOK_TAG || KAMPAGNE_TAGE[0];
const zahlAus = (s) => { const m = /(-?\d+)/.exec(String(s || "")); return m ? Number(m[1]) : null; };

export const probe = {
  nom: "rz-dok-kraftstoff",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 5 : « Jahr » va chercher dans les archives du journal, à l'écran et dans la pièce"
    + " · oracle aligné le 08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision ⑦ du 12.09 font foi"
    + " (Tankbuch, aucun KPI de journal, l'archive par la phrase de l'annexe)",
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
    o.ok(libelles.length === 1 && libelles[0] === WORTE.abtKraftstoff,
      `le profil ne documente que « ${WORTE.abtKraftstoff} » (lu : ${JSON.stringify(libelles)})`);

    // ---------- la période « Jahr » ----------
    o.ok(await datumSetzen(page, TAG), `le jour du monde ${TAG} est posé (il fixe l'année ${KAMPAGNE_JAHR})`);
    o.ok(await zeitraumWaehlen(page, "Jahr"), "la période « Jahr » est choisie");
    await warten(700);
    const kopf = await schirmLesen(page);
    const erwarteterName = dateinameFuer("Kraftstoff", "Jahr", KAMPAGNE_JAHR);
    o.mesure("kopfzeile", { hinweise: kopf && kopf.hinweise, dateiname: kopf && kopf.dateiname });
    o.ok(!!kopf && kopf.dateiname === erwarteterName,
      `l'écran annonce « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} »)`);

    // AUDIT DU 08.10.2026 (lot 2) : les pastilles « N Vorgänge im Verlauf » et
    // « N aus dem Archiv » ne naissent que case « Vorgangsprotokoll » cochée
    // (décision ⑨ du 12.09, décochée à l'ouverture). La recette la coche,
    // comme l'homme qui veut voir le journal de l'année.
    o.ok(await protokollSetzen(page, true), `la case du Vorgangsprotokoll est cochée (sans elle, aucune pastille du journal)`);
    // Une année de journal et sept magasins : on lui laisse trois minutes.
    const vor = await inhaltAnzeigen(page, { sekunden: 200 });
    o.mesure("vorschau_jahr", vor);
    o.ok(vor.ok, `« 👁 ${WORTE.anzeigen} » monte l'aperçu de l'année${vor.ok ? ` en ${vor.dauer_s}s` : " — " + vor.grund}`);
    if (!vor.ok) return;

    const v = vor.vorschau;
    const titres = (v.abschnitte || []).map((s) => s.titel);
    o.mesure("abschnitte", v.abschnitte);
    // Audit lot 1 : les objets du Tankbuch, plus les sept sections d'avant.
    for (const attendu of BUCH_ABSCHNITTE) {
      o.ok(titres.some((t) => t === attendu), `l'objet « ${attendu} » du Tankbuch est dans l'aperçu (lu : ${JSON.stringify(titres)})`);
    }

    const chipArchiv = (v.kopfChips || []).find((c) => enthaelt(c.text, WORTE.ausArchiv));
    const chipVorgaenge = (v.kopfChips || []).find((c) => enthaelt(c.text, WORTE.vorgaenge));
    const nArchiv = chipArchiv ? zahlAus(chipArchiv.text) : null;
    o.mesure("kopfchips", (v.kopfChips || []).map((c) => c.text));
    o.mesure("aus_dem_archiv", nArchiv);
    o.ok(!!chipVorgaenge, `la pastille « N ${WORTE.vorgaenge} » est là (lu : ${JSON.stringify((v.kopfChips || []).map((c) => c.text))})`);
    if (chipArchiv) {
      o.ok(nArchiv !== null && nArchiv > 0,
        `la pastille « ${nArchiv} ${WORTE.ausArchiv} » dit combien de Vorgänge viennent du journal archivé`);
    } else {
      o.ohneMessung(`aucune pastille « ${WORTE.ausArchiv} » sur l'année ${KAMPAGNE_JAHR} : le journal archivé ne porte`
        + " aucun Vorgang du domaine « kraftstoff » (au relevé du 11.09 il n'en portait aucun non plus ; le journal vif,"
        + " lui, en portait 128 sur ses 500). Le nombre ne peut pas être prouvé ; l'invariant pastille ⇔ Kennzahl,"
        + " lui, est mesuré juste en dessous.");
    }

    // ---------- la pièce ----------
    const ordner = ablage("kraftstoff");
    const fang = await fangeDownload(page, o, {
      ordner, mindestens: 1, sekunden: 200,
      tun: () => klick(page, WORTE.pdf, { tag: "button" }),
    });
    o.mesure("download", fang);
    o.ok(fang.ok, `« 📄 ${WORTE.pdf} » dépose un fichier${fang.ok ? ` en ${fang.dauer_s}s` : " — " + fang.grund + " · toasts : " + JSON.stringify(fang.toasts)}`);
    if (!fang.ok) return;
    const datei = fang.dateien[0];
    o.ok(datei.name === erwarteterName, `le fichier porte le nom promis « ${erwarteterName} » (lu : « ${datei.name} »)`);

    const lu = await pdfLesen(`${ordner}/${datei.name}`);
    o.mesure("pdf", { groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl || 0, fehler: lu.fehler });
    o.ok(lu.kopf.slice(0, 4) === "%PDF", `le fichier est un vrai PDF (en-tête « ${lu.kopf} », ${datei.groesse} octets)`);
    if (lu.fehler) { o.ok(false, `le texte du PDF se lit (pdfjs) — ${lu.fehler}`); return; }

    // Audit lot 1, 08.10.2026, tranché par la fenêtre du lauf : Wortlaut
    // 200/201 et décision ⑦ du 12.09 font foi. L'archive se dit par la phrase
    // de l'annexe, plus par une Kennzahl ; aucun KPI de journal dans la pièce.
    const texte = ohneAnfuehrung(lu.text);
    const satz = ARCHIV_SATZ.exec(texte);
    const nSatz = satz ? Number(satz[1]) : null;
    o.mesure("archiv_satz", { gefunden: !!satz, zahl: nSatz, erwartet: nArchiv });
    o.ok(!!satz === !!chipArchiv,
      `l'aperçu et la pièce disent la MÊME chose de l'archive : pastille ${chipArchiv ? "présente" : "absente"},`
      + ` phrase « … stammen aus dem Verlaufs-Archiv » ${satz ? "présente" : "absente"}`
      + " (buch.js l.217 et DokumentationBereich.jsx l.352 : ausArchiv > 0, case cochée)");
    if (chipArchiv) {
      o.ok(nSatz === nArchiv,
        `le nombre de la pièce est celui de l'écran (${nArchiv}) — lu dans la phrase de l'annexe : ${nSatz}`);
    }
    const journalKpis = [WORTE.kpiVorgaenge, WORTE.kpiArchiv].filter((w) => enthaelt(texte, w));
    o.mesure("journal_kpis_in_der_piece", journalKpis);
    o.ok(journalKpis.length === 0,
      `la pièce ne porte aucun KPI de journal (trouvés : ${JSON.stringify(journalKpis)})`);
  },
};
