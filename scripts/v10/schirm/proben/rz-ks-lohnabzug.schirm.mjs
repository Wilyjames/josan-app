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

const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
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
        if (!propose) { gesteErgebnis(o, g, "BLOCKED", ligne, `pas de bouton « 💶 » sur la ligne de « ${nom} » — le compte n'est peut-être pas négatif (Vorschlag réservé au solde < 0)`); continue; }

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
