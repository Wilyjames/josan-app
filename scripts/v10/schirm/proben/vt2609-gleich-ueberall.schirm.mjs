// ============================================================
//  VT2609 · LAUF 3 · « MÊME NOMBRE PARTOUT » — dix valeurs du monde, relues
//  sur TOUS les écrans qui les montrent.
//  (Concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §7 : « une
//  valeur du monde se relit sur tous les écrans qui la montrent, et les
//  lectures doivent être égales entre elles et à l'oracle. Un écart entre deux
//  écrans est un défaut de classe A même quand l'un des deux dit vrai ».)
//
//  LA LOI EST AILLEURS, ET ELLE EST PURE. Le juge est `gleichUeberall`
//  (_vt2609-gleichheit.mjs) : il nomme la PAIRE fautive, pas seulement l'écart
//  à l'oracle, et il distingue quatre états — d'accord, écart, UN SEUL
//  lecteur, aucun lecteur. Les deux derniers ne sont ni verts ni rouges : ils
//  passent par `o.ohneMessung` et disent lesquels des écrans sont restés
//  muets. Un banc l'éprouve avec un témoin positif et un témoin négatif.
//
//  LES LECTEURS SONT CEUX DES SONDES EXISTANTES, factorisés dans
//  `_vt2609-leser.mjs` plutôt que recopiés : le jour où une ancre bouge, les
//  deux sondes suivent ensemble.
//
//  CE QUE CETTE SONDE NE PEUT PAS CROISER, ET LE DIT. Deux lignes du tableau
//  §7 n'ont, dans l'app d'aujourd'hui, qu'un seul lecteur chiffré et ancré :
//    · les HEURES d'une Schicht — la Zeiterfassung les montre (`ze-plan`), et
//      c'est `vt2609-zeiterfassung` qui les juge contre le sol, ligne par
//      ligne ; aucun second écran ne rend ces minutes par une ancre ;
//    · les NACHWEISE du mois — le Stundenzettel rend le Lohnkosten-Gesamt d'UN
//      homme pour UN mois (`vt2609-nachweis-oracle`), le Datencenter rend la
//      complétude d'un paquet de Kasten (`vt2609-nachweis-paket`) : ce sont
//      deux COMPTES différents, et les fondre sous un seul chiffre serait
//      précisément la faute que la règle veut empêcher.
//  Les deux sont nommées à la fin, par un troisième état.
//
//  LECTURE SEULE. Aucune écriture, aucun geste métier : seules des
//  sélections dans des listes (Baustelle, onglet) et des lectures.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, KEYS, BAUSTELLE, anfang, zahl } from "./_vt2609-gemeinsam.mjs";
import { rentabilitaetLesen, wirtschaftLesen,
  kraftstoffAnsichten, belegeSumme, gleichUeberall, lesung, lesungZahl } from "./_vt2609-leser.mjs";
import { waehlen } from "./_hauswahl.mjs";

/** Le témoin NÉGATIF du cahier : B04 est le chantier déficitaire, et son
 *  résultat (−1 943,72 €) est le nombre le plus facile à confondre d'un écran
 *  à l'autre (signe, parenthèses, couleur). Le témoin POSITIF est B01, le
 *  chantier « très rentable ». Les deux sont lus dans le sol, pas choisis. */
const NEGATIF = "B04";
const POSITIF = "B01";

/** La somme, qui rend `null` dès qu'une seule lecture manque — un total à
 *  trous n'est pas un total ([[une-source-absente-et-un-zero-disent-deux-choses]]). */
const summeOderNull = (werte) => (werte.some((v) => v == null) ? null
  : Math.round(werte.reduce((s, v) => s + Number(v), 0) * 100) / 100);

/** La ligne de Rentabilität d'une Baustelle, en nombres. */
function rentZeile(t, name) {
  if (!t) return null;
  const z = t.zeilen.find((r) => (r[0] || "").includes(name));
  if (!z) return null;
  const v = (champ) => (t.spalten[champ] >= 0 ? zahl(z[t.spalten[champ]]) : null);
  return { roh: z, erloes: v("erloes"), lohn: v("lohn"), kraftstoff: v("kraftstoff"),
    material: v("material"), kosten: v("kosten"), gewinn: v("gewinn") };
}

/** La ligne « Summe » du tableau, si l'écran la rend. */
function rentSumme(t) {
  if (!t) return null;
  const z = t.zeilen.find((r) => /summe|gesamt|total/i.test(r[0] || ""));
  if (!z) return null;
  const v = (champ) => (t.spalten[champ] >= 0 ? zahl(z[t.spalten[champ]]) : null);
  return { roh: z, erloes: v("erloes"), lohn: v("lohn"), kraftstoff: v("kraftstoff"),
    material: v("material"), kosten: v("kosten"), gewinn: v("gewinn") };
}

export const probe = {
  nom: "vt2609-gleich-ueberall",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json (statistik, lohnBaustelle, lohnTotal, kosten) relu sur Rentabilität, Wirtschaft et le Leitstand Kraftstoff — concept §7 règle « même nombre partout »",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;

    // ---------- ① RENTABILITÄT JE BAUSTELLE (sept lignes et un total).
    const nav1 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(nav1.ok, `écran Rentabilität je Baustelle atteint${nav1.ok ? "" : " — " + nav1.grund}`);
    let rent = null;
    const rentJeKey = {};
    if (nav1.ok) {
      await o.attendre(2000);
      // La période « Jahr » : l'oracle `statistik` est calculé sur l'année.
      // AUDIT 8, 08.10.2026 : la période se pose sur le `PeriodSwitch` de
      // StatistikBereich.jsx l.204 (quatre boutons dans `.st-period .seg`,
      // le quatrième est « Jahr »), jamais sur le premier « Jahr » de la
      // page ; il n'y a aucun <select> de période. Elle est RELUE ensuite.
      const periode = await page.evaluate(() => {
        const bs = [...document.querySelectorAll(".st-period .seg button")];
        if (bs.length !== 4) return { gesetzt: false, grund: `PeriodSwitch introuvable ou inattendu : ${bs.length} bouton(s)` };
        if (!bs[3].classList.contains("on")) bs[3].click();
        return { gesetzt: true, text: (bs[3].innerText || "").trim() };
      });
      await o.attendre(1500);
      const periodeOn = await page.evaluate(() => {
        const bs = [...document.querySelectorAll(".st-period .seg button")];
        return bs.length === 4 && bs[3].classList.contains("on");
      });
      o.mesure("periode", { ...periode, on: periodeOn });
      o.ok(periodeOn, `la période « Jahr » est posée et relue sur le PeriodSwitch${periodeOn ? "" : `, motif : ${periode.grund || "le bouton ne porte pas « on »"}`}`);
      rent = await rentabilitaetLesen(page);
      o.mesure("rentabilitaet_kopf", rent && { kopf: rent.kopf, spalten: rent.spalten, zeilen: rent.zeilen.length });
      o.ok(!!rent, "le tableau Rentabilität je Baustelle est rendu et ses colonnes se nomment");
      if (rent) for (const k of KEYS) rentJeKey[k] = rentZeile(rent, BAUSTELLE[k]);
      o.mesure("rentabilitaet_zeilen", rentJeKey);
    }
    const rSum = rentSumme(rent);
    o.mesure("rentabilitaet_summe", rSum);

    // ---------- ② WIRTSCHAFT, chantier par chantier.
    const nav2 = await naviZu(page, o, "STATISTIK", "Wirtschaft");
    o.ok(nav2.ok, `écran Wirtschaft atteint${nav2.ok ? "" : " — " + nav2.grund}`);
    const wisJeKey = {};
    if (nav2.ok) {
      await o.attendre(1500);
      // AUDIT 8 : la vue Wirtschaft porte son propre PeriodSwitch (DefizitTab,
      // StatistikBereich.jsx l.1725) ; on y relit « Jahr » avant de comparer.
      const jahrW = await page.evaluate(() => {
        const bs = [...document.querySelectorAll(".st-period .seg button")];
        if (bs.length !== 4) return { da: false };
        if (!bs[3].classList.contains("on")) bs[3].click();
        return { da: true };
      });
      await o.attendre(1200);
      if (jahrW.da) {
        const on = await page.evaluate(() => {
          const bs = [...document.querySelectorAll(".st-period .seg button")];
          return bs.length === 4 && bs[3].classList.contains("on");
        });
        o.mesure("periode_wirtschaft", { da: true, on });
        o.ok(on, "Wirtschaft : la période « Jahr » est posée et relue");
      } else o.mesure("periode_wirtschaft", jahrW);
      for (const k of KEYS) {
        const name = BAUSTELLE[k];
        // AUDIT 8, 08.10.2026 : l'option porte le nom EXACT de la Baustelle
        // (Wirtschaft.jsx l.303). `wirtschaftBaustelleWaehlen` cliquait la
        // première option qui CONTIENT le nom (« Baustelle 1 » prendrait
        // « Baustelle 10 ») ; le sélecteur de la maison exige l'égalité et
        // relit le bouton après le clic.
        const wahl = await waehlen(page, o, "wirtschaft.baustelle-wahl", name, { genau: true, marke: `wirtschaft_${k}` });
        if (!wahl.ok) { o.ohneMessung(`Wirtschaft : « ${name} » n'a pas pu être choisi dans wirtschaft.baustelle-wahl, motif : ${wahl.grund}`); continue; }
        await o.attendre(900);
        const lu = await wirtschaftLesen(page);
        if (!lu.presente) { o.ohneMessung(`Wirtschaft : la carte de « ${name} » n'est pas rendue (wirtschaft.vollstaendigkeit absent)`); continue; }
        wisJeKey[k] = lu;
      }
      o.mesure("wirtschaft_je_baustelle", wisJeKey);
    }

    // ---------- ③ LE LEITSTAND KRAFTSTOFF (la somme des Belege, Beleg par Beleg).
    let belege = null;
    const nav3 = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      ? { ok: true } : await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff");
    o.ok(nav3.ok, "écran Kraftstoff (Leitstand) atteint");
    if (nav3.ok) {
      await o.attendre(2000);
      const vues = await kraftstoffAnsichten(page, o, ["🧾 Belege"]);
      belege = belegeSumme((vues["🧾 Belege"] || {}).texte);
      o.mesure("kraftstoff_belege", { n: belege.n, summe: belege.summe });
      o.ok(belege.n > 0,
        `l'onglet « Belege & Konten » rend au moins un Beleg chiffré — ${belege.n} lu(s) (la somme n'est PAS au Leitstand, elle se fait Beleg par Beleg)`);
    }

    // ============================================================
    //  LES DIX VALEURS, ET LEUR JUGEMENT.
    // ============================================================
    const W = (k) => wisJeKey[k] || null;
    const R = (k) => rentJeKey[k] || null;
    const wisKosten = (k) => { const w = W(k); return w && w.kostenB[0] != null ? zahl(w.kostenB[0]) : null; };
    const wisErgebnis = (k) => { const w = W(k); return w && w.kostenB[1] != null ? zahl(w.kostenB[1]) : null; };

    const parSept = (f) => summeOderNull(KEYS.map((k) => f(k)));

    const werte = [
      {
        name: `${BAUSTELLE[NEGATIF]} · Erlös fakturiert`,
        oracle: ORAKEL.statistik[NEGATIF].erloes,
        lesungen: [
          lesungZahl("Rentabilität (colonne Erlös)", "table.Erlös", R(NEGATIF) && R(NEGATIF).erloes),
          lesung("Wirtschaft (wirtschaft.erloes.fakturiert)", "wirtschaft.erloes.fakturiert", W(NEGATIF) && W(NEGATIF).fakturiert),
        ],
      },
      {
        name: `${BAUSTELLE[NEGATIF]} · Kosten`,
        oracle: ORAKEL.statistik[NEGATIF].kosten,
        lesungen: [
          lesungZahl("Rentabilität (colonne Kosten)", "table.Kosten", R(NEGATIF) && R(NEGATIF).kosten),
          lesungZahl("Wirtschaft (wirtschaft.kosten, 1er b)", "wirtschaft.kosten", wisKosten(NEGATIF)),
        ],
      },
      {
        name: `${BAUSTELLE[NEGATIF]} · Ergebnis (le chantier déficitaire du cahier)`,
        oracle: ORAKEL.statistik[NEGATIF].gewinn,
        lesungen: [
          lesungZahl("Rentabilität (colonne Gewinn)", "table.Gewinn", R(NEGATIF) && R(NEGATIF).gewinn),
          lesungZahl("Wirtschaft (wirtschaft.kosten, 2e b)", "wirtschaft.kosten", wisErgebnis(NEGATIF)),
        ],
      },
      {
        name: `${BAUSTELLE[POSITIF]} · Ergebnis (le chantier très rentable du cahier)`,
        oracle: ORAKEL.statistik[POSITIF].gewinn,
        lesungen: [
          lesungZahl("Rentabilität (colonne Gewinn)", "table.Gewinn", R(POSITIF) && R(POSITIF).gewinn),
          lesungZahl("Wirtschaft (wirtschaft.kosten, 2e b)", "wirtschaft.kosten", wisErgebnis(POSITIF)),
        ],
      },
      {
        name: `${BAUSTELLE[POSITIF]} · Lohn de la Baustelle`,
        oracle: ORAKEL.lohnBaustelle[POSITIF],
        lesungen: [
          lesungZahl("Rentabilität (colonne Lohn)", "table.Lohn", R(POSITIF) && R(POSITIF).lohn),
        ],
      },
      {
        name: "Σ Erlös du monde",
        oracle: ORAKEL.statistik.summe.erloes,
        lesungen: [
          lesungZahl("Rentabilität (ligne Summe)", "table.Summe.Erlös", rSum && rSum.erloes),
          lesungZahl("Rentabilität (somme des sept lignes)", "table.Erlös×7", parSept((k) => R(k) && R(k).erloes)),
          lesungZahl("Wirtschaft (somme des sept cartes)", "wirtschaft.erloes.fakturiert×7", parSept((k) => { const w = W(k); return w ? zahl(w.fakturiert) : null; })),
        ],
      },
      {
        name: "Σ Lohn du monde",
        oracle: ORAKEL.lohnTotal,
        lesungen: [
          lesungZahl("Rentabilität (ligne Summe)", "table.Summe.Lohn", rSum && rSum.lohn),
          lesungZahl("Rentabilität (somme des sept lignes)", "table.Lohn×7", parSept((k) => R(k) && R(k).lohn)),
          lesungZahl("l'oracle par chantier, additionné", "orakel.lohnBaustelle", summeOderNull(KEYS.map((k) => ORAKEL.lohnBaustelle[k]))),
        ],
      },
      {
        name: "Σ Kosten du monde",
        oracle: ORAKEL.statistik.summe.kosten,
        lesungen: [
          lesungZahl("Rentabilität (ligne Summe)", "table.Summe.Kosten", rSum && rSum.kosten),
          lesungZahl("Rentabilität (somme des sept lignes)", "table.Kosten×7", parSept((k) => R(k) && R(k).kosten)),
          lesungZahl("Wirtschaft (somme des sept cartes)", "wirtschaft.kosten×7", parSept((k) => wisKosten(k))),
        ],
      },
      {
        name: "Σ Ergebnis du monde",
        oracle: ORAKEL.statistik.summe.gewinn,
        lesungen: [
          lesungZahl("Rentabilität (ligne Summe)", "table.Summe.Gewinn", rSum && rSum.gewinn),
          lesungZahl("Rentabilität (somme des sept lignes)", "table.Gewinn×7", parSept((k) => R(k) && R(k).gewinn)),
          lesungZahl("Wirtschaft (somme des sept cartes)", "wirtschaft.kosten×7(2e b)", parSept((k) => wisErgebnis(k))),
        ],
      },
      {
        name: "Σ Kraftstoff du monde (ce qui est DÉPENSÉ, les Belege)",
        oracle: ORAKEL.kosten.kraftstoff,
        lesungen: [
          lesungZahl("Leitstand Kraftstoff (Belege, Beleg par Beleg)", "onglet Belege", belege && belege.n ? belege.summe : null),
          lesungZahl("Rentabilität (ligne Summe)", "table.Summe.Kraftstoff", rSum && rSum.kraftstoff),
          lesungZahl("Rentabilität (somme des sept lignes)", "table.Kraftstoff×7", parSept((k) => R(k) && R(k).kraftstoff)),
        ],
      },
    ];

    let einig = 0, abweichend = 0, einLeser = 0, keinLeser = 0;
    for (const v of werte) {
      const u = gleichUeberall(v);
      o.mesure(`gleich_${v.name.replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase().slice(0, 60)}`, u);
      if (u.urteil === "einig") { einig += 1; o.ok(true, u.satz); }
      else if (u.urteil === "abweichung") { abweichend += 1; o.ok(false, u.satz); }
      else if (u.urteil === "ein_leser") { einLeser += 1; o.ohneMessung(u.satz); }
      else { keinLeser += 1; o.ohneMessung(u.satz); }
    }

    o.mesure("bilan", { werte: werte.length, einig, abweichend, einLeser, keinLeser });
    o.ok(abweichend === 0,
      `aucun écart entre deux écrans ni avec l'oracle sur les ${werte.length} valeurs du monde — ${abweichend} valeur(s) en écart`);
    o.gemessen({ objekte: einig + abweichend, mindestens: 2,
      urteil: einig + abweichend >= 2,
      was: "valeurs relues sur au moins deux écrans",
      erwartet: werte.length,
      phrase: `la règle « même nombre partout » se mesure sur ${einig + abweichend} des ${werte.length} valeurs (un seul lecteur : ${einLeser} ; aucun : ${keinLeser})` });

    // ---------- LES DEUX LIGNES DU §7 QUE CETTE SONDE NE CROISE PAS, NOMMÉES.
    o.ohneMessung("§7 ligne « Heures d'une Schicht » : un seul écran rend ces minutes par une ancre (Zeiterfassung, td.ze-plan). C'est vt2609-zeiterfassung qui les juge contre le sol, ligne par ligne ; aucun second lecteur chiffré et ancré n'existe aujourd'hui, et le Wochenplan ne rend qu'un libellé d'horaire dans sa carte.");
    o.ohneMessung("§7 ligne « Nachweise du mois » : le Stundenzettel rend le Lohnkosten-Gesamt d'UN homme pour UN mois (jugé par vt2609-nachweis-oracle, 30 documents, delta 0,00) et le Datencenter la complétude d'un paquet de Kasten (jugé par vt2609-nachweis-paket). Ce sont deux comptes différents : les fondre sous un seul chiffre serait la faute même que la règle veut empêcher.");
  },
};
