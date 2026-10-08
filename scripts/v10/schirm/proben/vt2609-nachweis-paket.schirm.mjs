// ============================================================
//  VT2609 · LAUF 3 · NACHWEIS-PAKET (Datencenter) — vollständig, sans lacune.
//  (Concept §5 « datencenter-nachweis-paket », §7 tableau ligne « Nachweis-
//  Paket », §9 phase 0 point 1 : « Nachweis-Paket (30 Nachweise, delta 0) ».)
//
//  CE QUE CETTE SONDE PEUT ET NE PEUT PAS JUGER. Le Nachweis-Paket
//  (DatencenterNachweisPaket.jsx) emballe les documents d'UN Kasten (une
//  semaine de plan), avec sa couverture et son manifeste — ce n'est pas le
//  même compte que l'oracle `nachweis` (30 Stundenzettel = 15 hommes × 2
//  mois, nachweisReihe/Lohn-Monat). Cette sonde vérifie donc, par Kasten de
//  la fenêtre, que le paquet s'affiche « vollständig » et sans Lücken ; elle
//  ne recompte pas les 30 documents du mois ici (ceux-là sont jugés par
//  vt2609-nachweis-oracle, déjà au lot). « Même nombre partout » (concept
//  §7) est respecté en gardant les deux lecteurs séparés plutôt qu'en
//  fusionnant deux comptages différents sous un seul chiffre.
//
//  ATTENTION : « Nachweis-Paket vorbereiten » déclenche un téléchargement
//  local (nachweisPaketHerunterladen) — aucune écriture serveur, mais un
//  fichier tombe dans le dossier de téléchargement du profil Chrome.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";

export const probe = {
  nom: "vt2609-nachweis-paket",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · DatencenterNachweisPaket.jsx (manifest.vollstaendig, deckung) — concept §5, §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.ok(nav.ok, `écran Datencenter atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);
    const presente = await page.evaluate(() => !!document.querySelector('[data-anker="datencenter.nachweis-paket"]'));
    o.ok(presente, "le panneau Nachweis-Paket (datencenter.nachweis-paket) est rendu");
    if (!presente) return;
    const kaesten = await page.evaluate(() => {
      const sel = document.querySelector('[data-anker="datencenter.nachweis-paket.kasten"]');
      if (!sel) return [];
      return [...sel.options].filter((o) => o.value).map((o) => ({ valeur: o.value, texte: o.textContent }));
    });
    o.mesure("kaesten_offerts", kaesten);
    o.ok(kaesten.length > 0, `au moins un Kasten est offert au choix (lu ${kaesten.length})`);
    if (!kaesten.length) return;
    // Un seul Kasten de la fenêtre suffit à prouver le mécanisme : chaque
    // Kasten supplémentaire répète le même geste, et le concept (§10 point 2)
    // demande d'économiser la régression — « chaque fonction se prouve une
    // fois, à l'étage qui lui convient ».
    const k = kaesten[0];
    const choisi = await page.evaluate((v) => {
      const sel = document.querySelector('[data-anker="datencenter.nachweis-paket.kasten"]');
      const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      set.call(sel, v); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return sel.value === v;
    }, k.valeur);
    o.ok(choisi, `le Kasten « ${k.texte} » est sélectionné`);
    const dates = await page.evaluate(() => {
      const von = document.querySelector('[data-anker="datencenter.nachweis-paket.von"] input');
      const bis = document.querySelector('[data-anker="datencenter.nachweis-paket.bis"] input');
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      // Une semaine pleine : le préremplissage du champ suffit la plupart du
      // temps (DatumFeld part souvent d'une valeur par défaut) ; on force
      // sinon une fenêtre large couvrant tout le lauf, jamais inventée :
      // les deux bornes du monde (concept §3).
      if (von && !von.value) { set.call(von, "2026-11-26"); von.dispatchEvent(new Event("change", { bubbles: true })); }
      if (bis && !bis.value) { set.call(bis, "2026-12-09"); bis.dispatchEvent(new Event("change", { bubbles: true })); }
      return { von: von && von.value, bis: bis && bis.value };
    });
    o.mesure("zeitraum", dates);
    const prepare = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="datencenter.nachweis-paket.vorbereiten"]');
      if (!b || b.disabled) return false;
      b.click();
      return true;
    });
    o.ok(prepare, "« Nachweis-Paket vorbereiten » est cliquable et cliqué");
    if (!prepare) return;
    await o.attendre(2500);
    const resultat = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const stand = document.querySelector('[data-anker="datencenter.nachweis-paket.stand"]');
      if (!stand) return null;
      const vollstaendig = /vollständig/.test(n(stand.innerText)) && !/nicht vollständig/.test(n(stand.innerText));
      const offen = document.querySelector('[data-anker="datencenter.nachweis-paket.offen"]');
      return { texte: n(stand.innerText), vollstaendig, lignesOuvertes: offen ? offen.querySelectorAll("li").length : 0 };
    });
    o.mesure("resultat", resultat);
    o.ok(!!resultat, "le manifeste du paquet (datencenter.nachweis-paket.stand) s'affiche après préparation");
    if (resultat) {
      o.ok(resultat.vollstaendig, `le paquet du Kasten « ${k.texte} » est « vollständig » — lu « ${resultat.texte} »`);
      o.ok(resultat.lignesOuvertes === 0, `aucune ligne de lacune (datencenter.nachweis-paket.offen) — lu ${resultat.lignesOuvertes}`);
    }
  },
};
