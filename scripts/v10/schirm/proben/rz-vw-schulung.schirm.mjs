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
import { gestenLesen, gesteErgebnis, maName, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs"; // aufDerMaison sert aussi après un rechargement (ouvrirFormular)
import { labelFeld, labelWaehlen, knopfIn } from "./_rz-lot7-gemeinsam.mjs";

const THEMA = "Sicherheitsunterweisung (UP)";

// ============================================================
//  AUDIT LOT 7 (08.10.2026) · LES QUINZE GESTES DU LAUF 3 PASSENT ICI.
//  (1) Le Mitarbeiter est une JosanWahl depuis la clause 459 :
//      `feld(page, "Mitarbeiter", nom)` rendait faux et chaque geste sortait
//      FAIL « option introuvable dans le select ». Il se choisit par
//      `waehlen()` (étiquette exacte « Mitarbeiter (leer = alle) »).
//  (2) Thema, Von, Notiz se cherchaient par sous-chaîne dans toute la page
//      (« von » est contenu dans bien des libellés) : étiquettes exactes,
//      dans le formulaire de la section, chaque valeur relue.
//  (3) LA RELECTURE PRENAIT LA PREMIÈRE LIGNE DE L'HOMME. La liste garde les
//      Schulungen du LAUF 2 (même homme, même Thema, fin septembre) : la
//      première ligne trouvée était l'ancienne, sa date n'était jamais celle
//      du geste, et la ligne neuve, bien écrite, ne se relisait jamais (les
//      FAIL « ne relit pas … 30.09.26 · 8 h » du LAUF 2 ont cette forme). La
//      ligne se cherche désormais par TOUS ses faits à la fois, cellule par
//      cellule : Thema et heures, homme, date du geste.
// ============================================================

/** La ligne du tableau des Schulungen qui porte À LA FOIS `thema` (avec
 *  `notiz`), `nom` et la date du geste en tête de sa période, calculée CÔTÉ
 *  NAVIGATEUR (même moteur que `tag()`, VerwaltungBereich.jsx :
 *  `dateLabel(new Date(iso))`, année sur deux chiffres). */
async function ligneSchulung(page, { nom, thema, notiz, iso }) {
  return page.evaluate(({ nom, thema, notiz, iso }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const erwartet = new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" });
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^AUSBILDUNG & SCHULUNGEN \(\d+\)/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    const rows = sek ? [...sek.querySelectorAll(".vw-tbl tbody tr")] : [];
    const zellen = rows.map((r) => [...r.querySelectorAll("td")].map((td) => n(td.innerText)));
    const themaZelle = `🎓 ${thema}${notiz ? " · " + notiz : ""}`;
    const meine = zellen.filter((c) => c[1] === nom || String(c[1] || "").startsWith(nom + " ·"));
    const treffer = meine.find((c) => c[0] === themaZelle && String(c[2] || "").startsWith(erwartet));
    if (!treffer) return { gefunden: false, sektion: !!sek, erwartet, zeilen: meine.map((c) => c.slice(0, 3).join(" | ")).slice(0, 10) };
    return { gefunden: true, erwartet, texte: treffer.join(" | ").slice(0, 260), datumOk: true, notizOk: true };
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
        // Le formulaire de LA section des Schulungen, marqué.
        const F = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          for (const x of document.querySelectorAll('[data-sonde="lot7-schulung"]')) x.removeAttribute("data-sonde");
          const sek = [...document.querySelectorAll("section.sec")].find((s) => /^AUSBILDUNG & SCHULUNGEN \(\d+\)/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
          const f = sek && [...sek.querySelectorAll(".kf-item.blau")].find((x) => x.querySelector(".fp-form"));
          if (!f) return null;
          f.setAttribute("data-sonde", "lot7-schulung");
          return '[data-sonde="lot7-schulung"]';
        });
        if (!F) { gesteErgebnis(o, g, "BLOCKED", null, "le formulaire « ＋ Schulung » ne s'ouvre pas dans la section AUSBILDUNG & SCHULUNGEN"); continue; }
        const schritte = [
          ["Thema", () => labelFeld(page, "Thema", THEMA, { innerhalb: F })],
          ["Mitarbeiter", () => labelWaehlen(page, o, "Mitarbeiter (leer = alle)", nom, { innerhalb: F })],
          ["Von", () => labelFeld(page, "Von", iso, { innerhalb: F })],
          ["Notiz", () => labelFeld(page, "Notiz", notiz, { innerhalb: F })],
        ];
        let rate = null;
        for (const [nomChamp, fn] of schritte) {
          const r = await fn();
          if (!r.ok) { rate = `${nomChamp} : ${r.grund}`; break; }
        }
        if (rate) { await knopfIn(page, F, "Abbrechen", { genau: true }); gesteErgebnis(o, g, "FAIL", null, `formulaire « ＋ Schulung » : ${rate}`); continue; }
        const sauve = await knopfIn(page, F, "Speichern", { genau: true });
        if (!sauve.ok) { gesteErgebnis(o, g, "FAIL", null, `Speichern : ${sauve.grund}`); continue; }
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
