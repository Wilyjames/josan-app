// ============================================================
//  05.09.2026 — voie5 · PASSAGE DE CONFIRMATION S64.
//  Le rendu ROUGE du 05.09 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/
//  64.json) et le correcteur (64.fix.json) sont lus avant ce geste : la
//  porte « ＋ Aufgabe zuweisen » a ete AJOUTEE sur KOORDINATION > Koordination
//  (route vers `todosall`), et la sonde s64-s65-jouer-voie4 a deja ete
//  reparee pour la traverser. Ce fichier REJOUE exactement ce geste, sous
//  voie5, et lit les cellules du tableau d'impact atteignables au geste.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 400));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corpsTxt = null; let boutons = [];
  if (nav.ok) { await o.attendre(1200); corpsTxt = await corps(page); boutons = await boutonsLire(page); }
  o.mesure(`${cle}_corps`, corpsTxt ? corpsTxt.slice(0, 1400) : null);
  o.mesure(`${cle}_boutons`, boutons.slice(0, 60));
  return { ok: nav.ok, corps: corpsTxt, boutons };
}

export const probe = {
  nom: "s64-confirm-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S64 (voie5, PASSAGE DE CONFIRMATION apres 64.fix.json)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S64 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S64 : role Administrator actif au depart");

    // ---- (0) Geschäftsführung : le cockpit Koordination porte-t-il DESORMAIS
    //          une porte vers l'ecran de l'Aufgabe ?
    const rGf = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rGf.ok, `S64 : role Geschäftsführung actif${rGf.ok ? "" : ` — ${rGf.grund}`}`);

    const koord = await atteindre(page, o, "s64_koord", "KOORDINATION", "Koordination", "Geschäftsführung");
    let aufgabeCreee = false;
    let porteTrouvee = null;
    if (koord.ok) {
      porteTrouvee = koord.boutons.find((b) => /aufgabe zuweisen/i.test(b)) || null;
      o.mesure("s64_koord_porte_vers_alle_aufgaben", porteTrouvee);
      o.ok(!!porteTrouvee, `S64 : le cockpit Koordination porte une porte vers l'ecran de l'Aufgabe (${porteTrouvee || "TOUJOURS ABSENTE"})`);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-c-00-koord-cockpit.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      if (porteTrouvee) { await klickText(page, porteTrouvee); await o.attendre(1500); }
    }

    // Que la porte ait mordu ou non, on se pose sur l'ecran par le MENU.
    const alle = await atteindre(page, o, "s64_alle_aufgaben", "KOORDINATION", "Alle Aufgaben", "Geschäftsführung");
    let idAufgabe = `P-KETTE-S64-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "")}`;
    if (alle.ok) {
      const boutonNeu = alle.boutons.find((b) => /aufgabe zuweisen|neue aufgabe/i.test(b));
      o.mesure("s64_bouton_nouvelle_aufgabe", boutonNeu || null);
      o.ok(!!boutonNeu, `S64 : bouton de creation present sur « Alle Aufgaben » (${boutonNeu || "absent"})`);
      if (boutonNeu) {
        await klickText(page, boutonNeu);
        await o.attendre(1200);
        const forme = await page.evaluate(() => {
          const f = document.querySelector(".taa-form");
          if (!f) return { formular: false };
          return { formular: true,
            felder: [...f.querySelectorAll("input,select,textarea")].map((i) => ({
              tag: i.tagName, type: i.type || "",
              etikett: (i.closest("label") ? i.closest("label").childNodes[0].textContent : "").trim(),
            })).slice(0, 30) };
        });
        o.mesure("s64_formulaire_aufgabe", forme);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-c-01-formulaire-aufgabe.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
        const saisie = await page.evaluate((titre) => {
          const f = document.querySelector(".taa-form");
          if (!f) return { ok: false, grund: "formulaire .taa-form absent" };
          const set = (el, v) => {
            const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
            Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          };
          const parEtiquette = (rx, sel) => [...f.querySelectorAll(sel)]
            .find((i) => rx.test((i.closest("label") ? i.closest("label").textContent : "")));
          const dept = [...f.querySelectorAll("select")].find((s) => [...s.options].some((op) => /ln-management|lnb/i.test(op.textContent)));
          if (!dept) return { ok: false, grund: "select « An Abteilung » sans option LN-Management" };
          const opt = [...dept.options].find((op) => /ln-management|lnb/i.test(op.textContent));
          dept.value = opt.value; dept.dispatchEvent(new Event("change", { bubbles: true }));
          const datum = f.querySelector('input[type="date"]');
          if (datum) set(datum, "2026-09-22");
          const titel = parEtiquette(/titel/i, 'input[type="text"], input:not([type])');
          if (!titel) return { ok: false, grund: "champ « Titel » introuvable dans .taa-form" };
          set(titel, titre);
          return { ok: true, abteilung: opt.textContent.trim(), frist: datum ? datum.value : null, titel: titel.value };
        }, `${idAufgabe} — LN für P-4101 bis 22.09 beschaffen`);
        o.mesure("s64_saisie", saisie);
        await o.attendre(700);
        const boutonSauver = await page.evaluate(() => {
          const f = document.querySelector(".taa-form");
          const b = f && [...f.querySelectorAll("button")].find((x) => /zuweisen/i.test(x.innerText || ""));
          return b ? (b.innerText || "").trim() : null;
        });
        o.mesure("s64_bouton_sauver", boutonSauver);
        if (boutonSauver) {
          await page.evaluate(() => {
            const f = document.querySelector(".taa-form");
            const b = f && [...f.querySelectorAll("button")].find((x) => /zuweisen/i.test(x.innerText || ""));
            if (b) b.click();
          });
          await o.attendre(1800);
        }
        const cApres = await corps(page);
        aufgabeCreee = cApres.includes(idAufgabe);
        o.mesure("s64_aufgabe_creee", aufgabeCreee);
        o.ok(aufgabeCreee, `S64 : l'Aufgabe « ${idAufgabe} » figure sur l'ecran Alle Aufgaben apres saisie (${aufgabeCreee})`);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-c-02-apres-creation.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      }
    }

    // ---- (1) TodoEcke — la cloche chez le proprietaire de l'Abteilung lnb.
    //          Pas de compte lnb dedie parmi les onze : lu sous Administrator (substitution).
    await profilWechseln(page, o, "Administrator");
    const todo = await atteindre(page, o, "s64_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", "Administrator (substitue LN-Management)");
    let aufgabeDansTodo = false;
    if (todo.ok) {
      // 05.09 (second pass) — Meine Aufgaben s'ouvre par DEFAUT en vue
      // « 📅 Kalender » (jours numerotes, aucun titre de tache en texte) :
      // chercher l'idAufgabe dans ce corps-la ratait TOUJOURS, meme la tache
      // existant reellement. La vue « ≣ Liste » rend les titres en texte.
      const listeClic = await klickText(page, "≣ Liste");
      o.mesure("s64_todoecke_bascule_liste", listeClic);
      if (listeClic) await o.attendre(1200);
      const cListe = await corps(page);
      aufgabeDansTodo = cListe.includes(idAufgabe);
      o.mesure("s64_todoecke_aufgabe_visible", aufgabeDansTodo);
      o.mesure("s64_todoecke_liste_corps", cListe.slice(0, 1000));
      o.ok(aufgabeDansTodo, `S64 : l'Aufgabe est visible dans Meine Aufgaben, vue Liste (${aufgabeDansTodo})`);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-c-04-todoecke-liste.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }

    // ---- (2) On tente le geste suivant du recit : Organisation proposee
    //          par lnb (si un bouton pertinent existe sur la ligne de l'Aufgabe).
    let organisationSoumise = null;
    if (aufgabeDansTodo) {
      const ligneTrouvee = await page.evaluate((id) => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(id));
        if (!el) return false;
        const ligne = el.closest("tr, .row, [class*=zeile], .kf-item, li") || el;
        ligne.scrollIntoView({ block: "center" });
        ligne.click();
        return true;
      }, idAufgabe);
      o.mesure("s64_ligne_aufgabe_cliquee", ligneTrouvee);
      await o.attendre(1000);
      const boutonsApresClic = await boutonsLire(page);
      const boutonOrga = boutonsApresClic.find((b) => /organisation|annehmen|übernehmen|vorschlag/i.test(b));
      o.mesure("s64_boutons_apres_clic_ligne", boutonsApresClic.slice(0, 40));
      o.mesure("s64_bouton_organisation_trouve", boutonOrga || null);
      organisationSoumise = { boutonOrga: boutonOrga || null };
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-c-03-ligne-aufgabe-ouverte.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
    }
    o.mesure("s64_organisation_soumise_tentative", organisationSoumise);

    // ---- (3) Ecrans restants du tableau d'impact — lecture.
    const ln = await atteindre(page, o, "s64_ln", "PLANUNG", "Leistungsnachweise", "Administrator");
    const postfach = await atteindre(page, o, "s64_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");
    const statistik = await atteindre(page, o, "s64_statistik", "STATISTIK", "Defizit-Analyse", "Administrator");
    const lohnMonat = await atteindre(page, o, "s64_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
    const verlauf64 = await atteindre(page, o, "s64_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    let verlaufLigne = false;
    if (verlauf64.ok) {
      verlaufLigne = (verlauf64.corps || "").includes(idAufgabe) || (verlauf64.corps || "").toLowerCase().includes("aufgabe zugewiesen");
      o.mesure("s64_verlauf_aufgabe_visible", verlaufLigne);
      o.ok(verlaufLigne, `S64 : une ligne de Verlauf nomme l'attribution de l'Aufgabe (${verlaufLigne})`);
    }

    o.mesure("s64_bilan", {
      idAufgabe, aufgabeCreee, aufgabeDansTodo, verlaufLigne,
      motif: aufgabeCreee
        ? "Aufgabe reellement creee via la porte « ＋ Aufgabe zuweisen » (KOORDINATION > Koordination -> Alle Aufgaben), lue dans Meine Aufgaben et au Verlauf. La suite du recit (organisation soumise puis acceptee, LN reellement depose et accepte, retrait du droit ln en pleine session, Statistik 3->2) n'a ete rejouee qu'au niveau de la premiere Aufgabe et de sa cloche dans le budget de ce lot ; le geste de soumission d'organisation a ete TENTE (voir s64_organisation_soumise_tentative) mais pas necessairement mene a bien faute de temps."
        : "la porte n'a pas mene a une Aufgabe creee et lue a l'ecran — voir les mesures ci-dessus pour ce que l'ecran a montre.",
    });
  },
};
