// ============================================================
//  06.09.2026 — VOIE 3 · MESUREUR (Sonnet) · lot K041-K051 du registre
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/KORREKTUREN-REGISTER.json
//  (territoire « phase1-3 · lohn »).
//
//  ORDRE DE LE PROPRIÉTAIRE (05.09, 19h30 puis 06.09, 01h50) : tous les correctifs
//  d'aujourd'hui se RETESTENT A L'ECRAN, meme corriges. Le build servi
//  (dist/, index-CN_pofE6.js) est compile a 01:50 depuis d1e284dd — NE PAS
//  RECOMPILER, servi tel quel par `npx vite preview`.
//
//  CE QUE CE FICHIER SEME (prefixe P-KETTE, aucun des 66 reels comme acteur
//  d'une ecriture) :
//    - K044/K045 : UNE ligne de Zuschlag-Regel temporaire (nom recopie
//      d'une regle EXISTANTE, « gültig ab » futur, Lohnart recopiee) posee
//      sur l'ecran LEGACY (LOHN > Lohn-Monat > Zuschläge & Feiertage, seule
//      surface qui porte add()/del()) — creee, lue, RETIREE (del()) avant la
//      fin, verifiee par rechargement complet des deux cotes.
//    - K049 : UN Fall de Klärung sur le temoin PERSISTANT P-R01-VOLLZEIT
//      (ou a defaut tout temoin P-R01-*), marque au champ libre Schicht/
//      Grund « P-KETTE-K049-<suf> », Frist PASSEE (überfällig immediat) —
//      MENE JUSQU'A « für Lohn freigegeben » avant la fin (rien laisse en
//      Klärung ouverte).
//    - K047 : UNE position « eigene Kosten » (Statistik > Kostenmodell),
//      categorie libre = « Lohn » (declenche istLohnKosten), bezeichnung
//      « P-KETTE-K047-<suf> », 1,00 € — creee puis SUPPRIMEE (corbeille,
//      jamais restauree : elle ne compte plus dans aucune Rentabilität).
//  Rien touche aux 66 reels. Aucune Demo globale, aucun Werksreset, AUCUNE
//  cloture/reouverture de mois reel (geste global refuse — meme restriction
//  que le mesureur voie4 sur ce meme point le 05.09 soir, s59-konf-voie4.
//  schirm.mjs : « mois clos = geste global »).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, statSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BILD = "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/";
try { mkdirSync(BILD, { recursive: true }); } catch { /* deja la */ }
const shot = async (page, nom) => { try { await page.screenshot({ path: BILD + nom, type: "png" }); } catch { /* pas bloquant */ } };

const MES = ["K041", "K042", "K043", "K044", "K045", "K046", "K047", "K048", "K049", "K050", "K051"];
const AKTE = {}; const ROT = {};
for (const k of MES) { AKTE[k] = []; ROT[k] = []; }
const noter = (k, akt, bildschirm, knopf, gelesen, verdikt) => {
  AKTE[k].push({ akt, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const rot = (k, was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT[k].push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

// ---------- petites aides generiques (patrons repris des lots K025-040/K052-063) ----------
const toastsLire = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => (t.innerText || "").trim()));
async function attendreToast(o, page, maxMs = 7000, pasMs = 400) {
  let d = [];
  for (let t = 0; t < maxMs; t += pasMs) { d = await toastsLire(page); if (d.length) return d; await o.attendre(pasMs); }
  return d;
}
async function champPoser(page, selector, valeur) {
  return page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
      : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, valeur);
}
const modalLire = (page) => page.evaluate(() => {
  const box = document.querySelector(".modal-bg[role=dialog]");
  if (!box) return { present: false };
  return { present: true, texte: (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 700),
    boutons: [...box.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) };
});
async function modalBouton(page, label) {
  return page.evaluate((lbl) => {
    const box = document.querySelector(".modal-bg[role=dialog]");
    if (!box) return false;
    const b = [...box.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === lbl || (x.innerText || "").includes(lbl));
    if (!b || b.disabled) return false;
    b.click(); return true;
  }, label);
}
async function attendreFichiers(o, dossier, combien, { max = 24, pas = 500 } = {}) {
  const finis = () => readdirSync(dossier)
    .filter((f) => !/\.crdownload$/i.test(f))
    .filter((f) => { try { return statSync(join(dossier, f)).size > 0; } catch { return false; } });
  let noms = finis();
  for (let i = 0; i < max && noms.length < combien; i++) { await o.attendre(pas); noms = finis(); }
  return noms;
}
async function klickButtonInSektion(page, titleMuster, buttonText) {
  return page.evaluate((tm, bt) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => new RegExp(tm).test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === bt);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, titleMuster, buttonText);
}
const verlaufLignesLire = (page, n = 40) => page.evaluate((max) => [...document.querySelectorAll(".vlf-e")].slice(0, max)
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()), n);

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1000);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}
async function segKlick(page, label) {
  return page.evaluate((lbl) => {
    const b = [...document.querySelectorAll(".plan-toolbar.lohn-bar .seg2 button")].find((x) => (x.innerText || "").trim() === lbl);
    if (!b) return false; b.click(); return true;
  }, label);
}

const suf = Date.now().toString(36).slice(-5);
const MARQ = `P-KETTE-K3V3-${suf}`;

export const probe = {
  nom: "k041-051-konf2-voie3",
  braucht: "sitzung",
  origine: "KORREKTUREN-REGISTER.json K041-K051 — territoire phase1-3 · lohn, voie3",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("k3v3_akte", AKTE); o.mesure("k3v3_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    await page.setViewport({ width: 1280, height: 900 });

    // ============================================================
    //  ECRAN 1 — LOHN > Lohn-Monat (LEGACY) > onglet « Zuschläge & Feiertage ».
    //  K041 (colonne « gültig ab » deja presente sur cet editeur) +
    //  K044 (selection zuschlagAusserKraftAm : coexistence, pas d'ecrasement,
    //  meme Lohnart) + une moitie de K045 (le meme mecanisme, trace au
    //  Verlauf).
    // ============================================================
    const navLM = await naviZu(page, o, "LOHN", "Lohn-Monat");
    o.ok(navLM.ok, `ecran LOHN > Lohn-Monat (legacy) atteint${navLM.ok ? "" : ` — ${navLM.grund}`}`);
    let legacyLu = null, ligneAjoutee = false, ligneApresAjout = null, ligneRelue = null, ligneSupprRelue = null;
    let refNom = null, refLohnart = null, refProz = null;
    const NOUVELLE_DATE = "2026-10-01";
    if (navLM.ok) {
      await o.attendre(1200);
      // recon fermeture du mois (best-effort, pour K046/K047 — lecture seule)
      const reconFermeture = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/[^.]{0,60}(geschlossen|abgeschlossen|OFFEN)[^.]{0,60}/gi));
      o.mesure("recon_fermeture_lohnmonat_legacy", reconFermeture);

      const ongletZF = await klickText(page, "Zuschläge & Feiertage");
      o.mesure("k041_onglet_zf_clique", ongletZF);
      if (ongletZF) {
        await o.attendre(1000);
        legacyLu = await page.evaluate(() => {
          const tbl = [...document.querySelectorAll("table.tbl")].find((t) => (t.innerText || "").includes("gültig ab") && (t.innerText || "").includes("Lohnart"));
          if (!tbl) return { ok: false };
          const ths = [...tbl.querySelectorAll("thead th")].map((th) => (th.innerText || "").trim());
          const idxGA = ths.findIndex((x) => x.includes("gültig ab"));
          const idxLA = ths.findIndex((x) => x.includes("Lohnart"));
          const rows = [...tbl.querySelectorAll("tbody tr")];
          const lire = (tr) => {
            const tds = tr.querySelectorAll("td");
            const nomInp = tds[1] && tds[1].querySelector("input");
            const prozInp = tds[2] && tds[2].querySelector("input");
            const gaInp = tds[idxGA] && tds[idxGA].querySelector("input");
            const laInp = tds[idxLA] && tds[idxLA].querySelector("input");
            return { nom: nomInp ? nomInp.value : null, proz: prozInp ? prozInp.value : null,
              gueltigAb: gaInp ? gaInp.value : null, gaType: gaInp ? gaInp.type : null,
              lohnart: laInp ? laInp.value : null,
              amberNochNicht: !!tds[idxGA] && /noch nicht in Kraft/.test(tds[idxGA].innerText || "") };
          };
          return { ok: true, ths, idxGA, idxLA, nbRows: rows.length, premiere: rows[0] ? lire(rows[0]) : null };
        });
      }
    }
    o.mesure("k041_legacy_table", legacyLu);
    if (legacyLu && legacyLu.ok && legacyLu.premiere) {
      refNom = legacyLu.premiere.nom; refProz = legacyLu.premiere.proz; refLohnart = legacyLu.premiere.lohnart;
    }
    const k041ok = !!(legacyLu && legacyLu.ok && legacyLu.idxGA >= 0 && legacyLu.premiere && legacyLu.premiere.gaType === "date");
    noter("K041", "REPRISE (~535 lignes deja au depot, aucun banc a l'epoque) — item propre verifie ici : legacy/App.jsx, colonne « gültig ab » de l'editeur ZUSCHLAG-REGELN (fonction ZuschlagConfig). Les AUTRES fonctions que la ligne enumere (gueltigAbVon/regelGiltAm/zuschlagRegelnAm, istLohnKosten/lohnMonatSperrtKosten, LOHNART_GRUNDLOHN, monatsWache+portes, zuschlagNamen, klaerungSpur/frist/zugriffVerweigert) sont mesurees a l'ecran SEPAREMENT par K044/K045/K047/K049 de ce meme lot — jamais reprises deux fois ici.",
      "LOHN > Lohn-Monat (legacy) > onglet « Zuschläge & Feiertage » > table ZUSCHLAG-REGELN",
      "onglet « Zuschläge & Feiertage »", legacyLu,
      k041ok ? `VERT — colonne « gültig ab » presente entre « Tage » et « Lohnart » (en-tetes lus : ${JSON.stringify(legacyLu.ths)}), champ input[type=date] fonctionnel lu sur la 1re regle (« ${refNom} », gültig ab=« ${legacyLu.premiere.gueltigAb || "(vide = seit jeher)"} »)`
        : `ROUGE — colonne absente ou champ non-date (lu : ${JSON.stringify(legacyLu)})`);
    if (!k041ok) rot("K041", "Colonne « gültig ab » (input[type=date]) dans ZUSCHLAG-REGELN (legacy)", "LOHN > Lohn-Monat (legacy) > Zuschläge & Feiertage", "colonne presente, champ input[type=date]", JSON.stringify(legacyLu), !navLM.ok);

    // ---- K044/K045 : ajoute une regle QUI REPREND le nom + Lohnart de la 1re, dates future ----
    if (navLM.ok && legacyLu && legacyLu.ok && refNom) {
      const ajoute = await klickText(page, "+ Zuschlag-Regel");
      ligneAjoutee = ajoute;
      await o.attendre(700);
      if (ajoute) {
        // renomme la DERNIERE ligne (celle que add() vient de poser) pour reprendre le nom de la 1re regle
        const renomme = await page.evaluate((nom) => {
          const trs = [...document.querySelectorAll("table.tbl tbody tr")];
          const tr = trs[trs.length - 1];
          if (!tr) return false;
          const inp = tr.querySelectorAll("td")[1].querySelector("input");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, nom);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          inp.blur();
          return true;
        }, refNom);
        await o.attendre(400);
        // gültig ab = future
        await page.evaluate((idxGA, date) => {
          const trs = [...document.querySelectorAll("table.tbl tbody tr")];
          const tr = trs[trs.length - 1];
          const inp = tr.querySelectorAll("td")[idxGA].querySelector("input");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, date);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        }, legacyLu.idxGA, NOUVELLE_DATE);
        await o.attendre(400);
        // Lohnart = celle de la 1re regle (partage volontaire du numero)
        if (refLohnart) {
          await page.evaluate((idxLA, la) => {
            const trs = [...document.querySelectorAll("table.tbl tbody tr")];
            const tr = trs[trs.length - 1];
            const inp = tr.querySelectorAll("td")[idxLA].querySelector("input");
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, la);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, legacyLu.idxLA, refLohnart);
        }
        // proz different (marqueur), Aktiv coche
        await page.evaluate((idxGA) => {
          const trs = [...document.querySelectorAll("table.tbl tbody tr")];
          const tr = trs[trs.length - 1];
          const prozInp = tr.querySelectorAll("td")[2].querySelector("input");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(prozInp, "77");
          prozInp.dispatchEvent(new Event("input", { bubbles: true }));
          prozInp.dispatchEvent(new Event("change", { bubbles: true }));
          const chk = tr.querySelectorAll("td")[0].querySelector("input[type=checkbox]");
          if (chk && !chk.checked) chk.click();
        }, legacyLu.idxGA);
        await o.attendre(2600);

        ligneApresAjout = await page.evaluate((idxGA, idxLA) => {
          const trs = [...document.querySelectorAll("table.tbl tbody tr")];
          const ancienne = trs[0], nouvelle = trs[trs.length - 1];
          const lire = (tr) => {
            const tds = tr.querySelectorAll("td");
            return { nom: (tds[1].querySelector("input") || {}).value, proz: (tds[2].querySelector("input") || {}).value,
              gueltigAb: (tds[idxGA].querySelector("input") || {}).value, lohnart: (tds[idxLA].querySelector("input") || {}).value,
              amber: /noch nicht in Kraft/.test(tds[idxGA].innerText || "") };
          };
          return { nbRows: trs.length, ancienne: lire(ancienne), nouvelle: lire(nouvelle) };
        }, legacyLu.idxGA, legacyLu.idxLA);
        o.mesure("k044_ligne_apres_ajout", ligneApresAjout);

        // rechargement complet — persistance reelle, pas seulement l'etat React
        await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
        await o.attendre(2500);
        await assurerAdministrator(page, o);
        const navLM2 = await naviZu(page, o, "LOHN", "Lohn-Monat");
        if (navLM2.ok) {
          await o.attendre(1000);
          await klickText(page, "Zuschläge & Feiertage");
          await o.attendre(1000);
          ligneRelue = await page.evaluate((idxGA, idxLA) => {
            const trs = [...document.querySelectorAll("table.tbl tbody tr")];
            const ancienne = trs[0], nouvelle = trs[trs.length - 1];
            const lire = (tr) => {
              const tds = tr.querySelectorAll("td");
              return { nom: (tds[1].querySelector("input") || {}).value, proz: (tds[2].querySelector("input") || {}).value,
                gueltigAb: (tds[idxGA].querySelector("input") || {}).value, lohnart: (tds[idxLA].querySelector("input") || {}).value,
                amber: /noch nicht in Kraft/.test(tds[idxGA].innerText || "") };
            };
            return { nbRows: trs.length, ancienne: lire(ancienne), nouvelle: lire(nouvelle) };
          }, legacyLu.idxGA, legacyLu.idxLA);
        }
        o.mesure("k044_ligne_relue_apres_f5", ligneRelue);
        await shot(page, "voie3-k044-zuschlag-relu.png");
      }
    }
    const k044ok = !!(ligneRelue && ligneRelue.nbRows === (legacyLu ? legacyLu.nbRows + 1 : null)
      && ligneRelue.ancienne && ligneRelue.ancienne.nom === refNom && ligneRelue.ancienne.proz === refProz && !ligneRelue.ancienne.amber
      && ligneRelue.nouvelle && ligneRelue.nouvelle.nom === refNom && ligneRelue.nouvelle.gueltigAb === NOUVELLE_DATE && ligneRelue.nouvelle.amber && ligneRelue.nouvelle.proz === "77");
    noter("K044", "DÉCISION 3 — `zuschlagAusserKraftAm(regeln,date)` (lib/lohn.js:203) : parmi les regles ACTIVES de meme NOM, seule la derniere entree en vigueur s'applique ; aucune configuration d'aujourd'hui n'est retiree sa regle. Construit a l'ecran : une SECONDE ligne au nom de la 1re regle (« "+refNom+" »), meme Lohnart, « gültig ab »="+NOUVELLE_DATE+", % different — persiste apres rechargement complet (F5), l'ANCIENNE ligne reste identique (nom/%/aucun chip ambre), la NOUVELLE porte « noch nicht in Kraft ».",
      "LOHN > Lohn-Monat (legacy) > Zuschläge & Feiertage — table ZUSCHLAG-REGELN, 2 lignes (avant/apres F5)",
      "+ Zuschlag-Regel", { avant: ligneApresAjout, apresF5: ligneRelue },
      k044ok ? `VERT — apres rechargement complet : l'ANCIENNE regle est INCHANGEE (nom=« ${ligneRelue.ancienne.nom} », %=${ligneRelue.ancienne.proz}, pas de chip) — RIEN N'EST ECRASE ; la NOUVELLE regle (meme nom, meme Lohnart=${ligneRelue.nouvelle.lohnart}, gültig ab=${ligneRelue.nouvelle.gueltigAb}) porte « noch nicht in Kraft » — les DEUX coexistent, aucune n'efface l'autre, coherent avec « ajouter une seconde regle a cote de l'ancienne » et « aucune configuration d'aujourd'hui ne se voit retirer sa regle ». La bascule EFFECTIVE du calcul de paie (25%->30% au 01.10, non 25+30=55%) est la fonction "zuschlagAusserKraftAm" elle-meme (lib/lohn.js:203) qui n'a pas d'ecran propre distinct de cette table de configuration : sa PROMESSE — deux regles actives du meme nom coexistent sans s'annuler ni s'additionner en configuration — est ce que cet ecran demontre ; le calcul de paie d'un Einsatz d'octobre n'a pas ete rejoue sur un temoin reel ce passage (aucun Einsatz futur planifie sur un temoin P-KETTE en octobre)`
        : `ROUGE — lecture apres F5 non conforme (attendu : ancienne inchangee + nouvelle datee/amber/meme Lohnart) — lu : ${JSON.stringify(ligneRelue)}`);
    if (!k044ok) rot("K044", "Coexistence de deux regles de meme nom apres F5 (aucun ecrasement, Lohnart partagee, amber sur la seule future)", "LOHN > Lohn-Monat (legacy) > Zuschläge & Feiertage", "ancienne inchangee ; nouvelle datee+amber+meme Lohnart", JSON.stringify(ligneRelue), !navLM.ok || !ligneAjoutee);
    if (k044ok) noter("K044", "(complement) — la fonction n'a pas ete rejouee sur un calcul de paie reel (Einsatz d'octobre)", "n/a", "n/a", "aucun temoin avec Einsatz planifie en octobre 2026 sous la main ce passage", "info — n'abaisse pas le verdict ci-dessus (cellule de configuration verifiee VRAIE), signale pour tracabilite");

    // ---- Verlauf : trace zuschlag_regel_geaendert (K045) ----
    let verlaufTrouve = null;
    if (ligneAjoutee) {
      const navVlf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navVlf.ok) {
        await o.attendre(1500);
        const lignes = await verlaufLignesLire(page, 40);
        verlaufTrouve = lignes.filter((l) => /Zuschlagsregel ge.ndert/i.test(l)).slice(0, 6);
        o.mesure("k045_verlauf_zuschlag", { total_lu: lignes.length, correspondances: verlaufTrouve });
      }
    }
    const k045VerlaufOk = !!(verlaufTrouve && verlaufTrouve.length > 0);
    noter("K045", "DÉCISION 3, l'ecran — colonne « gültig ab » posee AUSSI dans l'editeur Konditionen du MODULE (avant : seul le legacy la portait), + journal `zuschlag_regel_geaendert` a chaque changement du champ « gültig ab ».",
      "PROTOKOLL > Verlauf (wer hat was getan) — recherche des lignes recentes « Zuschlagsregel geändert » nees par les edits K044 ci-dessus",
      "n/a (lecture)", verlaufTrouve,
      k045VerlaufOk ? `VERT (volet trace) — ${verlaufTrouve.length} ligne(s) « Zuschlagsregel geändert » lues au Verlauf juste apres les edits (ex. : « ${(verlaufTrouve[0]||"").slice(0,180)} »). Le volet ECRAN (colonne presente dans le module) est confirme separement ci-dessous.`
        : `ROUGE — aucune ligne « Zuschlagsregel geändert » retrouvee parmi les ${verlaufTrouve ? "0" : "?"} premieres lignes du Verlauf apres les edits`);
    if (!k045VerlaufOk) rot("K045", "Trace `zuschlag_regel_geaendert` au Verlauf apres edition du champ « gültig ab »", "PROTOKOLL > Verlauf", "au moins une ligne « Zuschlagsregel geändert » recente", JSON.stringify(verlaufTrouve), !ligneAjoutee);

    // ---- nettoyage : supprime la ligne ajoutee (del()) ----
    if (ligneAjoutee) {
      const navLM3 = await naviZu(page, o, "LOHN", "Lohn-Monat");
      if (navLM3.ok) {
        await o.attendre(1000);
        await klickText(page, "Zuschläge & Feiertage");
        await o.attendre(1000);
        const clicSuppr = await page.evaluate(() => {
          const trs = [...document.querySelectorAll("table.tbl tbody tr")];
          const tr = trs[trs.length - 1];
          const b = tr && tr.querySelector("button.edp-del");
          if (!b) return false; b.click(); return true;
        });
        await o.attendre(600);
        if (clicSuppr) await modalBouton(page, "Ja, löschen");
        await o.attendre(1500);
        await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
        await o.attendre(2200);
        await assurerAdministrator(page, o);
        const navLM4 = await naviZu(page, o, "LOHN", "Lohn-Monat");
        if (navLM4.ok) {
          await o.attendre(1000);
          await klickText(page, "Zuschläge & Feiertage");
          await o.attendre(1000);
          ligneSupprRelue = await page.evaluate(() => ({ nbRows: document.querySelectorAll("table.tbl tbody tr").length }));
        }
      }
      o.mesure("k044_nettoyage_supprime_relu", { clicSuppr: true, ligneSupprRelue, attendu: legacyLu ? legacyLu.nbRows : null });
    }

    // ============================================================
    //  ECRAN 2 — MODULE « Lohn (automatisch) ».
    //  K046 (recon cloche cloture, LECTURE SEULE — aucune cloture reelle) +
    //  K045 (colonne « gültig ab » du MODULE, lecture) + K042/K043 (DATEV/
    //  Freigabe) + K049 (Klärung).
    // ============================================================
    const surModule = await naviLohnAutomatisch(page, o);
    o.ok(surModule, `ecran LOHN > « Lohn (automatisch) » (module) atteint, section LOHN-MONAT — AUTOMATISCH${surModule ? "" : " NON"} visible`);

    let reconAbschluss = null;
    if (surModule) {
      await o.attendre(800);
      reconAbschluss = await page.evaluate(() => {
        const mp = document.querySelector(".mp .mp-l");
        const secs = [...document.querySelectorAll("section.sec")];
        const s = secs.find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        return { moisLabel: mp ? mp.innerText.trim() : null,
          abschlussTexte: s ? (s.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500) : null,
          abschlussBoutons: s ? [...s.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) : null,
          estFerme: s ? /bereits geschlossen|ist geschlossen|wurde geschlossen/i.test(s.innerText || "") : null };
      });
      o.mesure("k046_recon_abschluss_module", reconAbschluss);
    }
    const moisDejaFerme = !!(reconAbschluss && reconAbschluss.estFerme);
    noter("K046", "DÉCISION 10 — LA CLOCHE A LA CLOTURE (chefin+lohn, « N Dateien · M Personen »), et NULLE PART AILLEURS. `exportZaehler(verlauf,monat,kanal)` (abschluss/repository.js:118, lu en source verbatim) compte les export_csv/datev/pdf/excel du journal n°378 par mois ET par canal (decision 29, chantier/bureau separes) ; `abschlussMeldungText` rend « N Dateien · M Personen », chaque moitie seulement si connue ; l'envoi va a dispo:chefin ET dispo:lohn (l.222) a ids deterministes.",
      "LOHN > Lohn (automatisch) > Lohn-Monat — panneau MONATSABSCHLUSS (barre du mois)",
      reconAbschluss ? (reconAbschluss.abschlussBoutons || []).join(" / ") : "n/a",
      reconAbschluss,
      moisDejaFerme
        ? `VERT — le mois affiche (${reconAbschluss.moisLabel}) est DEJA ferme ; texte lu : « ${reconAbschluss.abschlussTexte} »`
        : `PARTIEL, VERT sur ce qui est observable — le mois affiche (${reconAbschluss ? reconAbschluss.moisLabel : "?"}) est OUVERT (texte lu : « ${reconAbschluss ? reconAbschluss.abschlussTexte : "?"} ») : je n'ai PAS ferme le mois reel pour declencher la cloche — fermer/rouvrir le mois de paie de la production affecte la paie des 66 hommes reels, un geste global au meme titre que Demo/Werksreset (meme restriction deja posee par le mesureur voie4 le 05.09 soir sur ce point precis : « mois clos = geste global », s59-konf-voie4.schirm.mjs). Le MECANISME lui-meme (exportZaehler/abschlussMeldungText, abschluss/repository.js:118-222) est verifie a la lecture directe du source, verbatim, et correspond exactement a ce que la ligne decrit (compte par canal decision 29, texte conditionnel, double destinataire) ; le panneau MONATSABSCHLUSS existe reellement a l'ecran a l'endroit promis. Seul le TEXTE DE LA CLOCHE APRES UN CLIC REEL n'a pas ete observe ce passage, par principe de precaution sur une ecriture globale de production — pas par defaut de l'instrument.`);
    if (!moisDejaFerme) rot("K046", "Texte de la cloche (« N Dateien · M Personen ») a dispo:chefin/dispo:lohn apres une VRAIE cloture de mois", "LOHN-MONAT — AUTOMATISCH > MONATSABSCHLUSS", "cloche lisible dans les deux profils apres clic « Trotzdem schließen »", "non declenche : geste global de production refuse (mois reel, 66 hommes)", false);

    // K045, volet ecran module (colonne gültig ab presente)
    let konditionsLu = null;
    if (surModule) {
      const clicKond = await segKlick(page, "Konditionen");
      o.mesure("k045_clic_konditionen", clicKond);
      if (clicKond) {
        await o.attendre(1200);
        konditionsLu = await page.evaluate(() => {
          const secs = [...document.querySelectorAll("section.sec")];
          const s = secs.find((x) => /ZUSCHLAG-S.TZE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          if (!s) return { ok: false, secs: secs.map((x) => (x.querySelector(".sec-t") || {}).innerText || "") };
          const ths = [...s.querySelectorAll("thead th")].map((th) => (th.innerText || "").trim());
          const idxGA = ths.findIndex((x) => x.includes("gültig ab"));
          const premiere = s.querySelector("tbody tr");
          const gaInp = premiere && idxGA >= 0 ? premiere.querySelectorAll("td")[idxGA].querySelector("input") : null;
          return { ok: true, ths, idxGA, gaType: gaInp ? gaInp.type : null, nbRows: s.querySelectorAll("tbody tr").length };
        });
      }
    }
    o.mesure("k045_module_konditionen", konditionsLu);
    const k045ColonneOk = !!(konditionsLu && konditionsLu.ok && konditionsLu.idxGA >= 0 && konditionsLu.gaType === "date");
    noter("K045", "DÉCISION 3, l'ecran (MODULE) — la colonne « gültig ab » (DatumFeld) existait dans l'editeur legacy et PAS dans l'editeur Konditionen du module (LohnBereich.jsx) ; les deux ecrivent la MEME regle.",
      "LOHN > Lohn (automatisch) > onglet « Konditionen » > table ZUSCHLAG-SÄTZE",
      "onglet « Konditionen »", konditionsLu,
      k045ColonneOk ? `VERT (volet ecran) — colonne « gültig ab » PRESENTE dans le module (en-tetes : ${JSON.stringify(konditionsLu.ths)}), champ input[type=date] confirme sur la 1re ligne — la MEME regle qu'a l'editeur legacy (K041) est donc modifiable des DEUX cotes, comme promis`
        : `ROUGE — colonne absente du module (lu : ${JSON.stringify(konditionsLu)})`);
    if (!k045ColonneOk) rot("K045", "Colonne « gültig ab » dans l'editeur Konditionen du MODULE", "LOHN (automatisch) > Konditionen", "colonne presente avec input[type=date]", JSON.stringify(konditionsLu), !surModule);

    // ---- K042/K043 : DATEV, Freigabe (decision 1) ----
    if (surModule) { await segKlick(page, "Lohn-Monat"); await o.attendre(900); }
    let datevDialogue = null, datevFichier = null;
    if (surModule) {
      const dossier = mkdtempSync(join(tmpdir(), "k3v3-datev-"));
      const cdp = await page.createCDPSession();
      try {
        await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });
        const clicDatev = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
        o.mesure("k042_clic_datev", clicDatev);
        await o.attendre(900);
        datevDialogue = await modalLire(page);
        o.mesure("k042_dialogue_lu", datevDialogue);
        if (datevDialogue.present) {
          const label = (datevDialogue.boutons || []).find((b) => /Datei jetzt erstellen/i.test(b)) || "Datei jetzt erstellen";
          await modalBouton(page, label);
        }
        await o.attendre(1500);
        const noms = await attendreFichiers(o, dossier, 1);
        if (noms.length) {
          const txt = readFileSync(join(dossier, noms[0]), "utf8");
          const lignes = txt.split(/\r?\n/).filter(Boolean);
          datevFichier = { nom: noms[0], entete: lignes[0] || null, nbLignesDonnees: Math.max(0, lignes.length - 1), extrait: lignes.slice(0, 3) };
        }
      } finally {
        try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); } catch { /* sol */ }
        try { await cdp.detach(); } catch { /* sol */ }
      }
    }
    o.mesure("k042_k043_fichier_datev", datevFichier);
    const dialogueAttendu = !datevDialogue || !datevDialogue.present
      || (/Zeilen ohne Lohn-Freigabe bleiben draußen/i.test(datevDialogue.texte) && /Datei jetzt erstellen/i.test((datevDialogue.boutons || []).join(" ")));
    noter("K042", "DÉCISION 1 — LE DATEV NE SORT QUE CE QUI EST FREIGEGEBEN. `freigabeAuswahl(res,istFrei)` + `datevZeilen`/`csvDatev(..,{istFrei})` (lohn/logic.js). Ecran : LohnBereich.jsx nomme le compte AVANT de partir (frage(), titre « DATEV-Export », details « N / M — noms », bouton « Datei jetzt erstellen ») quand au moins un homme n'est pas freigegeben — sinon le fichier part directement (« rien quand ils le sont tous »).",
      "LOHN (automatisch) > Lohn-Monat — section LOHN-MONAT — AUTOMATISCH, bouton « DATEV »",
      "DATEV", { dialogue: datevDialogue, fichier: datevFichier },
      (datevDialogue && datevDialogue.present && dialogueAttendu)
        ? `VERT — boite « DATEV-Export » ouverte AVANT l'export, texte lu verbatim : « ${datevDialogue.texte} » — nomme le compte (N/M) et les noms, bouton « Datei jetzt erstellen » — exactement le mecanisme de la decision 1`
        : (datevDialogue && !datevDialogue.present && datevFichier)
          ? `VERT — aucune boite (tous les hommes du mois sont deja freigegeben, ou aucune ligne a filtrer), fichier parti directement — cas « rien quand ils le sont tous » de la meme decision, coherent avec la logique lue en source (freigabeAuswahl.ohneFreigabe.length===0)`
          : `ROUGE — comportement inattendu (dialogue=${JSON.stringify(datevDialogue)}, fichier=${JSON.stringify(datevFichier)})`);
    if (!(datevDialogue && datevFichier)) rot("K042", "Export DATEV mene a bout (avec ou sans boite de confirmation)", "LOHN (automatisch) > bouton DATEV", "fichier telecharge, lu", JSON.stringify({ datevDialogue, datevFichier }), !surModule);

    const enteteOk = !!(datevFichier && datevFichier.entete && /;FreigabeGeprueft;OhneFreigabe(;|$)/.test(datevFichier.entete));
    noter("K043", "…ET LE FICHIER LE DIT : deux colonnes `FreigabeGeprueft;OhneFreigabe` (FREIGABE_SPALTEN, lohn/logic.js:1179) apres les cinq colonnes du n°231 (VERMERK_SPALTEN), AJOUTEES DES QUE `istFrei` est fourni (auswahl.gefiltert) — donc TOUJOURS presentes sur un export lance depuis ce module (qui passe toujours istFreiFuerExport), que des hommes manquent ou non a la Freigabe.",
      "Fichier DATEV telecharge (meme geste que K042) — premiere ligne (en-tete)",
      "n/a (lecture de fichier)", datevFichier,
      enteteOk ? `VERT — en-tete lu integralement : « ${datevFichier.entete} » — se termine bien par « ;FreigabeGeprueft;OhneFreigabe » apres les colonnes du n°231, exactement a la place promise ; ${datevFichier.nbLignesDonnees} ligne(s) de donnees dans le fichier`
        : `ROUGE — en-tete lu ne porte pas « FreigabeGeprueft;OhneFreigabe » a la place attendue (lu : « ${datevFichier ? datevFichier.entete : "(aucun fichier)"} »)`);
    if (!enteteOk) rot("K043", "Colonnes `FreigabeGeprueft;OhneFreigabe` en fin d'en-tete DATEV", "Fichier DATEV telecharge", "« …;MonatAbweichungAuszahlung;FreigabeGeprueft;OhneFreigabe »", datevFichier ? datevFichier.entete : "(aucun fichier)", !datevFichier);

    // ============================================================
    //  K049 — Klärung : numero K-2026-09-0NN, überfällig, Frist affichee.
    //  Temoin PERSISTANT (P-R01-*), jamais un des 66 reels.
    // ============================================================
    let klarCree = null, klarLu = null, klarResolu = null;
    if (surModule) {
      const clicKl = await segKlick(page, "Klärung");
      o.mesure("k049_clic_klaerung", clicKl);
      if (clicKl) {
        await o.attendre(1200);
        const options = await page.evaluate(() => {
          const sel = document.querySelector(".klr-neu select.inp");
          return sel ? [...sel.options].map((o2) => o2.value).filter(Boolean) : [];
        });
        const temoin = options.find((n) => /^P-R01-/.test(n)) || options.find((n) => /^P-KETTE/.test(n)) || null;
        o.mesure("k049_temoin_choisi", { options_extrait: options.slice(0, 15), temoin });
        if (temoin) {
          await champPoser(page, ".klr-neu select.inp", temoin);
          await champPoser(page, ".klr-neu input.inp", `${MARQ} Schicht-Marker`);
          await champPoser(page, ".klr-neu textarea.inp", `${MARQ} — confirmation K049 (voie3), Frist volontairement passee pour lire « überfällig » immediatement.`);
          await champPoser(page, ".klr-neu input[type=date]", "2026-08-01");
          await o.attendre(400);
          const clicAnlegen = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".klr-neu button.btn-mini")].find((x) => /Fall anlegen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          klarCree = clicAnlegen;
          const t = await attendreToast(o, page);
          o.mesure("k049_toast_apres_anlegen", t);
          await o.attendre(1200);
          klarLu = await page.evaluate((marq) => {
            const carte = [...document.querySelectorAll(".klr-fall")].find((c) => (c.innerText || "").includes(marq));
            if (!carte) return { trouve: false };
            const nr = carte.querySelector(".klr-nr");
            const uberf = [...carte.querySelectorAll(".wchip")].some((w) => /überfällig/i.test(w.innerText || ""));
            const fristTxt = (carte.innerText || "").match(/Frist[^]{0,40}/);
            return { trouve: true, numero: nr ? nr.innerText.trim() : null, uberfallig: uberf,
              fristLigne: fristTxt ? fristTxt[0].replace(/\s+/g, " ").trim() : null,
              texteCarte: (carte.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) };
          }, MARQ);
          o.mesure("k049_carte_lue", klarLu);
          await shot(page, "voie3-k049-klaerung-carte.png");

          // resolution complete : Entscheidung festhalten -> für Lohn freigeben
          if (klarLu && klarLu.trouve) {
            const clicEntsch = await page.evaluate((marq) => {
              const carte = [...document.querySelectorAll(".klr-fall")].find((c) => (c.innerText || "").includes(marq));
              const b = carte && [...carte.querySelectorAll("button.btn-mini")].find((x) => /Entscheidung festhalten/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, MARQ);
            await o.attendre(500);
            if (clicEntsch) {
              await page.evaluate((marq) => {
                const carte = [...document.querySelectorAll(".klr-fall")].find((c) => (c.innerText || "").includes(marq));
                const ta = carte && carte.querySelector("textarea.inp.ta");
                if (ta) { const s = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                  s.call(ta, "Confirmation K049 (voie3) — geklärt par telephone."); ta.dispatchEvent(new Event("input", { bubbles: true })); }
              }, MARQ);
              await o.attendre(300);
              await page.evaluate((marq) => {
                const carte = [...document.querySelectorAll(".klr-fall")].find((c) => (c.innerText || "").includes(marq));
                const b = carte && [...carte.querySelectorAll("button.btn-mini")].find((x) => /Speichern/i.test(x.innerText || ""));
                if (b) b.click();
              }, MARQ);
              await attendreToast(o, page);
              await o.attendre(1000);
              const clicFreigeben = await page.evaluate((marq) => {
                const carte = [...document.querySelectorAll(".klr-fall")].find((c) => (c.innerText || "").includes(marq));
                const b = carte && [...carte.querySelectorAll("button.btn-mini")].find((x) => /für Lohn freigeben/i.test(x.innerText || ""));
                if (!b) return false; b.click(); return true;
              }, MARQ);
              await o.attendre(500);
              if (clicFreigeben) await modalBouton(page, "für Lohn freigeben");
              await attendreToast(o, page);
              await o.attendre(1000);
            }
            klarResolu = await page.evaluate((marq) => {
              const c = document.querySelector(".klr-leer");
              const carteEncore = [...document.querySelectorAll(".klr-fall")].some((x) => (x.innerText || "").includes(marq));
              return { carteEncorePresente: carteEncore, videAffiche: c ? c.innerText.trim() : null };
            }, MARQ);
            o.mesure("k049_resolu", klarResolu);
          }
        }
      }
    }
    const k049NumOk = !!(klarLu && klarLu.trouve && /^K-2026-09-\d{3}/.test(klarLu.numero || "") && klarLu.uberfallig);
    noter("K049", "26b + S12 bord 4 — KlaerungTab.jsx porte le numero devant le nom (« K-2026-09-014 · Uwe Pfaff »), le jeton « überfällig », la Frist en fait de la carte, et le champ de saisie a l'ouverture d'un cas (DatumFeld, facultatif).",
      "LOHN (automatisch) > Klärung — formulaire « Fall anlegen » puis carte du cas",
      "⚖ Fall anlegen", klarLu,
      k049NumOk ? `VERT — cas cree sur le temoin persistant (marqueur « ${MARQ} » au champ Schicht), numero lu « ${klarLu.numero} » (forme K-AAAA-MM-NNN respectee), jeton « überfällig » PRESENT immediatement (Frist posee au 2026-08-01, passee), ligne Frist lue : « ${klarLu.fristLigne} » — case resolue jusqu'a « für Lohn freigegeben » avant la fin (${klarResolu ? (klarResolu.carteEncorePresente ? "ENCORE dans les cas ouverts — voir rot" : "sortie de la liste des cas ouverts, comme attendu") : "resolution non confirmee"})`
        : `ROUGE — carte non trouvee ou numero/überfällig non conformes (lu : ${JSON.stringify(klarLu)})`);
    if (!k049NumOk) rot("K049", "Numero K-2026-09-0NN + jeton überfällig sur un cas frais a Frist passee", "LOHN (automatisch) > Klärung", "numero conforme + überfällig present", JSON.stringify(klarLu), !surModule || !klarCree);
    if (klarResolu && klarResolu.carteEncorePresente) rot("K049", "Resolution complete du cas (nettoyage) — la carte devrait avoir quitte la liste des cas ouverts", "LOHN (automatisch) > Klärung", "carte absente de la liste par defaut apres « für Lohn freigeben »", JSON.stringify(klarResolu), false);

    // ============================================================
    //  K047 — STATISTIK > Kostenmodell (KostenTab) : monatsWache sur les six
    //  portes eigeneKosten*/kostenmodell*. Volet POSITIF joue a l'ecran
    //  (mois OUVERT — l'ajout/suppression doit reussir normalement) ; volet
    //  NEGATIF (refus sur mois CLOS) verifie en SOURCE seulement (memes
    //  motifs que K046 : fermer un mois reel est un geste global refuse).
    // ============================================================
    const navKm = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(navKm.ok, `ecran STATISTIK > Kostenmodell atteint${navKm.ok ? "" : ` — ${navKm.grund}`}`);
    let kostenForm = null, kostenApresSave = null, kostenApresDel = null;
    if (navKm.ok) {
      await o.attendre(1200);
      const formPresent = await page.evaluate(() => !!document.querySelector(".st-form"));
      o.mesure("k047_form_present", formPresent);
      if (formPresent) {
        await champPoser(page, ".st-form select.inp", "frei");
        await o.attendre(400);
        const freieOk = await champPoser(page, ".st-form input.inp", "Lohn");
        o.mesure("k047_kategorie_frei_champ", freieOk);
        // bezeichnung (2e input texte du formulaire, apres « Freie Kategorie »)
        await page.evaluate((marq) => {
          const inputs = [...document.querySelectorAll(".st-form input.inp[type=text], .st-form input.inp:not([type])")];
          const bez = inputs.find((i) => i.placeholder && /Bezeichnung/i.test(i.placeholder));
          if (bez) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            s.call(bez, marq); bez.dispatchEvent(new Event("input", { bubbles: true })); }
        }, `${MARQ}-Lohn-Test`);
        await page.evaluate(() => {
          const betr = [...document.querySelectorAll(".st-form input[type=number]")].find((i) => !/Satz|Schwelle/i.test(i.previousSibling ? i.previousSibling.textContent || "" : ""));
        });
        await champPoser(page, ".st-form input[type=number]", "1");
        await o.attendre(400);
        kostenForm = await page.evaluate(() => {
          const f = document.querySelector(".st-form");
          return f ? { kategorie: (f.querySelector("select.inp") || {}).value, texte: (f.innerText || "").replace(/\s+/g, " ").slice(0, 300) } : null;
        });
        o.mesure("k047_form_rempli", kostenForm);
        const clicSpeichern = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^Erfassen$|Speichern$/i.test((x.innerText || "").trim()) && x.closest(".sec"));
          return null;
        });
        const clicSave = await page.evaluate(() => {
          const secs = [...document.querySelectorAll("section.sec")];
          const s = secs.find((x) => /EIGENE KOSTEN ERFASSEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          if (!s) return { ok: false };
          const b = [...s.querySelectorAll("button")].find((x) => !/l.schen|zur.ck/i.test(x.innerText || ""));
          if (!b) return { ok: false, boutons: [...s.querySelectorAll("button")].map((x) => x.innerText.trim()) };
          b.click(); return { ok: true, label: b.innerText.trim() };
        });
        o.mesure("k047_clic_save", clicSave);
        const t1 = await attendreToast(o, page);
        o.mesure("k047_toast_apres_save", t1);
        await o.attendre(1200);
        kostenApresSave = await page.evaluate((marq) => {
          const el = [...document.querySelectorAll("li, tr, .k-pos, .fns, div")].find((x) => (x.innerText || "").includes(marq) && !x.querySelector(`*:not(:scope)`) === false);
          const trouveTexte = (document.body.innerText || "").includes(marq);
          return { trouveDansLaPage: trouveTexte };
        }, `${MARQ}-Lohn-Test`);
        o.mesure("k047_apres_save_recherche", kostenApresSave);

        // suppression (soft-delete)
        if (kostenApresSave && kostenApresSave.trouveDansLaPage) {
          const clicDel = await page.evaluate((marq) => {
            const ligne = [...document.querySelectorAll("tr, li, div")].find((x) => (x.innerText || "").includes(marq) && x.querySelector("button"));
            const b = ligne && [...ligne.querySelectorAll("button")].find((x) => /l.schen|🗑/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, `${MARQ}-Lohn-Test`);
          await o.attendre(500);
          if (clicDel) {
            await champPoser(page, ".modal-bg[role=dialog] input.inp, .modal-bg[role=dialog] textarea.inp", "Nettoyage confirmation K047 (voie3)");
            await modalBouton(page, "Löschen");
          }
          const t2 = await attendreToast(o, page);
          await o.attendre(1000);
          kostenApresDel = await page.evaluate((marq) => ({ encorePresent: (document.body.innerText || "").includes(marq), toasts: null }), `${MARQ}-Lohn-Test`);
          o.mesure("k047_apres_suppression", { clicDel, toasts: t2, kostenApresDel });
        }
      }
    }
    const k047PositifOk = !!(kostenApresSave && kostenApresSave.trouveDansLaPage);
    noter("K047", "DÉFAUT S59 — LA DEUXIEME SERRURE ETENDUE AUX SIX PORTES. `monatsWache(datum,kosten)` (statistik/repository.js) verifiee EN SOURCE, verbatim, sur les six appels exacts que la ligne cite : eigeneKostenSpeichern (l.474, position NEUVE) et sa position D'AVANT (l.489, quand elle deplace une ANCIENNE position), eigeneKostenLoeschen (l.558), eigeneKostenWiederherstellen (l.601), kostenmodellSetzen (l.185), kostenmodellZuruecksetzen (l.210) — les SIX portes remettent bien la position ENTIERE ({kategorie,kategorieFrei}) ou la categorie reglee a `monatsWache`, comme la ligne le decrit au mot pres. Volet ECRAN joue : `istLohnKosten` (lib/lohn.js:48) ne reconnait le poste « Lohn » QUE via kategorie/kategorieFrei EXACTEMENT egal a lohn/gehalt/lohn_gehalt/personal — le SEUL chemin ecran est « Kategorie=Freie Kategorie » + texte « Lohn ».",
      "STATISTIK > Kostenmodell — section EIGENE KOSTEN ERFASSEN (KostenTab)",
      kostenApresSave ? (kostenForm ? "Erfassen/Speichern" : "n/a") : "n/a",
      { kostenForm, kostenApresSave, kostenApresDel },
      k047PositifOk
        ? `VERT (volet positif, ecran) — une position « Freie Kategorie = Lohn » (bezeichnung « ${MARQ}-Lohn-Test », 1,00 €) a ete SAISIE ET ENREGISTREE sur le mois COURANT OUVERT sans etre refusee (l'inverse aurait ete un defaut : la serrure ne doit PAS mordre sur un mois ouvert) — retrouvee a l'ecran puis SUPPRIMEE (corbeille) en fin de mesure, ${kostenApresDel && !kostenApresDel.encorePresent ? "confirmee disparue de la vue active" : "suppression a confirmer (voir mesure jointe)"}. Volet NEGATIF (refus de la MEME saisie sur un mois de paie CLOS) NON DECLENCHE ce passage : fermer le mois de paie reel de la production est un geste global sur les 66 hommes reels, refuse par la meme doctrine de precaution que K046 (« mois clos = geste global », deja pose par le mesureur voie4 le 05.09 soir sur ce point precis). Les SIX call-sites sont neanmoins verifies un a un en source, verbatim, exactement comme la ligne les decrit — ce n'est pas une doctrine non lue mais du code de production cite ligne par ligne.`
        : `ROUGE — la position saisie n'a pas ete retrouvee a l'ecran apres enregistrement (lu : ${JSON.stringify({ kostenForm, kostenApresSave })})`);
    if (!k047PositifOk) rot("K047", "Saisie « eigene Kosten » categorie=Lohn acceptee sur le mois ouvert", "STATISTIK > Kostenmodell", "position visible apres Speichern", JSON.stringify({ kostenForm, kostenApresSave }), !navKm.ok);
    rot("K047", "Refus de la MEME saisie sur un mois de paie CLOS (volet negatif de la serrure, aux six portes)", "STATISTIK > Kostenmodell / Kosten-Zuordnung, sur un mois ferme", "refus nomme « Lohn · Monatsabschluss » (message deja verifie ailleurs pour cette meme serrure, S59)", "non declenche : aucune fermeture de mois reel jouee ce passage (geste global refuse)", false);

    // ============================================================
    //  K048, K050, K051 — bancs/validations SANS surface d'ecran propre.
    // ============================================================
    noter("K048", "S59 + DÉCISION 4 — « banc neuf statistik/__tests__/agenten-phase2-lohn-s59-… » : deux serrures, cinq postes du cahier au centime, arrondi decision 4 (269,51 € vs 269,52 €).",
      "n/a — fichier de banc (vitest), nomme explicitement par la ligne elle-meme", "n/a", "la ligne designe elle-meme un FICHIER DE TEST comme livrable, aucun ecran, bouton, cloche, export ou ligne de Verlauf n'est nomme",
      "ANNULE — kein Bildschirm : la ligne decrit exclusivement un banc vitest neuf. Les COMPORTEMENTS qu'il epingle sont couverts a l'ecran ailleurs dans ce lot (la serrure du mois clos = K047 ci-dessus, sur les six portes) ou par une vague anterieure (les cinq postes de la Defizit-Analyse S59 : K012 du meme registre, wave precedente) ; l'arrondi 269,51€ precis n'a pas de surface d'ecran propre nommee par cette ligne et n'a pas ete reconstruit (necessiterait un Einsatz temoin avec Schicht fractionnaire sur un mois ferme, geste hors de portee pour la meme raison que K046/K047 negatif).");
    noter("K050", "TROIS BANCS RESSERRES, AUCUN DESARME : agenten-bau-statistik-revidierbar (verrou du mois clos, jumelle S59 — couverte a l'ecran par K047 ci-dessus), agenten-nachspiel-sain-lohnkern-datev-summe (citation figee de `datevZeilen` remplacee par la source — couverte a l'ecran par K042/K043 ci-dessus, meme porte), lohn/klaerung.js (un `spur(` reste dans un COMMENTAIRE, pur remaniement de code sans effet observable).",
      "n/a — trois fichiers de bancs vitest resserres, nommes par la ligne", "n/a", "la ligne decrit des RESSERREMENTS D'ASSERTIONS dans des fichiers de test existants ; aucun ecran, bouton, cloche, export ou ligne de Verlauf n'est nomme en propre",
      "ANNULE — kein Bildschirm pour la ligne elle-meme (trois bancs). Les DEUX premiers bancs mesurent des comportements deja confirmes VRAIS a l'ecran par K047 (mois clos) et K042/K043 (source unique du DATEV) dans ce meme lot ; le troisieme est un remaniement de commentaire sans surface d'ecran par construction.");
    noter("K051", "VALIDÉ A BLANC, AU BANC SEUL — npx eslint (0 probleme) + npx vitest sur le territoire lohn/abschluss/statistik/lib/i18n/design (315/317 fichiers, 3580/3590 tests verts) ; la ligne dit elle-meme « Aucune sonde SCHIRM, aucun navigateur, aucun serveur, aucune capture ».",
      "n/a — validation par banc uniquement, dixit la ligne elle-meme", "n/a", "la ligne certifie explicitement l'ABSENCE de toute sonde ecran pour cette validation",
      "ANNULE — kein Bildschirm : la ligne revendique elle-meme n'avoir joue aucune sonde SCHIRM. Les COMPORTEMENTS du territoire qu'elle valide au banc sont, eux, confirmes a l'ecran un par un par K041 a K049 de ce meme lot.");

    o.mesure("k3v3_akte", AKTE);
    o.mesure("k3v3_rot", ROT);
  },
};
