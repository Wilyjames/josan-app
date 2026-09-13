// ============================================================
//  VT2609 · UNTERKUNFT — « Teilzahlung, Restbetrag » (Drehbuch 06.10,
//  profil unterkunft, fragment 2/6). Même Vertrag d'essai que
//  rz-uk-vertrag-zahlung-voll (idempotent), mois 2026-08 : on y verse 300 €
//  sur les 800 € dus — logic.js#zahlungStatus rend « Teilbezahlt » tant que
//  0 < Ist < Soll, et zahlungDifferenz (« Restbetrag ») doit relire 500 €.
//
//  Cette échéance sert ENSUITE de cible à rz-uk-vertrag-zahlung-korrektur
//  (fragment 3/6, qui corrige CE même versement) — jouées dans cet ordre
//  par la famille (phases consécutives de la même famille FAMILIEN).
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuVertraege, vertragSicherstellen, planSicherstellen,
  echeanceLire, echeanceKlick, frageValider, toastsAttendreComplet,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_VOLL, UK_MOIS_TEIL, UK_MOIS_SEPTEMBRE, UK_MOIS_LOESCHEN } from "./_vt2609-uk-gemeinsam.mjs";

const VERSEMENT = 300;

export const probe = {
  nom: "rz-uk-vertrag-zahlung-teil",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (2/6 : Teilzahlung, Restbetrag) — UnterkunftVertraege.jsx#erfassen, logic.js#zahlungStatus/zahlungDifferenz",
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
        let av = await echeanceLire(page, UK_MOIS_TEIL);
        if (!av.gefunden) { gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_TEIL} absente de l'échéancier (mois vus : ${(av.mois_vus || []).join(", ") || "aucun"})`); continue; }
        // 11.09.2026 — LE CSS DE LA PASTILLE ÉCRIT LE STATUT EN CAPITALES
        // (« TEILBEZAHLT », « BEZAHLT », mesuré à l'écran, comme la tuile
        // Leerstand) : comparaison insensible à la casse. « teilbezahlt »
        // AVANT « bezahlt » (qui en est un sous-mot) — l'ordre tranche.
        const texteAv0 = av.cellules.join(" ");
        if (/teilbezahlt/i.test(texteAv0)) {
          gesteErgebnis(o, g, "PASS", av, "déjà en Teilbezahlt (rejeu du lauf)");
          continue;
        }
        if (/bezahlt/i.test(texteAv0)) {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_TEIL} est déjà « Bezahlt » (soldée) — plus rien à verser en partiel, une autre recette a dû se rejouer dessus`);
          continue;
        }
        const clic = await echeanceKlick(page, UK_MOIS_TEIL, "erfassen");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        const q = await frageValider(page, VERSEMENT);
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", q, `boîte « erfassen » : ${q.grund || "validation refusée"}`); continue; }

        // ============================================================
        //  13.09.2026 — LE RECHARGEMENT TUAIT L'ECRITURE EN VOL.
        //
        //  L'echeance restait ÜBERFÄLLIG avec Ist « — » : rien n'etait ecrit.
        //  La cause n'est pas la porte, c'est ce `reload()`. `frage.js` resout
        //  des `onOk` (FrageHost.jsx:30-33), et `UnterkunftVertraege.jsx:87-88`
        //  n'affiche son toast qu'APRES le `await erfassen(...)` : la page
        //  repartait donc ~400 ms apres le clic et annulait la requete en vol.
        //  D'ou « la porte n'a rien repondu du tout » — ce n'etait pas un
        //  silence de la porte, c'etait la preuve que la page etait partie
        //  avant elle.
        //
        //  L'EXPERIENCE TEMOIN est dans la meme famille : `korrektur` (l.67) et
        //  `loeschen` (l.62) attendent `toastsAttendreComplet(page, 8)` avant de
        //  recharger, et leur ecriture passe ; `voll` et `teil` rechargeaient
        //  sec, et la leur ne passait jamais. Quatre recettes, un seul geste,
        //  deux comportements : la difference tenait a ces huit secondes.
        // ============================================================
        const toasts = await toastsAttendreComplet(page, 8);
        o.mesure(`geste:${g.id}:toasts_apres_erfassen`, toasts);

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuVertraege(page, o);
        await warten(1200);
        let apres = null, ok = false;
        // 11.09.2026 — la boîte se referme AU CLIC (frage.js résout dès
        // `onOk`, avant l'attente du repository) : pas la preuve d'écriture.
        // 30 s accordées sous charge (jusqu'à vingt Chrome concurrents).
        for (let i = 0; i < 50 && !ok; i++) {
          apres = await echeanceLire(page, UK_MOIS_TEIL);
          // Teilbezahlt (statut) ET le Restbetrag de 500,00 € (Soll 800 −
          // Ist 300) doivent se relire dans la MÊME ligne — jamais l'un
          // sans l'autre.
          const t = apres.gefunden ? apres.cellules.join(" ") : "";
          ok = /teilbezahlt/i.test(t) && /300,00/.test(t) && /500,00/.test(t);
          if (!ok) await warten(600);
        }
        if (!ok) { gesteErgebnis(o, g, "FAIL", apres, `après rechargement, l'échéance ${UK_MOIS_TEIL} ne relit pas « Teilbezahlt » avec Ist 300,00 € et un Restbetrag (Differenz) de 500,00 €` + (q && q.toasts && q.toasts.length ? ` — la porte a répondu : « ${q.toasts.join(" · ")} »` : " — et la porte n'a rien répondu du tout")); continue; }
        gesteErgebnis(o, g, "PASS", apres);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
