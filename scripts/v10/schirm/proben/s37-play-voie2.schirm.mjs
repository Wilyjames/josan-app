// voie2 — S37, joue reellement ce qui est atteignable sans session mobile
// hors-ligne pilotee : (a) le formulaire Antrag reel (types disponibles),
// (b) la vue empruntee (Mitarbeiter-Ansicht Adem Kılıç) et son verrou
// d'ecriture, (c) le refus sans motif impossible sur un Antrag reel.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

export const probe = {
  nom: "s37-play-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S37 — Sonstiger Antrag (joue le reel atteignable, sans harnais offline mobile)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S37 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S37 : Administrator actif au depart");

    // ---- (1) Vue empruntee : Adem Kılıç, onglet Anträge — le verrou d'ecriture.
    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navS.ok, `S37 : Stammdaten atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
    if (navS.ok) {
      await o.attendre(1500);
      const clic = await klickText(page, "Adem Kılıç");
      o.mesure("s37_clic_adem_kilic", clic);
      await o.attendre(1800);
      const corps = await corpsLire(page);
      o.mesure("s37_vue_empruntee_bandeau", /Nur-Ansicht/i.test(corps));
      o.mesure("s37_vue_empruntee_corps_debut", corps.slice(0, 500));
      // Onglet Anträge dans la vue empruntee.
      const clicAntraege = await klickText(page, "Anträge");
      o.mesure("s37_clic_onglet_antraege_vue_empruntee", clicAntraege);
      await o.attendre(1500);
      const corps2 = await corpsLire(page);
      const boutons2 = await boutonsLire(page);
      o.mesure("s37_vue_empruntee_antraege_corps", corps2.slice(0, 800));
      o.mesure("s37_vue_empruntee_antraege_boutons", boutons2.slice(0, 30));
      // Cherche un bouton de creation/soumission et verifie s'il est disabled
      // ou porte le mot du verrou (Nur-Ansicht / MA_ANSICHT_SPERRWORT).
      const etatEcriture = await page.evaluate(() => {
        const btns = [...document.querySelectorAll("button")];
        const candidats = btns.filter((b) => /tausch|vorschuss|stellen|senden|antrag/i.test(b.innerText || "") || /tausch|vorschuss|stellen|senden/i.test(b.title || ""));
        return candidats.map((b) => ({ texte: (b.innerText || "").trim().slice(0, 40), disabled: b.disabled, title: (b.title || "").slice(0, 80) }));
      });
      o.mesure("s37_vue_empruntee_boutons_action_antraege", etatEcriture);
      // Sortie de la vue empruntee.
      await page.evaluate(() => { const x = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "✕"); if (x) x.click(); });
      await o.attendre(1200);
    }

    // ---- (2) Le formulaire Antrag reel : types disponibles (sonstiges existe-t-il ?).
    // Utilise le compte de test « Mitarbeiter » (p-rolle-mitarbeiter) pour
    // atteindre l'ECRAN COTE EMPLOYE lui-meme (pas la vue empruntee).
    const rMA = await profilWechseln(page, o, "Mitarbeiter");
    o.mesure("s37_role_mitarbeiter_bascule", rMA);
    if (rMA.ok) {
      await o.attendre(1500);
      const corps = await corpsLire(page);
      o.mesure("s37_ecran_mitarbeiter_corps", corps.slice(0, 500));
      const clicAntraege = await klickText(page, "Anträge");
      o.mesure("s37_ma_clic_antraege", clicAntraege);
      await o.attendre(1500);
      const boutonsTyp = await page.evaluate(() => [...document.querySelectorAll(".sa-typ button")].map((b) => (b.innerText || "").trim()));
      o.mesure("s37_ma_types_antrag_disponibles", boutonsTyp);
      o.ok(boutonsTyp.length > 0, `S37 : le formulaire Antrag du Mitarbeiter porte ${boutonsTyp.length} type(s) — ${JSON.stringify(boutonsTyp)}`);
      o.mesure("s37_ma_type_sonstiges_existe", boutonsTyp.some((b) => /sonstig/i.test(b)));

      // Tente de soumettre un Vorschuss avec Grund vide — le bouton "senden" doit rester inerte.
      const vorschussBtn = boutonsTyp.find((b) => /vorschuss/i.test(b));
      if (vorschussBtn) {
        await klickText(page, vorschussBtn);
        await o.attendre(1000);
        const etatBouton = await page.evaluate(() => {
          const btn = [...document.querySelectorAll("button")].find((b) => /senden|stellen/i.test(b.innerText || ""));
          return btn ? { texte: btn.innerText.trim(), disabled: btn.disabled } : null;
        });
        o.mesure("s37_bouton_envoi_vorschuss_sans_champs", etatBouton);
      }
    }

    // ---- (3) Ecrans « inchanges » : Chat/WhatsApp, Wochenplan, Abwesenheiten (etat de reference).
    const rAdmin = await profilWechseln(page, o, "Administrator");
    for (const [g, e] of [["KOMMUNIKATION", "WhatsApp"], ["KOMMUNIKATION", "Abwesenheiten"]]) {
      const nav = await naviZu(page, o, g, e);
      o.mesure(`s37_ecran_reference_${e}`, nav.ok);
      if (nav.ok) { await o.attendre(1200); const c = await corpsLire(page); o.mesure(`s37_ecran_reference_${e}_corps`, c.slice(0, 300)); }
    }
  },
};
