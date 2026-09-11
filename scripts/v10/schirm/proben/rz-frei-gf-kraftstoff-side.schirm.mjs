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

async function etatAnfrage(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".kf-item, .kf-lt-item, div")]
      .filter((e) => /Kein Schreibrecht „Kraftstoff“|✓ Annehmen/.test(e.innerText || "") && (e.innerText || "").length < 500);
    if (!cartes.length) return { trouve: false };
    const c = cartes[0];
    const verrou = /Kein Schreibrecht „Kraftstoff“/.test(c.innerText || "");
    const annehmenBtn = [...c.querySelectorAll("button")].some((b) => /^✓ Annehmen$/.test((b.innerText || "").trim()));
    return { trouve: true, verrou, annehmen_offert: annehmenBtn, extrait: n(c.innerText).slice(0, 200) };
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
    await warten(1500);
    const apresRetrait = await etatAnfrage(page);
    o.mesure("apres_retrait_sans_reload", apresRetrait);
    writeFileSync(join(DIR, "ks-apres-retrait.json"), JSON.stringify(apresRetrait));

    const vuGo2 = await attendreFichier(join(DIR, "go2"));
    o.mesure("vu_go2", vuGo2);
    await warten(1500);
    const apresRestauration = await etatAnfrage(page);
    o.mesure("apres_restauration_sans_reload", apresRestauration);
    writeFileSync(join(DIR, "ks-apres-restauration.json"), JSON.stringify(apresRestauration));

    await page.screenshot({ path: "v10-rz-frei-gf-ks-side-final.jpeg" });
    o.ok(true, "témoin kraftstoff terminé");
  },
};
