// ============================================================
//  VT2609 · RECETTE rz-vw-schulung — la Verwaltung enregistre la Schulung
//  (Sicherheitsunterweisung, UP) d'un Mitarbeiter, au jour du geste
//  (`g.tag`), avec ses heures. params : { maId, stunden }.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (src/modules/verwaltung/components/
//  VerwaltungBereich.jsx, SchulungenTab l.851-1005 ; App.jsx l.1980 :
//  menu « PERSONAL & KOSTEN » → « Schulungen »). Le formulaire (l.921-958)
//  porte Thema*, Mitarbeiter (select), Von* (DatumFeld — NESTED dans son
//  <label>, contrairement au formulaire krank/urlaub du Mitarbeiter),
//  Bis, Kosten, Baustelle, Bezahlt, Notiz.
//
//  UN ÉCART CONSTATÉ, PAS DEVINÉ : ce formulaire et le magasin qui le
//  reçoit (schulungSpeichern, repository.js l.1188) NE PORTENT AUCUN
//  CHAMP « Stunden » — une Schulung y est une PÉRIODE von–bis (n°72,
//  l.908-909 : « pendant, le MA n'est pas planifiable … les jours
//  comptent comme UP dans le Nachweis »), jamais un nombre d'heures
//  saisi. Le Drehbuch écrit pourtant « (8 h) » pour chacune des quinze
//  Schulungen du cahier (toutes égales à 8 h = un jour). La recette pose
//  donc von=bis=g.tag (un jour) et écrit les heures dans le champ NOTIZ
//  (« 8 h ») — un champ réel de l'écran, lu au même endroit que le Thema
//  (l.985) — plutôt que de fabriquer un champ qui n'existe pas. Ce manque
//  (aucune saisie ni lecture directe d'un nombre d'heures) est consigné
//  dans BEFUNDE.jsonl : la maison n'offre pas ce que le cahier nomme.
//
//  Compte de bureau : allemand seul (aucune langue posée sur les 14
//  profils du sol, datensatz.json → profile[]).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, feld, klick, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs"; // aufDerMaison sert aussi après un rechargement (ouvrirFormular)

const THEMA = "Sicherheitsunterweisung (UP)";

/** La ligne du tableau (`.vw-tbl tbody tr`) qui porte `nom` et `thema` —
 *  et si elle porte aussi `notiz` et la date du jour, calculée CÔTÉ
 *  NAVIGATEUR (même moteur que `tag()`, VerwaltungBereich.jsx l.52 :
 *  `dateLabel(new Date(iso))`) pour ne dépendre d'aucun fuseau du poste
 *  qui joue la recette. */
async function ligneSchulung(page, { nom, thema, notiz, iso }) {
  return page.evaluate(({ nom, thema, notiz, iso }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const erwartet = new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" });
    const rows = [...document.querySelectorAll(".vw-tbl tbody tr")];
    const zeilen = rows.map((r) => n(r.innerText));
    const idx = zeilen.findIndex((t) => t.includes(nom) && t.includes(thema));
    if (idx < 0) return { gefunden: false, erwartet, zeilen: zeilen.slice(0, 10) };
    const t = zeilen[idx];
    return { gefunden: true, erwartet, texte: t.slice(0, 260), datumOk: t.includes(erwartet), notizOk: notiz ? t.includes(notiz) : true };
  }, { nom, thema, notiz, iso });
}

// 11.09.2026 (campagne, jour 2) — LE BOUTON QUI DISPARAÎT. L'écran ne rend
// « ＋ Schulung » que si AUCUN formulaire n'est ouvert (`{!form && <button…`,
// VerwaltungBereich.jsx). L'enregistrement referme le formulaire, mais s'il
// ÉCHOUE il le laisse ouvert : le geste suivant ne trouve plus le bouton, et
// les onze Schulungen d'après tombent en cascade sur un seul premier échec.
// Un rechargement remet `form` à null : on récupère au lieu de renoncer.
async function chercherBouton(page) {
  return page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-ghost.sm")].find((x) => /schulung/i.test(x.innerText || "") && (x.innerText || "").trim().length < 20);
    if (!b) return false;
    b.scrollIntoView({ block: "center" });
    b.click();
    return true;
  });
}

async function ouvrirFormular(page, o = null) {
  if (await chercherBouton(page)) { await warten(700); return true; }
  // Un formulaire est resté ouvert : on repart d'un écran propre. Recharger
  // ne suffit pas, la page revient à son écran par défaut : on REVIENT aussi
  // à l'écran des Schulungen avant de rechercher le bouton.
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  // 11.09.2026 — LAUF 2, jour 7 (M06) : après le rechargement, la barre latérale
  // n'était pas encore rendue (groupes lus « [] », charge de 26 Chrome) et le bouton
  // restait « absent ». On attend la maison avant de naviguer, puis le bouton
  // jusqu'à 10 s — jamais un délai fixe.
  if (o) { await aufDerMaison(page, o, 30); await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen"); await warten(1200); }
  let ok = false;
  for (let i = 0; i < 20 && !ok; i++) { ok = await chercherBouton(page); if (!ok) await warten(500); }
  await warten(700);
  return ok;
}

export const probe = {
  nom: "rz-vw-schulung",
  braucht: "sitzung",
  origine: "VT2609 · famille vw-schulung (Drehbuch, profil verwaltung) — UP enregistrée",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Verwaltung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen");
    o.ok(nav.ok, `écran Schulungen atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Schulungen inatteignable : " + nav.grund);
      return;
    }
    await o.attendre(1200);
    for (const g of gestenLesen()) {
      const { maId, stunden } = g.params || {};
      try {
        const nom = maName(maId);
        const iso = g.tag; // le jour du geste — jamais une date en dur (contrat §2.4)
        const notiz = `${stunden} h`;

        let lu = await ligneSchulung(page, { nom, thema: THEMA, notiz, iso });
        if (lu.gefunden && lu.datumOk && lu.notizOk) {
          gesteErgebnis(o, g, "PASS", lu, "");
          continue;
        }

        const ouvert = await ouvrirFormular(page, o);
        if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, "bouton « + Schulung » absent de l'écran"); continue; }
        await warten(500);
        if (!(await feld(page, "Thema", THEMA))) { gesteErgebnis(o, g, "FAIL", null, "champ Thema introuvable"); continue; }
        if (!(await feld(page, "Mitarbeiter", nom))) { gesteErgebnis(o, g, "FAIL", null, `option Mitarbeiter « ${nom} » introuvable dans le select`); continue; }
        if (!(await feld(page, "Von", iso))) { gesteErgebnis(o, g, "FAIL", null, "champ Von introuvable"); continue; }
        if (!(await feld(page, "Notiz", notiz))) { gesteErgebnis(o, g, "FAIL", null, "champ Notiz introuvable"); continue; }
        await warten(300);
        const sauve = await klick(page, "Speichern", { tag: "button" });
        if (!sauve) { gesteErgebnis(o, g, "FAIL", null, "bouton « Speichern » introuvable"); continue; }
        // 11.09.2026 — LAUF 2, jour 7 : une seule lecture 1,8 s après « Speichern »
        // rendait cinq FAIL pendant que la ligne arrivait quelques secondes plus tard
        // (M01 relue au geste suivant, M14 au geste d'après). On attend le FAIT jusqu'à
        // 60 s (REZEPTE §7.14) et on mesure combien de temps il a mis.
        const t0 = Date.now();
        let ok = false;
        for (let i = 0; i < 60 && !ok; i++) {
          await warten(1000);
          lu = await ligneSchulung(page, { nom, thema: THEMA, notiz, iso });
          ok = lu.gefunden && lu.datumOk && lu.notizOk;
        }
        o.mesure(`geste:${g.id}:dauer_s`, Math.round((Date.now() - t0) / 100) / 10);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `la liste des Schulungen ne relit pas ${nom} · ${THEMA} · ${lu.erwartet}${notiz ? " · " + notiz : ""}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
