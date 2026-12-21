// ============================================================
//  05.09.2026 — voie2 · reconnaissance ciblee AVANT semis (S25/S27/S36).
//  Ne clique aucun bouton d'ecriture : lit les formulaires (Stammdaten,
//  Abwesenheiten/Urlaub, Anträge) pour connaitre les champs REELS avant
//  de semer la troupe P-A2-* necessaire a ces trois scenarios.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 100));

export const probe = {
  nom: "s25-27-36-voie2-recon",
  braucht: "sitzung",
  origine: "recon voie2 avant semis P-A2-* (S25/S27/S36)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // (1) Stammdaten — la troupe P-A2-* est-elle deja semee par une voie voisine ?
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      const noms = ["Adem Kılıç", "Grzegorz Wójcik", "Ionuț Barbu", "Dorian Frei", "Yusuf Demir", "Elena Popa"];
      const presents = noms.filter((n) => corps.includes(n));
      o.mesure("recon_troupe_a2_presente", presents);
      o.mesure("recon_stammdaten_corps", corps.slice(0, 600));
      const boutons = await boutonsLire(page);
      o.mesure("recon_stammdaten_boutons", boutons);
      // Tente d'ouvrir le formulaire de creation pour lire ses champs (sans valider).
      const boutonNeu = boutons.find((b) => /neuer? mitarbeiter|mitarbeiter anlegen|\+ ?mitarbeiter|mitarbeiter hinzuf/i.test(b));
      o.mesure("recon_bouton_nouveau_mitarbeiter", boutonNeu || null);
      if (boutonNeu) {
        await klickText(page, boutonNeu);
        await o.attendre(1200);
        const champs = await page.evaluate(() => [...document.querySelectorAll("input,select,textarea")].map((e) => ({
          tag: e.tagName, type: e.type || null, name: e.name || null, cls: e.className || null,
          placeholder: e.placeholder || null, id: e.id || null,
        })));
        o.mesure("recon_formulaire_mitarbeiter_champs", champs.slice(0, 60));
        const corpsForm = await corpsLire(page);
        o.mesure("recon_formulaire_mitarbeiter_corps", corpsForm.slice(0, 800));
      }
    }

    // (2) KOMMUNIKATION > Abwesenheiten — la saisie bureau, ses champs.
    const navAbw = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.ok(navAbw.ok, `Abwesenheiten atteint${navAbw.ok ? "" : ` — ${navAbw.grund}`}`);
    if (navAbw.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      const boutons = await boutonsLire(page);
      o.mesure("recon_abwesenheiten_corps", corps.slice(0, 600));
      o.mesure("recon_abwesenheiten_boutons", boutons);
    }

    // (3) PERSONAL & KOSTEN > Urlaub — konto par salarie, sous Verwaltung.
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    if (rV.ok) {
      const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
      o.ok(navU.ok, `PERSONAL & KOSTEN > Urlaub atteint${navU.ok ? "" : ` — ${navU.grund}`}`);
      if (navU.ok) {
        await o.attendre(1500);
        const corps = await corpsLire(page);
        const boutons = await boutonsLire(page);
        o.mesure("recon_urlaub_verw_corps", corps.slice(0, 900));
        o.mesure("recon_urlaub_verw_boutons", boutons);
      }
    }

    // (4) KOMMUNIKATION > Anträge — sous Administrator, formulaire de depot.
    const rA = await profilWechseln(page, o, "Administrator");
    const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntr.ok, `Anträge atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
    if (navAntr.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      const boutons = await boutonsLire(page);
      o.mesure("recon_antraege_corps", corps.slice(0, 600));
      o.mesure("recon_antraege_boutons", boutons);
    }

    o.mesure("recon_fin", true);
  },
};
