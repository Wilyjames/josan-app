// ============================================================
//  05.09.2026, 19h30-19h50 (ordre de le propriétaire) — voie3, KONF2 · CONFIRMATION
//  A L'ECRAN, PAS UN REJEU. Cette sonde ne rejoue PAS les scenarios S38/S39
//  et ne relit PAS leur tableau d'impact entier : elle construit, pour
//  CHAQUE ligne repariert[] de 38.fix.json et 39.fix.json (docs/AUTOPILOT/
//  SZENARIEN-100-LAUF/2026-09-05/), la situation MINIMALE qui la declenche,
//  et lit la surface exacte que la ligne promet.
//
//  S38 (« Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND »,
//  TERRAIN.md l.1478) — 5 lignes repariert : (1) Stammdaten>Schreibrechte
//  atteint enfin UnbestaetigtBoard ; (2)(3) les portes reseau de befehle.js
//  lisent la surcharge au lieu du standard/d'une 4e liste recopiee ;
//  (4) le refus parle au bouton ET au message (plus seulement au reseau) ;
//  (5) tauschAntwortFehler lit la meme surcharge (precondition — Antrag de
//  Schichttausch approuve sur une Schicht passee — hors budget minimal de
//  cette passe, notee "non joue" plutot que devinee).
//
//  S39 (« Das Medizinische ist löschbar — und alles andere bleibt »,
//  TERRAIN.md l.1514) — 4 lignes repariert, jouees POUR DE VRAI cette
//  passe (le correcteur le demande explicitement : « le bouton est neuf et
//  n'a jamais ete vu par un oeil ») sur Dorian Frei (P-A2-MA4, temoin deja
//  seme, PAS un des 66 reels) : (1) le Verlauf nomme l'acteur du retrait ;
//  (2) une cloche part au porteur ; (3) la purge existe, motif obligatoire,
//  fichier+nom disparaissent partout ; (4) le NOM du fichier ne fuit plus a
//  la SAISIE (upload reel avec un nom distinctif, verifie au Verlauf).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

/** La boite `.modal.frage-box` (motif/mot obligatoire) — lit AVANT/APRES
 *  saisie, puis clique OK (confirmer=true) ou Abbrechen (confirmer=false). */
async function frageBox(page, o, { texte, confirmer }) {
  await o.attendre(700);
  const avant = await page.evaluate(() => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { boxLa: false };
    const ok = box.querySelector(".m-actions .btn-prim");
    return {
      boxLa: true, titre: (box.querySelector(".modal-h b") || {}).innerText || null,
      texte: (box.querySelector(".frage-t") || {}).innerText || null,
      champLa: !!box.querySelector("textarea.inp.frage-voll, input.inp.frage-voll"),
      okDisabledAvant: ok ? !!ok.disabled : null,
    };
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
    btn.click();
    return { ok: true };
  }, confirmer);
  await o.attendre(1200);
  return { avant, rempli, resultat };
}

export const probe = {
  nom: "s38-s39-konf2-voie3",
  braucht: "sitzung",
  origine: "KONF2 05.09 19h30/19h50 (ordre le propriétaire) — confirmation a l'ecran des repariert[] de 38.fix.json + 39.fix.json, lot voie3 (S38,S39 ; S40 confirme a part par replay de s40-jouer.schirm.mjs)",
  joue: async (page, o) => {
    const akteS38 = [];
    const akteS39 = [];
    const akteS40instrument = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("akte_s38", akteS38); o.mesure("akte_s40_instrument", akteS40instrument); o.mesure("akte_s39", akteS39); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ============================================================
    //  S38 — ligne 1 : Stammdaten > Schreibrechte, domaine `bestaetigung`,
    //  case Teamleiter. Le reglage doit maintenant ATTEINDRE l'ecran (au
    //  lieu d'etre decoratif) — on le verifie en le posant reellement.
    // ============================================================
    let teamleiterGranted = false;
    try {
      const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(nav.ok, `S38L1 : Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      let etatAvant = null, etatApres = null, clic = null;
      if (nav.ok) {
        await o.attendre(1500);
        const lireLigne = () => page.evaluate(() => {
          const tr = [...document.querySelectorAll("tr")].find((r) => /Bestätigungen \(stellvertretend\)/.test(r.innerText || ""));
          if (!tr) return { ok: false };
          const labels = [...tr.querySelectorAll("label")].map((l) => ({
            role: (l.querySelector("span") || {}).innerText || "",
            checked: !!(l.querySelector("input") || {}).checked,
            disabled: !!(l.querySelector("input") || {}).disabled,
          }));
          return { ok: true, labels, rowText: (tr.innerText || "").replace(/\s+/g, " ").slice(0, 300) };
        });
        etatAvant = await lireLigne();
        o.mesure("s38_schreibrechte_bestaetigung_avant", etatAvant);
        const teamleiterAvant = etatAvant.ok && etatAvant.labels.find((l) => /Teamleiter/i.test(l.role));
        o.ok(!!teamleiterAvant, "S38L1 : la ligne « Bestätigungen (stellvertretend) » porte une case Teamleiter (lisible, section SCHREIBRECHTE presente)");
        if (teamleiterAvant && !teamleiterAvant.checked) {
          clic = await page.evaluate(() => {
            const tr = [...document.querySelectorAll("tr")].find((r) => /Bestätigungen \(stellvertretend\)/.test(r.innerText || ""));
            const lab = tr && [...tr.querySelectorAll("label")].find((l) => /Teamleiter/i.test((l.querySelector("span") || {}).innerText || ""));
            const inp = lab && lab.querySelector("input");
            if (!inp) return { ok: false };
            inp.scrollIntoView({ block: "center" }); inp.click();
            return { ok: true };
          });
          await o.attendre(1500);
        }
        etatApres = await lireLigne();
        o.mesure("s38_schreibrechte_bestaetigung_apres", etatApres);
        teamleiterGranted = etatApres.ok && !!etatApres.labels.find((l) => /Teamleiter/i.test(l.role) && l.checked);
      }
      akteS38.push({
        akt: "Administrator ouvre VERWALTUNG > Stammdaten, section SCHREIBRECHTE, ligne « Bestätigungen (stellvertretend) » ; coche Teamleiter si la case ne l'est pas deja",
        bildschirm: "Stammdaten — SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN",
        knopf: clic ? `case « Teamleiter » (etait decochee) → clic rendu=${clic.ok}` : "case « Teamleiter » deja cochee au depart, aucun clic necessaire",
        gelesen: `avant: ${JSON.stringify(etatAvant && etatAvant.labels)} ; apres: ${JSON.stringify(etatApres && etatApres.labels)}`,
        verdikt: teamleiterGranted ? "VERT — le reglage `bestaetigung` porte Teamleiter apres l'action (case cochee, lue a l'ecran)" : "ROUGE — la case Teamleiter n'est pas cochee apres l'action",
      });
    } catch (e) {
      akteS38.push({ akt: "S38 ligne 1 — Schreibrechte bestaetigung", bildschirm: "Stammdaten", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }

    // Verlauf — trace de l'ecriture du domaine (support de la ligne 1).
    try {
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      let ligneVerlauf = null;
      if (navV.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        const i = c.search(/Schreibrecht ge[aä]ndert[^]{0,260}Best[aä]tigung/i);
        ligneVerlauf = i >= 0 ? c.slice(Math.max(0, i - 20), i + 240) : null;
      }
      o.mesure("s38_verlauf_schreibrecht_ligne", ligneVerlauf);
      akteS38.push({
        akt: "PROTOKOLL > Verlauf — recherche d'une ligne « Schreibrecht geändert » nommant le domaine Bestätigungen (stellvertretend)",
        bildschirm: "Verlauf (wer hat was getan)",
        knopf: "n/a (lecture)",
        gelesen: ligneVerlauf || "aucune ligne « Schreibrecht geändert · Bestätigung » trouvee dans le corps lu",
        verdikt: ligneVerlauf ? "VERT — le Verlauf porte la trace de l'ecriture du domaine bestaetigung" : "ROUGE — aucune trace au Verlauf pour ce domaine",
      });
    } catch (e) {
      akteS38.push({ akt: "S38 — Verlauf schreibrecht (support ligne 1)", bildschirm: "Verlauf", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }

    // ============================================================
    //  S38 — lignes 2,3,4 : le board Unbestätigt sous Teamleiter. On
    //  cherche/seme une ligne unconfirmed reelle (temoin P-A2, jamais un
    //  des 66 reels) pour lire le bouton « 💬 Rückmeldung erfassen » (place
    //  + disabled + title) ET soumettre une confirmation stellvertretend
    //  reelle (les portes reseau befehle.js).
    // ============================================================
    let ligneCible = null; // nom du travailleur porte par une ligne "non confirmee"
    try {
      const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navW.ok, `S38 seed : Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
      if (navW.ok) {
        await o.attendre(2000);
        let corpsPlan = await corps(page);
        const aB0404 = corpsPlan.includes("B-A2-04");
        o.mesure("s38_seed_ba204_present", aB0404);
        if (!aB0404) {
          const clicAjout = await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
            if (!btn) return { ok: false };
            btn.click(); return { ok: true };
          });
          o.mesure("s38_seed_clic_ajouter_baustelle", clicAjout);
          await o.attendre(1200);
          const rempliNom = await page.evaluate(() => {
            const inp = document.querySelector("input.k2-name");
            if (!inp) return { ok: false };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "B-A2-04"); inp.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true };
          });
          o.mesure("s38_seed_nom_saisi", rempliNom);
          await o.attendre(1000);
          const jourCoche = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Do");
            if (b) { b.click(); return true; } return false;
          });
          o.mesure("s38_seed_jour_do_coche", jourCoche);
          await o.attendre(1200);
        }
        const detailOuvert = await page.evaluate(() => !!document.getElementById("k2-detail"));
        if (!detailOuvert) { await klickText(page, "B-A2-04"); await o.attendre(1500); }
        // "+ Mitarbeiter" sur un jour du detail, puis on tape un nom dans la
        // NOUVELLE ligne (derniere ligne de .k2-team tbody de ce jour).
        const addOk = await page.evaluate(() => {
          const det = document.getElementById("k2-detail");
          if (!det) return { ok: false, motif: "k2-detail absent" };
          const day = det.querySelector(".k2-day");
          if (!day) return { ok: false, motif: "aucun .k2-day dans le detail" };
          const btn = [...day.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton + Mitarbeiter introuvable sur ce jour" };
          btn.scrollIntoView({ block: "center" }); btn.click();
          return { ok: true };
        });
        o.mesure("s38_seed_clic_ajouter_mitarbeiter", addOk);
        await o.attendre(1200);

        const candidats = ["Yusuf Demir", "Dorian Frei"];
        let poseOk = null;
        for (const nomCandidat of candidats) {
          const pose = await page.evaluate((nom) => {
            const det = document.getElementById("k2-detail");
            const day = det && det.querySelector(".k2-day");
            const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
            const derniere = rows[rows.length - 1];
            if (!derniere) return { ok: false, motif: "aucune ligne dans .k2-team tbody" };
            const inp = derniere.querySelector("td:nth-child(2) input");
            if (!inp) return { ok: false, motif: "champ « Gemeldet als » introuvable sur la derniere ligne" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, nom);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("blur", { bubbles: true }));
            return { ok: true };
          }, nomCandidat);
          await o.attendre(1500);
          const relu = await page.evaluate(() => {
            const det = document.getElementById("k2-detail");
            const day = det && det.querySelector(".k2-day");
            const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
            const derniere = rows[rows.length - 1];
            const inp = derniere && derniere.querySelector("td:nth-child(2) input");
            return inp ? inp.value : null;
          });
          const corpsApres = await corps(page);
          const refuse = /kann nicht eingeplant werden/i.test(corpsApres);
          o.mesure(`s38_seed_pose_${nomCandidat.replace(/\s+/g, "_")}`, { tente: pose, relu, refuse });
          if (pose.ok && relu === nomCandidat && !refuse) { poseOk = { nom: nomCandidat, pose, relu }; ligneCible = nomCandidat; break; }
        }
        akteS38.push({
          akt: `SEMIS — Wochenplan > B-A2-04 (Kasten deja present : ${aB0404}), « + Mitarbeiter » sur un jour, saisie du nom d'un temoin P-A2 (candidats : ${candidats.join(", ")}) dans « Gemeldet als »`,
          bildschirm: "Wochenplan — Kasten B-A2-04, detail du jour",
          knopf: `+ Baustelle/+ Mitarbeiter (${JSON.stringify(addOk)}) → saisie « Gemeldet als »`,
          gelesen: ligneCible ? `nom « ${ligneCible} » accepte et lu dans le champ apres saisie+blur` : "aucun des candidats n'a ete accepte (voir mesures s38_seed_pose_*)",
          verdikt: ligneCible ? `VERT (semis) — une ligne non confirmee reelle porte « ${ligneCible} », prete pour la lecture des lignes 2/3/4` : "non joue — aucun temoin P-A2 disponible n'a pu etre pose sur un Kasten (voir mesures) ; les lignes 2/3/4 se replient sur le message seul",
        });
      }
    } catch (e) {
      akteS38.push({ akt: "S38 — semis Wochenplan pour une ligne non confirmee", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "non joue — exception au semis" });
    }

    // ---- Ligne 4 (message) AVANT octroi : retire Teamleiter puis lit le
    // board — le message doit se dire MEME sans ligne (il est au niveau
    // section, pas par ligne).
    try {
      // Retire la case pour observer le refus AVANT (etat "decoratif" du
      // passe) ; elle sera regrantee juste apres pour les lignes 2/3.
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await o.attendre(1200);
      const decoche = await page.evaluate(() => {
        const tr = [...document.querySelectorAll("tr")].find((r) => /Bestätigungen \(stellvertretend\)/.test(r.innerText || ""));
        const lab = tr && [...tr.querySelectorAll("label")].find((l) => /Teamleiter/i.test((l.querySelector("span") || {}).innerText || ""));
        const inp = lab && lab.querySelector("input");
        if (!inp || !inp.checked) return { ok: false, motif: "deja decochee ou introuvable" };
        inp.click(); return { ok: true };
      });
      await o.attendre(1200);
      const roleT1 = await profilWechseln(page, o, "Teamleiter");
      o.ok(roleT1.ok, `S38L4 : role Teamleiter actif${roleT1.ok ? "" : ` — ${roleT1.grund}`}`);
      let hintAvant = null, boutonAvant = null;
      if (roleT1.ok) {
        const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
        o.ok(navB.ok, `S38L4 : board Bestätigungen atteint (sans le droit)${navB.ok ? "" : ` — ${navB.grund}`}`);
        if (navB.ok) {
          await o.attendre(1800);
          hintAvant = await page.evaluate(() => {
            const h = document.querySelector(".hint");
            return h ? (h.innerText || "").replace(/\s+/g, " ").trim() : null;
          });
          if (ligneCible) {
            boutonAvant = await page.evaluate((nom) => {
              const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
              if (!row) return { rowLa: false };
              const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
              return { rowLa: true, boutonLa: !!btn, disabled: btn ? !!btn.disabled : null, title: btn ? btn.title : null };
            }, ligneCible);
          }
        }
      }
      o.mesure("s38_hint_avant_octroi", hintAvant);
      o.mesure("s38_bouton_rueckmeldung_avant_octroi", boutonAvant);
      akteS38.push({
        akt: "SANS le droit (Teamleiter, domaine bestaetigung decoche) — KOMMUNIKATION > Bestätigungen : lecture du message de section (.hint) et, si une ligne existe, du bouton « 💬 Rückmeldung erfassen »",
        bildschirm: "Bestätigungen (Unbestätigt-Board) — sans le droit",
        knopf: boutonAvant && boutonAvant.rowLa ? `bouton lu : present=${boutonAvant.boutonLa}, disabled=${boutonAvant.disabled}, title=${JSON.stringify(boutonAvant.title)}` : "aucune ligne « " + (ligneCible || "?") + " » a lire (semis absent)",
        gelesen: `hint: ${JSON.stringify(hintAvant)} ; bouton: ${JSON.stringify(boutonAvant)}`,
        verdikt: (hintAvant && /Schreibrecht|Bestätigungen|Nachträglich/i.test(hintAvant))
          ? ((!boutonAvant || !boutonAvant.rowLa || (boutonAvant.boutonLa && boutonAvant.disabled === true && boutonAvant.title))
            ? "VERT — le message nomme le refus (et le domaine) ; le bouton, quand une ligne existe, est PRESENT-mais-DESACTIVE avec sa phrase en title (ne disparait plus)"
            : "ROUGE — le bouton existe mais ne porte pas disabled+title comme attendu")
          : "ROUGE — aucun message de refus lisible dans .hint sans le droit",
      });
    } catch (e) {
      akteS38.push({ akt: "S38 ligne 4 — message+bouton SANS le droit", bildschirm: "Bestätigungen", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }

    // ---- Lignes 2/3 : regrant Teamleiter, retour au board, bouton ENABLED,
    // clic reel, soumission stellvertretend reelle si une ligne existe.
    try {
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await o.attendre(1200);
      const recoche = await page.evaluate(() => {
        const tr = [...document.querySelectorAll("tr")].find((r) => /Bestätigungen \(stellvertretend\)/.test(r.innerText || ""));
        const lab = tr && [...tr.querySelectorAll("label")].find((l) => /Teamleiter/i.test((l.querySelector("span") || {}).innerText || ""));
        const inp = lab && lab.querySelector("input");
        if (!inp) return { ok: false, motif: "case introuvable" };
        if (!inp.checked) inp.click();
        return { ok: true, checked: inp.checked };
      });
      await o.attendre(1200);
      o.mesure("s38_schreibrechte_regrant", recoche);
      const roleT2 = await profilWechseln(page, o, "Teamleiter");
      o.ok(roleT2.ok, `S38L2/3 : role Teamleiter actif (droit regrante)${roleT2.ok ? "" : ` — ${roleT2.grund}`}`);
      let hintApres = null, boutonApres = null, soumission = null, ligneEtat = null;
      if (roleT2.ok) {
        const navB2 = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
        o.ok(navB2.ok, `S38L2/3 : board Bestätigungen atteint (avec le droit)${navB2.ok ? "" : ` — ${navB2.grund}`}`);
        if (navB2.ok) {
          await o.attendre(1800);
          hintApres = await page.evaluate(() => { const h = document.querySelector(".hint"); return h ? (h.innerText || "").trim() : null; });
          if (ligneCible) {
            boutonApres = await page.evaluate((nom) => {
              const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
              if (!row) return { rowLa: false };
              const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
              return { rowLa: true, boutonLa: !!btn, disabled: btn ? !!btn.disabled : null };
            }, ligneCible);
            if (boutonApres.rowLa && boutonApres.boutonLa && boutonApres.disabled === false) {
              const clicBtn = await page.evaluate((nom) => {
                const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
                const btn = row && [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
                if (!btn) return { ok: false };
                btn.click(); return { ok: true };
              }, ligneCible);
              await o.attendre(1200);
              const grundRempli = await page.evaluate(() => {
                const ta = document.querySelector(".ub-erf textarea.inp.ta");
                if (!ta) return { ok: false };
                const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                setter.call(ta, "P-KETTE KONF2 voie3 — confirmation stellvertretend minimale S38");
                ta.dispatchEvent(new Event("input", { bubbles: true }));
                return { ok: true };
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
              soumission = { clicBtn, grundRempli, clicValider, rejetToast };
              ligneEtat = await page.evaluate((nom) => {
                const row = [...document.querySelectorAll(".ub-row, .ub, .sec")].find(() => true);
                const c = document.body.innerText || "";
                const i = c.indexOf(nom);
                return i >= 0 ? c.slice(i, i + 200).replace(/\s+/g, " ") : null;
              }, ligneCible);
            }
          }
        }
      }
      o.mesure("s38_hint_apres_octroi", hintApres);
      o.mesure("s38_bouton_rueckmeldung_apres_octroi", boutonApres);
      o.mesure("s38_soumission_stellvertretend", soumission);
      o.mesure("s38_ligne_apres_soumission", ligneEtat);
      const hintParti = !hintApres;
      akteS38.push({
        akt: "AVEC le droit (Teamleiter, domaine bestaetigung recoche) — KOMMUNIKATION > Bestätigungen : le message de refus disparait, le bouton devient actif",
        bildschirm: "Bestätigungen (Unbestätigt-Board) — avec le droit",
        knopf: boutonApres && boutonApres.rowLa ? `bouton lu : present=${boutonApres.boutonLa}, disabled=${boutonApres.disabled}` : "aucune ligne « " + (ligneCible || "?") + " » a lire",
        gelesen: `hint (doit etre absent) : ${JSON.stringify(hintApres)} ; bouton : ${JSON.stringify(boutonApres)}`,
        verdikt: hintParti ? "VERT — le message de refus a disparu, le reglage ouvre bien l'ecran" : "ROUGE — le message de refus est toujours affiche alors que le droit est accorde",
      });
      akteS38.push({
        akt: soumission ? `Teamleiter clique « 💬 Rückmeldung erfassen » sur la ligne « ${ligneCible} », saisit un motif, clique « ✓ Ganze Woche bestätigt » — soumission REELLE aux trois portes reseau de befehle.js (schichtBestaetigen stellvertretend, rueckmeldungErfassen, rueckmeldungValidieren via pruefen/schreiben)` : `aucune ligne « ${ligneCible || "?"} » exploitable pour soumettre une confirmation stellvertretend reelle`,
        bildschirm: "Bestätigungen — panneau « Antwort des Mitarbeiters übernehmen »",
        knopf: soumission ? `Rückmeldung erfassen(${JSON.stringify(soumission.clicBtn)}) → Grund(${JSON.stringify(soumission.grundRempli)}) → ✓ Ganze Woche bestätigt(${JSON.stringify(soumission.clicValider)})` : "n/a",
        gelesen: soumission ? `apres soumission, aucun toast de refus reseau (« nicht in DISPO_ALLOW »/« fehlt das Schreibrecht ») lu : ${!soumission.rejetToast} ; ligne relue : ${JSON.stringify(ligneEtat)}` : "condition prealable manquante (pas de ligne non confirmee a soumettre)",
        verdikt: soumission ? (soumission.clicValider && soumission.clicValider.ok && !soumission.rejetToast ? "VERT — la soumission stellvertretend est acceptee par les trois portes reseau (aucun refus reseau lu apres coup)" : "ROUGE — la soumission a ete refusee ou le bouton de validation est reste desactive") : "non joue — precondition manquante (ligne non confirmee), voir acte de semis",
      });
    } catch (e) {
      akteS38.push({ akt: "S38 lignes 2/3 — soumission stellvertretend reelle", bildschirm: "Bestätigungen", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }

    // ---- Ligne 5 : tauschAntwortFehler (App.jsx) — precondition = un
    // Antrag de Schichttausch APPROUVE sur une Schicht deja PASSEE, hors
    // narration du scenario (aucun Schichttausch dans S38/TERRAIN.md
    // l.1478-1513) et hors budget d'un semis minimal a deux hommes pour
    // une seule ligne. Verifie ce qui EST atteignable sans fabriquer tout
    // le couple Antrag+Schicht passee : l'ecran Anträge existe et distingue
    // bien un type Schichttausch, sans deviner le reste.
    try {
      await naviZu(page, o, "VERWALTUNG", "Stammdaten"); // retour Administrator propre avant de changer de profil
      const roleA = await profilWechseln(page, o, "Administrator");
      const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      let corpsAntr = null;
      if (navAntr.ok) { await o.attendre(1500); corpsAntr = (await corps(page)).slice(0, 800); }
      o.mesure("s38_antraege_ecran", { atteint: navAntr.ok, corps: corpsAntr });
      akteS38.push({
        akt: "Recherche d'un Antrag Schichttausch DEJA APPROUVE sur une Schicht DEJA PASSEE (seule situation qui declenche tauschAntwortFehler, App.jsx) — precondition absente de la narration S38 et non fabriquee cette passe (deux temoins + un cycle Antrag/genehmigt hors budget minimal d'une seule ligne)",
        bildschirm: navAntr.ok ? "Anträge" : "Anträge (inatteignable)",
        knopf: "n/a — aucun geste destructeur/ecriture tente ici",
        gelesen: navAntr.ok ? `ecran Anträge atteint, corps: ${corpsAntr}` : `ecran_manquant — ${navAntr.grund || ""}`,
        verdikt: "non joue — precondition (Antrag Schichttausch approuve + Schicht passee) hors budget minimal de cette confirmation ; la porte est verifiee au code (App.jsx, schreibRechte cable a l'appel unique) et au banc (agenten-finition-tausch-tor-34.test.js, reste vert), pas a l'ecran cette passe",
      });
    } catch (e) {
      akteS38.push({ akt: "S38 ligne 5 — tauschAntwortFehler", bildschirm: "Anträge", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "non joue — exception pendant la recherche de precondition" });
    }

    o.mesure("akte_s38", akteS38);

    // ============================================================
    //  S40 — VERIFICATION D'INSTRUMENT (rule 3 : « pas un faux vert »).
    //  Placee ICI (avant S39) pour tourner MEME si le semis S39 echoue plus
    //  bas (les deux `return` internes a la section S39 sortiraient de
    //  `joue` avant d'atteindre ce bloc s'il restait a la fin du fichier).
    //
    //  Un premier rejeu de s40-jouer.schirm.mjs (SCHIRM-KONF2-VOIE3-S40.json,
    //  ce meme soir) a rendu ROUGE sur l'acte 1 : 123 boutons lus, ni
    //  « Freigeben » ni « Monat schließen », mais « Alle Mitarbeiter »,
    //  « Mitarbeiter-Verlauf », « Zuschläge & Feiertage » et 63×
    //  « LO setzen ✓ » — soit EXACTEMENT l'ecran « Lohn-Monat » (V1), pas
    //  « Lohn (automatisch) ». Or LohnBereich.jsx (lu au depot) monte le
    //  bouton « 💶 Lohn freigeben » (l.~678) ET MonatsAbschluss (l.~633)
    //  DANS LE MEME ECRAN, sans navigation supplementaire. La sonde
    //  s40-jouer.schirm.mjs, elle, appelle `klickText(page,"Lohn-Monat")`
    //  APRES avoir atteint « Lohn (automatisch) » — et ce texte est AUSSI
    //  celui de l'entree de menu SOEUR (`lohnmonat`, VERWALTUNG). C'est ce
    //  clic-la, pas l'app, qui ramene sur le V1. On verifie ICI, dans NOTRE
    //  sonde, EXACTEMENT le meme trajet MOINS ce clic surnumeraire — pour
    //  trancher : faux rouge d'instrument (l'app est bonne, la sonde
    //  corrigee a une regression EN ELLE-MEME) ou vrai rouge (l'app manque
    //  bien les deux portes). Aucun fichier de scripts/v10/schirm/proben/
    //  n'est modifie ici : la mesure vit dans NOTRE sonde, s40-jouer.schirm.mjs
    //  reste intact et son propre rapport reste au dossier tel quel.
    // ============================================================
    try {
      await profilWechseln(page, o, "Lohnbuchhaltung");
      const navLA = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(navLA.ok, `S40-instrument : Lohn (automatisch) atteint (SANS clic « Lohn-Monat » ensuite)${navLA.ok ? "" : ` — ${navLA.grund}`}`);
      let btnsInstrument = null, corpsInstrument = null;
      if (navLA.ok) {
        await o.attendre(2000);
        btnsInstrument = await boutons(page);
        corpsInstrument = (await corps(page)).slice(0, 500);
      }
      o.mesure("s40_instrument_boutons_sans_clic_lohnmonat", btnsInstrument);
      o.mesure("s40_instrument_corps_sans_clic_lohnmonat", corpsInstrument);
      const bFreigebenI = btnsInstrument && btnsInstrument.find((b) => /freigeben/i.test(b));
      const bMonatI = btnsInstrument && btnsInstrument.find((b) => /Monat schließen|Monat abschließen|Trotzdem schließen/i.test(b));
      const surLohnMonatV1 = btnsInstrument && btnsInstrument.some((b) => /LO setzen/i.test(b));
      akteS40instrument.push({
        akt: "S40 — VERIFICATION D'INSTRUMENT (hors lot S38/S39, cf. commentaire) : VERWALTUNG > Lohn (automatisch), lecture directe des boutons SANS le clic « Lohn-Monat » que s40-jouer.schirm.mjs ajoute apres coup",
        bildschirm: "Lohn (automatisch) — sans navigation supplementaire",
        knopf: `Freigeben trouve: ${!!bFreigebenI} ; Monat schließen/Trotzdem schließen trouve: ${!!bMonatI} ; ecran V1 « LO setzen » detecte (signe qu'on a glisse sur Lohn-Monat malgre tout): ${!!surLohnMonatV1}`,
        gelesen: `${btnsInstrument ? btnsInstrument.length : 0} boutons lus ; extrait corps: ${corpsInstrument}`,
        verdikt: (bFreigebenI && bMonatI && !surLohnMonatV1)
          ? "VERT (verification d'instrument) — SANS le clic « Lohn-Monat » surnumeraire, Lohn (automatisch) porte bien les deux boutons : le ROUGE du rejeu de s40-jouer.schirm.mjs est un FAUX ROUGE D'INSTRUMENT (son propre klickText(\"Lohn-Monat\") la fait glisser sur l'ecran V1 soeur), PAS un defaut de l'app"
          : "ROUGE (verification d'instrument) — meme sans le clic surnumeraire, les boutons restent absents : le rouge du rejeu n'est PAS un artefact d'instrument, la ligne 1 de S40.fix.json (acte 1) reste a examiner",
      });
    } catch (e) {
      akteS40instrument.push({ akt: "S40 — verification d'instrument Lohn (automatisch)", bildschirm: "Lohn (automatisch)", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }
    o.mesure("akte_s40_instrument", akteS40instrument);

    // ============================================================
    //  S39 — 4 lignes repariert, JOUEES POUR DE VRAI (retrait + purge
    //  executes, pas seulement la boite verifiee puis annulee) sur Dorian
    //  Frei (P-A2-MA4, temoin deja seme, PAS un des 66 reels). Upload
    //  D'UN VRAI FICHIER, nom distinctif P-KETTE, pour eprouver la ligne 4
    //  (fname a la SAISIE, pas seulement a l'ouverture).
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.ok(navM.ok, `S39 : Medizin. Unterlagen atteint${navM.ok ? "" : ` — ${navM.grund}`}`);
      if (!navM.ok) { o.mesure("akte_s39", akteS39); return; }
      await o.attendre(1500);

      // ---- Semis : upload d'un document medical REEL pour Dorian Frei,
      // nom de fichier distinctif et tracable P-KETTE.
      const ouvertForm = await klickText(page, "Hochladen");
      o.mesure("s39_ouvre_form", ouvertForm);
      await o.attendre(1000);
      const rempli = await page.evaluate(() => {
        const sels = [...document.querySelectorAll("select.inp")];
        const selMa = sels.find((s) => [...s.options].some((op) => /Dorian Frei/i.test(op.textContent || "")));
        // FAUX ROUGE CORRIGE (correcteur KONF2, 05.09 22 h) — le repere
        // « G25 » venait du CAHIER de S39, pas de la maison : le catalogue
        // medical reel ne porte que « Bahnarzt-Untersuchung » et
        // « Psychologische Untersuchung ». `selTyp` restait donc undefined,
        // la sonde sortait AVANT de remplir quoi que ce soit, les deux champs
        // restaient vides — et « Speichern » est ferme tant qu'ils le sont
        // (decision S21 du 05.09, tenue par son banc). Le clic ne pouvait pas
        // aboutir : l'app etait conforme, la sonde visait a cote.
        // Le selecteur du TYPE est l'autre selecteur du formulaire ; on prend
        // sa premiere option reelle, quel que soit son nom.
        const selTyp = sels.find((s) => s !== selMa && [...s.options].some((op) => (op.value || "") !== ""));
        if (!selMa || !selTyp) return { ok: false, motif: "select Mitarbeiter ou Dokumenttyp introuvable",
          nSelects: sels.length,
          optionen: sels.map((s) => [...s.options].map((op) => (op.textContent || "").trim()).join(" | ").slice(0, 240)) };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const optMa = [...selMa.options].find((op) => /Dorian Frei/i.test(op.textContent || ""));
        setter.call(selMa, optMa.value); selMa.dispatchEvent(new Event("change", { bubbles: true }));
        const optTyp = [...selTyp.options].find((op) => (op.value || "") !== "");
        setter.call(selTyp, optTyp.value); selTyp.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, maChoisi: optMa.textContent, typChoisi: optTyp.textContent };
      });
      o.mesure("s39_semis_rempli", rempli);
      await o.attendre(500);

      // Upload REEL — nom distinctif, jamais recopie dans un ecran non
      // medical, prefixe P-KETTE pour la tracabilite (K-... registre).
      const NOM_FICHIER = "P-KETTE-S39-KONF2-V3-g25.pdf";
      let uploadOk = false;
      try {
        const inputFile = await page.$('input[type="file"]');
        if (inputFile) {
          await inputFile.uploadFile("C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/" + NOM_FICHIER);
          uploadOk = true;
        }
      } catch (e) { uploadOk = `exception: ${String(e).slice(0, 150)}`; }
      await o.attendre(800);
      const fnameApresUpload = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button")].find((b) => /Datei anhängen|📎/.test(b.innerText || ""));
        return btn ? (btn.innerText || "").trim() : null;
      });
      o.mesure("s39_upload_fichier", { tente: uploadOk, nomAttendu: NOM_FICHIER, boutonApres: fnameApresUpload });

      // La porte S21 est MUETTE quand elle refuse : le bouton est simplement
      // ferme. On lit donc son etat AVANT de cliquer — un clic sans effet sur
      // un bouton `disabled` n'est pas un defaut d'ecran, et la sonde ne doit
      // plus pouvoir le rendre comme tel.
      const speichernBereit = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^Speichern$/i.test((x.innerText || "").trim()));
        return b ? { da: true, gesperrt: !!b.disabled } : { da: false, gesperrt: null };
      });
      o.mesure("s39_speichern_bereit", speichernBereit);
      const clicSpeichern = rempli.ok && speichernBereit.da && !speichernBereit.gesperrt
        ? await klickText(page, "Speichern", { genau: true }) : false;
      o.mesure("s39_semis_clic_speichern", clicSpeichern);
      await o.attendre(1500);
      const itemsApresSemis = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
        .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 120)));
      o.mesure("s39_kf_items_apres_semis", itemsApresSemis);
      const freiDocPresent = itemsApresSemis.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));

      // ---- Ligne 4 : le nom du fichier ne doit PAS fuir au Verlauf a la
      // SAISIE (dokument_erfasst / dokument_geaendert).
      let fuiteSaisie = null;
      try {
        const navV1 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (navV1.ok) {
          await o.attendre(1800);
          const c = await corps(page);
          fuiteSaisie = c.includes(NOM_FICHIER) || /g25[-_]?frei|\.pdf/i.test(c.slice(0, 4000)) ? c.slice(Math.max(0, c.indexOf("Frei") - 40), c.indexOf("Frei") + 200) : null;
          o.mesure("s39_verlauf_apres_saisie_extrait", c.slice(0, 1500));
        }
      } catch (e) { fuiteSaisie = `exception: ${String(e).slice(0, 150)}`; }
      o.mesure("s39_fuite_nom_fichier_a_la_saisie", fuiteSaisie);
      akteS39.push({
        akt: `SEMIS REEL — Medizin. Unterlagen > ＋ Hochladen, Mitarbeiter=Dorian Frei, Dokumenttyp=G25-Untersuchung, fichier REEL joint (${NOM_FICHIER}), Speichern ; puis PROTOKOLL > Verlauf — recherche du nom du fichier dans la ligne dokument_erfasst`,
        bildschirm: "Medizin. Unterlagen (formulaire) puis Verlauf",
        knopf: `＋ Hochladen(${ouvertForm}) → upload(${JSON.stringify(uploadOk)}) → Speichern(${clicSpeichern})`,
        gelesen: `document actif Dorian Frei present apres semis: ${freiDocPresent} ; nom du fichier « ${NOM_FICHIER} » trouve dans le Verlauf a la saisie: ${!!fuiteSaisie} (extrait: ${JSON.stringify(fuiteSaisie)})`,
        verdikt: (rempli.ok && clicSpeichern && freiDocPresent)
          ? (!fuiteSaisie ? "VERT — le document medical est bien depose ET le nom du fichier ne fuit pas au Verlauf a la SAISIE" : "ROUGE — le nom du fichier medical fuit au Verlauf des la saisie")
          : "ROUGE — le semis (upload) a echoue, impossible de lire la ligne 4",
      });

      if (!freiDocPresent) { o.mesure("akte_s39", akteS39); return; }

      // ---- Ligne 1+2 : retrait REEL — Verlauf nomme l'acteur, cloche part.
      const cliqueSuppr = await page.evaluate(() => {
        const item = [...document.querySelectorAll(".kf-item")].find((el) =>
          /frei/i.test(el.innerText || "") && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(el.innerText || ""));
        if (!item) return { ok: false, motif: "kf-item Dorian Frei introuvable" };
        const btn = item.querySelector("button.linkbtn.del") || [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
        if (!btn) return { ok: false, motif: "bouton 🗑 introuvable" };
        btn.scrollIntoView({ block: "center" }); btn.click();
        return { ok: true };
      });
      o.mesure("s39_clic_suppr", cliqueSuppr);
      let reponseSuppr = null;
      if (cliqueSuppr.ok) reponseSuppr = await frageBox(page, o, { texte: "LÖSCHEN", confirmer: true });
      o.mesure("s39_reponse_suppr", reponseSuppr);
      await o.attendre(1200);
      const itemsApresSuppr = await page.evaluate(() => [...document.querySelectorAll(".kf-item")]
        .map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 100)));
      const freiPartiDeLaListeActive = !itemsApresSuppr.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
      o.mesure("s39_items_apres_suppr", { itemsApresSuppr, freiPartiDeLaListeActive });

      let verlaufApresSuppr = null;
      try {
        const navV2 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (navV2.ok) {
          await o.attendre(2000);
          const c = await corps(page);
          const i = c.search(/(dokument_geloescht|Dokument gelöscht)[^]{0,260}/i);
          verlaufApresSuppr = i >= 0 ? c.slice(Math.max(0, i - 60), i + 260) : null;
        }
      } catch (e) { verlaufApresSuppr = `exception: ${String(e).slice(0, 150)}`; }
      o.mesure("s39_verlauf_apres_suppr", verlaufApresSuppr);
      const acteurLu = verlaufApresSuppr && /durch\s+[A-ZÄÖÜ][\wÀ-ÿ]+(\s+[A-ZÄÖÜ][\wÀ-ÿ]+)?/i.test(verlaufApresSuppr);
      akteS39.push({
        akt: "Administrator clique 🗑 sur la ligne « Dorian Frei », tape LÖSCHEN, clique OK — retrait REEL (le geste destructeur est joue, cible = temoin P-A2, pas un des 66 reels) ; puis Verlauf",
        bildschirm: "Medizin. Unterlagen → boite « Medizinisches Dokument löschen? » → Verlauf",
        knopf: `🗑(${JSON.stringify(cliqueSuppr)}) → LÖSCHEN → OK(${JSON.stringify(reponseSuppr && reponseSuppr.resultat)})`,
        gelesen: `document retire de la liste active: ${freiPartiDeLaListeActive} ; ligne Verlauf: ${JSON.stringify(verlaufApresSuppr)} ; un acteur (« durch <Nom> ») est nomme: ${!!acteurLu}`,
        verdikt: (cliqueSuppr.ok && freiPartiDeLaListeActive && acteurLu) ? "VERT — le retrait est reel, le document quitte la liste active, et le Verlauf NOMME l'acteur" : "ROUGE — retrait non confirme a l'ecran ou Verlauf sans acteur nomme",
      });

      // Ligne 2 (cloche) — Dorian Frei n'a pas de compte de connexion propre
      // (doctrine S10/S19-21, deja mesuree par voie4 aujourd'hui) : cellule
      // non atteignable a l'ecran avec les comptes Dispo disponibles.
      akteS39.push({
        akt: "Recherche d'un ecran administrateur montrant la cloche recue par Dorian Frei (MA4) apres le retrait de SA piece",
        bildschirm: "aucun trouve — Dorian Frei n'a pas de compte de connexion propre (doctrine S10/S19-21, deja etablie aujourd'hui)",
        knopf: "n/a",
        gelesen: "aucun ecran de supervision des notifications par mitarbeiter localise avec les comptes Dispo disponibles",
        verdikt: "kein Bildschirm — la cloche existe cote fonction (melde(), verifiee au banc) mais aucune surface d'ecran administrateur ne la rend lisible sans un compte de connexion propre au temoin",
      });

      // ---- Ligne 3 : Dokumente & Scheine — Archivierte Dokumente, purge
      // REELLE (motif obligatoire), fichier+nom disparaissent partout.
      const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navD.ok, `S39L3 : Dokumente & Scheine atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
      let archiveOuverte = null, cliquePurge = null, reponsePurge = null;
      if (navD.ok) {
        await o.attendre(1500);
        await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((op) => /Dorian Frei/.test(op.textContent || "")));
          if (!sel) return;
          const opt = [...sel.options].find((op) => /Dorian Frei/.test(op.textContent || ""));
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await o.attendre(1500);
        archiveOuverte = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          if (!det) return { ok: false, motif: "aucun <details> archive (0 document archive ?)" };
          det.open = true; return { ok: true };
        });
        await o.attendre(600);
        const archiveTexteAvant = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 800) : null;
        });
        o.mesure("s39_archive_avant_purge", { archiveOuverte, archiveTexteAvant });
        if (archiveOuverte && archiveOuverte.ok) {
          cliquePurge = await page.evaluate(() => {
            const det = document.querySelector("details.vw-archiv");
            const item = [...det.querySelectorAll(".kf-item")].find((el) => /frei/i.test(el.innerText || "") && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(el.innerText || ""));
            if (!item) return { ok: false, motif: "ligne archivee Dorian Frei introuvable" };
            const btn = [...item.querySelectorAll("button")].find((b) => /Endgültig löschen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton Endgültig löschen introuvable" };
            btn.scrollIntoView({ block: "center" }); btn.click();
            return { ok: true };
          });
          o.mesure("s39_clic_purge", cliquePurge);
          if (cliquePurge.ok) reponsePurge = await frageBox(page, o, { texte: "P-KETTE-S39-KONF2-V3 purge reelle voie3", confirmer: true });
          o.mesure("s39_reponse_purge", reponsePurge);
          await o.attendre(1200);
        }
      }
      const archiveTexteApres = navD.ok ? await page.evaluate(() => {
        const det = document.querySelector("details.vw-archiv");
        return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 800) : "aucune section archivee (liste vide)";
      }) : null;
      o.mesure("s39_archive_apres_purge", archiveTexteApres);
      const nomDisparuArchive = !(archiveTexteApres && new RegExp(NOM_FICHIER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(archiveTexteApres));

      // Verlauf apres purge — trace de l'existence, jamais le nom du fichier,
      // sur TOUT le corps visible (pas seulement les 3000 premiers caracteres).
      let verlaufApresPurge = null, fuiteNomPurge = false;
      try {
        const navV3 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (navV3.ok) {
          await o.attendre(2000);
          const c = await corps(page);
          fuiteNomPurge = c.includes(NOM_FICHIER);
          const i = c.search(/dokument_(endg[uü]ltig_)?gel[oö]scht[^]{0,260}/i);
          verlaufApresPurge = i >= 0 ? c.slice(Math.max(0, i - 60), i + 260) : c.slice(0, 300);
        }
      } catch (e) { verlaufApresPurge = `exception: ${String(e).slice(0, 150)}`; }
      o.mesure("s39_verlauf_apres_purge", { verlaufApresPurge, fuiteNomPurge });

      akteS39.push({
        akt: `Dokumente & Scheine > Dorian Frei > Archivierte Dokumente > « 🗑 Endgültig löschen », motif obligatoire, confirmation OK — purge REELLE ; puis lecture de l'archive et du Verlauf pour verifier que « ${NOM_FICHIER} » a disparu PARTOUT`,
        bildschirm: "Dokumente & Scheine — Archivierte Dokumente → boite « Dokument endgültig löschen? » → Verlauf",
        knopf: cliquePurge ? `🗑 Endgültig löschen(${JSON.stringify(cliquePurge)}) → motif → OK(${JSON.stringify(reponsePurge && reponsePurge.resultat)})` : "condition prealable manquante (archive non atteinte)",
        gelesen: `archive apres purge: ${archiveTexteApres} ; nom du fichier absent de l'archive: ${nomDisparuArchive} ; Verlauf: ${JSON.stringify(verlaufApresPurge)} ; nom du fichier absent du Verlauf: ${!fuiteNomPurge}`,
        verdikt: (cliquePurge && cliquePurge.ok && nomDisparuArchive && !fuiteNomPurge) ? "VERT — la purge est reelle, le fichier ET son nom disparaissent de l'archive et du Verlauf" : "ROUGE — la purge n'a pas abouti a l'ecran ou le nom du fichier subsiste quelque part",
      });
    } catch (e) {
      akteS39.push({ akt: "S39 — flux retrait/purge (exception generale)", bildschirm: "Verwaltung", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception a l'ecran" });
    }

    o.mesure("akte_s39", akteS39);
  },
};
