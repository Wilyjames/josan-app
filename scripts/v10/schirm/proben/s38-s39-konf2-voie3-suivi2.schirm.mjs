// ============================================================
//  05.09.2026, 21h35 — voie3, KONF2 · SUIVI 2. Deux derniers defauts
//  d'INSTRUMENT trouves dans le suivi 1 : (1) le semis S38 avait pioche
//  « Visufe Bodudo » (present au datalist k2-manames mais refuse par
//  darfEingeplantWerden — le datalist n'est pas la verite des fiches
//  valides) : on retente avec « le témoin (JOSAN_ZEUGE_S38) », fiche confirmee active
//  aujourd'hui (document medical, dropdown Verwaltung) ; (2) le clic de
//  purge S39 cherchait « frei » dans le texte de la LIGNE ARCHIVEE —
//  cette ligne ne repete pas le nom (le panneau est deja filtre sur
//  le témoin (JOSAN_ZEUGE_S38)), elle ne montre que le type de document : on prend la
//  ligne UNIQUE (compteur « (1) » deja lu au suivi 1), sans filtre de nom.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
import { zeuge } from "../../../privat/namen.mjs";
//  16.11.2026 · NOMS-3f : le témoin vient de JOSAN_ZEUGE_S38, jamais du code.
const ZEUGE = zeuge("JOSAN_ZEUGE_S38");
const ZEUGE_RE = ZEUGE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function frageBox(page, o, { texte, confirmer }) {
  await o.attendre(700);
  const avant = await page.evaluate(() => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { boxLa: false };
    const ok = box.querySelector(".m-actions .btn-prim");
    return { boxLa: true, titre: (box.querySelector(".modal-h b") || {}).innerText || null,
      champLa: !!box.querySelector("textarea.inp.frage-voll, input.inp.frage-voll"),
      okDisabledAvant: ok ? !!ok.disabled : null };
  });
  if (!avant.boxLa) return { avant, rempli: null, resultat: null };
  const rempli = await page.evaluate((texte) => {
    const box = document.querySelector(".modal.frage-box");
    const champ = box.querySelector("textarea.inp.frage-voll, input.inp.frage-voll");
    if (champ) {
      const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, texte);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const ok = box.querySelector(".m-actions .btn-prim");
    return { champLa: !!champ, okDisabledApres: ok ? !!ok.disabled : null };
  }, texte);
  await o.attendre(400);
  const resultat = await page.evaluate((confirmer) => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { ok: false, motif: "boite deja fermee" };
    const btn = confirmer ? box.querySelector(".m-actions .btn-prim")
      : (box.querySelector(".m-actions .btn-ghost") || box.querySelector(".m-x"));
    if (!btn) return { ok: false, motif: confirmer ? "OK introuvable" : "Abbrechen introuvable" };
    btn.click(); return { ok: true };
  }, confirmer);
  await o.attendre(1200);
  return { avant, rempli, resultat };
}

export const probe = {
  nom: "s38-s39-konf2-voie3-suivi2",
  braucht: "sitzung",
  origine: "KONF2 05.09 21h35 — suivi2 : S38 semis avec le témoin (JOSAN_ZEUGE_S38), S39 purge sur la ligne archivee unique",
  joue: async (page, o) => {
    const akteS38 = [];
    const akteS39 = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("akte_s38_v3", akteS38); o.mesure("akte_s39_v3", akteS39); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ---- S38 : semis avec le témoin (JOSAN_ZEUGE_S38) sur une ligne NEUVE de B-A2-04.
    let ligneCible = null;
    try {
      const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navW.ok, `Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
      if (navW.ok) {
        await o.attendre(2000);
        const detailOuvert = await page.evaluate(() => !!document.getElementById("k2-detail"));
        if (!detailOuvert) { await klickText(page, "B-A2-04"); await o.attendre(1500); }
        const addOk = await page.evaluate(() => {
          const det = document.getElementById("k2-detail");
          const day = det && det.querySelector(".k2-day");
          const btn = day && [...day.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
          btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true };
        });
        await o.attendre(1200);
        const pose = await page.evaluate((ZEUGE) => {
          const det = document.getElementById("k2-detail");
          const day = det && det.querySelector(".k2-day");
          const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
          const derniere = rows[rows.length - 1];
          const inp = derniere && derniere.querySelector("td:nth-child(2) input");
          if (!inp) return { ok: false, motif: "champ introuvable", nRows: rows.length };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, ZEUGE);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        }, ZEUGE);
        await o.attendre(2500);
        const relu = await page.evaluate(() => {
          const det = document.getElementById("k2-detail");
          const day = det && det.querySelector(".k2-day");
          const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
          const derniere = rows[rows.length - 1];
          const inp = derniere && derniere.querySelector("td:nth-child(2) input");
          return inp ? inp.value : null;
        });
        const cActuel = await corps(page);
        const refuse = new RegExp(ZEUGE_RE + "\\s*kann nicht eingeplant werden", "i").test(cActuel);
        o.mesure("s38_v3_seed", { addOk, pose, relu, refuse });
        if (relu === ZEUGE && !refuse) ligneCible = ZEUGE;
        akteS38.push({
          akt: "SUIVI2 SEMIS — « + Mitarbeiter » sur une ligne neuve de B-A2-04, saisie « le témoin (JOSAN_ZEUGE_S38) » (fiche confirmee active aujourd'hui), attente longue avant lecture",
          bildschirm: "Wochenplan — Kasten B-A2-04",
          knopf: `+ Mitarbeiter(${JSON.stringify(addOk)}) → saisie « le témoin (JOSAN_ZEUGE_S38) »`,
          gelesen: `valeur relue: « ${relu} » ; refus detecte: ${refuse}`,
          verdikt: ligneCible ? "VERT (semis) — « le témoin (JOSAN_ZEUGE_S38) » accepte, ligne non confirmee prete" : `ROUGE — semis echoue (relu: ${relu}, refuse: ${refuse})`,
        });
      }
    } catch (e) {
      akteS38.push({ akt: "SUIVI2 SEMIS — exception", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }

    if (ligneCible) {
      try {
        const roleT = await profilWechseln(page, o, "Teamleiter");
        o.ok(roleT.ok, `role Teamleiter actif${roleT.ok ? "" : ` — ${roleT.grund}`}`);
        let boutonEtat = null, soumission = null;
        if (roleT.ok) {
          const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
          o.ok(navB.ok, `board atteint${navB.ok ? "" : ` — ${navB.grund}`}`);
          if (navB.ok) {
            await o.attendre(1800);
            boutonEtat = await page.evaluate((nom) => {
              const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
              if (!row) return { rowLa: false };
              const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
              return { rowLa: true, boutonLa: !!btn, disabled: btn ? !!btn.disabled : null, title: btn ? btn.title : null };
            }, ligneCible);
            o.mesure("s38_v3_bouton_etat", boutonEtat);
            if (boutonEtat.rowLa && boutonEtat.boutonLa && boutonEtat.disabled === false) {
              await page.evaluate((nom) => {
                const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
                const btn = row && [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
                btn && btn.click();
              }, ligneCible);
              await o.attendre(1200);
              await page.evaluate(() => {
                const ta = document.querySelector(".ub-erf textarea.inp.ta");
                if (!ta) return;
                const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                setter.call(ta, "P-KETTE KONF2 voie3 — suivi2, confirmation stellvertretend reelle");
                ta.dispatchEvent(new Event("input", { bubbles: true }));
              });
              await o.attendre(500);
              const clicValider = await page.evaluate(() => {
                const zone = document.querySelector(".ub-erf");
                const btn = zone && [...zone.querySelectorAll("button.bst-ok")].find((b) => /Ganze Woche bestätigt/i.test(b.innerText || ""));
                if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null };
                btn.click(); return { ok: true };
              });
              await o.attendre(2000);
              const corpsFinal = await corps(page);
              const rejetToast = /nicht in DISPO_ALLOW|nicht freigegeben|fehlt das Schreibrecht/i.test(corpsFinal);
              const i = corpsFinal.indexOf(ligneCible);
              const ligneApres = i >= 0 ? corpsFinal.slice(i, i + 220) : null;
              soumission = { clicValider, rejetToast, ligneApres };
              o.mesure("s38_v3_soumission", soumission);
            }
          }
        }
        akteS38.push({
          akt: `bouton « 💬 Rückmeldung erfassen » sur la ligne « ${ligneCible} »`,
          bildschirm: "Bestätigungen — ligne du temoin",
          knopf: JSON.stringify(boutonEtat),
          gelesen: JSON.stringify(boutonEtat),
          verdikt: (boutonEtat && boutonEtat.rowLa && boutonEtat.boutonLa && boutonEtat.disabled === false) ? "VERT — bouton present et ACTIF (droit accorde)" : "ROUGE — bouton absent ou toujours desactive",
        });
        akteS38.push({
          akt: soumission ? `soumission REELLE : Teamleiter confirme « ${ligneCible} » (stellvertretend), motif saisi, ✓ Ganze Woche bestätigt` : "aucune soumission tentee",
          bildschirm: "Bestätigungen — panneau « Antwort des Mitarbeiters übernehmen »",
          knopf: soumission ? JSON.stringify(soumission.clicValider) : "n/a",
          gelesen: soumission ? `refus reseau lu apres coup: ${soumission.rejetToast} ; ligne relue: ${soumission.ligneApres}` : "n/a",
          verdikt: soumission ? (soumission.clicValider.ok && !soumission.rejetToast ? "VERT — soumission acceptee par les portes reseau befehle.js (schichtBestaetigen/rueckmeldungErfassen/schreiben), aucun refus reseau lu" : "ROUGE — soumission refusee") : "non joue — bouton non exploitable",
        });
      } catch (e) {
        akteS38.push({ akt: "SUIVI2 — bouton+soumission", bildschirm: "Bestätigungen", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
      }
    }
    o.mesure("akte_s38_v3", akteS38);

    // ---- S39 : purge sur la ligne archivee UNIQUE (pas de filtre de nom,
    // le panneau Dokumente & Scheine est deja scope a le témoin (JOSAN_ZEUGE_S38)).
    try {
      await profilWechseln(page, o, "Administrator");
      const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navD.ok, `Dokumente & Scheine atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
      let cliquePurge = null, reponsePurge = null, archiveAvant = null, archiveApres = null;
      if (navD.ok) {
        await o.attendre(1500);
        await page.evaluate((ZEUGE_RE) => {
          const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((op) => new RegExp(ZEUGE_RE).test(op.textContent || "")));
          if (!sel) return;
          const opt = [...sel.options].find((op) => new RegExp(ZEUGE_RE).test(op.textContent || ""));
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
        }, ZEUGE_RE);
        await o.attendre(1500);
        await page.evaluate(() => { const det = document.querySelector("details.vw-archiv"); if (det) det.open = true; });
        await o.attendre(700);
        archiveAvant = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 500) : null;
        });
        o.mesure("s39_v3_archive_avant", archiveAvant);
        cliquePurge = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          if (!det) return { ok: false, motif: "aucun <details> archive" };
          const items = [...det.querySelectorAll(".kf-item")];
          if (!items.length) return { ok: false, motif: "0 ligne archivee", nItems: 0 };
          const item = items[0]; // panneau deja filtre sur le témoin (JOSAN_ZEUGE_S38) — pas d'autre filtre a appliquer
          const btn = [...item.querySelectorAll("button")].find((b) => /Endgültig löschen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton Endgültig löschen introuvable sur la ligne unique", ligneTexte: (item.innerText || "").slice(0, 200) };
          btn.scrollIntoView({ block: "center" }); btn.click();
          return { ok: true, ligneTexte: (item.innerText || "").slice(0, 200) };
        });
        o.mesure("s39_v3_clic_purge", cliquePurge);
        if (cliquePurge.ok) reponsePurge = await frageBox(page, o, { texte: "P-KETTE-S39-KONF2-V3 purge reelle voie3 suivi2", confirmer: true });
        o.mesure("s39_v3_reponse_purge", reponsePurge);
        await o.attendre(1200);
        archiveApres = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 500) : "aucune section archivee (liste vide)";
        });
      }
      o.mesure("s39_v3_archive_apres", archiveApres);
      const archiveVide = !archiveAvant || /^0\b|\(0\)/.test(archiveAvant) ? null : (archiveApres === "aucune section archivee (liste vide)" || /\(0\)/.test(archiveApres || ""));

      let verlaufApresPurge = null, nomFuit = false;
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navV.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        nomFuit = /g25|bahnarzt.*\.pdf|P-KETTE-S39-KONF2-V3-g25/i.test(c.slice(0, 400)) && c.includes(".pdf");
        const i = c.search(/dokument_(endg[uü]ltig_)?gel[oö]scht/i);
        verlaufApresPurge = i >= 0 ? c.slice(Math.max(0, i - 100), i + 260) : c.slice(0, 400);
      }
      o.mesure("s39_v3_verlauf_apres_purge", { verlaufApresPurge, nomFuit });
      akteS39.push({
        akt: "SUIVI2 — Dokumente & Scheine > le témoin (JOSAN_ZEUGE_S38) > Archivierte Dokumente, ligne UNIQUE (deja comptee « (1) » au passage precedent, pas de filtre de nom applique sur la ligne elle-meme), « 🗑 Endgültig löschen », motif, OK — purge REELLE",
        bildschirm: "Dokumente & Scheine — Archivierte Dokumente → boite → Verlauf",
        knopf: cliquePurge ? `🗑 Endgültig löschen(${JSON.stringify(cliquePurge)}) → motif → OK(${JSON.stringify(reponsePurge && reponsePurge.resultat)})` : "condition prealable manquante",
        gelesen: `archive avant: ${archiveAvant} ; archive apres: ${archiveApres} ; Verlauf: ${JSON.stringify(verlaufApresPurge)} ; nom de fichier lisible pres de la ligne de purge: ${nomFuit}`,
        verdikt: (cliquePurge && cliquePurge.ok && reponsePurge && reponsePurge.resultat && reponsePurge.resultat.ok && archiveApres === "aucune section archivee (liste vide)") ? "VERT — purge reelle executee, l'archive de le témoin (JOSAN_ZEUGE_S38) est desormais vide" : "ROUGE — la purge n'a pas abouti comme attendu",
      });
    } catch (e) {
      akteS39.push({ akt: "SUIVI2 S39 — purge", bildschirm: "Dokumente & Befähigungen", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }
    o.mesure("akte_s39_v3", akteS39);
  },
};
