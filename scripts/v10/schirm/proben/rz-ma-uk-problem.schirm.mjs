// ============================================================
//  VT2609 · UNTERKUNFT — LE MITARBEITER SIGNALE UN PROBLÈME DE LOGEMENT.
//
//  Rattachée au fragment « Unterkunft Problem » de la phrase du 29.09
//  (profil mitarbeiter) : « Krank + Arbeit (M02, Klärung AH), UP + Schicht
//  (M03), Tausch (M09), Unterkunft Problem, Baustellenproblem, Notfall 112
//  testé, Standort senden, GPS indisponible ». SEPT des HUIT faits de cette
//  phrase (Krank+Arbeit, UP+Schicht, Tausch, Baustellenproblem, Notfall 112,
//  Standort senden, GPS indisponible) sont hors du mandat LOGEMENTS et
//  n'ont pas de recette ici — les classer dans FAMILIEN aurait retiré la
//  phrase ENTIÈRE de la couche « frei » sans les jouer, orphelinant sept
//  faits qu'un agent doit encore jouer à la main (précédent explicite,
//  REZEPTE.md §7, décision 5 : « le Drehbuch n'est pas réécrit en cours de
//  campagne »). Cette recette reste donc EN RÉSERVE, comme pour le même
//  cas déjà tranché côté Statistiker — jouée en DIRECT (REZEPTE.md §3.3),
//  jamais via `spielen.mjs --familie`.
//
//  App.jsx#MaUnterkunftPanel (section pictogramme 🏠, bouton « ⚠ Problem
//  melden ») → repository.js#unterkunftProblemMelden → notifie
//  dispo:unterkunft, dispo:verwaltung, dispo:einsatzleiter (LU par le
//  gestionnaire dans la recette compagne rz-uk-problem-gelesen).
//
//  AUCUN MOT ALLEMAND : quinze langues cohabitent sur les comptes m01…m15
//  (generieren.mjs — m07 est en polonais). Le bouton se vise par son
//  pictogramme (⚠), l'onglet par sa POSITION dans nav.tabbar (6 onglets
//  fixes, « Profil » est le dernier), jamais par un texte traduit.
//
//  params : { texte } — le motif à saisir (Pflicht, seule preuve DURABLE :
//  cette recette lit le toast, éphémère ; la relecture qui compte se fait
//  côté gestionnaire, dans rz-uk-problem-gelesen, après rechargement.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison } from "./_a9-navi.mjs";
import { frageValider, toastsAttendre } from "./_vt2609-uk-gemeinsam.mjs";

async function connecteMitarbeiter(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

/** Le dernier des six onglets de `nav.tabbar` (plan · stunden · chat ·
 *  material · antr · profil — App.jsx l.13169) : jamais un libellé traduit. */
async function ongletProfil(page) {
  return page.evaluate(() => {
    const boutons = [...document.querySelectorAll("nav.tabbar button")];
    const b = boutons[boutons.length - 1];
    if (!b) return { ok: false, grund: `nav.tabbar absente ou vide (${boutons.length} bouton(s))` };
    b.click();
    return { ok: true };
  });
}

/** La section dont l'icône (.sec-n) est exactement 🏠 — MEINE UNTERKUNFT,
 *  jamais son titre traduit. Rend le bouton ⚠ trouvé dedans, s'il y est. */
async function boutonProblemMelden(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sections = [...document.querySelectorAll("section.sec")];
    const sec = sections.find((s) => { const ic = s.querySelector(".sec-n"); return ic && n(ic.textContent) === "🏠"; });
    if (!sec) return { ok: false, grund: `aucune section .sec dont l'icône est 🏠 (${sections.length} section(s) vues)` };
    const boutons = [...sec.querySelectorAll(".kf-lt-akt button")];
    const b = boutons.find((x) => n(x.innerText).startsWith("⚠"));
    if (!b) return { ok: false, grund: `bouton « ⚠ » absent de la section 🏠 (boutons vus : ${boutons.map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    if (b.disabled) return { ok: false, grund: "bouton « ⚠ » désactivé (vue lecture seule ?)" };
    b.scrollIntoView({ block: "center" });
    b.click();
    return { ok: true };
  });
}

export const probe = {
  nom: "rz-ma-uk-problem",
  braucht: "sitzung",
  origine: "VT2609 · fragment « Unterkunft Problem » du 29.09 (profil mitarbeiter, joué EN DIRECT — voir REZEPTE.md §7.5) — App.jsx#MaUnterkunftPanel, repository.js#unterkunftProblemMelden",
  joue: async (page, o) => {
    if (!(await connecteMitarbeiter(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }

    for (const g of gestenLesen()) {
      try {
        const { texte } = g.params || {};
        const onglet = await ongletProfil(page);
        if (!onglet.ok) { gesteErgebnis(o, g, "BLOCKED", onglet, onglet.grund); continue; }
        await warten(1200);
        const bouton = await boutonProblemMelden(page);
        if (!bouton.ok) { gesteErgebnis(o, g, "BLOCKED", bouton, bouton.grund); continue; }
        const q = await frageValider(page, texte);
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", q, `boîte « Problem melden » : ${q.grund || "validation refusée"}`); continue; }
        const toasts = await toastsAttendre(page, 6);
        const erreur = toasts.find((t) => t.typ === "err");
        if (erreur) { gesteErgebnis(o, g, "FAIL", { toasts }, `toast d'erreur après l'envoi : ${erreur.texte}`); continue; }
        if (!toasts.length) { gesteErgebnis(o, g, "FAIL", { toasts }, "aucun toast après l'envoi — rien ne confirme l'écriture"); continue; }
        // Le fait DURABLE (relu après rechargement) est vérifié côté
        // gestionnaire par rz-uk-problem-gelesen — le toast, ici, est la
        // seule preuve que CET écran-ci peut offrir dans l'instant.
        gesteErgebnis(o, g, "PASS", { toasts, texte_envoye: texte, relecture: "voir rz-uk-problem-gelesen (côté gestionnaire, après rechargement)" });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
