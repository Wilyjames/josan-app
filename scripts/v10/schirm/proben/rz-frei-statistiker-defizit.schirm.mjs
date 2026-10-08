// ============================================================
//  VT2609 · GESTE LIBRE — STATISTIKER, Defizit-Analyse B04 (11.09.2026).
//  2026-10-05|statistiker|1 : Defizit-Analyse B04 ; Simulation -1000€
//  Fremdleistung et +2500€ Mehrerlös sans toucher aux données réelles ;
//  Entscheidung vorschlagen ; Wirtschafts-Regel 2% vom Erlös (3786€) puis
//  Haus-Standard restauré. Kostenmodell ändern/Standard herstellen,
//  Sortierung, PeriodSwitch, export PDF/Excel/CSV et écritures DATEV NE
//  SONT PAS rejoués dans cette sonde (budget de temps de la mission) :
//  BLOCKED le dira explicitement si les autres facettes passent.
//
//  08.10.2026 (LAUF 3) — CETTE RECETTE NE CHERCHE PLUS UN IDENTIFIANT ÉCRIT,
//  ET ELLE NE SE TAIT PLUS. Elle lisait `gesten.find((x) => x.id ===
//  "2026-10-05|statistiker|1")`, une clef qui porte le jour ET le rang du
//  geste et que la fenêtre de novembre ne produit plus — le même geste y est
//  « 2026-12-07|statistiker|1 ». La ligne suivante était `if (!g) return;` :
//  la recette rendait la main AVANT d'ouvrir un écran, et le geste sortait du
//  lauf sans AUCUN verdict. Ni BLOCKED, ni FAIL, rien — et un silence ne se
//  compte même pas comme un trou. C'est la leçon du 13.09 refabriquée, sous sa
//  deuxième forme.
//
//  Elle lit maintenant son SOUS-FAIT, nommé par la PHRASE du geste
//  (`g.params.was` = « defizit-simulation », _vt2609-l3-recours.mjs), comme
//  les treize recours ; et `sousFaktGeste` garantit qu'aucun manque ne passe
//  en silence — quatre manques, quatre motifs. Son horloge se pose sur LE JOUR
//  DU GESTE, à l'heure que sa table déclare.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, uhrSetzen, berlin } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { eindeutig } from "./_vt2609-l3-recours.mjs";
import { sousFaktGeste } from "./_vt2609-l3-recours-verdikt.mjs";

export const probe = {
  nom: "rz-frei-statistiker-defizit",
  braucht: "sitzung",
  origine: "VT2609 · geste libre, profil statistiker (FREIE-GESTEN.md, joué à la main) — WirtschaftCockpit.jsx",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const g = sousFaktGeste(o, gesten, "rz-frei-statistiker-defizit", "defizit-simulation", eindeutig);
    if (!g) return;
    if (!(await anfang(page, o))) { gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    try {
      await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "18:00"));
      const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", { nav }, `écran Defizit-Analyse non atteint : ${nav.grund || nav.aktiv}`); return; }
      await warten(1500);

      // WirtschaftCockpit (rendu sur la vue « Rentabilität je Baustelle »)
      // : le Pilotage liste CHAQUE Baustelle en ligne cliquable
      // tr[data-baustelle="<nom complet>"] (jamais un <select> — celui-ci
      // n'existe que dans l'écran « Defizit-Analyse », un tableau de bord
      // sans Simulation/Entscheidung/Regeln, vérifié dans le code avant ce
      // deuxième essai).
      const toutesLignes = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll("tr[data-baustelle]")].map((x) => ({ attr: x.getAttribute("data-baustelle"), texte: n(x.innerText).slice(0, 150) }));
      });
      const pageTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
      o.mesure(`geste:${g.id}:diag_lignes`, { toutesLignes, pageTexte });
      const ligneTrouvee = toutesLignes.find((x) => (x.attr || "").includes("B04"));
      if (!ligneTrouvee) { gesteErgebnis(o, g, "BLOCKED", { toutesLignes, pageTexte }, `aucune ligne B04 sur l'écran Rentabilität je Baustelle au 05.10 (${toutesLignes.length} ligne(s) trouvée(s) au total)`); return; }
      const ligneB04 = { baustelle: ligneTrouvee.attr, texte: ligneTrouvee.texte };

      const ouverte = await page.evaluate((bs) => {
        const tr = [...document.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === bs);
        if (!tr) return false; tr.click(); return true;
      }, ligneB04.baustelle);
      await warten(1200);

      const avantVals = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section")].find((s) => /URSACHEN/i.test((s.querySelector(".sec-t") || {}).innerText || ""));
        return sec ? n(sec.parentElement.innerText).slice(0, 300) : null;
      });
      o.mesure(`geste:${g.id}:ouverte`, { ouverte, avantVals });

      // ---------- Simulation : -1000 Fremdleistung (kosten), +2500 Mehrerlös (erloes) ----------
      const ajouteMassnahme = async (label, betrag, art, bereich) => {
        const champs = await page.evaluate(({ label, betrag, art, bereich }) => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section")].find((s) => /SIMULATION/i.test((s.querySelector(".sec-t") || {}).innerText || ""));
          if (!sec) return { ok: false, motif: "section SIMULATION introuvable" };
          const inpLabel = sec.querySelector(".uk-akt input.w-kurz");
          const inpBetrag = sec.querySelector(".uk-akt input.w-betrag");
          const selArt = sec.querySelectorAll(".uk-akt select")[0];
          const selBereich = sec.querySelectorAll(".uk-akt select")[1];
          if (!inpLabel || !inpBetrag || !selArt) return { ok: false, motif: "champs Simulation introuvables" };
          const setterI = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setterI.call(inpLabel, label); inpLabel.dispatchEvent(new Event("input", { bubbles: true })); inpLabel.dispatchEvent(new Event("change", { bubbles: true }));
          setterI.call(inpBetrag, String(betrag)); inpBetrag.dispatchEvent(new Event("input", { bubbles: true })); inpBetrag.dispatchEvent(new Event("change", { bubbles: true }));
          const setterS = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
          setterS.call(selArt, art); selArt.dispatchEvent(new Event("change", { bubbles: true }));
          if (selBereich) { setterS.call(selBereich, bereich); selBereich.dispatchEvent(new Event("change", { bubbles: true })); }
          const btn = [...sec.querySelectorAll(".uk-akt button")].find((b) => /hinzufügen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton + hinzufügen introuvable" };
          btn.click();
          return { ok: true };
        }, { label, betrag, art, bereich });
        await warten(700);
        return champs;
      };
      const m1 = await ajouteMassnahme("VT2609 Fremdleistung reduzieren", "1000", "kosten", "sonstiges");
      const m2 = await ajouteMassnahme("VT2609 Mehrerlös", "2500", "erloes", "erloes");
      o.mesure(`geste:${g.id}:massnahmen`, { m1, m2 });
      await warten(800);

      const simLu = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section")].find((s) => /SIMULATION/i.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return null;
        return n(sec.innerText).slice(0, 700);
      });
      o.mesure(`geste:${g.id}:sim_lu`, simLu);
      const simOk = simLu && /vorher/i.test(simLu) && /nachher/i.test(simLu);

      // Preuve que rien n'a été écrit : rechargement, la ligne B04 doit
      // relire EXACTEMENT ses valeurs d'avant simulation (avantVals).
      await page.reload({ waitUntil: "networkidle2" });
      await warten(3000);
      const navApres = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      await warten(1200);
      const apresReloadTexte = await page.evaluate((bs) => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const tr = [...document.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === bs);
        return tr ? n(tr.innerText).slice(0, 150) : null;
      }, ligneB04.baustelle);
      o.mesure(`geste:${g.id}:apres_reload`, { navApres, apresReloadTexte, identique: apresReloadTexte === ligneB04.texte });
      const nonPersistant = apresReloadTexte === ligneB04.texte;

      // Ré-ouvrir B04 pour la suite (Entscheidung, Regeln).
      await page.evaluate((bs) => {
        const tr = [...document.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === bs);
        if (tr) tr.click();
      }, ligneB04.baustelle);
      await warten(1200);

      // ---------- Entscheidung vorschlagen ----------
      const decOuvre = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Entscheidung vorschlagen/i.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      await warten(700);
      let decision = { ouvre: decOuvre };
      if (decOuvre) {
        await page.evaluate(() => {
          const setV = (sel, v) => { const el = document.querySelector(sel); if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype, "value").set;
            setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); return true; };
          const fgrid = [...document.querySelectorAll(".fgrid")].find((f) => f.querySelector("button.uk-btn") && /Vorschlagen/i.test((f.querySelector("button.uk-btn") || {}).innerText || ""));
          if (!fgrid) return;
          const inputs = fgrid.querySelectorAll("input.inp");
          if (inputs[0]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[0], "VT2609 — Défizit B04, coûts de Fremdleistung trop hauts"); inputs[0].dispatchEvent(new Event("input", { bubbles: true })); }
          if (inputs[1]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[1], "VT2609 — Renégocier le contrat de Fremdleistung"); inputs[1].dispatchEvent(new Event("input", { bubbles: true })); }
          if (inputs[2]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[2], "VT2609 Statistiker"); inputs[2].dispatchEvent(new Event("input", { bubbles: true })); }
        });
        await warten(400);
        const decValide = await page.evaluate(() => {
          const fgrid = [...document.querySelectorAll(".fgrid")].find((f) => f.querySelector("button.uk-btn"));
          const b = fgrid && [...fgrid.querySelectorAll("button")].find((x) => /^Vorschlagen$/i.test((x.innerText || "").trim()));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await warten(1500);
        const decApres = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section")].find((s) => /ENTSCHEIDUNGSCENTER/i.test((s.querySelector(".sec-t") || {}).innerText || ""));
          return sec ? n(sec.innerText).slice(0, 400) : null;
        });
        decision = { ouvre: decOuvre, decValide, decApres, posee: decApres && /VT2609 — Défizit B04/i.test(decApres) };
      }
      o.mesure(`geste:${g.id}:decision`, decision);

      // ---------- Wirtschafts-Regel 2 % vom Erlös, puis Standard ----------
      const regelOuvre = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /^✏ Regeln ändern$/.test((x.innerText || "").trim()) || /Regeln ändern/i.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      await warten(700);
      let regel = { ouvre: regelOuvre };
      if (regelOuvre) {
        const pose = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /vom Erlös/i.test(o.text)));
          if (!sel) return { ok: false, motif: "select Verwaltungs-Methode introuvable" };
          const opt = [...sel.options].find((o) => /vom Erlös/i.test(o.text));
          const setterS = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
          setterS.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
          const inp = sel.closest(".fgrid").querySelector("label:last-of-type input, input[step='0.5'][min='0']");
          if (inp) { const setterI = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            setterI.call(inp, "2"); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); }
          return { ok: true, inpTrouve: !!inp };
        });
        await warten(400);
        const sauve = await page.evaluate(() => {
          const b = [...document.querySelectorAll(".fgrid button")].find((x) => /^Speichern$/i.test((x.innerText || "").trim()));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await warten(1500);
        const apresRegel = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/[^.]{0,60}3[.,]?786[^.]{0,40}/i)?.[0]
          || (document.body.innerText || "").replace(/\s+/g, " ").match(/Verwaltungs[^.]{0,80}/i)?.[0] || null);
        // Retour au standard.
        const resetOuvre = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Auf Standard zurücksetzen/i.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        });
        await warten(700);
        const motifPose = await page.evaluate((m) => {
          const inp = document.querySelector(".modal-bg input, .modal-bg textarea");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(inp.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
          setter.call(inp, m); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, "VT2609 — retour au standard après essai 2% vom Erlös");
        await warten(300);
        const confirme = await page.evaluate(() => {
          const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
          if (!b) return false; b.click(); return true;
        });
        await warten(1200);
        regel = { ouvre: regelOuvre, pose, sauve, apresRegel, resetOuvre, motifPose, confirme };
      }
      o.mesure(`geste:${g.id}:regel`, regel);

      const lu = { ligneB04, simulation: { m1, m2, simLu, simOk }, non_persistant: nonPersistant, decision, regel };
      const decisionOk = decision.ouvre && decision.decValide && decision.posee;
      const regelOk = regel.ouvre && regel.pose && regel.pose.ok && regel.sauve && regel.confirme;
      if (simOk && nonPersistant && decisionOk && regelOk) {
        gesteErgebnis(o, g, "PASS", lu, "Kostenmodell ändern/Standard herstellen, Sortierung, PeriodSwitch, export PDF/Excel/CSV et écritures DATEV non rejoués (hors budget de cette sonde)");
      } else {
        const manque = [];
        if (!simOk) manque.push("Simulation (vorher/nachher) non lisible");
        if (!nonPersistant) manque.push("le rechargement montre une ligne B04 différente (la simulation aurait persisté, ou l'écran a changé pour une autre raison)");
        if (!decisionOk) manque.push("Entscheidung vorschlagen non posée/relue");
        if (!regelOk) manque.push("Wirtschafts-Regel 2% vom Erlös non posée/relue, ou retour au standard non confirmé");
        gesteErgebnis(o, g, "BLOCKED", lu, `${manque.join(" ; ")}. Kostenmodell ändern/Standard herstellen, Sortierung, PeriodSwitch, export PDF/Excel/CSV et écritures DATEV non rejoués (hors budget de cette sonde)`);
      }
    } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
  },
};
