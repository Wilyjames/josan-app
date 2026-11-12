// ============================================================
//  RECETTE · LE BAUTAGEBUCH, APRÈS LE « CORRIGE » DE LE PROPRIÉTAIRE (Wortlaut 200 et 201).
//
//  DEUX CLAUSES DE LA NUIT DU 12.09, MESURÉES À L'ÉCRAN ET DANS LA PIÈCE.
//
//  n°200 — le n°189 est relu sur décision de le propriétaire : aucune Schicht n'est
//  écartée, le nom cité est celui de « Abgerechnet als » quand la case porte un
//  nom, celui du déclaré quand elle est vide, et le livre porte toutes les
//  infos de toutes les Baustellen de la période, à TOUTES les périodes. Avant,
//  le livre était vide sur des données qui montraient treize chantiers ailleurs.
//
//  n°201 — la pièce ne dit plus D'OÙ vient le nom. Ne doivent donc paraître
//  NULLE PART, ni à l'écran ni dans le PDF : « Abgerechnet als », le titre
//  « Mitarbeiter laut … », la citation de l'ordre du 11.09, le compte des
//  Schichten facturées sous un autre nom, et le vocabulaire qui trahirait la
//  règle (« nur gemeldet », « nicht abgerechnet »). Le seul mot toléré pour un
//  nom couvert est « [Name entfernt] », qui ne raconte rien.
//
//  ELLE LIT, ELLE TÉLÉCHARGE, ELLE NE SEND RIEN et n'écrit pas au monde.
//
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 JOSAN_V10_SCHIRM_RAPPORT=RZ-DOK-BAUTAGEBUCH.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --profilname dok-bautagebuch --filtre rz-dok-bautagebuch
// ============================================================
import { join } from "node:path";
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen, abteilungWaehlen, zeitraumWaehlen,
  datumSetzen, inhaltAnzeigen, klick, warten, enthaelt, ablage, fangeDownload, pdfLesen,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Einsatzleitung";
const TAG = process.env.JOSAN_V10_DOK_TAG || "2026-09-25";
const MONAT = TAG.slice(0, 7);

/** Les mots qui trahiraient la règle — n°201. Aucun ne doit paraître. */
const VERBOTEN = [
  "Abgerechnet als", "Mitarbeiter laut", "Anordnung vom 11.09.2026",
  "nur gemeldet", "nicht abgerechnet", "unter anderem Namen abgerechnet",
];

async function geduldig(fn, { versuche = 6, pause = 2500 } = {}) {
  let letzter = null;
  for (let i = 0; i < versuche; i += 1) {
    try { return await fn(); } catch (e) { letzter = e; await warten(pause); }
  }
  throw letzter;
}

export const probe = {
  nom: "rz-dok-bautagebuch",
  braucht: "sitzung",
  origine: "Wortlaut 200 et 201 (12.09.2026) · le livre de chantier après le « corrige », et son silence sur la colonne",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const waehlen = async () => {
      let da = await schirmLesen(page).catch(() => null);
      if (!da) {
        const w = await zumDokumentation(page, o, { sekunden: 60 });
        if (!w.ok) throw new Error(`écran Dokumentation non atteint : ${w.grund}`);
      }
      await abteilungWaehlen(page, WORTE.abtEinsatz);
      await datumSetzen(page, TAG);
      await zeitraumWaehlen(page, "Monat");
      await warten(900);
      const k = await schirmLesen(page);
      if (!k || !enthaelt(k.abteilungGewaehlt, "Einsatzleitung") || !/Monat/i.test(k.zeitraumGewaehlt || "")) {
        throw new Error(`le choix n'a pas tenu (lu : ${k && k.abteilungGewaehlt} · ${k && k.zeitraumGewaehlt})`);
      }
      return k;
    };
    let kopf;
    try { kopf = await geduldig(waehlen); }
    catch (e) { o.ok(false, `Einsatzleitung + Monat ${MONAT} se choisit : ${String((e && e.message) || e).slice(0, 150)}`); return; }
    o.ok(true, `l'Abteilung Einsatzleitung et le mois ${MONAT} sont choisis`);
    o.mesure("dateiname", kopf.dateiname);

    // ---------- l'écran : le livre n'est plus vide (n°200) ----------
    const vor = await inhaltAnzeigen(page, { sekunden: 240 });
    o.mesure("vorschau", vor.ok ? vor.vorschau : vor);
    o.ok(vor.ok, `la documentation se lit à l'écran${vor.ok ? "" : " — " + vor.grund}`);
    if (!vor.ok) return;

    const blatt = await geduldig(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".dok-blatt");
      if (!b) return null;
      return {
        // Un objet du livre est `div.dok-objekt.e1` et son titre un `h3`
        // (DokumentationBereich.jsx l.478-485). La sonde visait `.dok-h1`, une
        // classe qui n'existe pas : elle lisait zéro titre sur un livre plein.
        h1: [...b.querySelectorAll(".dok-objekt.e1 h3")].map((h) => n(h.innerText)),
        h2: [...b.querySelectorAll(".dok-objekt.e2 h4")].map((h) => n(h.innerText)).slice(0, 12),
        kopfzeilen: [...new Set([...b.querySelectorAll("table thead th")].map((th) => n(th.innerText)))],
        kpis: [...b.querySelectorAll(".dok-kpi")].map((k) => n(k.innerText)),
        tabellen: b.querySelectorAll("table").length,
        zeilen: b.querySelectorAll("table tbody tr").length,
        text: n(b.innerText),
      };
    })).catch(() => null);
    o.mesure("blatt", blatt && { h1: blatt.h1.slice(0, 20), h2: blatt.h2, kpis: blatt.kpis, tabellen: blatt.tabellen,
      zeilen: blatt.zeilen, kopfzeilen: blatt.kopfzeilen.slice(0, 30) });
    o.ok(!!blatt, "la feuille du livre est rendue");
    if (!blatt) return;

    o.ok(blatt.h1.length > 0,
      `le livre porte au moins un chantier — il était VIDE avant le « corrige » du 12.09 (lu : ${blatt.h1.length} titre(s) : ${JSON.stringify(blatt.h1.slice(0, 6))})`);
    o.ok(blatt.zeilen > 0, `le livre porte des lignes (lu : ${blatt.zeilen} ligne(s) dans ${blatt.tabellen} tableau(x))`);
    o.ok(!blatt.kopfzeilen.some((h) => /weitere angaben/i.test(h)), "aucune colonne « Weitere Angaben »");

    // n°201 : l'écran ne dit pas d'où vient le nom.
    const ausSchirm = VERBOTEN.filter((w) => enthaelt(blatt.text, w));
    o.mesure("verbotene_woerter_schirm", ausSchirm);
    o.ok(ausSchirm.length === 0,
      `la feuille ne dit pas d'où vient le nom (mots interdits trouvés : ${JSON.stringify(ausSchirm)})`);
    // L'en-tête de colonne doit être « Mitarbeiter », pas le nom de la colonne d'origine.
    o.ok(blatt.kopfzeilen.some((h) => /^mitarbeiter$/i.test(h)),
      `la colonne des hommes s'appelle « Mitarbeiter » (en-têtes lus : ${JSON.stringify(blatt.kopfzeilen.slice(0, 20))})`);

    // ---------- la pièce elle-même ----------
    const ordner = ablage("rz-dok-bautagebuch");
    // AUDIT DU 08.10.2026 (lot 2) : le bouton se vise par son libellé entier
    // (WORTE.pdf), plus par le seul pictogramme « 📄 » que portent aussi les
    // boutons « 📄 Öffnen » de l'archive des documentations.
    const dl = await fangeDownload(page, o, { ordner, tun: () => klick(page, WORTE.pdf, { tag: "button" }), mindestens: 1, sekunden: 180 });
    o.mesure("download", { ok: dl.ok, dateien: dl.dateien, grund: dl.grund, dauer_s: dl.dauer_s });
    o.ok(dl.ok, `le PDF du livre se télécharge${dl.ok ? "" : " — " + dl.grund}`);
    if (!dl.ok) return;
    const lu = await pdfLesen(join(ordner, dl.dateien[0].name));
    o.mesure("pdf", { name: dl.dateien[0].name, groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl, fehler: lu.fehler });
    o.ok(lu.kopf.slice(0, 4) === "%PDF", `le fichier est un PDF (en-tête « ${lu.kopf} »)`);
    const text = lu.text || "";
    // Le PDF est rendu par jsPDF : les mots y sont parfois espacés lettre à
    // lettre (les cellules sortent item par item). On compare donc aussi sur
    // une forme SANS espaces, sinon un mot interdit passerait en se déguisant.
    const ohneLeer = text.replace(/\s+/g, "").toLowerCase();
    const ausPdf = VERBOTEN.filter((w) => enthaelt(text, w) || ohneLeer.includes(w.replace(/\s+/g, "").toLowerCase()));
    o.mesure("verbotene_woerter_pdf", ausPdf);
    o.ok(ausPdf.length === 0,
      `le PDF ne dit pas d'où vient le nom, même lettre à lettre (mots interdits trouvés : ${JSON.stringify(ausPdf)})`);
    o.ok(/Dokumentation/i.test(text) && /Einsatzleitung/i.test(text), "le PDF est bien le livre de l'Einsatzleitung");
    o.mesure("pdf_anfang", text.slice(0, 500));
    // Aucun euro dans ce livre — décision ⑪ du n°197.
    const euros = (text.match(/€/g) || []).length;
    o.mesure("euro_zeichen", euros);
    o.ok(euros === 0, `aucun montant dans le Bautagebuch (décision ⑪ ; « € » lus : ${euros})`);
  },
};
