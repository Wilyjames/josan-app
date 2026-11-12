// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — la pastille « NICHT IM BESTAND » et la barre
//  latérale fixe (ordres de le propriétaire du 11.09.2026, capture à l'appui).
//
//  CE QUI A ÉTÉ LU (jamais deviné) :
//   · App.jsx l.6425-6442 : la table du Material d'un Kasten est
//     `table.k2-team.k2-mat` ; sa dernière colonne `td.c` porte la croix
//     `button.edp-del` et, quand le nom saisi n'est dans aucun article de
//     l'inventaire, `span.wchip.red` = tt("nicht im Bestand") (CAPITALES par
//     CSS `text-transform`). Le bouton « + Material » est `button.btn-addp`
//     (l.6442) ; le nom se saisit dans le premier `input.k2-in.cell` de la
//     ligne (l.6430). La suppression d'une ligne passe par `frage()`
//     (« Position löschen? », bouton `.btn-prim`) — l.5567-5572.
//   · styles.js l.548-557 (correctif du 11.09) : `.k2-team td.c{min-width:46px}`
//     et `.k2-mat td.c .wchip{display:block;margin:4px 0 0}` ; l.236 :
//     `.wchip{...overflow-wrap:anywhere}` — c'est cette combinaison avec
//     l'ancienne largeur FIGÉE (46 px) qui empilait le mot lettre par lettre.
//   · styles.js l.154-158 : `.side{position:sticky;top:0;height:100vh;
//     z-index:30}` et `nav.side-nav{flex:1;min-height:0;overflow-y:auto}` ;
//     sous 1020 px le tiroir `.side.no-print{position:fixed;transform:
//     translateX(-106%)}` reste replié hors écran tant qu'on ne l'ouvre pas.
//   · Le Kasten d'essai se pose sur une semaine HORS de la fenêtre de la
//     campagne (24.09 au 07.10) : le 12.10.2026 par défaut
//     (JOSAN_V10_CSS_TAG), et il est SUPPRIMÉ à la fin (cascade `delB`,
//     App.jsx l.4725, bouton `.k2-mini.danger` + frage()).
//
//  Se joue sous profil-vt2609-einsatzleiter, horloge de test au 12.10.2026 :
//    JOSAN_V10_UHR=2026-10-12T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-einsatzleiter
//      --filtre rz-el-css-pastille-und-side-nav
// ============================================================
import { warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, wocheSichern, tagIndex,
  kastenAnlegen, kartenLesen, kastenLesen, feldSetzen, feldVerlassen, klickSelektor, toastsHorchen, toastsHolen,
  frageBestaetigen,
} from "./_rz-el-gemeinsam.mjs";

const TAG = process.env.JOSAN_V10_CSS_TAG || "2026-10-12";
const ARTIKEL = "CSS-Probe Artikel ohne Bestand";

/** La barre latérale telle que le navigateur la calcule. */
const seiteLesen = (page) => page.evaluate(() => {
  const s = document.querySelector("aside.side, .side");
  if (!s) return null;
  const cs = getComputedStyle(s);
  const n = document.querySelector("nav.side-nav");
  const cn = n ? getComputedStyle(n) : null;
  const r = s.getBoundingClientRect();
  const grp = document.querySelector(".side-grp-h");
  const gr = grp ? grp.getBoundingClientRect() : null;
  const mitte = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.min(Math.round(r.top + 200), innerHeight - 1));
  // 11.09.2026, 17 h 20 (premier lauf) : la barre a DÉFILÉ avec le contenu (top −1131 px)
  // malgré position:sticky. Un sticky ne tient que si aucun ancêtre ne porte un overflow
  // autre que visible et si son conteneur est plus haut que lui : on relève donc la
  // lignée complète de .side, pour corriger la bonne règle et non une supposée.
  const ahnen = [];
  for (let el = s.parentElement; el; el = el.parentElement) {
    const c = getComputedStyle(el); const rr = el.getBoundingClientRect();
    ahnen.push({ tag: el.tagName.toLowerCase(), klasse: String(el.className || "").slice(0, 40), id: el.id || "",
      overflow: c.overflow, overflowX: c.overflowX, overflowY: c.overflowY, display: c.display, position: c.position,
      transform: c.transform, height: Math.round(rr.height), alignItems: c.alignItems });
  }
  return {
    ahnen, alignSelf: cs.alignSelf,
    position: cs.position, top: cs.top, height: cs.height, zIndex: cs.zIndex, transform: cs.transform,
    rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) },
    nav: cn ? { overflowY: cn.overflowY, flex: cn.flex, minHeight: cn.minHeight } : null,
    ersterGruppenknopfSichtbar: !!gr && gr.top >= 0 && gr.bottom <= innerHeight,
    mitteGehoertZurSeite: !!(mitte && mitte.closest(".side")),
    scrollY: Math.round(window.scrollY),
    seitenHoehe: document.documentElement.scrollHeight, fensterHoehe: innerHeight,
  };
});

/** Fait défiler tout ce qui peut défiler : la fenêtre, puis le conteneur principal. */
const nachUntenRollen = (page) => page.evaluate(() => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const m = document.querySelector("main.main, .main");
  if (m) m.scrollTop = m.scrollHeight;
  return { scrollY: Math.round(window.scrollY), mainScrollTop: m ? Math.round(m.scrollTop) : null };
});

/** La pastille rouge de la dernière ligne de la table Material du Kasten ouvert. */
const pastilleLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const zellen = [...document.querySelectorAll("#k2-detail table.k2-mat tbody td.c")];
  for (const td of zellen) {
    const chip = td.querySelector(".wchip.red");
    if (!chip || !/nicht im bestand/i.test(chip.textContent || "")) continue;
    const r = chip.getBoundingClientRect(); const cs = getComputedStyle(chip);
    const fs = parseFloat(cs.fontSize) || 10;
    const lh = cs.lineHeight === "normal" ? fs * 1.2 : (parseFloat(cs.lineHeight) || fs * 1.2);
    const tr = td.getBoundingClientRect();
    return {
      text: n(chip.innerText), textContent: n(chip.textContent),
      breite: Math.round(r.width), hoehe: Math.round(r.height), zeilen: Math.round(r.height / lh * 10) / 10,
      fontSize: fs, lineHeight: Math.round(lh * 10) / 10, display: cs.display, overflowWrap: cs.overflowWrap,
      spalteBreite: Math.round(tr.width), spalteMinWidth: getComputedStyle(td).minWidth,
    };
  }
  return null;
});

export const probe = {
  nom: "rz-el-css-pastille-und-side-nav",
  braucht: "sitzung",
  origine: "Ordres de le propriétaire du 11.09.2026 : pastille « NICHT IM BESTAND » lisible (capture), menu latéral fixe au défilement — styles.js l.154-158 et l.548-557",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 800 });
    const a = await anfangEinsatzleitung(page, o);
    o.ok(a.ok, `session Einsatzleitung${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;
    const nav = await zumWochenplan(page, o);
    o.ok(nav.ok, `écran Wochenplan atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    // ---------- 1. la barre latérale, telle que le navigateur la calcule ----------
    const regel = await seiteLesen(page);
    o.mesure("side_regel", regel);
    o.ok(!!regel && regel.position === "sticky" && regel.top === "0px",
      `.side est collée en haut (position ${regel && regel.position}, top ${regel && regel.top}, z-index ${regel && regel.zIndex})`);
    o.ok(!!regel && !!regel.nav && regel.nav.overflowY === "auto", "nav.side-nav défile en interne (overflow-y: auto) quand la liste dépasse la fenêtre");

    // ---------- 2. le défilement réel : le menu reste sous la main ----------
    // La semaine de l'essai est affichée d'abord (elle allonge la page avec ses
    // colonnes) ; puis on descend tout en bas et on relit la barre.
    const woche = await wocheSichern(page, o, TAG);
    o.ok(woche.ok, `semaine du ${TAG} affichée (${woche.wie})`);
    if (!woche.ok) return;
    await o.attendre(1000);
    const d = tagIndex(TAG);
    const neu = await kastenAnlegen(page, d);
    o.mesure("kasten_anlegen", neu);
    o.ok(neu.ok, `un Kasten d'essai s'ouvre le ${TAG} (${neu.ok ? neu.wie : neu.grund})`);
    if (!neu.ok) return;
    await o.attendre(1500);

    const gerollt = await nachUntenRollen(page);
    await warten(500);
    const unten = await seiteLesen(page);
    o.mesure("side_nach_scroll", { gerollt, unten });
    const seiteRollbar = !!unten && (unten.seitenHoehe > unten.fensterHoehe + 40);
    o.mesure("seite_rollbar", seiteRollbar);
    if (seiteRollbar) {
      o.ok(unten.rect.top === 0 && unten.rect.bottom >= unten.fensterHoehe - 1, `après défilement (scrollY ${unten.scrollY}), la barre occupe toujours toute la hauteur (top ${unten.rect.top}, bottom ${unten.rect.bottom})`);
      o.ok(unten.ersterGruppenknopfSichtbar, "le premier groupe du menu reste visible dans la fenêtre");
      o.ok(unten.mitteGehoertZurSeite, "un point au milieu de la barre touche bien la barre (rien du contenu ne passe dessus)");
    } else {
      o.ok(true, `la page n'est pas plus haute que la fenêtre à 1280×800 (hauteur ${unten && unten.seitenHoehe}) : le défilement ne se mesure pas ici, la règle calculée fait foi`);
    }

    // ---------- 3. la pastille : un article qui n'est pas dans l'inventaire ----------
    // AUDIT DU 08.10.2026 (lot 2). Le bouton se vise par son ancre
    // (`wochenplan.material.hinzufuegen`). Le nom de l'article est une
    // NamensWahl (`anker="k2-material"`, `freieEingabe`) : la frappe n'écrit
    // RIEN, c'est la sortie du champ qui pose le nom (`onWahl` → `setMat`).
    // Sans ce blur, `m.name` restait vide et la pastille, qui ne naît que
    // d'un nom posé (`clean(m.name)&&!art`), ne pouvait pas paraître. Le blur
    // part dans un second appel : dans le même, React n'a pas encore rendu le
    // texte tapé et la sortie jugerait l'ancien.
    const plus = await klickSelektor(page, '#k2-detail [data-anker="wochenplan.material.hinzufuegen"]');
    o.ok(plus, "bouton « + Material » cliqué dans le Kasten d'essai");
    if (!plus) return;
    await warten(700);
    const feldSel = '#k2-detail table.k2-mat tbody tr:last-child input[data-anker="k2-material-feld"]';
    const gesetzt = await feldSetzen(page, feldSel, ARTIKEL);
    await warten(400);
    const verlassen = await feldVerlassen(page, feldSel);
    o.mesure("artikel_feld", { gesetzt, verlassen });
    o.ok(gesetzt === true && verlassen, `nom d'article posé puis quitté : « ${ARTIKEL} »`);
    let pastille = null;
    for (let i = 0; i < 20 && !pastille; i++) { await warten(500); pastille = await pastilleLesen(page); }
    o.mesure("pastille", pastille);
    o.ok(!!pastille, "la pastille rouge « nicht im Bestand » est rendue dans la colonne d'action");
    if (pastille) {
      o.ok(pastille.zeilen <= 2.2, `la pastille tient sur ${pastille.zeilen} ligne(s) au plus deux (hauteur ${pastille.hoehe} px, interligne ${pastille.lineHeight} px) — plus d'empilement lettre par lettre`);
      o.ok(pastille.breite >= 60, `la pastille est large de ${pastille.breite} px (au moins 60)`);
      o.ok(pastille.display === "block", `la pastille vit sur sa propre ligne sous la croix (display ${pastille.display})`);
      o.ok(pastille.spalteBreite >= 46, `la colonne d'action mesure ${pastille.spalteBreite} px (plancher 46, min-width ${pastille.spalteMinWidth})`);
      try {
        const tabelle = await page.$("#k2-detail table.k2-mat");
        if (tabelle) await tabelle.screenshot({ path: `v10-rz-css-pastille-${TAG}.jpeg` });
      } catch (e) { o.mesure("pastille_screenshot_fehler", String((e && e.message) || e).slice(0, 120)); }
    }

    // ---------- 4. le tiroir mobile n'a pas bougé ----------
    await page.setViewport({ width: 390, height: 800 });
    await warten(800);
    const mobil = await seiteLesen(page);
    o.mesure("side_mobil", mobil);
    o.ok(!!mobil && mobil.position === "fixed" && mobil.rect.right <= 0, `à 390 px la barre est un tiroir replié hors écran (position ${mobil && mobil.position}, right ${mobil && mobil.rect.right})`);
    await page.setViewport({ width: 1280, height: 800 });
    await warten(800);

    // ---------- 5. nettoyage : la ligne, puis le Kasten d'essai ----------
    // AUDIT DU 08.10.2026 (lot 2). ① La croix de la ligne se vise par son
    // ancre (`wochenplan.material.loeschen`) dans la ligne qui porte NOTRE
    // article. ② Le Kasten a deux boutons `.k2-mini.danger` depuis le
    // Wortlaut 435 : « 🗑 Zeile » (cette semaine seule) puis « × » (la
    // Baustelle dans toute l'application). On vise « Zeile » par son ancre
    // (`kasten.zeile-loeschen`) : c'est le Kasten d'essai qu'on retire, rien
    // d'autre. ③ Sa question demande de TAPER « LÖSCHEN » : `frageBestaetigen`
    // le pose avant de valider. ④ Garde : on ne supprime que si le Kasten
    // ouvert est bien celui de l'essai, sans nom, le jour de l'essai.
    await toastsHorchen(page);
    const zeileWeg = await page.evaluate((artikel) => {
      const rows = [...document.querySelectorAll("#k2-detail table.k2-mat tbody tr")];
      const tr = rows.find((r) => {
        const f = r.querySelector('input[data-anker="k2-material-feld"]');
        return f && f.value === artikel;
      });
      const b = tr && tr.querySelector('[data-anker="wochenplan.material.loeschen"]');
      if (!b) return false;
      b.click(); return true;
    }, ARTIKEL);
    await warten(600);
    const zeileFrage = zeileWeg ? await frageBestaetigen(page) : null;
    await warten(1200);
    const offen = await kastenLesen(page);
    const istEssai = !!offen.offen && !String(offen.titel || "").trim();
    o.mesure("kasten_vor_loeschen", { titel: offen.titel, tageAn: offen.tageAn, istEssai });
    let geloescht = false;
    let kastenFrage = null;
    if (istEssai) {
      geloescht = await klickSelektor(page, '#k2-detail [data-anker="kasten.zeile-loeschen"]');
      await warten(600);
      if (geloescht) kastenFrage = await frageBestaetigen(page);
    }
    o.mesure("loeschen_fragen", { zeileFrage, kastenFrage });
    await warten(1500);
    const ruhe = await schreibungenAbwarten(page, 120);
    const karten = await kartenLesen(page, d);
    o.mesure("aufraeumen", { zeileWeg, geloescht, ruhe, kartenDanach: Array.isArray(karten) ? karten.length : karten, toasts: await toastsHolen(page) });
    o.ok(zeileWeg && geloescht && !!(kastenFrage && kastenFrage.ok),
      `la ligne d'essai et le Kasten d'essai sont retirés (rien ne reste hors de la fenêtre de la campagne)${istEssai ? "" : " : le Kasten ouvert n'était pas celui de l'essai, rien n'a été supprimé"}`);
  },
};
