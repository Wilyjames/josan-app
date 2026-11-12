// ============================================================
//  RECON 2 — voie 3, lot S11-S15. Complement du premier recon :
//  Fuhrpark (Kfz-Kosten, TUV), Stammdaten (droits/retrait), Speicher
//  (Backup), et le bouton « Monat wieder oeffnen » sur Lohn-Monat
//  (LU SEULEMENT — jamais clique : 2026-09 est le mois REEL en cours,
//  le fermer/rouvrir pour de vrai casserait la paie reelle de
//  le propriétaire). N'ecrit rien de permanent.
// ============================================================
import { naviZu, assurerAdministrator } from "./_a9-navi.mjs";

export const probe = {
  nom: "s1x-voie3-recon2",
  braucht: "sitzung",
  origine: "voie3 · reconnaissance S11-S15 (complement)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(2500);
    const ok1 = await assurerAdministrator(page, o);
    o.ok(ok1, "Administrator accessible");

    // Fuhrpark > Kfz-Kosten
    const navKfz = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten");
    o.mesure("nav_kfz_kosten", navKfz);
    if (navKfz.ok) {
      await o.attendre(1000);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      o.mesure("kfz_kosten_titres", titres);
    }
    // Fuhrpark > TÜV & Wartung
    const navTuv = await naviZu(page, o, "FUHRPARK", "TÜV & Wartung");
    o.mesure("nav_tuv", navTuv);
    if (navTuv.ok) {
      await o.attendre(1000);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      o.mesure("tuv_titres", titres);
    }

    // Verwaltung > Stammdaten
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("nav_stammdaten", navStamm);
    if (navStamm.ok) {
      await o.attendre(1200);
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/entfernen|Recht|Rolle|löschen/i.test(t)).slice(0,30));
      o.mesure("stammdaten_boutons_rechte_entfernen", boutons);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      o.mesure("stammdaten_titres", titres);
    }

    // Verwaltung > Speicher
    const navSpeicher = await naviZu(page, o, "VERWALTUNG", "Speicher");
    o.mesure("nav_speicher", navSpeicher);
    if (navSpeicher.ok) {
      await o.attendre(1000);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/Backup|Sicherung|Wiederherstell/i.test(t)).slice(0,20));
      o.mesure("speicher_titres", titres);
      o.mesure("speicher_boutons_backup", boutons);
    }

    // Lohn-Monat (via VERWALTUNG > "Lohn (automatisch)" > segment Lohn-Monat)
    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.mesure("nav_lohn_automatisch", navLohn);
    if (navLohn.ok) {
      await o.attendre(1500);
      // segment est deja "Lohn-Monat" par defaut generalement -> chercher bouton fermer/rouvrir SANS CLIQUER
      const bodyTxt = await page.evaluate(() => document.body.innerText);
      o.mesure("lohn_monat_mentionne_wieder_oeffnen", /wieder\s*öffnen|wieder\s*oeffnen/i.test(bodyTxt));
      o.mesure("lohn_monat_mentionne_schliessen", /schließen|schliessen/i.test(bodyTxt));
      const boutonsProches = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/schließ|öffn|DATEV|Büro/i.test(t)).slice(0,20));
      o.mesure("lohn_monat_boutons", boutonsProches);
      await page.screenshot({ path: "v10-s1x-recon2-lohn-monat.jpeg", type: "jpeg", quality: 60 });
    }

    // Kraftstoff > Anfragen : chercher un moyen de creer une Anfrage (bureau)
    const navKr = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("nav_kraftstoff2", navKr);
    if (navKr.ok) {
      await o.attendre(1200);
      const boutonsAjout = await page.evaluate(() => [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/\+|neu|anlegen|erfassen/i.test(t)).slice(0,20));
      o.mesure("kraftstoff_boutons_ajout", boutonsAjout);
    }

    // Team > Mein Konto : chercher droits/role, et un eventuel Demo au niveau du compte (deja mesure false, on relit le texte complet)
    const navKonto = await naviZu(page, o, "TEAM", "Mein Konto");
    o.mesure("nav_mein_konto2", navKonto);
    if (navKonto.ok) {
      await o.attendre(1000);
      const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map(s=>s.innerText));
      o.mesure("mein_konto_titres", titres);
    }

    o.ok(true, "recon2 terminee");
  },
};
