// ============================================================
//  VT2609 · RECETTE rz-gf-vorschuss — la Geschäftsführung décide
//  « genehmigt » sur le Vorschuss ouvert du Mitarbeiter.
//  params : { maId, betrag }.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx l.3113-3122 : la vue
//  `view==="antr"` monte à la fois l'écran legacy Krankmeldung/Urlaub ET
//  <SonstigeAntraegeBereich> ; src/modules/antraege/components/
//  SonstigeAntraegeBereich.jsx, AntragKarte l.34-268). kannBearbeiten
//  (logic.js l.238-241) : master/teamleiter/chefin décident TOUJOURS un
//  Vorschuss. Contrairement à la Krankmeldung/Urlaub (rz-gf-antrag), le
//  bouton « ✓ Genehmigen » (l.190) passe TOUJOURS par frage() (wrap(),
//  l.59-82) — une boîte « Diesen Antrag genehmigen? » à confirmer.
//
//  Compte de bureau : allemand seul (aucune langue posée sur les 14
//  profils du sol, datensatz.json → profile[]).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, eur, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { vorschussKarteLire, vorschussKarteEntscheiden, bestaetigenBoite } from "./_vt2609-antraege-gemeinsam.mjs";

export const probe = {
  nom: "rz-gf-vorschuss",
  braucht: "sitzung",
  origine: "VT2609 · famille gf-vorschuss (Drehbuch, profil chefin) — décision genehmigt",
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
    await o.attendre(2000);
    for (const g of gestenLesen()) {
      const { maId, betrag } = g.params || {};
      try {
        const nom = maName(maId);
        const betragTxt = eur(betrag).trim();

        let lu = await vorschussKarteLire(page, { nom, betragTxt });
        // Le magasin (useSonstigeAntraege) se peuple après le montage : une
        // carte fraîchement déposée peut ne pas encore être là au premier
        // coup d'œil — on relit une fois, plus tard, avant de conclure.
        if (!lu.gefunden) { await warten(2500); lu = await vorschussKarteLire(page, { nom, betragTxt }); }
        // Le chip vit en CAPITALES CSS (text-transform), `innerText` les
        // rend telles quelles — on compare donc en casse neutre. Le MOT
        // reste « genehmigt » (statusInfo, logic.js l.197), distinct de
        // « Genehmigen » (le verbe du bouton) même une fois les deux
        // passés en minuscules.
        if (lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt") {
          gesteErgebnis(o, g, "PASS", lu, "");
          continue;
        }
        if (!lu.gefunden) { gesteErgebnis(o, g, "BLOCKED", lu, `carte Vorschuss absente de l'écran Anträge (${nom} · ${betragTxt})`); continue; }

        const r = await vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt: "Genehmigen" });
        if (!r.ok) { gesteErgebnis(o, g, "BLOCKED", r, `décision impossible : ${r.grund}`); continue; }
        await warten(500);
        const confirme = await bestaetigenBoite(page);
        if (!confirme) { gesteErgebnis(o, g, "FAIL", r, "la boîte de confirmation « Diesen Antrag genehmigen? » ne s'est pas ouverte"); continue; }
        // 11.09.2026 — LAUF 2, jour 1 (M14, 400 €) : une seule lecture 1,8 s après la
        // confirmation rendait FAIL pendant que la base portait « genehmigt ». On attend
        // le fait jusqu'à 12 s (REZEPTE §7.14), jamais un délai fixe.
        let ok = false;
        for (let i = 0; i < 24 && !ok; i++) {
          await warten(500);
          lu = await vorschussKarteLire(page, { nom, betragTxt });
          ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
        }
        // 11.09.2026 — LAUF 2 : la DEUXIÈME décision d'une même session (M14 le 24.09, M07
        // le 25.09) ne se relisait pas « genehmigt » même après 12 s, la première passant :
        // l'écriture s'est fait refuser (version périmée, la première encore en vol). On
        // recharge, on relit, et on tranche UNE seconde fois si le fait n'est pas là ; une
        // décision déjà posée se relit alors « genehmigt » sans second clic.
        if (!ok) {
          o.mesure(`wiederholung_${g.id}`, { vorher: lu });
          await schreibungenAbwarten(page, 90);
          try { await page.reload({ waitUntil: "networkidle2", timeout: 60000 }); } catch { /* le second essai le dira */ }
          await o.attendre(2000);
          const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
          if (nav2.ok) {
            await o.attendre(2000);
            lu = await vorschussKarteLire(page, { nom, betragTxt });
            ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
            if (!ok && lu.gefunden) {
              const r2 = await vorschussKarteEntscheiden(page, { nom, betragTxt, aktionTxt: "Genehmigen" });
              if (r2.ok) { await warten(500); await bestaetigenBoite(page); }
              for (let i = 0; i < 24 && !ok; i++) {
                await warten(500);
                lu = await vorschussKarteLire(page, { nom, betragTxt });
                ok = lu.gefunden && String(lu.statusChip || "").toLowerCase() === "genehmigt";
              }
            }
          }
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran ne relit pas le statut « genehmigt » pour ${nom} · ${betragTxt}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
