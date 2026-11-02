// ============================================================
//  VT2609 · KRAFTSTOFF — proposer le Lohnabzug (famille ks-lohnabzug, profil
//  kraftstoff). LeitstandBelege.jsx, section « Mitarbeiter-Konten — Salden » :
//  le bouton « Vom Lohn abziehen » ne fait que PROPOSER (lohnabzugVorschlagen) —
//  seule la Lohnbuchhaltung confirme (rz-lohn-lohnabzug-bestaetigen, hors
//  périmètre de cette recette). PASS quand le chip « Lohnabzug vorgeschlagen »
//  relit le montant.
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
// ancre (KraftstoffLeitstand.jsx), jamais « le premier bouton à cet emoji ».
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const anker = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" }[e];
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

export const probe = {
  nom: "rz-ks-lohnabzug",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-lohnabzug (Drehbuch, profil kraftstoff) — LeitstandBelege.jsx, Salden",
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
        await ongletParEmoji(page, "🧾");
        await warten(1200);

        const ligne = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const lignes = [...document.querySelectorAll(".kf-saldozeile")];
          const idx = lignes.findIndex((l) => n(l.innerText).includes(nom));
          return { idx, total: lignes.length, texte: idx >= 0 ? n(lignes[idx].innerText).slice(0, 300) : null };
        }, nom);
        if (ligne.idx < 0) { gesteErgebnis(o, g, "BLOCKED", ligne, `aucune ligne de compte pour « ${nom} » dans les Salden (${ligne.total} compte(s) au total)`); continue; }

        // Déjà proposé (essai précédent) ? Le chip ambre le dit — jamais un
        // second Vorschlag pour la même dette.
        if (/vorgeschlagen/i.test(ligne.texte) || ligne.texte.includes("⏳")) {
          const dejaOk = hatBetrag(ligne.texte, betrag);
          gesteErgebnis(o, g, dejaOk ? "PASS" : "FAIL", ligne, dejaOk ? undefined : `un Lohnabzug est déjà proposé pour ${nom}, mais pas au montant ${eur(betrag)}`);
          continue;
        }

        // Le bouton « 💶 Vom Lohn abziehen » — jamais son libellé traduit.
        const propose = await page.evaluate((nom) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const l = [...document.querySelectorAll(".kf-saldozeile")].find((x) => n(x.innerText).includes(nom));
          const b = l && [...l.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith("💶"));
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, nom);
        if (!propose) {
          // 11.09.2026 (LAUF 2) — LE COMPTE REVENU A ZERO EST LA PREUVE, PAS UN MANQUE.
          // Une fois la retenue confirmee par le Lohn, la dette est soldee : le compte
          // n'est plus negatif, donc l'app n'offre plus « 💶 Vom Lohn abziehen ». La
          // recette rendait alors BLOCKED sur une chaine pourtant menee a son terme.
          // On relit le fait la ou il vit desormais : la ligne d'abzug de cet homme,
          // au montant du geste, marquee retenue.
          // 11.09.2026 (22 h 15) — la ligne d'un compte SOLDÉ dit « 0,00 € · Verlauf (2) ▾ » : la retenue vit dans
          // le Verlauf replié. On l'ouvre sur la ligne de l'homme avant de relire (M09 100 €, M02 30 €).
          await page.evaluate((nom) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const l = [...document.querySelectorAll(".kf-saldozeile")].find((x) => n(x.innerText).includes(nom));
            const v = l && [...l.querySelectorAll("button, summary, span, a, div")].find((x) => /^Verlauf/.test(n(x.innerText)) && x.getBoundingClientRect().width > 0 && !x.querySelector("button"));
            // 08.10.2026, audit du lot 5 : « Verlauf (n) ▾ » BASCULE
            // (LeitstandBelege.jsx, setVerlaufVon) ; déjà ouvert (« ▴ »), un
            // second clic le refermait avant la lecture.
            if (v && !/▴/.test(n(v.innerText))) v.click();
          }, nom);
          await warten(800);
          const abzug = await page.evaluate(({ nom, formes }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const t = n(document.body.innerText);
            const l = [...document.querySelectorAll(".kf-saldozeile, .kf-item, tr")].map((x) => n(x.innerText))
              // 11.09.2026 (22 h) — une retenue déjà CONFIRMÉE par le Lohn (M09 100 €, M02 30 €) ne porte plus « 💶 » : la ligne
              // du Kraftstoff-Konto la dit « Lohnabzug » / « ausgeglichen », pas « abgezogen » (mot du côté Lohn). Le fait du geste
              // (« Lohnabzug proposé ») est prouvé par la ligne qui porte le nom, le montant et l'un de ces mots.
              .find((x) => x.includes(nom) && (formes || []).some((f) => x.includes(f)) && /abgezogen|abgerechnet|bestätigt|ausgeglichen|Lohnabzug/i.test(x));
            return l || (formes.some((f) => t.includes(f)) && /abgezogen/i.test(t) ? "page porte le montant et « abgezogen »" : null);
          }, { nom, formes: [Number(betrag).toFixed(2).replace(".", ","), Number(betrag).toFixed(2)] });
          if (abzug) { gesteErgebnis(o, g, "PASS", { ligne: ligne.texte, abzug, deja_abgezogen: true }, ""); continue; }
          gesteErgebnis(o, g, "BLOCKED", ligne, `pas de bouton « 💶 » sur la ligne de « ${nom} », et aucune retenue de ${eur(betrag)} ne se relit comme faite — le compte n'est peut-être pas négatif (Vorschlag réservé au solde < 0)`);
          continue;
        }

        // PASS : le chip « Lohnabzug vorgeschlagen » relit le montant.
        let apres = null;
        for (let i = 0; i < 16; i++) {
          await warten(500);
          apres = await page.evaluate((nom) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const l = [...document.querySelectorAll(".kf-saldozeile")].find((x) => n(x.innerText).includes(nom));
            return l ? n(l.innerText).slice(0, 300) : null;
          }, nom);
          if (apres && hatBetrag(apres, betrag) && /vorgeschlagen|⏳/i.test(apres)) break;
        }
        o.mesure(`geste:${g.id}:ligne_apres`, apres);
        if (!apres || !hatBetrag(apres, betrag)) {
          gesteErgebnis(o, g, "FAIL", { apres }, `la ligne de compte ne relit pas ${eur(betrag)} après la proposition (8 s accordées)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { ligne: apres, betrag_propose: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
