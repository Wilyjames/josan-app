// ============================================================
//  RECETTE · LE SALARIÉ ÉCRIT AUX SERVICES, ET SEULEMENT À CEUX-LÀ
//  (Wortlaut n°203, 12.09.2026).
//
//  LES ORDRES, mot pour mot :
//   « le chat des mitarbeiter doit pouvoir etre modernise et ecrire a tout les
//     abteilung.. et il doit avoir un ecrande reception au niveau de la
//     disposition »
//   « attention ce n est pas toutles profil que les mitarbeiter doivent pouvoir
//     ecrir..statistique , teamleiter , projektmanager n ont par xemple pas de
//     lien directe avec les mitarbeiter »
//   « bref ce n est que les abteilung ayant un ien direct avec les mitarbeiter
//     qui doivent pouvoir contacter les profil et vice versa »
//
//  CE QU'ELLE MESURE, SANS RIEN ÉCRIRE. La liste des destinataires offerte au
//  salarié, à l'écran : elle doit porter les DIX services que le code nomme
//  (`chat/logic.js#CHAT_ABTEILUNGEN`) et surtout ELLE NE DOIT PAS porter les
//  trois que Wilfrid a exclus — Statistiker, Teamleiter, Projektmanager — ni la
//  Koordination. La règle négative est la plus importante : une liste trop
//  large ouvre une porte que Wilfrid a fermée, et personne ne le remarque tant
//  que personne ne l'emprunte.
//
//  POURQUOI ELLE N'ÉCRIT PAS. Envoyer un message laisserait un fil sur le
//  staging que la campagne prendrait pour un résidu. La règle se lit
//  entièrement dans l'offre ; l'envoi lui-même appartient aux recettes de la
//  campagne, qui sèment et nettoient leur propre sol.
//
//    JOSAN_V10_MA_PROFIL=m01 JOSAN_V10_SCHIRM_RAPPORT=RZ-MA-ABTEILUNG-POST.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-m01 --profilname ma-post
//      --filtre rz-ma-abteilung-post
// ============================================================
import { warten } from "./_rz-dok-gemeinsam.mjs";

/** Les dix services que le code ouvre au salarié (chat/logic.js). */
const ERLAUBT = ["Einsatzleitung", "Lohnbuchhaltung", "Kraftstoff", "Materialwirtschaft",
  "Fuhrpark", "Verwaltung", "LN-Management", "Unterkunft", "Fahrgemeinschaft", "Geschäftsführung"];
/** Ceux que Wilfrid a nommément exclus, plus la Koordination. */
const VERBOTEN = ["Statistiker", "Teamleiter", "Projektmanager", "Koordination"];

/** Tout ce que l'écran du salarié porte, et la liste des destinataires. */
const schirmLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const txt = n(document.body.innerText);
  // Les destinataires peuvent être des tuiles, des boutons ou des options :
  // on ramasse les trois, plutôt que de parier sur une forme.
  const kacheln = [...document.querySelectorAll("button, a, [role=button], option, li")]
    .map((e) => n(e.innerText || e.textContent)).filter((t) => t && t.length < 40);
  return { text: txt.slice(0, 2500), kacheln: [...new Set(kacheln)].slice(0, 120),
    tabs: [...document.querySelectorAll(".matab, .ma-tab, nav button")].map((e) => n(e.innerText)).filter(Boolean).slice(0, 20) };
});

export const probe = {
  nom: "rz-ma-abteilung-post",
  braucht: "sitzung",
  origine: "Wortlaut 203 (12.09.2026) · le salarié écrit aux services qui ont un lien direct avec lui, et à personne d'autre",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await warten(4000);

    // L'app du salarié se rend sans barre latérale : on ne cherche donc pas le
    // menu de la Disposition, on lit ses onglets.
    let vue = await schirmLesen(page);
    o.mesure("erster_schirm", { tabs: vue.tabs, anfang: vue.text.slice(0, 220) });

    // Ouvrir l'onglet des messages : son libellé peut varier, on vise les
    // formes connues plutôt qu'une seule.
    const geoeffnet = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ziel = [...document.querySelectorAll("button, a, [role=button]")]
        .find((e) => /nachricht|mitteilung|chat|post/i.test(n(e.innerText)));
      if (!ziel) return null;
      ziel.scrollIntoView({ block: "center" });
      ziel.click();
      return n(ziel.innerText).slice(0, 40);
    }).catch(() => null);
    o.mesure("tab_geoeffnet", geoeffnet);
    o.ok(!!geoeffnet, `l'onglet des messages du salarié s'ouvre (lu : « ${geoeffnet} »)`);
    await warten(2500);
    vue = await schirmLesen(page);
    o.mesure("nach_oeffnen", { kacheln: vue.kacheln.slice(0, 60), anfang: vue.text.slice(0, 500) });

    const treffer = (mot) => vue.kacheln.some((k) => k === mot)
      || new RegExp(`(^|[^a-zä])${mot.replace("-", "[- ]")}([^a-zä]|$)`, "i").test(vue.text);

    // ---------- la règle POSITIVE ----------
    const da = ERLAUBT.filter(treffer);
    o.mesure("erlaubte_gefunden", da);
    o.ok(da.length >= 8,
      `l'écran offre les services qui ont un lien direct avec le salarié (trouvés ${da.length} sur ${ERLAUBT.length} : ${JSON.stringify(da)})`);

    // ---------- la règle NÉGATIVE, celle qui compte ----------
    const verboten = VERBOTEN.filter(treffer);
    o.mesure("verbotene_gefunden", verboten);
    o.ok(verboten.length === 0,
      `aucun des profils que Wilfrid a exclus n'est offert — Statistiker, Teamleiter, Projektmanager, Koordination (trouvés : ${JSON.stringify(verboten)})`);
  },
};
