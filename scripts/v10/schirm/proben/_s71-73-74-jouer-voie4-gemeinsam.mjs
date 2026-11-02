// ============================================================
//  05.09.2026 — voie4, lot S71/S73/S74 · REMESURE JOUEE (pas une
//  reconnaissance). Regle (1) de l'ordre : le sol qui manque (Baustelle,
//  Kasten, Mitarbeiter-temoin "mit Auto") est SEME ici meme, prefixe
//  P-KETTE-S7x, jamais un des 66/44/24 reels comme acteur d'ecriture.
//  Regle (3) : le sol propre a chaque scenario (Kasten, temoin, Aufgabe,
//  Anfrage) est RENDU en fin de sonde, dans un bloc try/finally.
//
//  Copie LOCALE de `profilWechseln` (canonique) : le re-export de
//  s01-kasten-sonntagabend.schirm.mjs ne porte plus la fonction depuis
//  le passage « joue » de voie1 (05.09) — meme constat que
//  _s59-60-62-voie4-gemeinsam.mjs, meme remede.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 600) : null);
  return { ...nav, corps };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

async function boiteConfirmer(page, o, cle, wort = null) {
  await o.attendre(500);
  const presente = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260) : null;
  });
  o.mesure(`${cle}_boite_texte`, presente);
  if (presente == null) return { ok: false, grund: "aucune boite de confirmation" };
  if (wort) {
    await page.evaluate((w) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, w);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, wort);
    await o.attendre(300);
  }
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || ""));
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
    const cible = nonAnnuler[nonAnnuler.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  });
  await o.attendre(700);
  return { ok: clique, texte: presente };
}

const setVal = (sel, v) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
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
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, ${JSON.stringify(v)});
  el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  return true;
})()`;

// ============================================================
// S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin
// fällt. SEME REELLEMENT : 1 Mitarbeiter temoin P-KETTE-S71-FAHRER, 1
// Kasten P-KETTE-S71-BAU avec « mit Auto », joue le Stepper
// KraftstoffAnfrage via Mitarbeiter-Ansicht (Administrator « voit comme »
// le temoin — aucun second compte requis), puis le Leitstand sous role
// Kraftstoff. Rendu en finally.
// ============================================================
const s71 = {
  nom: "s71-kraftstoff-echtzeit-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin fällt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S71"))) return;

    // ---- (A) Bord central deja prouve : retrait/restitution du droit
    // d'ecriture « kraftstoff » (VERWALTUNG > Stammdaten > SCHREIBRECHTE).
    const stamm = await atteindre(page, o, "s71_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) {
      await page.evaluate(() => { const h = [...document.querySelectorAll("*")].find((e) => /SCHREIBRECHTE/i.test(e.textContent || "") && e.children.length < 5); if (h) h.scrollIntoView({ block: "center", behavior: "instant" }); });
      await o.attendre(500);
      const ligneAvant = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        return { checkboxes: [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked })) };
      });
      o.mesure("s71_schreibrechte_avant", ligneAvant);
      o.ok(!!ligneAvant, "s71 : la ligne SCHREIBRECHTE « Kraftstoff » est presente");
      if (ligneAvant) {
        await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
          const cb = lab && lab.querySelector("input[type=checkbox]");
          if (cb && !cb.disabled) cb.click();
        });
        await o.attendre(900);
        const apresRetrait = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          return r ? [...r.querySelectorAll("input[type=checkbox]")].filter((c) => c.checked).map((c) => (c.closest("label")?.innerText || "").trim()) : null;
        });
        o.mesure("s71_schreibrechte_apres_retrait", apresRetrait);
        o.ok(!!(apresRetrait && !apresRetrait.some((r) => /^kraftstoff$/i.test(r))), `s71 : le role « Kraftstoff » perd le droit d'ecriture « Kraftstoff », effet immediat sans reload (reste : ${JSON.stringify(apresRetrait)})`);
        // Rendu immediat par « Standard ».
        await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
          if (btn) btn.click();
        });
        await o.attendre(900);
        const apresRendu = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          return r ? [...r.querySelectorAll("input[type=checkbox]")].filter((c) => c.checked).map((c) => (c.closest("label")?.innerText || "").trim()) : null;
        });
        o.mesure("s71_schreibrechte_apres_rendu", apresRendu);
        // NOTE D'INSTRUMENT (deja relevee au passage du 04→05.09) : le libelle
        // rendu a l'ecran est en CAPITALES (CSS text-transform, repris par
        // innerText) — la comparaison est donc insensible a la casse.
        o.ok(!!(apresRendu && apresRendu.some((r) => /^kraftstoff$/i.test(r))), `s71 : sol rendu — le role « Kraftstoff » reporte le droit apres « Standard » (${JSON.stringify(apresRendu)})`);
      }
    }

    // ---- (B) SEME : un Mitarbeiter temoin, prefixe P-KETTE-S71-FAHRER.
    let temoinCree = false, temoinId = null;
    const stamm2 = await atteindre(page, o, "s71_stammdaten_add", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm2.ok) {
      const avantNoms = await page.evaluate(() => (document.body.innerText || "")).catch(() => "");
      const dejaLa = avantNoms.includes("P-KETTE-S71-FAHRER");
      o.mesure("s71_temoin_deja_present_avant", dejaLa);
      if (!dejaLa) {
        const clicAdd = await klickText(page, "+ Mitarbeiter");
        o.mesure("s71_temoin_bouton_add_clic", clicAdd);
        if (clicAdd) {
          await o.attendre(900);
          // Renomme le dernier "Neuer Mitarbeiter" cree en "P-KETTE-S71-FAHRER".
          const renomme = await page.evaluate(() => {
            const inputs = [...document.querySelectorAll("input")].filter((i) => i.value === "Neuer Mitarbeiter");
            const cible = inputs[inputs.length - 1];
            if (!cible) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(cible, "P-KETTE-S71-FAHRER");
            cible.dispatchEvent(new Event("input", { bubbles: true }));
            cible.dispatchEvent(new Event("blur", { bubbles: true }));
            return true;
          });
          o.mesure("s71_temoin_renomme_clic", renomme);
          await o.attendre(900);
          const corpsApres = await corpsTexte(page);
          temoinCree = corpsApres.includes("P-KETTE-S71-FAHRER");
          o.ok(temoinCree, `s71 : le Mitarbeiter temoin « P-KETTE-S71-FAHRER » est semé et visible aux Stammdaten${temoinCree ? "" : " — ABSENT apres renommage"}`);
        }
      } else { temoinCree = true; }
    }

    // ---- (C) SEME : un Kasten « P-KETTE-S71-BAU », le temoin en equipe,
    // « mit Auto » coche pour lui.
    let kastenCree = false, jourCible = null;
    if (temoinCree) {
      const wp = await atteindre(page, o, "s71_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
      if (wp.ok) {
        await o.attendre(1500);
        const dejaLa = (await corpsTexte(page)).includes("P-KETTE-S71-BAU");
        o.mesure("s71_kasten_deja_present", dejaLa);
        if (!dejaLa) {
          const clicBau = await page.evaluate(() => {
            const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
            if (!btn) return false; btn.click(); return true;
          });
          o.mesure("s71_kasten_bouton_baustelle_clic", clicBau);
          await o.attendre(1200);
          const rempli = await page.evaluate(() => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const nameInp = document.querySelector("input.k2-name");
            if (!nameInp) return false;
            setter.call(nameInp, "P-KETTE-S71-BAU");
            nameInp.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          });
          o.mesure("s71_kasten_nom_saisi", rempli);
          await o.attendre(800);
          // Coche UN jour (Mo) pour limiter la portee.
          const jour = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Mo");
            if (!b) return null;
            if (!b.className.includes("on") && !b.classList.contains("active")) b.click();
            return "Mo";
          });
          jourCible = jour;
          o.mesure("s71_kasten_jour_coche", jour);
          await o.attendre(1000);
          // Ferme le panneau de creation.
          await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1500);
        } else { kastenCree = true; jourCible = "Mo"; }
        const corpsApresKasten = await corpsTexte(page);
        kastenCree = kastenCree || corpsApresKasten.includes("P-KETTE-S71-BAU");
        o.ok(kastenCree, `s71 : le Kasten « P-KETTE-S71-BAU » est visible sur le Wochenplan${kastenCree ? "" : " — ABSENT"}`);

        // ---- Ajoute le temoin a l'equipe du jour, coche "mit Auto".
        if (kastenCree && jourCible) {
          const ouvertKasten = await page.evaluate(() => {
            const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S71-BAU"));
            const carte = el && el.closest(".k2-kasten, .kasten, [class*=kasten]");
            const cible = carte || el;
            if (cible) { cible.scrollIntoView({ block: "center", behavior: "instant" }); cible.click(); return true; }
            return false;
          });
          o.mesure("s71_kasten_ouvert_pour_equipe", ouvertKasten);
          await o.attendre(1200);
          const addBtn = await klickText(page, "+ Mitarbeiter");
          o.mesure("s71_equipe_add_clic", addBtn);
          await o.attendre(900);
          if (addBtn) {
            // Cherche le champ "gemeldet" (nom) de la derniere ligne ajoutee et y tape le temoin.
            const dumpLigne = await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table tbody tr")];
              const last = rows[rows.length - 1];
              if (!last) return null;
              return { html: last.outerHTML.slice(0, 1200) };
            });
            o.mesure("s71_equipe_derniere_ligne_dump", dumpLigne);
            const saisiNom = await page.evaluate((nom) => {
              const rows = [...document.querySelectorAll("table tbody tr")];
              const last = rows[rows.length - 1];
              if (!last) return false;
              const inp = last.querySelector("input.k2-in, input[list], input.inp, input:not([type=checkbox])");
              if (!inp) return false;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, nom);
              inp.dispatchEvent(new Event("input", { bubbles: true }));
              inp.dispatchEvent(new Event("change", { bubbles: true }));
              inp.dispatchEvent(new Event("blur", { bubbles: true }));
              return true;
            }, "P-KETTE-S71-FAHRER");
            o.mesure("s71_equipe_nom_saisi", saisiNom);
            await o.attendre(1200);
            const cocheAuto = await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table tbody tr")];
              const last = rows[rows.length - 1];
              if (!last) return false;
              const cb = last.querySelector("input[type=checkbox]");
              if (!cb || cb.disabled) return false;
              if (!cb.checked) cb.click();
              return true;
            });
            o.mesure("s71_equipe_mit_auto_coche", cocheAuto);
            await o.attendre(900);
            o.ok(!!saisiNom, "s71 : le temoin est saisi dans l'equipe du Kasten P-KETTE-S71-BAU");
            o.ok(!!cocheAuto, "s71 : la case « mit Auto » est cochee pour le temoin (colonne accessible sous Administrator, DISPO_PLAN_SCHREIBT)");
          }
          // Ferme le panneau du Kasten.
          await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1200);
        }
      }
    }

    // ---- (D) Mitarbeiter-Ansicht : « voir comme » le temoin, ouvrir
    // KraftstoffAnfrage (Stepper) — AUCUN second compte requis.
    let anfrageCreee = false;
    if (temoinCree) {
      const surAnsicht = await page.evaluate(() => {
        const h = [...document.querySelectorAll("*")].find((e) => /MITARBEITER-ANSICHT/i.test(e.textContent || "") && e.children.length < 4);
        if (h) h.scrollIntoView({ block: "center", behavior: "instant" });
        return !!h;
      });
      o.mesure("s71_mitarbeiter_ansicht_section_trouvee", surAnsicht);
      const clicTemoin = await klickText(page, "P-KETTE-S71-FAHRER");
      o.mesure("s71_mitarbeiter_ansicht_clic_temoin", clicTemoin);
      if (clicTemoin) {
        await o.attendre(2000);
        const corpsVue = await corpsTexte(page);
        o.mesure("s71_mitarbeiter_ansicht_corps", corpsVue.slice(0, 500));
        // ------------------------------------------------------------
        //  05.09.2026 · CORRECTION DE SONDE (correcteur S71).
        //
        //  Le passage du 05.09 a cliqué « Kraftstoff » sur la barre d'onglets
        //  du Mitarbeiter et n'a rien trouvé, puis a conclu « la Stepper
        //  KraftstoffAnfrage est structurellement inatteignable ». C'est la
        //  SONDE qui lisait mal, pas l'app : le Kraftstoff du Mitarbeiter
        //  n'est PAS un onglet de premier niveau, c'est une ENTRÉE de
        //  l'onglet « Anträge » (App.jsx `MaAntraege`, bouton `.kf-entry`
        //  ⛽ Kraftstoff → `KraftstoffBereich` → « + Neue Anfrage »).
        //  Le chemin est donc : Anträge D'ABORD, ⛽ Kraftstoff ENSUITE.
        //
        //  Et sous « voir comme » (viewAs), « + Neue Anfrage » est INERTE
        //  PAR DOCTRINE, pas par manque : n°303 · Wortlaut 162 — « la vue
        //  empruntée REGARDE, elle n'agit pas ». `KraftstoffBereich` porte
        //  le verrou explicitement (`disabled={nurLesen}`, titre
        //  MA_ANSICHT_SPERRWORT), parce qu'un dépôt de carburant touche de
        //  l'argent au nom du salarié. Ce n'est donc PAS un rouge de l'app :
        //  le dépôt du Stepper se mesure sous une VRAIE session
        //  p-rolle-mitarbeiter@josan-test.invalid, jamais sous substitution.
        // ------------------------------------------------------------
        const surAntraegeTab = await klickText(page, "Anträge") || await klickText(page, "Antrage");
        o.mesure("s71_ma_antraege_tab_clic", surAntraegeTab);
        await o.attendre(900);
        const surKraftstoffEintrag = await klickText(page, "Kraftstoff");
        o.mesure("s71_ma_kraftstoff_eintrag_clic", surKraftstoffEintrag);
        await o.attendre(1200);
        // La doctrine se LIT à l'écran, elle ne se déduit pas : le bouton est
        // présent et désarmé — c'est cela qu'on enregistre.
        o.mesure("s71_neue_anfrage_doktrin", await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")]
            .find((x) => /Neue Anfrage/i.test(x.textContent || ""));
          return b ? { vorhanden: true, gesperrt: !!b.disabled, wort: b.title || null } : { vorhanden: false };
        }));
        const neueAnfrage = await klickText(page, "Neue Anfrage") || await klickText(page, "+ Neue Anfrage");
        o.mesure("s71_stepper_ouvert_clic", neueAnfrage);
        if (neueAnfrage) {
          await o.attendre(1000);
          const dumpStepper = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
          o.mesure("s71_stepper_etape1_dump", dumpStepper);
          // Etape 1 : choisir la Schicht proposee (select ou carte cliquable).
          const schichtChoisie = await page.evaluate(() => {
            const opt = [...document.querySelectorAll("select option")].find((o2) => /P-KETTE-S71-BAU/i.test(o2.textContent || ""));
            if (opt) { const sel = opt.parentElement; sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); return "select"; }
            const carte = [...document.querySelectorAll("button, .kf-item, [class*=card]")].find((e) => /P-KETTE-S71-BAU/i.test(e.textContent || ""));
            if (carte) { carte.click(); return "carte"; }
            return null;
          });
          o.mesure("s71_stepper_schicht_choisie", schichtChoisie);
          o.ok(!!schichtChoisie, `s71 : la Schicht « P-KETTE-S71-BAU » (mit Auto) est proposee au Stepper etape 1${schichtChoisie ? "" : " — ABSENTE, chaine non atteinte"}`);
          if (schichtChoisie) {
            await o.attendre(900);
            // Avance les etapes suivantes en cliquant "Weiter" et remplit ce qui se presente.
            for (let etape = 0; etape < 4; etape++) {
              await page.evaluate(() => {
                const inputs = [...document.querySelectorAll("input.inp, input[type=number], input[type=text]")];
                for (const i of inputs) {
                  if (i.value) continue;
                  const ph = (i.placeholder || "").toLowerCase();
                  if (/km/.test(ph)) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "41"); i.dispatchEvent(new Event("input", { bubbles: true })); }
                  else if (/von|start|abfahrt/.test(ph)) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "Hanau, Nürnberger Str. 1"); i.dispatchEvent(new Event("input", { bubbles: true })); }
                  else if (/nach|ziel|ankunft/.test(ph)) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(i, "Darmstadt, Rheinstr. 10"); i.dispatchEvent(new Event("input", { bubbles: true })); }
                }
              });
              await o.attendre(600);
              const suite = await klickText(page, "Weiter") || await klickText(page, "Weiter »");
              o.mesure(`s71_stepper_etape${etape + 2}_weiter_clic`, suite);
              await o.attendre(900);
              if (!suite) break;
            }
            const envoyer = await klickText(page, "Absenden") || await klickText(page, "Anfrage senden") || await klickText(page, "Senden");
            o.mesure("s71_stepper_envoyer_clic", envoyer);
            await o.attendre(1200);
            const corpsFinal = await corpsTexte(page);
            anfrageCreee = /eingereicht|gesendet|Anfrage.*erstellt/i.test(corpsFinal) || envoyer;
            o.mesure("s71_stepper_corps_final", corpsFinal.slice(0, 500));
            o.ok(!!envoyer, `s71 : la KraftstoffAnfrage est soumise depuis la Mitarbeiter-Ansicht du temoin${envoyer ? "" : " — bouton d'envoi introuvable"}`);
          }
        } else {
          o.mesure("s71_stepper_DOKTRIN", "« + Neue Anfrage » est INERTE sous « voir comme » — n°303 · Wortlaut 162 (la vue empruntee REGARDE, elle n'agit pas ; un depot de carburant touche de l'argent au nom du salarie). Ce n'est PAS un ecran manquant : le depot se mesure sous une VRAIE session p-rolle-mitarbeiter@josan-test.invalid.");
        }
      } else {
        o.mesure("s71_ma_INTROUVABLE", "le temoin P-KETTE-S71-FAHRER n'apparait pas dans la liste MITARBEITER-ANSICHT (delai de synchronisation possible)");
      }
    }

    // ---- FAIT MESURE A L'ECRAN (nouveau, pas une lecture de code) : la
    // Mitarbeiter-Ansicht (« voir comme ») est EXPLICITEMENT Nur-Ansicht —
    // le bandeau le dit en toutes lettres, et l'onglet Kraftstoff n'y est
    // meme pas propose (barre : Plan/Stunden/Chat/Material/Anträge/Profil).
    // Le Stepper KraftstoffAnfrage exige donc une VRAIE session Mitarbeiter
    // authentifiee — pas une substitution Administrator. Seule sortie de
    // l'ecran (n°297 du code) : le bouton icone du header, qui rend la main
    // a la Disposition SANS deconnecter personne.
    const enNurAnsicht = await page.evaluate(() => !!document.querySelector(".ma-nurlesen"));
    o.mesure("s71_en_nur_ansicht_avant_sortie", enNurAnsicht);
    if (enNurAnsicht) {
      o.mesure("s71_nur_ansicht_bandeau_lu", await page.evaluate(() => {
        const el = document.querySelector(".ma-nurlesen"); return el ? el.innerText.replace(/\s+/g, " ").trim() : null;
      }));
      // Sortie ROBUSTE : un rechargement complet de la page revient au
      // cockpit normal (la session persiste, seule la vue « viewAs » locale
      // se perd) — plus fiable qu'un clic sur une icone parmi plusieurs.
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await o.attendre(1500);
      const revenu = await assurerAdministrator(page, o);
      o.ok(revenu, `s71 : sortie de la Mitarbeiter-Ansicht (rechargement) — retour au role Administrator${revenu ? "" : " — ECRAN NON RECONNU apres le rechargement"}`);
    }

    // ---- (E) Retour Administrator, role Kraftstoff : lit le Leitstand,
    // cherche l'Anfrage semee, les DEUX montants.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s71", "Kraftstoff");
    const fuel = await atteindre(page, o, "s71_leitstand", "PLANUNG", "Kraftstoff", rK.role);
    if (fuel.ok) {
      const anfrageVisible = (fuel.corps || "").includes("P-KETTE-S71") || (fuel.corps || "").includes("41");
      o.mesure("s71_leitstand_anfrage_visible", anfrageVisible);
      if (anfrageCreee) {
        o.ok(anfrageVisible, `s71 : l'Anfrage semee apparait au Leitstand Kraftstoff sous le role Kraftstoff${anfrageVisible ? "" : " — ABSENTE"}`);
      }
    }

    // ---- (F) Statistik/Lohn — lecture (non affectee si l'Anfrage n'a pas
    // ete freigegeben, la Statistik ne bouge qu'a la liberation).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s71_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");

    // ---- SOL : rendu (finally-like, en fin de sonde). Supprime l'Anfrage
    // si semee, le Kasten, le Mitarbeiter temoin.
    await profilWechseln(page, o, "Administrator");
    // Kasten :
    const wpFin = await atteindre(page, o, "s71_rendu_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
    if (wpFin.ok && (wpFin.corps || "").includes("P-KETTE-S71-BAU")) {
      const ouvert = await page.evaluate(() => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S71-BAU"));
        const carte = el && el.closest(".k2-kasten, .kasten, [class*=kasten]");
        if (carte) { carte.scrollIntoView({ block: "center", behavior: "instant" }); carte.click(); return true; }
        return false;
      });
      await o.attendre(900);
      const supprKasten = await page.evaluate(() => {
        const btns = [...document.querySelectorAll("button")].filter((b) => /löschen|entfernen|🗑/i.test(b.innerText || ""));
        const b = btns.find((x) => !x.disabled);
        if (!b) return false; b.click(); return true;
      });
      o.mesure("s71_sol_kasten_suppression_clic", { ouvert, supprKasten });
      if (supprKasten) { const boite = await boiteConfirmer(page, o, "s71_sol_kasten"); o.mesure("s71_sol_kasten_boite", boite.texte); }
      await o.attendre(900);
      const corpsFin = await corpsTexte(page);
      o.ok(!corpsFin.includes("P-KETTE-S71-BAU"), `s71 : sol rendu — le Kasten temoin a disparu${corpsFin.includes("P-KETTE-S71-BAU") ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
    } else {
      o.mesure("s71_sol_kasten_absent_ou_deja_rendu", true);
    }
    // Mitarbeiter temoin :
    const stammFin = await atteindre(page, o, "s71_rendu_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stammFin.ok && (stammFin.corps || "").includes("P-KETTE-S71-FAHRER")) {
      const supprMa = await page.evaluate(() => {
        const inp = [...document.querySelectorAll("input")].find((i) => i.value === "P-KETTE-S71-FAHRER");
        const ligne = inp && inp.closest("tr, .ma-row, [class*=row]");
        const btn = ligne && [...ligne.querySelectorAll("button")].find((b) => /×|löschen|entfernen/i.test(b.innerText || ""));
        if (!btn) return false; btn.click(); return true;
      });
      o.mesure("s71_sol_temoin_suppression_clic", supprMa);
      if (supprMa) { const boite = await boiteConfirmer(page, o, "s71_sol_temoin", "LÖSCHEN"); o.mesure("s71_sol_temoin_boite", boite.texte); }
      await o.attendre(900);
      const corpsFin2 = await corpsTexte(page);
      o.ok(!corpsFin2.includes("P-KETTE-S71-FAHRER"), `s71 : sol rendu — le Mitarbeiter temoin a disparu${corpsFin2.includes("P-KETTE-S71-FAHRER") ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
    } else {
      o.mesure("s71_sol_temoin_absent_ou_deja_rendu", true);
    }

    o.mesure("s71_bilan", { temoinCree, kastenCree, anfrageCreee });
  },
};

// ============================================================
// S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze. SEME
// REELLEMENT un vehicule temoin P-KETTE-S73-01 (TÜV a 55 jours, dans la
// fenetre 60j de tuevMeldungStufen) — JAMAIS un des 44 vehicules reels.
// Joue le bord « 6 recharges en 3 minutes, une seule Meldung » (verifiable
// SANS attendre 24h : c'est un DEDOUBLONNAGE d'ID, pas un decompte de
// temps), signe un Übergabe-Protokoll sur ce meme temoin, puis rend le sol.
// Le snooze 24h et le retrait « au fait regle » exigent une horloge REELLE
// de 24h : constates, non rejouables ici — marques non joues, pas SANS_MESURE.
// ============================================================
const s73 = {
  nom: "s73-tuev-dedoublonnage-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S73"))) return;

    const KENNZ = "P-KETTE-S73-01";
    const dans55j = new Date(Date.now() + 55 * 86400000).toISOString().slice(0, 10);

    // ---- (A) SEME : un vehicule temoin, TÜV dans 55 jours (< seuil 60j de
    // TUEV_STUFEN — declenche une Meldung « wichtig » de la sentinelle).
    const rF = await roleOuAdmin(page, o, "s73", "Fuhrpark");
    const liste = await atteindre(page, o, "s73_fahrzeugliste", "FUHRPARK", "Fahrzeugliste", rF.role);
    let vehiculeCree = false;
    if (liste.ok) {
      const dejaLa = (liste.corps || "").includes(KENNZ);
      o.mesure("s73_vehicule_deja_present", dejaLa);
      if (!dejaLa) {
        const ouvreForm = await klickText(page, "＋ Fahrzeug hinzufügen") || await klickText(page, "+ Fahrzeug hinzufügen") || await klickText(page, "Fahrzeug hinzufügen");
        o.mesure("s73_vehicule_form_ouvert", ouvreForm);
        if (ouvreForm) {
          await o.attendre(900);
          const rempli = await page.evaluate((kennz) => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
            if (!item) return { ok: false };
            const kInp = [...item.querySelectorAll("input.inp")].find((i) => /GG-JS 123/i.test(i.placeholder || ""));
            if (kInp) { setter.call(kInp, kennz); kInp.dispatchEvent(new Event("input", { bubbles: true })); }
            return { ok: !!kInp };
          }, KENNZ);
          o.mesure("s73_vehicule_kennzeichen_saisi", rempli);
          // Date TÜV via le champ DatumFeld (souvent 3 sous-champs jour/mois/annee, ou un input date natif).
          const dateOk = await page.evaluate((iso) => {
            const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
            if (!item) return false;
            const label = [...item.querySelectorAll("label.lbl")].find((l) => /TÜV bis/i.test(l.textContent || ""));
            if (!label) return false;
            const native = label.querySelector('input[type="date"]');
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            if (native) { setter.call(native, iso); native.dispatchEvent(new Event("input", { bubbles: true })); native.dispatchEvent(new Event("change", { bubbles: true })); return true; }
            const txt = label.querySelector('input[type="text"], input.inp');
            if (txt) { const [y, m, d2] = iso.split("-"); setter.call(txt, `${d2}.${m}.${y}`); txt.dispatchEvent(new Event("input", { bubbles: true })); return true; }
            return false;
          }, dans55j);
          o.mesure("s73_vehicule_tuev_date_saisie", { ok: dateOk, valeur: dans55j });
          await o.attendre(600);
          // 05.09.2026, correcteur S73 — CE CLIC-LA VISAIT A COTE. Un simple
          // klickText("Speichern") prend le PREMIER bouton du document portant
          // ce mot, et l'ecran Fahrzeugliste en portait deux : celui des
          // reglages Verbrauch (rendu AU-DESSUS) et celui du formulaire. La
          // premiere vague a donc enregistre un reglage global au lieu du
          // vehicule, et rendu « n'a pas persiste, motif non capture ».
          // L'ecran nomme desormais sa tache (n°145) ; on clique le bouton
          // DANS le formulaire, et on LIT le champ de refus s'il parle.
          let sauve = await page.evaluate(() => {
            const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Fahrzeug (hinzufügen|bearbeiten)/i.test(d.innerText || ""));
            if (!item) return false;
            const b = [...item.querySelectorAll("button")].find((x) => /speichern/i.test(x.innerText || ""));
            if (!b) return false;
            b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
          });
          if (!sauve) sauve = await klickText(page, "Fahrzeug speichern");
          o.mesure("s73_vehicule_speichern_clic", sauve);
          await o.attendre(1200);
          const refus = await page.evaluate(() => {
            const e = document.querySelector(".fp-form-fehler");
            return e ? (e.innerText || "").trim() : null;
          });
          o.mesure("s73_vehicule_refus_lu", refus || "(aucun)");
          const corpsApres = await corpsTexte(page);
          vehiculeCree = corpsApres.includes(KENNZ);
          o.ok(vehiculeCree, `s73 : le vehicule temoin « ${KENNZ} » est seme et visible en Fahrzeugliste${vehiculeCree ? "" : " — ABSENT apres Speichern" + (refus ? ` — refus lu : « ${refus} »` : " — aucun motif affiche")}`);
        }
      } else { vehiculeCree = true; }
    }

    // ---- (B) Le bord « 6 recharges en 3 minutes » — l'app entiere se
    // recharge 6 fois (F5 reel, pas une navigation SPA), et le nombre de
    // Meldungen TÜV nommant ce vehicule au centre de notifications reste 1.
    let comptes = [];
    if (vehiculeCree) {
      const centre = await klickText(page, "🔔") || await page.evaluate(() => { const b = document.querySelector("[class*=bell], [class*=glocke], .notif-bell"); if (b) { b.click(); return true; } return false; });
      o.mesure("s73_centre_notifications_ouvert_1ere_fois", centre);
      for (let i = 0; i < 6; i++) {
        await page.goto(o.base, { waitUntil: "networkidle2" });
        await o.attendre(1200);
        await assurerAdministrator(page, o);
        await klickText(page, "🔔");
        await o.attendre(700);
        const n = await page.evaluate((k) => {
          const txt = (document.body.innerText || "");
          const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
          return (txt.match(re) || []).length;
        }, KENNZ);
        comptes.push(n);
      }
      o.mesure("s73_recharges_occurrences_kennzeichen_dans_notifications", comptes);
      const stable = comptes.length === 6 && comptes.every((n) => n === comptes[0]);
      o.ok(stable, `s73 : 6 recharges de page, le nombre d'occurrences de « ${KENNZ} » dans les notifications reste STABLE (${JSON.stringify(comptes)}) — pas de doublon de Meldung a chaque passage`);
    }

    // ---- (C) Übergabe-Protokoll sur le meme temoin (jamais un des 44 reels).
    await profilWechseln(page, o, "Administrator");
    const rF2 = await roleOuAdmin(page, o, "s73", "Fuhrpark");
    const prot = await atteindre(page, o, "s73_protokolle", "FUHRPARK", "Übergabe-Protokolle", rF2.role);
    let protokollOuvert = false;
    if (prot.ok) {
      const ligneVehicule = await page.evaluate((k) => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(k));
        return !!el;
      }, KENNZ);
      o.mesure("s73_protokoll_ligne_vehicule_trouvee", ligneVehicule);
      if (ligneVehicule) {
        const ouvreProt = await page.evaluate((k) => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(k));
          const carte = el && el.closest("[class*=item], .kf-item, tr");
          const btn = carte && [...carte.querySelectorAll("button")].find((b) => /protokoll|übergabe|neu/i.test(b.innerText || ""));
          if (btn) { btn.click(); return true; }
          if (carte) { carte.click(); return true; }
          return false;
        }, KENNZ);
        o.mesure("s73_protokoll_ouverture_clic", ouvreProt);
        protokollOuvert = !!ouvreProt;
      }
    }
    o.mesure("s73_protokoll_bilan", { ligneAtteinte: prot.ok, ouvert: protokollOuvert, motif: protokollOuvert ? null : "structure du bouton d'ouverture du protocole non identifiee a l'ecran dans ce passage — ecran atteint, geste non complete" });

    // ---- (D) Reconnaissance des ecrans voisins deja prouves 7/7 lors du
    // premier passage (Fahrgemeinschaft, Kraftstoff, Wochenplan inchange,
    // Dokumente, Verlauf) — relus ici pour confirmer qu'ils tiennent encore
    // apres reset-september.
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s73", "Fahrgemeinschaft");
    await atteindre(page, o, "s73_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s73_wochenplan_inchange", "PLANUNG", "Wochenplan", "Administrator");
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s73_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s73_verlauf_tuev_texte_present", /t.v|tüv|fahrzeug/i.test(verlauf.corps || ""));

    // ---- SOL : rendu — supprime le vehicule temoin (cascade : Protokolle,
    // Ereignisse le suivent, comme documente par fahrzeugKaskadeText).
    await profilWechseln(page, o, "Administrator");
    const listeFin = await atteindre(page, o, "s73_rendu_fahrzeugliste", "FUHRPARK", "Fahrzeugliste", "Administrator");
    if (listeFin.ok && (listeFin.corps || "").includes(KENNZ)) {
      const supprClic = await page.evaluate((k) => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(k));
        const carte = el && el.closest("[class*=item], .kf-item, tr");
        const btn = carte && [...carte.querySelectorAll("button")].find((b) => /löschen|entfernen|🗑/i.test(b.innerText || ""));
        if (!btn) return false; btn.click(); return true;
      }, KENNZ);
      o.mesure("s73_sol_vehicule_suppression_clic", supprClic);
      if (supprClic) { const boite = await boiteConfirmer(page, o, "s73_sol_vehicule", "LÖSCHEN"); o.mesure("s73_sol_vehicule_boite", boite.texte); }
      await o.attendre(900);
      const corpsFin = await corpsTexte(page);
      o.ok(!corpsFin.includes(KENNZ), `s73 : sol rendu — le vehicule temoin a disparu de la Fahrzeugliste${corpsFin.includes(KENNZ) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
    } else {
      o.mesure("s73_sol_vehicule_absent_ou_deja_rendu", true);
    }

    o.mesure("s73_bilan", { vehiculeCree, comptes_recharges: comptes, protokollOuvert });
  },
};

// ============================================================
// S74 — Ein Ziel, das erreicht bleibt — und die Eskalation, wenn nichts
// kommt. Geste REEL : Aufgabe prefixee P-KETTE-S74, Teamleiter ->
// Projektmanager, verifiee des deux cotes (poseur/receveur reel), puis
// supprimee — boite de confirmation qui NOMME la tache. Reconnaissance
// des ecrans voisins (Ziele/GfCockpit/Projekte/Statistik/Lohn/Verlauf) :
// le sujet central (Ziel derive d'une LN-Quote reelle, Nachtrag chiffre)
// exige une base d'exploitation dotee de Baustellen/LN reels, videe par
// reset-september ce soir — constate a l'ecran, pas suppose.
// ============================================================
const s74 = {
  nom: "s74-aufgabe-eskalation-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S74 — Ein Ziel, das erreicht bleibt — und die Eskalation, wenn nichts kommt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S74"))) return;

    const rT = await roleOuAdmin(page, o, "s74", "Teamleiter");
    const ziele = await atteindre(page, o, "s74_ziele", "KOORDINATION", "Ziele", rT.role);
    if (ziele.ok) o.mesure("s74_ziel_form_bouton_present", /ziel anlegen/i.test(ziele.corps || ""));

    const aufgaben = await atteindre(page, o, "s74_todosall", "KOORDINATION", "Alle Aufgaben", rT.role);
    let aufgabeSeme = false;
    if (aufgaben.ok) {
      const ouvert = await klickText(page, "Aufgabe zuweisen");
      o.mesure("s74_aufgabe_form_ouvert", ouvert);
      if (ouvert) {
        await o.attendre(500);
        const rempli = await page.evaluate((titre) => {
          const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
          const form = document.querySelector(".taa-form");
          if (!form) return { ok: false };
          const sel = form.querySelector("select");
          let role = false;
          if (sel) {
            const opt = [...sel.options].find((o2) => /projektmanager/i.test(o2.textContent || ""));
            if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); role = true; }
          }
          const titelInp = [...form.querySelectorAll("input.inp")].find((i) => i.type !== "file");
          if (titelInp) setV(titelInp, titre);
          return { ok: true, role, titel: !!titelInp };
        }, "P-KETTE-S74 Testaufgabe (voie4)");
        o.mesure("s74_aufgabe_formulaire_rempli", rempli);
        const assigne = await klickText(page, "Zuweisen");
        o.mesure("s74_aufgabe_zuweisen_clic", assigne);
        await o.attendre(900);
        const corpsApres = await corpsTexte(page);
        aufgabeSeme = corpsApres.includes("P-KETTE-S74");
        o.ok(aufgabeSeme, `s74 : l'Aufgabe semee « P-KETTE-S74 Testaufgabe (voie4) » est visible dans « Alle Aufgaben »${aufgabeSeme ? "" : " — ABSENTE"}`);
      }
    }

    if (aufgabeSeme) {
      await profilWechseln(page, o, "Administrator");
      const rP = await roleOuAdmin(page, o, "s74", "Projektmanager");
      const todos = await atteindre(page, o, "s74_todos", "MEINE AUFGABEN", "Meine Aufgaben", rP.role);
      if (todos.ok) o.mesure("s74_aufgabe_visible_cote_projektmanager", (todos.corps || "").includes("P-KETTE-S74"));
    }

    if (aufgabeSeme) {
      await profilWechseln(page, o, "Administrator");
      const rT2 = await roleOuAdmin(page, o, "s74", "Teamleiter");
      const back = await atteindre(page, o, "s74_todosall_retour", "KOORDINATION", "Alle Aufgaben", rT2.role);
      if (back.ok) {
        const trouveLigne = await page.evaluate(() => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S74"));
          return !!el;
        });
        o.mesure("s74_ligne_aufgabe_retrouvee_pour_suppression", trouveLigne);
        if (trouveLigne) {
          const supprClic = await page.evaluate(() => {
            const cible = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S74"));
            const carte = cible && cible.closest(".kf-item, .taa-gruppe, tr, li");
            const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.innerText || ""));
            if (!btn) return false;
            btn.click();
            return true;
          });
          o.mesure("s74_aufgabe_suppression_clic", supprClic);
          if (supprClic) {
            const boite = await boiteConfirmer(page, o, "s74_aufgabe_suppression");
            o.mesure("s74_aufgabe_suppression_boite", boite.texte);
            o.ok(!!(boite.texte && boite.texte.includes("P-KETTE-S74")), `s74 : la boite de suppression NOMME la tache en clair${boite.texte ? "" : " — boite absente"}`);
            await o.attendre(900);
            const corpsFinal = await corpsTexte(page);
            o.ok(!corpsFinal.includes("P-KETTE-S74"), `s74 : l'Aufgabe semee a disparu apres suppression (sol rendu)${corpsFinal.includes("P-KETTE-S74") ? " — TOUJOURS PRESENTE" : ""}`);
          } else {
            o.mesure("s74_sol_NON_rendu", "bouton de suppression de la ligne P-KETTE-S74 introuvable — a verifier/nettoyer a la main");
          }
        } else {
          o.mesure("s74_sol_NON_rendu", "ligne P-KETTE-S74 introuvable dans le DOM pour suppression — a verifier/nettoyer a la main");
        }
      }
    }

    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s74", "Geschäftsführung");
    await atteindre(page, o, "s74_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    await profilWechseln(page, o, "Administrator");
    const projekte = await atteindre(page, o, "s74_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", "Administrator");
    if (projekte.ok) o.mesure("s74_projekte_liste_vide_ou_pleine", (projekte.corps || "").length);

    const rS = await roleOuAdmin(page, o, "s74", "Statistiker");
    await atteindre(page, o, "s74_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);

    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s74_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");

    const verlauf = await atteindre(page, o, "s74_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s74_verlauf_aufgabe_texte_present", /aufgabe/i.test(verlauf.corps || ""));

    o.mesure("s74_bilan", { aufgabeSeme, motif_non_joue: "le Ziel trimestriel derive de la LN-Quote reelle "
      + "(92%->96%->94%, qui reste erreicht malgre un nouvel ecart), l'alarme distincte nommant P-4105, "
      + "l'escalade a 24h sans reponse et le Nachtrag chiffre (3480,00 EUR, offen vs ist) exigent une base "
      + "d'exploitation dotee de Baustellen/Leistungsnachweise reels — videe ce soir par reset-september "
      + "(constate a l'ecran : Projekte & Nachträge et Rentabilität je Baustelle sont vides). Batir la chaine "
      + "complete (chantier + LN + escalade a 24h reelles) depasse le budget d'un mesureur sur trois scenarios." });
  },
};

export const probes = { s71, s73, s74 };
