// ============================================================
//  03.09.2026 (ronde 4, couloir A) — R12 · A9 : LE FUHRPARK A L'ECRAN.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R12, sept points. Trois
//  d'entre eux ne demandent AUCUNE ecriture et n'ont jamais ete vus a
//  l'ecran ; ce sont ceux-la que cette sonde joue :
//    (2) ECRAN fzzuord (« Auto ↔ Mitarbeiter »), profil kraftstoff : la page
//        entiere doit etre en LECTURE (fieldset disabled), aucun bouton
//        d'ecriture actionnable — entree 23.
//    (3) ECRAN fzzuord, profil einsatzleiter : il VOIT la flotte et les
//        permis, il n'ECRIT pas — entree 11.
//    (7) ECRAN Kfz-Kosten / Versicherung / Ereignisse : la marque
//        « — ⚠ TÜV abgelaufen » sur l'option du vehicule expire (fin ouverte
//        l.237, decision Q27).
//  Les points (1), (4), (5), (6) SEMENT ou DETRUISENT (creer P-R12-SCHIRM,
//  taper LOESCHEN, signer un protocole) : le cadre SCHIRM l'interdit, ils
//  partent en `sans_mesure`, nommes.
//
//  LE PROFIL SE PREND A LA PORTE, IL NE SE SUPPOSE PAS. Le couloir V10 porte
//  un compte multi-profils : « Profil wechseln » ramene a la porte de choix
//  (App.jsx l.2068 / l.528). La sonde LIT la liste offerte et ne juge (2) et
//  (3) que pour les roles qui y sont VRAIMENT ; ceux qui manquent sont dits,
//  avec la liste lue — un role absent est un fait, pas un rouge.
//
//  LE ROLE EST RENDU AU CADRE. Le choix vit en `sessionStorage` (l.525) et
//  survivrait aux sondes suivantes : le retour a l'Administrator se fait
//  dans un `finally`, comme le viewport de `matriceSurEcran`.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

/** La porte du choix : ce qu'elle offre, lu, jamais suppose. */
const PROFILS_OFFERTS = () => [...document.querySelectorAll("button, [role=button]")]
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim())
  .filter((t) => t && t.length < 40);

/** L'ECRITURE ARMEE. Un ecran « en lecture » se prouve par deux choses a la
 *  fois : les `fieldset` sont `disabled` (ou il n'y en a aucun), et AUCUN
 *  controle qui ecrit n'est actionnable. On ne juge pas au nom de classe :
 *  on lit `disabled`, et pour les boutons on retient ceux dont le libelle
 *  DIT une ecriture (speichern, loeschen, beenden, zuordnen, neu, +). */
const MESURE_LECTURE_SEULE = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const ECRIT = /speichern|sichern|l[öo]schen|entfernen|beenden|zuordnen|zuweisen|anlegen|neu\b|hinzuf[üu]gen|senden|best[äa]tigen|freigeben|^\+$/i;
  const fieldsets = [...document.querySelectorAll("fieldset")].filter(vis)
    .map((f) => ({ disabled: f.disabled === true || f.hasAttribute("disabled"),
      legende: (f.querySelector("legend") || {}).innerText || "" }));
  const armes = [...document.querySelectorAll("button, [role=button], input[type=submit]")].filter(vis)
    .map((e) => ({ t: (e.innerText || e.value || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40),
      disabled: e.disabled === true || e.getAttribute("aria-disabled") === "true",
      classe: String(e.className || "").slice(0, 40) }))
    .filter((b) => b.t && ECRIT.test(b.t) && !b.disabled);
  const champs = [...document.querySelectorAll("input, select, textarea")].filter(vis)
    .filter((e) => !(e.disabled || e.readOnly) && e.type !== "search" && !/such/i.test(e.name || e.id || ""))
    .map((e) => ({ balise: e.tagName.toLowerCase(), type: e.type || "", nom: (e.name || e.id || "").slice(0, 30) }));
  return { fieldsets, fieldsets_nb: fieldsets.length,
    fieldsets_ouverts: fieldsets.filter((f) => !f.disabled).length,
    boutons_ecriture_armes: armes.slice(0, 12), boutons_ecriture_nb: armes.length,
    champs_editables: champs.slice(0, 12), champs_editables_nb: champs.length,
    corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 220) };
};

/** LA MARQUE DU TÜV EXPIRE, cherchee la ou la rubrique la place : dans les
 *  OPTIONS de choix du vehicule (Kfz-Kosten / Versicherung / Ereignisse). */
const MESURE_TUEV = () => {
  const opts = [...document.querySelectorAll("select option")]
    .map((e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const corps = (document.body.innerText || "").replace(/\s+/g, " ");
  return { options_nb: opts.length, options: opts.slice(0, 30),
    options_marquees: opts.filter((t) => /T[ÜU]V abgelaufen/i.test(t)),
    mot_dans_la_page: /T[ÜU]V abgelaufen/i.test(corps) };
};

async function versProfilwahl(page, o) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "aucun « Profil wechseln » a l'ecran" };
  await o.attendre(1500);
  return { ok: true, offerts: await page.evaluate(PROFILS_OFFERTS) };
}

export const probe = {
  nom: "a9-r12-fuhrpark-oeil",
  braucht: "sitzung",
  origine: "R12 · A9 points (2)(3)(7) — fzzuord en LECTURE pour kraftstoff et einsatzleiter, marque « TÜV abgelaufen » sur l'option du vehicule expire",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (le groupe FUHRPARK lui est offert)");

    try {
      // (7) la marque du TÜV expire, sur les trois ecrans qui offrent le choix.
      let vuUneFois = false;
      for (const entree of ["Kfz-Kosten", "Versicherung", "Ereignisse"]) {
        const nav = await naviZu(page, o, "FUHRPARK", entree);
        if (!nav.ok) { o.mesure(`r12_navigation_${entree}`, nav); continue; }
        await o.attendre(2000);
        const t = await page.evaluate(MESURE_TUEV);
        o.mesure(`r12_tuev_${entree}`, t);
        o.ok(t.options_nb > 0, `« ${entree} » offre le choix d'un vehicule (options lues : ${t.options_nb})`);
        if (t.options_marquees.length > 0) vuUneFois = true;
      }
      o.mesure("r12_tuev_marque_vue", vuUneFois);
      // La marque ne se REPROCHE que s'il existe un vehicule expire au sol :
      // sur un jeu de demonstration sans TÜV depasse, son absence ne prouve
      // rien. Le fait est DIT (mesure), il ne devient pas un vert muet.
      if (!vuUneFois) o.mesure("r12_tuev_sans_cas",
        "aucune option ne porte « ⚠ TÜV abgelaufen » — il faut un vehicule au TÜV depasse au sol pour juger ; l'y poser serait une ECRITURE (sans_mesure)");

      // (2)(3) fzzuord, la matrice de l'Oeil sous le master, PUIS la lecture
      //        seule sous les roles nommes par la rubrique.
      const nav = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.mesure("r12_navigation_fzzuord", nav);
      o.ok(nav.ok, `l'ecran « Auto ↔ Mitarbeiter » (fzzuord) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
      if (nav.ok) {
        await o.attendre(2200);
        await matriceSurEcran(page, o, "r12-fzzuord", [ARBEITSPLATZ, HANDY, HANDY360]);
      }

      const porte = await versProfilwahl(page, o);
      o.mesure("r12_profils_offerts", porte);
      if (!porte.ok) {
        o.mesure("r12_roles_sans_mesure", `les points (2) et (3) n'ont pas pu se jouer : ${porte.grund}`);
        return;
      }
      // 03.09.2026 (ronde 4, premier lauf) — UN ROLE ABSENT SE DIT, SINON LA
      // SONDE REND VERT SUR CE QU'ELLE N'A PAS JUGE. La porte du couloir V10
      // n'offre que « 👑 Administrator » : les points (2) et (3) n'ont PAS ete
      // mesures, et le silence de cette boucle les faisait disparaitre du
      // rapport. Ils sont maintenant nommes, avec la liste lue.
      const ROLES = ["Kraftstoff", "Einsatzleiter", "Einsatzleitung"];
      const jouables = ROLES.filter((role) => (porte.offerts || []).some((t) => t.toLowerCase().includes(role.toLowerCase())));
      if (jouables.length === 0) {
        o.mesure("r12_roles_sans_mesure",
          `points (2) et (3) NON MESURES : aucun des roles ${JSON.stringify(ROLES)} n'est offert a ce compte`
          + ` — la porte propose ${JSON.stringify(porte.offerts)}. Il y faut un compte porteur de ces droles.`);
      }
      for (const role of jouables) {
        await klickText(page, role);
        await o.attendre(2500);
        const n2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
        o.mesure(`r12_${role}_navigation`, n2);
        if (!n2.ok) {
          o.mesure(`r12_${role}_ecran_absent`, `le role « ${role} » n'atteint pas fzzuord : ${n2.grund || n2.aktiv}`);
        } else {
          await o.attendre(2000);
          const m = await page.evaluate(MESURE_LECTURE_SEULE);
          o.mesure(`r12_${role}_lecture`, m);
          o.ok(m.fieldsets_ouverts === 0,
            `fzzuord est en LECTURE pour « ${role} » : aucun fieldset ouvert (${m.fieldsets_ouverts} sur ${m.fieldsets_nb})`);
          o.ok(m.boutons_ecriture_nb === 0,
            `fzzuord n'arme AUCUN controle d'ecriture pour « ${role} » — fautifs : ${JSON.stringify(m.boutons_ecriture_armes)}`);
        }
        const retour = await versProfilwahl(page, o);
        if (!retour.ok) break;
      }
    } finally {
      // Le role revient au cadre : la sonde suivante partage ce navigateur.
      const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
      if (!surChoix) await klickText(page, "Profil wechseln");
      await o.attendre(1200);
      await klickText(page, "Administrator");
      await o.attendre(1500);
    }
  },
};
