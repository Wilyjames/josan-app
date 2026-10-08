// ============================================================
//  VT2609 · UNTERKUNFT — « Problem Mitarbeiter » (Drehbuch 30.09, profil
//  unterkunft, fragment 4/4 de « Konflikt de Belegung, Auszug, Auszug
//  zurücknehmen ; Problem Mitarbeiter »). LE GESTIONNAIRE LIT le problème
//  qu'un Mitarbeiter a signalé (rz-ma-uk-problem, joué en direct sous un
//  profil résident — voir son origine pour le pourquoi de ce découplage).
//
//  repository.js#unterkunftProblemMelden notifie UNTERKUNFT_PROBLEM_EMPFAENGER
//  = ["unterkunft","verwaltung","einsatzleiter"] : « unterkunft » est
//  destinataire de PLEIN DROIT (n°53 : « le profil qui tient l'écran n'était
//  pas prévenu »). La cloche (NotificationBell.jsx, .nbell/.nbell-panel)
//  est commune aux deux coquilles de l'app — même composant, même classe.
//
//  PASS seulement si le texte relit APRÈS RECHARGEMENT (les notifications
//  sont persistées, pas un état de page) : la preuve tient sans le hasard
//  d'une session encore chaude.
//
//  params : { marqueur } — un fragment du texte signalé par le Mitarbeiter
//  (son nom, ou un fragment de sa phrase) à retrouver dans le panneau.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { connecte } from "./_vt2609-uk-gemeinsam.mjs";

/** Ouvre la cloche (.nbell), rend le texte de tous les .nc-item visibles. */
async function clocheOuvrir(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".nbell");
    if (!b) return { ok: false, grund: "bouton .nbell absent — la cloche ne se rend pas sur cet écran" };
    b.click();
    return { ok: true };
  });
}
async function clocheLire(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const panneau = document.querySelector(".nbell-panel");
    if (!panneau) return { ouverte: false, items: [] };
    // AUDIT LOT 7 (08.10.2026). Le marqueur est une constante du joueur
    // (« VT2609-UK-PROBLEM-TEST ») : la cloche du LAUF 2 qui le porte est
    // encore là, et elle suffisait au PASS. Une cloche de plus de sept jours
    // ne montre plus « Std. » ou « Tg. » mais sa date (« 29.09. »,
    // notifications/logic.js#relZeit) : seules les cloches récentes, ou
    // datées dans la fenêtre du LAUF 3 (26.11 au 09.12), comptent.
    const recent = (z) => {
      const m = /^(\d{2})\.(\d{2})\.(\d{4})?$/.exec(z);
      if (!m) return true;
      const iso = `${m[3] || "2026"}-${m[2]}-${m[1]}`;
      return iso >= "2026-11-26" && iso <= "2026-12-09";
    };
    const tous = [...panneau.querySelectorAll(".nc-item")].map((it) => ({ t: n(it.innerText).slice(0, 400), z: n((it.querySelector(".nc-zeit") || {}).innerText) }));
    const items = tous.filter((x) => recent(x.z)).map((x) => x.t);
    return { ouverte: true, items, anciennes: tous.length - items.length };
  });
}

export const probe = {
  nom: "rz-uk-problem-gelesen",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 30.09 (4/4 : Problem Mitarbeiter) — NotificationBell.jsx, repository.js#unterkunftProblemMelden",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    await warten(1000);

    for (const g of gestenLesen()) {
      try {
        const { marqueur } = g.params || {};
        if (!marqueur) { gesteErgebnis(o, g, "BLOCKED", null, "paramètre « marqueur » manquant — jouer rz-ma-uk-problem d'abord et lui reprendre son texte"); continue; }

        // Relecture APRÈS RECHARGEMENT : la notification doit tenir sans la
        // chaleur de la session qui vient de l'émettre.
        await page.reload({ waitUntil: "networkidle2" });
        await warten(1500);

        const ouvre = await clocheOuvrir(page);
        if (!ouvre.ok) { gesteErgebnis(o, g, "BLOCKED", ouvre, ouvre.grund); continue; }
        let lu = null, trouve = false;
        for (let i = 0; i < 12 && !trouve; i++) {
          lu = await clocheLire(page);
          trouve = lu.ouverte && lu.items.some((t) => t.includes(marqueur));
          if (!trouve) await warten(500);
        }
        if (!lu.ouverte) { gesteErgebnis(o, g, "FAIL", lu, "le panneau .nbell-panel ne s'est pas ouvert"); continue; }
        if (!trouve) {
          gesteErgebnis(o, g, "FAIL", lu, `aucune notification de la cloche ne porte « ${marqueur} » (${lu.items.length} notification(s) visible(s))`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { notification: lu.items.find((t) => t.includes(marqueur)) });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
