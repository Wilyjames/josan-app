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
import { connecte, zuVertraege, frageValider, toastsAttendreComplet, toastsLesen,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_VOLL } from "./_vt2609-uk-gemeinsam.mjs";
// ============================================================
//  AUDIT LOT 7 (08.10.2026) · QUATRE FAUTES DE L'INSTRUMENT, AUCUNE DU GESTE.
//
//  (1) L'échéancier se lisait dans le PREMIER `table.tbl tbody tr` de
//      l'écran dont la première cellule vaut « 2026-07 » : un autre contrat
//      porte le même mois, et « 💶 erfassen » pouvait encaisser sur lui.
//      La ligne se lit désormais dans la carte du contrat d'essai (son nom
//      porte le partenaire), et « Zahlungsplan bis heute » se clique sur
//      CETTE carte, pas sur la première de l'écran.
//  (2) Le contrat d'essai se créait par `feld(page, "Unterkunft", …)` : la
//      liste est une JosanWahl depuis la clause 459, aucune maison n'était
//      choisie et « Anlegen » refusait. Il se crée par `waehlen()`.
//  (3) `/bezahlt/i` est vrai pour « Teilbezahlt » : le statut se compare
//      ENTIER, cellule « Stand » contre « bezahlt ».
//  (4) Un « déjà réglé » trouvé AVANT le geste rendait PASS. Le staging
//      garde l'échéancier des LAUF 1 et 2 ; 2026-07 y est réglé depuis le
//      06.10. Ce PASS ne prouvait rien du LAUF 3 : il devient BLOCKED, motif
//      écrit (le mois du geste est hors de la fenêtre du lauf, choix laissé
//      au pupitre, voir le rapport du lot 7).
//  Le plan ne réclame plus que SON mois : un mois clos qui refuse sa
//  génération ne bloque plus une recette qui joue sur un autre.
// ============================================================
import { vertragSicherstellenL3, planSicherstellenL3, echeanceLireL3, echeanceKlickL3 } from "./_rz-lot7-gemeinsam.mjs";

export const probe = {
  nom: "rz-uk-vertrag-zahlung-voll",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (1/6 : Zahlung) — UnterkunftVertraege.jsx#erfassen, repository.js#unterkunftZahlungRepository.erfassen",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuVertraege(page, o);
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Verträge & Zahlungen » inatteignable"); return; }
    await warten(1200);
    const vertrag = await vertragSicherstellenL3(page, o, { hausMarker: UK_ZAHLUNG_HAUS, partner: UK_ZAHLUNG_PARTNER, von: UK_ZAHLUNG_VON, betrag: UK_ZAHLUNG_MIETE });
    o.mesure("uk_vertrag_sicherstellen", vertrag);
    if (!vertrag.present) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", vertrag, `le Vertrag d'essai n'a pas pu être créé ni retrouvé : ${vertrag.grund || "cause inconnue"}`); return; }
    await warten(600);
    const plan = await planSicherstellenL3(page, o, UK_ZAHLUNG_PARTNER, UK_MOIS_VOLL, toastsLesen);
    if (!plan.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", plan, plan.grund); return; }
    await warten(1000);

    for (const g of gestenLesen()) {
      try {
        let av = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_VOLL);
        if (!av.gefunden) { gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_VOLL} absente de l'échéancier du contrat d'essai (mois vus : ${(av.mois_vus || []).join(", ") || "aucun"})`); continue; }
        // La pastille est en capitales à l'écran (« BEZAHLT ») : `stand` est
        // la cellule du statut, mise en minuscules, comparée ENTIÈRE.
        if (av.stand === "bezahlt") {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_VOLL} est déjà « Bezahlt » AVANT le geste : rien n'a été joué, et cet état peut venir d'un lauf précédent (le staging garde l'échéancier du LAUF 2) ; il ne prouve pas le geste de ce jour`);
          continue;
        }
        const clic = await echeanceKlickL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_VOLL, "erfassen");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        // On garde le montant PRÉ-REMPLI (zahlungVorgabe = le loyer entier,
        // rien n'a encore été versé) — jamais un chiffre recopié à côté.
        const q = await frageValider(page, null);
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
          apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_VOLL);
          ok = apres.gefunden && apres.stand === "bezahlt";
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
