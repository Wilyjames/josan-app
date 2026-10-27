// ============================================================
//  05.09.2026, 20h30 — voie3, KONF2 · SUIVI. Corrige trois defauts
//  d'INSTRUMENT trouves dans le premier passage (s38-s39-konf2-voie3,
//  rapport SCHIRM-KONF2-VOIE3-S38S39.json) : (1) le regex Verlauf visait
//  « Schreibrecht » singulier, le libelle reel est « Schreibrechte »
//  pluriel (verlauf/aktionen.js) ; (2) `.hint` est une classe REUTILISEE
//  par plusieurs sections — le premier passage lisait parfois le hint
//  D'UNE AUTRE section (« Keine offenen Rückmeldungen. ») au lieu de
//  chercher la PHRASE DE REFUS elle-meme ; (3) la boucle de semis testait
//  deux noms SANS laisser le toast du premier se dissiper, contaminant la
//  lecture du second (« Daniel Frei » lu « refuse » a tort, probable). Le
//  premier passage avait AUSSI un vrai bug de sonde en S39 : apres avoir
//  lu le Verlauf, il tentait le clic 🗑 SANS revenir sur Medizin.
//  Unterlagen — corrige ici (renavigation explicite avant chaque geste).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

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
  nom: "s38-s39-konf2-voie3-suivi",
  braucht: "sitzung",
  origine: "KONF2 05.09 20h30 — suivi corrigeant 3 defauts d'instrument du premier passage voie3 (S38 lignes 2/3/4 + support ligne1 ; S39 navigation)",
  joue: async (page, o) => {
    const akteS38 = [];
    const akteS39 = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("akte_s38", akteS38); o.mesure("akte_s39", akteS39); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ---- Verlauf corrige (S38 ligne 1, support) — regex sur "Schreibrechte"
    // pluriel + fenetre plus large, et sur "Schreibrecht" singulier au cas ou.
    try {
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      let ligneVerlauf = null, extraitLarge = null;
      if (navV.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        extraitLarge = c.slice(0, 2000);
        const i = c.search(/Schreibrechte? ge[aä]ndert/i);
        ligneVerlauf = i >= 0 ? c.slice(Math.max(0, i - 20), i + 260) : null;
      }
      o.mesure("s38_verlauf_extrait_large", extraitLarge);
      o.mesure("s38_verlauf_schreibrecht_ligne_v2", ligneVerlauf);
      akteS38.push({
        akt: "SUIVI — PROTOKOLL > Verlauf, regex corrige (« Schreibrechte » pluriel, verlauf/aktionen.js:371) pour la ligne « Schreibrecht(e) geändert »",
        bildschirm: "Verlauf (wer hat was getan)",
        knopf: "n/a (lecture)",
        gelesen: ligneVerlauf || `aucune ligne trouvee meme au regex corrige ; 2000 premiers caracteres du corps : ${extraitLarge}`,
        verdikt: ligneVerlauf ? "VERT — le Verlauf porte bien une ligne « Schreibrechte geändert » (le premier passage avait un regex trop strict, pas un defaut d'app)" : "ROUGE — toujours aucune trace au Verlauf meme avec le regex corrige",
      });
    } catch (e) {
      akteS38.push({ akt: "SUIVI — Verlauf schreibrecht v2", bildschirm: "Verlauf", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }

    // ---- Etat actuel de la case Teamleiter (doit etre restee cochee depuis
    // le premier passage — verification, pas un nouveau clic).
    let teamleiterActuel = null;
    try {
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navS.ok) {
        await o.attendre(1500);
        teamleiterActuel = await page.evaluate(() => {
          const tr = [...document.querySelectorAll("tr")].find((r) => /Bestätigungen \(stellvertretend\)/.test(r.innerText || ""));
          const lab = tr && [...tr.querySelectorAll("label")].find((l) => /Teamleiter/i.test((l.querySelector("span") || {}).innerText || ""));
          const inp = lab && lab.querySelector("input");
          return inp ? !!inp.checked : null;
        });
      }
      o.mesure("s38_teamleiter_etat_actuel", teamleiterActuel);
    } catch (e) { o.mesure("s38_teamleiter_etat_actuel_exception", String(e).slice(0, 200)); }

    // ---- SEMIS corrige — datalist d'abord (verite terrain des noms valides),
    // UNE seule tentative propre, attente longue pour laisser un toast
    // eventuel se dissiper avant de conclure.
    let ligneCible = null;
    try {
      const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (navW.ok) {
        await o.attendre(2000);
        const detailOuvert = await page.evaluate(() => !!document.getElementById("k2-detail"));
        if (!detailOuvert) { await klickText(page, "B-A2-04"); await o.attendre(1500); }
        const datalist = await page.evaluate(() => {
          const dl = document.getElementById("k2-manames");
          return dl ? [...dl.querySelectorAll("option")].map((o2) => o2.value || o2.textContent).filter(Boolean) : null;
        });
        o.mesure("s38_datalist_k2manames", datalist);
        const temoinsConnus = ["Frei", "Kılıç", "Kilic", "Barbu", "Wójcik", "Wojcik", "Öztürk", "Ozturk"];
        const candidat = datalist && datalist.find((n) => temoinsConnus.some((t) => n.includes(t)));
        o.mesure("s38_candidat_choisi", candidat || null);
        if (candidat) {
          // nouvelle ligne propre
          const addOk = await page.evaluate(() => {
            const det = document.getElementById("k2-detail");
            const day = det && det.querySelector(".k2-day");
            const btn = day && [...day.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
            btn.scrollIntoView({ block: "center" }); btn.click();
            return { ok: true };
          });
          await o.attendre(1200);
          const pose = await page.evaluate((nom) => {
            const det = document.getElementById("k2-detail");
            const day = det && det.querySelector(".k2-day");
            const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
            const derniere = rows[rows.length - 1];
            const inp = derniere && derniere.querySelector("td:nth-child(2) input");
            if (!inp) return { ok: false, motif: "champ introuvable" };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, nom);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("blur", { bubbles: true }));
            return { ok: true };
          }, candidat);
          await o.attendre(2500); // laisse un eventuel toast se dissiper AVANT lecture
          const relu = await page.evaluate(() => {
            const det = document.getElementById("k2-detail");
            const day = det && det.querySelector(".k2-day");
            const rows = day ? [...day.querySelectorAll(".k2-team tbody tr")] : [];
            const derniere = rows[rows.length - 1];
            const inp = derniere && derniere.querySelector("td:nth-child(2) input");
            return inp ? inp.value : null;
          });
          const cActuel = await corps(page);
          const refuseMaintenant = new RegExp(candidat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*kann nicht eingeplant werden", "i").test(cActuel);
          o.mesure("s38_seed_v2_resultat", { candidat, addOk, pose, relu, refuseMaintenant });
          if (relu === candidat && !refuseMaintenant) ligneCible = candidat;
          akteS38.push({
            akt: `SUIVI SEMIS — datalist k2-manames lu (${datalist ? datalist.length : 0} noms), candidat temoin identifie « ${candidat} », pose sur une ligne NEUVE de B-A2-04 avec attente longue avant lecture (toast dissipe)`,
            bildschirm: "Wochenplan — Kasten B-A2-04",
            knopf: `+ Mitarbeiter(${JSON.stringify(addOk)}) → saisie « ${candidat} »`,
            gelesen: `valeur relue: « ${relu} » ; refus specifique a ce nom detecte: ${refuseMaintenant}`,
            verdikt: ligneCible ? `VERT (semis) — « ${ligneCible} » accepte, ligne non confirmee prete` : `ROUGE — « ${candidat} » n'a pas ete accepte (relu: ${relu}, refuse: ${refuseMaintenant})`,
          });
        } else {
          akteS38.push({ akt: "SUIVI SEMIS — lecture du datalist k2-manames", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `datalist: ${JSON.stringify(datalist)}`, verdikt: "non joue — aucun nom de temoin P-A2 connu trouve dans le datalist des noms valides" });
        }
      }
    } catch (e) {
      akteS38.push({ akt: "SUIVI SEMIS — exception", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }

    // ---- Lignes 2/3/4 (hint scope + bouton + soumission) sous Teamleiter,
    // avec le droit DEJA accorde (verifie plus haut).
    try {
      const roleT = await profilWechseln(page, o, "Teamleiter");
      o.ok(roleT.ok, `board : role Teamleiter actif${roleT.ok ? "" : ` — ${roleT.grund}`}`);
      let hintRefusPresent = null, boutonEtat = null, soumission = null;
      if (roleT.ok) {
        const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
        o.ok(navB.ok, `board atteint${navB.ok ? "" : ` — ${navB.grund}`}`);
        if (navB.ok) {
          await o.attendre(1800);
          hintRefusPresent = await page.evaluate(() => (document.body.innerText || "").includes("Nachträglich bestätigt nur die Einsatzleitung"));
          o.mesure("s38_v2_hint_refus_present_sur_toute_la_page", hintRefusPresent);
          if (ligneCible) {
            boutonEtat = await page.evaluate((nom) => {
              const row = [...document.querySelectorAll(".ub-row")].find((r) => (r.innerText || "").includes(nom));
              if (!row) return { rowLa: false };
              const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
              return { rowLa: true, boutonLa: !!btn, disabled: btn ? !!btn.disabled : null };
            }, ligneCible);
            o.mesure("s38_v2_bouton_etat", boutonEtat);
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
                setter.call(ta, "P-KETTE KONF2 voie3 — suivi, confirmation stellvertretend");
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
              const ligneApres = (() => { const i = corpsFinal.indexOf(ligneCible); return i >= 0 ? corpsFinal.slice(i, i + 220) : null; })();
              soumission = { clicValider, rejetToast, ligneApres };
              o.mesure("s38_v2_soumission", soumission);
            }
          }
        }
      }
      akteS38.push({
        akt: "SUIVI — KOMMUNIKATION > Bestätigungen sous Teamleiter (droit deja accorde) : le refus (phrase exacte REFUS_BEST) ne doit apparaitre NULLE PART sur la page",
        bildschirm: "Bestätigungen — avec le droit",
        knopf: "n/a (lecture)",
        gelesen: `phrase de refus « Nachträglich bestätigt nur die Einsatzleitung » presente quelque part sur la page : ${hintRefusPresent}`,
        verdikt: (hintRefusPresent === false) ? "VERT — la phrase de refus n'apparait plus nulle part sur la page une fois le droit accorde" : "ROUGE — la phrase de refus est encore lisible quelque part alors que le droit est accorde",
      });
      akteS38.push({
        akt: ligneCible ? `bouton « 💬 Rückmeldung erfassen » sur la ligne « ${ligneCible} », lu ${boutonEtat ? "present ET disabled=false (droit accorde)" : "absent"}` : "aucune ligne exploitable (voir acte de semis)",
        bildschirm: "Bestätigungen — ligne du temoin",
        knopf: boutonEtat ? JSON.stringify(boutonEtat) : "n/a",
        gelesen: JSON.stringify(boutonEtat),
        verdikt: (boutonEtat && boutonEtat.rowLa && boutonEtat.boutonLa && boutonEtat.disabled === false) ? "VERT — le bouton est present et ACTIF avec le droit accorde" : (ligneCible ? "ROUGE — le bouton n'est pas dans l'etat attendu" : "non joue — precondition manquante"),
      });
      akteS38.push({
        akt: soumission ? `soumission REELLE : Teamleiter confirme « ${ligneCible} » (stellvertretend), motif saisi, « ✓ Ganze Woche bestätigt » — teste les trois portes reseau befehle.js` : "aucune soumission tentee (bouton non actif ou pas de ligne)",
        bildschirm: "Bestätigungen — panneau « Antwort des Mitarbeiters übernehmen »",
        knopf: soumission ? JSON.stringify(soumission.clicValider) : "n/a",
        gelesen: soumission ? `refus reseau lu apres coup: ${soumission.rejetToast} ; ligne relue: ${soumission.ligneApres}` : "n/a",
        verdikt: soumission ? (soumission.clicValider.ok && !soumission.rejetToast ? "VERT — la soumission stellvertretend est acceptee par les portes reseau (befehle.js), aucun refus lu" : "ROUGE — soumission refusee ou bouton de validation inactif") : "non joue — precondition manquante",
      });
    } catch (e) {
      akteS38.push({ akt: "SUIVI — lignes 2/3/4 board", bildschirm: "Bestätigungen", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }
    o.mesure("akte_s38_suivi", akteS38);

    // ============================================================
    //  S39 — corrige le bug de navigation (retour explicite sur Medizin.
    //  Unterlagen avant CHAQUE geste) et la casse du bouton « Speichern ».
    // ============================================================
    try {
      await profilWechseln(page, o, "Administrator");
      const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.ok(navM.ok, `S39 suivi : Medizin. Unterlagen atteint${navM.ok ? "" : ` — ${navM.grund}`}`);
      if (!navM.ok) { o.mesure("akte_s39_suivi", akteS39); return; }
      await o.attendre(1500);
      const itemsInitial = await page.evaluate(() => [...document.querySelectorAll(".kf-item")].map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 120)));
      o.mesure("s39_v2_items_initial", itemsInitial);
      const freiDejaLa = itemsInitial.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));

      let uploadReussi = false;
      const NOM_FICHIER = "P-KETTE-S39-KONF2-V3-g25.pdf";
      if (!freiDejaLa) {
        const ouvertForm = await klickText(page, "Hochladen");
        await o.attendre(1000);
        const rempli = await page.evaluate(() => {
          const sels = [...document.querySelectorAll("select.inp")];
          const selMa = sels.find((s) => [...s.options].some((op) => /Daniel Frei/i.test(op.textContent || "")));
          // FAUX ROUGE CORRIGE (correcteur KONF2, 05.09 22 h) — « G25 » est le
          // nom du CAHIER de S39 ; la maison reelle ne connait que
          // « Bahnarzt-Untersuchung » / « Psychologische Untersuchung ». Sans
          // type trouve, la sonde sortait sans rien remplir et « Speichern »
          // restait ferme (S21) : l'app etait conforme, la sonde visait a cote.
          const selTyp = sels.find((s) => s !== selMa && [...s.options].some((op) => (op.value || "") !== ""));
          if (!selMa || !selTyp) return { ok: false, motif: "select introuvable",
            optionen: sels.map((s) => [...s.options].map((op) => (op.textContent || "").trim()).join(" | ").slice(0, 240)) };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          const optMa = [...selMa.options].find((op) => /Daniel Frei/i.test(op.textContent || ""));
          setter.call(selMa, optMa.value); selMa.dispatchEvent(new Event("change", { bubbles: true }));
          const optTyp = [...selTyp.options].find((op) => (op.value || "") !== "");
          setter.call(selTyp, optTyp.value); selTyp.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true, typChoisi: optTyp.textContent };
        });
        await o.attendre(500);
        try {
          const inputFile = await page.$('input[type="file"]');
          if (inputFile) await inputFile.uploadFile("C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/" + NOM_FICHIER);
        } catch { /* note au diagnostic ci-dessous */ }
        await o.attendre(1000);
        const boutonsForm = await boutons(page);
        o.mesure("s39_v2_boutons_form_avant_speichern", boutonsForm);
        const bSpeichern = boutonsForm.find((b) => /Speichern/i.test(b));
        // Le refus S21 est MUET (bouton ferme) : on lit son etat avant de
        // cliquer, sinon un clic sans effet passe pour un defaut d'ecran.
        const speichernBereit = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^Speichern$/i.test((x.innerText || "").trim()));
          return b ? { da: true, gesperrt: !!b.disabled } : { da: false, gesperrt: null };
        });
        o.mesure("s39_v2_speichern_bereit", speichernBereit);
        const clicSpeichern = bSpeichern && speichernBereit.da && !speichernBereit.gesperrt
          ? await klickText(page, "Speichern", { genau: false }) : false;
        o.mesure("s39_v2_semis", { rempli, bSpeichern, clicSpeichern });
        await o.attendre(1500);
        const itemsApres = await page.evaluate(() => [...document.querySelectorAll(".kf-item")].map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 120)));
        o.mesure("s39_v2_items_apres_semis", itemsApres);
        uploadReussi = itemsApres.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
      }
      const docPresent = freiDejaLa || uploadReussi;
      akteS39.push({
        akt: `SUIVI SEMIS — ${freiDejaLa ? "un document Daniel Frei actif existait DEJA (semis anterieur d'aujourd'hui, reutilise)" : `upload REEL tente (fichier ${NOM_FICHIER}, bouton Speichern cherche en non-exact)`}`,
        bildschirm: "Medizin. Unterlagen",
        knopf: freiDejaLa ? "n/a — deja present" : "voir mesure s39_v2_semis",
        gelesen: `document actif Daniel Frei present: ${docPresent}`,
        verdikt: docPresent ? "VERT — un document medical actif pour Daniel Frei est present, exploitable pour les lignes 1/2/3" : "ROUGE — aucun document medical actif disponible, l'upload a echoue",
      });
      if (!docPresent) { o.mesure("akte_s39_suivi", akteS39); return; }

      // Verlauf — fuite du nom a la saisie (ligne 4), seulement si upload frais.
      if (!freiDejaLa) {
        const navV1 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        let fuite = null;
        if (navV1.ok) { await o.attendre(1800); const c = await corps(page); fuite = c.includes(NOM_FICHIER); }
        akteS39.push({
          akt: `Verlauf — recherche du nom du fichier « ${NOM_FICHIER} » (upload frais de cette passe) dans la ligne dokument_erfasst`,
          bildschirm: "Verlauf (wer hat was getan)",
          knopf: "n/a (lecture)",
          gelesen: `nom du fichier present dans le Verlauf: ${fuite}`,
          verdikt: navV1.ok ? (!fuite ? "VERT — le nom du fichier medical ne fuit pas au Verlauf a la saisie" : "ROUGE — le nom du fichier fuit au Verlauf a la saisie") : "ROUGE — ecran_manquant",
        });
      } else {
        akteS39.push({ akt: "Ligne 4 (fname a la saisie) — non testable ce passage : le document actif est un residu d'un semis anterieur (upload deja fait par une autre voie), pas un upload frais de cette sonde", bildschirm: "Medizin. Unterlagen", knopf: "n/a", gelesen: "voir voie4, s39c_verlauf_fuite_nom_fichier (deja mesure aujourd'hui)", verdikt: "kein Bildschirm — pas de geste de saisie frais a observer cette passe (precondition deja consommee par une autre voie)" });
      }

      // ---- Retrait REEL — RENAVIGATION EXPLICITE d'abord (le bug corrige).
      const retourM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.ok(retourM.ok, `retour explicite sur Medizin. Unterlagen avant le retrait${retourM.ok ? "" : ` — ${retourM.grund}`}`);
      await o.attendre(1500);
      const cliqueSuppr = await page.evaluate(() => {
        const item = [...document.querySelectorAll(".kf-item")].find((el) => /frei/i.test(el.innerText || "") && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(el.innerText || ""));
        if (!item) return { ok: false, motif: "kf-item Daniel Frei introuvable" };
        const btn = item.querySelector("button.linkbtn.del") || [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
        if (!btn) return { ok: false, motif: "bouton 🗑 introuvable" };
        btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true };
      });
      o.mesure("s39_v2_clic_suppr", cliqueSuppr);
      let reponseSuppr = null;
      if (cliqueSuppr.ok) reponseSuppr = await frageBox(page, o, { texte: "LÖSCHEN", confirmer: true });
      o.mesure("s39_v2_reponse_suppr", reponseSuppr);
      await o.attendre(1200);
      const itemsApresSuppr = await page.evaluate(() => [...document.querySelectorAll(".kf-item")].map((el) => (el.innerText || "").replace(/\s+/g, " ").slice(0, 100)));
      const freiPartiDeLaListe = !itemsApresSuppr.some((t) => /frei/i.test(t) && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(t));
      o.mesure("s39_v2_items_apres_suppr", itemsApresSuppr);

      const navV2 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      let verlaufApresSuppr = null, acteurLu = false;
      if (navV2.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        const i = c.search(/dokument_geloescht|Dokument gelöscht/i);
        verlaufApresSuppr = i >= 0 ? c.slice(Math.max(0, i - 80), i + 260) : c.slice(0, 300);
        acteurLu = /durch\s+[A-ZÄÖÜ][\wÀ-ÿ]+(\s+[A-ZÄÖÜ][\wÀ-ÿ]+)?/i.test(verlaufApresSuppr || "");
      }
      o.mesure("s39_v2_verlauf_apres_suppr", { verlaufApresSuppr, acteurLu });
      akteS39.push({
        akt: "SUIVI — retour explicite sur Medizin. Unterlagen, clic 🗑 sur Daniel Frei, LÖSCHEN, OK — retrait REEL ; puis Verlauf",
        bildschirm: "Medizin. Unterlagen → boite → Verlauf",
        knopf: `🗑(${JSON.stringify(cliqueSuppr)}) → LÖSCHEN → OK(${JSON.stringify(reponseSuppr && reponseSuppr.resultat)})`,
        gelesen: `retire de la liste active: ${freiPartiDeLaListe} ; Verlauf: ${JSON.stringify(verlaufApresSuppr)} ; acteur nomme: ${acteurLu}`,
        verdikt: (cliqueSuppr.ok && freiPartiDeLaListe && acteurLu) ? "VERT — retrait reel, document quitte la liste active, Verlauf NOMME l'acteur" : "ROUGE — retrait non confirme ou acteur non nomme au Verlauf",
      });
      if (!(cliqueSuppr.ok && freiPartiDeLaListe)) { o.mesure("akte_s39_suivi", akteS39); return; }

      akteS39.push({
        akt: "Recherche d'un ecran administrateur montrant la cloche recue par Daniel Frei (MA4) apres le retrait",
        bildschirm: "aucun trouve — Daniel Frei n'a pas de compte de connexion propre",
        knopf: "n/a", gelesen: "doctrine S10/S19-21 : aucun ecran de supervision par mitarbeiter atteignable",
        verdikt: "kein Bildschirm — la cloche existe cote fonction (melde(), verifiee au banc), aucune surface d'ecran administrateur ne la rend lisible sans compte propre au temoin",
      });

      // ---- Purge REELLE — RENAVIGATION EXPLICITE d'abord.
      const navD = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navD.ok, `retour explicite sur Dokumente & Scheine avant la purge${navD.ok ? "" : ` — ${navD.grund}`}`);
      let cliquePurge = null, reponsePurge = null, archiveTexteApres = null;
      if (navD.ok) {
        await o.attendre(1500);
        await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((op) => /Daniel Frei/.test(op.textContent || "")));
          if (!sel) return;
          const opt = [...sel.options].find((op) => /Daniel Frei/.test(op.textContent || ""));
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
        });
        await o.attendre(1500);
        const archiveOuverte = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          if (!det) return { ok: false, motif: "aucun <details> archive" };
          det.open = true; return { ok: true };
        });
        await o.attendre(600);
        o.mesure("s39_v2_archive_ouverte", archiveOuverte);
        if (archiveOuverte.ok) {
          cliquePurge = await page.evaluate(() => {
            const det = document.querySelector("details.vw-archiv");
            const item = [...det.querySelectorAll(".kf-item")].find((el) => /frei/i.test(el.innerText || "") && !/nguemnang|marinescu|demir|wójcik|wojcik/i.test(el.innerText || ""));
            if (!item) return { ok: false, motif: "ligne archivee Daniel Frei introuvable" };
            const btn = [...item.querySelectorAll("button")].find((b) => /Endgültig löschen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton introuvable" };
            btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true };
          });
          o.mesure("s39_v2_clic_purge", cliquePurge);
          if (cliquePurge.ok) reponsePurge = await frageBox(page, o, { texte: "P-KETTE-S39-KONF2-V3 purge reelle voie3 suivi", confirmer: true });
          o.mesure("s39_v2_reponse_purge", reponsePurge);
          await o.attendre(1200);
        }
        archiveTexteApres = await page.evaluate(() => {
          const det = document.querySelector("details.vw-archiv");
          return det ? (det.innerText || "").replace(/\s+/g, " ").slice(0, 800) : "aucune section archivee (liste vide)";
        });
      }
      const nomDisparuArchive = !(archiveTexteApres && archiveTexteApres.includes(NOM_FICHIER));
      let verlaufApresPurge = null, fuiteNomPurge = false;
      const navV3 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navV3.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        fuiteNomPurge = c.includes(NOM_FICHIER);
        const i = c.search(/dokument_(endg[uü]ltig_)?gel[oö]scht/i);
        verlaufApresPurge = i >= 0 ? c.slice(Math.max(0, i - 80), i + 260) : c.slice(0, 300);
      }
      o.mesure("s39_v2_verlauf_apres_purge", { verlaufApresPurge, fuiteNomPurge, archiveTexteApres });
      akteS39.push({
        akt: "SUIVI — retour explicite sur Dokumente & Scheine, Daniel Frei, Archivierte Dokumente, « 🗑 Endgültig löschen », motif, OK — purge REELLE ; puis archive et Verlauf",
        bildschirm: "Dokumente & Scheine → boite → Verlauf",
        knopf: cliquePurge ? `🗑 Endgültig löschen(${JSON.stringify(cliquePurge)}) → motif → OK(${JSON.stringify(reponsePurge && reponsePurge.resultat)})` : "condition prealable manquante",
        gelesen: `archive apres purge: ${archiveTexteApres} ; Verlauf: ${JSON.stringify(verlaufApresPurge)}`,
        verdikt: (cliquePurge && cliquePurge.ok && nomDisparuArchive && !fuiteNomPurge) ? "VERT — purge reelle, fichier et nom disparus de l'archive et du Verlauf" : "ROUGE — la purge n'a pas abouti comme attendu ou le nom subsiste",
      });
    } catch (e) {
      akteS39.push({ akt: "SUIVI S39 — exception generale", bildschirm: "Verwaltung", knopf: "n/a", gelesen: `EXCEPTION: ${String(e).slice(0, 250)}`, verdikt: "ROUGE — exception" });
    }
    o.mesure("akte_s39_suivi", akteS39);
  },
};
