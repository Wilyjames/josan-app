// ============================================================
//  VT2609 · KRAFTSTOFF — la Rückzahlung (famille ks-rueckzahlung, profil
//  kraftstoff). LeitstandRueckzahlungen.jsx : demander (« ↩ Rückzahlung
//  anfordern », section ERKANNTE FÄLLE) puis marquer erledigt/zurückgezahlt
//  (section OFFENE RÜCKZAHLUNGEN, « ✓ Zurückgezahlt »).
//
//  LE CAS EST DÉTECTÉ, JAMAIS DÉCLENCHÉ PAR CETTE RECETTE : `rueckzahlungsFaelle`
//  (logic.js) exige une Schicht STORNIERT/AUSFALL ou un Mitarbeiter retiré du
//  plan — un geste de l'Einsatzleitung (Kasten/Wochenplan), hors du périmètre
//  Kraftstoff. Sans Fall détecté, le geste est BLOCKED avec ce motif exact,
//  jamais un vert fabriqué.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, hatBetrag, eur, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

// 08.10.2026, audit du lot 5 : l'écran porte deux `.seg2.wide` (celle
// d'App.jsx, `ks-ansicht`, au-dessus du Leitstand). On vise le volet par son
// ancre (KraftstoffLeitstand.jsx, `kraftstoff.reiter-rueck`).
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const anker = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" }[e];
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

// 08.10.2026, audit du lot 5 : le volet ↩ rend TROIS sortes de cartes
// (LeitstandRueckzahlungen.jsx) : les Fälle « ⛽ » (rouges), les Differenzen
// de Beleg « 🧾 » (orange tant qu'ouvertes, puce verte une fois réglées) et
// les Rückzahlungen « 👤 » (orange ouvertes, puce verte erledigt). « La
// première carte orange, ou à puce verte, qui porte le nom » pouvait donc
// être une Differenz de Beleg : PASS lu sur la mauvaise fiche, ou clic « ✓ »
// sur la mauvaise carte. On ne lit et ne touche que les cartes « 👤 »
// (le test `istR` est recopié dans chaque lecture : une fonction de Node ne
// traverse pas `page.evaluate`).

export const probe = {
  nom: "rz-ks-rueckzahlung",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-rueckzahlung (Drehbuch, profil kraftstoff) — LeitstandRueckzahlungen.jsx",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) return;
    let surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(surEcran, "écran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);

    for (const g of gestenLesen()) {
      const { maId, betrag } = g.params || {};
      const nom = maName(maId);
      try {
        await ongletParEmoji(page, "↩");
        await warten(1200);

        // ---- Déjà erledigt (essai précédent) ? On le dit tel quel — jamais un
        // second « anfordern » sur une créance déjà soldée.
        const dejaErledigt = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const istR = (x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("👤");
          const c = [...document.querySelectorAll(".kf-item")].find((x) => istR(x) && n(x.innerText).includes(nom) && x.querySelector(".kf-chip.gruen"));
          return c ? n(c.innerText).slice(0, 300) : null;
        }, nom);
        if (dejaErledigt) {
          const ok = hatBetrag(dejaErledigt, betrag);
          gesteErgebnis(o, g, ok ? "PASS" : "FAIL", { carte: dejaErledigt }, ok ? undefined : `une Rückzahlung erledigt existe pour ${nom} mais pas au montant ${eur(betrag)}`);
          continue;
        }

        // ---- Un Fall est-il DÉTECTÉ (section ERKANNTE FÄLLE) ?
        const fall = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item.rot")];
          const idx = cartes.findIndex((c) => n(c.innerText).includes(nom) && !!c.querySelector(".fp-einst-btn"));
          return { idx, total: cartes.length, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 300) : null };
        }, nom);
        if (fall.idx < 0) {
          gesteErgebnis(o, g, "BLOCKED", fall, `aucun Fall détecté pour « ${nom} » dans « ERKANNTE FÄLLE — GELD MUSS ZURÜCK » — la précondition (Schicht storniert/Ausfall, ou Mitarbeiter retiré du plan) est un geste de l'Einsatzleitung, hors du périmètre Kraftstoff`);
          continue;
        }

        const anforde = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item.rot")].find((x) => n(x.innerText).includes(nom));
          const b = c && c.querySelector(".fp-einst-btn");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, nom);
        if (!anforde) { gesteErgebnis(o, g, "FAIL", fall, "le bouton « Rückzahlung anfordern » (.fp-einst-btn) n'a pas pu être cliqué"); continue; }

        // ---- La demande doit apparaître dans OFFENE RÜCKZAHLUNGEN.
        let offene = null;
        for (let i = 0; i < 16; i++) {
          await warten(500);
          offene = await page.evaluate((nom) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const istR = (x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("👤");
            const c = [...document.querySelectorAll(".kf-item.orange")].find((x) => istR(x) && n(x.innerText).includes(nom));
            return c ? n(c.innerText).slice(0, 300) : null;
          }, nom);
          if (offene) break;
        }
        if (!offene) { gesteErgebnis(o, g, "FAIL", null, `« ${nom} » n'apparaît pas dans OFFENE RÜCKZAHLUNGEN après la demande (8 s accordées)`); continue; }
        o.mesure(`geste:${g.id}:offene`, offene);

        // ---- « ✓ Zurückgezahlt » (jamais « Mit Lohn aufgerechnet » ni
        // « fehlendes Geld ») — le bouton marqué par son ✓, pas son mot.
        const zurueckgezahlt = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const istR = (x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("👤");
          const c = [...document.querySelectorAll(".kf-item.orange")].find((x) => istR(x) && n(x.innerText).includes(nom));
          const b = c && [...c.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith("✓"));
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, nom);
        if (!zurueckgezahlt) { gesteErgebnis(o, g, "FAIL", { offene }, "le bouton « ✓ Zurückgezahlt » est introuvable sur la carte OFFENE RÜCKZAHLUNGEN"); continue; }

        // PASS : la carte relit ERLEDIGT (kf-chip vert) avec le montant.
        let erledigt = null;
        for (let i = 0; i < 16; i++) {
          await warten(500);
          erledigt = await page.evaluate((nom) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const istR = (x) => n((x.querySelector(".kf-item-t") || {}).innerText).startsWith("👤");
            const c = [...document.querySelectorAll(".kf-item")].find((x) => istR(x) && n(x.innerText).includes(nom) && x.querySelector(".kf-chip.gruen"));
            return c ? n(c.innerText).slice(0, 300) : null;
          }, nom);
          if (erledigt && hatBetrag(erledigt, betrag)) break;
        }
        o.mesure(`geste:${g.id}:erledigt`, erledigt);
        if (!erledigt || !hatBetrag(erledigt, betrag)) {
          gesteErgebnis(o, g, "FAIL", { erledigt }, `la carte ne relit pas ${eur(betrag)} en ERLEDIGTE RÜCKZAHLUNGEN (8 s accordées)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { carte: erledigt, betrag: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
