// ============================================================
//  VT2609 · UNTERKUNFT — « Konflikt de Belegung » (Drehbuch 30.09, profil
//  unterkunft, fragment 1/4 de « Konflikt de Belegung, Auszug, Auszug
//  zurücknehmen ; Problem Mitarbeiter »). UnterkunftHaeuser.jsx.
//
//  RÈGLE 15 DE LE PROPRIÉTAIRE (04.09.2026, logic.js#bettKonflikte,
//  repository.js#belegen, befehle.metier.js#unterkunftZuordnen) : un lit déjà
//  pris N'EST JAMAIS REFUSÉ — « alerte, jamais blocage ». Cette recette pose
//  donc bien les DEUX séjours (le second s'écrit) et le PASS se lit sur
//  l'AVERTISSEMENT (le badge rouge « ⚠ … doppelt » sur le lit), jamais sur un
//  refus qui n'existe pas dans cette app par décision du pupitre — malgré ce
//  que le mandat de campagne appelle « tentative refusée » : le code dit
//  Regel 15, le code fait foi (REZEPTE.md §6, doctrine « un banc n'est pas un
//  navigateur »).
//
//  LE LIT « M06 » DU MONDE N'EST PAS ATTEIGNABLE PAR CET ÉCRAN : le sélecteur
//  de lit de « + einquartieren » (data-testid="uk-bett-<id>") liste
//  `bettenListe(u)`, qui ne rend QUE `u.betten` (jamais réglable par aucun
//  écran — UkFelder, l.85-133, n'a pas de champ « betten ») ou, à défaut, des
//  places génériques B1…Bn. Les lits « M06/M09/M10 » du monde (welt.js l.252,
//  texte libre posé par le repository, hors du catalogue `u.betten`) ne
//  figurent donc JAMAIS dans ce menu — voir le constat consigné dans
//  BEFUNDE.jsonl. On démontre donc le conflit avec deux séjours D'ESSAI,
//  clairement nommés, sur la place générique B1 de VT2609-U01 Mannheim —
//  jamais sur un vrai résident.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte, zuUnterkunft, toastsAttendre, hausKarteInfo } from "./_vt2609-uk-gemeinsam.mjs";
// AUDIT LOT 7 (08.10.2026). Le cœur de ce geste est le LIT, et c'est lui que
// l'ancien chemin ne posait jamais : `feld(page, "Bett (optional)", "B1")`
// ne cherche que des input, textarea et select, et le lit est une JosanWahl
// (un bouton) depuis la clause 459. Les deux séjours partaient donc SANS lit,
// aucun « ⚠ doppelt » ne pouvait naître, et le geste sortait FAIL pour une
// faute de l'instrument (quand le formulaire, attendu comme `select`, ne le
// faisait pas déjà sortir BLOCKED). `einquartierenL3` choisit le lit par
// `waehlen()` (« 🛏 B1 ») et relit le formulaire avant l'envoi.
import { einquartierenL3, zeilenInHausL3 } from "./_rz-lot7-gemeinsam.mjs";

const HAUS = "VT2609-U01";
const BETT = "B1";

export const probe = {
  nom: "rz-uk-bett-konflikt",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 30.09 (1/4 : Konflikt de Belegung) — UnterkunftHaeuser.jsx#belegen, logic.js#bettKonflikte",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuUnterkunft(page, o, "Unterkünfte");
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Unterkünfte » inatteignable"); return; }
    await warten(1200);

    for (const g of gestenLesen()) {
      try {
        // Noms uniques par lancement (Date.now(), côté Node — jamais
        // l'horloge simulée de la page) : un nom fixe rejoué plusieurs fois
        // accumule des séjours sans jamais pouvoir les effacer (Wortlaut
        // 45bis), et le badge « N DOPPELT » grossirait sans fin. Voir
        // rz-uk-auszug-heute pour le même choix, motivé en détail.
        const suffixe = Date.now();
        const NOM_A = `VT2609-TEST Konflikt A ${suffixe}`;
        const NOM_B = `VT2609-TEST Konflikt B ${suffixe}`;
        // A : un séjour d'un jour, déjà clos à sa création (bis = von).
        const a = await einquartierenL3(page, o, HAUS, { nom: NOM_A, von: g.tag, bis: g.tag, bett: BETT });
        if (!a.ok) { gesteErgebnis(o, g, "BLOCKED", a, `séjour A non posé : ${a.grund || "cause inconnue"}`); continue; }
        const toastsA = await toastsAttendre(page, 6);
        await warten(1200);

        // B : le même lit, ouvert à partir du même jour — le conflit tient
        // tant que les deux périodes se recouvrent au moins un jour.
        const b = await einquartierenL3(page, o, HAUS, { nom: NOM_B, von: g.tag, bis: "", bett: BETT });
        if (!b.ok) { gesteErgebnis(o, g, "BLOCKED", { a, b }, `séjour B non posé : ${b.grund || "cause inconnue"}`); continue; }
        const toastsB = await toastsAttendre(page, 6);
        o.mesure(`geste:${g.id}:toasts`, { toastsA, toastsB, betePoseA: a.betePose, betePoseB: b.betePose });

        // PASS seulement si, APRÈS RECHARGEMENT, la ligne de B relit le
        // conflit — jamais le seul toast (S98 : il s'efface en 2,6 s).
        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuUnterkunft(page, o, "Unterkünfte");
        await warten(1200);
        // Rejouer la même campagne plusieurs fois de suite peut laisser
        // PLUSIEURS lignes « VT2609-TEST Konflikt B » dans le monde (essais
        // antérieurs, jamais supprimables par l'écran — Wortlaut 45bis, un
        // séjour se clôt, il ne s'efface pas) : `belegen` APPEND toujours en
        // fin de tableau, donc la DERNIÈRE ligne du nom est celle que CE
        // geste vient d'écrire — jamais « n'importe laquelle porte le badge ».
        let lu = null, conflitLu = false;
        // 11.09.2026 — même patience que rz-uk-auszug-heute (charge mesurée
        // jusqu'à vingt Chrome concurrents) : 30 s plutôt que 7.
        for (let i = 0; i < 50 && !conflitLu; i++) {
          lu = await zeilenInHausL3(page, HAUS, NOM_B);
          const derniere = lu && lu.gefunden ? lu.lignes[lu.lignes.length - 1] : null;
          conflitLu = !!(derniere && /doppelt/i.test(derniere));
          if (!conflitLu) await warten(600);
        }
        if (!conflitLu) {
          // DIAGNOSTIC 11.09 — la ligne de B ne se relisait pas du tout ; on
          // consigne la carte ENTIÈRE de la maison pour voir ce qui a
          // vraiment été écrit (A seul ? aucun des deux ? un autre lit ?).
          const diag = await hausKarteInfo(page, HAUS);
          o.mesure(`geste:${g.id}:diag_carte`, diag);
          gesteErgebnis(o, g, "FAIL", { toastsA, toastsB, lu, diag_carte: diag },
            `après rechargement, la ligne « ${NOM_B} » sur ${HAUS} ne relit pas de conflit de lit (⚠ … doppelt) sur ${BETT}`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { ligne_B: lu.lignes[lu.lignes.length - 1], toastsB });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
