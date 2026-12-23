// ============================================================
//  VT2609 · GESTES LIBRES — UNTERKUNFT (11.09.2026, joués à la main).
//  Deux gestes frei (FREIE-GESTEN.md), 30.09 et 06.10. Sonde jetable
//  (REZEPTE.md §8.2), ordre chronologique, une seule session.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
// 08.10.2026 (LAUF 3) — LA FENÊTRE DU LAUF, POUR LA GARDE CI-DESSOUS.
import { PERIODE } from "./_vt2609-l3-recours.mjs";
import { gesteSpielen, sitzung } from "./_vt2609-l3-anker.mjs";

const uhr = (page, iso) => page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z), iso);
const tab = (page, label) => page.evaluate((label) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => nu(x.innerText).includes(label));
  if (!b) return false; b.click(); return true;
}, label);

export const probe = {
  nom: "rz-frei-unterkunft",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil unterkunft (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const parId = Object.fromEntries(gesten.map((g) => [g.id, g]));
    // ============================================================
    //  08.10.2026 (LAUF 3) — LA GARDE DE FENÊTRE, AVANT TOUT GESTE.
    //
    //  Le corps de cette recette a été écrit pour la fenêtre du LAUF 2 et il
    //  porte des dates de septembre ÉCRITES, dont certaines PARTENT DANS
    //  L'APPLICATION. Le Drehbuch v3 ne lui conduit aucun geste (sa table de
    //  sous-faits, dans _vt2609-l3-recours.mjs, est vide et le dit), mais une
    //  main peut l'appeler : elle écrirait alors dans le monde de novembre un
    //  séjour, une Zahlung ou un Startpunkt datés de septembre.
    //
    //  On refuse donc AVANT d'agir, et le motif nomme la cause : ce n'est ni
    //  un défaut de l'application ni un jour non couvert, c'est une recette
    //  hors de sa fenêtre. Un refus exige son motif
    //  ([[refus-motif-obligatoire]]) ; et une garde se respecte, elle ne se
    //  contourne pas ([[une-garde-se-respecte-elle-ne-se-contourne-pas]]).
    // ============================================================
    // 09.10.2026, audit 4 du LAUF 3 : LA GARDE LAISSAIT PASSER UN SILENCE.
    // Elle ne refusait que les gestes SANS sous-fait. Or le sous-fait commun
    // « anker » (SOUS_FAIT_ANKER, _vt2609-l3-recours.mjs) passe AVANT la table
    // de chaque recette : un geste de couverture du profil unterkunft arrivait
    // ici avec `was: "anker"`, franchissait la garde, et ne trouvait ensuite
    // aucun des trois identifiants de septembre que le corps attend. Il
    // sortait sans AUCUN verdict. Désormais : le sous-fait « anker » se lit
    // par ses ancres comme chez les autres profils ; tout autre geste dont
    // l'identifiant n'est pas un des trois de septembre est refusé, nommé.
    const CORPS_SEPTEMBRE = ["2026-09-30|unterkunft|0#problem-gelesen", "2026-09-30|unterkunft|0", "2026-10-06|unterkunft|0"];
    const ankerGesten = gesten.filter((x) => (x.params || {}).was === "anker");
    const horsFenster = gesten.filter((x) => (x.params || {}).was !== "anker" && !CORPS_SEPTEMBRE.includes(x.id));
    for (const x of horsFenster) {
      gesteErgebnis(o, x, "BLOCKED", { was: (x.params || {}).was || null, lauf_von: PERIODE.von, lauf_bis: PERIODE.bis },
        `cette recette a été écrite pour une autre fenêtre et son corps porte des dates écrites qui partiraient dans l'application : aucun sous-fait ne reconnaît la phrase de ce geste, et rien n'a été posé. La fenêtre du lauf est ${PERIODE.von} au ${PERIODE.bis} (datensatz.json#periode) ; la table SOUS_FAITS de « rz-frei-unterkunft » est vide et le dit`);
    }
    if (ankerGesten.length) {
      const m = await sitzung(page, o, ankerGesten[0].tag, "09:00");
      for (const x of ankerGesten) {
        if (!m.ok) { gesteErgebnis(o, x, "BLOCKED", { session: m.grund }, `session absente : ${m.grund}`); continue; }
        try { await gesteSpielen(page, o, x, { stunde: (x.params || {}).stunde || "09:00" }); }
        catch (e) { gesteErgebnis(o, x, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
      }
    }
    if (!gesten.some((x) => CORPS_SEPTEMBRE.includes(x.id))) return;

    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(nav.ok, `écran Unterkunft atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `écran Unterkunft non atteint : ${nav.grund}`); return; }
    await warten(1200);

    // ============================================================
    //  LECTURE SEULE (2026-09-30|unterkunft|0#problem-gelesen) — la dernière
    //  clause de la phrase du 30.09 : « Problem Mitarbeiter ». L'homme M13 a
    //  signalé son problème depuis SON écran (geste libre du 29.09, accusé lu
    //  après 44 s) ; `unterkunftProblemMelden` (repository l.1479) l'envoie en
    //  notification à dispo:unterkunft, dispo:verwaltung et dispo:einsatzleiter.
    //  On relit donc ici la CLOCHE du gestionnaire, sans rien poser : c'est le
    //  seul endroit où ce fait arrive chez lui. Le rejeu du lauf avait rendu
    //  « bouton .nbell absent » : on mesure d'abord si la cloche est là.
    // ============================================================
    const gp = parId["2026-09-30|unterkunft|0#problem-gelesen"];
    if (gp) {
      try {
        await uhr(page, "2026-09-30T09:00:00+02:00");
        await warten(800);
        const cloche = await page.evaluate(() => {
          const n = (x) => (x || "").replace(/\s+/g, " ").trim();
          const b = document.querySelector(".nbell");
          return { presente: !!b, badge: n((document.querySelector(".nbell-badge") || {}).textContent) || null,
            entete: n((document.querySelector("header") || {}).innerText).slice(0, 120) };
        });
        let panneau = null, lignes = [], trouve = null;
        if (cloche.presente) {
          await page.evaluate(() => { const b = document.querySelector(".nbell"); b && b.click(); });
          await warten(1200);
          panneau = await page.evaluate(() => !!document.querySelector(".nbell-panel"));
          lignes = await page.evaluate(() => {
            const n = (x) => (x || "").replace(/\s+/g, " ").trim();
            const p = document.querySelector(".nbell-panel");
            if (!p) return [];
            // La ligne d'un avis est `.nc-item` (NotificationCenter l.196) ;
            // les sélecteurs génériques (li, .kf-item) n'attrapent rien ici.
            return [...p.querySelectorAll(".nc-item")].map((e) => n(e.innerText).slice(0, 220)).filter(Boolean).slice(0, 40);
          });
          trouve = lignes.find((l) => /Unterkunft-Problem/i.test(l)) || null;
          // Le panneau ne rend qu'une page d'avis : on cherche AUSSI, dans son
          // texte entier, le signalement que M13 vient de poser (geste libre du
          // 29.09), pour savoir si le fait de CE jeu est arrivé, et pas
          // seulement un signalement plus ancien d'un autre homme.
          const m13 = await page.evaluate(() => {
            const p = document.querySelector(".nbell-panel");
            const t = p ? (p.innerText || "").replace(/\s+/g, " ") : "";
            return { m13_dans_le_panneau: /M13/.test(t), texte_du_13: /Heizung in der Unterkunft seit gestern kalt/i.test(t), longueur: t.length };
          });
          lignes = lignes.concat([`[recherche] M13 présent=${m13.m13_dans_le_panneau} texte du 29.09 présent=${m13.texte_du_13}`]);
          await page.evaluate(() => { const b = document.querySelector(".nbell"); b && b.click(); });
          await warten(400);
        }
        const lu = { cloche, panneau, lignes_du_panneau: lignes.slice(0, 24), ligne_trouvee: trouve };
        if (!cloche.presente) {
          gesteErgebnis(o, gp, "BLOCKED", lu, "la cloche (.nbell) ne se rend pas sur l'écran du gestionnaire de logements : le problème signalé par l'homme n'a aucune porte de lecture ici");
        } else if (!trouve) {
          gesteErgebnis(o, gp, "FAIL", lu, `la cloche s'ouvre (${lignes.length} ligne(s)) mais aucune ne porte « Unterkunft-Problem », alors que M13 a signalé son problème et que l'app lui a répondu « informiert: Unterkunft, Verwaltung, Einsatzleitung »`);
        } else {
          gesteErgebnis(o, gp, "PASS", lu);
        }
      } catch (e) { gesteErgebnis(o, gp, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE (2026-09-30|unterkunft|0) — Konflikt de Belegung, Auszug,
    //  Auszug zurücknehmen ; Problem Mitarbeiter.
    // ============================================================
    const g1 = parId["2026-09-30|unterkunft|0"];
    if (g1) {
      try {
        await uhr(page, "2026-09-30T18:00:00+02:00");
        await tab(page, "Unterkünfte");
        await warten(1200);

        // Le monde de départ ne porte AUCUNE Belegung nommée (0/8 BELEGT
        // partout, vérifié à l'écran) : la table est vide, aucun bouton
        // « zieht heute aus »/« Auszug zurücknehmen » n'existe encore. On crée
        // donc deux séjours réels par « + einquartieren » (le seul geste qui
        // pose une Belegung dans cet écran) : un premier pour l'Auszug, puis
        // un second sur le MÊME lit / mêmes nuits pour faire naître le
        // Konflikt (bett_doppelt), au lieu d'attendre un hasard qui n'existe
        // pas dans ce monde.
        const premiereUnterkunft = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const carte = document.querySelector(".uk-akt");
          return carte ? n((carte.closest(".uk-karte") || carte).querySelector(".uk-name")?.innerText || "") : null;
        });
        o.mesure(`geste:${g1.id}:premiere_unterkunft`, premiereUnterkunft);

        const einquartieren = async (nom, von, bis, choisirBett) => {
          const ouvre = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /einquartieren/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          if (!ouvre) return { ouvre: false };
          await warten(700);
          const nomPose = await page.evaluate((v) => {
            const inp = document.querySelector(".fgrid input[list=uk-manames]");
            if (!inp) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            setter.call(inp, v);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, nom);
          const dateVon = await page.evaluate((v) => {
            const inputs = [...document.querySelectorAll(".fgrid input[type=date]")];
            const el = inputs[0]; if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, von);
          const dateBis = bis ? await page.evaluate((v) => {
            const inputs = [...document.querySelectorAll(".fgrid input[type=date]")];
            const el = inputs[1]; if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, bis) : "laisse_ouvert";
          let bettChoisi = null;
          if (choisirBett) {
            bettChoisi = await page.evaluate(() => {
              const sel = document.querySelector(".fgrid select[data-testid^=uk-bett-]");
              if (!sel || sel.options.length < 2) return null;
              const opt = sel.options[1];
              const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
              setter.call(sel, opt.value);
              sel.dispatchEvent(new Event("change", { bubbles: true }));
              return opt.value;
            });
          }
          await warten(300);
          const valide = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".fgrid button")].find((x) => /^Einquartieren$/i.test((x.innerText || "").trim()));
            if (!b || b.disabled) return false; b.click(); return true;
          });
          await warten(1500);
          const toastApres = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const t = document.querySelector("[class*=toast]");
            return t ? n(t.innerText).slice(0, 200) : null;
          });
          return { ouvre, nomPose, dateVon, dateBis, bettChoisi, valide, toastApres };
        };

        // 1) Un séjour OUVERT (bis vide) pour l'Auszug / Auszug zurücknehmen.
        const posA = await einquartieren("VT2609 Test Auszug", "2026-09-15", "", true);
        o.mesure(`geste:${g1.id}:pose_A`, posA);
        await warten(800);

        // 2) Un DEUXIÈME séjour sur le MÊME lit, nuits qui se recoupent avec
        // la Schicht réelle du 30.09 — pour faire naître le conflit.
        // choisirBett=true reprend systématiquement options[1] (le premier
        // lit RÉEL de la liste, hors « kein bestimmtes Bett ») : la même
        // maison propose la même liste aux deux poses, donc le MÊME lit —
        // c'est justement ce qui doit faire naître le conflit.
        const posB = await einquartieren("VT2609 Test Konflikt", "2026-09-16", "2026-09-25", true);
        o.mesure(`geste:${g1.id}:pose_B`, posB);
        await warten(800);

        const rowsApres = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll("table tbody tr")].filter((tr) => /VT2609 Test/i.test(tr.innerText || "")).map((tr) => n(tr.innerText).slice(0, 250));
        });
        o.mesure(`geste:${g1.id}:rows_apres_pose`, rowsApres);
        const konfliktVu = /⚠/.test(rowsApres.join(" ")) || /doppelt|belegt/i.test([posA.toastApres, posB.toastApres].filter(Boolean).join(" "));

        // Auszug (sur A, qui est resté ouvert) puis Auszug zurücknehmen.
        const clicSortie = await page.evaluate(() => {
          const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /VT2609 Test Auszug/i.test(x.innerText || ""));
          const b = tr && [...tr.querySelectorAll("button")].find((x) => /zieht heute aus/i.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        });
        await warten(1500);
        const apresAuszug = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /VT2609 Test Auszug/i.test(x.innerText || ""));
          return tr ? n(tr.innerText).slice(0, 250) : null;
        });
        let zuruecknehmen = null;
        if (apresAuszug && /Auszug zurücknehmen/i.test(apresAuszug)) {
          const ouvre = await page.evaluate(() => {
            const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /VT2609 Test Auszug/i.test(x.innerText || ""));
            const b = tr && [...tr.querySelectorAll("button")].find((x) => /Auszug zurücknehmen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          await warten(700);
          await page.evaluate((m) => {
            const inp = document.querySelector(".modal-bg input, .modal-bg textarea");
            if (!inp) return;
            const setter = Object.getOwnPropertyDescriptor(inp.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
            setter.call(inp, m);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, "VT2609 — Auszug par erreur, Belegung se poursuit");
          await warten(300);
          const confirme = await page.evaluate(() => {
            const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
            if (!b) return false; b.click(); return true;
          });
          await warten(1500);
          const apresRetour = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const tr = [...document.querySelectorAll("table tbody tr")].find((x) => /VT2609 Test Auszug/i.test(x.innerText || ""));
            return tr ? n(tr.innerText).slice(0, 250) : null;
          });
          zuruecknehmen = { ouvre, confirme, apresRetour };
        }
        o.mesure(`geste:${g1.id}:auszug`, { clicSortie, apresAuszug, zuruecknehmen });

        // Problem Mitarbeiter : la cloche de notifications (lecture large,
        // n'importe quel item récent — pas seulement le titre exact).
        const clocheClic = await page.evaluate(() => {
          const b = document.querySelector(".nbell-wrap button, .nbell-wrap");
          if (!b) return false; b.click(); return true;
        });
        await warten(900);
        const panel = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const p = document.querySelector(".nbell-panel");
          return p ? n(p.innerText).slice(0, 600) : null;
        });
        o.mesure(`geste:${g1.id}:cloche`, { clocheClic, panel });
        const problemVu = panel && /[Pp]roblem/.test(panel);

        const auszugOk = clicSortie && apresAuszug && /Auszug zurücknehmen/i.test(apresAuszug) && zuruecknehmen && zuruecknehmen.confirme && zuruecknehmen.apresRetour && /zieht heute aus/i.test(zuruecknehmen.apresRetour);
        const lu = { pose_A: posA, pose_B: posB, rows_apres_pose: rowsApres, konflikt_vu: konfliktVu, auszug: { clicSortie, apresAuszug, zuruecknehmen }, cloche_panel: panel, problem_vu: !!problemVu };
        if (auszugOk && konfliktVu && problemVu) {
          gesteErgebnis(o, g1, "PASS", lu);
        } else if (!posA.valide || !posB.valide) {
          gesteErgebnis(o, g1, "BLOCKED", lu, `« + einquartieren » n'a pas abouti (A.valide=${posA.valide}, B.valide=${posB.valide}) — impossible de créer les deux séjours nécessaires à Auszug/Konflikt`);
        } else if (!auszugOk) {
          gesteErgebnis(o, g1, "BLOCKED", lu, "le séjour créé (bis vide) ne relit pas correctement le cycle Auszug → Auszug zurücknehmen");
        } else if (!konfliktVu) {
          gesteErgebnis(o, g1, "BLOCKED", lu, "les deux séjours posés (mêmes nuits) ne font naître aucun signe de conflit lisible (⚠ ni toast bett_doppelt/belegt) — le second séjour n'a peut-être pas pris le même lit que le premier");
        } else {
          gesteErgebnis(o, g1, "BLOCKED", lu, `Auszug et Konflikt posés et relus, mais aucune notification lisible dans la cloche (« Problem Mitarbeiter ») : ${panel ? panel.slice(0, 200) : "panneau non ouvert"}`);
        }
      } catch (e) { gesteErgebnis(o, g1, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE (2026-10-06|unterkunft|0) — Zahlung, Teilzahlung, Restbetrag,
    //  Zahlung löschen/korrigieren ; Leerstand ; Monatsabschluss lock.
    // ============================================================
    const g2 = parId["2026-10-06|unterkunft|0"];
    if (g2) {
      try {
        await uhr(page, "2026-10-06T18:00:00+02:00");
        await tab(page, "Übersicht");
        await warten(1200);
        const leerstand = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const row = [...document.querySelectorAll(".kpi-row")].find((r) => /Leerstand/i.test(r.innerText || ""));
          return row ? n(row.innerText).slice(0, 150) : null;
        });
        o.mesure(`geste:${g2.id}:leerstand`, leerstand);

        await tab(page, "Verträge");
        await warten(1200);
        const lireOffen = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".kf-item, tr")].filter((x) => /offen|fällig/i.test(x.innerText || "")).slice(0, 6).map((x) => n(x.innerText).slice(0, 200));
        });
        o.mesure(`geste:${g2.id}:zahlungen_offen`, lireOffen);

        // Teilzahlung sur la première échéance trouvée : bouton "erfassen"/Zahlung.
        const erfasseBtn = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const b = [...document.querySelectorAll("button")].find((x) => /Zahlung erfassen|erfassen/i.test(x.innerText || ""));
          if (!b) return null;
          const tr = b.closest("tr") || b.closest(".kf-item");
          return { texte: tr ? n(tr.innerText).slice(0, 200) : null };
        });
        o.mesure(`geste:${g2.id}:erfasse_cible`, erfasseBtn);

        let teilzahlung = null, korrektur = null, loeschen = null, sperreSeptembre = null;

        if (erfasseBtn) {
          const ouvre = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Zahlung erfassen|erfassen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          await warten(700);
          // Teilzahlung : un montant INFÉRIEUR à la Forderung — on tente 1 €.
          const montantPose = await page.evaluate(() => {
            const inp = [...document.querySelectorAll(".modal-bg input[type=number], .modal-bg input")].find((x) => !x.disabled);
            if (!inp) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            setter.call(inp, "1");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          });
          await warten(300);
          const valide = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".modal-bg button")].find((x) => /Weiter|Übernehmen|Bestätigen|OK/i.test(x.innerText || "") && !x.disabled);
            if (!b) return false; b.click(); return true;
          });
          await warten(1200);
          const apres = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300));
          teilzahlung = { ouvre, montantPose, valide, apres_extrait: apres };
        }
        o.mesure(`geste:${g2.id}:teilzahlung`, teilzahlung);

        // Monatsabschluss lock : tenter de CORRIGER une échéance de SEPTEMBRE.
        const cibleSept = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const lignes = [...document.querySelectorAll("tr, .kf-item")].filter((x) => /2026-09|09\.2026|September/i.test(x.innerText || "") && /korrigieren|löschen/i.test(x.innerText || ""));
          return lignes.length ? n(lignes[0].innerText).slice(0, 200) : null;
        });
        if (cibleSept) {
          const clicKorr = await page.evaluate(() => {
            const lignes = [...document.querySelectorAll("tr, .kf-item")].filter((x) => /2026-09|09\.2026|September/i.test(x.innerText || ""));
            const b = lignes.length && [...lignes[0].querySelectorAll("button")].find((x) => /korrigieren/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          await warten(700);
          const err = await page.evaluate(() => (document.body.innerText || "").match(/[^.]*geschlossen[^.]*/i)?.[0] || null);
          sperreSeptembre = { cible: cibleSept, clicKorr, err };
        }
        o.mesure(`geste:${g2.id}:sperre_septembre`, sperreSeptembre);

        const lu = { leerstand, zahlungen_offen: lireOffen.length, teilzahlung, sperre_septembre: sperreSeptembre };
        const leerstandOk = !!leerstand;
        const teilzahlungOk = teilzahlung && teilzahlung.ouvre && teilzahlung.montantPose && teilzahlung.valide;
        const sperreOk = sperreSeptembre && sperreSeptembre.err;
        if (leerstandOk && teilzahlungOk && sperreOk) {
          gesteErgebnis(o, g2, "PASS", lu);
        } else {
          const manque = [];
          if (!leerstandOk) manque.push("Leerstand non lu");
          if (!teilzahlungOk) manque.push(`Teilzahlung ${erfasseBtn ? "non aboutie" : "aucune échéance à saisir trouvée"}`);
          if (!sperreOk) manque.push(`verrou Monatsabschluss ${cibleSept ? "non déclenché" : "aucune échéance de septembre à corriger trouvée (le mois n'est peut-être pas encore fermé — voir le geste Lohn du 04.10)"}`);
          gesteErgebnis(o, g2, "BLOCKED", lu, manque.join(" ; "));
        }
      } catch (e) { gesteErgebnis(o, g2, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
