// ============================================================
//  VT2609 · UNTERKUNFT — « Zahlung korrigieren » (Drehbuch 06.10, profil
//  unterkunft, fragment 3/6). Corrige le versement de 300 € posé par
//  rz-uk-vertrag-zahlung-teil (fragment 2/6, DOIT avoir joué avant : le
//  bouton ✎ n'existe que si `betragIst > 0`, UnterkunftVertraege.jsx l.259).
//
//  Deux boîtes de la maison, dans l'ordre (UnterkunftVertraege.jsx#korrigieren) :
//  ① le nouveau montant versé (Ist), pré-rempli avec l'ancien ; ② le motif,
//  Pflicht — « un euro ne change jamais muet ». Le Soll ne bouge pas : le
//  Restbetrag (Differenz) se recalcule tout seul.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuVertraege, frageValider, toastsAttendreComplet, toastsLesen,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_TEIL } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026) : mêmes réparations que rz-uk-vertrag-zahlung-voll
// (ligne lue et bouton « ✎ Betrag korrigieren » cliqué dans la carte du
// contrat d'essai, jamais dans le premier tableau de l'écran ; contrat créé
// par `waehlen()` ; plan réclamé pour SON seul mois). Les montants se lisent
// dans leur cellule, entiers. Un Ist déjà à 350,00 € AVANT le geste ne vaut
// plus PASS : le staging garde la correction du LAUF 2.
import { vertragSicherstellenL3, planSicherstellenL3, echeanceLireL3, echeanceKlickL3 } from "./_rz-lot7-gemeinsam.mjs";
const zelleIst = (z, betrag) => new RegExp("^" + Number(betrag).toFixed(2).replace(".", ",") + "\\s*€$").test(String(z || ""));

const NOUVEAU_IST = 350;
const MOTIF = "VT2609 · campagne : correction du versement d'essai (rz-uk-vertrag-zahlung-korrektur).";

export const probe = {
  nom: "rz-uk-vertrag-zahlung-korrektur",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (3/6 : Zahlung korrigieren) — UnterkunftVertraege.jsx#korrigieren, repository.js#unterkunftZahlungRepository.korrigieren",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuVertraege(page, o);
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Verträge & Zahlungen » inatteignable"); return; }
    await warten(1200);
    const vertrag = await vertragSicherstellenL3(page, o, { hausMarker: UK_ZAHLUNG_HAUS, partner: UK_ZAHLUNG_PARTNER, von: UK_ZAHLUNG_VON, betrag: UK_ZAHLUNG_MIETE });
    o.mesure("uk_vertrag_sicherstellen", vertrag);
    if (!vertrag.present) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", vertrag, `le Vertrag d'essai n'a pas pu être créé ni retrouvé : ${vertrag.grund || "cause inconnue"}`); return; }
    await warten(600);
    const plan = await planSicherstellenL3(page, o, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL, toastsLesen);
    if (!plan.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", plan, plan.grund); return; }
    await warten(1000);

    for (const g of gestenLesen()) {
      try {
        let av = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL);
        if (!av.gefunden) { gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_TEIL} absente de l'échéancier du contrat d'essai`); continue; }
        if (zelleIst(av.cellules[2], NOUVEAU_IST)) {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_TEIL} porte déjà un Ist de ${NOUVEAU_IST.toFixed(2).replace(".", ",")} € AVANT le geste : rien n'a été joué, et cet état peut venir d'un lauf précédent (le staging garde la correction du LAUF 2) ; il ne prouve pas le geste de ce jour`);
          continue;
        }
        // Le statut se lit dans SA cellule, en capitales à l'écran.
        if (av.stand !== "teilbezahlt" && av.stand !== "bezahlt") {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_TEIL} ne porte encore aucun versement (Ist « ${av.cellules[2] || "?"} ») : jouer rz-uk-vertrag-zahlung-teil (fragment 2/6) avant`);
          continue;
        }
        const clic = await echeanceKlickL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL, "korrigieren");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { av, clic }, clic.grund); continue; }
        const q1 = await frageValider(page, NOUVEAU_IST);
        o.mesure(`geste:${g.id}:frage1_montant`, q1);
        if (!q1.ok) { gesteErgebnis(o, g, "FAIL", q1, `première boîte (montant) : ${q1.grund || "validation refusée"}`); continue; }
        await warten(400);
        const q2 = await frageValider(page, MOTIF);
        o.mesure(`geste:${g.id}:frage2_motif`, q2);
        if (!q2.ok) { gesteErgebnis(o, g, "FAIL", { q1, q2 }, `seconde boîte (motif) : ${q2.grund || "validation refusée"}`); continue; }
        // DIAGNOSTIC 11.09 — le clic est confirmé (q1/q2), la valeur posée
        // dans le champ est confirmée (valeurFinale) : si le montant ne se
        // relit quand même pas après rechargement, on veut savoir si un
        // toast d'erreur (collision d'écriture, REZEPTE.md §6 — ou un refus
        // resté muet) est apparu, plutôt que de deviner.
        const toasts = await toastsAttendreComplet(page, 8);
        o.mesure(`geste:${g.id}:toasts`, toasts);
        const erreur = toasts.find((t) => t.typ === "err");

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuVertraege(page, o);
        await warten(1200);
        let apres = null, ok = false;
        const istCible = NOUVEAU_IST.toFixed(2).replace(".", ",");
        const restCible = (800 - NOUVEAU_IST).toFixed(2).replace(".", ",");
        // 11.09.2026 — la boîte de la maison se referme AU CLIC (frage.js
        // résout dès `onOk`, avant même l'attente du repository) : elle ne
        // prouve donc PAS l'écriture. Sous charge (jusqu'à vingt Chrome
        // concurrents, mesuré le 11.09), celle-ci peut prendre bien plus de
        // 7 s — 30 s accordées ici, même ordre de grandeur que rz-ks-freigabe.
        for (let i = 0; i < 50 && !ok; i++) {
          apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL);
          const c = apres.gefunden ? apres.cellules : [];
          ok = zelleIst(c[2], NOUVEAU_IST) && zelleIst(c[3], 800 - NOUVEAU_IST);
          if (!ok) await warten(600);
        }
        if (!ok) {
          gesteErgebnis(o, g, "FAIL", { apres, toasts, erreur, valeurs_posees: { montant: q1.valeurFinale, motif: q2.valeurFinale } },
            `après rechargement, l'échéance ${UK_MOIS_TEIL} ne relit pas Ist ${istCible} € avec un Restbetrag de ${restCible} €${erreur ? " — toast d'erreur : " + erreur.texte : " (aucun toast d'erreur vu ; le champ portait bien " + q1.valeurFinale + " au clic)"}`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", apres);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
