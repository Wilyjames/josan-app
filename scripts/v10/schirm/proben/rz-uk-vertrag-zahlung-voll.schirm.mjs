// ============================================================
//  VT2609 · UNTERKUNFT — « Zahlung » (Drehbuch 06.10, profil unterkunft,
//  fragment 1/6 de « Zahlung, Teilzahlung, Restbetrag, Zahlung
//  löschen/korrigieren ; Leerstand ; Monatsabschluss lock »).
//
//  Le monde ne sème AUCUN Vertrag/Zahlungsplan pour les logements
//  (welt.js §6 : seuls Unterkünfte, Zuordnungen et Belegungen). Cette
//  recette pose donc d'abord un Vertrag D'ESSAI (idempotent —
//  vertragSicherstellen : une seule création, quel que soit le nombre de
//  fois où les cinq recettes de cette famille sont rejouées séparément),
//  puis règle en PLEIN le premier des quatre mois de son échéancier
//  (2026-07, le plus ancien) — UnterkunftVertraege.jsx : « 💶 erfassen »
//  propose le RESTE (`zahlungVorgabe`), jamais le loyer entier une fois
//  entamé (S54) ; ici le reste ET le loyer entier sont encore identiques.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuVertraege, vertragSicherstellen, planSicherstellen,
  echeanceLire, echeanceKlick, frageValider,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_VOLL, UK_MOIS_TEIL, UK_MOIS_SEPTEMBRE, UK_MOIS_LOESCHEN } from "./_vt2609-uk-gemeinsam.mjs";

export const probe = {
  nom: "rz-uk-vertrag-zahlung-voll",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (1/6 : Zahlung) — UnterkunftVertraege.jsx#erfassen, repository.js#unterkunftZahlungRepository.erfassen",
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
        let av = await echeanceLire(page, UK_MOIS_VOLL);
        if (!av.gefunden) { gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_VOLL} absente de l'échéancier (mois vus : ${(av.mois_vus || []).join(", ") || "aucun"}) — le plan ne l'a pas générée`); continue; }
        // 11.09.2026 — LE CSS DE LA PASTILLE ÉCRIT LE STATUT EN CAPITALES
        // (« BEZAHLT », mesuré à l'écran) — comme la tuile Leerstand
        // (rz-uk-leerstand). `innerText` rend le texte TEL QUE PEINT :
        // toute comparaison à ce statut doit être insensible à la casse.
        if (/bezahlt/i.test(av.cellules.join(" "))) {
          gesteErgebnis(o, g, "PASS", av, "déjà réglé en plein (rejeu du lauf)");
          continue;
        }
        const clic = await echeanceKlick(page, UK_MOIS_VOLL, "erfassen");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        // On garde le montant PRÉ-REMPLI (zahlungVorgabe = le loyer entier,
        // rien n'a encore été versé) — jamais un chiffre recopié à côté.
        const q = await frageValider(page, null);
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", q, `boîte « erfassen » : ${q.grund || "validation refusée"}`); continue; }

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuVertraege(page, o);
        await warten(1200);
        let apres = null, ok = false;
        // 11.09.2026 — la boîte se referme AU CLIC (frage.js résout dès
        // `onOk`, avant l'attente du repository) : pas la preuve d'écriture.
        // 30 s accordées sous charge (jusqu'à vingt Chrome concurrents).
        for (let i = 0; i < 50 && !ok; i++) {
          apres = await echeanceLire(page, UK_MOIS_VOLL);
          ok = apres.gefunden && /bezahlt/i.test(apres.cellules.join(" "));
          if (!ok) await warten(600);
        }
        if (!ok) { gesteErgebnis(o, g, "FAIL", apres, `après rechargement, l'échéance ${UK_MOIS_VOLL} ne relit pas le statut « Bezahlt »` + (q && q.toasts && q.toasts.length ? ` — la porte a répondu : « ${q.toasts.join(" · ")} »` : " — et la porte n'a rien répondu du tout")); continue; }
        gesteErgebnis(o, g, "PASS", apres);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
