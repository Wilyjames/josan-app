// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LA PIÈCE VOYAGE AVEC LA CLOCHE, ET S'OUVRE
//  (profil chefin, preuve n°7 du développeur + la moitié « Verlauf » de la
//  preuve n°9, 11.09.2026).
//
//  CE QU'ELLE PROUVE :
//   ① la cloche de la Geschäftsführung porte l'avis « Dokumentation
//     Lohnbuchhaltung — … », et SOUS lui un bouton « 📎 Josan_Dokumentation_…pdf » ;
//   ② le clic sur ce bouton ouvre l'aperçu de la maison (DateiVorschau), qui
//     porte le nom du fichier — la pièce est donc REMISE, pas seulement annoncée ;
//   ③ au Verlauf global, l'acte « Postfach heruntergeladen » porte le rôle
//     « Fuhrpark ». Cette moitié-là de la preuve n°9 ne peut PAS se jouer sous
//     le profil fuhrpark : il n'a pas d'écran de journal (roles.js#DISPO_ALLOW.fuhrpark
//     ne porte pas « verlauf », et App.jsx l.2271 `EIGENE_VERLAUF_DOMAENEN` ne
//     nomme que `verwaltung`). Elle vit donc ici, chez l'un des trois profils
//     que la matrice nomme.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · repository.js#senden l.606 : `titel = "Dokumentation " + abteilung.label
//     + " — " + (sp.label || sp.schluessel)` et `dateiName: datei.name` ; la
//     cloche part avec `dateien:[dateiId]` vers `dispo:chefin`.
//   · NotificationCenter.jsx#Anhaenge l.142-176 : une cloche qui porte
//     `dateien` rend une rangée `.nc-aktionen` avec un `button.nc-akt` par
//     pièce ; son libellé est « 📎 » + `n.dateiName` quand il n'y en a qu'une,
//     sinon « 📎 Anhang N ». Le clic fait `e.stopPropagation()` puis
//     `getFile(id)` et monte `<DateiVorschau>` — un binaire disparu rend
//     « 📎 Anhang nicht mehr im Speicher », jamais un bouton mort.
//     ATTENTION DE LA RECETTE : le `.nc-item` entier est `role="button"` et
//     NAVIGUE au clic (`onOeffnen` → ziel `datencenter`). On ne vise donc QUE
//     le `button.nc-akt`, jamais la carte.
//   · components/DateiVorschau.jsx : `div.datei-vorschau-bg > div.datei-vorschau`,
//     en-tête `<b title={titel}>`, bouton « ⬇ Herunterladen », fermeture `.m-x` ;
//     un PDF s'affiche dans un `<iframe>` alimenté par un `blob:` fabriqué à
//     partir de la data-URL — d'où la mesure « l'iframe est monté », patiente.
//   · NotificationBell.jsx l.120-146 : la cloche est `button.nbell` dans
//     `.nbell-wrap`, son panneau `.nbell-panel`, et le badge `.nbell-badge`.
//   · VerlaufView.jsx l.478 : le champ de recherche est `input.inp.vlf-such`
//     (placeholder « Suchen (Aktion, Grund, Bezug) … ») et il cherche dans
//     `e.aktion` — donc sur le CODE `postfach_heruntergeladen`, pas sur son
//     libellé. l.534-552 : une ligne est `.vlf-e`, son acte `.vlf-akt`, et la
//     personne + le rôle vivent dans la puce `.kf-chip.grau` (« 👤 … · Fuhrpark »).
//     verlauf/aktionen.js l.192-194 : `postfach_heruntergeladen` → « Postfach
//     heruntergeladen », `dokumentation_erstellt|gesendet` → leurs libellés.
//
//  ORDRE DE JEU : après rz-dok-lohn-senden (qui fabrique la cloche) et après
//  rz-dok-fuhrpark-postfach (qui écrit la ligne de journal). Sans eux, les
//  deux mesures rendent SANS MESURE en nommant la recette qui manque — jamais
//  un rouge pour une preuve qu'on n'a pas préparée.
//
//  ELLE N'ÉCRIT RIEN — sauf la quittance de lecture d'une cloche : ouvrir la
//  PIÈCE ne quittance pas (le clic est intercepté par `stopPropagation`), et
//  la recette ne clique jamais la carte ni « Alle als gelesen ».
//
//  Se joue sous profil-vt2609-chefin, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-chefin
//      --filtre rz-dok-chefin-glocke
// ============================================================
import {
  WORTE, anfangRolle, naviZu, klickSelektor, feldSetzen, warten, enthaelt,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Geschäftsführung";
/** L'Abteilung dont on attend la cloche (celle que rz-dok-lohn-senden envoie). */
const ABTEILUNG = process.env.JOSAN_V10_DOK_ABTEILUNG || "Lohnbuchhaltung";
const TITEL_ANFANG = `Dokumentation ${ABTEILUNG}`;

/** Le contenu du panneau de la cloche, carte par carte. */
const glockeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return null;
  return {
    leer: !!panel.querySelector(".nc-leer"),
    eintraege: [...panel.querySelectorAll(".nc-item")].map((it, i) => ({
      index: i,
      titel: n((it.querySelector(".nc-t") || {}).innerText),
      text: n((it.querySelector(".nc-x") || {}).innerText),
      // AUDIT DU 08.10.2026 (lot 2) : `button.nc-akt` est aussi la classe des
      // boutons d'ACTION de la cloche (« Gelesen », « ⏰ 24 h », les
      // Rückmeldungen, NotificationCenter.jsx). Seuls ceux qui portent le
      // trombone sont des pièces jointes.
      anhaenge: [...it.querySelectorAll("button.nc-akt")].map((b) => n(b.innerText)).filter((t) => t.startsWith("📎")),
      fehlend: [...it.querySelectorAll("span.nc-x")].map((s) => n(s.innerText))
        .filter((t) => t.startsWith("📎")),
    })),
  };
});

/** Clique la pièce jointe de la carte `index` — le bouton, JAMAIS la carte,
 *  et jamais un bouton d'action de la même cloche. */
const anhangKlicken = (page, index) => page.evaluate((i) => {
  const panel = document.querySelector(".nbell-panel");
  if (!panel) return false;
  const it = [...panel.querySelectorAll(".nc-item")][i];
  if (!it) return false;
  const b = [...it.querySelectorAll("button.nc-akt")].find((x) => String(x.textContent || "").trim().startsWith("📎"));
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, index);

/** L'aperçu de fichier de la maison, s'il est monté. */
const vorschauLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bg = document.querySelector(".datei-vorschau-bg");
  if (!bg) return null;
  const box = bg.querySelector(".datei-vorschau");
  const kopf = box ? box.querySelector(".datei-vorschau-h b") : null;
  return {
    titel: kopf ? n(kopf.innerText) : null,
    titleAttribut: kopf ? n(kopf.getAttribute("title")) : null,
    iframe: !!bg.querySelector("iframe"),
    lädt: /PDF wird geladen|PDF/i.test(n((bg.querySelector(".datei-mini-hinweis") || {}).innerText)),
    knoepfe: [...bg.querySelectorAll("button")].map((b) => n(b.innerText)).slice(0, 6),
  };
});

/** Les lignes du Verlauf rendues à l'écran. */
const verlaufLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".vlf-e")].slice(0, 60).map((e) => ({
    zeit: n((e.querySelector(".vlf-zeit") || {}).innerText),
    domaene: n((e.querySelector(".vlf-dom") || {}).innerText),
    aktion: n((e.querySelector(".vlf-akt") || {}).innerText),
    wer: n((e.querySelector(".kf-chip.grau") || {}).innerText),
    bezug: n((e.querySelector(".vlf-ref") || {}).innerText),
  }));
});

export const probe = {
  nom: "rz-dok-chefin-glocke",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 7 (la cloche et sa pièce) + la moitié Verlauf de la preuve 9",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    // ---------- ① la cloche ----------
    const badge = await page.evaluate(() => {
      const b = document.querySelector("button.nbell");
      if (!b) return null;
      const i = b.querySelector(".nbell-badge");
      return { da: true, badge: i ? (i.innerText || "").trim() : null };
    });
    o.mesure("glocke", badge);
    o.ok(!!badge && badge.da, "la cloche `button.nbell` est dans la barre du haut");
    if (!badge || !badge.da) return;

    o.ok(await klickSelektor(page, "button.nbell"), "la cloche s'ouvre");
    await warten(1500);
    let panel = await glockeLesen(page);
    for (let i = 0; i < 20 && (!panel || (!panel.eintraege.length && !panel.leer)); i += 1) {
      await warten(700);
      panel = await glockeLesen(page);
    }
    o.mesure("glocke_panel", panel);
    o.ok(!!panel, "le panneau `.nbell-panel` est monté");
    if (!panel) return;

    // AUDIT DU 08.10.2026 (lot 2) : la cloche trie un groupe par `created_at`
    // CROISSANT (NotificationCenter.jsx) ; le premier avis au titre est le plus
    // ANCIEN. rz-dok-empfang l'a appris le 12.09 et prend le DERNIER : on fait
    // de même, sinon on juge l'envoi d'un lauf précédent.
    const karte = (panel.eintraege || []).filter((e) => enthaelt(e.titel, TITEL_ANFANG)).pop();
    o.mesure("karte_dokumentation", karte || null);
    if (!karte) {
      o.ohneMessung(`aucune cloche « ${TITEL_ANFANG} — … » dans le panneau : joue d'abord rz-dok-lohn-senden`
        + ` (c'est elle qui l'envoie). Titres lus : ${JSON.stringify((panel.eintraege || []).map((e) => e.titel).slice(0, 12))}`);
    } else {
      o.ok(/—|–|-/.test(karte.titel),
        `l'avis nomme l'Abteilung ET la période : « ${karte.titel} »`);
      o.ok((karte.anhaenge || []).length >= 1,
        `l'avis porte un bouton de pièce jointe (lu : ${JSON.stringify(karte.anhaenge)} ; « ${WORTE.anhangFehlt} » dirait un binaire perdu : ${JSON.stringify(karte.fehlend)})`);
      const anhang = (karte.anhaenge || [])[0] || "";
      o.mesure("anhang_beschriftung", anhang);
      o.ok(anhang.startsWith("📎"), `le bouton de la pièce porte le trombone (lu : « ${anhang} »)`);
      o.ok(/Josan_Dokumentation_.*\.pdf/.test(anhang),
        `le bouton porte le NOM du fichier, pas un « ${WORTE.anhang} » générique (lu : « ${anhang} »)`);

      // ---------- ② le clic ouvre l'aperçu ----------
      o.ok(await anhangKlicken(page, karte.index), "le bouton de la pièce se clique (et lui seul : la carte, elle, naviguerait)");
      let vor = null;
      for (let i = 0; i < 30 && !vor; i += 1) { await warten(600); vor = await vorschauLesen(page); }
      o.mesure("datei_vorschau", vor);
      o.ok(!!vor, "l'aperçu de la maison (DateiVorschau) s'ouvre sur la pièce");
      if (vor) {
        const erwartet = anhang.replace(/^📎\s*/, "").trim();
        o.ok(vor.titel === erwartet,
          `l'aperçu porte le nom du fichier annoncé par la cloche : « ${erwartet} » (lu : « ${vor.titel} »)`);
        let mitIframe = vor.iframe;
        for (let i = 0; i < 20 && !mitIframe; i += 1) {
          await warten(700);
          const encore = await vorschauLesen(page);
          mitIframe = !!(encore && encore.iframe);
        }
        o.mesure("pdf_im_iframe", mitIframe);
        o.ok(mitIframe, "le PDF se monte dans l'aperçu (iframe alimenté par le blob de la data-URL)");
        await klickSelektor(page, ".datei-vorschau .m-x");
        await warten(800);
        const zu = await vorschauLesen(page);
        o.mesure("vorschau_geschlossen", !zu);
        o.ok(!zu, "l'aperçu se referme");
      }
    }
    await page.keyboard.press("Escape");
    await warten(800);

    // ---------- ③ le Verlauf : « Postfach heruntergeladen » porte son rôle ----------
    const nav = await naviZu(page, o, WORTE.menuGruppe, WORTE.menuVerlauf);
    o.mesure("navigation_verlauf", nav);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuVerlauf} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await warten(2000);

    o.ok(await feldSetzen(page, "input.vlf-such", "postfach"),
      "le champ de recherche du Verlauf reçoit « postfach » (il cherche dans le CODE de l'acte, VerlaufView l.192)");
    await warten(2000);
    let zeilen = await verlaufLesen(page);
    for (let i = 0; i < 15 && !zeilen.length; i += 1) { await warten(800); zeilen = await verlaufLesen(page); }
    o.mesure("verlauf_postfach", zeilen.slice(0, 12));

    const treffer = zeilen.filter((z) => enthaelt(z.aktion, WORTE.aktionPostfach));
    o.mesure("verlauf_postfach_treffer", treffer);
    if (!treffer.length) {
      o.ohneMessung(`aucune ligne « ${WORTE.aktionPostfach} » au Verlauf : joue d'abord rz-dok-fuhrpark-postfach`
        + ` (ou rz-dok-lnb-postfach). Actes lus : ${JSON.stringify(zeilen.map((z) => z.aktion).slice(0, 10))}`);
    } else {
      const mitFuhrpark = treffer.filter((z) => enthaelt(z.wer, WORTE.rolleFuhrpark));
      o.mesure("verlauf_postfach_fuhrpark", mitFuhrpark);
      o.ok(mitFuhrpark.length > 0,
        `l'acte « ${WORTE.aktionPostfach} » porte le rôle « ${WORTE.rolleFuhrpark} »`
        + ` (lu : ${JSON.stringify(treffer.map((z) => z.wer))})`);
      o.mesure("verlauf_domaene_angezeigt", treffer.map((z) => z.domaene));
    }

    // Témoins, mesurés sans trancher : les deux autres actes du module.
    await feldSetzen(page, "input.vlf-such", "dokumentation");
    await warten(2000);
    const dokuZeilen = await verlaufLesen(page);
    o.mesure("verlauf_dokumentation", dokuZeilen.slice(0, 12));
    o.mesure("verlauf_dokumentation_aktionen",
      [...new Set(dokuZeilen.map((z) => z.aktion))].slice(0, 10));
  },
};
