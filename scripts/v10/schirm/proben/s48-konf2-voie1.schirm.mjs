// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN de 48.fix.json
//  repariert[] (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/48.fix.json).
//  Ordre de le propriétaire : on NE rejoue PAS le scenario entier, UNIQUEMENT les
//  lignes repariert[].
//
//  repariert[0] — colonne « Gültig bis » (FuehrerscheinPanel) en clair,
//    jamais ISO : lu directement sur la valeur AU SOL, sans rien ecrire.
//  repariert[1] — FahrzeugProtokollSheet (Übernahme) : le refus dit
//    « Führerschein abgelaufen seit JJ.MM.AAAA », jamais l'ISO. Exige un
//    permis REELLEMENT expire (passe) : pose temporaire, lu, RESTAURE.
//  repariert[2] — memes toasts (fsMelden/fsRefusZeitraum) : meme geste,
//    lu au toast de refus de tuZuordnen.
//  repariert[3] — fahrbereitAm/fgAktualitaet, LUS non modifies par le
//    correcteur, preuve UNIQUEMENT par banc : kein Bildschirm (aucune
//    ligne d'app touchee, et le propriétaire interdit de rejouer le scenario
//    pour construire l'equipage P-FG-* au 10.09 que cela exigerait).
//  repariert[4] — Sonde korrigiert — wieder gespielt : _s48-action-voie3.mjs
//    (optionDesFahrers isole l'<option> DANS LE DOM, jamais par proximite
//    de texte) + sa restauration _s48-restore-voie3.mjs, TELLES QUELLES.
//
//  Le permis de Braun est un objet PARTAGE (troupe Auteur 3, S41-S60) :
//  chaque etape qui le change le restaure en finally, a la valeur
//  canonique 12.03.2029 deja etablie par toutes les voies precedentes.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { probe as s48Action } from "./_s48-action-voie3.mjs";
import { probe as s48Restore } from "./_s48-restore-voie3.mjs";

const DATE_CANONIQUE = "2029-03-12";
const DATE_CANONIQUE_DE = "12.03.2029";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

const zeileBraunTexte = (page) => page.evaluate(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const row = rows.find((r) => /BRAUN/i.test(r.innerText || ""));
  return row ? (row.innerText || "").replace(/\s+/g, " ").trim() : null;
});

async function ouvrirEditionBraun(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((r) => /BRAUN/i.test(r.innerText || ""));
    if (!row) return "ligne_absente";
    const btn = row.querySelector("button.linkbtn, button");
    if (!btn) return "bouton_absent";
    btn.click();
    return "clique";
  });
}

async function poserDate(page, iso) {
  return page.evaluate((val) => {
    const input = document.querySelector('input[type="date"]');
    if (!input) return "input_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok:" + input.value;
  }, iso);
}

async function changerGueltigBis(page, o, cle, iso) {
  const editOk = await ouvrirEditionBraun(page);
  o.ok(editOk === "clique", `${cle} : edition du permis de Braun ouverte (lu: ${editOk})`);
  if (editOk !== "clique") return false;
  await o.attendre(700);
  const pose = await poserDate(page, iso);
  o.mesure(`${cle}_date_posee`, pose);
  const clicSpeichern = await klickText(page, "Speichern");
  o.ok(clicSpeichern, `${cle} : « Speichern » clique`);
  await o.attendre(1200);
  return true;
}

export const probe = {
  nom: "s48-konf2-voie1",
  braucht: "sitzung",
  origine: "KONF2 voie1 — SZENARIEN-100-LAUF/2026-09-05/48.fix.json repariert[] (ordre de le propriétaire, 05.09 19h30/19h50)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s48k : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s48k : Administrator actif au depart");

    // ---------- repariert[0] : colonne « Gültig bis » en clair, jamais ISO (lecture seule) ----------
    await profilWechseln(page, o, "Fuhrpark");
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    o.ok(navFs.ok, `s48k : Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
    if (!navFs.ok) return;
    await o.attendre(1000);
    const ligneBase = await zeileBraunTexte(page);
    o.mesure("s48k_ligne_braun_baseline", ligneBase);
    const baselineAllemand = !!ligneBase && /\b\d{2}\.\d{2}\.\d{4}\b/.test(ligneBase);
    const baselineIso = !!ligneBase && /\b\d{4}-\d{2}-\d{2}\b/.test(ligneBase);
    o.ok(baselineAllemand && !baselineIso,
      `s48k repariert[0] : colonne « Gültig bis » de Braun rendue en clair (DD.MM.AAAA), jamais en ISO brut (lu ligne: « ${ligneBase} »)`);

    // ---------- repariert[4] : Sonde korrigiert — wieder gespielt (telle quelle au depot) ----------
    o.mesure("s48k_acte_sonde", "Sonde korrigiert — wieder gespielt : _s48-action-voie3.mjs (optionDesFahrers isole l'<option> dans le DOM)");
    try {
      await s48Action.joue(page, o);
    } catch (e) {
      o.ok(false, `s48k : _s48-action-voie3 (sonde corrigee) a jete — ${String(e).slice(0, 300)}`);
    } finally {
      try { await s48Restore.joue(page, o); } catch (e) {
        o.ok(false, `s48k : _s48-restore-voie3 (restauration) a jete — ${String(e).slice(0, 300)}`);
      }
    }

    // ---------- repariert[1] et repariert[2] : refus REELLEMENT expire (date passee) ----------
    let restaurationNecessaire = false;
    try {
      await profilWechseln(page, o, "Administrator");
      await profilWechseln(page, o, "Fuhrpark");
      const navFs2 = await naviZu(page, o, "FUHRPARK", "Führerscheine");
      o.ok(navFs2.ok, `s48k : Führerscheine ré-atteint pour le geste minimal${navFs2.ok ? "" : ` — ${navFs2.grund}`}`);
      if (!navFs2.ok) return;
      await o.attendre(1000);

      const EXPIRE_ISO = "2026-08-15"; // dans le passe reel du lauf (05.09.2026) — ni la Klasse ni le Nummer ne bougent
      const changeOk = await changerGueltigBis(page, o, "s48k_expire", EXPIRE_ISO);
      if (changeOk) {
        restaurationNecessaire = true;
        const ligneExpiree = await zeileBraunTexte(page);
        o.mesure("s48k_ligne_braun_expiree", ligneExpiree);

        // ------------------------------------------------------------
        //  05.09.2026 (KONF2, voie1, complement d'instrument) — LE SHEET
        //  N'EST PAS SOUS « Auto ↔ Mitarbeiter » (fzzuord, ZuordnungTab) :
        //  le bouton « 📝 Protokoll unterschreiben » vit sous « FUHRPARK >
        //  Übergabe-Protokolle » (fzprotokoll, ProtokollTab — App.jsx
        //  l.1867). Lu dans FuhrparkBereich.jsx : ZuordnungKarte (fzzuord)
        //  n'offre qu'un <select> de conducteur, jamais de bouton Protokoll.
        //  Meme fichier, ligne 113-115 : le champ « Mitarbeiter » du sheet
        //  est un <input list="fz-prot-ma"> (datalist), PAS un <select> —
        //  la lecture precedente cherchait le mauvais controle.
        // ------------------------------------------------------------
        const navFz = await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
        o.ok(navFz.ok, `s48k : Übergabe-Protokolle atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
        if (navFz.ok) {
          await o.attendre(1200);

          // repariert[1] : FahrzeugProtokollSheet (Übernahme) — n'importe
          // quel vehicule convient (le sheet demande QUI reprend les cles,
          // independamment de la Zuordnung en cours) ; on prefere -412 si
          // present (troupe partagee S47), sinon le premier de la liste.
          const clicProtokoll = await page.evaluate(() => {
            const cartes = [...document.querySelectorAll(".kf-item")];
            if (!cartes.length) return "carte_absente";
            const carte = cartes.find((el) => /412/.test(el.innerText || "")) || cartes[0];
            const btn = [...carte.querySelectorAll("button")].find((b) => /Protokoll unterschreiben/i.test(b.innerText || ""));
            if (!btn) return "bouton_protokoll_absent";
            btn.click();
            return "clique";
          });
          o.mesure("s48k_clic_protokoll", clicProtokoll);
          if (clicProtokoll === "clique") {
            await o.attendre(1000);
            await klickText(page, "➡ Übernahme");
            await o.attendre(700);
            const maPose = await page.evaluate((nom) => {
              const champ = document.querySelector('input[list="fz-prot-ma"]');
              if (!champ) return "champ_absent";
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(champ, nom);
              champ.dispatchEvent(new Event("input", { bubbles: true }));
              champ.dispatchEvent(new Event("change", { bubbles: true }));
              return "ok:" + champ.value;
            }, "P-MA-BRAUN (Kai Braun)");
            o.mesure("s48k_sheet_ma_pose", maPose);
            await o.attendre(900);
            const sheetTexte = await page.evaluate(() => {
              const sheet = document.querySelector(".modal-bg .modal, [class*=sheet]");
              return sheet ? (sheet.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500) : null;
            });
            o.mesure("s48k_sheet_texte", sheetTexte);
            const wortAllemand = /F.hrerschein abgelaufen seit \d{2}\.\d{2}\.\d{4}/i.test(sheetTexte || "");
            const isoPresent = /\d{4}-\d{2}-\d{2}/.test(sheetTexte || "");
            o.ok(wortAllemand && !isoPresent,
              `s48k repariert[1] : FahrzeugProtokollSheet (Übernahme) refuse avec « Führerschein abgelaufen seit JJ.MM.AAAA », jamais ISO (lu: « ${sheetTexte} »)`);
            const clicFermer = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /^(Abbrechen|Schließen|✕)$/i.test((x.innerText || "").trim()));
              if (b) { b.click(); return true; } return false;
            });
            o.mesure("s48k_sheet_ferme", clicFermer);
            await o.attendre(500);
          }

          // repariert[2] : toast fsMelden (tuZuordnen refuse a la porte, aucune ecriture)
          // — ce <select> conducteur vit sur fzzuord (ZuordnungKarte), un
          // ecran DIFFERENT de fzprotokoll ou l'on vient de lire repariert[1] :
          // on y retourne explicitement, plutot que de supposer le meme DOM.
          const navFzZuord2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
          o.ok(navFzZuord2.ok, `s48k : retour « Auto ↔ Mitarbeiter » pour repariert[2]${navFzZuord2.ok ? "" : ` — ${navFzZuord2.grund}`}`);
          if (navFzZuord2.ok) await o.attendre(1200);
          const tentative = await page.evaluate(() => {
            const cartes = [...document.querySelectorAll(".kf-item")];
            for (const carte of cartes) {
              const sel = [...carte.querySelectorAll("select")].find((s) => [...s.options].some((op) => /Braun/i.test(op.textContent || "")));
              if (!sel) continue;
              const opt = [...sel.options].find((op) => /Braun/i.test(op.textContent || ""));
              if (!opt) continue;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, opt.value);
              sel.dispatchEvent(new Event("change", { bubbles: true }));
              return "ok";
            }
            return "aucun_select_avec_braun";
          });
          o.mesure("s48k_tentative_zuordnen_expire", tentative);
          await o.attendre(800);
          const toastTexte = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.innerText).join(" | "));
          o.mesure("s48k_toast_texte", toastTexte);
          const toastAllemand = /F.hrerschein abgelaufen seit \d{2}\.\d{2}\.\d{4}/i.test(toastTexte || "");
          const toastIso = /\d{4}-\d{2}-\d{2}/.test(toastTexte || "");
          o.ok(tentative === "ok" && toastAllemand && !toastIso,
            `s48k repariert[2] : le toast de refus (fsMelden, tuZuordnen refuse a la porte) dit « Führerschein abgelaufen seit JJ.MM.AAAA », jamais ISO (lu: « ${toastTexte} »)`);
        }
      }
    } finally {
      if (restaurationNecessaire) {
        await profilWechseln(page, o, "Administrator");
        await profilWechseln(page, o, "Fuhrpark");
        const navFsR = await naviZu(page, o, "FUHRPARK", "Führerscheine");
        if (navFsR.ok) {
          await o.attendre(1000);
          await changerGueltigBis(page, o, "s48k_restore", DATE_CANONIQUE);
          const ligneR = await zeileBraunTexte(page);
          o.mesure("s48k_ligne_braun_apres_restauration", ligneR);
          o.ok(!!ligneR && ligneR.includes(DATE_CANONIQUE_DE),
            `s48k : RENDU — permis de Braun restaure a sa valeur canonique 12.03.2029 (troupe partagee S41-S60) (lu: « ${ligneR} »)`);
        } else {
          o.ok(false, `s48k : RESTAURATION IMPOSSIBLE — Führerscheine non ré-atteint (${navFsR.grund})`);
        }
      }
    }

    // ---------- repariert[3] : fahrbereitAm/fgAktualitaet — LUS non modifies, preuve bench uniquement ----------
    o.mesure("s48k_repariert3_kein_bildschirm",
      "src/modules/fahrgemeinschaft/logic.js (fahrbereitAm, fgAktualitaet §14) — LUS, NON MODIFIES par le correcteur ; "
      + "preuve donnee UNIQUEMENT par banc (agenten-szenario-s48 etage 3, cellules 11-14). Le mecanisme suppose un "
      + "equipage P-FG-* pose au 10.09 (futur) : le construire reviendrait a rejouer le scenario, que le propriétaire a "
      + "explicitement exclu pour ce passage (19h50 : « je ne veux JUSTE que tu confirmes les corrections a l'ecran »). "
      + "kein Bildschirm — aucun code d'app n'a change de ce cote.");
  },
};
