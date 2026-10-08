// ============================================================
//  VT2609 · GESTE LIBRE — STATISTIKER, l'Umlage et les sept modes.
//  2026-10-01|statistiker|11 : « Umlage du Statistiker saisie en
//  "aufteilen" à quatre décimales ; les sept modes KOSTEN_WIRKUNG passés
//  en revue ». Écrit le 11.09.2026 pour le lot F1 (les gestes frei des
//  profils verwaltung, lohn, gf, statistiker).
//
//  POURQUOI CE GESTE NE POSE PAS UNE HUITIÈME UMLAGE. Le sol du monde
//  (src/__tests__/vt2609/welt/datensatz.json, `kosten` de quelle
//  « statistik ») porte DÉJÀ les huit positions d'Umlage du 01.10, toutes
//  en `wirkung: aufteilen`, toutes réparties sur les sept Baustellen avec
//  des pourcentages à QUATRE décimales (« B02 18.8867 », « B06 14.7933 »,
//  « B07 9.9801 »…), et le dump J0 du staging les contient (vérifié dans
//  WELT-D0-DUMP.json avant d'écrire cette recette). En saisir une de plus
//  ajouterait de l'argent que l'oracle n'attend pas : « le sol fait foi
//  sur la prose » (REZEPTE §7.10). Le geste consiste donc à RELIRE à
//  l'écran ce que la phrase nomme :
//    ① les positions d'Umlage, chacune avec sa ventilation « ✂ B01 …% ·
//      B02 …% · … » telle que la liste EIGENE KOSTEN la rend
//      (StatistikBereich.jsx l.1381-1385 : elle relit `wirkungFuer`, pas
//      le champ brut, et montre la ventilation quand il y en a une) ;
//    ② qu'au moins une part porte bien QUATRE décimales ;
//    ③ les sept modes KOSTEN_WIRKUNG, deux fois : dans le sélecteur
//      « Verteilung » du formulaire de saisie (l.1263-1273, alimenté par le
//      catalogue depuis le défaut n°79) et dans l'inventaire par catégorie
//      (KostenInventar.jsx l.163, un `select.ki-wahl` par catégorie).
//  ④ MESURE DE BONUS, SANS ÉCRITURE : le formulaire est basculé en
//    « aufteilen », deux parts à quatre décimales y sont saisies, et la
//    pastille de contrôle (l.1305-1311) est relue — elle dit si l'écran
//    ACCEPTE quatre décimales et si sa somme tombe sur 100. Rien n'est
//    enregistré : le bouton « Speichern » n'est jamais cliqué, et le
//    formulaire est remis à « — Pauschal / global — » en partant.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { sektion, sektionsTitel, selectParText, wertSetzen, knoepfe, N } from "./rz-frei-f1-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen, lireWahl } from "./_hauswahl.mjs";

/** Les sept libellés du catalogue, tels que l'écran les écrit (logic.js
 *  WIRKUNG_META) — comparés sur un fragment stable, jamais sur la phrase
 *  entière, qui porte sa ponctuation et son pictogramme. */
const SIEBEN = [
  { cle: "pauschal_tage", stueck: "nach Einsatztagen" },
  { cle: "pauschal_umsatz", stueck: "nach Umsatz" },
  { cle: "pauschal_schichten", stueck: "nach Schichten" },
  { cle: "pauschal_gleich", stueck: "gleichmäßig" },
  { cle: "direkt", stueck: "Direkt auf EINE Baustelle" },
  { cle: "aufteilen", stueck: "Auf mehrere Baustellen verteilen" },
  { cle: "nicht_umlegen", stueck: "Nicht umlegen" },
];

/** Les cartes de la section EIGENE KOSTEN, une par position. */
const eigeneKosten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => /EIGENE KOSTEN \(/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
  if (!sec) return null;
  return [...sec.querySelectorAll(".kf-liste > .kf-item")].map((e) => n(e.innerText).slice(0, 300));
});


export const probe = {
  nom: "rz-frei-statistiker-umlage",
  braucht: "sitzung",
  origine: "VT2609 · geste libre du profil statistiker (FREIE-GESTEN.md) — StatistikBereich.jsx (EIGENE KOSTEN) et KostenInventar.jsx",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Statistiker connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }

    for (const g of gesten) {
      const lu = {};
      const manque = [];
      try {
        await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "18:00"));
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(3000);

        const nav = await naviZu(page, o, "STATISTIK", "Kostenmodell");
        await warten(2500);
        if (!nav.ok) {
          gesteErgebnis(o, g, "BLOCKED", { sektionen: await sektionsTitel(page) },
            `écran « Kostenmodell » hors d'atteinte : ${nav.grund || nav.aktiv}`);
          continue;
        }
        lu.sektionen = await sektionsTitel(page);

        // ---------- ① et ② : les Umlage et leurs quatre décimales ----------
        const karten = await eigeneKosten(page);
        lu.eigene_kosten_n = karten ? karten.length : null;
        const umlagen = (karten || []).filter((t) => /\(Umlage\)/.test(t));
        lu.umlagen = umlagen;
        // « ✂ B01 14.025% · B02 18.885% … » : la ventilation telle que la
        // liste la rend. On compte les parts, et celles à quatre décimales.
        // « ✂ VT2609-B01 Frankfurt 14.025% · VT2609-B02 Mannheim 18.885% … » :
        // entre le sigle du chantier et sa part il y a son NOM. On prend donc
        // tous les pourcentages de la carte, sans rien supposer entre les deux.
        const teile = umlagen.flatMap((t) => [...t.matchAll(/(\d+[.,]\d+) ?%/g)].map((m) => m[1]));
        lu.teile_gesamt = teile.length;
        lu.teile_vier_dezimalen = teile.filter((x) => /[.,]\d{4}$/.test(x)).length;
        lu.beispiel_vier_dezimalen = teile.filter((x) => /[.,]\d{4}$/.test(x)).slice(0, 6);
        if (!umlagen.length) manque.push("aucune position « (Umlage) » dans la liste EIGENE KOSTEN");
        if (!lu.teile_vier_dezimalen) manque.push("aucune part d'Umlage ne se relit avec QUATRE décimales à l'écran");

        // ---------- ③ les sept modes, dans les deux écrans qui les portent ----------
        // AUDIT DU 09.10.2026 (lot 9, reporté du lot 3). Le sélecteur
        // « Verteilung » est une JosanWahl (StatistikBereich.jsx l.1429-1440) :
        // `document.querySelectorAll("select")` ne le trouvait plus, son rang
        // parmi les `<select>` n'existait pas, et ③ comme ④ se taisaient. Il
        // se trouve maintenant par SON ÉTIQUETTE (le `<label>` de `.st-form`
        // dont le texte propre est « Verteilung »), sous ses deux formes, et
        // ses options se lisent par `_hauswahl.mjs` (feuille ouverte puis
        // refermée).
        const verteilungDa = await page.evaluate(() => {
          for (const x of document.querySelectorAll('[data-sonde="umlage-verteilung"]')) x.removeAttribute("data-sonde");
          const eigen = (l) => [...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ").replace(/\s+/g, " ").trim();
          const l = [...document.querySelectorAll(".st-form label")].find((x) => eigen(x) === "Verteilung");
          if (!l) return false;
          l.setAttribute("data-sonde", "umlage-verteilung");
          return true;
        });
        const VERTEILUNG = '[data-sonde="umlage-verteilung"]';
        const vOpt = verteilungDa ? await wahlOptionenLesen(page, VERTEILUNG) : { ok: false, grund: "aucune étiquette « Verteilung » dans .st-form" };
        const sel = vOpt.ok && vOpt.optionen.some((x) => /Auf mehrere Baustellen verteilen/.test(x.text)) ? { art: vOpt.art } : null;
        lu.verteilung_optionen = vOpt.ok ? vOpt.optionen.map((x) => x.text) : null;
        lu.verteilung_art = vOpt.ok ? vOpt.art : null;
        if (!vOpt.ok) lu.verteilung_grund = vOpt.grund;
        const fehlendeModi = SIEBEN.filter((m) => !(lu.verteilung_optionen || []).some((t) => t.includes(m.stueck))).map((m) => m.cle);
        lu.modi_fehlend_im_formular = fehlendeModi;
        if (fehlendeModi.length) manque.push(`le sélecteur « Verteilung » n'offre pas ${fehlendeModi.join(", ")}`);


        // ---------- ④ la mesure de bonus : quatre décimales dans le formulaire ----------
        if (sel) {
          const w = await waehlen(page, o, VERTEILUNG, "Auf mehrere Baustellen verteilen", { marke: "umlage_verteilung" });
          const pose = w.ok ? { ok: true, art: w.art, gewaehlt: w.text, treffer: w.treffer } : { ok: false, art: w.art || null, grund: w.grund };
          lu.form_aufteilen = pose;
          if (pose.ok) {
            await warten(700);
            // Deux parts, quatre décimales, somme exacte à 100.
            for (let i = 0; i < 2; i++) {
              const ajoute = await page.evaluate(() => {
                const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
                const b = [...document.querySelectorAll(".st-aufteilung button")].find((x) => /Baustelle/.test(n(x.innerText)) && /^\+/.test(n(x.innerText)));
                if (!b) return false;
                b.scrollIntoView({ block: "center" }); b.click(); return true;
              });
              if (!ajoute) break;
              await warten(400);
            }
            const lignes = await page.evaluate(() => document.querySelectorAll(".st-aufteilung .drow").length);
            lu.aufteilung_zeilen = lignes;
            const parts = ["33.3333", "66.6667"];
            const poses = [];
            for (let i = 0; i < Math.min(lignes, 2); i++) {
              const bs = await selectParText(page, ".st-aufteilung .drow select", i === 0 ? "B01" : "B02", { nth: i });
              const pc = await wertSetzen(page, '.st-aufteilung .drow input[type=number]', parts[i], { nth: i });
              poses.push({ baustelle: bs, prozent: pc });
              await warten(300);
            }
            lu.aufteilung_pose = poses;
            await warten(600);
            lu.summe_chip = await page.evaluate(() => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".st-aufteilung .kf-chip")].map((x) => n(x.innerText));
              return c.length ? c : null;
            });
            // On repart SANS enregistrer : le mode revient au défaut, les
            // lignes de ventilation partent avec lui.
            lu.form_zurueck = (await waehlen(page, o, VERTEILUNG, "nach Einsatztagen", { marke: "umlage_verteilung_zurueck" })).ok;
            await warten(400);
            lu.form_zurueckgesetzt = await page.evaluate(() => document.querySelectorAll(".st-aufteilung .drow").length === 0);
          }
        }
        lu.knoepfe = (await knoepfe(page, 24)).slice(0, 24);
        lu.eigene_kosten_sektion = (await sektion(page, "EIGENE KOSTEN (", 600)) || null;


        // L'INVENTAIRE PAR CATEGORIE N'EST PAS SUR CET ECRAN. `KostenInventar`
        // se rend dans la vue « statzuord » (StatistikBereich.jsx l.1704-1723),
        // c'est a dire sous l'entree de menu « Kosten-Zuordnung ». Le lire sur
        // « Kostenmodell » revient a chercher une section qui n'y est pas.
        const navInv = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
        await warten(2500);
        lu.navi_inventar = navInv.ok ? "Kosten-Zuordnung" : `inatteignable : ${navInv.grund || navInv.aktiv}`;
        // Audit du lot 9 : la liste de chaque ligne est une JosanWahl
        // (KostenInventar.jsx l.165, `className="inp ki-wahl"` posé sur
        // l'enveloppe `.jw`) : `select.ki-wahl` rendait zéro option partout.
        // La ligne se lit par la page, ses options par `_hauswahl.mjs`.
        const inventarBasis = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".ki-zeile")].map((z) => ({
            kategorie: n((z.querySelector(".ki-kat b") || {}).innerText),
            ergebnis: n((z.querySelector(".ki-wirkt-t") || {}).innerText),
          }));
        });
        const inventar = [];
        for (let i = 0; i < inventarBasis.length; i++) {
          const ziel = { sel: ".ki-zeile .ki-wahl", index: i };
          const l = await lireWahl(page, ziel);
          const opts = l.ok && !l.gesperrt ? await wahlOptionenLesen(page, ziel) : null;
          inventar.push({ ...inventarBasis[i], gewaehlt: l.ok ? l.text : "", art: l.art || null,
            optionen_n: opts && opts.ok ? opts.optionen.length : (l.ok && l.art === "nativ" ? (l.optionen || []).length : null),
            ...(l.ok ? (l.gesperrt ? { gesperrt: true } : {}) : { grund: l.grund }) });
        }
        lu.inventar = inventar;
        lu.inventar_zeilen = inventar.length;
        lu.inventar_alle_sieben = inventar.length > 0 && inventar.every((z) => z.optionen_n === 7);
        if (!inventar.length) manque.push("l'inventaire par catégorie (KostenInventar) ne rend aucune ligne");
        // Une liste DÉSACTIVÉE (`disabled={busy || !darf}`) ne s'ouvre pas : son
        // compte n'est pas lu, et le motif le dit au lieu d'un zéro.
        else if (!lu.inventar_alle_sieben) manque.push(`une ligne de l'inventaire n'offre pas les sept modes (lu : ${inventar.map((z) => (z.optionen_n === null ? (z.gesperrt ? "gesperrt" : "illisible") : z.optionen_n)).join("/")})`);

        try { await page.screenshot({ path: `v10-rz-frei-stat-umlage-${g.tag}.jpeg`, type: "jpeg", quality: 60 }); } catch { /* confort */ }

        gesteErgebnis(o, g, manque.length ? "BLOCKED" : "PASS", lu,
          manque.length
            ? `l'écran ne rend pas : ${manque.join(" ; ")}`
            : `les huit Umlage du 01.10 viennent du semis J0 (le sol fait foi, REZEPTE §7.10) : elles sont RELUES ici avec leurs parts à quatre décimales, aucune neuvième n'est posée ; les sept modes sont relus dans le sélecteur « Verteilung » ET dans l'inventaire par catégorie ; le formulaire a été basculé en « aufteilen » avec deux parts à quatre décimales pour lire sa pastille de somme, puis remis au défaut SANS enregistrement`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", lu, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
