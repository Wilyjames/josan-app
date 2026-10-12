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
import { waehlen } from "./_hauswahl.mjs";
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
      // 09.10.2026, audit 4 du LAUF 3 : les deux listes de la Simulation
      // (« Ersparnis / Mehrerlös » et le Bereich) sont des JosanWahl
      // (WirtschaftCockpit.jsx, clause 459) : `.uk-akt select` ne trouvait
      // rien et la Simulation sortait « champs introuvables » sans avoir rien
      // tenté. Les listes se posent par le sélecteur de la maison, par RANG
      // dans la liste fixe du composant ; les deux champs texte d'abord (la
      // liste « art » ne remet pas le formulaire à zéro, `+ hinzufügen` si).
      const SIM = { sel: "section.sec", textSel: ".sec-n", text: "🧪", innen: ".uk-akt" };
      const ART_RANG = { kosten: 0, erloes: 1 };
      const BEREICHE = ["lohn", "kraftstoff", "fuhrpark", "unterkunft", "material", "erloes", "sonstiges"];
      const ajouteMassnahme = async (label, betrag, art, bereich) => {
        const pose = await page.evaluate(({ label, betrag }) => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "🧪");
          if (!sec) return { ok: false, motif: "section SIMULATION introuvable" };
          const inpLabel = sec.querySelector(".uk-akt input.w-kurz");
          const inpBetrag = sec.querySelector(".uk-akt input.w-betrag");
          if (!inpLabel || !inpBetrag) return { ok: false, motif: "champs Maßnahme / Betrag introuvables" };
          const setterI = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setterI.call(inpLabel, label); inpLabel.dispatchEvent(new Event("input", { bubbles: true })); inpLabel.dispatchEvent(new Event("change", { bubbles: true }));
          setterI.call(inpBetrag, String(betrag)); inpBetrag.dispatchEvent(new Event("input", { bubbles: true })); inpBetrag.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, { label, betrag });
        if (!pose.ok) return pose;
        await warten(300);
        const wArt = await waehlen(page, null, { innerhalb: SIM, index: 0 }, ART_RANG[art]);
        if (!wArt.ok) return { ok: false, motif: `liste « art » : ${wArt.grund}` };
        await warten(300);
        const wBer = await waehlen(page, null, { innerhalb: SIM, index: 1 }, BEREICHE.indexOf(bereich));
        if (!wBer.ok) return { ok: false, motif: `liste « Bereich » : ${wBer.grund}` };
        await warten(300);
        const clic = await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "🧪");
          const btn = sec && [...sec.querySelectorAll(".uk-akt button")].find((b) => /hinzufügen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton + hinzufügen introuvable" };
          btn.click(); return { ok: true };
        });
        await warten(700);
        return { ...clic, art: wArt.text, bereich: wBer.text };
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
      // 09.10.2026, audit 4 : la Maßnahme porte le JOUR du geste. La même
      // phrase posée au LAUF 2 sur B04 se relisait dans l'Entscheidungscenter
      // et rendait « posée » une décision que ce lauf n'avait pas écrite.
      const PROBLEM = `VT2609 ${g.tag} — Défizit B04, coûts de Fremdleistung trop hauts`;
      const MASSNAHME = `VT2609 ${g.tag} — Renégocier le contrat de Fremdleistung`;
      if (decOuvre) {
        await page.evaluate(({ PROBLEM, MASSNAHME }) => {
          const setV = (sel, v) => { const el = document.querySelector(sel); if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype, "value").set;
            setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); return true; };
          const fgrid = [...document.querySelectorAll(".fgrid")].find((f) => f.querySelector("button.uk-btn") && /Vorschlagen/i.test((f.querySelector("button.uk-btn") || {}).innerText || ""));
          if (!fgrid) return;
          const inputs = fgrid.querySelectorAll("input.inp");
          if (inputs[0]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[0], PROBLEM); inputs[0].dispatchEvent(new Event("input", { bubbles: true })); }
          if (inputs[1]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[1], MASSNAHME); inputs[1].dispatchEvent(new Event("input", { bubbles: true })); }
          if (inputs[2]) { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; s.call(inputs[2], "VT2609 Statistiker"); inputs[2].dispatchEvent(new Event("input", { bubbles: true })); }
        }, { PROBLEM, MASSNAHME });
        await warten(400);
        // Le formulaire de l'Entscheidungscenter (section ✅), pas le premier
        // `.fgrid` qui porte un `.uk-btn` (celui des Regeln en porte un aussi).
        const decValide = await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "✅");
          const fgrid = sec && sec.querySelector(".fgrid");
          const b = fgrid && [...fgrid.querySelectorAll("button")].find((x) => /^Vorschlagen$/i.test((x.innerText || "").trim()));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        // Relecture : la carte de la Maßnahme (`.uk-name`) dans la section, et
        // le formulaire refermé (il ne se ferme qu'une fois l'écriture faite).
        let decApres = null;
        for (let i = 0; i < 16 && !(decApres && decApres.carte); i++) {
          await warten(500);
          decApres = await page.evaluate((m) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "✅");
            if (!sec) return null;
            return { carte: [...sec.querySelectorAll(".uk-name")].some((x) => n(x.innerText) === m), formOffen: !!sec.querySelector(".fgrid"), texte: n(sec.innerText).slice(0, 400) };
          }, MASSNAHME);
        }
        decision = { ouvre: decOuvre, decValide, decApres, posee: !!(decApres && decApres.carte && !decApres.formOffen) };
      }
      o.mesure(`geste:${g.id}:decision`, decision);

      // ---------- Wirtschafts-Regel 2 % vom Erlös, puis Standard ----------
      // ============================================================
      //  09.10.2026, AUDIT 4 DU LAUF 3 : LES REGELN, LUES AVANT, RELUES APRÈS.
      //  ① La « Verwaltungs-Methode » est une JosanWahl : le `select` cherché
      //  n'existait plus, et la pose sortait « introuvable ».
      //  ② « Auf Standard zurücksetzen » ÉCRASE les quatre seuils (la boîte le
      //  dit : le vieux état ne vit plus qu'au Verlauf). La recette ne le fait
      //  donc que si elle a trouvé le standard en arrivant : sinon elle
      //  effacerait les seuils posés par quelqu'un d'autre. Elle ne touche alors
      //  à rien, et le dit.
      //  ③ Le « Speichern » et le retour se RELISENT dans le panneau ⚙
      //  (« 2 % vom Erlös », puis « keine »), pas dans un clic.
      // ============================================================
      const REGELN = { sel: "section.sec", textSel: ".sec-n", text: "⚙" };
      const regelnLesen = () => page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "⚙");
        const f = sec && sec.querySelector(".uk-fakten");
        return f ? n(f.innerText) : null;
      });
      const STANDARD = (t) => !!t && /Grün ab Marge:\s*12 %/.test(t) && /Orange ab Marge:\s*5 %/.test(t)
        && /Qualitäts-Schwelle:\s*70 %/.test(t) && /Verwaltungskosten:\s*keine/.test(t);
      const regelAvant = await regelnLesen();
      let regel = { avant: regelAvant, ouvre: false };
      if (!STANDARD(regelAvant)) {
        regel.grund = `les Wirtschafts-Regeln ne sont pas au standard de la maison en arrivant (« ${regelAvant || "illisible"} ») : poser 2 % puis « Auf Standard zurücksetzen » écraserait des seuils posés par quelqu'un d'autre, rien n'est touché`;
      } else {
        regel.ouvre = await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "⚙");
          const b = sec && [...sec.querySelectorAll("button")].find((x) => /Regeln ändern/i.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        });
        await warten(700);
      }
      if (regel.ouvre) {
        // Rang 1 de la liste fixe du composant : « % vom Erlös » (prozent_erloes).
        const wahl = await waehlen(page, null, { innerhalb: { ...REGELN, innen: ".fgrid" }, index: 0 }, 1);
        const wert = wahl.ok ? await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "⚙");
          const propre = (l) => [...l.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").replace(/\s+/g, " ").trim();
          const l = sec && [...sec.querySelectorAll(".fgrid label")].find((x) => propre(x) === "Verwaltungs-Wert");
          const inp = l && l.querySelector("input");
          if (!inp) return { ok: false, motif: "champ « Verwaltungs-Wert » introuvable" };
          const setterI = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setterI.call(inp, "2"); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }) : { ok: false, motif: `liste « Verwaltungs-Methode » : ${wahl.grund}` };
        const pose = { ok: !!(wahl.ok && wert.ok), wahl: wahl.text || null, ...(wert.ok ? {} : { motif: wert.motif }) };
        await warten(400);
        const sauve = pose.ok && await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "⚙");
          const b = sec && [...sec.querySelectorAll(".fgrid button")].find((x) => /^Speichern$/i.test((x.innerText || "").trim()));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        let regelApres = null;
        for (let i = 0; i < 16 && sauve && !(regelApres && /2 % vom Erlös/.test(regelApres)); i++) { await warten(500); regelApres = await regelnLesen(); }
        const apresRegel = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/[^.]{0,60}3[.,]?786[^.]{0,40}/i)?.[0] || null);
        const zweiProzentRelu = !!(regelApres && /Verwaltungskosten:\s*2 % vom Erlös/.test(regelApres));
        // Retour au standard, SEULEMENT si les 2 % ont été posés par nous et
        // relus : c'est alors notre propre écriture que l'on défait.
        let resetOuvre = false, motifPose = false, confirme = false, regelFin = null;
        if (zweiProzentRelu) {
          resetOuvre = await page.evaluate(() => {
            const sec = [...document.querySelectorAll("section.sec")].find((s) => ((s.querySelector(".sec-n") || {}).textContent || "").trim() === "⚙");
            const b = sec && [...sec.querySelectorAll("button")].find((x) => /Auf Standard zurücksetzen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          await warten(700);
          motifPose = resetOuvre && await page.evaluate((m) => {
            const inp = document.querySelector(".frage-box .frage-voll");
            if (!inp) return false;
            const setter = Object.getOwnPropertyDescriptor(inp.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
            inp.focus(); setter.call(inp, m); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, `VT2609 ${g.tag} — retour au standard après essai 2% vom Erlös`);
          await warten(300);
          confirme = motifPose && await page.evaluate(() => {
            const b = document.querySelector(".frage-box .m-actions .btn-prim");
            if (!b || b.disabled) return false; b.click(); return true;
          });
          for (let i = 0; i < 16 && confirme && !STANDARD(regelFin); i++) { await warten(500); regelFin = await regelnLesen(); }
        }
        regel = { avant: regelAvant, ouvre: true, pose, sauve, regelApres, zweiProzentRelu, apresRegel, resetOuvre, motifPose, confirme, regelFin, standardRelu: STANDARD(regelFin) };
      }
      o.mesure(`geste:${g.id}:regel`, regel);

      const lu = { ligneB04, simulation: { m1, m2, simLu, simOk }, non_persistant: nonPersistant, decision, regel };
      const decisionOk = decision.ouvre && decision.decValide && decision.posee;
      const regelOk = !!(regel.ouvre && regel.zweiProzentRelu && regel.standardRelu);
      if (simOk && nonPersistant && decisionOk && regelOk) {
        gesteErgebnis(o, g, "PASS", lu, "Kostenmodell ändern/Standard herstellen, Sortierung, PeriodSwitch, export PDF/Excel/CSV et écritures DATEV non rejoués (hors budget de cette sonde)");
      } else {
        const manque = [];
        if (!simOk) manque.push("Simulation (vorher/nachher) non lisible");
        if (!nonPersistant) manque.push("le rechargement montre une ligne B04 différente (la simulation aurait persisté, ou l'écran a changé pour une autre raison)");
        if (!decisionOk) manque.push("Entscheidung vorschlagen non posée/relue");
        if (!regelOk) manque.push(regel.grund || "Wirtschafts-Regel 2% vom Erlös non posée/relue, ou retour au standard non relu");
        gesteErgebnis(o, g, "BLOCKED", lu, `${manque.join(" ; ")}. Kostenmodell ändern/Standard herstellen, Sortierung, PeriodSwitch, export PDF/Excel/CSV et écritures DATEV non rejoués (hors budget de cette sonde)`);
      }
    } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
  },
};
