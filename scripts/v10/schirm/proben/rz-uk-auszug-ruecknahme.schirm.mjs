// ============================================================
//  VT2609 · UNTERKUNFT — « Auszug zurücknehmen » (Drehbuch 30.09, profil
//  unterkunft, fragment 3/4). UnterkunftHaeuser.jsx (l.522-531),
//  repository.js#belegungWiederOeffnen : motif OBLIGATOIRE (boîte de la
//  maison, .frage-voll), verrou du mois clos (monatSperrePruefen sur le
//  mois du `bis` effacé) — en septembre, un mois encore ouvert à cette
//  date de la campagne, donc pas de refus attendu ici.
//
//  AUTOSUFFISANTE, même raison que rz-uk-auszug-heute (voir son en-tête) :
//  pose SON PROPRE séjour, le ferme, PUIS le rouvre — les trois gestes
//  dans la même page, sans dépendre d'un fragment joué par un AUTRE
//  processus Chrome séparé.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuUnterkunft, frageValider, toastsAttendreComplet } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026) : même réparation que rz-uk-auszug-heute (le lit
// est une JosanWahl, le formulaire se croyait fermé ; champs par étiquette
// exacte ; maison visée par son nom). Voir _rz-lot7-gemeinsam.mjs.
import { einquartierenL3, klickEnLigneL3, zeilenInHausL3 } from "./_rz-lot7-gemeinsam.mjs";

const HAUS = "VT2609-U01";
const MOTIF = "VT2609 · campagne : l'Auszug était un essai, la Belegung continue (rz-uk-auszug-ruecknahme).";

export const probe = {
  nom: "rz-uk-auszug-ruecknahme",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 30.09 (3/4 : Auszug zurücknehmen) — UnterkunftHaeuser.jsx, repository.js#belegungWiederOeffnen",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuUnterkunft(page, o, "Unterkünfte");
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Unterkünfte » inatteignable"); return; }
    await warten(1200);

    for (const g of gestenLesen()) {
      try {
        // Un nom unique par lancement (Date.now(), côté Node) — voir
        // rz-uk-auszug-heute pour le pourquoi (les essais rejoués
        // accumulent des séjours du même nom, jamais effaçables).
        const NOM = `VT2609-TEST Auszug Ruecknahme ${Date.now()}`;
        // ① pose, ouverte.
        const pose = await einquartierenL3(page, o, HAUS, { nom: NOM, von: g.tag, bis: "" });
        if (!pose.ok) { gesteErgebnis(o, g, "BLOCKED", pose, `séjour d'essai non posé : ${pose.grund || "cause inconnue"}`); continue; }
        await toastsAttendreComplet(page, 8)  /* 13.09 : `toastsAttendre` rend des le PREMIER instantane non vide, donc des qu'un toast RESIDUEL traine — mesure : tous les tours relevaient « Belegt ✓ » ou « Freigegeben ✓ », jamais « Auszug zurueckgenommen ». La page repartait avant la porte. */;
        await warten(1000);

        // ② ferme aujourd'hui — précondition du geste à prouver.
        const fermer = await klickEnLigneL3(page, HAUS, NOM, "zieht heute aus");
        if (!fermer.ok) { gesteErgebnis(o, g, "BLOCKED", { pose, fermer }, `le séjour vient d'être posé (ouvert), mais « zieht heute aus » : ${fermer.grund}`); continue; }
        await toastsAttendreComplet(page, 8);
        await warten(1000);

        // Constat AVANT le geste — la ligne doit bien montrer « ↺ » à cet
        // instant précis (celui où klickEnLigne va la chercher).
        const avantReprise = await zeilenInHausL3(page, HAUS, NOM);
        o.mesure(`geste:${g.id}:avant_reprise`, avantReprise);

        // ③ LE GESTE : reprendre l'Auszug, motif obligatoire.
        const clic = await klickEnLigneL3(page, HAUS, NOM, "Auszug zurücknehmen");
        if (!clic.ok) { gesteErgebnis(o, g, "FAIL", { pose, fermer, clic, avantReprise }, `le séjour vient d'être fermé, mais « Auszug zurücknehmen » : ${clic.grund}`); continue; }
        const q = await frageValider(page, MOTIF);
        // DIAGNOSTIC 11.09 — le titre de la boîte doit nommer CE geste ;
        // s'il nomme autre chose, `klickEnLigne` a ouvert la mauvaise boîte
        // (ou une boîte laissée par un tout autre geste est encore là).
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", { q, avantReprise }, `boîte « Auszug zurücknehmen » : ${q.grund || "validation refusée"}`); continue; }
        const toasts = await toastsAttendreComplet(page, 8);

        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuUnterkunft(page, o, "Unterkünfte");
        await warten(1200);
        // La DERNIÈRE ligne du nom (celle que ce geste vient d'écrire trois
        // fois de suite) doit porter à nouveau « ↩ zieht heute aus » — bis vide.
        let lu = null, rouvert = false, derniere = null;
        // 11.09.2026 — même patience que rz-uk-auszug-heute (charge mesurée
        // jusqu'à vingt Chrome concurrents) : 30 s plutôt que 7.
        for (let i = 0; i < 50 && !rouvert; i++) {
          lu = await zeilenInHausL3(page, HAUS, NOM);
          derniere = lu && lu.gefunden ? lu.lignes[lu.lignes.length - 1] : null;
          rouvert = !!(derniere && derniere.includes("zieht heute aus"));
          if (!rouvert) await warten(600);
        }
        if (!rouvert) {
          gesteErgebnis(o, g, "FAIL", { toasts, lu, boite_titre: q.titel, avantReprise }, `après rechargement, la ligne « ${NOM} » ne relit pas une Belegung rouverte (bis vide)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { ligne: derniere, motif: MOTIF, toasts });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
