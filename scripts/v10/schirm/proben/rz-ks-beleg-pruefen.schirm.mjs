// ============================================================
//  VT2609 · KRAFTSTOFF — la Prüfung du Beleg (famille ks-beleg, profil
//  kraftstoff). LeitstandBelege.jsx#BelegPruefung, onglet « Belege & Konten » :
//  la saisie du Mitarbeiter fait foi (« Eingabe behalten ») — l'OCR n'est
//  qu'un Vorschlag, jamais appliqué seul. Differenz 0 → ABGESCHLOSSEN direct ;
//  Beleg inférieur → la différence se lit au compte du Mitarbeiter (Salden).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

/** « −50,00 € » ou « -50,00 € » — l'app peut écrire l'un ou l'autre signe
 *  (Intl.NumberFormat vs. une composition manuelle) ; jamais un chiffre en dur. */
const hatBetragNegatif = (txt, n) => new RegExp("[-−]\\s*" + Math.abs(Number(n)).toFixed(2).replace(".", ",")
  + "[" + String.fromCharCode(32, 160, 8239) + "]*€").test(String(txt || ""));

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

// 11.09.2026 (LAUF 2) — LA DATE DE LA SCHICHT DISTINGUE DEUX BELEGE DU MEME HOMME.
// La recette cherchait « la premiere carte de cet homme sur ce chantier » pour cliquer
// « Eingabe behalten » : quand M09 portait nr 5 (24.09, deja geprueft) ET nr 6 (25.09),
// le clic tombait sur une carte sans Pruefung ouverte et la recette rendait FAIL
// « bouton introuvable ». Meme lecon que ks-freigabe : on vise la carte du JOUR de
// l'Anfrage, et rien d'autre (REZEPTE §7.13).
const tagLabelsVon = (iso) => { const [y, m, d] = String(iso || "").split("-"); return d ? [`${d}.${m}.${y.slice(2)}`, `${d}/${m}/${y.slice(2)}`] : []; };

export const probe = {
  nom: "rz-ks-beleg-pruefen",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-beleg (Drehbuch, profil kraftstoff) — LeitstandBelege.jsx#BelegPruefung",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) return;
    let surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(surEcran, "écran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);

    for (const g of gestenLesen()) {
      const { nr, betrag, differenz } = g.params || {};
      const monde = anfrageDuMonde(nr);
      if (!monde) { gesteErgebnis(o, g, "BLOCKED", null, `nr ${nr} absent de datensatz.json kosten[quelle=kraftstoff]`); continue; }
      const nom = maName(monde.maId), bName = baustelleName(monde.baustelle);
      const tagLabels = tagLabelsVon(monde.datum);
      try {
        await ongletParEmoji(page, "🧾");
        await warten(1200);

        // 11.09.2026 (LAUF 2, second tour) — L'ONGLET BELEGE NE PORTE PAS TOUJOURS LA
        // DATE DE LA SCHICHT (mesuré : « amTag: 0 » sur trois cartes de M09). La date
        // reste le meilleur discriminant quand elle est là ; à défaut, c'est le MONTANT
        // DU BELEG qui distingue deux Prüfungen ouvertes du même homme ; à défaut
        // encore, il n'y a qu'une Prüfung ouverte et c'est elle. Jamais « la première
        // carte » tout court : c'est ce repli-là qui faisait cliquer à côté.
        const av = await page.evaluate(({ nom, baustelle, tagLabels, formes }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item")];
          const offen = cartes.map((c, i) => ({ c, i, t: n(c.innerText) }))
            .filter(({ c, t }) => t.includes(nom) && t.includes(baustelle) && !!c.querySelector(".kf-pruef"));
          const parTag = offen.filter(({ t }) => (tagLabels || []).some((l) => t.includes(l)));
          const parBetrag = offen.filter(({ t }) => (formes || []).some((f) => t.includes(f)));
          const choisi = parTag[0] || (parBetrag.length === 1 ? parBetrag[0] : null) || (offen.length === 1 ? offen[0] : null);
          return { idx: choisi ? choisi.i : -1, total: cartes.length, offen: offen.length, parTag: parTag.length, parBetrag: parBetrag.length,
            texte: choisi ? choisi.t.slice(0, 500) : null };
        }, { nom, baustelle: bName, tagLabels, formes: [Number(betrag).toFixed(2).replace(".", ","), Number(betrag).toFixed(2)] });
        o.mesure(`geste:${g.id}:karte_wahl`, av);
        if (av.idx < 0) {
          // Peut-être déjà géprüft (essai précédent) : on le dit sans fabriquer un vert.
          const dejaFait = await page.evaluate(({ nom, baustelle, tagLabels, formes }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const duTages = alle.filter((x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)));
            const parBetrag = alle.filter((x) => (formes || []).some((f) => n(x.innerText).includes(f)));
            // 11.09.2026 (22 h) — DEUX CARTES AU MÊME MONTANT, AUCUNE AU JOUR DU MONDE : nr 19 (M01, B05, 200 € le 24.09 ET le
            // 01.10), nr 22 (l'Anfrage posée sur la Schicht du 24.09, jour de monde 29.09), nr 15 (M12, même cas). Le choix rendait
            // `null` et la recette accusait « aucune Prüfung ouverte » alors que TOUT était geprüft. §7.13 : « déjà traitée se prouve
            // en comptant » — on compte donc les cartes de cet homme sur ce chantier qui portent « ✓ geprüft » (.kf-belegok) ET le montant.
            const fertig = alle.filter((x) => !!x.querySelector(".kf-belegok") && (formes || []).some((f) => n(x.innerText).includes(f)));
            const c = duTages[0] || (parBetrag.length === 1 ? parBetrag[0] : null) || (alle.length === 1 ? alle[0] : null) || (fertig.length ? fertig[0] : null);
            return c ? { texte: n(c.innerText).slice(0, 400), abgeschlossen: !!c.querySelector(".kf-belegok"), anzahl: alle.length, amTag: duTages.length, fertig: fertig.length } : { texte: null, abgeschlossen: false, fertig: fertig.length, anzahl: alle.length, amTag: 0 };
          }, { nom, baustelle: bName, tagLabels, formes: [Number(betrag).toFixed(2).replace(".", ","), Number(betrag).toFixed(2)] });
          // 11.09.2026 — une carte plus ancienne du même homme sur le même chantier ne vaut
          // jamais « déjà géprüft » pour CE Beleg : on compte les cartes que le monde attend
          // (toutes les Anfragen de l'homme sur ce chantier jusqu'au jour du geste).
          const attendu = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff" && k.maId === monde.maId && k.baustelle === monde.baustelle && !k.entwurf && String(k.datum || "") <= String(g.tag || "")).length;
          if (dejaFait && dejaFait.anzahl < attendu) {
            gesteErgebnis(o, g, "BLOCKED", dejaFait, `le Beleg nr ${nr} n'est pas à l'écran : ${dejaFait.anzahl} carte(s) « ${nom} · ${bName} » pour ${attendu} attendue(s) au ${g.tag} — l'Anfrage n'a pas été déposée ou libérée`);
            continue;
          }
          if (dejaFait && dejaFait.abgeschlossen) {
            const okDiff = differenz === 0 || hatBetragNegatif(await page.evaluate(() => document.body.innerText), differenz);
            gesteErgebnis(o, g, okDiff ? "PASS" : "BLOCKED", dejaFait, okDiff ? undefined : `déjà géprüft, mais la différence ${eur(differenz)} ne se relit nulle part`);
          } else {
            gesteErgebnis(o, g, "BLOCKED", dejaFait, `aucune carte « ${nom} · ${bName} » avec une Prüfung ouverte (.kf-pruef) — le Beleg n'est peut-être pas encore déposé`);
          }
          continue;
        }

        // « Eingabe behalten » — la saisie du Mitarbeiter devient LE montant
        // qui compte (le seul bst-ok du bloc .kf-pruef .kf-lt-akt).
        const retenu = await page.evaluate(({ idx }) => {
          const c = [...document.querySelectorAll(".kf-item")][idx];
          const b = c && c.querySelector(".kf-pruef .bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { idx: av.idx });
        if (!retenu) { gesteErgebnis(o, g, "FAIL", av, "le bouton « Eingabe behalten » (.kf-pruef .bst-ok) est introuvable"); continue; }

        // PASS : la carte relit « geprüft » (.kf-belegok remplace .kf-pruef) et,
        // si la différence n'est pas nulle, le compte du Mitarbeiter la porte.
        let carteApres = null, geprueft = false;
        for (let i = 0; i < 90; i++) {
          await warten(500);
          carteApres = await page.evaluate(({ nom, baustelle, tagLabels, formes }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const parTag = alle.filter((x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)));
            const parBetrag = alle.filter((x) => (formes || []).some((f) => n(x.innerText).includes(f)));
            const c = parTag[0] || (parBetrag.length === 1 ? parBetrag[0] : null) || (alle.length === 1 ? alle[0] : null);
            return c ? { texte: n(c.innerText).slice(0, 500), abgeschlossen: !!c.querySelector(".kf-belegok"), pruefungEncore: !!c.querySelector(".kf-pruef") } : { texte: null, abgeschlossen: false, pruefungEncore: false };
          }, { nom, baustelle: bName, tagLabels, formes: [Number(betrag).toFixed(2).replace(".", ","), Number(betrag).toFixed(2)] });
          geprueft = carteApres.abgeschlossen && !carteApres.pruefungEncore;
          if (geprueft) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, carteApres);
        if (!geprueft) {
          // 11.09.2026 — nr 25 (M05) : la base portait « geprüft » à la seconde du clic et la carte
          // montrait encore sa Prüfung dix secondes plus tard. On RECHARGE l'écran et on relit :
          // la preuve reste celle de l'écran (après rechargement, il relit le dépôt), et le
          // rafraîchissement manqué est mesuré à part, jamais tu.
          await schreibungenAbwarten(page, 90); await page.reload({ waitUntil: "networkidle2" }); await warten(1500);
          const nav2 = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
          if (nav2) { await warten(1200); await ongletParEmoji(page, "🧾"); await warten(1500); }
          carteApres = await page.evaluate(({ nom, baustelle, tagLabels, formes }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const alle = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const parTag = alle.filter((x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)));
            const parBetrag = alle.filter((x) => (formes || []).some((f) => n(x.innerText).includes(f)));
            const c = parTag[0] || (parBetrag.length === 1 ? parBetrag[0] : null) || (alle.length === 1 ? alle[0] : null);
            return c ? { texte: n(c.innerText).slice(0, 500), abgeschlossen: !!c.querySelector(".kf-belegok"), pruefungEncore: !!c.querySelector(".kf-pruef") } : { texte: null, abgeschlossen: false, pruefungEncore: false };
          }, { nom, baustelle: bName, tagLabels, formes: [Number(betrag).toFixed(2).replace(".", ","), Number(betrag).toFixed(2)] });
          geprueft = carteApres.abgeschlossen && !carteApres.pruefungEncore;
          o.mesure(`geste:${g.id}:nach_reload`, { geprueft, carte: carteApres });
          if (!geprueft) { gesteErgebnis(o, g, "FAIL", carteApres, "la carte ne relit pas « geprüft » (.kf-belegok), ni en 45 s ni après rechargement de l'écran"); continue; }
          o.mesure(`geste:${g.id}:befund_rafraichissement`, "« geprüft » relu seulement après rechargement : l'écran ne s'est pas rafraîchi seul en 10 s (défaut d'écran à consigner)");
        }

        if (differenz && Math.abs(differenz) > 0.004) {
          const pageTexte = await page.evaluate(() => document.body.innerText);
          const differenceVue = hatBetragNegatif(pageTexte, differenz);
          o.mesure(`geste:${g.id}:differenz_vue`, { attendu: eur(-Math.abs(differenz)), vue: differenceVue });
          if (!differenceVue) {
            gesteErgebnis(o, g, "FAIL", { carteApres }, `Beleg inférieur (différence ${eur(differenz)}) mais aucun montant négatif de ce montant ne se lit sur l'écran (compte du Mitarbeiter)`);
            continue;
          }
        }
        gesteErgebnis(o, g, "PASS", { carte: carteApres.texte, betrag_retenu: eur(betrag), differenz: differenz ? eur(differenz) : "0,00 €", identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
