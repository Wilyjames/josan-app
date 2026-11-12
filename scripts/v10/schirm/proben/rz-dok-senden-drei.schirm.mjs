// ============================================================
//  RECETTE · L'ENVOI AUX TROIS DESTINATAIRES (Wortlaut 197 bis, 12.09.2026).
//
//  ORDRE DE LE PROPRIÉTAIRE (12.09.2026) : « et vérifie aussi la réception de la
//  documentation lorsqu'elle est envoyée au gf, au teamleiter ou à l'admin ».
//  Cette recette fabrique les trois cloches ; rz-dok-empfang (jouée ensuite
//  sous chacun des trois profils) les lit et ouvre la pièce.
//
//  CE QU'ELLE FAIT, sous le profil Lohnbuchhaltung : le livre du MOIS de
//  septembre 2026 (le premier mois du monde VT2609), lu à l'écran d'abord
//  (clause 191), puis envoyé à la Geschäftsführung, au Teamleiter et à
//  l'Administrator, l'un après l'autre. Le Lohnbuch est choisi à dessein :
//  la décision ③ veut que le Teamleiter reçoive la fassung SANS montants et
//  les deux autres la pièce entière — c'est ce que la réception mesurera dans
//  le PDF reçu.
//
//  CE QU'ELLE ÉCRIT DANS LE MONDE (staging) : trois fichiers au magasin
//  (`file:doku-…`), trois cloches, les lignes de journal des trois envois, et
//  l'entrée d'archive du livre (décision ⑮ : numéro DOK-2026-LO-nnnn, version
//  1 ; la fassung sans montants sous sa propre lignée). Rien ne s'efface : les
//  cloches SONT ce que la recette suivante lit.
//
//  Se joue sous profil-vt2609-lohn, horloge après la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 JOSAN_V10_SCHIRM_RAPPORT=RZ-DOK-SENDEN-DREI.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-lohn --profilname dok-senden-lohn
//      --filtre rz-dok-senden-drei
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen,
  abteilungWaehlen, zeitraumWaehlen, empfaengerWaehlen, datumSetzen, inhaltAnzeigen,
  klick, toastsHolen, schreibungenAbwarten, enthaelt, warten, dateinameFuer,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Lohnbuchhaltung";
/** Un jour du premier mois du monde VT2609 : la période « Monat » en dérive. */
const TAG = process.env.JOSAN_V10_DOK_TAG || "2026-09-25";
const MONAT = TAG.slice(0, 7);
const EMPFAENGER = [WORTE.empfaengerGf, WORTE.empfaengerTl, WORTE.empfaengerAdmin];

// 12.09.2026, premier lauf — L'APP S'EST RECHARGÉE EN PLEIN CHOIX.
// `Execution context was destroyed` après « Monat » : trois chargements pour
// une sonde (mesure `ladungen`). Une lecture qui tombe pendant un rechargement
// n'est pas un défaut de l'app : c'est la sonde qui doit être patiente. On
// réessaie, et si le choix a été perdu avec la page, on le REFAIT — sinon la
// suite mesurerait un autre document que celui qu'on croit tenir.
async function geduldig(fn, { versuche = 4, pause = 1500 } = {}) {
  let letzter = null;
  for (let i = 0; i < versuche; i += 1) {
    try { return await fn(); } catch (e) { letzter = e; await warten(pause); }
  }
  throw letzter;
}

async function toastAbwarten(page, muster, sekunden) {
  const fin = Date.now() + sekunden * 1000;
  const alle = [];
  for (;;) {
    const neu = await toastsHolen(page).catch(() => []);
    for (const t of neu) alle.push(t);
    const treffer = alle.find((t) => enthaelt(t.text, muster));
    if (treffer) return { ok: true, treffer, alle };
    if (Date.now() > fin) return { ok: false, alle };
    await warten(600);
  }
}

export const probe = {
  nom: "rz-dok-senden-drei",
  braucht: "sitzung",
  origine: "Wortlaut 197 bis (12.09.2026) · l'envoi du Lohnbuch aux trois destinataires, avant la lecture de leurs cloches",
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
    o.ok(libelles.includes(WORTE.abtLohn), `« ${WORTE.abtLohn} » est offerte au profil (lu : ${JSON.stringify(libelles)})`);
    const perioden = (schirm.zeitraeume || []).map((x) => x.text);
    o.mesure("perioden", perioden);
    o.ok(perioden.some((p) => /woche/i.test(p)), `la Woche est offerte comme période (décision ⑦ ; lu : ${JSON.stringify(perioden)})`);
    const empf = (schirm.empfaenger || []).map((x) => x.text);
    for (const e of EMPFAENGER) o.ok(empf.includes(e), `le destinataire « ${e} » est offert (lu : ${JSON.stringify(empf)})`);

    const waehlen = async () => {
      // 12.09.2026, build CGclL3Mh — UN RECHARGEMENT RAMÈNE L'APP À SON ÉCRAN
      // D'ACCUEIL. La sonde refaisait alors son choix sur un écran qui n'a pas
      // ces champs, et lisait `null` : elle accusait le choix au lieu de la
      // navigation perdue. On s'assure donc d'être SUR l'écran avant de choisir.
      let da = await schirmLesen(page).catch(() => null);
      if (!da) {
        const wieder = await zumDokumentation(page, o, { sekunden: 60 });
        if (!wieder.ok) throw new Error(`écran Dokumentation perdu et non retrouvé : ${wieder.grund}`);
      }
      const a1 = await abteilungWaehlen(page, WORTE.abtLohn);
      const a2 = await datumSetzen(page, TAG);
      const a3 = await zeitraumWaehlen(page, "Monat");
      await warten(900);
      const k = await schirmLesen(page);
      if (!k || k.abteilungGewaehlt !== WORTE.abtLohn || !/Monat/i.test(k.zeitraumGewaehlt || "")) {
        throw new Error(`le choix n'a pas tenu (lu : ${k && k.abteilungGewaehlt} · ${k && k.zeitraumGewaehlt})`);
      }
      return { a1, a2, a3, k };
    };
    let gewaehlt;
    try { gewaehlt = await geduldig(waehlen, { versuche: 6, pause: 3000 }); }
    catch (e) { o.ok(false, `le choix Abteilung + Datum + Zeitraum tient : ${String((e && e.message) || e).slice(0, 160)}`); return; }
    o.ok(gewaehlt.a1, `l'Abteilung « ${WORTE.abtLohn} » est choisie`);
    o.ok(gewaehlt.a2, `le jour ${TAG} est posé`);
    o.ok(gewaehlt.a3, "la période « Monat » est choisie");
    const kopf = gewaehlt.k;
    const erwarteterName = dateinameFuer("Lohnbuchhaltung", "Monat", MONAT);
    o.mesure("dateiname", kopf && kopf.dateiname);
    o.ok(!!kopf && kopf.dateiname === erwarteterName,
      `l'écran annonce « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} »)`);

    const vor = await inhaltAnzeigen(page, { sekunden: 180 });
    o.mesure("vorschau", vor.ok ? vor.vorschau : vor);
    o.ok(vor.ok, `la documentation est lue à l'écran avant l'envoi (clause 191)${vor.ok ? "" : " — " + vor.grund}`);
    if (!vor.ok) return;

    // La feuille : un livre (Abschnitte) et pas un journal ; aucune « Weitere Angaben ».
    const blatt = await geduldig(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".dok-blatt");
      if (!b) return null;
      return {
        titel: n((b.querySelector("h3") || {}).innerText),
        meta: [...b.querySelectorAll(".dok-blatt-meta div")].map((d) => n(d.innerText)),
        abschnitte: [...b.querySelectorAll("h3, h4, h5")].map((h) => n(h.innerText)).slice(0, 40),
        kopfzeilen: [...b.querySelectorAll("table thead th")].map((th) => n(th.innerText)),
        kpis: [...b.querySelectorAll(".dok-kpi")].map((k) => n(k.innerText)),
        text: n(b.innerText).slice(0, 6000),
      };
    })).catch(() => null);
    o.mesure("blatt", blatt);
    o.ok(!!blatt, "la feuille du document est rendue");
    if (blatt) {
      o.ok(!blatt.kopfzeilen.some((h) => /weitere angaben/i.test(h)), "aucune colonne « Weitere Angaben » (concept §7)");
      o.ok(!blatt.kpis.some((k) => /Vorgänge im Verlauf|Erfasste Datensätze|Beteiligte Personen/i.test(k)),
        `les Kennzahlen sont celles du métier, pas des comptes de journal (lu : ${JSON.stringify(blatt.kpis)})`);
      o.ok(blatt.meta.some((m) => /Stand/i.test(m) && /vorläufig|endgültig/i.test(m)), `le Stand (vorläufig / endgültig) est dit (lu : ${JSON.stringify(blatt.meta)})`);
    }

    // ---------- les trois envois ----------
    for (const ziel of EMPFAENGER) {
      o.ok(await empfaengerWaehlen(page, ziel), `« ${WORTE.sendenAn} » = « ${ziel} »`);
      await warten(400);
      const vorSenden = await schirmLesen(page);
      o.ok(!!vorSenden && vorSenden.empfaengerGewaehlt === ziel,
        `le destinataire lu à l'écran est « ${ziel} » (lu : « ${vorSenden && vorSenden.empfaengerGewaehlt} »)`);
      await toastsHolen(page).catch(() => []);
      const t0 = Date.now();
      const geklickt = await klick(page, "📨", { tag: "button" });
      o.ok(geklickt, `« 📨 ${WORTE.senden} » se clique pour « ${ziel} »`);
      if (!geklickt) continue;
      const erwartet = `Dokumentation an ${ziel} gesendet`;
      const toast = await toastAbwarten(page, erwartet, 180);
      o.mesure(`toasts_${ziel}`, toast.alle);
      o.mesure(`senden_dauer_s_${ziel}`, Math.round((Date.now() - t0) / 100) / 10);
      o.ok(toast.ok, `le toast « ✓ ${erwartet} » paraît (lu : ${JSON.stringify(toast.alle.map((t) => t.text))})`);
      if (toast.ok) o.ok(toast.treffer.typ !== "err" && String(toast.treffer.text).trim().startsWith("✓"),
        `l'envoi à « ${ziel} » est un succès (texte : « ${toast.treffer.text} », type « ${toast.treffer.typ} »)`);
      const ruhe = await schreibungenAbwarten(page, 150);
      o.mesure(`schreibungen_${ziel}`, ruhe);
      o.ok(ruhe.ok, `les écritures de l'envoi à « ${ziel} » sont parties (${ruhe.sekunden}s, en vol : ${ruhe.inFlight})`);
    }

    // ---------- ⑮ : l'archive de cette Abteilung porte le numéro ----------
    await warten(1500);
    // L'archive vit dans un `<details>` REPLIÉ (DokumentationBereich.jsx l.363) :
    // son innerText ne dit alors que le résumé, et les lignes existent sans être
    // lisibles. Premier lauf : « lu : 🗂 Archiv der Dokumentationen 2 » — la
    // pièce était là, la sonde regardait un tiroir fermé.
    const archiv = await geduldig(() => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const box = document.querySelector(".dok-archiv");
      if (!box) return null;
      if (box.tagName === "DETAILS" && !box.open) box.open = true;
      return { text: n(box.innerText).slice(0, 1500),
        zeilen: [...box.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText))).slice(0, 8) };
    })).catch(() => null);
    o.mesure("archiv", archiv);
    o.ok(!!archiv && /DOK-\d{4}-LO-\d{4}/.test(archiv.text),
      `l'archive de la Lohnbuchhaltung porte une pièce numérotée DOK-<Jahr>-LO-nnnn (décision ⑮ ; lu : ${archiv ? archiv.text.slice(0, 200) : "aucune archive"})`);
  },
};
