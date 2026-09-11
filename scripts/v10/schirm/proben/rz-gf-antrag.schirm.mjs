// ============================================================
//  VT2609 · RECETTE rz-gf-antrag — la Geschäftsführung décide « genehmigt »
//  sur la demande ouverte du Mitarbeiter (Krankmeldung, Urlaub).
//  params : { maId, art } — art ∈ krank | urlaub.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx, Antraege l.7805-8275 — écran
//  legacy « Anträge », monté avec le module Vorschuss/Tausch sur la MÊME
//  vue `view==="antr"`, l.3113-3122). darfEntscheiden (l.7826-7828) :
//  Krankmeldung décidable par einsatzleiter/chefin/teamleiter/master,
//  Urlaub par chefin/teamleiter/master — la chefin peut donc les deux.
//  Tant que le statut est eingereicht/in_pruefung/rueckfrage, le bouton
//  « Bestätigen »(krank)/« Genehmigen »(urlaub) appelle DIRECTEMENT
//  setStatus(id,"genehmigt") (l.8242) : AUCUNE boîte de confirmation.
//  Un statut déjà tranché (genehmigt/abgelehnt/storniert) montre à la
//  place un lien « → genehmigen » (l.8254-8258) qui, lui, PASSE par
//  frage() — géré ici pour l'idempotence (rejeu, agent concurrent).
//
//  Compte de bureau : aucune langue n'est posée sur les 14 profils du sol
//  (datensatz.json → profile[]) — le texte allemand est donc sûr ici,
//  contrairement au côté Mitarbeiter.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { antragBueroLireStatut, antragBueroEntscheiden, bestaetigenBoite } from "./_vt2609-antraege-gemeinsam.mjs";

// App.jsx l.7806-7807 (ANTRAG_META) — le libellé exact affiché par ligne.
const TYP_LABEL = { krank: "Krankmeldung (AU)", urlaub: "Urlaub / Abwesenheit" };
// Le bouton de PREMIÈRE décision (l.8242) — différent du lien de révision.
const AKTION_DIRECT = { krank: "Bestätigen", urlaub: "Genehmigen" };

export const probe = {
  nom: "rz-gf-antrag",
  braucht: "sitzung",
  origine: "VT2609 · famille gf-antrag (Drehbuch, profil chefin) — décision genehmigt",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Geschäftsführung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(nav.ok, `écran Anträge atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Anträge inatteignable : " + nav.grund);
      return;
    }
    await o.attendre(1200);
    for (const g of gestenLesen()) {
      const { maId, art } = g.params || {};
      try {
        const typLabel = TYP_LABEL[art];
        if (!typLabel) { gesteErgebnis(o, g, "BLOCKED", null, `art « ${art} » inconnu de la recette`); continue; }
        const nom = maName(maId);

        let lu = await antragBueroLireStatut(page, { nom, typLabel });
        if (lu.gefunden && lu.entschieden && /genehmigt/i.test(lu.pillText || "")) {
          gesteErgebnis(o, g, "PASS", lu, "");
          continue;
        }
        if (!lu.gefunden) { gesteErgebnis(o, g, "BLOCKED", lu, `demande absente de l'écran Anträge (${nom} · ${typLabel})`); continue; }

        // Statut encore ouvert → bouton direct ; déjà tranché autrement →
        // le lien de révision (même mot pour les deux types, App.jsx l.8258).
        const aktionTxt = lu.entschieden ? "genehmigen" : AKTION_DIRECT[art];
        const r = await antragBueroEntscheiden(page, { nom, typLabel, aktionTxt });
        if (!r.ok) { gesteErgebnis(o, g, "BLOCKED", r, `décision impossible : ${r.grund}`); continue; }
        await bestaetigenBoite(page); // no-op sûr si la voie directe n'ouvre pas de boîte
        // 11.09.2026 — même règle que rz-gf-vorschuss : on attend le fait jusqu'à 12 s.
        let ok = false;
        for (let i = 0; i < 24 && !ok; i++) {
          await warten(500);
          lu = await antragBueroLireStatut(page, { nom, typLabel });
          ok = lu.gefunden && lu.entschieden && /genehmigt/i.test(lu.pillText || "");
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran ne relit pas « genehmigt » pour ${nom} · ${typLabel}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
