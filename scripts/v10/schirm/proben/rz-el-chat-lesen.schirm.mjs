// ============================================================
//  VT2609 · rz-el-chat-lesen — L'EINSATZLEITUNG (OU LA TEAMLEITUNG) RELIT LE
//  CHAT DE CHANTIER (famille « chat-team », pas 3, profil einsatzleiter).
//  11.09.2026.
//
//  LE SEUL FIL QUE LE BUREAU VOIT EST CELUI DU CHANTIER (jamais un fil
//  privé entre collègues) : `DispoChatFaeden.jsx` liste `wochenFaeden(week)`,
//  qui n'énumère que les fils `b_<semaine>_b<block>` — la clé PRIVÉE
//  (`d_…`) n'y figure jamais (logic.js#wochenFaeden). Cette recette ne
//  cherche donc que le fil de GROUPE de la Baustelle, jamais le privé de
//  rz-ma-chat-team/rz-ma-chat-kollege.
//
//  LE CHEMIN, LU DANS LE CODE (jamais deviné) : App.jsx monte
//  `DispoChatFaeden` sur `view==="msgs"` — le même écran que « Mitteilungen »
//  (groupe KOMMUNIKATION), pas une entrée de menu à part (App.jsx, commentaire
//  ronde ABC : « cela n'invente aucune entrée de menu que la matrice des vues
//  ne connaîtrait pas »). Cet écran ne porte AUCUNE langue variable (les 14
//  comptes de bureau restent en allemand, datensatz.json#profile) : le mot
//  « Mitteilungen » et le libellé « BAUSTELLEN-CHAT » sont donc des cibles
//  sûres, contrairement au tabbar du Mitarbeiter.
//
//  CE QU'ELLE PROUVE : le message de groupe de l'homme ET la réponse du
//  collègue (rz-ma-chat-team, rz-ma-chat-kollege) se relisent depuis LE
//  BUREAU, sur le MÊME fil (même clé `baustelleKonvId`) — la preuve que la
//  Disposition n'écrit ni ne lit dans un fil parallèle (le défaut que la
//  ronde ABC avait justement corrigé côté écriture).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { anfangEinsatzleitung } from "./_rz-el-gemeinsam.mjs";

const marque = (g) => `[VT2609 ${g.id}]`;

async function bullesLire(page) {
  return page.evaluate(() => {
    const t = (s) => (s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".bubbles .bub")].map((b) => ({
      mine: b.classList.contains("me"),
      texte: t((b.querySelector(".bub-t") || b).innerText),
    }));
  });
}
async function attendreBulle(page, contient, { sekunden = 15 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const bulles = await bullesLire(page);
    const trouve = bulles.find((b) => b.texte.includes(contient));
    if (trouve) return { ok: true, bulle: trouve, bulles };
    if (Date.now() > fin) return { ok: false, bulle: null, bulles };
    await warten(500);
  }
}

/** La carte `.kf-item.klickbar` du fil dont le titre contient `contient`
 *  (App.jsx#DispoChatFaeden, FadenKarte : `.kf-item-t.b`).
 *
 *  11.09.2026 — UNE BAUSTELLE PEUT PORTER PLUSIEURS FILS DE MÊME TITRE. Le fil
 *  de groupe est un par (semaine, BLOCK) — `wochenFaeden`, logic.js — et un
 *  Kasten change de block dès que ses heures changent d'un jour à l'autre
 *  (rz-el-schicht.schirm.mjs : « heures différentes ⇒ deux Kästen », décision
 *  déjà actée). Deux jours de la même Baustelle à des heures différentes dans
 *  la même semaine rendent donc DEUX cartes « BAUSTELLEN-CHAT » IDENTIQUES au
 *  titre, distinguables seulement par leur ligne méta (`⏰ <heures>`, FadenMeta).
 *  Mesuré le 11.09 sur B06 (24.09 06:00-18:00 et 25.09 13:00-19:00, mêmes
 *  hommes M07/M14) : la première carte du DOM n'était pas toujours la bonne,
 *  et le message cherché restait introuvable — pas une écriture lente, un
 *  choix de carte ambigu. On préfère donc la carte qui porte AUSSI `heures`
 *  (§, chip ⏰) ; à défaut, on retombe sur la première par Baustelle seule
 *  (rétro-compatible avec un fil qui n'a encore qu'un seul jour). */
async function fadenOuvrir(page, contient, heures = null) {
  return page.evaluate(({ contient, heures }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".kf-item.klickbar")];
    const correspond = (x) => { const t = x.querySelector(".kf-item-t"); return t && n(t.textContent).includes(contient); };
    const tousLesTextes = cartes.map((x) => n(x.innerText).slice(0, 120));
    const candidats = cartes.filter(correspond);
    const c = (heures && candidats.find((x) => n(x.innerText).includes(heures))) || candidats[0];
    if (!c) return { ok: false, cartes: tousLesTextes };
    c.scrollIntoView({ block: "center" }); c.click();
    return { ok: true, cartes: tousLesTextes, candidats: candidats.length, choisie: n(c.innerText).slice(0, 120) };
  }, { contient, heures });
}

async function capture(page, nom) {
  try { await page.screenshot({ path: `v10-rz-el-chat-lesen-${nom}.jpeg`, type: "jpeg", quality: 70 }); }
  catch { /* confort de mise au point, pas une mesure */ }
}

export const probe = {
  nom: "rz-el-chat-lesen",
  braucht: "sitzung",
  origine: "VT2609 · famille chat-team, pas 3 (Drehbuch, profil einsatzleiter/teamleiter) — DispoChatFaeden.jsx relit le fil de groupe du chantier, jamais un fil privé",
  joue: async (page, o) => {
    const gestes = gestenLesen();
    if (!gestes.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const start = await anfangEinsatzleitung(page, o);
    o.mesure("chat_lesen_depart", start);
    o.ok(start.ok, `la session de la Disposition est vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", start, `session non atteinte : ${start.grund}`); return; }

    const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.mesure("chat_lesen_navi", nav);
    o.ok(nav.ok, `l'écran « Mitteilungen » (BAUSTELLEN-CHAT) se rend${nav.ok ? "" : ` — ${nav.grund || "actif : " + nav.aktiv}`}`);
    if (!nav.ok) { for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", nav, `écran Mitteilungen non atteint : ${nav.grund || nav.aktiv}`); return; }
    await warten(1200);
    await capture(page, "liste");

    for (const g of gestes) {
      const { maId, baustelle, von, kollegeId } = g.params || {};
      if (!maId || !baustelle || !kollegeId) { gesteErgebnis(o, g, "BLOCKED", g.params || null, "paramètres incomplets (maId/baustelle/kollegeId attendus)"); continue; }
      try {
        const ouverture = await fadenOuvrir(page, baustelle, von);
        o.mesure(`geste:${g.id}:fils_vus`, ouverture);
        if (!ouverture.ok) { gesteErgebnis(o, g, "BLOCKED", ouverture, `aucun fil « BAUSTELLEN-CHAT » ne porte ${baustelleName(baustelle)} (fils vus : ${JSON.stringify(ouverture.cartes || [])})`); continue; }
        await warten(1200);

        // 11.09.2026 — ROUGE D'ÉCRITURE LENTE, MESURÉ SOUS CHARGE DE CAMPAGNE
        // (REZEPTE.md §7.7). Deux essais consécutifs sur le 25.09, pendant
        // qu'une campagne de 15 comptes tournait en parallèle sur le même
        // staging, ont montré le MÊME motif : le message de groupe (envoyé en
        // premier) n'était pas encore relu à 15 s, mais la réponse du
        // collègue (envoyée après, donc plus jeune) L'ÉTAIT à 20 s — preuve
        // que le fil entier finit par arriver, seulement plus tard que prévu.
        // 30 s pour le premier message, jamais moins que le motif mesuré.
        const luGroupe = await attendreBulle(page, marque(g), { sekunden: 30 });
        const luReponse = await attendreBulle(page, "Bien recu", { sekunden: 15 });
        o.mesure(`geste:${g.id}:bureau_lit`, { luGroupe: luGroupe.bulle, luReponse: luReponse.bulle });
        o.ok(luGroupe.ok, `${g.id} · le Bureau relit, sur le fil « ${baustelleName(baustelle)} », le message de ${maName(maId)} (« ${marque(g)} … »)`);
        o.ok(luReponse.ok, `${g.id} · le Bureau relit aussi la réponse de ${maName(kollegeId)} sur le même fil`);
        await capture(page, `${g.id}-fil`);

        const toutOk = luGroupe.ok && luReponse.ok;
        const lu = { luGroupe: luGroupe.bulle, luReponse: luReponse.bulle };
        if (toutOk) gesteErgebnis(o, g, "PASS", lu);
        else gesteErgebnis(o, g, "FAIL", lu, `groupe_lu=${luGroupe.ok} reponse_lue=${luReponse.ok}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
