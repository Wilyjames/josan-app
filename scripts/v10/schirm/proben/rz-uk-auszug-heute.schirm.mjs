// ============================================================
//  VT2609 · UNTERKUNFT — « Auszug » (Drehbuch 30.09, profil unterkunft,
//  fragment 2/4). UnterkunftHaeuser.jsx : le bouton « ↩ zieht heute aus »
//  n'existe que tant que la Belegung est OUVERTE (`!b.bis`) —
//  repository.js#freigeben pose `bis = heute()`, sans motif (ce n'est pas
//  un geste destructeur : la période reste, bornée, pour l'histoire).
//
//  AUTOSUFFISANTE : cette recette pose SON PROPRE séjour d'essai (ouvert),
//  puis le ferme dans la MÊME session — elle ne dépend d'aucun autre
//  fragment. Une première mouture dépendait du séjour B posé par
//  rz-uk-bett-konflikt (deux processus Chrome séparés) : rejouer la
//  campagne plusieurs fois de suite laisse alors PLUSIEURS séjours du même
//  nom dans le monde (Wortlaut 45bis, un séjour se clôt mais ne s'efface
//  jamais), et deviner « lequel est le bon » entre deux sessions séparées
//  s'est révélé fragile. Une recette qui pose et referme son propre fait
//  dans une seule page n'a plus à deviner.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuUnterkunft, toastsAttendre, datumDe } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026). `einquartierenEssai` du module partagé attendait
// un `select[data-testid^="uk-bett-"]` pour croire le formulaire ouvert ; le
// lit est une JosanWahl depuis la clause 459 (un bouton), le formulaire
// « ne s'ouvrait » donc jamais et le geste sortait BLOCKED. Il posait aussi
// « von » et « bis » par sous-chaîne, et cherchait la maison dans TOUT le
// texte des cartes (le chip « ⚠ auch VT2609-U01 » d'une autre maison le
// porte). Les versions du lot 7 visent la carte par son nom, les champs par
// leur étiquette exacte, et relisent le formulaire avant l'envoi.
import { einquartierenL3, klickEnLigneL3, zeilenInHausL3 } from "./_rz-lot7-gemeinsam.mjs";

const HAUS = "VT2609-U01";

export const probe = {
  nom: "rz-uk-auszug-heute",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 30.09 (2/4 : Auszug) — UnterkunftHaeuser.jsx, repository.js#freigeben",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuUnterkunft(page, o, "Unterkünfte");
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Unterkünfte » inatteignable"); return; }
    await warten(1200);

    for (const g of gestenLesen()) {
      try {
        // 11.09.2026 — LE NOM PORTE L'INSTANT DU PROCESSUS (Date.now(), côté
        // Node, jamais l'horloge simulée de la page). Une première mouture
        // réutilisait un nom fixe : replays successifs (mises au point,
        // laufs répétés d'un même jour) laissent PLUSIEURS séjours du même
        // nom dans le monde — Wortlaut 45bis, un séjour se clôt mais ne
        // s'efface jamais — et deviner « le dernier en date » sur une carte
        // qui en accumule s'est révélé fragile (deux essais du 11.09 sur ce
        // point). Un nom unique par lancement n'a plus rien à deviner.
        const NOM = `VT2609-TEST Auszug Heute ${Date.now()}`;
        // Le séjour d'essai : posé OUVERT (bis vide), pour ce geste seul.
        const pose = await einquartierenL3(page, o, HAUS, { nom: NOM, von: g.tag, bis: "" });
        if (!pose.ok) { gesteErgebnis(o, g, "BLOCKED", pose, `séjour d'essai non posé : ${pose.grund || "cause inconnue"}`); continue; }
        const toastsPose = await toastsAttendre(page, 6);
        await warten(1000);

        // Ferme AUJOURD'HUI la ligne qu'on vient de poser — `belegen` APPEND
        // toujours en fin de tableau, donc klickEnLigne (qui préfère la
        // DERNIÈRE ligne du nom qui porte encore le bouton) vise la bonne.
        const clic = await klickEnLigneL3(page, HAUS, NOM, "zieht heute aus");
        if (!clic.ok) { gesteErgebnis(o, g, "FAIL", { pose, toastsPose, clic }, `le séjour vient d'être posé (ouvert), mais « zieht heute aus » : ${clic.grund}`); continue; }
        const toasts = await toastsAttendre(page, 6);
        o.mesure(`geste:${g.id}:toasts`, { toastsPose, toasts });

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuUnterkunft(page, o, "Unterkünfte");
        await warten(1200);
        // La DERNIÈRE ligne du nom (celle que CE geste vient de poser puis
        // fermer) doit porter désormais « ↺ Auszug zurücknehmen » et la
        // date du jour — jamais « n'importe laquelle du même nom ».
        let lu = null, ferme = false, derniere = null;
        // 11.09.2026 — sous charge (jusqu'à vingt Chrome concurrents sur la
        // même machine, mesuré le 11.09), l'écriture peut mettre bien plus
        // que 7 s à se relire — jusqu'à 30 s accordées, même ordre de
        // grandeur que rz-ks-freigabe (45 s) pour la même raison.
        for (let i = 0; i < 50 && !ferme; i++) {
          lu = await zeilenInHausL3(page, HAUS, NOM);
          derniere = lu && lu.gefunden ? lu.lignes[lu.lignes.length - 1] : null;
          ferme = !!(derniere && derniere.includes("↺") && derniere.includes(datumDe(g.tag)));
          if (!ferme) await warten(600);
        }
        if (!ferme) {
          gesteErgebnis(o, g, "FAIL", { toasts, lu }, `après rechargement, la ligne « ${NOM} » ne relit pas une fin de séjour au ${g.tag}`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { ligne: derniere, toasts });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
