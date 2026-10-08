// ============================================================
//  VT2609 · KRAFTSTOFF — refuser une Anfrage (famille ks-ablehnen, profil
//  kraftstoff). LeitstandAnfragen.jsx : « ✕ Ablehnen » puis le motif Pflicht
//  (le Mitarbeiter le voit), confirmé par la boîte de la maison.
//
//  L'Anfrage se retrouve par (Mitarbeiter, Baustelle) dérivés de
//  datensatz.json (kosten[nr]) — comme rz-ks-freigabe. Pour un geste d'essai
//  sur une Anfrage qui n'existe QUE pour la répétition (hors du monde, donc
//  hors de kosten[]), params peut porter directement `maId`/`baustelle` :
//  c'est alors la seule voie qui les accepte en clair, jamais utilisée par le
//  Drehbuch réel (qui ne connaît qu'un nr).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

// 08.10.2026, audit du lot 5 (LAUF 3). DEUX BARRES PORTENT « ⛽ ». App.jsx
// pose au dessus du Leitstand une `.seg2.wide.ks-ansicht` dont le premier
// bouton est « ⛽ Leitstand (Anfragen & Belege) » ; `.seg2.wide button` le
// prenait, et le volet des Anfragen n'était jamais choisi : la recette
// travaillait sur le volet laissé ouvert. On vise l'ancre du volet
// (KraftstoffLeitstand.jsx, `kraftstoff.reiter-anfragen`).
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const anker = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" }[e];
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

// 08.10.2026, audit du lot 5 (LAUF 3). LA CARTE SE CHOISIT PAR SA SCHICHT.
// Le LAUF 3 donne jusqu'à QUATRE Anfragen au même homme sur le même chantier
// (M03 sur B01 : nr 1, 2, 31 ; M09 sur B02 : nr 30 et deux autres). La
// première carte ouverte « nom + chantier » refusait donc, le jour de nr 31,
// la demande encore ouverte de nr 2 : de l'argent refusé à la mauvaise fiche.
// La ligne `.kf-item-g` de la carte porte la Schicht (« 🛠 Schicht:
// <chantier> · <jour> 06.12.26 · <heure> », LeitstandAnfragen.jsx, datum
// écrit par `dateLabel`, année sur DEUX chiffres). On ne lit la date que là :
// le `tsLabel(createdAt)` de l'en-tête porte la date de DÉPÔT, sur quatre
// chiffres, et n'identifie rien. Une seule carte ouverte du jour : c'est
// elle. Aucune du jour et une seule ouverte en tout : c'est elle, et on le
// mesure. Sinon, rien n'est écrit.
const schichtLabels = (iso) => {
  const [y, m, d] = String(iso || "").split("-");
  return d ? [`${d}.${m}.${String(y).slice(2)}`, `${d}/${m}/${String(y).slice(2)}`] : [];
};
const KARTE_WAEHLEN = `({ nom, baustelle, labels, merkmal }) => {
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
  const kand = alle.filter((x) => !!x.querySelector(merkmal));
  const schicht = (x) => n((x.querySelector(".kf-item-g") || {}).innerText);
  const duTag = kand.filter((x) => labels.some((t) => schicht(x).includes(t)));
  const c = duTag.length === 1 ? duTag[0] : (!duTag.length && kand.length === 1 ? kand[0] : null);
  return { c, alle: alle.length, kand: kand.length, duTag: duTag.length, andererTag: !!c && !duTag.length };
}`;
const karteWahl = (page, args, aktion = "lesen", extra = {}) => page.evaluate(`(() => {
  const w = (${KARTE_WAEHLEN})(${JSON.stringify(args)});
  const x = ${JSON.stringify(extra)};
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const c = w.c;
  const res = { alle: w.alle, kand: w.kand, duTag: w.duTag, andererTag: w.andererTag, da: !!c,
    texte: c ? n(c.innerText).slice(0, 400) : null, schicht: c ? n((c.querySelector(".kf-item-g") || {}).innerText) : null };
  if (!c) return res;
  if ("${aktion}" === "dateien") {
    const links = [...c.querySelectorAll(".kf-datei button.linkbtn")];
    links.forEach((b) => b.click());
    res.geoeffnet = links.length; return res;
  }
  if ("${aktion}" === "klick") {
    const b = c.querySelector(x.sel);
    if (!b) { res.klick = "absent"; return res; }
    if (b.disabled) { res.klick = "gesperrt"; res.title = b.getAttribute("title") || ""; return res; }
    b.scrollIntoView({ block: "center" }); b.click(); res.klick = "ok"; return res;
  }
  if ("${aktion}" === "motif") {
    const champ = c.querySelector(".kf-lt-form textarea");
    if (!champ) { res.motif = false; return res; }
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    setter.call(champ, String(x.grund));
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    res.motif = true; return res;
  }
  return res;
})()`);

export const probe = {
  nom: "rz-ks-ablehnen",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-ablehnen (Drehbuch, profil kraftstoff) — LeitstandAnfragen.jsx",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) return;
    let surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(surEcran, "écran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);

    for (const g of gestenLesen()) {
      const { nr, grund, maId: maIdEssai, baustelle: baustelleEssai } = g.params || {};
      const monde = anfrageDuMonde(nr);
      if (!monde && !(maIdEssai && baustelleEssai)) { gesteErgebnis(o, g, "BLOCKED", null, `nr ${nr} absent de datensatz.json kosten[quelle=kraftstoff], et aucun (maId, baustelle) d'essai fourni en repli`); continue; }
      const nom = maName(monde ? monde.maId : maIdEssai), bName = baustelleName(monde ? monde.baustelle : baustelleEssai);
      // Un essai hors du monde n'a pas de date : la règle « une seule ouverte » décide seule.
      const labels = monde ? schichtLabels(monde.datum) : [];
      const wahl = { nom, baustelle: bName, labels, merkmal: ".kf-lt-akt > .bst-nein" };
      try {
        await ongletParEmoji(page, "⛽");
        await warten(1000);

        const av = await karteWahl(page, wahl);
        o.mesure(`geste:${g.id}:karte_wahl`, av);
        if (!av.da) {
          // Déjà abgelehnt (essai précédent) ? On le dit — jamais un second refus.
          // Deux cartes peuvent partager (nom, Baustelle) — on cherche CELLE qui
          // porte le motif ET la Schicht du geste, jamais « la première qui porte le nom ».
          const dejaAbgelehnt = await page.evaluate(({ nom, baustelle, labels }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle) && x.querySelector(".kf-abl"));
            const duTag = cartes.filter((x) => labels.some((t) => n((x.querySelector(".kf-item-g") || {}).innerText).includes(t)));
            const c = duTag[0] || (!labels.length && cartes.length === 1 ? cartes[0] : null);
            return c ? { texte: n(c.innerText).slice(0, 400), rouge: !!c.querySelector(".kf-chip.rot") && !!c.querySelector(".kf-abl") } : null;
          }, { nom, baustelle: bName, labels });
          if (dejaAbgelehnt && dejaAbgelehnt.rouge && dejaAbgelehnt.texte.includes((grund || "").slice(0, 20))) {
            gesteErgebnis(o, g, "PASS", dejaAbgelehnt);
          } else if (av.kand > 1) {
            gesteErgebnis(o, g, "BLOCKED", av, `${av.kand} cartes « ${nom} · ${bName} » encore ouvertes et ${av.duTag} portent la Schicht du ${labels[0] || "?"} : la recette ne choisit pas au hasard la demande à refuser, rien n'est écrit`);
          } else {
            gesteErgebnis(o, g, "BLOCKED", av, `aucune carte « ${nom} · ${bName} » du ${labels[0] || "?"} encore « eingereicht » (bouton ✕ absent) : l'Anfrage n'a peut-être pas été déposée, ou déjà tranchée`);
          }
          continue;
        }

        // Une pièce jointe non ouverte désactive les deux boutons d'argent
        // (`dateiGeprueft`, LeitstandAnfragen.jsx) : un clic sur un bouton
        // désactivé ne fait rien et la recette accusait le formulaire. On
        // ouvre les pièces de LA carte, comme le Kraftstoff le ferait.
        let ouvre = await karteWahl(page, wahl, "klick", { sel: ".kf-lt-akt > .bst-nein" });
        if (ouvre.klick === "gesperrt") {
          const d = await karteWahl(page, wahl, "dateien");
          o.mesure(`geste:${g.id}:dateien_geoeffnet`, d.geoeffnet || 0);
          await warten(1500);
          await page.keyboard.press("Escape").catch(() => null);
          await warten(400);
          ouvre = await karteWahl(page, wahl, "klick", { sel: ".kf-lt-akt > .bst-nein" });
        }
        if (ouvre.klick !== "ok") { gesteErgebnis(o, g, ouvre.klick === "gesperrt" ? "BLOCKED" : "FAIL", ouvre, ouvre.klick === "gesperrt" ? `le bouton « ✕ Ablehnen » reste désactivé (${ouvre.title || "sans motif"})` : "le bouton « ✕ Ablehnen » (.bst-nein) est introuvable"); continue; }
        await warten(500);

        // Le motif Pflicht, dans le formulaire .kf-lt-form ouvert par le ✕, sur LA carte choisie.
        const wahlForm = { ...wahl, merkmal: ".kf-lt-form" };
        const motifPose = await karteWahl(page, wahlForm, "motif", { grund });
        if (!motifPose.motif) { gesteErgebnis(o, g, "FAIL", av, "le champ du motif (.kf-lt-form textarea) ne s'est pas ouvert sur la carte choisie"); continue; }
        await warten(400);

        // « ✕ Ablehnen » du formulaire — classe « solid », distincte du bouton
        // initial (même .bst-nein, mais À L'INTÉRIEUR de .kf-lt-form).
        const envoye = await karteWahl(page, wahlForm, "klick", { sel: ".kf-lt-form .bst-nein" });
        if (envoye.klick !== "ok") { gesteErgebnis(o, g, "FAIL", envoye, "le bouton « ✕ Ablehnen » du formulaire est introuvable ou désactivé (motif vide ?)"); continue; }
        await warten(900);

        const confirme = await page.evaluate(() => {
          const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
          if (!b || b.disabled) return false;
          b.click(); return true;
        });
        if (!confirme) { gesteErgebnis(o, g, "FAIL", null, "la boîte de confirmation (Bestaetigen.jsx) ne s'est pas ouverte, ou son bouton est désactivé"); continue; }

        // PASS : la carte relit le refus ET le motif (kf-abl). Deux Anfragen du
        // même Mitarbeiter et de la même Baustelle peuvent coexister (un essai
        // de répétition à côté de l'Anfrage réelle) : on cherche CELLE qui
        // porte déjà le motif, jamais « la première qui porte le nom ».
        let apres = null;
        for (let i = 0; i < 16; i++) {
          await warten(500);
          apres = await page.evaluate(({ nom, baustelle, grund }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const c = cartes.find((x) => x.querySelector(".kf-abl") && n(x.innerText).includes(String(grund).slice(0, 20))) || cartes[0];
            return c ? { texte: n(c.innerText).slice(0, 400), aMotif: !!c.querySelector(".kf-abl") } : { texte: null, aMotif: false };
          }, { nom, baustelle: bName, grund });
          if (apres.aMotif && apres.texte && apres.texte.includes(String(grund).slice(0, 20))) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, apres);
        if (!apres || !apres.aMotif || !apres.texte.includes(String(grund).slice(0, 20))) {
          gesteErgebnis(o, g, "FAIL", apres, `la carte ne relit pas le refus avec le motif « ${String(grund).slice(0, 40)} » (8 s accordées)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { carte: apres.texte, grund, identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
