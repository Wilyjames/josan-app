// ============================================================
//  05.09.2026 — S94 « Das gebaute Foto, die Platte voll, und die Blobs
//  zuerst » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5, MESUREUR voie 4).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le terrain exige
//  de prendre une photo, laisser vivre la maison, puis RESTAURER par-dessus
//  (avec une coupure de quota simulee au milieu). Restaurer une photo est,
//  par construction, une ECRITURE GLOBALE qui ecrase l'etat courant de la
//  base d'EXPLOITATION — interdite au mesureur (ecriture hors semis
//  prefixe) et interdite au cadre SCHIRM (meme doctrine que le Werksreset,
//  a9-r26-systemhealth-oeil.schirm.mjs), d'autant plus ICI que quatre
//  AUTRES voies de mesure sement et lisent EN CE MOMENT MEME sur la MEME
//  base : une restauration ecraserait leur sol sous elles. Le mecanisme
//  (blobs avant index, reprise apres coupure de quota, idempotence)
//  appartient a la couche machine, deja bancee (src/lib/__tests__/
//  backup.test.js, src/__tests__/interaktion.backup-portee.test.js).
//  L'ensemble reste donc SANS_MESURE ici.
//
//  CE QUI SE MESURE EN VRAI, SANS RIEN RESTAURER : les ecrans que le
//  terrain nomme existent et se rendent pour les bons roles — DiagnoseView
//  (master), le Postfach du chantier (verwaltung), sans y semer ni y
//  toucher.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s94-gebautes-foto-platte-voll",
  braucht: "sitzung",
  origine: "S94 — SZENARIEN-100-TERRAIN.md : Das gebaute Foto, die Platte voll, und die Blobs zuerst (voie 4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // Repli independant de la langue — voir s92-parallelmonde-besucher.schirm.mjs
    // (la tuile du master porte toujours la couronne 👑, le libelle textuel varie).
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    // Reglage de compte, pas de session — voir s92-parallelmonde-besucher.schirm.mjs.
    const langueRemise = await page.evaluate(() => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel || sel.value === "de") return sel ? "deja_de" : "select_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "remise_de";
    });
    o.mesure("s94_langue_remise_allemand", langueRemise);
    if (langueRemise === "remise_de") await o.attendre(1200);

    o.ok(await assurerAdministrator(page, o), "le role master est actif");

    const nav = await naviZu(page, o, "SYSTEM", "System-Health");
    o.mesure("s94_navigation_diagnose", nav);
    o.ok(nav.ok, `l'ecran « System-Health » (DiagnoseView, ou vit backupWiederherstellen) se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (nav.ok) {
      await o.attendre(1200);
      const dateAffichee = await page.evaluate(() => /erstelltAm|Backup erstellt am|Stand vom/i.test(document.body.innerText || ""));
      o.mesure("s94_lecture_date_photo_visible", dateAffichee);
      await page.screenshot({ path: "s94-01-diagnose.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

      // ---- Complement 05.09 (rendu voie 5) : « la photo de reference »
      // (08:05) — backupHerunterladen() est un GET pur (voir s93, meme
      // porte), le seul acte de la ligne Backup jouable ici SANS restaurer
      // (restaurer ecraserait la base d'EXPLOITATION partagee — geste
      // global INTERDIT, voir en-tete). On la joue reellement et on lit
      // le toast date.
      const toastAvant = await page.evaluate(() => {
        const ts = [...document.querySelectorAll(".toasts .toast")];
        return ts.length;
      });
      await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((e) => /Backup herunterladen/i.test(e.innerText || ""));
        if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
      });
      let toastDl = null;
      for (let i = 0; i < 20 && !toastDl; i++) {
        await o.attendre(500);
        toastDl = await page.evaluate(() => {
          const ts = [...document.querySelectorAll(".toasts .toast")];
          const d = ts[ts.length - 1];
          return d ? { texte: (d.innerText || "").trim(), classe: d.className } : null;
        });
      }
      // 05.09 (voie 1, passage de confirmation) : « LE TOAST N'EST PAS UNE
      // PREUVE : il s'eteint » (DiagnoseView.jsx l.427-436, note S100 du
      // meme jour, mesure « toast relu vide 1,8 s apres le clic ») — la
      // preuve DURABLE est la ligne de carte « 💾 Letztes Vollbackup
      // heruntergeladen », relue juste apres le geste. Meme durcissement
      // que s93-foto-demo-nie-ins-echte.schirm.mjs.
      let ligneDurable = null;
      for (let i = 0; i < 15 && !(ligneDurable && ligneDurable.trouve); i++) {
        await o.attendre(500);
        ligneDurable = await page.evaluate(() => {
          const el = [...document.querySelectorAll("span")].find((s) => /Letztes Vollbackup heruntergeladen/i.test(s.innerText || ""));
          return el ? { trouve: true, texte: (el.innerText || "").replace(/\s+/g, " ").trim() } : { trouve: false };
        });
      }
      o.mesure("s94_acte_photo_reference", { toastAvant, toastDl, ligneDurable });
      const preuveActePhoto = !!(toastDl && /Backup erstellt/i.test(toastDl.texte)) || !!(ligneDurable && ligneDurable.trouve && /Einträge/i.test(ligneDurable.texte) && !/Noch keines/i.test(ligneDurable.texte));
      o.ok(preuveActePhoto, `acte 08:05 — « photo de reference » (sammleBackup, GET pur, non destructeur) prise reellement : toast=${JSON.stringify(toastDl)} ; ligne durable de la carte (S100) = ${JSON.stringify(ligneDurable)}`);
    }

    // Le Baustellen-Postfach (verwaltung dans le terrain, App.jsx PLANUNG
    // group, entree "Baustellen-Postfach") — atteint par naviZu (groupe
    // D'ABORD, entree ENSUITE, verdict sur .on — jamais un click+lecture
    // synchrones qui devancerait le rendu React).
    const navPostfach = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.mesure("s94_navigation_postfach", navPostfach);
    o.ok(navPostfach.ok, `l'ecran « Baustellen-Postfach » (Dateien/Postfach — S94, verwaltung y depose ; ici lu cote master) se rend${navPostfach.ok ? "" : ` — ${navPostfach.grund || `actif : ${navPostfach.aktiv}`}`}`);
    if (navPostfach.ok) {
      await o.attendre(1200);
      const contenuReel = await page.evaluate(() => (document.body.innerText || "").includes("P-BST-HANAU") || (document.body.innerText || "").includes("Hanau"));
      o.mesure("s94_postfach_contient_troupe_S94", contenuReel);
      await page.screenshot({ path: "s94-02-postfach.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- Verlauf : la ligne de la photo de reference doit s'y lire —
    // meme porte que S93.
    const navVerlauf = await naviZu(page, o, "SYSTEM", "Verlauf (wer hat was getan)");
    o.mesure("s94_navigation_verlauf", navVerlauf);
    o.ok(navVerlauf.ok, `l'ecran « Verlauf » se rend pour master${navVerlauf.ok ? "" : ` — ${navVerlauf.grund || `actif : ${navVerlauf.aktiv}`}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const ligneBackup = await page.evaluate(() => /Backup|Sicherung/i.test(document.body.innerText || ""));
      o.ok(ligneBackup, `une ligne « Backup »/« Sicherung » est lisible dans Verlauf apres l'acte 08:05 (trouve : ${ligneBackup})`);
      await page.screenshot({ path: "s94-03-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- 05.09 (correcteur) : LA CELLULE « Abschluss » ETAIT RENDUE « ecran
    // non localise ». Elle EST localisable : le panneau MONATSABSCHLUSS vit au
    // BAS de l'ecran STEUERUNG > « Monat & Statistik » (App.jsx l.1594, entree
    // « monat » ; le composant est rendu sous `mode === "monat"`, l'onglet par
    // defaut, avec `nurZustand` — l'etat du mois et la porte de reouverture,
    // pas la cloture). Le rouge « ecran non localise » etait donc un FAUX
    // ROUGE de navigation, pas un ecran manquant : la sonde le nomme
    // desormais. La VALEUR attendue par S94 (08/2026 pose, 02.09 08:12) reste
    // hors de portee sans la restauration — geste global : on LIT l'etat rendu
    // et on le rapporte, on ne le juge pas.
    const navMonat = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.mesure("s94_navigation_monatsabschluss", navMonat);
    o.ok(navMonat.ok, `l'ecran « Monat & Statistik » (ou vit le panneau MONATSABSCHLUSS) se rend pour master${navMonat.ok ? "" : ` — ${navMonat.grund || `actif : ${navMonat.aktiv}`}`}`);
    if (navMonat.ok) {
      await o.attendre(1500);
      const abschluss = await page.evaluate(() => {
        const sec = [...document.querySelectorAll(".sec")]
          .find((s) => /MONATSABSCHLUSS/i.test(s.innerText || ""));
        if (!sec) return { gefunden: false };
        const t = (sec.innerText || "").replace(/\s+/g, " ").trim();
        return { gefunden: true, titel: t.slice(0, 120),
          geschlossen: /geschlossen/i.test(t), bereit: /bereit/i.test(t) };
      });
      o.mesure("s94_monatsabschluss_zustand", abschluss);
      o.ok(abschluss.gefunden, `le panneau MONATSABSCHLUSS est lisible sur « Monat & Statistik » (etat lu : ${JSON.stringify(abschluss)})`);
      await page.screenshot({ path: "s94-04-monatsabschluss.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
  },
};
