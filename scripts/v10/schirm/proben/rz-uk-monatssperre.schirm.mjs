// ============================================================
//  VT2609 · UNTERKUNFT — « Monatsabschluss lock » (Drehbuch 06.10, profil
//  unterkunft, fragment 6/6 — le verrou du mois clos). Vise l'échéance
//  2026-09 du Vertrag d'essai (idempotent, même Vertrag que le reste de la
//  famille) : tente un « 🗑 löschen », et lit ce que l'écran en dit.
//
//  repository.js#monatSperrePruefen : « Monat 2026-09 ist geschlossen —
//  Zahlung löschen nicht mehr möglich. Erst den Monatsabschluss öffnen. »
//  N'existe QUE si la famille lohn a déjà fermé septembre (Drehbuch
//  2026-10-04, « Monatsabschluss septembre : fermer… »), jamais avant —
//  REZEPTE.md §7.4 : « le Monatsabschluss de septembre ne se joue qu'au
//  jour du Drehbuch qui le porte ». Cette recette ne ferme RIEN elle-même
//  (hors du mandat Logements, et une action à effet global sur toute la
//  campagne) : elle CONSTATE l'état au moment où elle joue.
//
//    · Refusé, motif « geschlossen » lu → PASS (le refus attendu, motif à
//      l'écran — doctrine REZEPTE.md §2.3).
//    · Accepté (l'échéance disparaît) → septembre n'était pas encore clos
//      à l'instant du jeu : BLOCKED, cause exacte, à rejouer plus tard.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuVertraege, frageValider, toastsAttendreComplet, toastsLesen,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_SEPTEMBRE } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026). Le « 🗑 löschen » se cliquait sur la PREMIÈRE
// ligne 2026-09 de l'écran, quel que soit son contrat : si septembre est
// ouvert, la suppression part pour de bon, sur un contrat réel. La ligne se
// vise maintenant dans la carte du contrat d'essai. « L'échéance a disparu »
// ne se conclut que sur une carte de contrat RENDUE (une page en chargement
// n'a aucune ligne). Le plan ne réclame plus que septembre.
import { vertragSicherstellenL3, planSicherstellenL3, echeanceLireL3, echeanceKlickL3 } from "./_rz-lot7-gemeinsam.mjs";

const MOTIF = "VT2609 · campagne : sonde du verrou de clôture (rz-uk-monatssperre).";

export const probe = {
  nom: "rz-uk-monatssperre",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (6/6 : Monatsabschluss lock) — repository.js#monatSperrePruefen",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuVertraege(page, o);
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Verträge & Zahlungen » inatteignable"); return; }
    await warten(1200);
    const vertrag = await vertragSicherstellenL3(page, o, { hausMarker: UK_ZAHLUNG_HAUS, partner: UK_ZAHLUNG_PARTNER, von: UK_ZAHLUNG_VON, betrag: UK_ZAHLUNG_MIETE });
    o.mesure("uk_vertrag_sicherstellen", vertrag);
    if (!vertrag.present) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", vertrag, `le Vertrag d'essai n'a pas pu être créé ni retrouvé : ${vertrag.grund || "cause inconnue"}`); return; }
    await warten(600);
    const plan = await planSicherstellenL3(page, o, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE, toastsLesen);
    if (!plan.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", plan, plan.grund); return; }
    await warten(1000);

    for (const g of gestenLesen()) {
      try {
        const av = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE);
        if (!av.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_SEPTEMBRE} absente de l'échéancier — le plan ne l'a pas générée, ou un précédent lauf l'a déjà supprimée sans que le verrou n'ait joué (ce qui prouverait alors que septembre n'était pas encore clos à ce moment-là)`);
          continue;
        }
        const clic = await echeanceKlickL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE, "löschen");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        const q = await frageValider(page, MOTIF);
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", q, `boîte « löschen » : ${q.grund || "validation refusée"}`); continue; }

        // Le refus arrive en toast APRÈS la fermeture de la boîte (la
        // porte lève une exception que l'écran attrape) — jamais dans la
        // boîte elle-même. On guette la fenêtre ENTIÈRE (jamais le premier
        // toast venu, qui peut être un résidu d'un geste précédent sous
        // charge) : le verdict dépend du TYPE exact de celui qui compte.
        const tousToasts = await toastsAttendreComplet(page, 8);
        const refus = tousToasts.find((t) => t.typ === "err" && /geschlossen/i.test(t.texte));

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuVertraege(page, o);
        await warten(1200);
        // Sans refus, la suppression peut mettre plus qu'un aller-retour à
        // se relire sous charge (jusqu'à vingt Chrome concurrents, mesuré
        // le 11.09) — on relit jusqu'à 15 s avant de conclure « encore là ».
        // Un vrai refus, lui, ne CHANGE rien : inutile de guetter longtemps.
        let apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE);
        // La carte du contrat doit être RENDUE avant toute conclusion.
        for (let i = 0; i < 25 && !apres.vertrag; i++) {
          await warten(600);
          apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE);
        }
        if (!refus) {
          for (let i = 0; i < 25 && apres.gefunden; i++) {
            await warten(600);
            apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_SEPTEMBRE);
          }
        }
        if (!apres.vertrag) { gesteErgebnis(o, g, "FAIL", { toasts: tousToasts, refus: refus || null, apres }, `après rechargement, la carte du contrat d'essai ne se relit pas : l'état de l'échéance ${UK_MOIS_SEPTEMBRE} reste inconnu`); continue; }

        if (refus) {
          // Le refus attendu : après rechargement, l'échéance doit
          // TOUJOURS être là — un motif lu sans effet réel ne vaudrait rien.
          if (!apres.gefunden) { gesteErgebnis(o, g, "FAIL", { refus, apres }, "un toast de refus « geschlossen » est apparu, mais l'échéance a quand même disparu après rechargement — le refus ne tenait pas"); continue; }
          gesteErgebnis(o, g, "PASS", { motif_refus: refus.texte, echeance_toujours_la: true });
          continue;
        }
        if (!apres.gefunden) {
          gesteErgebnis(o, g, "BLOCKED", { toasts: tousToasts, apres }, `septembre n'est pas encore clôturé à l'instant du jeu (Monatsabschluss ouvert) : la suppression a été acceptée sans refus — le verrou ne peut pas se mesurer maintenant, à rejouer après la clôture (famille lohn, Drehbuch 2026-10-04)`);
          continue;
        }
        gesteErgebnis(o, g, "FAIL", { toasts: tousToasts, apres }, "ni refus lu, ni suppression effective — l'écran n'a rien dit de clair sur ce geste");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
