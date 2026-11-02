// ============================================================
//  VT2609 · LAUF 3 · BÜRO-MONAT CONTRE L'ORACLE.
//  (Concept §7, §9 phase 0 point 1 : « Büro-Monat ».)
//
//  L'oracle (orakel.json `bueroMonat`) a été DÉRIVÉ de `bueroLohnMonat()`
//  (messung.js `bueroMonatJeMitarbeiter`), jamais posé. Il porte, par mois et
//  par homme de bureau : `erfasst` (les heures SAISIES), `stunden` (les heures
//  VALIDÉES, celles qui font foi), `betrag` (le Bürolohn), `fix` et `soll`.
//
//  ============================================================
//  08.10.2026 — POURQUOI LA COMPARAISON A CHANGÉ D'ANCRE.
//
//  La première version de cette sonde mesurait `bk-summe-*` et s'arrêtait là,
//  avec en commentaire « comparaison faible mais honnête ». La correspondance
//  a été cherchée dans le code, et elle NE SE LÈVE PAS :
//  `bk-summe-stunden` vaut `bilanz.stundenNeu` (BueroKalender.jsx l.388), que
//  `kalenderBilanz` (bueroKalender.js l.370-391) additionne sur les jours qui
//  ne sont PAS ENCORE SAISIS (`art === "nach_vertrag"`), plus les
//  demi-journées d'absence. C'est une PROPOSITION de ce qu'il reste à écrire,
//  l'exact contraire de `erfasst`. Et `bk-summe-erfasst` est un COMPTE DE
//  JOURS, pas des heures. Le seul total d'heures saisies que `kalenderBilanz`
//  calcule, `stundenErfasst`, n'est affiché par AUCUNE ancre.
//
//  LA COMPARAISON ASSERTIVE EST AILLEURS, ET ELLE EST EXACTE. Le même onglet
//  Büro porte la VENTILATION « Baustelle und Büro getrennt » (BueroTab.jsx
//  l.886-950) : une ligne par homme, et quatre colonnes qui SONT les champs de
//  l'oracle —
//      Büro (h)    = `z.v.buero.stunden`       → oracle `stunden`
//      pastille +x = `erfasst − stunden`       → oracle `erfasst − stunden`
//      Büro (€)    = `z.v.buero.betrag`        → oracle `betrag`
//      Büro-Soll   = `bueroSoll(konfig).monat` → oracle `soll.monat`
//  Les heures y sont arrondies au centième (`fh`, l.58), l'euro ne l'est pas.
//
//  CE TABLEAU SE TROUVE PAR SA FORME, et le motif est écrit chez son
//  producteur : les deux colonnes « (€) » n'ont VOLONTAIREMENT pas de
//  `data-lbl` (deux bancs, `n392` et `agenten-buero-foto-k1675`, épinglent
//  leur forme exacte), et le tableau n'a pas d'ancre. Il se reconnaît donc par
//  sa STRUCTURE, lue dans le code : l'écran porte deux `table.lohn-tbl`, celle
//  des écritures du mois a SEPT colonnes (l.597), la ventilation en a SIX
//  (l.888). Six colonnes est unique, et ce n'est pas un mot traduit.
//  ============================================================
//
//  `bk-summe-*` reste mesuré, car c'est la seule lecture chiffrée du
//  Büro-Kalender, mais comme une MESURE nommée et non comme une comparaison :
//  ces nombres n'ont pas d'oracle, et un vert posé dessus serait un vert sur
//  du vide.
//
//  Lecture seule : aucun clic de case (poser une case écrirait le monde).
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, NAME, zahl, gleich, anfang } from "./_vt2609-gemeinsam.mjs";
import { bueroBilanzLesen, bueroVentilationLesen } from "./_vt2609-leser.mjs";

/** « 2026-11 » → « November 2026 » — le libellé de la barre des mois. */
const moisLabel = (cle) => {
  const [jj, mm] = cle.split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
};

/** « 4 » ou « 4,25 » → nombre ; « — » et « zu ergänzen » → null. Un tiret dit
 *  « rien à montrer », il ne dit pas zéro. */
const stundenZahl = (t) => {
  const s = String(t || "").trim();
  if (!s || s === "—" || /[a-zA-Z]/.test(s.replace(/\s/g, ""))) return null;
  return zahl(s);
};

/** La pastille « +2,5 » de la colonne Büro (h) : l'écart saisi non validé. */
const plusZahl = (t) => (t == null ? null : zahl(String(t).replace(/^\+/, "")));

export const probe = {
  nom: "vt2609-buero-monat",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json bueroMonat (bueroLohnMonat, bueroSoll) relu sur la Ventilation du Büro-Tab — concept §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1200);

    let gemessen = 0, abweichend = 0;

    // AUDIT 8, 08.10.2026 : L'ONGLET BÜRO A SON PROPRE MOIS. BueroTab.jsx l.61
    // tient `monat` dans son état (le mois de l'horloge à l'ouverture) et le
    // pose par un `<input type="month">` (l.478) ; la barre des mois `.mp`
    // que la recette parcourait appartient au seul onglet Lohn-Monat
    // (LohnBereich.jsx l.940) et ne gouverne pas le Büro. La première version
    // lisait donc la Ventilation du mois courant sous l'étiquette de chaque
    // mois de l'oracle, et au second tour, sur l'onglet Büro déjà ouvert, la
    // barre n'existait plus et le mois tombait « introuvable ». L'onglet
    // s'ouvre une fois ; le mois se pose dans SON champ et se relit.
    const ouvert = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".lohn-bar .seg2 button")].find((x) => (x.innerText || "").trim() === "Büro");
      if (b) { b.click(); return true; }
      return false;
    });
    o.ok(ouvert, "l'onglet « Büro » du Lohn (automatisch) s'ouvre");
    if (!ouvert) return;
    await o.attendre(1400);

    for (const [monat, parMann] of Object.entries(ORAKEL.bueroMonat)) {
      if (monat === "_") continue;
      const pose = await page.evaluate((m) => {
        const champs = [...document.querySelectorAll('input[type="month"]')];
        if (champs.length !== 1) return { ok: false, grund: `${champs.length} champ(s) de mois sur l'onglet Büro, un seul attendu (BueroTab.jsx l.478)` };
        const el = champs[0];
        const avant = el.value;
        if (avant !== m) {
          const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          set.call(el, m);
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        return { ok: true, avant };
      }, monat);
      await o.attendre(1400);
      const lu = await page.evaluate(() => {
        const el = document.querySelector('input[type="month"]');
        return el ? el.value : null;
      });
      o.mesure(`monat_${monat}`, { ...pose, lu, label: moisLabel(monat) });
      o.ok(pose.ok && lu === monat, `l'onglet Büro se pose sur ${monat} (champ de mois relu « ${lu} »)${pose.ok ? "" : `, motif : ${pose.grund}`}`);
      if (!(pose.ok && lu === monat)) continue;

      // ---------- LA VENTILATION : la comparaison ASSERTIVE.
      const vent = await bueroVentilationLesen(page);
      o.mesure(`ventilation_${monat}`, vent);
      if (!vent) {
        o.ohneMessung(`${monat} : aucune table.lohn-tbl à SIX colonnes sur l'onglet Büro — la Ventilation « Baustelle und Büro getrennt » n'est pas rendue, rien à comparer à bueroLohnMonat`);
      } else {
        o.ok(vent.kopf.length === 6,
          `${monat} : la Ventilation porte ses six colonnes — lu « ${vent.kopf.join(" | ")} »`);
        for (const [maId, ligne] of Object.entries(parMann)) {
          const nom = NAME[maId];
          if (!nom) continue;
          const z = vent.zeilen.find((r) => r.name === nom || r.name.includes(nom) || r.name.includes(maId.toUpperCase()));
          o.mesure(`vent_${monat}_${maId}`, { oracle: ligne, lu: z || null });
          if (!z) {
            // L'oracle le dit lui-même : « Un homme sans ligne de bureau ce
            // mois-là est ABSENT de la section, jamais un zéro inventé ». Un
            // homme QUE l'oracle porte doit donc avoir sa ligne.
            abweichend += 1;
            o.ok(false, `${nom} · ${monat} : l'oracle porte une ligne de bureau (${ligne.stunden} h validées, ${ligne.betrag} €) et la Ventilation n'en montre aucune`);
            continue;
          }
          gemessen += 1;

          // ① Les heures qui FONT FOI.
          const std = stundenZahl(z.bueroStd);
          if (ligne.stunden > 0) {
            const bon = gleich(std, ligne.stunden, 0.005);
            if (!bon) abweichend += 1;
            o.ok(bon, `${nom} · ${monat} · Büro (h) validées = ${ligne.stunden} h (oracle bueroLohnMonat.stunden) — lu « ${z.bueroStd} »`);
          } else {
            // Zéro heure validée : l'écran écrit « — », pas « 0 ». La
            // distinction est celle de la maison.
            o.ok(std == null, `${nom} · ${monat} : aucune heure validée (oracle 0) — la colonne Büro (h) écrit « ${z.bueroStd} », un tiret et non un zéro`);
          }

          // ② L'ÉCART SAISI MAIS NON VALIDÉ, dans sa pastille.
          const ecart = Math.round((Number(ligne.erfasst) - Number(ligne.stunden)) * 100) / 100;
          if (ecart > 0.005) {
            const lu = plusZahl(z.bueroPlus);
            const bon = gleich(lu, ecart, 0.005);
            if (!bon) abweichend += 1;
            o.ok(bon, `${nom} · ${monat} : ${ecart} h saisies mais non validées (oracle erfasst ${ligne.erfasst} − stunden ${ligne.stunden}) — la pastille dit « ${z.bueroPlus} »`);
          } else {
            o.ok(z.bueroPlus == null,
              `${nom} · ${monat} : tout ce qui est saisi est validé (oracle erfasst = stunden = ${ligne.erfasst}) — aucune pastille d'écart${z.bueroPlus ? `, or l'écran en montre une : « ${z.bueroPlus} »` : ""}`);
          }

          // ③ LE BÜROLOHN, au centime.
          const euro = zahl(z.bueroEuro);
          if (ligne.betrag > 0) {
            const bon = gleich(euro, ligne.betrag, 0.005);
            if (!bon) abweichend += 1;
            o.ok(bon, `${nom} · ${monat} · Büro (€) = ${ligne.betrag} € (oracle bueroLohnMonat.betrag) — lu « ${z.bueroEuro} »`);
          } else {
            o.ok(euro == null || gleich(euro, 0, 0.005),
              `${nom} · ${monat} : aucun Bürolohn (oracle 0) — la colonne Büro (€) écrit « ${z.bueroEuro} »`);
          }

          // ④ LE FIXGEHALT : la pastille « fix » dit ce que l'oracle dit.
          o.ok(z.fix === !!ligne.fix,
            `${nom} · ${monat} : salaire ${ligne.fix ? "FIXE" : "horaire"} (oracle bueroLohnMonat.fix) — la pastille « fix » est ${z.fix ? "là" : "absente"}`);

          // ⑤ LE SOLL DU MOIS. `null` au cahier = aucune condition posée, et
          //    l'écran doit écrire un tiret, jamais « 0 ».
          const soll = ligne.soll && ligne.soll.monat != null ? Number(ligne.soll.monat) : null;
          const sollLu = stundenZahl(z.bueroSoll);
          if (soll == null) {
            o.ok(sollLu == null, `${nom} · ${monat} : aucun Soll mensuel au cahier (bueroSoll.monat null) — la colonne Büro-Soll écrit « ${z.bueroSoll} »`);
          } else {
            const bon = gleich(sollLu, soll, 0.005);
            if (!bon) abweichend += 1;
            o.ok(bon, `${nom} · ${monat} · Büro-Soll = ${soll} h (oracle bueroSoll.monat) — lu « ${z.bueroSoll} »`);
          }
        }
      }

      // ---------- LE BÜRO-KALENDER : mesuré, jamais comparé (voir l'en-tête).
      const bk = await page.evaluate(() => !!document.querySelector('[data-anker="bk"]'));
      if (!bk) {
        o.ohneMessung(`${monat} : le Büro-Kalender (ancre bk) n'est pas rendu — ses quatre totaux ne sont pas mesurés ce mois-ci`);
      } else {
        const bilan = await bueroBilanzLesen(page);
        o.mesure(`bk_${monat}`, bilan);
        o.ok(bilan.gitter, `${monat} : la grille du Büro-Kalender (bk-gitter) est rendue`);
        o.ohneMessung(`${monat} : les quatre totaux du Büro-Kalender (bk-summe-vertrag « ${bilan.vertrag} », bk-summe-erfasst « ${bilan.erfasst} », bk-summe-abwesend « ${bilan.abwesend} », bk-summe-stunden « ${bilan.stunden} ») sont MESURÉS et non comparés : bk-summe-stunden est bilanz.stundenNeu, les heures qui RESTENT à écrire (kalenderBilanz, bueroKalender.js l.378-387), et bk-summe-erfasst un compte de JOURS — aucun des quatre n'est une valeur de bueroLohnMonat. Le total d'heures saisies, stundenErfasst, n'est affiché par aucune ancre.`);
      }
    }

    o.mesure("bilan", { gemessen, abweichend });
    o.ok(abweichend === 0,
      `la Ventilation du Büro dit le même nombre que bueroLohnMonat sur toutes les lignes mesurées (${gemessen} hommes × mois) — ${abweichend} écart(s)`);
  },
};
