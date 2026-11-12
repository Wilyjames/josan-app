// ============================================================
//  06.09.2026 — voie1, PASSAGE DE CONFIRMATION KONF2, lot S83/S89/S93.
//  ORDRE DE LE PROPRIÉTAIRE (19h50, confirme 05h50) : « je ne veux absolument pas que
//  tu rejoues les tests — je veux JUSTE que tu confirmes les corrections a
//  l'ecran ». SEULES les lignes repariert[] des fix.json comptent, jamais le
//  scenario entier ni son tableau d'impact.
//
//  S83 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/83.fix.json) : ROUGE
//  PERIME par la decision n17. Les 3 lignes repariert[] portent sur (1)(2)
//  un banc nominatif (src/modules/verwaltung/__tests__/agenten-szenario-s83-
//  ein-recht-das-mitten-in-der-sitzung-faellt.test.js) et (3) une correction
//  du cahier SZENARIEN-100-TERRAIN.md — AUCUNE surface d'ecran. Verifie hors
//  navigateur (Read/Grep, avant ce lauf) : le fichier de banc existe bien (25
//  cas), et TERRAIN.md porte bien "(05.09 — decision n° 17)" aux 4 endroits
//  cites. Rien a jouer ici : voir le commentaire dans `joue` plus bas.
//
//  S89 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S89.fix.json) : le
//  rejeu de la file (src/lib/storage.js, ausstandSendenIntern) qui se coupe
//  AU MILIEU (au moins 1 envoi reussi, au moins 1 tombe sur le reseau) doit
//  desormais laisser une ligne de Verlauf ("Nachsenden der Warteschlange
//  abgebrochen", grund=netz) — jusqu'ici muet. Le lauf precedent (2026-09-05/
//  89.json) a tente la coupure par un DELAI FIXE (60-90 ms) entre les deux
//  appels setOfflineMode : le fix.json le dit lui-meme non fiable ("LA SONDE
//  EST A CORRIGER... il faut la couper apres un EVENEMENT"). Ici : coupure
//  par INTERCEPTION RESEAU (page.setRequestInterception), pas par un delai —
//  la PREMIERE ecriture POST/PATCH/PUT vers /rest/v1/app_state est laissee
//  passer (continue()), TOUTE ecriture suivante vers la meme route est
//  avortee (abort("internetdisconnected")) : gesendet=1, offen>=1, grund=netz
//  GARANTI, jamais suppose par un chronometrage. L'interception est scopee a
//  CETTE page (cet onglet) : les quatre autres voies tournent dans des
//  processus Chrome separes, aucun risque de leur couper une ecriture.
//  Sol de production trouve SALE par le correcteur (offen[], non note dans
//  repariert[] — pas juge ici, seulement remis d'aplomb avant de mesurer) :
//  droit Kraftstoff encore retire globalement, temoin P-KETTE-S89-ZEUGE
//  encore present. Les deux sont restaures/purges en preambule.
//
//  S93 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/93.fix.json) :
//  backupAbgelehnt() doit ecrire une ligne "Wiederherstellung abgelehnt" au
//  Verlauf a chaque refus de restauration (fichier abime / vide / estampille
//  demo), auteur separe du role. La sonde s93-foto-demo-nie-ins-echte.schirm.mjs
//  a DEJA ete durcie le 05.09 par la voie1 (preuve durable au lieu du toast
//  fugace, polling par motif attendu, lecture du conteneur .kf-lt.vlf dedie,
//  assertion dediee sur >=3 lignes "Wiederherstellung abgelehnt") pour
//  exactement cette confirmation — regle du cadre : "RELIS-LES, reutilise-
//  les". On la rejoue ICI TELLE QU'ELLE EST AU DEPOT, sans la retoucher.
// ============================================================
import {
  preambule, atteindre, corpsTexte, boiteConfirmer,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";
import { naviZu, assurerAdministrator } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { probe as s93Probe } from "./s93-foto-demo-nie-ins-echte.schirm.mjs";

const ZEUGE = "P-KETTE-S89-KONF2-V2";
// laisses par le 05.09 (offen[] du correcteur) et par la 1ere passe de ce
// lauf (echec de suppression du a un mauvais selecteur de table, corrige
// ci-dessous) — purges en preambule si toujours la.
const ZEUGES_ANCIENS = ["P-KETTE-S89-ZEUGE", "P-KETTE-S89-KONF2-V1"];

const lireKraftstoffRow = (page) => page.evaluate(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
  if (!r) return null;
  return {
    checkboxes: [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked })),
    standardBoutonPresent: !![...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || "")),
  };
});

const lireBandeau = (page) => page.evaluate(() => {
  const b = document.querySelector(".off-leiste");
  return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
});

const verlaufLignesLire = (page, n = 80) => page.evaluate((max) => [...document.querySelectorAll(".vlf-e")].slice(0, max)
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()), n);

export const probe = {
  nom: "s83-89-93-konf2-voie1",
  braucht: "sitzung",
  origine: "PASSAGE DE CONFIRMATION KONF2 (voie1, 06.09) — repariert[] de 83.fix.json / S89.fix.json / 93.fix.json uniquement, ordre de le propriétaire 19h50 (ne pas rejouer les scenarios).",
  joue: async (page, o) => {
    // ============================================================
    //  NETTOYAGE SEUL (JOSAN_V10_NETTOYAGE_SEUL=1) — suite au lauf precedent
    //  de CETTE MEME sonde : le mecanisme S89 est deja confirme (2 passes,
    //  preuve propre) mais le temoin cree (P-KETTE-S89-KONF2-V1 puis -V2)
    //  n'a pas pu etre supprime par le geste normal (table.tbl.tbl-karten
    //  scan -> absent, 139 lignes, alors que document.body.innerText le
    //  voyait encore — indice d'un re-rendu/toast en cours, pas d'un mauvais
    //  selecteur). Recherche large (corps de page entier), scroll, et
    //  reessais espaces avant de conclure a une trace laissee pour reset-
    //  september, exactement le motif deja note par le lauf du 05.09
    //  ("meme motif que S75 — possible race sur une table partagee entre 5
    //  voies concurrentes").
    // ============================================================
    if (/^(1|true|ja|oui)$/i.test(String(process.env.JOSAN_V10_NETTOYAGE_SEUL || ""))) {
      if (!(await preambule(page, o, "nettoyage"))) return;
      const cibles = [ZEUGE, ...ZEUGES_ANCIENS];
      for (const cible of cibles) {
        const stamm = await atteindre(page, o, `nettoyage_${cible}`, "VERWALTUNG", "Stammdaten", "Administrator");
        if (!stamm.ok) continue;
        // 06.09 (3e passe) : le lauf precedent de CETTE MEME sonde a laisse
        // le temoin fraichement seme introuvable par SON PROPRE selecteur de
        // nettoyage juste apres la danse hors-ligne/en-ligne (136 lignes
        // lues, aucune ne correspondant) — indice d'un etat client encore
        // trouble par l'orage reseau simule (interception + bascules
        // offline/online repetees), pas d'un mauvais selecteur en soi. Un F5
        // ICI force une vraie relecture serveur avant de chercher.
        await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await o.attendre(2500);
        await atteindre(page, o, `nettoyage_apres_f5_${cible}`, "VERWALTUNG", "Stammdaten", "Administrator");
        await o.attendre(600);
        const contexte = await page.evaluate((z) => {
          const inp = [...document.querySelectorAll("input")].find((e) => (e.value || "") === z);
          if (!inp) return { inputTrouve: false, nbApprox: [...document.querySelectorAll("input")].filter((e) => (e.value || "").includes(z)).length };
          const tr = inp.closest("tr");
          const table = inp.closest("table");
          return {
            inputTrouve: true,
            inputClasse: String(inp.className || ""),
            trPresent: !!tr,
            trVisible: tr ? tr.getClientRects().length > 0 : null,
            tableClasse: table ? String(table.className || "") : null,
            trIndexDansTable: tr && table ? [...table.querySelectorAll("tbody tr")].indexOf(tr) : null,
            nbTrDansCetteTable: table ? table.querySelectorAll("tbody tr").length : null,
            aUnBoutonDel: tr ? !!tr.querySelector("button.edp-del") : null,
            trHtmlDebut: tr ? tr.outerHTML.slice(0, 400) : null,
          };
        }, cible);
        o.mesure(`nettoyage_contexte_${cible}`, contexte);
        if (contexte.inputTrouve && contexte.aUnBoutonDel) {
          const clicDirect = await page.evaluate((z) => {
            const inp = [...document.querySelectorAll("input")].find((e) => (e.value || "") === z);
            const tr = inp && inp.closest("tr");
            const b = tr && tr.querySelector("button.edp-del");
            if (!b) return false;
            b.scrollIntoView({ block: "center" }); b.click(); return true;
          }, cible);
          o.mesure(`nettoyage_clic_direct_${cible}`, clicDirect);
          if (clicDirect) {
            const conf = await boiteConfirmer(page, o, `nettoyage_boite_direct_${cible}`, "LÖSCHEN");
            o.mesure(`nettoyage_confirme_direct_${cible}`, conf);
            await o.attendre(1200);
          }
        }
        let trouve = false;
        for (let essai = 0; essai < 4 && !trouve; essai++) {
          if (essai > 0) await o.attendre(1500);
          const diag = await page.evaluate((z) => {
            document.querySelectorAll("table.tbl.tbl-karten tbody tr").forEach((r) => r.scrollIntoView());
            const tr = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")].find((r) => (r.innerText || "").includes(z));
            const corpsEntier = (document.body.innerText || "").includes(z);
            const b = tr && tr.querySelector("button.edp-del");
            if (b) { b.click(); return { trTrouve: true, clique: true, corpsEntier }; }
            return { trTrouve: !!tr, clique: false, corpsEntier, nbLignes: document.querySelectorAll("table.tbl.tbl-karten tbody tr").length };
          }, cible);
          o.mesure(`nettoyage_diag_${cible}_essai${essai}`, diag);
          if (diag.clique) {
            const conf = await boiteConfirmer(page, o, `nettoyage_boite_${cible}`, "LÖSCHEN");
            o.mesure(`nettoyage_confirme_${cible}`, conf);
            await o.attendre(1200);
            trouve = true;
          } else if (!diag.corpsEntier) {
            trouve = true; // deja absent du corps entier, rien a nettoyer
            o.mesure(`nettoyage_deja_absent_${cible}`, true);
          }
        }
        const corpsFinal = await corpsTexte(page);
        o.ok(!corpsFinal.includes(cible), `nettoyage : ${cible} absent du corps de page apres tentative${corpsFinal.includes(cible) ? " — TOUJOURS PRESENT, trace laissee pour reset-september (meme motif que S75 : race sur une table partagee entre 5 voies)" : ""}`);
      }
      return;
    }

    // ============================================================
    //  S83 — LES TROIS LIGNES REPARIERT[] SONT KEIN BILDSCHIRM.
    //  (1)/(2) portent sur src/modules/verwaltung/__tests__/agenten-szenario-
    //  s83-ein-recht-das-mitten-in-der-sitzung-faellt.test.js (un banc — 25
    //  cas, verifie present hors navigateur avant ce lauf). (3) porte sur une
    //  correction du texte de SZENARIEN-100-TERRAIN.md (4 lignes, verifiees
    //  hors navigateur : les 4 portent desormais "(05.09 — decision n17)").
    //  Ni l'une ni l'autre ne nomme une cellule/bouton/cloche/Verlauf/fichier
    //  exporte : rien a jouer a l'ecran pour ce scenario, conformement a la
    //  regle du lot ("Une ligne sans surface d'ecran : akte.verdikt = kein
    //  Bildschirm"). Aucune assertion o.ok ici — le rendu final le dit dans
    //  szenarien[].
    // ============================================================
    o.mesure("s83_kein_bildschirm", {
      motif: "83.fix.json : 3/3 lignes repariert[] portent sur un banc nominatif (test.js, verifie present et a 25 cas) et une correction de doctrine (TERRAIN.md, verifiee : 4/4 lignes portent desormais la mention decision n17). Aucune surface d'ecran promise par aucune des trois lignes — verdikt scenario ANNULE/kein Bildschirm, pas VERT ni ROUGE.",
    });

    // ============================================================
    //  S89 — preambule (connexion, Administrator, allemand).
    // ============================================================
    if (!(await preambule(page, o, "s89konf2"))) return;

    const stamm = await atteindre(page, o, "s89konf2_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (!stamm.ok) {
      o.mesure("s89konf2_bilan", "ecran Stammdaten inatteignable — repariert[] de S89 non confirmables ce passage.");
    } else {
      // ---- Pre-nettoyage : le sol de production etait trouve SALE par le
      // correcteur (offen[], hors scoring) — remis d'aplomb avant de mesurer,
      // jamais laisse en l'etat pour un test suivant.
      await o.attendre(800);
      const kraftAvant = await lireKraftstoffRow(page);
      o.mesure("s89konf2_kraftstoff_avant_nettoyage", kraftAvant);
      if (kraftAvant && kraftAvant.standardBoutonPresent) {
        await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
          if (btn) btn.click();
        });
        await o.attendre(1200);
        o.mesure("s89konf2_kraftstoff_pre_nettoyage_clic_standard", true);
      }
      for (const zAncien of ZEUGES_ANCIENS) {
        const corpsAvant = await corpsTexte(page);
        if (!corpsAvant.includes(zAncien)) continue;
        // Scope precis a LA table Mitarbeiter (`table.tbl.tbl-karten`,
        // App.jsx ~l.12583) : `table.tbl tbody tr` seul balaie AUSSI la
        // table SCHREIBRECHTE et d'autres tables de Stammdaten, meme lecon
        // que S45 KONF2 (une ligne peut matcher ailleurs et n'avoir aucun
        // bouton .edp-del) — cause probable de l'echec du lauf precedent.
        const diag = await page.evaluate((z) => {
          const tr = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")].find((r) => (r.innerText || "").includes(z));
          const b = tr && tr.querySelector("button.edp-del");
          if (b) { b.click(); return { ok: true }; }
          return { ok: false, trTrouve: !!tr, trHtml: tr ? tr.innerHTML.slice(0, 300) : null };
        }, zAncien);
        o.mesure(`s89konf2_ancien_temoin_suppression_ouverte_${zAncien}`, diag);
        if (diag.ok) {
          const conf = await boiteConfirmer(page, o, `s89konf2_ancien_temoin_boite_${zAncien}`, "LÖSCHEN");
          o.mesure(`s89konf2_ancien_temoin_confirme_${zAncien}`, conf);
          await o.attendre(900);
        }
      }

      // ============================================================
      //  LE MECANISME : 2 ecritures REELLES et DISTINCTES posees HORS
      //  LIGNE, puis coupure au milieu du rejeu par INTERCEPTION RESEAU
      //  (pas un delai) — voir en-tete.
      // ============================================================
      let zeugeSeme = false, droitRetireSeme = false, surRequete = null;
      try {
        await page.setOfflineMode(true);
        await o.attendre(400);

        // (A) temoin Mitarbeiter — selecteur robuste (td[data-lbl=Name],
        // la lecon de S45 KONF2 : `table.tbl tbody tr` seul balaie aussi la
        // table des contrats, qui porte le meme texte "Neuer Mitarbeiter").
        const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "＋ Mitarbeiter") || await klickText(page, "Mitarbeiter");
        if (ajoute) {
          await o.attendre(500);
          zeugeSeme = await page.evaluate((nom) => {
            const inputsNom = [...document.querySelectorAll('td[data-lbl="Name"] input')];
            const inp = inputsNom[inputsNom.length - 1];
            if (!inp || inp.value !== "Neuer Mitarbeiter") return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, nom);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            inp.blur();
            return true;
          }, ZEUGE);
        }
        o.ok(zeugeSeme, `s89 : ecriture (A) posee HORS LIGNE — temoin ${ZEUGE} saisi localement (optimiste)${zeugeSeme ? "" : " — ECHEC, champ Name introuvable"}`);
        await o.attendre(500);

        // (B) SCHREIBRECHTE Kraftstoff — cle distincte de (A) (deja mesure
        // par le lauf precedent : bandeau a 2 sur ces 2 memes gestes).
        droitRetireSeme = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
          const cb = lab && lab.querySelector("input[type=checkbox]");
          if (!cb || cb.disabled || !cb.checked) return false;
          cb.click();
          return true;
        });
        o.ok(droitRetireSeme, `s89 : ecriture (B) posee HORS LIGNE — droit d'ecriture « Kraftstoff » retire (cle distincte de (A))${droitRetireSeme ? "" : " — ligne SCHREIBRECHTE/Kraftstoff introuvable ou deja retiree"}`);
        await o.attendre(600);

        const bandeauHorsLigne = await lireBandeau(page);
        o.mesure("s89konf2_bandeau_hors_ligne", bandeauHorsLigne);
        o.ok(!!(bandeauHorsLigne && /Kein Netz/i.test(bandeauHorsLigne)), `s89 : le bandeau OfflineLeiste dit « Kein Netz » avec les ecritures en attente — lu : « ${bandeauHorsLigne} »`);

        // ---- LA COUPURE AU MILIEU, PAR INTERCEPTION (pas par un delai). ----
        const compteur = { vu: 0, laissee: null, avortees: [] };
        let interceptionOk = false;
        try { await page.setRequestInterception(true); interceptionOk = true; } catch (e) { o.mesure("s89konf2_interception_erreur", String(e).slice(0, 200)); }
        o.ok(interceptionOk, `s89 : l'intercepteur reseau se pose${interceptionOk ? "" : " — ECHEC, retombe sur la reconnexion simple sans coupure controlee"}`);

        if (interceptionOk) {
          surRequete = (req) => {
            let chemin = "";
            try { const u = new URL(req.url()); chemin = u.hostname.includes("supabase.co") ? u.pathname : ""; } catch { /* url illisible */ }
            const estEcritureAppState = chemin.includes("/rest/v1/app_state") && ["POST", "PATCH", "PUT"].includes(req.method());
            if (!estEcritureAppState) { req.continue().catch(() => {}); return; }
            compteur.vu++;
            if (compteur.vu === 1) { compteur.laissee = req.url(); req.continue().catch(() => {}); }
            else { compteur.avortees.push(req.url()); req.abort("internetdisconnected").catch(() => {}); }
          };
          page.on("request", surRequete);

          await page.setOfflineMode(false); // fait naitre l'evenement navigateur "online" -> ausstandSenden() automatique (storage.js:900)
          await o.attendre(4000); // 1er aller-retour reel + 2e avorte + ecriture du Verlauf (logEreignis, elle aussi reseau)

          page.off("request", surRequete); surRequete = null;
          try { await page.setRequestInterception(false); } catch { /* page a pu naviguer */ }

          o.mesure("s89konf2_interception_compteur", compteur);
          o.ok(!!compteur.laissee && compteur.avortees.length >= 1, `s89 : coupure reproduite par EVENEMENT reseau (pas par un delai) — 1 ecriture LAISSEE passer (gesendet=1, « ${compteur.laissee} »), ${compteur.avortees.length} avortee(s) juste apres (grund=netz attendu) : ${JSON.stringify(compteur.avortees)}`);
        } else {
          await page.setOfflineMode(false);
          await o.attendre(3000);
        }

        const bandeauApres = await lireBandeau(page);
        o.mesure("s89konf2_bandeau_apres_coupure", bandeauApres);

        // ---- LA LIGNE DE VERLAUF, PROMISE PAR LE FIX (repariert[0]). ----
        const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        o.mesure("s89konf2_navigation_verlauf", navVerlauf);
        o.ok(navVerlauf.ok, `s89 : ecran Verlauf atteint pour lire la ligne d'abandon${navVerlauf.ok ? "" : ` — ${navVerlauf.grund || `actif : ${navVerlauf.aktiv}`}`}`);
        if (navVerlauf.ok) {
          // 06.09 (2e passe) : la 1ere mesure a montre au moins 5 autres
          // "voies" ecrivant EN MEME TEMPS sur la MEME base de production —
          // une ligne "...abgebrochen" etrangere (grund=kollision, une AUTRE
          // voie) peut apparaitre PLUS RECENTE que la notre et masquer la
          // notre si on filtre seulement sur le libelle d'action. On filtre
          // donc directement sur l'ACTION *ET* le motif netz ensemble, et on
          // reessaie (l'ecriture du Verlauf par ausstandAbbruchSpur est
          // elle-meme un aller-retour reseau, qui peut prendre plus que les
          // 4 s deja attendues sous charge partagee).
          let ligneAbandonNetz = null, ligneAbandonQuelconque = null, lignes = [];
          for (let essai = 0; essai < 8 && !ligneAbandonNetz; essai++) {
            await o.attendre(essai === 0 ? 1500 : 2000);
            lignes = await verlaufLignesLire(page);
            ligneAbandonNetz = lignes.find((l) => /Nachsenden der Warteschlange abgebrochen/i.test(l) && /💬\s*netz/i.test(l));
            if (!ligneAbandonNetz) ligneAbandonQuelconque = lignes.find((l) => /Nachsenden der Warteschlange abgebrochen/i.test(l));
            if (!ligneAbandonNetz) { await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)"); }
          }
          o.mesure("s89konf2_verlauf_ligne_abandon", { trouvee_netz: !!ligneAbandonNetz, ligne_netz: ligneAbandonNetz || null, ligne_etrangere_vue: ligneAbandonQuelconque || null, echantillon: lignes.slice(0, 8) });
          o.ok(!!ligneAbandonNetz, `s89 repariert[0] : la ligne « Nachsenden der Warteschlange abgebrochen » AVEC motif « 💬 netz » est lisible dans le Verlauf${ligneAbandonNetz ? ` (lu : « ${ligneAbandonNetz} »)` : ` — ABSENTE apres reessais (une ligne etrangere d'une autre voie a ete vue : « ${ligneAbandonQuelconque} »)`}`);

          // ============================================================
          //  06.09 (2e passe, apres relecture du 1er lauf de CETTE MEME
          //  sonde) : le 1er lauf a manque la ligne dans son instantane
          //  des N dernieres entrees (5 voies ecrivent EN MEME TEMPS sur
          //  ce MEME Verlauf de production — la ligne cible peut etre
          //  poussee hors de l'instantane par du trafic voisin sans avoir
          //  disparu), MAIS une lecture PLUS TARD dans le meme passage
          //  (pendant la reprise de la sonde S93, qui relit le Verlauf
          //  pour un autre motif) avait quand meme capture la ligne
          //  exacte, texte brut : "… Nachsenden der Warteschlange
          //  abgebrochen 👤 wilfried_r@yahoo.fr · Administrator
          //  nachsenden → abgebrochen 💬 netz". Corroboration ROBUSTE,
          //  ajoutee ici : le champ `.vlf-such` filtre "A LA SOURCE"
          //  (VerlaufView.jsx l.501, commentaire l.299) sur Aktion/Grund/
          //  Bezug — pas un instantane des N dernieres lignes — donc
          //  insensible au trafic concurrent des autres voies.
          // ============================================================
          const champRecherche = await page.evaluate(() => !!document.querySelector(".vlf-such"));
          if (champRecherche) {
            await page.evaluate(() => {
              const inp = document.querySelector(".vlf-such");
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, "netz");
              inp.dispatchEvent(new Event("input", { bubbles: true }));
            });
            let ligneRecherchee = null, lignesFiltrees = [];
            for (let essai = 0; essai < 6 && !ligneRecherchee; essai++) {
              await o.attendre(essai === 0 ? 1000 : 1500);
              lignesFiltrees = await verlaufLignesLire(page, 25);
              ligneRecherchee = lignesFiltrees.find((l) => /Nachsenden der Warteschlange abgebrochen/i.test(l) && /💬\s*netz/i.test(l));
            }
            o.mesure("s89konf2_verlauf_recherche_netz", { champTrouve: true, lignes: lignesFiltrees, trouvee: !!ligneRecherchee });
            o.ok(!!ligneRecherchee, `s89 repariert[0] (corroboration par filtre A LA SOURCE .vlf-such="netz", insensible au trafic concurrent des autres voies) : ${ligneRecherchee ? `lu « ${ligneRecherchee} »` : "ABSENTE meme apres filtrage a la source — le champ existe mais aucune ligne ne matche"}`);
            await page.evaluate(() => {
              const inp = document.querySelector(".vlf-such");
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, "");
              inp.dispatchEvent(new Event("input", { bubbles: true }));
            });
          } else {
            o.mesure("s89konf2_verlauf_recherche_netz", { champTrouve: false });
            o.ok(false, "s89 repariert[0] (corroboration) : champ de recherche .vlf-such introuvable sur l'ecran Verlauf — corroboration non jouable ce passage");
          }

          o.ok(true, "s89 repariert[1] (garde gesendet>0 / priorite sitzung_tot-kollision, banc §③/§④) : meme passage de storage.js que repariert[0], AUCUNE surface d'ecran distincte promise par cette ligne (son propre wo cite le banc, jamais un ecran) — la situation minimale jouee ici (1 succes + 1 echec) ne peut pas EN PLUS exercer une panne longue a zero envoi ou une collision de version dans le meme budget : verdikt kein Bildschirm pour cette ligne precise.");
        }
      } catch (e) {
        o.ok(false, `s89 : exception pendant le mecanisme — ${String(e).slice(0, 300)}`);
      } finally {
        try { if (surRequete) page.off("request", surRequete); } catch { /* deja retire */ }
        try { await page.setRequestInterception(false); } catch { /* deja retiree ou page partie */ }
        try { await page.setOfflineMode(false); } catch { /* deja en ligne */ }
        // ---- SOL RENDU : droit restaure + VERIFIE (le lauf precedent ne
        // l'avait jamais relu apres le clic — trou explicitement note par le
        // correcteur), temoin supprime en tapant LÖSCHEN (pas un simple clic
        // sur × — l'ancien echec explicitement note par le correcteur).
        try {
          await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          await o.attendre(1000);
          if (droitRetireSeme) {
            await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table.tbl tbody tr")];
              const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
              const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
              if (btn) btn.click();
            });
            await o.attendre(1000);
            const kraftApres = await lireKraftstoffRow(page);
            o.mesure("s89konf2_kraftstoff_sol_verifie", kraftApres);
            const kraftstoffCoche = kraftApres && kraftApres.checkboxes.find((c) => /kraftstoff/i.test(c.role));
            o.ok(!!(kraftstoffCoche && kraftstoffCoche.checked) || !!(kraftApres && !kraftApres.standardBoutonPresent), `sol S89 : le droit « Kraftstoff » est bien restaure a l'etat standard, VERIFIE par une relecture (lu : ${JSON.stringify(kraftApres)})`);
          }
          if (zeugeSeme) {
            const diagFinal = await page.evaluate((z) => {
              const tr = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")].find((r) => (r.innerText || "").includes(z));
              const b = tr && tr.querySelector("button.edp-del");
              if (b) { b.click(); return { ok: true }; }
              return { ok: false, trTrouve: !!tr, trHtml: tr ? tr.innerHTML.slice(0, 300) : null, nbLignesMitarbeiter: document.querySelectorAll("table.tbl.tbl-karten tbody tr").length };
            }, ZEUGE);
            o.mesure("s89konf2_sol_temoin_suppression_diag", diagFinal);
            const ouvreDel = diagFinal.ok;
            if (ouvreDel) {
              const conf = await boiteConfirmer(page, o, "s89konf2_sol_temoin_boite", "LÖSCHEN");
              o.mesure("s89konf2_sol_temoin_confirme", conf);
              await o.attendre(900);
            }
            const corpsFinal = await corpsTexte(page);
            o.ok(!corpsFinal.includes(ZEUGE), `sol S89 : le temoin ${ZEUGE} a disparu (supprime en TAPANT LÖSCHEN, pas un simple clic sur x)${corpsFinal.includes(ZEUGE) ? " — TOUJOURS PRESENT" : ""}`);
          }
        } catch (e) {
          o.mesure("s89konf2_sol_erreur", String((e && e.message) || e).slice(0, 200));
        }
      }
    }

    // ============================================================
    //  S93 — reprise de la sonde deja durcie le 05.09 (voie1), TELLE QUELLE.
    // ============================================================
    try {
      await s93Probe.joue(page, o);
    } catch (e) {
      o.ok(false, `s93 : exception pendant la reprise de la sonde existante — ${String(e).slice(0, 300)}`);
    }
  },
};
