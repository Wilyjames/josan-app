// ============================================================
//  VT2609 · GESTE LIBRE — FAHRGEMEINSCHAFT (11.09.2026, joué à la main).
//  Un seul geste frei (FREIE-GESTEN.md, 25.09) : Startpunkt = Unterkunft
//  quand un lit est actif ; après confirmation, les adresses privées
//  disparaissent, seul le Treffpunkt reste.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
// 08.10.2026 (LAUF 3) — LA FENÊTRE DU LAUF, POUR LA GARDE CI-DESSOUS.
import { PERIODE } from "./_vt2609-l3-recours.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

export const probe = {
  nom: "rz-frei-fahrgemeinschaft",
  braucht: "sitzung",
  origine: "VT2609 · geste libre, profil fahrgemeinschaft (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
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
    const horsFenster = gesten.filter((x) => !(x.params || {}).was);
    if (horsFenster.length) {
      for (const x of horsFenster) {
        gesteErgebnis(o, x, "BLOCKED", { was: null, lauf_von: PERIODE.von, lauf_bis: PERIODE.bis },
          `cette recette a été écrite pour une autre fenêtre et son corps porte des dates écrites qui partiraient dans l'application : aucun sous-fait ne reconnaît la phrase de ce geste, et rien n'a été posé. La fenêtre du lauf est ${PERIODE.von} au ${PERIODE.bis} (datensatz.json#periode) ; la table SOUS_FAITS de « rz-frei-fahrgemeinschaft » est vide et le dit`);
      }
      return;
    }

    // 08.10.2026 — LE DERNIER SILENCE DE CETTE RECETTE. La garde ci-dessus
    // refuse tout geste du LAUF 3 par un motif nommé ; il restait ce chemin,
    // pris quand la recette ne reçoit AUCUN geste : `if (!g) return;` rendait
    // la main sans rien dire. Un corps écrit pour la fenêtre de septembre
    // appelé à la main dans le monde de novembre doit le DIRE
    // ([[refus-motif-obligatoire]]).
    const g = gesten.find((x) => x.id === "2026-09-25|fahrgemeinschaft|0");
    if (!g) {
      o.ok(false, `rz-frei-fahrgemeinschaft : aucun geste ne lui est conduit, et son corps est écrit pour `
        + `la fenêtre de septembre (il porte des dates écrites qui partiraient dans l'application). `
        + `La fenêtre du lauf est ${PERIODE.von} au ${PERIODE.bis} ; rien n'a été ouvert ni posé.`);
      return;
    }
    if (!(await connecte(page, o))) { gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    try {
      await page.evaluate(() => window.__josanUhr && window.__josanUhr.setzen("2026-09-25T18:00:00+02:00"));
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", { nav }, `écran Fahrgemeinschaft non atteint : ${nav.grund || nav.aktiv}`); return; }
      await warten(1200);

      // Le jour : DatumFeld en haut de l'écran.
      const dateOk = await page.evaluate((d) => {
        const els = [...document.querySelectorAll("input[type=date]")];
        const el = els[0];
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(el, d);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, "2026-09-25");
      await warten(1200);
      o.mesure(`geste:${g.id}:date_posee`, dateOk);

      // Onglet Vorschläge (par défaut), choisir une Baustelle avec un besoin,
      // puis Analyse aktualisieren.
      const baustellen = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /👷/.test(o.text)));
        return sel ? [...sel.options].map((o) => ({ value: o.value, text: o.text })) : [];
      });
      o.mesure(`geste:${g.id}:baustellen`, baustellen);
      const candidats = baustellen.filter((b) => b.value);
      if (!candidats.length) { gesteErgebnis(o, g, "BLOCKED", { baustellen }, "aucune Baustelle ne réunit deux Mitarbeiter ou plus le 25.09 — aucune analyse de Fahrgemeinschaft n'est proposable ce jour-là"); return; }

      // On essaie CHAQUE Baustelle candidate jusqu'à trouver un Vorschlag
      // frais — « alles ist schon entschieden » sur la première ne prouve
      // rien sur les autres.
      let choix = null, vorschlaege = [], essais = [];
      for (const c of candidats.slice(0, 6)) {
        await page.evaluate((val) => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /👷/.test(o.text)));
          if (!sel) return;
          const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
          setter.call(sel, val);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }, c.value);
        await warten(600);
        const analyse = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Analyse aktualisieren/i.test(x.innerText || ""));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await warten(2200);
        const v = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".uk-karte")].map((cc) => n(cc.innerText).slice(0, 400));
        });
        essais.push({ baustelle: c.text, analyse, total: v.length });
        if (v.length) { choix = c; vorschlaege = v; break; }
      }
      o.mesure(`geste:${g.id}:essais_baustellen`, essais);
      o.mesure(`geste:${g.id}:vorschlaege`, vorschlaege);
      const startUnterkunft = vorschlaege.find((v) => /🏠 Start:/.test(v));

      if (!vorschlaege.length) {
        const pourquoi = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const panel = document.querySelector(".ln-panel");
          const vide = document.querySelector(".fg-empty");
          return { panel: panel ? n(panel.innerText).slice(0, 500) : null, vide: vide ? n(vide.innerText) : null };
        });
        o.mesure(`geste:${g.id}:pourquoi`, pourquoi);
        gesteErgebnis(o, g, "BLOCKED", { baustellen, essais, pourquoi }, `aucune des ${essais.length} Baustelle(s) essayée(s) (${essais.map((e) => e.baustelle).join(", ")}) ne rend un Vorschlag le 25.09 : ${pourquoi.vide || pourquoi.panel || "aucune explication affichée"}`);
        return;
      }

      // Confirmer le PREMIER Vorschlag : ouvrir le formulaire, poser un
      // Treffpunkt explicite (au lieu de l'adresse privée par défaut),
      // puis Bestätigen.
      const ouvert = await page.evaluate(() => {
        const carte = document.querySelector(".uk-karte");
        const b = carte && [...carte.querySelectorAll("button")].find((x) => /^✓ Bestätigen/.test((x.innerText || "").trim()));
        if (!b || b.disabled) return false; b.click(); return true;
      });
      await warten(700);
      if (!ouvert) {
        gesteErgebnis(o, g, "BLOCKED", { vorschlaege, startUnterkunft: !!startUnterkunft }, "le premier Vorschlag n'offre pas de bouton « Bestätigen » exploitable (peut-être une Simulation, §4)");
        return;
      }
      const treffpunktPose = await page.evaluate((tp) => {
        const inp = document.querySelector(".uk-akt input.w-kurz, .uk-akt input[placeholder*='Treffpunkt']");
        if (!inp) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(inp, tp);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, "Treffpunkt VT2609 — Sammelplatz Baustelle");
      await warten(400);
      const valide = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".uk-akt button.btn-prim")].find((x) => /Bestätigen/i.test(x.innerText || ""));
        if (!b || b.disabled) return false; b.click(); return true;
      });
      await warten(2000);
      o.mesure(`geste:${g.id}:confirmation`, { ouvert, treffpunktPose, valide });

      // Onglet Fahrten : la Fahrt confirmée porte l'Abfahrtsort (Treffpunkt),
      // jamais une adresse privée de Mitfahrer.
      const ongletFahrten = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => /Fahrten/i.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      await warten(1500);
      const fahrten = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll(".uk-karte")].map((c) => n(c.innerText).slice(0, 400));
      });
      o.mesure(`geste:${g.id}:fahrten_apres`, { ongletFahrten, fahrten });

      const carteFahrt = fahrten.find((f) => f.includes("Treffpunkt VT2609"));
      const lu = { baustelle: choix.text, startUnterkunft_vu: !!startUnterkunft, vorschlaege: vorschlaege.slice(0, 3), confirmation: { ouvert, treffpunktPose, valide }, fahrten_apres: fahrten.slice(0, 6), carteFahrt };

      if (startUnterkunft && valide && carteFahrt) {
        gesteErgebnis(o, g, "PASS", lu);
      } else if (!startUnterkunft) {
        gesteErgebnis(o, g, "BLOCKED", lu, "aucun Vorschlag ne porte « 🏠 Start: » (Startpunkt = Unterkunft) le 25.09 — aucun conducteur du jour n'a de lit actif, ou la règle ne s'est pas déclenchée");
      } else if (!valide) {
        gesteErgebnis(o, g, "BLOCKED", lu, "la confirmation (bouton Bestätigen du formulaire Treffpunkt) n'a pas abouti");
      } else {
        gesteErgebnis(o, g, "BLOCKED", lu, "la confirmation semble posée, mais la Fahrt confirmée avec son Treffpunkt ne se relit pas dans l'onglet Fahrten");
      }
    } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
  },
};
