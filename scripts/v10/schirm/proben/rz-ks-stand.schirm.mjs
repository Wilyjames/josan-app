// ============================================================
//  VT2609 · KRAFTSTOFF — L'ÉTAT DU LEITSTAND, ET LA PORTE DE CORRECTION
//  (11.09.2026, LAUF 2). Deux usages, une seule session :
//
//  ① SANS GESTE : la sonde LIT toutes les cartes de l'onglet Anfragen et
//     rend, pour chacune, l'homme, le chantier, la date de la Schicht, le
//     statut et le montant FREIGEGEBEN. C'est la mesure qui dit quelle
//     Anfrage porte quel montant — celle qui manquait quand nr 10 (335 €)
//     s'est posée sur la carte de nr 9 (300 € attendus) et nr 21 (400 €)
//     sur celle de nr 20 (500 € attendus).
//
//  ② AVEC DES GESTES { nr, betrag, grund } : la sonde compare le montant
//     libéré au montant du MONDE (datensatz.json) et, s'il diffère, passe
//     par la PORTE DE L'APP — « ✎ Freigegeben — Korrigieren » sur la carte
//     tranchée, motif OBLIGATOIRE (LeitstandAnfragen.jsx l.298, tuKorrigieren
//     l.172) — puis relit la carte. PASS seulement quand l'écran relit le
//     montant du monde. Aucune écriture hors de cette porte.
//
//  La carte se retrouve par (homme, chantier, DATE DE LA SCHICHT) : deux
//  Anfragen d'un homme sur un chantier ne se distinguent que par là.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, eur, hatBetrag, warten, DATENSATZ, tagLabelsVon } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

// 08.10.2026, audit du lot 5 : `.kf-lt .seg2.wide button, .seg2.wide button`
// rend les boutons dans l'ordre du DOCUMENT, et la barre d'App.jsx
// (`ks-ansicht`, « ⛽ Leitstand (Anfragen & Belege) ») vient avant celle du
// Leitstand : le volet « ⛽ Anfragen » n'était jamais choisi. Ancre du volet.
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const anker = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" }[e];
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

// 08.10.2026, audit du lot 5 : la Schicht s'écrit « 26.11.26 » (dateLabel,
// deux chiffres) ; les formes à quatre chiffres trouvaient l'horodatage de
// DÉPÔT de l'en-tête (tsLabel) et pouvaient désigner la carte d'un autre jour.
const schichtLabelsVon = (iso) => tagLabelsVon(iso).filter((t) => !/\d{4}$/.test(t));
// Le montant libéré se lit dans SA case (`.kf-lt-b.frei b`, carte tranchée) :
// le texte entier de la carte porte aussi le Vorschlag, et un Vorschlag égal
// au montant du monde rendait PASS « déjà juste » sur un Freigegeben faux.
const freiAus = (texte) => { const m = /FREIGEGEBEN\s+([\d.  ]*\d,\d{2}\s*€)/i.exec(String(texte || "")); return m ? m[1] : null; };

/** Toutes les cartes de l'onglet, telles que l'écran les rend. */
const kartenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")].map((c, i) => {
    const t = n(c.innerText);
    const frei = t.match(/FREIGEGEBEN\s+([\d.  ]*\d,\d{2})\s*€/);
    const schicht = t.match(/Schicht:\s*([^·]+)·\s*\w+\s+(\d\d[./]\d\d[./]\d\d)/);
    return {
      i, kopf: t.slice(0, 60),
      baustelle: schicht ? n(schicht[1]) : null,
      schicht_tag: schicht ? schicht[2] : null,
      freigegeben: frei ? frei[1].replace(/ /g, " ") : null,
      offen: !!c.querySelector(".bst-ok") && !c.querySelector(".kf-lt-form"),
      form_offen: !!c.querySelector(".kf-lt-form"),
      korrigierbar: [...c.querySelectorAll("button")].some((b) => /Korrigieren/i.test(b.innerText || "")),
    };
  });
});

/** L'index de la carte (homme, chantier, date de Schicht). */
const karteFinden = (page, nom, baustelle, tagLabels) => page.evaluate(({ nom, baustelle, tagLabels }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".kf-item")];
  const idx = cartes.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(baustelle)
    && (tagLabels || []).some((t) => n(c.innerText).includes(t)));
  return { idx, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 700) : null, total: cartes.length,
    form: idx >= 0 ? !!cartes[idx].querySelector(".kf-lt-form") : false };
}, { nom, baustelle, tagLabels });

export const probe = {
  nom: "rz-ks-stand",
  braucht: "sitzung",
  origine: "VT2609 · état du Leitstand Kraftstoff et porte de correction (LeitstandAnfragen.jsx)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Kraftstoff connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }
    const nav = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(nav, "écran Kraftstoff (Leitstand) atteint");
    if (!nav) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "écran Kraftstoff inatteignable"); return; }
    await warten(2500);
    await ongletParEmoji(page, "⛽");
    await warten(2000);

    o.mesure("kf_karten", await kartenLesen(page));

    for (const g of gestenLesen()) {
      const { nr, grund } = g.params || {};
      const monde = anfrageDuMonde(nr);
      if (!monde) { gesteErgebnis(o, g, "BLOCKED", null, `nr ${nr} absent de datensatz.json`); continue; }
      const nom = maName(monde.maId), bName = baustelleName(monde.baustelle), tagLabels = schichtLabelsVon(monde.datum);
      const soll = monde.betrag;
      try {
        await ongletParEmoji(page, "⛽");
        await warten(1200);
        const av = await karteFinden(page, nom, bName, tagLabels);
        if (av.idx < 0) { gesteErgebnis(o, g, "BLOCKED", av, `aucune carte « ${nom} · ${bName} » du ${tagLabels.join(" / ")} (${av.total} carte(s) à l'écran)`); continue; }
        if (hatBetrag(freiAus(av.texte), soll)) { gesteErgebnis(o, g, "PASS", { carte: av.texte, deja_juste: eur(soll) }, ""); continue; }

        // La porte : « ✎ Freigegeben — Korrigieren » sur la carte tranchée.
        const ouvert = await page.evaluate(({ nom, baustelle, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)
            && (tagLabels || []).some((t) => n(x.innerText).includes(t)));
          const b = c && [...c.querySelectorAll("button")].find((x) => /Korrigieren/i.test(x.innerText || "") && !x.disabled);
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName, tagLabels });
        if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", av, `la carte « ${nom} · ${bName} » n'offre pas « ✎ Freigegeben — Korrigieren » (elle n'est peut-être pas « angenommen », ou le droit manque)`); continue; }
        await warten(900);

        const rempli = await page.evaluate(({ nom, baustelle, tagLabels, betrag, grund }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)
            && (tagLabels || []).some((t) => n(x.innerText).includes(t)));
          const champ = c && c.querySelector(".kf-lt-form input.kf-betrag");
          const notiz = c && c.querySelector(".kf-lt-form textarea");
          if (!champ || !notiz) return false;
          const si = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          si.call(champ, String(betrag));
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          const st = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
          st.call(notiz, grund);
          notiz.dispatchEvent(new Event("input", { bubbles: true }));
          notiz.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { nom, baustelle: bName, tagLabels, betrag: soll, grund: grund || `Korrektur VT2609 : freigegebener Betrag auf ${eur(soll)} gesetzt (Fahrtantrag).` });
        if (!rempli) { gesteErgebnis(o, g, "FAIL", av, "le formulaire de correction (montant + motif) ne s'est pas ouvert sur la carte"); continue; }
        await warten(400);

        const envoye = await page.evaluate(({ nom, baustelle, tagLabels }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle)
            && (tagLabels || []).some((t) => n(x.innerText).includes(t)));
          const b = c && c.querySelector(".kf-lt-form .bst-ok");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName, tagLabels });
        if (!envoye) { gesteErgebnis(o, g, "FAIL", av, "le bouton « ✎ Speichern » de la correction est introuvable ou désactivé (motif refusé ?)"); continue; }

        // L'écriture journalise : on attend le FAIT jusqu'à 75 s (REZEPTE §7.14).
        const t0 = Date.now();
        let nach = null;
        for (let i = 0; i < 75; i++) {
          await warten(1000);
          nach = await karteFinden(page, nom, bName, tagLabels);
          // Le formulaire encore ouvert porte « Freigegeben » et le montant tapé :
          // on attend la carte REFERMÉE (plus de .kf-lt-form dans son texte lu).
          if (nach.idx >= 0 && !nach.form && hatBetrag(freiAus(nach.texte), soll)) break;
        }
        const dauer = Math.round((Date.now() - t0) / 100) / 10;
        const ok = nach && nach.idx >= 0 && !nach.form && hatBetrag(freiAus(nach.texte), soll);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", { avant: av.texte, apres: nach && nach.texte, soll: eur(soll), dauer_s: dauer },
          ok ? "" : `la carte ne relit pas ${eur(soll)} après la correction (${dauer} s)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
