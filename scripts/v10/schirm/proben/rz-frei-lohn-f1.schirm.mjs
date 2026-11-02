// ============================================================
//  VT2609 · LOT F1 — LES DEUX GESTES LIBRES DU LOHN QUI SONT REVENUS
//  ROUGES SANS QUE L'ÉCRAN AIT ÉTÉ VRAIMENT LU (11.09.2026).
//
//  `rz-frei-lohn.schirm.mjs` (la recette soeur du petit matin) a rendu
//  BLOCKED sur deux gestes, et ses propres mesures montrent que le motif
//  n'était pas l'application :
//
//  ① 2026-10-07|lohn|5 — « Kraftstoff-Abzüge 110,00 € lu=false ;
//    Vorschüsse 1 300,00 € lu=false ». Or son `lu` porte, comme texte
//    d'écran, « JOSAN COCKPIT STEUERUNG Monat & Statistik PLANUNG 4
//    Wochenplan … » : elle lisait `document.body.innerText` tronqué à
//    600 caractères, c'est à dire LA BARRE DE MENU, jamais le tableau.
//    Un montant absent des six cents premiers caractères d'une page n'est
//    pas un montant absent de la page. Ici on lit `.content` en entier.
//
//  ② 2026-10-02|lohn|1 — le cycle « Freigabe → double refusée →
//    zurücknehmen avec motif → re-Freigabe ». Ses mesures disent : clic
//    fait, boîte confirmée, et la ligne rend TOUJOURS « 💶 Lohn freigeben »
//    — trois fois de suite. Deux lectures sont possibles, et elle n'avait
//    pas de quoi trancher : soit la porte a REFUSÉ (et le refus se dit dans
//    un toast, `LohnBereich.jsx` l.588-618 : le verrou de document parle
//    AVANT la question, l'erreur de la porte parle après), soit l'écran
//    accepte et n'écrit rien — un défaut de classe A. On mesure donc les
//    TROIS choses que cette recette-là ne regardait pas : le texte de la
//    question, le texte du TOAST, et l'état de la ligne après l'attente du
//    fait. Le verdict nomme ce qui a été lu, jamais ce qui est supposé.
//
//  AUCUNE ÉCRITURE QUE LE DREHBUCH NE DEMANDE : la Freigabe et son retour
//  sont exactement le geste du 02.10 ; la lecture d'octobre ne touche rien.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { aufFaktWarten, frageLesen, frageMitGrund, toasts } from "./rz-frei-f1-gemeinsam.mjs";

const oAdapte = (o) => ({ ...o, attendre: (ms) => new Promise((r) => setTimeout(r, ms)) });

/** L'onglet du bandeau `.seg2` (Lohn-Monat, Nachweis, Konditionen…). */
const tab = (page, label) => page.evaluate((label) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".seg2 button")].find((x) => n(x.innerText) === label);
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, label);

/** LE CORPS DE L'ÉCRAN, PAS LA PAGE. `document.body.innerText` commence par
 *  la barre latérale : tronquer ce texte revient à ne lire que le menu. */
const inhalt = (page, max = 20000) => page.evaluate((max) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  return n(c.innerText || "").slice(0, max);
}, max);

/** Une ligne du tableau du mois : son texte et ses boutons. */
const lohnZeile = (page, idx = 0) => page.evaluate((idx) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("tr.lm-row")][idx];
  if (!tr) return null;
  return { texte: n(tr.innerText).slice(0, 300),
    knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean),
    freigegeben: /freigegeben/i.test(n(tr.innerText)) };
}, idx);

/** Clique, DANS la ligne `idx`, le bouton dont le texte contient `motif`. */
const lohnZeileKnopf = (page, idx, motif) => page.evaluate(({ idx, motif }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("tr.lm-row")][idx];
  if (!tr) return { ok: false, grund: `ligne #${idx} absente` };
  const b = [...tr.querySelectorAll("button")].find((x) => n(x.innerText).includes(motif) && !x.disabled);
  if (!b) return { ok: false, grund: `bouton « ${motif} » absent de la ligne`, knoepfe: [...tr.querySelectorAll("button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, { idx, motif });

/** Valide la boîte de question ouverte (sans motif). */
const frageOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-prim");
  if (!b || b.disabled) return false;
  b.click(); return true;
});

/** LE DATEV N'EST PAS UN ONGLET, C'EST UN BOUTON D'EXPORT.
 *  Mesuré le 11.09 : le bandeau `.seg2` du Lohn porte « Lohn-Monat ·
 *  Mitarbeiter-Verlauf · Nachweis · Büro · Abzüge · Klärung · Konditionen »
 *  et rien d'autre. Le DATEV est le bouton de la barre d'export
 *  (LohnBereich.jsx l.859), il pose une question (décision 1 : il ne sort
 *  QUE ce qui est freigegeben) et rend son toast « DATEV-Export erstellt ». */
async function datevAusloesen(page) {
  const clic = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = document.querySelector(".content") || document.body;
    const b = [...c.querySelectorAll("button")].find((x) => n(x.innerText) === "DATEV" && !x.disabled && x.getBoundingClientRect().height > 0);
    if (!b) return { ok: false, gesehen: [...c.querySelectorAll("button")].map((x) => n(x.innerText)).filter(Boolean).slice(0, 30) };
    b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
  });
  if (!clic.ok) return { ok: false, grund: "aucun bouton « DATEV » actif dans le corps de l'écran", ...clic };
  await warten(900);
  const frage = await frageLesen(page);
  const bestaetigt = await frageOk(page);
  await warten(2000);
  const t = await toasts(page);
  return { ok: (t || []).some((x) => /DATEV/i.test(x)), frage, bestaetigt, toast: t };
}

// ------------------------------------------------------------
//  2026-10-02 — le cycle de la Freigabe, mesuré avec ses messages.
// ------------------------------------------------------------
async function gesteFreigabeZyklus(page, o, g) {
  const lu = {};
  await uhrSetzen(page, "2026-10-02T18:00:00+02:00");
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3400);
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran Lohn hors d'atteinte : ${nav.grund || nav.aktiv}` };
  await warten(1800);
  await tab(page, "Lohn-Monat");
  await warten(1200);
  const sept = await monatSuchenNachLabel(page, oAdapte(o), /September 2026/i);
  lu.monat = sept;
  if (!sept.trouve) return { statut: "BLOCKED", lu, grund: monatFehlschlagSatz("September 2026", sept) };
  await warten(1500);

  // LA LIGNE QUI OFFRE LA FREIGABE *ET* QUI N'EST PAS VERROUILLEE. Mesure du
  // 11.09 : une ligne peut offrir « 💶 Lohn freigeben » et se faire refuser
  // AVANT la question par le verrou documentaire (« Lohn-Freigabe gesperrt:
  // M03 Camille Perrin — Prüfungsschein 375 HIB Hilfsbediener (fehlt) »,
  // LohnBereich.jsx l.594). Ce verrou se voit sur la ligne : un `wchip red`
  // qui porte 🔒 et le nom du type. On l'écarte, et on garde la liste des
  // verrouillés comme mesure — c'est elle qui dit pourquoi la Freigabe est
  // fermée pour les autres.
  const gesperrte = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll("tr.lm-row")]
      .map((r, i) => ({ i, texte: n(r.innerText).slice(0, 160),
        verrou: !!r.querySelector(".wchip.red") }))
      .filter((x) => x.verrou).slice(0, 20);
  });
  lu.gesperrte_zeilen = gesperrte;
  const cible = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const rows = [...document.querySelectorAll("tr.lm-row")];
    const i = rows.findIndex((r) => !r.querySelector(".wchip.red")
      && [...r.querySelectorAll("button")].some((b) => /Lohn freigeben/.test(n(b.innerText))));
    return i < 0 ? null : { idx: i, texte: n(rows[i].innerText).slice(0, 240),
      zeilen: rows.length,
      schon_frei: rows.filter((r) => /freigegeben/i.test(n(r.innerText))).length };
  });
  lu.cible = cible;
  if (!cible) return { statut: "BLOCKED", lu, grund: "aucune ligne du mois n'offre encore « 💶 Lohn freigeben » (toutes libérées, ou toutes verrouillées)" };

  // ---------- ① la Freigabe ----------
  lu.clic1 = await lohnZeileKnopf(page, cible.idx, "Lohn freigeben");
  await warten(900);
  lu.frage1 = await frageLesen(page);
  // Le verrou de document parle AVANT la question : s'il n'y a pas de boîte,
  // c'est qu'un refus a été affiché, et c'est LUI la mesure.
  if (!lu.frage1) {
    lu.toast_refus = await toasts(page);
    lu.zeile_nach_refus = await lohnZeile(page, cible.idx);
    return { statut: "BLOCKED", lu,
      grund: `la porte a refusé la Freigabe AVANT de poser sa question — message lu à l'écran : « ${(lu.toast_refus || []).join(" | ") || "aucun toast capté"} »` };
  }
  lu.ok1 = await frageOk(page);
  const attente1 = await aufFaktWarten(page, async () => {
    const z = await lohnZeile(page, cible.idx);
    return z && z.freigegeben ? z : null;
  }, 45);
  lu.sekunden_freigabe = attente1.sekunden;
  lu.toast_freigabe = await toasts(page);
  lu.zeile_nach_freigabe = attente1.wert || await lohnZeile(page, cible.idx);
  if (!(lu.zeile_nach_freigabe && lu.zeile_nach_freigabe.freigegeben)) {
    return { statut: "FAIL", lu,
      grund: `la question a été confirmée, ${attente1.sekunden} s d'attente, et la ligne ne porte toujours pas « 🔒 freigegeben » : elle rend « ${(lu.zeile_nach_freigabe || {}).knoepfe || []} » ; message lu à l'écran : « ${(lu.toast_freigabe || []).join(" | ") || "aucun toast capté"} »` };
  }

  // ---------- ② la double Freigabe n'est plus offerte ----------
  lu.doppelt = await lohnZeileKnopf(page, cible.idx, "Lohn freigeben");
  lu.doppelt_unmoeglich = !lu.doppelt.ok;

  // ---------- ③ le retour, avec son motif ----------
  lu.clic_zurueck = await lohnZeileKnopf(page, cible.idx, "Freigabe zurücknehmen");
  if (!lu.clic_zurueck.ok) return { statut: "FAIL", lu, grund: `après la Freigabe, la ligne n'offre pas « ↩ Freigabe zurücknehmen » : ${lu.clic_zurueck.grund}` };
  await warten(900);
  lu.frage_zurueck = await frageLesen(page);
  const motif = await frageMitGrund(page, "VT2609 - retour de Freigabe (geste libre du Drehbuch, 02.10)");
  lu.motiv = motif;
  if (!motif.ok) return { statut: "FAIL", lu, grund: `la question du retour n'a pas accepté son motif : ${motif.grund}` };
  const attente2 = await aufFaktWarten(page, async () => {
    const z = await lohnZeile(page, cible.idx);
    return z && !z.freigegeben ? z : null;
  }, 45);
  lu.sekunden_zurueck = attente2.sekunden;
  lu.toast_zurueck = await toasts(page);
  lu.zeile_nach_zurueck = attente2.wert || await lohnZeile(page, cible.idx);
  if (lu.zeile_nach_zurueck && lu.zeile_nach_zurueck.freigegeben)
    return { statut: "FAIL", lu, grund: "le motif a été posé et la ligne reste « 🔒 freigegeben » après le retour" };

  // ---------- ④ la re-Freigabe ----------
  lu.clic2 = await lohnZeileKnopf(page, cible.idx, "Lohn freigeben");
  await warten(900);
  lu.frage2 = await frageLesen(page);
  lu.ok2 = await frageOk(page);
  const attente3 = await aufFaktWarten(page, async () => {
    const z = await lohnZeile(page, cible.idx);
    return z && z.freigegeben ? z : null;
  }, 45);
  lu.sekunden_refreigabe = attente3.sekunden;
  lu.zeile_nach_refreigabe = attente3.wert || await lohnZeile(page, cible.idx);
  lu.toast_refreigabe = await toasts(page);

  // ---------- ⑤ le DATEV de septembre ----------
  await tab(page, "Lohn-Monat");
  await warten(1400);
  lu.datev = await datevAusloesen(page);
  lu.datev_erreicht = !!lu.datev.ok;

  const ok = !!(lu.zeile_nach_freigabe && lu.zeile_nach_freigabe.freigegeben)
    && lu.doppelt_unmoeglich
    && !!(lu.zeile_nach_zurueck && !lu.zeile_nach_zurueck.freigegeben)
    && !!(lu.zeile_nach_refreigabe && lu.zeile_nach_refreigabe.freigegeben)
    && lu.datev_erreicht;
  return { statut: ok ? "PASS" : "FAIL", lu,
    grund: ok
      ? "la correction des Klärungen dans les modules source et le recalcul ne sont pas rejoués ici : ils appartiennent aux familles ks-beleg / ks-lohnabzug, déjà automatisées ; ce geste porte le cycle Freigabe → double refusée → zurücknehmen avec motif → re-Freigabe, et le DATEV de septembre"
      : `cycle incomplet : freigegeben=${!!(lu.zeile_nach_freigabe || {}).freigegeben} · double refusée=${lu.doppelt_unmoeglich} · retour=${!!(lu.zeile_nach_zurueck && !lu.zeile_nach_zurueck.freigegeben)} · re-Freigabe=${!!(lu.zeile_nach_refreigabe || {}).freigegeben} · DATEV=${lu.datev_erreicht}` };
}

// ------------------------------------------------------------
//  2026-10-07 — le Lohn d'octobre et ses retenues, lues dans le CORPS.
// ------------------------------------------------------------
async function gesteOktober(page, o, g) {
  const lu = {};
  await uhrSetzen(page, "2026-10-07T18:00:00+02:00");
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3400);
  let nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  // Un menu pas encore monté n'est pas un écran absent : on laisse au rendu
  // le temps d'écrire ses entrées avant de conclure (leçon du 11.09).
  for (let i = 0; !nav.ok && i < 3; i++) { await warten(2500); nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)"); }
  lu.navi = nav;
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran Lohn hors d'atteinte : ${nav.grund || nav.aktiv}` };
  await warten(1800);
  await tab(page, "Lohn-Monat");
  await warten(1200);
  const okt = await monatSuchenNachLabel(page, oAdapte(o), /Oktober 2026/i);
  lu.monat = okt;
  if (!okt.trouve) return { statut: "BLOCKED", lu, grund: monatFehlschlagSatz("Oktober 2026", okt) };
  await warten(1800);

  const corps = await inhalt(page, 20000);
  lu.monat_zeilen = await page.evaluate(() => document.querySelectorAll("tr.lm-row").length);
  lu.reiter = await page.evaluate(() => [...document.querySelectorAll(".seg2 button")]
    .map((b) => String(b.innerText || "").replace(/\s+/g, " ").trim()));
  // LES RETENUES NE VIVENT PAS DANS LA LISTE DU MOIS. Le bandeau du Lohn porte
  // un onglet « Abzüge » : c'est là que la retenue Kraftstoff et le Vorschuss
  // se lisent, ligne par ligne, et c'est là qu'on va les chercher.
  await tab(page, "Abzüge");
  await warten(1800);
  const abz = String(await inhalt(page, 20000)).replace(/ /g, " ");
  lu.abzuege_anfang = abz.slice(0, 4000);
  // LES DEUX RETENUES SONT DES SOMMES, PAS DES CHIFFRES ÉCRITS. L'onglet
  // Abzüge rend une LIGNE par Vorschuss (150 + 250 + 200 + 400 + 300) et une
  // ligne par écart de Beleg : « 1 300,00 € » et « 110,00 € » ne sont écrits
  // nulle part tels quels. On additionne donc ce que l'écran porte, section
  // par section, et c'est la somme qui décide.
  const sektionSummen = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const euro = (t) => [...String(t).replace(/ /g, " ").matchAll(/(-?\d[\d .]*),(\d{2}) ?€/g)]
      .map((m) => Number((m[1].replace(/[ .]/g, "") + "." + m[2])));
    // UNE SECTION NE RANGE PAS TOUJOURS SES LIGNES DANS UN TABLEAU. Mesuré le
    // 11.09 : « VORSCHÜSSE » rend un <tbody>, « KRAFTSTOFF-ABZÜGE (5) » rend
    // une `.kf-saldozeile` par écart de Beleg (LohnabzuegeTab.jsx, AbzugZeile
    // l.127). Chercher un <tr> dans la seconde donne zéro ligne, donc une
    // somme de zéro, donc un faux manque.
    const reihen = (x) => {
      const tr = [...x.querySelectorAll("tbody tr")];
      if (tr.length) return tr;
      const z = [...x.querySelectorAll(".kf-saldozeile")];
      if (z.length) return z;
      const k = [...x.querySelectorAll(".kf-liste > .kf-item")];
      if (k.length) return k;
      return [...x.querySelectorAll(".kf-item")];
    };
    const secs = [...document.querySelectorAll("section.sec")].map((x) => ({
      titel: n((x.querySelector(".sec-t") || {}).innerText),
      zeilen: reihen(x).map((r) => n(r.innerText).slice(0, 240)),
    }));
    const somme = (titelMuster, spalte) => {
      const s = secs.find((x) => titelMuster.test(x.titel));
      if (!s) return null;
      let t = 0;
      for (const z of s.zeilen) { const e = euro(z); if (e.length) t += spalte === "erste" ? e[0] : e[e.length - 1]; }
      return Math.round(t * 100) / 100;
    };
    return { titel: secs.map((x) => x.titel),
      vorschuss: somme(/VORSCH/i, "erste"),
      vorschuss_zeilen: (secs.find((x) => /VORSCH/i.test(x.titel)) || {}).zeilen || [],
      kraftstoff: somme(/KRAFTSTOFF/i, "erste"),
      kraftstoff_zeilen: (secs.find((x) => /KRAFTSTOFF/i.test(x.titel)) || {}).zeilen || [] };
  });
  lu.abzug_sektionen = sektionSummen.titel;
  lu.vorschuss_summe = sektionSummen.vorschuss;
  lu.kraftstoff_summe = sektionSummen.kraftstoff;
  lu.abzug_zeilen = [...(sektionSummen.vorschuss_zeilen || []), ...(sektionSummen.kraftstoff_zeilen || [])].slice(0, 30);
  // Les montants s'écrivent avec l'espace insécable de `eur()` : on normalise
  // tous les blancs avant de comparer (leçon « montants et casse à l'écran »).
  const plat = (String(corps) + " ||ABZUEGE|| " + abz).replace(/ /g, " ");
  lu.summe_abzuege = [...plat.matchAll(/(-?[\d .]+,\d{2}) ?€/g)].map((m) => m[1]).slice(0, 60);
  lu.a110 = lu.kraftstoff_summe === 110 || /110,00 ?€/.test(plat);
  lu.a1300 = lu.vorschuss_summe === 1300 || /1[ .]300,00 ?€/.test(plat);
  lu.korpus_anfang = String(corps).replace(/ /g, " ").slice(0, 900);
  await tab(page, "Lohn-Monat");
  await warten(1200);

  // ---------- les trente Nachweise, homme par homme et mois par mois ----------
  // Le Nachweis ne rend rien tant qu'aucun homme n'est choisi (« Bitte einen
  // Mitarbeiter wählen ») : on les prend tous, pour les deux mois de la
  // campagne, et on compte ceux qui portent vraiment des heures.
  await tab(page, "Nachweis");
  await warten(1800);
  const namen = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".content select")]
      .find((x) => [...x.options].some((o) => /Mitarbeiter w/i.test(o.text || "")));
    return sel ? [...sel.options].map((o) => String(o.text || "").trim()).filter((t) => /^M\d\d /.test(t)) : [];
  });
  lu.nachweis_namen = namen.length;
  const nachweise = [];
  for (const monat of ["Oktober 2026", "September 2026"]) {
    for (const nom of namen) {
      const pose = await page.evaluate(({ nom, monat }) => {
        const setzen = (el, v) => {
          Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(el, v);
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const sels = [...document.querySelectorAll(".content select")];
        const sMa = sels.find((x) => [...x.options].some((o) => /Mitarbeiter w/i.test(o.text || "")));
        const sMo = sels.find((x) => [...x.options].some((o) => String(o.text || "").trim() === monat));
        if (!sMa) return false;
        const oMa = [...sMa.options].find((o) => String(o.text || "").trim() === nom);
        if (!oMa) return false;
        setzen(sMa, oMa.value);
        if (sMo) { const oMo = [...sMo.options].find((o) => String(o.text || "").trim() === monat); if (oMo) setzen(sMo, oMo.value); }
        return true;
      }, { nom, monat });
      if (!pose) { nachweise.push({ nom, monat, ok: false, grund: "sélecteur absent" }); continue; }
      await warten(700);
      const t = String(await inhalt(page, 6000)).replace(/ /g, " ");
      const stunden = (t.match(/(\d+[:,.]\d+)\s*h/i) || [])[1] || null;
      const leer = /Bitte einen Mitarbeiter/i.test(t);
      nachweise.push({ nom, monat, ok: !leer && t.includes(nom.slice(0, 3)), stunden,
        zeilen: await page.evaluate(() => document.querySelectorAll(".content tbody tr").length) });
    }
  }
  lu.nachweise = nachweise.map((x) => `${x.monat} · ${x.nom} · ${x.ok ? "rendu" : "vide"}${x.zeilen != null ? " · " + x.zeilen + " lignes" : ""}`);
  lu.nachweise_gerendert = nachweise.filter((x) => x.ok).length;
  lu.nachweise_erwartet = namen.length * 2;
  // « Nachweis-Füllgrad » : cherché dans TOUT src/ — le mot n'existe dans aucun
  // composant, aucun libellé, aucune règle. Ce n'est pas une mesure que l'écran
  // refuse de rendre : c'est une notion que l'application ne porte pas.
  lu.fuellgrad_im_schirm = await page.evaluate(() => /F[üu]llgrad/i.test((document.body.innerText || "")));

  // ---------- le DATEV : un BOUTON de la barre d'export, sur Lohn-Monat ----------
  await tab(page, "Lohn-Monat");
  await warten(1600);
  lu.datev = await datevAusloesen(page);
  lu.datev_erreicht = !!lu.datev.ok;

  const manque = [];
  if (!lu.a110) manque.push(`la retenue Kraftstoff de 110,00 € (somme lue dans l'onglet Abzüge : ${lu.kraftstoff_summe == null ? "—" : lu.kraftstoff_summe.toFixed(2).replace(".", ",")} €)`);
  if (!lu.a1300) manque.push(`les Vorschüsse de 1 300,00 € (somme lue dans l'onglet Abzüge : ${lu.vorschuss_summe == null ? "—" : lu.vorschuss_summe.toFixed(2).replace(".", ",")} €)`);
  if (!lu.datev_erreicht) manque.push(`l'export DATEV (${(lu.datev || {}).grund || "non déclenché"})`);
  // Audit 3 (08.10) : zéro homme lu donnait « 0 rendu sur 0 attendu », un vert
  // qui ne pouvait pas rougir. Le choix du Mitarbeiter du Nachweis est une
  // JosanWahl depuis la clause 459 : `.content select` ne le voit plus.
  if (!namen.length) manque.push("les Nachweise : aucun Mitarbeiter lu dans le choix du Nachweis (le sélecteur n'est plus un <select>, il faut _hauswahl.mjs)");
  else if (lu.nachweise_gerendert !== lu.nachweise_erwartet) manque.push(`les ${lu.nachweise_erwartet} Nachweise (rendus : ${lu.nachweise_gerendert})`);
  if (!lu.fuellgrad_im_schirm) manque.push("le « Nachweis-Füllgrad » : le mot n'existe dans AUCUN composant de src/ (cherché) ni sur cet écran — l'application ne porte pas cette notion");
  return { statut: manque.length ? "BLOCKED" : "PASS", lu,
    grund: manque.length
      ? `l'écran du Lohn d'octobre ne rend pas : ${manque.join(" ; ")}`
      : "tout ce que la phrase nomme est relu à l'écran" };
}

export const probe = {
  nom: "rz-frei-lohn-f1",
  braucht: "sitzung",
  origine: "VT2609 · lot F1, les deux gestes libres du Lohn re-mesurés (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    for (const g of [...gesten].sort((a, b) => String(a.tag).localeCompare(String(b.tag)))) {
      const was = (g.params || {}).was;
      // 08.10.2026, audit 3 : LA GARDE DE FENÊTRE. Ce corps pose l'horloge au
      // 02.10 et au 07.10 et libère la paie de SEPTEMBRE : il est écrit pour le
      // LAUF 2. Appelé par un geste d'une autre fenêtre (le LAUF 3 joue du
      // 26.11 au 09.12), il reculerait l'horloge et écrirait une Freigabe sur
      // un mois que ce lauf ne joue pas. On refuse avant d'agir, motif nommé.
      if (!/^2026-10-/.test(String(g.tag || ""))) {
        gesteErgebnis(o, g, "BLOCKED", { tag: g.tag, was },
          `rz-frei-lohn-f1 est écrit pour octobre 2026 (horloge au 02.10 et au 07.10, Freigabe de septembre) : le geste du ${g.tag} est hors de sa fenêtre, rien n'est ouvert ni posé`);
        continue;
      }
      try {
        const r = was === "freigabe-zyklus" ? await gesteFreigabeZyklus(page, o, g)
          : was === "oktober" ? await gesteOktober(page, o, g)
            : { statut: "BLOCKED", grund: `geste « ${was} » inconnu de cette recette` };
        gesteErgebnis(o, g, r.statut, r.lu === undefined ? null : r.lu, r.grund || "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
