// ============================================================
//  VT2609 · UNTERKUNFT — « Zahlung löschen » (Drehbuch 06.10, profil
//  unterkunft, fragment 4/6). Retire l'échéance 2026-10 du Vertrag d'essai
//  (idempotent — même Vertrag que les trois autres fragments Zahlung).
//
//  UnterkunftVertraege.jsx#zahlungLoeschen (l.144-155) → repository.js
//  #unterkunftZahlungRepository.loeschen : motif OBLIGATOIRE, verrou du
//  mois clos (monatSperrePruefen sur 2026-10 — le mois EN COURS de la
//  campagne à cette date, jamais clos, donc pas de refus attendu ici ; le
//  refus attendu, lui, est le sujet de rz-uk-monatssperre sur 2026-09).
//
//  N.B. : régénérer le plan (« 📅 Zahlungsplan bis heute ») après une
//  suppression RECRÉE l'échéance manquante (id déterministe uz:<vertrag>:
//  <mois>, repository.js#planen — « l'existante fait foi », mais une
//  entrée EFFACÉE n'existe plus dans le tableau et se refabrique donc,
//  vierge). Cette recette ne rappelle donc PAS le plan après sa
//  suppression : la preuve se lit dans LA MÊME session, avant qu'un autre
//  geste ne referme le trou.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuVertraege, vertragSicherstellen, planSicherstellen,
  echeanceLire, echeanceKlick, frageValider, toastsAttendreComplet,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_VOLL, UK_MOIS_TEIL, UK_MOIS_SEPTEMBRE, UK_MOIS_LOESCHEN } from "./_vt2609-uk-gemeinsam.mjs";

const MOTIF = "VT2609 · campagne : échéance d'essai retirée (rz-uk-vertrag-zahlung-loeschen).";

export const probe = {
  nom: "rz-uk-vertrag-zahlung-loeschen",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (4/6 : Zahlung löschen) — UnterkunftVertraege.jsx#zahlungLoeschen, repository.js#unterkunftZahlungRepository.loeschen",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuVertraege(page, o);
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Verträge & Zahlungen » inatteignable"); return; }
    await warten(1200);
    const vertrag = await vertragSicherstellen(page, o, { hausMarker: UK_ZAHLUNG_HAUS, partner: UK_ZAHLUNG_PARTNER, von: UK_ZAHLUNG_VON, betrag: UK_ZAHLUNG_MIETE });
    o.mesure("uk_vertrag_sicherstellen", vertrag);
    if (!vertrag.present) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", vertrag, "le Vertrag d'essai n'a pas pu être créé ni retrouvé"); return; }
    await warten(600);
    const plan = await planSicherstellen(page, o, [UK_MOIS_VOLL, UK_MOIS_TEIL, UK_MOIS_SEPTEMBRE, UK_MOIS_LOESCHEN]);
    if (!plan) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "l'échéancier ne s'est jamais affiché après « Zahlungsplan bis heute » (15 s accordées)"); return; }
    await warten(1000);

    for (const g of gestenLesen()) {
      try {
        const av = await echeanceLire(page, UK_MOIS_LOESCHEN);
        if (!av.gefunden) {
          // Rejeu d'un lauf déjà réussi : l'échéance est bien partie et
          // personne n'a régénéré le plan depuis — le fait tient encore.
          gesteErgebnis(o, g, "PASS", av, "échéance déjà absente (rejeu du lauf, pas de régénération du plan depuis)");
          continue;
        }
        const clic = await echeanceKlick(page, UK_MOIS_LOESCHEN, "löschen");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        const q = await frageValider(page, MOTIF);
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", q, `boîte « löschen » : ${q.grund || "validation refusée"}`); continue; }
        // DIAGNOSTIC 11.09 — un refus (mois clos, ou une collision
        // d'écriture épuisant ses reprises, REZEPTE.md §6) arrive en toast
        // APRÈS la fermeture de la boîte, jamais dedans.
        const toasts = await toastsAttendreComplet(page, 8);
        o.mesure(`geste:${g.id}:toasts`, toasts);
        const erreur = toasts.find((t) => t.typ === "err");

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuVertraege(page, o);
        await warten(1200);
        let apres = null, parti = false;
        // 11.09.2026 — la boîte se referme AU CLIC (frage.js résout dès
        // `onOk`, avant l'attente du repository) : pas la preuve d'écriture.
        // 30 s accordées sous charge (jusqu'à vingt Chrome concurrents).
        for (let i = 0; i < 50 && !parti; i++) {
          apres = await echeanceLire(page, UK_MOIS_LOESCHEN);
          parti = !apres.gefunden;
          if (!parti) await warten(600);
        }
        if (!parti) { gesteErgebnis(o, g, "FAIL", { apres, toasts, erreur }, `après rechargement, l'échéance ${UK_MOIS_LOESCHEN} se relit encore dans l'échéancier${erreur ? " — toast d'erreur : " + erreur.texte : " (aucun toast d'erreur vu)"}`); continue; }
        gesteErgebnis(o, g, "PASS", { apres, toasts });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
