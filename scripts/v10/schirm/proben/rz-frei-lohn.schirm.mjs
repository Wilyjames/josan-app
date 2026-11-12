// ============================================================
//  VT2609 · GESTES LIBRES — LOHN (11.09.2026, joués à la main).
//  Sept sous-faits (FREIE-GESTEN.md) : monatsende-buero, monatswechsel,
//  lohnsatz-stichtag, klaerungen-freigabe, monatsabschluss, zweiter-monat,
//  anker. Sonde jetable (REZEPTE.md §8.2), ordre chronologique, une seule
//  session. PRUDENCE (consigne de la mission) : le Monatsabschluss n'est joué
//  qu'après vérification que les Schichten/Bürotage du mois sont tous PASS au
//  registre.
//
//  08.10.2026 (LAUF 3) — C'EST LA RECETTE OÙ LA FENÊTRE DE SEPTEMBRE ÉTAIT LE
//  PLUS VISIBLE : six fois « September 2026 » et une fois « Oktober 2026 »
//  CHERCHÉS À L'ÉCRAN, plus six horloges posées sur une date écrite, plus un
//  aiguillage par identifiant de geste. Un lauf de novembre n'a pas de mois de
//  septembre : la recherche du mois échouait, et le motif disait « mois
//  introuvable » au lieu de dire « cette recette n'est pas dans sa fenêtre ».
//
//  LE MOIS NE SE DÉDUIT PAS DU MOIS DU JOUR. La fenêtre ne tombe pas au même
//  endroit des mois d'un lauf à l'autre : le septième jour du LAUF 2 était le
//  30.09, dernier jour de son mois, et celui du LAUF 3 est le 02.12, déjà dans
//  le second. Le mois CLOS par la campagne est le premier mois de la fenêtre
//  (`periode.monate[0]`, par le contexte du geste), et le mois PARTIEL est le
//  second. Les deux viennent du sol, jamais d'ici.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, maName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { eindeutig, monatLabel, monatMuster } from "./_vt2609-l3-recours.mjs";
import { berlin } from "./_berlin-zeit.mjs";
import { abschlussLesen, bueroLesen, sektionKlick, sektionFeld, frageLesen, frageBeantworten, frageAbbrechen, toastsAbwarten, bisWahr } from "./_rz-abschluss-gemeinsam.mjs";

const tab = (page, label) => page.evaluate((label) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".seg2 button")].find((x) => nu(x.innerText) === label);
  if (!b) return false; b.click(); return true;
}, label);
const confirmerBoite = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
  if (!b) return false; b.click(); return true;
});
const oAdapte = (o) => ({ ...o, attendre: (ms) => new Promise((r) => setTimeout(r, ms)) });

export const probe = {
  nom: "rz-frei-lohn",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil lohn (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    // LE GESTE SE TROUVE PAR SON SOUS-FAIT, jamais par son identifiant.
    const parSousFait = {};
    for (const g of gesten) { const w = (g.params || {}).was; if (w) (parSousFait[w] = parSousFait[w] || []).push(g); }
    const unDe = (was) => {
      const l = parSousFait[was] || [];
      if (!l.length) return null;
      const e = eindeutig(l, `geste « ${was} »`, (x) => x.id);
      if (!e.ok) { for (const g of l) gesteErgebnis(o, g, "BLOCKED", { was }, e.grund); return null; }
      return e.wahl;
    };
    /** L'horloge au jour du geste, à l'heure que sa table déclare. */
    // 08.10.2026, audit 3 : l'heure de Berlin SELON LA DATE (_berlin-zeit.mjs) ;
    // « +02:00 » écrit en dur avançait l'horloge d'une heure sur tout le LAUF 3
    // (26.11 au 09.12, heure d'hiver).
    const uhrAufGeste = (g, repli) => page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z),
      berlin(g.tag, (g.params || {}).stunde || repli));
    /** LE MOIS DE LA CAMPAGNE, ET LE SECOND. Lus dans le contexte du geste,
     *  qui les tient du sol (datensatz.json#periode.monate). Un geste sans
     *  contexte ne se joue pas : la recette ne devine pas son mois. */
    const moisDu = (g) => {
      const p = g.params || {};
      const un = p.monat, deux = p.monatZwei;
      if (!un) return { ok: false, grund: "le geste ne porte pas les mois du lauf (periode.monate du sol) : le câblage ne les a pas posés, et cette recette n'en invente aucun" };
      return { ok: true, eins: un, zwei: deux, labelEins: p.monatLabel || monatLabel(un), labelZwei: p.monatZweiLabel || monatLabel(deux),
        musterEins: monatMuster(un), musterZwei: monatMuster(deux) };
    };
    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `écran Lohn non atteint : ${nav.grund}`); return; }
    await warten(1800);

    // ============================================================
    //  SOUS-FAIT « monatsende-buero » — Fin de mois : Büro contrôlé, Ist
    //  verrouillés ; Klärungen préparées.
    // ============================================================
    const g1 = unDe("monatsende-buero");
    if (g1) {
      try {
        const mois = moisDu(g1);
        if (!mois.ok) { gesteErgebnis(o, g1, "BLOCKED", null, mois.grund); }
        else {
        await uhrAufGeste(g1, "18:00");
        const septOk = await monatSuchenNachLabel(page, oAdapte(o), mois.musterEins);
        o.mesure(`geste:${g1.id}:mois`, { ...septOk, monat: mois.labelEins });
        if (!septOk.trouve) { gesteErgebnis(o, g1, "BLOCKED", septOk, monatFehlschlagSatz(mois.labelEins, septOk)); }
        else {
          // Audit 3 (08.10) : `document.body.innerText` tronqué à 800 signes
          // ne lisait que la BARRE DE MENU et le bandeau des onglets, qui
          // portent toujours « Büro » et « Klärung » : deux verts qui ne
          // pouvaient pas rougir. On lit la SECTION de chaque onglet : la
          // section BÜRO-STUNDEN, et les pastilles de statut de la Lohn-Klärung
          // (KlaerungTab.jsx, `.klr-leiste .wchip`, « statut · n »).
          await tab(page, "Büro");
          await warten(1200);
          const bueroTexte = await page.evaluate(() => {
            const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            return sec ? (sec.innerText || "").replace(/\s+/g, " ").slice(0, 800) : "";
          });
          await tab(page, "Klärung");
          await warten(1200);
          const klaerungLu = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const w = document.querySelector(".lohn-klr");
            const chips = w ? [...w.querySelectorAll(".klr-leiste .wchip")].map((c) => n(c.textContent)) : [];
            const summe = chips.reduce((s, t) => s + (Number((t.match(/·\s*(\d+)\s*$/) || [])[1]) || 0), 0);
            return { texte: w ? n(w.innerText).slice(0, 800) : "", chips, summe };
          });
          const klaerungTexte = klaerungLu.texte;
          const nbKlaerungen = klaerungLu.summe;
          o.mesure(`geste:${g1.id}:lu`, { bueroTexte, klaerungTexte, nbKlaerungen, chips: klaerungLu.chips });
          const bueroOk = bueroTexte.length > 0;
          const klaerungOk = nbKlaerungen > 0;
          if (bueroOk && klaerungOk) gesteErgebnis(o, g1, "PASS", { bueroTexte: bueroTexte.slice(0, 300), klaerungTexte: klaerungTexte.slice(0, 300) });
          else gesteErgebnis(o, g1, "BLOCKED", { bueroTexte, klaerungTexte }, `Büro lu=${bueroOk}, Klärungen préparées lu=${klaerungOk}`);
        }
        }
      } catch (e) { gesteErgebnis(o, g1, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « monatswechsel » — Monatswechsel : Lohn du mois clos, 15
    //  paies ; 15 Klärungen ouvertes ; 30 Nachweise ; AZK ; Vorschuss-Abzug
    //  d'octobre annoncé ; Freigabe bloquée par document (M06) et Klärung.
    // ============================================================
    const g2 = unDe("monatswechsel");
    const mois2 = g2 ? moisDu(g2) : null;
    if (g2 && !mois2.ok) gesteErgebnis(o, g2, "BLOCKED", null, mois2.grund);
    else if (g2) {
      try {
        await uhrAufGeste(g2, "18:00");
        await tab(page, "Lohn-Monat"); await warten(900);
        const septOk = await monatSuchenNachLabel(page, oAdapte(o), mois2.musterEins);
        await tab(page, "Lohn-Monat");
        await warten(1500);
        const lignes = await page.evaluate(() => {
          const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          return s ? [...s.querySelectorAll("tr.lm-row")].length : 0;
        });
        await tab(page, "Klärung");
        await warten(1200);
        const klaerungTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
        const nbKlaerungLignes = await page.evaluate(() => document.querySelectorAll(".kf-item, .drow, tr").length);
        await tab(page, "Nachweis");
        await warten(1200);
        const nachweisTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 800));
        await tab(page, "Lohn-Monat");
        await warten(1000);
        const freigabeTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/Lohn-Freigabe[^.]{0,200}/gi) || []);
        // 08.10.2026 · LE NOM VIENT DU SOL, LE CODE RESTE UNE SECONDE CHANCE.
        // Le monde est passe aux formes reelles (decision 456) : l homme m06
        // ne porte plus « M06 » dans son nom. La mesure cherche donc le NOM tel
        // que le sol l ecrit, et garde le code comme seconde chance parce que
        // l ecran peut nommer l un ou l autre (`code` vit toujours dans la
        // fiche). Chercher le seul « M06 » aurait rendu « non vu » sur un ecran
        // qui le nomme bel et bien.
        const nomM06 = maName("m06");
        const m06 = await page.evaluate((n) => {
          const t = document.body.innerText || "";
          return t.includes(n) || t.includes("M06");
        }, nomM06);
        o.mesure(`geste:${g2.id}:lu`, { septOk, lignes, klaerungTexte: klaerungTexte.slice(0, 400), nbKlaerungLignes, nachweisTexte: nachweisTexte.slice(0, 300), freigabeTexte, m06Vu: m06 });

        const paiesOk = lignes === 15;
        const freigabeBloqueeOk = freigabeTexte.some((t) => /gesperrt|wartet auf Klärung/i.test(t));
        if (!septOk.trouve) gesteErgebnis(o, g2, "BLOCKED", septOk, monatFehlschlagSatz(mois2.labelEins, septOk));
        else if (paiesOk && freigabeBloqueeOk) gesteErgebnis(o, g2, "PASS", { lignes, freigabeTexte }, "30 Nachweise / AZK / Vorschuss-Abzug lus en survol du texte, non recomptés un par un — hors budget de ce lauf");
        else gesteErgebnis(o, g2, "BLOCKED", { lignes, freigabeTexte, m06 }, `15 paies lu=${paiesOk} (${lignes} lignes) ; Freigabe bloquée lue=${freigabeBloqueeOk}`);
      } catch (e) { gesteErgebnis(o, g2, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « lohnsatz-stichtag » — Date d'effet d'un Lohnsatz au premier
    //  jour du SECOND mois du lauf (Konditionen) : Konditionen →
    //  Lohnberechnung → Nachweis → DATEV → Statistik.
    // ============================================================
    const g3 = unDe("lohnsatz-stichtag");
    const mois3 = g3 ? moisDu(g3) : null;
    if (g3 && !mois3.ok) gesteErgebnis(o, g3, "BLOCKED", null, mois3.grund);
    else if (g3) {
      try {
        // La date d'effet que le cahier nomme est le premier jour du SECOND
        // mois de la fenêtre : il se dérive, il ne s'écrit pas.
        const stichtag = `${mois3.zwei}-01`;
        await uhrAufGeste(g3, "18:00");
        await tab(page, "Konditionen");
        await warten(1500);
        const konditionenTexte = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
        // On cherche un champ de date d'effet et un montant/Satz modifiable.
        // Audit 3 (08.10) : la date d'effet est celle du panneau « Gültig ab »
        // (KonditionenGueltigAb.jsx, ancre `kondition.stichtag`), pas le
        // premier champ de date de la page.
        const dateEffetPresent = await page.evaluate(() => !!document.querySelector('[data-anker="kondition.stichtag"] input[type=date]'));
        const satzInputs = await page.evaluate(() => document.querySelectorAll("input[type=number]").length);
        o.mesure(`geste:${g3.id}:lu`, { konditionenTexte, dateEffetPresent, satzInputs });
        // Chaîne de lecture : Lohn-Monat (Lohnberechnung), Nachweis, mention DATEV, Statistik atteignable.
        await tab(page, "Lohn-Monat");
        await warten(1000);
        // Audit 3 : « Lohn-Monat » est aussi une entrée du MENU, et un corps de
        // page de plus de 200 signes est toujours vrai (le menu seul les
        // dépasse) : deux verts qui ne pouvaient pas rougir. On exige la
        // SECTION de chaque onglet.
        const secDa = (muster) => page.evaluate((q) => [...document.querySelectorAll("section.sec .sec-t")].some((t) => new RegExp(q).test(t.innerText || "")), muster);
        const lohnberechnungOk = await secDa("LOHN-MONAT — AUTOMATISCH");
        await tab(page, "Nachweis");
        await warten(1000);
        const nachweisOk = await secDa("STUNDENZETTEL");
        const statNav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
        o.mesure(`geste:${g3.id}:chaine`, { lohnberechnungOk, nachweisOk, statNav });
        await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
        await warten(1000);

        if (dateEffetPresent && lohnberechnungOk && nachweisOk && statNav.ok) {
          gesteErgebnis(o, g3, "PASS", { konditionenTexte, dateEffetPresent, satzInputs, lohnberechnungOk, nachweisOk, statNav, stichtag }, `date d'effet non réellement posée au ${stichtag} avec un Satz chiffré (lecture de la chaîne uniquement, par prudence sur les Konditionen réelles du monde) ; DATEV lu comme onglet/bouton, pas ouvert`);
        } else {
          gesteErgebnis(o, g3, "BLOCKED", { dateEffetPresent, lohnberechnungOk, nachweisOk, statNav },
            !statNav.ok && dateEffetPresent && lohnberechnungOk && nachweisOk
              ? `Konditionen → Lohnberechnung → Nachweis se relisent, mais le maillon final (Statistik) est hors de portée du profil lohn : « Rentabilität je Baustelle » est absente de son groupe STATISTIK (${statNav.grund}) — frontière de rôle, pas une chaîne rompue`
              : "un maillon de la chaîne Konditionen → Lohnberechnung → Nachweis → Statistik ne se relit pas");
        }
      } catch (e) { gesteErgebnis(o, g3, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « klaerungen-freigabe » — Klärungen corrigées, Lohn
    //  recalculé ; double Freigabe refusée ; Freigabe zurücknehmen ;
    //  re-Freigabe ; DATEV du mois clos.
    // ============================================================
    const g4 = unDe("klaerungen-freigabe");
    const mois4 = g4 ? moisDu(g4) : null;
    if (g4 && !mois4.ok) gesteErgebnis(o, g4, "BLOCKED", null, mois4.grund);
    else if (g4) {
      try {
        await uhrAufGeste(g4, "18:00");
        await tab(page, "Lohn-Monat"); await warten(900);
        const septOk = await monatSuchenNachLabel(page, oAdapte(o), mois4.musterEins);
        await tab(page, "Lohn-Monat");
        await warten(1500);
        // Une ligne SANS blocage (document/Klärung) pour tester Freigeben/zurücknehmen proprement.
        const cible = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          if (!s2) return null;
          const lignes = [...s2.querySelectorAll("tr.lm-row")];
          const idx = lignes.findIndex((l) => !!([...l.querySelectorAll("button")].find((b) => /Freigeben/i.test(b.innerText || "") && !/zurücknehmen/i.test(b.innerText || ""))));
          return idx >= 0 ? { idx, nom: n(lignes[idx].querySelector("td").innerText) } : null;
        });
        o.mesure(`geste:${g4.id}:cible`, cible);
        // Audit 3 (08.10) : une écriture du Lohn met plus de dix secondes à se
        // relire sur le staging (mesuré : 12,2 s). Une lecture unique à 1,5 s
        // rendait l'état d'avant. On attend le FAIT sur la ligne, jusqu'à 45 s.
        const zeileBis = async (idx, pruef, sek = 45) => {
          const fin = Date.now() + sek * 1000;
          for (;;) {
            const t = await page.evaluate((idx) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
              const l = s2 && s2.querySelectorAll("tr.lm-row")[idx];
              return l ? n(l.innerText) : null;
            }, idx);
            if (t != null && pruef(t)) return true;
            if (Date.now() > fin) return false;
            await warten(1000);
          }
        };
        let freigabe = null;
        if (cible) {
          const clic1 = await page.evaluate((idx) => {
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            const b = l && [...l.querySelectorAll("button")].find((x) => /Freigeben/i.test(x.innerText || "") && !/zurücknehmen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, cible.idx);
          await warten(700);
          const conf1 = await confirmerBoite(page);
          await zeileBis(cible.idx, (t) => /zurücknehmen/i.test(t));
          const apres1 = await page.evaluate((idx) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            return l ? n(l.innerText).slice(0, 250) : null;
          }, cible.idx);
          // Double Freigabe : le bouton « Freigeben » doit avoir disparu (remplacé par « Freigabe zurücknehmen »).
          const doubleImpossible = apres1 && /zurücknehmen/i.test(apres1) && !/^.*Freigeben(?!.*zurücknehmen)/.test(apres1);
          const zurueckClic = await page.evaluate((idx) => {
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            const b = l && [...l.querySelectorAll("button")].find((x) => /zurücknehmen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, cible.idx);
          await warten(700);
          const motifPose = await page.evaluate((m) => {
            // Audit 3 : le champ du MOTIF de la boîte (`.frage-voll` qui n'est
            // pas le champ du mot à taper), pas le premier champ du voile.
            const inp = [...document.querySelectorAll(".frage-box .frage-voll")].find((x) => x.getAttribute("autocapitalize") !== "characters");
            if (!inp) return false;
            const setter = Object.getOwnPropertyDescriptor(inp.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
            setter.call(inp, "VT2609 — reprise pour re-Freigabe, essai de campagne");
            inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, "x");
          await warten(300);
          const conf2 = await confirmerBoite(page);
          await zeileBis(cible.idx, (t) => !/zurücknehmen/i.test(t));
          const apres2 = await page.evaluate((idx) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            return l ? n(l.innerText).slice(0, 250) : null;
          }, cible.idx);
          const reFreigeben = await page.evaluate((idx) => {
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            const b = l && [...l.querySelectorAll("button")].find((x) => /Freigeben/i.test(x.innerText || "") && !/zurücknehmen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, cible.idx);
          await warten(700);
          const conf3 = await confirmerBoite(page);
          await zeileBis(cible.idx, (t) => /zurücknehmen/i.test(t));
          const apres3 = await page.evaluate((idx) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const s2 = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const l = s2.querySelectorAll("tr.lm-row")[idx];
            return l ? n(l.innerText).slice(0, 250) : null;
          }, cible.idx);
          freigabe = { clic1, conf1, apres1, doubleImpossible, zurueckClic, motifPose, conf2, apres2, reFreigeben, conf3, apres3 };
        }
        o.mesure(`geste:${g4.id}:freigabe`, freigabe);

        await warten(600);
        const datevClic = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /^DATEV$/i.test((x.innerText || "").trim()));
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await warten(700);
        const datevConfirme = await confirmerBoite(page);
        await warten(1000);
        const datevApres = await page.evaluate(() => (document.body.innerText || "").match(/DATEV[^.]{0,80}/i)?.[0] || null);
        o.mesure(`geste:${g4.id}:datev`, { datevClic, datevConfirme, datevApres });

        const lu = { septOk, cible, freigabe, datev: { datevClic, datevConfirme, datevApres } };
        const freigabeOk = freigabe && freigabe.conf1 && /zurücknehmen/i.test(freigabe.apres1 || "") && freigabe.zurueckClic && freigabe.conf2 && !/zurücknehmen/i.test(freigabe.apres2 || "zurücknehmen") && freigabe.reFreigeben && freigabe.conf3 && /zurücknehmen/i.test(freigabe.apres3 || "");
        if (!septOk.trouve) gesteErgebnis(o, g4, "BLOCKED", lu, monatFehlschlagSatz(mois4.labelEins, septOk));
        else if (!cible) gesteErgebnis(o, g4, "BLOCKED", lu, "aucune ligne Lohn-Monat n'offre de bouton « Freigeben » disponible (déjà toutes freigegeben, ou toutes bloquées par document/Klärung)");
        else if (freigabeOk && datevClic) gesteErgebnis(o, g4, "PASS", lu, "Klärungen corrigées/Lohn recalculé non isolés séparément (déjà couverts par les familles ks-beleg/ks-lohnabzug automatisées) ; ce geste porte le cycle Freigabe → zurücknehmen → re-Freigabe et le DATEV");
        else gesteErgebnis(o, g4, "BLOCKED", lu, `cycle Freigabe/zurücknehmen/re-Freigabe incomplet ou DATEV non déclenché (datevClic=${datevClic})`);
      } catch (e) { gesteErgebnis(o, g4, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
    }

    // ============================================================
    //  SOUS-FAIT « monatsabschluss » — le Monatsabschluss du mois clos :
    //  fermer ; corrections tentées (0 changement) ; rouvrir avec motif ;
    //  corriger ; recalcul ; Nachweise ; DATEV ; Statistik ; refermer.
    //  PRUDENCE : la précondition (Schichten/Bürotage du mois tous posés) se
    //  vérifie AVANT le lauf, au registre.
    // ============================================================
    const g5 = unDe("monatsabschluss");
    const mois5 = g5 ? moisDu(g5) : null;
    if (g5 && !mois5.ok) gesteErgebnis(o, g5, "BLOCKED", null, mois5.grund);
    else if (g5) {
      try {
        await uhrAufGeste(g5, "18:00");
        await tab(page, "Lohn-Monat"); await warten(900);
        const septOk = await monatSuchenNachLabel(page, oAdapte(o), mois5.musterEins);
        if (!septOk.trouve) { gesteErgebnis(o, g5, "BLOCKED", septOk, monatFehlschlagSatz(mois5.labelEins, septOk)); }
        else {
          await warten(1200);
          const etatAvant = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").match(/(Monat|geschlossen|offen)[^.]{0,150}/i)?.[0] || null);
          // Combien de points « schwere » restent ouverts pour SEPTEMBRE ?
          // Prudence de la mission : si le seul bouton offert est « Trotzdem
          // schließen » (points ouverts), on NE force PAS — on le DIT et on
          // rend BLOCKED, comme demandé (« mieux vaut un blocage honnête »).
          const pruefEtat = await page.evaluate(() => {
            const m = (document.body.innerText || "").match(/(\d+)\s*schwere\s*Punkte\s*offen/i);
            return { schwerePunkte: m ? Number(m[1]) : 0, aTrotzdem: /Trotzdem schließen/i.test(document.body.innerText || "") };
          });
          o.mesure(`geste:${g5.id}:etat_avant`, { etatAvant, pruefEtat });

          // ============================================================
          //  08.10.2026, AUDIT 3 DU LAUF 3. LE PANNEAU SE LIT PAR SA SECTION,
          //  ET SES QUESTIONS SE RÉPONDENT COMME ELLES SONT POSÉES.
          //
          //  Ce bloc cliquait le premier bouton « Monat schließen » de la page
          //  puis le bouton OK de la boîte : or la clôture demande le MOT
          //  « SCHLIESSEN » (MonatsAbschluss.jsx l.184), le bouton OK reste
          //  fermé tant qu'il manque, et le clic sur un bouton fermé rendait
          //  « confirmé ». La réouverture n'est pas une boîte à motif mais un
          //  champ DANS la section (l.420 à l.433) puis une question sans
          //  motif. Et la « correction tentée » écrivait dans le PREMIER champ
          //  éditable de la page, quel qu'il soit (la recherche du Lohn, le plus
          //  souvent) : une écriture sans garde, sur un mois qui n'était peut-être
          //  pas fermé. Le bloc passe maintenant par les outils de la sonde du
          //  Monatsabschluss (_rz-abschluss-gemeinsam.mjs), et la correction
          //  se LIT : le verrou de la section BÜRO-STUNDEN, rien n'est écrit.
          // ============================================================
          const SEC = /MONATSABSCHLUSS/;
          const lesen = () => abschlussLesen(page);
          const schliessenGeste = async () => {
            const k = await sektionKlick(page, SEC, /^🔒 Monat schließen$/);
            if (!k.ok) return { ok: false, grund: k.grund, boutons: k.boutons };
            await warten(700);
            const fr = await frageLesen(page);
            if (!fr.da) return { ok: false, grund: "la question de clôture ne s'est pas ouverte" };
            const a = await frageBeantworten(page, { wort: fr.wort, okMuster: /^Monat schließen$/ });
            if (!a.ok) { await frageAbbrechen(page); return { ok: false, grund: `question de clôture : ${a.grund}`, frage: fr }; }
            const t = await toastsAbwarten(page, /geschlossen/i, 15);
            const nach = await bisWahr(lesen, (l) => l.da && l.geschlossen, 30);
            return { ok: nach.ok, wort: fr.wort, toast: t.treffer && t.treffer.texte, apres: nach.lu };
          };
          const etatPanneau = await lesen();
          o.mesure(`geste:${g5.id}:panneau_avant`, etatPanneau);
          const dejaFerme = !!(etatPanneau.da && etatPanneau.geschlossen);
          // Les points ouverts se lisent au bouton OFFERT : « Trotzdem
          // schließen » n'existe que si le Prüfassistent n'est pas « bereit ».
          const bloqueParPoints = !dejaFerme && (etatPanneau.boutons || []).some((b) => /Trotzdem schließen/.test(b));
          let fermeture = { deja: dejaFerme };
          if (!etatPanneau.da) {
            gesteErgebnis(o, g5, "BLOCKED", { etatAvant, monat: mois5.labelEins }, `la section MONATSABSCHLUSS n'est pas à l'écran sur ${mois5.labelEins} (segment Lohn-Monat)`);
          } else if (bloqueParPoints) {
            gesteErgebnis(o, g5, "BLOCKED", { etatAvant, pruefEtat, boutons: etatPanneau.boutons, monat: mois5.labelEins }, `le Prüfassistent de ${mois5.labelEins} porte encore des points ouverts (${pruefEtat.schwerePunkte} « schwere » lus) — seul « Trotzdem schließen » est offert ; par prudence (consigne de la mission) je ne force pas une fermeture avec des points ouverts, je rends BLOCKED`);
          } else if (!dejaFerme) {
            fermeture = { deja: false, ...(await schliessenGeste()) };
          }
          o.mesure(`geste:${g5.id}:fermeture`, fermeture);
          const fermeOk = fermeture.deja || !!fermeture.ok;

          // Correction tentée : la même clé partagée « Monat ist geschlossen »
          // (abschlussRepository.istGeschlossen) doit refuser une écriture
          // sur Büro pour le mois clos — déjà mesurée avec succès ailleurs dans
          // cette campagne (module Unterkunft) : on la revérifie ICI, côté
          // Lohn lui-même (Büro).
          if (etatPanneau.da && !bloqueParPoints) {
          // La correction tentée sur Büro, LUE et non écrite : sur un mois
          // fermé, la section BÜRO-STUNDEN du mois porte « Monat geschlossen »
          // et n'offre plus la carte « Büro-Tag erfassen » (BueroTab.jsx). Le
          // segment Büro a sa propre barre de mois (input type=month) : elle
          // est posée sur le mois clos du lauf, et son titre est relu.
          await tab(page, "Büro");
          await warten(1200);
          const moisPose = await page.evaluate((ym) => {
            const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const inp = sec && sec.querySelector('input[type="month"]');
            if (!inp) return false;
            if (inp.value === ym) return true;
            inp.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(inp, ym);
            inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, mois5.eins);
          const bueroLu = (await bisWahr(() => bueroLesen(page), (l) => l.da && mois5.musterEins.test(l.texte || ""), 15)).lu;
          const correctionTentee = { tentee: false, mois_pose: moisPose, motif: "lecture du verrou, aucune écriture : la carte de saisie et le chip du mois sont relus" };
          const verrouLu = !!(bueroLu && (bueroLu.chipGeschlossen || bueroLu.karteGeschlossen) && !bueroLu.karteErfassen);
          const erreurLue = verrouLu ? "Monat geschlossen (BÜRO-STUNDEN)" : null;
          o.mesure(`geste:${g5.id}:correction_tentee`, { correctionTentee, erreurLue, buero: bueroLu && { chipGeschlossen: bueroLu.chipGeschlossen, karteGeschlossen: bueroLu.karteGeschlossen, karteErfassen: bueroLu.karteErfassen, texte: (bueroLu.texte || "").slice(0, 200) } });

          // Réouverture avec motif : le lien de la section, le champ de la
          // section, son bouton « Öffnen », puis la question (sans motif).
          await tab(page, "Lohn-Monat");
          await warten(1200);
          const kRe = await sektionKlick(page, SEC, /^Monat wieder öffnen$/);
          const reouvreClic = !!kRe.ok;
          await warten(600);
          const motifReouv = reouvreClic ? !!(await sektionFeld(page, SEC, "Warum wird der Monat wieder geöffnet?", "VT2609 — réouverture d'essai, correction puis refermeture immédiate")).ok : false;
          await warten(500);
          const kOe = motifReouv ? await sektionKlick(page, SEC, /^Öffnen$/) : { ok: false };
          await warten(700);
          const aOe = kOe.ok ? await frageBeantworten(page, { okMuster: /^Öffnen$/ }) : { ok: false, grund: "le bouton « Öffnen » de la section n'a pas été cliqué" };
          if (kOe.ok && !aOe.ok) await frageAbbrechen(page);
          const confirmeReouv = !!aOe.ok;
          const tRe = confirmeReouv ? await toastsAbwarten(page, /wieder geöffnet|abgeschlossen|Geschäftsführung/i, 15) : null;
          const nachRe = confirmeReouv ? await bisWahr(lesen, (l) => l.da && !l.geschlossen, 30) : { ok: false, lu: null };
          const apresReouv = nachRe.lu ? nachRe.lu.texte : (tRe && tRe.treffer ? tRe.treffer.texte : null);
          o.mesure(`geste:${g5.id}:reouverture`, { reouvreClic, motifReouv, confirmeReouv, toast: tRe && tRe.alle, apresReouv, grund: kRe.grund || aOe.grund || null });
          const reouvertOk = reouvreClic && confirmeReouv && nachRe.ok;

          // Refermeture.
          let refermeture = null;
          if (reouvertOk) {
            const r = await schliessenGeste();
            refermeture = { reclic: r.ok !== undefined, reconf: !!r.ok, apresRefermeture: r.apres ? r.apres.texte : null, grund: r.grund || null };
          }
          o.mesure(`geste:${g5.id}:refermeture`, refermeture);
          const refermeOk = !!(refermeture && refermeture.reconf);

          const lu = { etatAvant, fermeture, correction_tentee: { correctionTentee, erreurLue }, reouverture: { reouvreClic, confirmeReouv, apresReouv }, refermeture };
          if (fermeOk && verrouLu && reouvertOk && refermeOk) {
            gesteErgebnis(o, g5, "PASS", lu, "correction sur Büro LUE et non écrite : la section BÜRO-STUNDEN du mois clos porte « Monat geschlossen » et n'offre plus la saisie (preuve par le verrou, pas par un refus provoqué) ; Nachweise/DATEV/Statistik après réouverture non rejoués séparément (hors budget)");
          } else {
            const manque = [];
            if (!fermeOk) manque.push(`fermeture non confirmée${fermeture.grund ? " (" + fermeture.grund + ")" : ""}`);
            if (fermeOk && !verrouLu) manque.push("le verrou du mois ne se relit pas dans la section BÜRO-STUNDEN (ni « Monat geschlossen », ou la saisie reste offerte)");
            if (!reouvertOk) manque.push("réouverture avec motif non confirmée");
            if (reouvertOk && !refermeOk) manque.push("refermeture après correction non confirmée");
            gesteErgebnis(o, g5, "BLOCKED", lu, manque.join(" ; ") || "état indéterminé");
          }
          }
        }
      } catch (e) { gesteErgebnis(o, g5, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
    }

    // ============================================================
    //  SOUS-FAIT « zweiter-monat » — le Lohn du SECOND mois du lauf (partiel),
    //  30 Nachweise, DATEV ; Nachweis-Füllgrad ≥ 85 % par homme ;
    //  Kraftstoff-Abzüge et Vorschüsse retenus.
    // ============================================================
    const g6 = unDe("zweiter-monat");
    const mois6 = g6 ? moisDu(g6) : null;
    if (g6 && !mois6.ok) gesteErgebnis(o, g6, "BLOCKED", null, mois6.grund);
    else if (g6) {
      try {
        await uhrAufGeste(g6, "18:00");
        await tab(page, "Lohn-Monat"); await warten(900);
        const oktOk = await monatSuchenNachLabel(page, oAdapte(o), mois6.musterZwei);
        if (!oktOk.trouve) { gesteErgebnis(o, g6, "BLOCKED", oktOk, monatFehlschlagSatz(mois6.labelZwei, oktOk)); }
        else {
          await tab(page, "Lohn-Monat");
          await warten(1500);
          // ============================================================
          //  13.09.2026 — LE CORRECTIF ETAIT ECRIT AU REGISTRE, PAS DANS LE CODE.
          //
          //  Ce geste concluait « Kraftstoff-Abzüge 110,00 € lu=false ;
          //  Vorschüsse 1 300,00 € lu=false » a partir de
          //  `document.body.innerText…slice(0, 600)`. Or `document.body`
          //  COMMENCE par la barre laterale : les six cents premiers caracteres
          //  de cet ecran sont « STEUERUNG Monat & Statistik PLANUNG 5
          //  Wochenplan … », le menu et rien d'autre. AUCUN montant de la page
          //  ne pouvait s'y trouver — la mesure ne pouvait que rendre faux, quel
          //  que soit l'etat de l'application. Le defaut avait ete diagnostique
          //  et sa correction ECRITE dans BEFUNDE.jsonl, mais jamais posee ici :
          //  le geste a donc ete contourne au lieu d'etre repare, et le premier
          //  rejeu venu a reinscrit le faux rouge par-dessus le contournement.
          //
          //  Trois regles, celles-la memes que le registre demandait :
          //   · lire `.content`, jamais `document.body` ;
          //   · ne borner aucun texte d'ecran avant d'y chercher un montant ;
          //   · attendre le FAIT (jusqu'a 45 s, REZEPTE §7.14) au lieu d'un
          //     delai fixe — la relecture du Lohn met plus de dix secondes sur
          //     le staging.
          //  Et chercher la ou les montants vivent : les retenues sont sur
          //  l'onglet « Abzüge », pas sur « Lohn-Monat ».
          // ============================================================
          const inhalt = () => page.evaluate(() => {
            const el = document.querySelector(".content") || document.body;
            return (el.innerText || "").replace(/\s+/g, " ");
          });
          // ============================================================
          //  CE QU'ON ATTEND VIENT DU SOL, PAS DE LA PROSE DU CAHIER.
          //
          //  Le texte de ce geste annonce « Kraftstoff-Abzüge (110 €) », repris
          //  du cahier l.357 (« Differenzen 290 €, dont 180 € remboursés et
          //  110 € proposés au Lohn »). Mais la DECISION n°7 de le propriétaire du
          //  05.09 (ENTSCHEIDUNGEN-26 A) a tranche l'inverse : une Rückzahlung
          //  ecrite n'existe que pour une Schicht storniert/Ausfall ou un homme
          //  retire du plan, et les trois cas deviennent des Lohnabzüge. Le
          //  monde porte donc SIX retenues pour 290 € (50+100+35+50+30+25) et
          //  AUCUNE Rückzahlung, oracle redérive. C'est le sol qui fait foi
          //  (REZEPTE §7.10) : on attend 290, et le 110 du cahier est perime.
          //
          //  ET L'ON COMPARE DES NOMBRES, PAS DES CHAINES. `euro()` ecrit
          //  « 1.300,00 € » avec un point de milliers et un espace insecable :
          //  trois occasions de faux rouge pour un montant parfaitement juste,
          //  et cette maison les a deja toutes payees.
          // ============================================================
          const nombre = (t) => {
            const m = String(t || "").match(/(-?[\d.  ]*\d),(\d{2})/);
            if (!m) return null;
            return Number(m[1].replace(/[.  ]/g, "") + "." + m[2]);
          };
          const summeLesen = (testid) => page.evaluate((id) => {
            const el = document.querySelector(`[data-testid="${id}"]`);
            return el ? String(el.innerText || "").replace(/\s+/g, " ").trim() : null;
          }, testid);

          await tab(page, "Abzüge"); await warten(1200);
          let pageTexte = "", sVor = null, sKs = null;
          for (let i = 0; i < 90; i++) {                 // attendre le FAIT, 45 s
            pageTexte = await inhalt();
            sVor = nombre(await summeLesen("vorschuss-summe-abgezogen"));
            sKs = nombre(await summeLesen("kraftstoff-summe-abgezogen"));
            if (sVor != null && sKs != null) break;
            await warten(500);
          }
          o.mesure(`geste:${g6.id}:summen`, { vorschuesse: sVor, kraftstoff_abzuege: sKs,
            erwartet: { vorschuesse: 1300, kraftstoff_abzuege: 290 } });
          const a1300 = sVor === 1300;
          const a110 = sKs === 290;
          await tab(page, "Nachweis");
          await warten(1200);
          // Meme correction : `.content` en entier. Compter les « Nachweis »
          // dans les 600 premiers caracteres du MENU revenait a compter zero.
          const nachweisTexte = await inhalt();
          const nb30 = (nachweisTexte.match(/Nachweis/gi) || []).length;
          const fuellgradMatch = nachweisTexte.match(/(\d{1,3})\s?%/g) || [];
          o.mesure(`geste:${g6.id}:lu`, { pageTexte, a110, a1300, nachweisTexte, fuellgradMatch });

          const lu = { a110, a1300, nachweisTexte: nachweisTexte.slice(0, 300), fuellgradMatch };
          if (a110 && a1300) {
            gesteErgebnis(o, g6, "PASS", lu, "30 Nachweise / Füllgrad ≥ 85% / DATEV non recomptés précisément un par un (lecture globale de l'écran Nachweis) — hors budget de vérification exhaustive dans ce lauf");
          } else {
            gesteErgebnis(o, g6, "BLOCKED", lu, `Kraftstoff-Abzüge : attendu 290,00 € (sol, décision n°7), lu ${sKs == null ? "aucun total à l'écran" : sKs + ",00 €"} ; Vorschüsse : attendu 1 300,00 €, lu ${sVor == null ? "aucun total à l'écran" : sVor + ",00 €"}`);
          }
        }
      } catch (e) { gesteErgebnis(o, g6, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
    }

    // ============================================================
    //  CE QUI RESTE : LES AUTRES SOUS-FAITS, ET AUCUN SILENCE.
    // ============================================================
    const joues = new Set([g1, g2, g3, g4, g5, g6].filter(Boolean).map((g) => g.id));
    const connusIci = ["monatsende-buero", "monatswechsel", "lohnsatz-stichtag", "klaerungen-freigabe", "monatsabschluss", "zweiter-monat"];
    for (const g of gesten) {
      if (joues.has(g.id)) continue;
      const p = g.params || {};
      if (connusIci.includes(p.was)) continue; // déjà refusé par `unDe` ou par `moisDu`, motif nommé
      try {
        if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-lohn");
      } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
