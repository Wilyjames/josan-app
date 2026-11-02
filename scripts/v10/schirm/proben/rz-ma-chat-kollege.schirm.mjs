// ============================================================
//  VT2609 · rz-ma-chat-kollege — LE COLLÈGUE RELIT ET RÉPOND (famille
//  « chat-team », pas 2, profil mNN). 11.09.2026.
//
//  C'EST LA PREUVE D'ÉQUIPE. rz-ma-chat-team (pas 1) écrit sous le compte de
//  l'homme ; cette recette se connecte SOUS LA SESSION CHROME DU COLLÈGUE
//  (profil-vt2609-<kollegeId>) et relit ce que l'homme a posé — un fait qui
//  ne se prouve qu'ainsi : relire sous SA PROPRE session, jamais dans la
//  même page que celle qui a écrit.
//
//  Le joueur (spielen.mjs) place cette recette en PHASE 2 de la famille
//  chat-team (après rz-ma-chat-team, avant rz-el-chat-lesen) : elle ne joue
//  donc qu'APRÈS que l'homme a écrit, jamais avant.
//
//  CE QU'ELLE RELIT :
//   1. le fil de GROUPE (même Baustelle) : le message de l'homme (marqué
//      « [VT2609 <id-du-geste>] ») s'y trouve, et cette recette y répond —
//      LA réponse est la preuve qu'un vrai coéquipier, dans SA session, a lu
//      et pu écrire dans le même fil.
//   2. le fil PRIVÉ ouvert par l'homme : le premier message s'y relit
//      (« relu par lui », mission), la pièce jointe s'y voit, et le message
//      corrigé-puis-retiré s'y lit désormais « Gelöscht » — la preuve que le
//      retrait n'est pas un simple état local chez l'auteur, mais une
//      vérité que reçoit un second lecteur, sous un second compte.
//
//  Elle n'a JAMAIS de porte ✎/🗑 sur les bulles de l'homme (darfBearbeiten :
//  `nichtMeins`) — on ne la cherche donc pas ici.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTab, MA_TAB, chatSchichtOuvrir, chatPriveOuvrir, chatEnvoyer } from "./_vt2609-frei-gemeinsam.mjs";

const marque = (g) => `[VT2609 ${g.id}]`;

async function fermerErstLogin(page) {
  return page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (!b) return false; b.click(); return true; });
}

async function depart(page, o) {
  const s = await sessionMitarbeiter(page, o, 30);
  if (!s.ok) return s;
  if (await fermerErstLogin(page)) await warten(1000);
  const okTab = await maTab(page, MA_TAB.chat);
  if (!okTab) return { ok: false, grund: "l'onglet Chat (3e bouton du tabbar) est introuvable" };
  await warten(500);
  return { ok: true };
}

async function bullesLire(page) {
  return page.evaluate(() => {
    const t = (s) => (s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".bubbles .bub")].map((b) => {
      const bt = b.querySelector(".bub-t");
      return {
        mine: b.classList.contains("me"),
        texte: t(bt ? bt.innerText : b.innerText),
        geloescht: !!(bt && bt.querySelector("em")),
        aPieceJointe: !!b.querySelector(".chat-anhang, .chat-datei"),
      };
    });
  });
}
async function attendreBulle(page, contient, { mine = null, sekunden = 15 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const bulles = await bullesLire(page);
    const trouve = [...bulles].reverse().find((b) => (mine === null || b.mine === mine) && b.texte.includes(contient));
    if (trouve) return { ok: true, bulle: trouve, bulles };
    if (Date.now() > fin) return { ok: false, bulle: null, bulles };
    await warten(500);
  }
}

/** La pastille de L'HOMME, vue depuis l'écran du collègue — même logique que
 *  pilleCollegue de rz-ma-chat-team, symétrique. */
async function pilleDeLhomme(page, maId) {
  const code = maId.toUpperCase();
  // 08.10.2026, audit lot 6 : la pastille porte le PREMIER mot du nom
  // (MaChatSchichten.jsx, `mmb.name.split(" ")[0]`). `maName` rend le nom du
  // monde sans code (« Jonas Weber ») : `slice(1)[0]` rendait le nom de
  // famille, que la pastille ne montre jamais. On prend le premier mot qui
  // n'est pas le code.
  const prenom = maName(maId).split(" ").find((w) => w && w.toUpperCase() !== code) || code;
  const pills = await page.evaluate(() => [...document.querySelectorAll(".chat-team-pill")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
  const cible = pills.find((p) => p.includes(code)) || pills.find((p) => p.includes(prenom));
  return { pills, cible: cible || null };
}

async function capture(page, nom) {
  try { await page.screenshot({ path: `v10-rz-ma-chat-kollege-${nom}.jpeg`, type: "jpeg", quality: 70 }); }
  catch { /* confort de mise au point, pas une mesure */ }
}

export const probe = {
  nom: "rz-ma-chat-kollege",
  braucht: "sitzung",
  origine: "VT2609 · famille chat-team, pas 2 (Drehbuch, profil mNN — le coéquipier) — relit le message de groupe et y répond, relit le message privé, la pièce jointe et le retrait, chacun sous SA propre session Chrome",
  joue: async (page, o) => {
    const gestes = gestenLesen();
    if (!gestes.length) { o.ok(false, "aucun geste reçu — JOSAN_V10_GESTEN est vide"); return; }

    const d = await depart(page, o);
    o.mesure("chat_kollege_depart", d);
    o.ok(d.ok, `session Mitarbeiter (collègue) sur l'onglet Chat${d.ok ? "" : " — " + d.grund}`);
    if (!d.ok) { for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", d, `écran Chat non atteint : ${d.grund}`); return; }
    await capture(page, "ouverture");

    for (const g of gestes) {
      const { maId, baustelle, kollegeId } = g.params || {};
      if (!maId || !baustelle || !kollegeId) { gesteErgebnis(o, g, "BLOCKED", g.params || null, "paramètres incomplets (maId/baustelle/kollegeId attendus)"); continue; }
      const notes = [];
      try {
        // ---------- 1. LE FIL DE GROUPE : relire, puis répondre ----------
        const ouverte = await chatSchichtOuvrir(page, baustelle);
        if (!ouverte) { gesteErgebnis(o, g, "BLOCKED", null, `aucune carte de chat pour ${baustelleName(baustelle)} sur l'écran du collègue`); continue; }
        await warten(900);

        const luGroupe = await attendreBulle(page, marque(g), { mine: false, sekunden: 20 });
        o.mesure(`geste:${g.id}:groupe_lu`, luGroupe.bulle);
        o.ok(luGroupe.ok, `${g.id} · ${maName(kollegeId)} relit, dans SA session, le message de groupe de ${maName(maId)} (« ${marque(g)} … »)`);

        const texteReponse = `${marque(g)} Bien recu, a tout a l'heure.`;
        // 08.10.2026, audit du LAUF 3 (lot 6) : la réponse s'écrivait à chaque
        // rejeu, un fil de chantier accepte les doublons sans rien dire. On
        // cherche d'abord SA réponse déjà postée (même marque, bulle mienne),
        // comme rz-ma-chat-team le fait pour le message de l'homme.
        const dejaReponse = luGroupe.ok && await attendreBulle(page, texteReponse, { mine: true, sekunden: 2 });
        if (dejaReponse && dejaReponse.ok) o.mesure(`geste:${g.id}:reponse_deja_postee`, true);
        const posteReponse = luGroupe.ok && ((dejaReponse && dejaReponse.ok) ? true : await chatEnvoyer(page, texteReponse));
        const luReponse = luGroupe.ok && await attendreBulle(page, texteReponse, { mine: true, sekunden: 15 });
        notes.push(`groupe lu=${luGroupe.ok} reponse_postee=${!!posteReponse} reponse_relue=${!!(luReponse && luReponse.ok)}`);
        o.ok(!!(posteReponse && luReponse && luReponse.ok), `${g.id} · la réponse du collègue se relit dans le fil de groupe`);
        await capture(page, `${g.id}-groupe`);

        // ---------- 2. LE FIL PRIVÉ OUVERT PAR L'HOMME ----------
        const { pills, cible } = await pilleDeLhomme(page, maId);
        o.mesure(`geste:${g.id}:pastilles_vues_par_collegue`, pills);
        const ouvreDirect = !!cible && await chatPriveOuvrir(page, cible);
        await warten(900);

        const luInitial = ouvreDirect && await attendreBulle(page, marque(g) + " Message prive", { mine: false, sekunden: 15 });
        const luAnnexe = ouvreDirect && await attendreBulle(page, marque(g) + " Photo", { mine: false, sekunden: 15 });
        const annexeVisible = !!(luAnnexe && luAnnexe.ok && luAnnexe.bulle && luAnnexe.bulle.aPieceJointe);
        const luRetrait = ouvreDirect && await (async () => {
          const fin = Date.now() + 15000;
          for (;;) {
            const bulles = await bullesLire(page);
            const trouve = bulles.find((b) => !b.mine && b.geloescht);
            if (trouve) return { ok: true, bulle: trouve };
            if (Date.now() > fin) return { ok: false };
            await warten(500);
          }
        })();
        notes.push(`prive ouvert=${ouvreDirect} initial_lu=${!!(luInitial && luInitial.ok)} annexe_visible=${annexeVisible} retrait_lu=${!!(luRetrait && luRetrait.ok)}`);
        o.ok(ouvreDirect, `${g.id} · le fil privé ouvert par ${maName(maId)} apparaît chez le collègue (pastilles vues : ${JSON.stringify(pills)})`);
        o.ok(!!(luInitial && luInitial.ok), `${g.id} · le collègue relit le premier message privé (« relu par lui »)`);
        o.ok(annexeVisible, `${g.id} · le collègue relit la pièce jointe dans le fil privé`);
        o.ok(!!(luRetrait && luRetrait.ok), `${g.id} · le collègue relit « Gelöscht » sur le message retiré par l'homme — le retrait n'est pas qu'une vue locale chez l'auteur`);
        await capture(page, `${g.id}-prive`);

        const lu = {
          groupe: { luGroupe: luGroupe.bulle, posteReponse: !!posteReponse, luReponse: luReponse && luReponse.bulle },
          prive: { pills, cible, luInitial: luInitial && luInitial.bulle, annexeVisible, luRetrait: luRetrait && luRetrait.bulle },
        };
        const toutOk = luGroupe.ok && !!posteReponse && !!(luReponse && luReponse.ok)
          && ouvreDirect && !!(luInitial && luInitial.ok) && annexeVisible && !!(luRetrait && luRetrait.ok);
        if (toutOk) gesteErgebnis(o, g, "PASS", lu);
        else gesteErgebnis(o, g, "FAIL", lu, notes.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
