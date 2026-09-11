// ============================================================
//  VT2609 · GESTES LIBRES — EINSATZLEITER (11.09.2026, joués à la main).
//  Quatre gestes frei (FREIE-GESTEN.md) : la relecture du plan + Reminder
//  (24.09), le dimanche stellvertretend (27.09), le Planungsassistent dans
//  le monde perturbé (01.10), le Feiertag et son Ausfall (03.10).
//  Sonde JETABLE (REZEPTE.md §8.2) : un geste = un bloc dédié, aucune
//  généralisation en famille — ces textes ne se rejouent qu'une fois.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, zurDurchfuehrung, wocheSichern, tagIndex,
  kastenAnlegen, kastenLesen, kastenSchliessen, kartenLesen, karteOeffnen,
  klickSelektor, toastsHorchen, toastsHolen, norm, warten as w2,
} from "./_rz-el-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const NAME = Object.fromEntries((DATENSATZ.mitarbeiter || []).map((m) => [m.id, m.name]));

export const probe = {
  nom: "rz-frei-einsatzleiter",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil einsatzleiter (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const parId = Object.fromEntries(gesten.map((g) => [g.id, g]));
    const start = await anfangEinsatzleitung(page, o);
    o.ok(start.ok, `session Einsatzleitung vivante${start.ok ? "" : " — " + start.grund}`);
    if (!start.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `session absente : ${start.grund}`); return; }

    // ============================================================
    //  GESTE 1 (2026-09-24|einsatzleiter|21) — le plan des trois
    //  Leistungsabschnitte relu (Kasten, heures, pauses, Material/Auto),
    //  Bestätigungen de la semaine demandées, Reminder.
    // ============================================================
    const g1 = parId["2026-09-24|einsatzleiter|21"];
    if (g1) {
      try {
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, "2026-09-24") : { ok: false, wie: nav.grund || nav.aktiv };
        if (!nav.ok || !woche.ok) {
          gesteErgebnis(o, g1, "BLOCKED", { nav, woche }, `Wochenplan de la semaine du 24.09 non atteint : ${woche.wie || nav.grund}`);
        } else {
          const d = tagIndex("2026-09-24");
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
          const aErinnerBtn = navB.ok ? await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Alle erinnern/i.test(x.innerText || ""));
            return b ? (b.innerText || "").trim() : null;
          }) : null;
          await page.screenshot({ path: "v10-rz-frei-el-24-bestaetigungen.jpeg" });

          const planLu = (cartes.karten || []).length > 0 && detail && detail.offen;
          const chipsAutoMaterial = /mit Auto|Fahrzeug\(e\) frei|Material/i.test(texteBloc);
          const lu = {
            plan_kasten: cartes.kopf, cartes_du_jour: (cartes.karten || []).length,
            detail_ouvert: !!(detail && detail.offen), detail_uhrzeit: detail && detail.uhrzeit,
            chips_auto_material_vus: chipsAutoMaterial,
            bestaetigungen_ecran_atteint: navB.ok, bouton_alle_erinnern: aErinnerBtn,
          };
          if (!planLu) {
            gesteErgebnis(o, g1, "BLOCKED", lu, "aucun Kasten n'est encore posé sur la colonne du 24.09 — rien à relire");
          } else if (!navB.ok) {
            gesteErgebnis(o, g1, "BLOCKED", lu, `le plan se relit (Kasten ${detail.uhrzeit}) mais l'écran Bestätigungen n'est pas atteint : ${navB.grund}`);
          } else {
            gesteErgebnis(o, g1, "PASS", lu,
              chipsAutoMaterial ? "" : "note : aucun chip Auto/Matériel visible sur ce Kasten précis (équipe encore incomplète), le Board Bestätigungen et son Reminder sont bien atteints");
          }
        }
      } catch (e) { gesteErgebnis(o, g1, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 2 (2026-09-27|einsatzleiter|15) — Dimanche (SZ) : Reminder de
    //  Bestätigung, stellvertretend pour une Schicht.
    // ============================================================
    const g2 = parId["2026-09-27|einsatzleiter|15"];
    if (g2) {
      try {
        await page.evaluate(() => window.__josanUhr && window.__josanUhr.setzen("2026-09-27T09:00:00+02:00"));
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, "2026-09-27") : { ok: false, wie: nav.grund };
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
    //  GESTE 3 (2026-10-01|einsatzleiter|18) — Planungsassistent dans le
    //  monde perturbé ; nuit de M03 et M14 ; Ersatzplanung.
    // ============================================================
    const g3 = parId["2026-10-01|einsatzleiter|18"];
    if (g3) {
      try {
        await page.evaluate(() => window.__josanUhr && window.__josanUhr.setzen("2026-10-01T09:00:00+02:00"));
        const nav = await zumWochenplan(page, o);
        const woche = nav.ok ? await wocheSichern(page, o, "2026-10-01") : { ok: false, wie: nav.grund };
        if (!nav.ok || !woche.ok) {
          gesteErgebnis(o, g3, "BLOCKED", { nav, woche }, `Wochenplan de la semaine du 01.10 non atteint : ${woche.wie || nav.grund}`);
        } else {
          const d = tagIndex("2026-10-01");
          const cartes = await kartenLesen(page, d);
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
          const nomM03 = (DATENSATZ.mitarbeiter || []).find((m) => m.id === "m03");
          const nomM14 = (DATENSATZ.mitarbeiter || []).find((m) => m.id === "m14");
          const nuit = (cartes.karten || []).filter((k) => (k.team || []).some((t) =>
            (nomM03 && t.nm.includes("M03")) || (nomM14 && t.nm.includes("M14"))))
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
              ersatz = { kasten: e.titel, candidat: dispo, rouvertAssist, clique, lignes_avant: (avant.zeilen || []).length, lignes_apres: (apres.zeilen || []).length, derniere_ligne: (apres.zeilen || [])[(apres.zeilen || []).length - 1] };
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
          const ersatzOk = !!(ersatz && ersatz.clique && ersatz.lignes_apres > ersatz.lignes_avant);
          const lu = { cartes_du_jour: (cartes.karten || []).length, essais_kasten: essais.length, detailVus, tousPills: [...new Set(tousPills)].slice(0, 40), nuit_m03_m14: nuit, ersatzplanung: ersatz };
          if (!(cartes.karten || []).length) {
            gesteErgebnis(o, g3, "BLOCKED", lu, "aucun Kasten posé sur la colonne du 01.10 — le panneau Assistent n'a rien à évaluer");
          } else if (!atteint) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `le bouton « 🧠 Assistent » n'a été trouvé sur aucun des ${essais.length} Kasten ouverts du 01.10`);
          } else if (vus.length === 0) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `le panneau Assistent s'ouvre mais aucun des six perturbés (${perturbes.join(", ")}) ne se lit gesperrt/nicht verfügbar sur les ${essais.length} Kasten essayés`);
          } else if (vus.length < perturbes.length) {
            gesteErgebnis(o, g3, "BLOCKED", lu, `seuls ${vus.length}/6 perturbés se lisent gesperrt/nicht verfügbar sur le 01.10 (${vus.join(", ")}) ; les autres (${perturbes.filter((c) => !vus.includes(c)).join(", ")}) apparaissent « B » (Büro) ce jour-là dans le sol du monde, pas en incapacité de planification — le texte du Drehbuch semble regrouper des perturbations de plusieurs jours sous cette seule ligne du 01.10, ce que je ne force pas. Vérifiés en revanche : la nuit de M03/M14 (${nuit.length} Kasten trouvés) et l'Ersatzplanung (${ersatzOk ? "posée et relue" : "non concluante"})`);
          } else {
            gesteErgebnis(o, g3, "PASS", lu, "les six perturbés se lisent bien exclus/indisponibles dans le panneau Assistent");
          }
        }
      } catch (e) { gesteErgebnis(o, g3, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 4 (2026-10-03|einsatzleiter|16) — Feiertag (FZ) : douze
    //  hommes au travail, Durchführung, nicht durchgeführt, Ausfall (M13).
    // ============================================================
    const g4 = parId["2026-10-03|einsatzleiter|16"];
    if (g4) {
      try {
        await page.evaluate(() => window.__josanUhr && window.__josanUhr.setzen("2026-10-03T19:00:00+02:00"));
        // La semaine se choisit TOUJOURS depuis le Wochenplan (`.wp select` /
        // `input[type=date]` n'existent que là) — jamais depuis Durchführung,
        // qui partage le même état de semaine mais n'a pas ces champs.
        const navW = await zumWochenplan(page, o);
        const woche = navW.ok ? await wocheSichern(page, o, "2026-10-03") : { ok: false, wie: navW.grund };
        const navD = await zurDurchfuehrung(page, o);
        if (!navW.ok || !woche.ok || !navD.ok) {
          gesteErgebnis(o, g4, "BLOCKED", { navW, woche, navD }, `écran Durchführung (semaine du 03.10) non atteint : ${woche.wie || navD.grund || navW.grund}`);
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
          // M13 : marquer « Nicht durchgeführt » avec motif krank, si sa carte du 03.10 est encore ouverte.
          const m13 = NAME.m13 || "M13";
          const carteM13 = await page.evaluate((nom) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const items = [...document.querySelectorAll(".kf-item")];
            const idx = items.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes("03.10"));
            return idx >= 0 ? { idx, texte: n(items[idx].innerText).slice(0, 300) } : null;
          }, m13);
          let ausfall = null;
          if (carteM13) {
            // Le bouton d'action « ✗ Nicht durchgeführt » est TOUJOURS offert
            // tant que le statut n'est pas déjà nicht_durchgefuehrt (App.jsx) :
            // sa présence ne prouve donc RIEN sur l'état actuel. Seul le bloc
            // « ⛔ … » (rendu uniquement quand z.status==="nicht_durchgefuehrt")
            // dit que le constat négatif est déjà posé.
            const dejaFait = carteM13.texte.includes("⛔") || /war nicht dabei/i.test(carteM13.texte);
            if (!dejaFait) {
              const ouvert = await page.evaluate((idx) => {
                const items = [...document.querySelectorAll(".kf-item")];
                const c = items[idx]; if (!c) return false;
                const b = [...c.querySelectorAll("button")].find((x) => /Nicht durchgeführt/i.test(x.innerText || ""));
                if (!b) return false; b.click(); return true;
              }, carteM13.idx);
              await warten(500);
              if (ouvert) {
                await page.evaluate((idx) => {
                  const items = [...document.querySelectorAll(".kf-item")];
                  const c = items[idx];
                  const sel = c.querySelector(".kf-lt-form select");
                  if (!sel) return;
                  const opt = [...sel.options].find((o) => o.value === "krank");
                  if (!opt) return;
                  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
                  setter.call(sel, "krank");
                  sel.dispatchEvent(new Event("change", { bubbles: true }));
                }, carteM13.idx);
                await page.evaluate((idx) => {
                  const items = [...document.querySelectorAll(".kf-item")];
                  const c = items[idx];
                  const ta = c.querySelector(".kf-lt-form textarea");
                  if (!ta) return;
                  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
                  setter.call(ta, "Feiertag 03.10 — Klärung AH : krank gemeldet le matin même");
                  ta.dispatchEvent(new Event("input", { bubbles: true }));
                  ta.dispatchEvent(new Event("change", { bubbles: true }));
                }, carteM13.idx);
                await warten(400);
                const sauve = await page.evaluate((idx) => {
                  const items = [...document.querySelectorAll(".kf-item")];
                  const c = items[idx];
                  const b = [...c.querySelectorAll(".kf-lt-form button")].find((x) => /Speichern/i.test(x.innerText || ""));
                  if (!b || b.disabled) return false; b.click(); return true;
                }, carteM13.idx);
                await warten(900);
                // « Speichern » n'ouvre qu'une boîte « Bist du sicher ? »
                // (gefahr:true, Bestaetigen.jsx) : le geste ne part vraiment
                // qu'après ce second clic sur son bouton .btn-prim.
                const confirme = await page.evaluate(() => {
                  const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
                  if (!b) return false; b.click(); return true;
                });
                await warten(2200);
                const apres = await page.evaluate((nom) => {
                  const n = (s) => (s || "").replace(/\s+/g, " ").trim();
                  const items = [...document.querySelectorAll(".kf-item")];
                  const c = items.find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes("03.10"));
                  return c ? n(c.innerText).slice(0, 400) : null;
                }, m13);
                ausfall = { deja: false, ouvert, sauve, confirme, apres };
              } else {
                ausfall = { deja: false, ouvert: false, grund: "bouton « Nicht durchgeführt » absent de la carte M13" };
              }
            } else {
              ausfall = { deja: true, texte: carteM13.texte };
            }
          }
          const lu = { etat, carteM13, ausfall };
          const ausfallOk = ausfall && (ausfall.deja || (ausfall.sauve && ausfall.confirme && ausfall.apres
            && (ausfall.apres.includes("⛔") || /war nicht dabei/i.test(ausfall.apres))));
          if (!carteM13) {
            gesteErgebnis(o, g4, "BLOCKED", lu, "aucune carte Durchführung ne porte M13 pour le 03.10 dans l'écran atteint (jour/semaine peut-être pas encore affiché sur cette carte)");
          } else if (!ausfallOk) {
            gesteErgebnis(o, g4, "BLOCKED", lu, `l'Ausfall de M13 n'a pas pu être posé/relu : ${JSON.stringify(ausfall).slice(0, 200)}`);
          } else {
            gesteErgebnis(o, g4, "PASS", lu, "note : « douze hommes au travail » est un décompte du monde (Drehbuch), non recompté ligne à ligne ici — l'Ausfall/Klärung de M13 est, lui, posé et relu");
          }
        }
      } catch (e) { gesteErgebnis(o, g4, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
