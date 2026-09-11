// ============================================================
//  VT2609 · sonde MANUELLE, CÔTÉ KRAFTSTOFF (11.09.2026) — le second témoin du
//  geste GF « droit kraftstoff retiré en session vivante » (2026-09-29).
//  Reste sur l'écran Kraftstoff SANS RECHARGER pendant que le profil chefin
//  (autre sonde, autre profil Chrome) retire puis restaure le droit d'écrire
//  dans « Kraftstoff » (Stammdaten > SCHREIBRECHTE). Ne clique JAMAIS
//  Annehmen/Ablehnen — l'observable est la présence du chip
//  « 🔒 Kein Schreibrecht „Kraftstoff“ » OU du bouton « ✓ Annehmen »
//  (LeitstandAnfragen.jsx, ligne ~331 : la porte S71, déjà câblée).
//  Rendez-vous par fichiers dans le dossier passé par JOSAN_HANDSHAKE_DIR.
// ============================================================
import { existsSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const DIR = process.env.JOSAN_HANDSHAKE_DIR;

async function attendreFichier(chemin, maxMs = 45000) {
  const fin = Date.now() + maxMs;
  while (Date.now() < fin) {
    if (existsSync(chemin)) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

/** Lecture PAGE ENTIÈRE (jamais une carte isolée par un sélecteur générique
 *  `div`, fragile si le DOM se réorganise pendant l'essai) : compte les
 *  boutons « ✓ Annehmen » exacts et les chips de verrou « Kein Schreibrecht
 *  „Kraftstoff“ » — LeitstandAnfragen.jsx l.331/339, la porte S71. */
async function etatAnfrage(page) {
  return page.evaluate(() => {
    const boutonsAnnehmen = [...document.querySelectorAll("button")]
      .filter((b) => /^✓\s*Annehmen$/.test((b.innerText || "").trim()) && b.getBoundingClientRect().width > 0).length;
    const verrousLus = (document.body.innerText.match(/Kein Schreibrecht „Kraftstoff“/g) || []).length;
    const offenLus = (document.body.innerText.match(/EINGEREICHT/g) || []).length;
    return { trouve: offenLus > 0, verrou: verrousLus > 0, annehmen_offert: boutonsAnnehmen > 0, boutonsAnnehmen, verrousLus, offenLus };
  });
}

export const probe = {
  nom: "rz-frei-gf-kraftstoff-side",
  braucht: "sitzung",
  joue: async (page, o) => {
    if (!DIR) { o.ok(false, "JOSAN_HANDSHAKE_DIR manquant"); return; }
    mkdirSync(DIR, { recursive: true });
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session kraftstoff connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { writeFileSync(join(DIR, "erreur.json"), JSON.stringify({ grund: maison.grund })); return; }
    const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(nav.ok, "écran Kraftstoff atteint");
    if (!nav.ok) { writeFileSync(join(DIR, "erreur.json"), JSON.stringify({ grund: nav.grund })); return; }
    await warten(1200);

    const avant = await etatAnfrage(page);
    o.mesure("avant", avant);
    writeFileSync(join(DIR, "ks-pret.json"), JSON.stringify(avant));

    const vuGo1 = await attendreFichier(join(DIR, "go1"));
    o.mesure("vu_go1", vuGo1);
    // SANS RECHARGER : on relit la MÊME page, exactement comme elle est.
    await warten(3000);
    const apresRetrait = await etatAnfrage(page);
    o.mesure("apres_retrait_sans_reload", apresRetrait);
    writeFileSync(join(DIR, "ks-apres-retrait.json"), JSON.stringify(apresRetrait));

    const vuGo2 = await attendreFichier(join(DIR, "go2"));
    o.mesure("vu_go2", vuGo2);
    await warten(3000);
    const apresRestauration = await etatAnfrage(page);
    o.mesure("apres_restauration_sans_reload", apresRestauration);
    writeFileSync(join(DIR, "ks-apres-restauration.json"), JSON.stringify(apresRestauration));

    await page.screenshot({ path: "v10-rz-frei-gf-ks-side-final.jpeg" });
    o.ok(true, "témoin kraftstoff terminé");
  },
};
