// ============================================================
//  VT2609 · GESTES LIBRES — EINSATZLEITER (11.09.2026, joués à la main).
//  Cinq sous-faits (FREIE-GESTEN.md) :
//    plan-abschnitte     — la relecture du plan des trois Abschnitte + Reminder.
//    sonntag-reminder    — le dimanche stellvertretend.
//    planungsassistent   — le Planungsassistent dans le monde perturbé de l'acte 2.
//    tagesbilanz-ausfall — la journée du samedi : douze au travail, Durchführung,
//                          nicht durchgeführt, et l'Ausfall que la prose demande.
//    anker               — un geste de couverture, lu par ses ancres.
//  Sonde JETABLE (REZEPTE.md §8.2) : un geste = un bloc dédié, aucune
//  généralisation en famille — ces textes ne se rejouent qu'une fois.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE PAR IDENTIFIANT ÉCRIT NE TROUVAIT PLUS
//  RIEN. Cette recette cherchait `parId["2026-09-24|einsatzleiter|21"]` : une
//  clef que la fenêtre de novembre ne produit plus, et dont même le RANG avait
//  bougé (le geste du premier jour y porte l'index 23). Les quatre blocs
//  s'appellent maintenant par le SOUS-FAIT que le câblage a nommé, et chacun
//  prend son jour dans son geste, jamais dans une date écrite.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, zurDurchfuehrung, wocheSichern, tagIndex,
  kastenAnlegen, kastenLesen, kastenSchliessen, kartenLesen, karteOeffnen,
  klickSelektor, toastsHorchen, toastsHolen, norm, warten as w2,
} from "./_rz-el-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { berlin, uhrSetzen } from "./_vt2609-kampagne.mjs";
import { schichtenDesTages, tagKurz, eindeutig } from "./_vt2609-l3-recours.mjs";

const NAME = Object.fromEntries((DATENSATZ.mitarbeiter || []).map((m) => [m.id, m.name]));

// 11.09.2026 — UNE ERSATZPLANUNG NE RESTE JAMAIS DANS LE MONDE. Le sol du
// Drehbuch nomme qui travaille chaque jour ; poser un homme de plus dans un
// Kasten cree de l'argent que l'oracle n'attend pas (meme faute que l'Ausfall
// de M13, REZEPTE §7.10, en sens inverse). La recette prouve donc la PORTE
// (le « ＋ einplanen » de l'assistant pose bien une ligne neuve, relue), puis
// la REPREND aussitot par le « × » de la ligne (App.jsx l.6369, `.edp-del`
// qui appelle delP) et relit que le Kasten retrouve son compte du sol.
async function teamZeileEntfernen(page, nomContient) {
  return page.evaluate((nom) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const lignes = [...document.querySelectorAll("#k2-detail table.k2-team:not(.k2-mat) tbody tr")];
    const cible = lignes.find((tr) => {
      const inp = [...tr.querySelectorAll("input.k2-in.cell")];
      return inp.some((e) => n(e.value).includes(nom));
    });
    if (!cible) return { ok: false, grund: `aucune ligne d'équipe ne porte « ${nom} »`, lignes: lignes.length };
    const b = cible.querySelector("button.edp-del");
    if (!b) return { ok: false, grund: "la ligne n'offre pas le « × » (.edp-del)", lignes: lignes.length };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, lignes_avant: lignes.length };
  }, nomContient);
}

export const probe = {
  nom: "rz-frei-einsatzleiter",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil einsatzleiter (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    // LE GESTE SE TROUVE PAR SON SOUS-FAIT, jamais par son identifiant. Un
    // identifiant porte le jour et le rang du geste dans son cahier : les deux
    // changent d'un lauf à l'autre. Le sous-fait, lui, est le FAIT, et il ne
    // change pas. Deux gestes du même sous-fait dans un même lancement ne se
    // trancheraient pas dans l'ombre : `eindeutig` le dirait (ce qui n'arrive
    // pas, le joueur groupant un jour à la fois).
    const parSousFait = {};
    for (const g of gesten) {
      const w = (g.params || {}).was;
      if (w) (parSousFait[w] = parSousFait[w] || []).push(g);
    }
    const unDe = (was) => {
      const l = parSousFait[was] || [];
      if (!l.length) return null;
      const e = eindeutig(l, `geste « ${was} »`, (x) => x.id);
      if (!e.ok) { for (const g of l) gesteErgebnis(o, g, "BLOCKED", { was }, e.grund); return null; }
      return e.wahl;
    };
    const start = await anfangEinsatzleitung(page, o);
    o.ok(start.ok, `session Einsatzleitung vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `session absente : ${start.grund}`); return; }

    // ============================================================
    //  SOUS-FAIT « plan-abschnitte » — le plan des trois Leistungsabschnitte
    //  relu (Kasten, heures, pauses, Material/Auto), Bestätigungen de la
    //  semaine demandées, Reminder.
    // ============================================================
    const g1 = unDe("plan-abschnitte");
    if (g1) {
      try {
        await uhrSetzen(page, berlin(g1.tag, (g1.params || {}).stunde || "09:00"));
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, g1.tag) : { ok: false, wie: nav.grund || nav.aktiv };
        if (!nav.ok || !woche.ok) {
          gesteErgebnis(o, g1, "BLOCKED", { nav, woche }, `Wochenplan de la semaine du ${g1.tag} non atteint : ${woche.wie || nav.grund}`);
        } else {
          const d = tagIndex(g1.tag);
          const cartes = await kartenLesen(page, d);
          // On ouvre la première carte du jour pour lire le détail (heures,
          // équipe, chips Auto/Matériel du bloc).
          let detail = null, texteBloc = "";
          if ((cartes.karten || []).length) {
            await karteOeffnen(page, d, 0);
            await warten(1200);
            detail = await kastenLesen(page);
            texteBloc = await page.evaluate(() => {
              const k = document.querySelector("#k2-detail");
              return k ? (k.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1200) : "";
            });
            await kastenSchliessen(page);
            await warten(400);
          }
          await page.screenshot({ path: "v10-rz-frei-el-24-plan.jpeg" });

          // Bestätigungen de la semaine : le Board.
          const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
          await warten(1200);
          const board = navB.ok ? await texte(page) : "";
          // Le Reminder que la phrase nomme : le bouton du Board. On compte
          // d'abord les lignes EN ATTENTE — sans cible, un Reminder n'est pas
          // un geste, c'est un bouton absent (même lecture qu'au 27.09).
          const boardEtat = navB.ok ? await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const rows = [...document.querySelectorAll(".ub-row")].map((r) => n(r.innerText).slice(0, 140));
            const b = [...document.querySelectorAll("button")].find((x) => /Alle erinnern/i.test(x.innerText || ""));
            return { wartend: rows.length, lignes: rows.slice(0, 12), bouton: b ? n(b.innerText) : null };
          }) : { wartend: 0, lignes: [], bouton: null };
          const aErinnerBtn = boardEtat.bouton;
          // Le Reminder est POSÉ quand il a une cible : clic, puis la boîte
          // « Unbestätigte erinnern ? » confirmée, puis la trace relue.
          let rappel = null;
          if (navB.ok && boardEtat.wartend > 0 && aErinnerBtn) {
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Alle erinnern/i.test(x.innerText || "")); b && b.click(); });
            await warten(800);
            const confirme = await page.evaluate(() => {
              const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
              if (!b) return false; b.click(); return true;
            });
            await warten(1500);
            const trace = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/Erinnerung gesendet[^.]{0,40}/)?.[0] || null);
            rappel = { confirme, trace };
          }
          await page.screenshot({ path: "v10-rz-frei-el-24-bestaetigungen.jpeg" });

          const planLu = (cartes.karten || []).length > 0 && detail && detail.offen;
          const chipsAutoMaterial = /mit Auto|Fahrzeug\(e\) frei|Material/i.test(texteBloc);
          const lu = {
            plan_kasten: cartes.kopf, cartes_du_jour: (cartes.karten || []).length,
            detail_ouvert: !!(detail && detail.offen), detail_uhrzeit: detail && detail.uhrzeit,
            chips_auto_material_vus: chipsAutoMaterial,
            bestaetigungen_ecran_atteint: navB.ok, bouton_alle_erinnern: aErinnerBtn,
            board_wartend: boardEtat.wartend, board_lignes: boardEtat.lignes, reminder: rappel,
          };
          const reminderPose = !!(rappel && rappel.confirme);
          if (!planLu) {
            gesteErgebnis(o, g1, "BLOCKED", lu, "aucun Kasten n'est encore posé sur la colonne du 24.09 — rien à relire");
          } else if (!navB.ok) {
            gesteErgebnis(o, g1, "BLOCKED", lu, `le plan se relit (Kasten ${detail.uhrzeit}) mais l'écran Bestätigungen n'est pas atteint : ${navB.grund}`);
          } else if (boardEtat.wartend === 0) {
            gesteErgebnis(o, g1, "BLOCKED", lu, `le plan des Leistungsabschnitte se relit bien (${(cartes.karten || []).length} Kasten au 24.09, détail ${detail.uhrzeit}${chipsAutoMaterial ? ", chips Auto/Matériel lus" : ""}) et le Board des Bestätigungen est atteint, mais il ne porte AUCUNE ligne en attente ce jour-là : le « Reminder » que la phrase nomme n'a pas de cible. La phrase nomme trois faits, le troisième n'est pas jouable (§8.4)`);
          } else if (!reminderPose) {
            gesteErgebnis(o, g1, "BLOCKED", lu, `le plan se relit et ${boardEtat.wartend} ligne(s) attendent, mais le Reminder n'a pas pu être confirmé (bouton « ${aErinnerBtn || "absent"} »)`);
          } else {
            gesteErgebnis(o, g1, "PASS", lu,
              chipsAutoMaterial ? "" : "note : aucun chip Auto/Matériel visible sur ce Kasten précis (équipe encore incomplète)");
          }
        }
      } catch (e) { gesteErgebnis(o, g1, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « sonntag-reminder » — Dimanche (SZ) : Reminder de
    //  Bestätigung, stellvertretend pour une Schicht.
    // ============================================================
    const g2 = unDe("sonntag-reminder");
    if (g2) {
      try {
        await uhrSetzen(page, berlin(g2.tag, (g2.params || {}).stunde || "09:00"));
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, g2.tag) : { ok: false, wie: nav.grund };
        const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
        await warten(1200);
        if (!navB.ok) {
          gesteErgebnis(o, g2, "BLOCKED", { nav, woche, navB }, `écran Bestätigungen non atteint : ${navB.grund}`);
        } else {
          const etat = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const rows = [...document.querySelectorAll(".ub-row")].map((r) => n(r.innerText).slice(0, 160));
            const alleBtn = [...document.querySelectorAll("button")].find((b) => /Alle erinnern/i.test(b.innerText || ""));
            return { attente: rows.length, lignes: rows.slice(0, 20), alleErinnernTexte: alleBtn ? n(alleBtn.innerText) : null };
          });
          o.mesure(`geste:${g2.id}:etat_avant`, etat);
          let rappelFait = false, rappelTexte = null;
          if (etat.alleErinnernTexte) {
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Alle erinnern/i.test(x.innerText || "")); b && b.click(); });
            await warten(800);
            // La boîte « Unbestätigte erinnern ? » — confirmer (jamais de mot de passe, jamais d'action externe : WhatsApp n'ouvre que si un tél. est renseigné, absent des comptes de test).
            const confirmee = await page.evaluate(() => {
              const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
              if (!b) return false; b.click(); return true;
            });
            await warten(1200);
            rappelTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/Erinnerung gesendet[^.]{0,40}/)?.[0] || null);
            rappelFait = confirmee;
          }
          // stellvertretend : « Rückmeldung erfassen » sur la première ligne en attente, si une existe.
          let stellvertretend = null;
          if (etat.attente > 0) {
            const nomCible = await page.evaluate(() => {
              const r = document.querySelector(".ub-row"); if (!r) return null;
              return (r.querySelector(".ub-name b") || {}).innerText || null;
            });
            const ouvert = await page.evaluate(() => {
              const r = document.querySelector(".ub-row"); if (!r) return false;
              const b = [...r.querySelectorAll("button")].find((x) => /Rückmeldung erfassen/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            });
            await warten(600);
            if (ouvert) {
              await page.evaluate(() => {
                const ta = document.querySelector(".ub-erf textarea.ta");
                if (!ta) return;
                const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
                setter.call(ta, "Sonntag — injoignable en direct, confirmation recueillie par téléphone");
                ta.dispatchEvent(new Event("input", { bubbles: true }));
                ta.dispatchEvent(new Event("change", { bubbles: true }));
              });
              await warten(300);
              const clique = await page.evaluate(() => {
                const b = [...document.querySelectorAll(".ub-erf .bst-ok")].find((x) => /Ganze Woche bestätigt/i.test(x.innerText || ""));
                if (!b || b.disabled) return false; b.click(); return true;
              });
              await warten(1200);
              // Validation dans la file « WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG »
              const valide = await page.evaluate((nom) => {
                const n = (s) => (s || "").replace(/\s+/g, " ").trim();
                const rk = [...document.querySelectorAll(".ub-rk")].find((r) => n(r.innerText).includes(nom));
                if (!rk) return { ok: false, grund: "aucune ligne de validation trouvée" };
                const b = rk.querySelector(".bst-ok");
                if (!b) return { ok: false, grund: "bouton Validieren absent" };
                b.click(); return { ok: true };
              }, nomCible);
              await warten(600);
              const confirmValid = await page.evaluate(() => {
                const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
                if (!b) return false; b.click(); return true;
              });
              await warten(1500);
              const apres = await page.evaluate((nom) => {
                const n = (s) => (s || "").replace(/\s+/g, " ").trim();
                const encoreLigne = [...document.querySelectorAll(".ub-row .ub-name b")].some((b) => n(b.innerText) === nom);
                return { encoreEnAttente: encoreLigne };
              }, nomCible);
              stellvertretend = { nomCible, clique, valide, confirmValid, apres };
            } else {
              stellvertretend = { nomCible, ouvert: false };
            }
          }
          const lu = { etat_avant: etat, rappel: { fait: rappelFait, texte: rappelTexte }, stellvertretend };
          const rappelOk = etat.alleErinnernTexte ? rappelFait : null; // null = rien à relancer (0 en attente)
          const stellOk = etat.attente > 0 ? !!(stellvertretend && stellvertretend.clique && stellvertretend.clique && !stellvertretend.apres.encoreEnAttente) : null;
          if (etat.attente === 0) {
            gesteErgebnis(o, g2, "BLOCKED", lu, "toutes les Schichten du dimanche 27.09 sont déjà bestätigt (0 ligne « wartend » dans le Board) — ni Reminder ni confirmation stellvertretend n'ont de cible réelle ce jour-là");
          } else if (rappelOk && stellOk) {
            gesteErgebnis(o, g2, "PASS", lu);
          } else {
            gesteErgebnis(o, g2, "BLOCKED", lu, `Reminder=${rappelOk} stellvertretend=${stellOk} — voir le détail dans lu`);
          }
        }
      } catch (e) { gesteErgebnis(o, g2, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « planungsassistent » — Planungsassistent dans le
    //  monde perturbé ; nuit de M03 et M14 ; Ersatzplanung.
    // ============================================================
    const g3 = unDe("planungsassistent");
    if (g3) {
      try {
        await uhrSetzen(page, berlin(g3.tag, (g3.params || {}).stunde || "09:00"));
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, g3.tag) : { ok: false, wie: nav.grund };
        if (!nav.ok || !woche.ok) {
          gesteErgebnis(o, g3, "BLOCKED", { nav, woche }, `Wochenplan de la semaine du 01.10 non atteint : ${woche.wie || nav.grund}`);
        } else {
          const d = tagIndex(g3.tag);
          const cartes = await kartenLesen(page, d);
          // REPRISE D'UN JEU ANTERIEUR (11.09, 17 h 30) : un premier jeu de
          // cette recette avait pose M06 dans le Kasten « VT2609-B05
          // Darmstadt » du 01.10 sans jamais le reprendre, alors que le sol
          // n'y plante que M01 et M02. On l'enleve avant toute mesure.
          let repriseAncienne = null;
          {
            const iB05 = (cartes.karten || []).findIndex((k) => String(k.titel || "").includes("B05"));
            if (iB05 >= 0) {
              await karteOeffnen(page, d, iB05);
              await warten(1000);
              const av = await kastenLesen(page);
              const surnumeraire = (av.zeilen || []).find((z) => /M06/.test(String(z.gemeldet || "")));
              if (surnumeraire) {
                const r = await teamZeileEntfernen(page, "M06");
                await warten(1500);
                const ap = await kastenLesen(page);
                repriseAncienne = { kasten: (cartes.karten[iB05] || {}).titel, retire: r, lignes_avant: (av.zeilen || []).length, lignes_apres: (ap.zeilen || []).length };
              } else {
                repriseAncienne = { kasten: (cartes.karten[iB05] || {}).titel, rien_a_reprendre: true, lignes: (av.zeilen || []).length };
              }
              await kastenSchliessen(page);
              await warten(400);
            }
          }
          o.mesure(`geste:${g3.id}:reprise_jeu_anterieur`, repriseAncienne);
          // On balaie PLUSIEURS Kasten du jour (chaque poste peut avoir sa
          // propre porte, un lock personne — Krank/Schulung/Dokument — vaut
          // pour tous les postes, mais autant élargir l'échantillon).
          const essais = [];
          const nMax = Math.min((cartes.karten || []).length, 6);
          for (let i = 0; i < nMax; i++) {
            await karteOeffnen(page, d, i);
            await warten(1000);
            const ouvertAssist = await page.evaluate(() => {
              const b = [...document.querySelectorAll("#k2-detail button.linkbtn")].find((x) => /Assistent/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            });
            await warten(800);
            const lu = ouvertAssist ? await page.evaluate(() => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const bouton = [...document.querySelectorAll("#k2-detail button.linkbtn")].map((b) => n(b.innerText)).find((t) => /^Assistent/i.test(t));
              const gesperrtLigne = [...document.querySelectorAll("#k2-detail .fns")].map((e) => n(e.innerText)).find((t) => /^⛔ Gesperrt/.test(t));
              // Les pastilles GESPERRT : celles qui suivent la ligne "⛔ Gesperrt"
              // et précèdent "🔒 Nicht verfügbar" (ou la fin du panneau).
              const conteneur = [...document.querySelectorAll("#k2-detail")][0];
              const enfants = conteneur ? [...conteneur.querySelectorAll(".fns, .team-pill")] : [];
              let zone = null; const gesperrtPills = [], nichtVerfPills = [];
              for (const el of enfants) {
                const t = n(el.innerText);
                if (el.classList.contains("fns") && /^⛔ Gesperrt/.test(t)) { zone = "gesperrt"; continue; }
                if (el.classList.contains("fns") && /Nicht verfügbar/.test(t)) { zone = "nichtverf"; continue; }
                if (el.classList.contains("fns")) continue;
                if (zone === "gesperrt") gesperrtPills.push(t);
                else if (zone === "nichtverf") nichtVerfPills.push(t);
              }
              return { bouton: bouton || null, gesperrtLigne: gesperrtLigne || null, gesperrtPills, nichtVerfPills };
            }) : null;
            await kastenSchliessen(page);
            await warten(400);
            essais.push({ i, titel: (cartes.karten[i] || {}).titel, ouvertAssist, lu });
          }
          // La nuit de M03 et M14 (Schicht traversant/franchissant la soirée) :
          // simple relecture des cartes déjà lues plus haut, aucune saisie.
          // 08.10.2026 · LA CARTE SE CHERCHE PAR CE QUE LE SOL ECRIT, pas par
          // le code. Le monde est passe aux formes reelles (decision 456) : le
          // nom d affichage de m03 et m14 ne porte plus « M03 » ni « M14 ». La
          // fiche garde son code, et l ecran peut montrer l un ou l autre : on
          // retient donc la carte qui nomme le NOM DU SOL ou le code de la
          // fiche. Deux hommes nommes ici, et aucun autre : la garde reste la
          // meme, ce qui a change c est l etiquette qu on y lit.
          const maM03 = (DATENSATZ.mitarbeiter || []).find((m) => m.id === "m03");
          const maM14 = (DATENSATZ.mitarbeiter || []).find((m) => m.id === "m14");
          const nennt = (nm, ma, code) => !!ma && (String(nm || "").includes(ma.name) || String(nm || "").includes(code));
          const nuit = (cartes.karten || []).filter((k) => (k.team || []).some((t) =>
            nennt(t.nm, maM03, "M03") || nennt(t.nm, maM14, "M14")))
            .map((k) => ({ titel: k.titel, uhrzeit: k.uhrzeit, team: k.team.map((t) => t.nm) }));

          // Ersatzplanung : sur le premier Kasten qui offrait un poste ouvert
          // ET au moins un candidat libre, on clique « ＋ einplanen » sur le
          // premier candidat proposé, puis on relit le Kasten pour voir la
          // ligne neuve. Un geste réel, jamais une simple lecture du bouton.
          let ersatz = null;
          for (const e of essais) {
            if (!e.ouvertAssist) continue;
            await karteOeffnen(page, d, e.i);
            await warten(1000);
            const rouvertAssist = await page.evaluate(() => {
              const b = [...document.querySelectorAll("#k2-detail button.linkbtn")].find((x) => /Assistent/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            });
            await warten(700);
            const dispo = await page.evaluate(() => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const b = document.querySelector("#k2-detail button.assist-plus");
              return b ? n(b.closest(".team-pill").innerText) : null;
            });
            if (dispo) {
              const avant = await kastenLesen(page);
              const clique = await page.evaluate(() => {
                const b = document.querySelector("#k2-detail button.assist-plus");
                if (!b) return false; b.click(); return true;
              });
              await warten(1500);
              const apres = await kastenLesen(page);
              // La reprise, dans la MEME ouverture du Kasten : on retire la
              // ligne qu'on vient de poser, et on relit le compte du sol.
              const nomCandidat = String(dispo || "").split(" ⓘ")[0].trim();
              const reprise = await teamZeileEntfernen(page, nomCandidat.split(" ")[0] || "M");
              await warten(1500);
              const nachher = await kastenLesen(page);
              ersatz = {
                kasten: e.titel, candidat: dispo, rouvertAssist, clique,
                lignes_avant: (avant.zeilen || []).length,
                lignes_apres: (apres.zeilen || []).length,
                derniere_ligne: (apres.zeilen || [])[(apres.zeilen || []).length - 1],
                reprise, lignes_apres_reprise: (nachher.zeilen || []).length,
                monde_intact: (nachher.zeilen || []).length === (avant.zeilen || []).length,
              };
              await kastenSchliessen(page);
              await warten(400);
              break;
            }
            await kastenSchliessen(page);
            await warten(300);
          }
          await page.screenshot({ path: "v10-rz-frei-el-1010-ersatzplanung.jpeg" });

          const perturbes = ["M02", "M03", "M06", "M07", "M09", "M10"];
          const tousPills = essais.flatMap((e) => e.lu ? [...(e.lu.gesperrtPills || []), ...(e.lu.nichtVerfPills || [])] : []);
          const vus = perturbes.filter((c) => tousPills.some((t) => t.startsWith(c)));
          const detailVus = perturbes.map((c) => ({ code: c, pastille: tousPills.find((t) => t.startsWith(c)) || null }));
          const atteint = essais.some((e) => e.ouvertAssist);
          const ersatzOk = !!(ersatz && ersatz.clique && ersatz.lignes_apres > ersatz.lignes_avant && ersatz.monde_intact);
          const lu = { cartes_du_jour: (cartes.karten || []).length, essais_kasten: essais.length, detailVus, tousPills: [...new Set(tousPills)].slice(0, 40), nuit_m03_m14: nuit, ersatzplanung: ersatz, reprise_jeu_anterieur: repriseAncienne };
          if (!(cartes.karten || []).length) {
            gesteErgebnis(o, g3, "BLOCKED", lu, "aucun Kasten posé sur la colonne du 01.10 — le panneau Assistent n'a rien à évaluer");
          } else if (!atteint) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `le bouton « 🧠 Assistent » n'a été trouvé sur aucun des ${essais.length} Kasten ouverts du 01.10`);
          } else if (vus.length === 0) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `le panneau Assistent s'ouvre mais aucun des six perturbés (${perturbes.join(", ")}) ne se lit gesperrt/nicht verfügbar sur les ${essais.length} Kasten essayés`);
          } else if (vus.length < perturbes.length) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `seuls ${vus.length}/6 perturbés se lisent gesperrt/nicht verfügbar sur le 01.10 (${vus.join(", ")}) ; les autres (${perturbes.filter((c) => !vus.includes(c)).join(", ")}) apparaissent « B » (Büro) ce jour-là dans le sol du monde, pas en incapacité de planification — le texte du Drehbuch semble regrouper des perturbations de plusieurs jours sous cette seule ligne du 01.10, ce que je ne force pas. Vérifiés en revanche : la nuit de M03/M14 (${nuit.length} Kasten trouvés) et l'Ersatzplanung (${ersatzOk ? "posée, relue, puis REPRISE pour que le sol du monde reste intact" : "non concluante"})`);
          } else {
            gesteErgebnis(o, g3, "PASS", lu, "les six perturbés se lisent bien exclus/indisponibles dans le panneau Assistent");
          }
        }
      } catch (e) { gesteErgebnis(o, g3, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « tagesbilanz-ausfall » — la journée nommée par le cahier :
    //  douze hommes au travail, Durchführung, nicht durchgeführt, et l'Ausfall
    //  que la prose demande sur un homme que le SOL fait travailler.
    //
    //  08.10.2026 (LAUF 3) — « 03.10 » ÉTAIT ÉCRIT QUATRE FOIS DANS CE BLOC :
    //  dans l'horloge, dans la semaine du Wochenplan, et DEUX FOIS dans la
    //  recherche des cartes à l'écran (`innerText.includes("03.10")`). Appelé
    //  sur un samedi de décembre, ce bloc comptait donc zéro carte et lisait la
    //  journée d'un jour absent de la fenêtre. Le libellé court de la carte
    //  vient maintenant du jour du geste (`tagKurz`), et la Schicht de l'homme
    //  que la prose veut mettre en Ausfall se lit DANS LE SOL
    //  (datensatz.json#kalender), au lieu d'être décrite dans une phrase.
    // ============================================================
    const g4 = unDe("tagesbilanz-ausfall");
    if (g4) {
      try {
        await uhrSetzen(page, berlin(g4.tag, (g4.params || {}).stunde || "19:00"));
        // La semaine se choisit TOUJOURS depuis le Wochenplan (`.wp select` /
        // `input[type=date]` n'existent que là) — jamais depuis Durchführung,
        // qui partage le même état de semaine mais n'a pas ces champs.
        const navW = await zumWochenplan(page, o);
        const woche = navW.ok ? await wocheSichern(page, o, g4.tag) : { ok: false, wie: navW.grund };
        const navD = await zurDurchfuehrung(page, o);
        if (!navW.ok || !woche.ok || !navD.ok) {
          gesteErgebnis(o, g4, "BLOCKED", { navW, woche, navD }, `écran Durchführung (semaine du ${g4.tag}) non atteint : ${woche.wie || navD.grund || navW.grund}`);
        } else {
          await warten(1200);
          // Par défaut le board ne montre que les Schichten « offen » — M13
          // a déjà une ligne « confirme sa Schicht … l'Einsatzleitung constate »
          // dans le Drehbuch (famille ma-tag, probablement déjà jouée) : sa
          // carte peut donc être « durchgeführt » et n'apparaître que sous
          // « Alle ». On bascule le filtre avant de chercher sa carte.
          await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /^Alle$/.test((x.innerText || "").trim()));
            b && b.click();
          });
          await warten(900);
          const etat = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const items = [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText).slice(0, 200));
            return { total: items.length, extrait: items.slice(0, 30) };
          });
          o.mesure(`geste:${g4.id}:etat`, etat);
          // 11.09.2026, DECISION DU PUPITRE (REZEPTE.md §7.10) — LE MONDE FAIT
          // FOI SUR LA PROSE. La phrase du Drehbuch nomme un Ausfall, mais le
          // sol du monde FAIT TRAVAILLER cet homme ce jour-la, et l'oracle
          // compte sa majoration. Un premier jeu de cette recette a pose
          // l'Ausfall et detruit 1 039,50 EUR a Saarbrucken. Ce bloc ne pose
          // donc PLUS RIEN : il lit la carte de l'homme nomme, compte les
          // hommes au travail, et rend BLOCKED avec le motif. Le pupitre
          // tranche.
          //
          // L'HOMME SE LIT DANS LA PHRASE, SA SCHICHT DANS LE SOL. « M13 »
          // etait ecrit ici ; il est maintenant tire de la phrase du geste, et
          // sa Schicht du jour vient du kalender. Quand la phrase ne nomme
          // personne, ce bloc ne devine pas : il le dit.
          const maIdDerPhrase = ((String(g4.text || "").match(/Ausfall de (M\d\d)/) || [])[1] || "").toLowerCase() || null;
          const m13 = maIdDerPhrase ? (NAME[maIdDerPhrase] || maIdDerPhrase.toUpperCase()) : null;
          const tagLabelKurz = tagKurz(g4.tag);
          // La Schicht du sol pour cet homme ce jour : le producteur du monde,
          // jamais une phrase recopiee. Deux Schichten le meme jour ne se
          // trancheraient pas dans l'ombre.
          const schichtDesSols = maIdDerPhrase
            ? eindeutig(schichtenDesTages(g4.tag, maIdDerPhrase), `Schicht de ${maIdDerPhrase.toUpperCase()} le ${g4.tag}`,
              (x) => `${x.funktion} ${x.von}-${x.bis} ${x.baustelle}`)
            : { ok: false, code: "leer", grund: "la phrase du geste ne nomme aucun homme en Ausfall" };
          const carteM13 = m13 ? await page.evaluate(({ nom, label }) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const items = [...document.querySelectorAll(".kf-item")];
            const idx = items.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(label));
            return idx >= 0 ? { idx, texte: n(items[idx].innerText).slice(0, 400) } : null;
          }, { nom: m13, label: tagLabelKurz }) : null;
          // Les cartes du 03.10 : combien portent un constat positif, combien
          // un Ausfall. Lecture seule, aucune ecriture.
          // LE STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON (leçon du
          // 11.09, « faux vert du pictogramme »). Les mots « ✓ Durchgeführt »
          // et « ✗ Nicht durchgeführt » sont les DEUX BOUTONS d'action, offerts
          // quel que soit l'état : compter le texte revient à compter les
          // boutons. Le vrai statut est la CLASSE de la carte
          // (DurchfuehrungBoard l.492 : `.kf-item.gruen` = durchgeführt,
          // `.kf-item.rot` = nicht durchgeführt).
          const journee = await page.evaluate((label) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => n(c.innerText).includes(label));
            return {
              cartes_du_tages: cartes.length,
              durchgefuehrt: cartes.filter((c) => c.classList.contains("gruen")).length,
              nicht_durchgefuehrt: cartes.filter((c) => c.classList.contains("rot")).length,
              ohne_status: cartes.filter((c) => !c.classList.contains("gruen") && !c.classList.contains("rot")).length,
              extrait: cartes.slice(0, 20).map((c) => n(c.innerText).slice(0, 160)),
            };
          }, tagLabelKurz);
          await page.screenshot({ path: `v10-rz-frei-el-${g4.tag}-tagesbilanz.jpeg` });
          const ausfallDejaPose = !!(carteM13 && (carteM13.texte.includes("⛔") || /war nicht dabei/i.test(carteM13.texte)));
          const sol = schichtDesSols.ok ? schichtDesSols.wahl : null;
          const solSatz = sol
            ? `Schicht ${sol.maId.toUpperCase()} · ${sol.baustelle} · ${sol.funktion} · ${sol.von}-${sol.bis}${sol.fall ? " · " + sol.fall : ""} (datensatz.json#kalender, ${g4.tag})`
            : `aucune Schicht du sol pour cet homme le ${g4.tag} — ${schichtDesSols.grund}`;
          const lu = {
            etat_total: etat.total, journee, carte_der_phrase: carteM13,
            ma_der_phrase: maIdDerPhrase, tag_label: tagLabelKurz,
            ausfall_deja_pose_par_un_jeu_precedent: ausfallDejaPose,
            sol_du_monde: solSatz, schicht_des_sols: schichtDesSols,
          };
          gesteErgebnis(o, g4, "BLOCKED", lu, ausfallDejaPose
            ? `REZEPTE §7.10 : la prose demande un Ausfall que le sol du monde REFUSE (${solSatz}). L'Ausfall posé par un jeu antérieur de cette recette se relit ENCORE à l'écran (« war nicht dabei ») : il faut le reprendre par un constat positif avant l'oracle, geste du pupitre. Rien n'a été posé par ce jeu-ci.`
            : `REZEPTE §7.10 : la prose demande un Ausfall que le sol du monde REFUSE (${solSatz}). Le geste est donc joué en lecture seule : la journée se relit à l'écran (${journee.cartes_du_tages} carte(s) le ${tagLabelKurz}), aucun Ausfall n'est posé. Le pupitre tranche sur la clause « Ausfall » du Drehbuch.`);
        }
      } catch (e) { gesteErgebnis(o, g4, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  CE QUI RESTE : LES AUTRES SOUS-FAITS, ET AUCUN SILENCE.
    //
    //  Les quatre blocs ci-dessus ne prennent qu'un geste chacun. Les gestes
    //  de COUVERTURE (« Couverture · … ») partent à la lecture par ancre, chez
    //  ce profil ; tout autre sous-fait que cette recette ne connaît pas rend
    //  un refus qui NOMME la phrase. Un geste conduit ici et laissé sans
    //  verdict se lirait « la recette n'a pas rendu de verdict » — la forme
    //  exacte de la leçon du 13.09, et la pire des trois.
    // ============================================================
    const joues = new Set([g1, g2, g3, g4].filter(Boolean).map((g) => g.id));
    for (const g of gesten) {
      if (joues.has(g.id)) continue;
      const p = g.params || {};
      try {
        if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else if (["plan-abschnitte", "sonntag-reminder", "planungsassistent", "tagesbilanz-ausfall"].includes(p.was)) {
          // Un second geste du même sous-fait dans le même lancement : `unDe`
          // l'a déjà refusé en nommant les deux, rien à ajouter ici.
          continue;
        } else sousFaitInconnu(o, g, "rz-frei-einsatzleiter");
      } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
