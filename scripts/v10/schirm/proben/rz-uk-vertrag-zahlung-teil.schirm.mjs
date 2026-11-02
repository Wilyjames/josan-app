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
import { connecte, zuVertraege, frageValider, toastsAttendreComplet, toastsLesen,
  UK_ZAHLUNG_HAUS, UK_ZAHLUNG_PARTNER, UK_ZAHLUNG_VON, UK_ZAHLUNG_MIETE,
  UK_MOIS_TEIL } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026) : mêmes réparations que rz-uk-vertrag-zahlung-voll
// (ligne lue dans la carte du contrat d'essai et non dans le premier tableau
// de l'écran ; contrat créé par `waehlen()` ; plan réclamé pour SON seul
// mois ; un « Teilbezahlt » trouvé AVANT le geste ne vaut plus PASS, le
// staging garde l'échéancier du LAUF 2). Les montants se lisent dans LEUR
// cellule (Ist, Differenz), entiers : « 300,00 € » n'est plus cherché dans
// la ligne entière, où « 1300,00 € » le contiendrait.
import { vertragSicherstellenL3, planSicherstellenL3, echeanceLireL3, echeanceKlickL3 } from "./_rz-lot7-gemeinsam.mjs";
const zelleIst = (z, betrag) => new RegExp("^" + Number(betrag).toFixed(2).replace(".", ",") + "\\s*€$").test(String(z || ""));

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
        if (!av.gefunden) { gesteErgebnis(o, g, "BLOCKED", av, `échéance ${UK_MOIS_TEIL} absente de l'échéancier du contrat d'essai (mois vus : ${(av.mois_vus || []).join(", ") || "aucun"})`); continue; }
        // Le statut se lit dans SA cellule (« Stand »), en capitales à
        // l'écran, comparé entier : « teilbezahlt » n'est plus confondu avec
        // « bezahlt », qui en est un sous-mot.
        if (av.stand === "teilbezahlt") {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_TEIL} est déjà « Teilbezahlt » AVANT le geste : rien n'a été joué, et cet état peut venir d'un lauf précédent (le staging garde l'échéancier du LAUF 2) ; il ne prouve pas le geste de ce jour`);
          continue;
        }
        if (av.stand === "bezahlt") {
          gesteErgebnis(o, g, "BLOCKED", av, `l'échéance ${UK_MOIS_TEIL} est déjà « Bezahlt » (soldée) : plus rien à verser en partiel`);
          continue;
        }
        const clic = await echeanceKlickL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL, "erfassen");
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
          apres = await echeanceLireL3(page, UK_ZAHLUNG_PARTNER, UK_MOIS_TEIL);
          // Teilbezahlt (statut) ET le Restbetrag de 500,00 € (Soll 800 −
          // Ist 300) doivent se relire dans la MÊME ligne, chacun dans SA
          // cellule (Monat, Soll, Ist, Differenz, Stand).
          const c = apres.gefunden ? apres.cellules : [];
          ok = apres.stand === "teilbezahlt" && zelleIst(c[2], VERSEMENT) && zelleIst(c[3], UK_ZAHLUNG_MIETE - VERSEMENT);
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
