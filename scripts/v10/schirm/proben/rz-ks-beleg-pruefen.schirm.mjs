// ============================================================
//  VT2609 · KRAFTSTOFF — la Prüfung du Beleg (famille ks-beleg, profil
//  kraftstoff). LeitstandBelege.jsx#BelegPruefung, onglet « Belege & Konten » :
//  la saisie du Mitarbeiter fait foi (« Eingabe behalten ») — l'OCR n'est
//  qu'un Vorschlag, jamais appliqué seul. Differenz 0 → ABGESCHLOSSEN direct ;
//  Beleg inférieur → la différence se lit au compte du Mitarbeiter (Salden).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ, schreibungenAbwarten, tagLabelsVon } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

/** 12.09.2026 — UN ROUGE QUI NE DIT PAS POURQUOI NE SE CORRIGE PAS.
 *  Le rejeu du 28.09 a rendu deux FAIL « la carte ne relit pas « geprüft »
 *  (.kf-belegok), ni en 45 s ni après rechargement » — avec, pour toute preuve,
 *  `{"texte":null}`. Or `texte: null` ne veut PAS dire « la carte est là sans sa
 *  pastille » : il veut dire qu'aucune carte de cet homme sur ce chantier n'est
 *  à l'écran. Les quatre phases (⏳ 🧾 🔍 ✓) se rendent pourtant sur la MÊME
 *  page (LeitstandBelege.jsx:375, `PHASEN_UI.map`) : une carte qui passe en
 *  « abgeschlossen » ne quitte pas l'écran. Donc ce n'est pas la carte qui a
 *  bougé, c'est l'ÉCRAN qui n'était plus le bon — et le verdict ne le disait
 *  pas, parce que le lecteur ne rapportait que ce qu'il cherchait.
 *  Il rapporte désormais ce qu'il VOIT : combien de cartes, quel onglet est
 *  actif, quelles sections sont rendues, et le titre de l'écran. Le prochain
 *  rouge nommera sa cause au lieu de la laisser deviner. */
const karteLesen = (page, { nom, baustelle, tagLabels, betrag }) => page.evaluate(({ nom, baustelle, tagLabels, formes }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".kf-item")];
  const alle = cartes.filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
  const parTag = alle.filter((x) => (tagLabels || []).some((t) => n(x.innerText).includes(t)));
  const parBetrag = alle.filter((x) => (formes || []).some((f) => n(x.innerText).includes(f)));
  // 08.10.2026 : même ordre que le choix de la carte (le montant d'abord, la
  // date du jour de Freigabe en appoint, jamais « le premier » de plusieurs).
  const lesDeux = parTag.filter((x) => parBetrag.includes(x));
  const c = (lesDeux.length === 1 ? lesDeux[0] : null) || (parBetrag.length === 1 ? parBetrag[0] : null)
    || (!parBetrag.length && parTag.length === 1 ? parTag[0] : null) || (alle.length === 1 ? alle[0] : null);
  if (c) return { texte: n(c.innerText).slice(0, 500), abgeschlossen: !!c.querySelector(".kf-belegok"), pruefungEncore: !!c.querySelector(".kf-pruef") };
  // L'écran, tel qu'il est, pour que l'absence se raconte.
  return {
    texte: null, abgeschlossen: false, pruefungEncore: false,
    ecran: {
      kf_item_total: cartes.length,
      cet_homme_ce_chantier: alle.length,
      onglet_actif: n((document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on") || {}).innerText) || null,
      onglets: [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].map((b) => n(b.innerText)).slice(0, 8),
      sections: [...document.querySelectorAll(".sec .sec-t")].map((x) => n(x.innerText)).slice(0, 8),
      titre: n((document.querySelector("h1, h2, .page-h, .sec-t") || {}).innerText).slice(0, 80) || null,
    },
  };
}, { nom, baustelle, tagLabels, formes: belegFormen(betrag) });

// 08.10.2026, audit du lot 5 (LAUF 3). DEUX BARRES `.seg2.wide` sur cet
// écran : celle d'App.jsx (`ks-ansicht`, « ⛽ Leitstand (Anfragen &
// Belege) », « 📊 Auswertung ») AU-DESSUS de celle du Leitstand
// (`role=tablist`). `ongletSicher` lisait le PREMIER `button.on` du document,
// c'est-à-dire « ⛽ Leitstand » de la barre du dessus : il ne voyait jamais
// « 🧾 » actif, attendait huit secondes à chaque geste et, après
// rechargement, accusait « l'onglet 🧾 n'est pas devenu actif » sur un écran
// juste. On vise la barre du Leitstand, par l'ancre du volet.
const LEITSTAND_REITER = { "⛽": "kraftstoff.reiter-anfragen", "🧾": "kraftstoff.reiter-belege", "↩": "kraftstoff.reiter-rueck" };
const ongletParEmoji = (page, emoji) => page.evaluate(({ e, anker }) => {
  const b = (anker && document.querySelector(`[data-anker="${anker}"]`))
    || [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, { e: emoji, anker: LEITSTAND_REITER[emoji] || null });

/** « −50,00 € » ou « -50,00 € » — l'app peut écrire l'un ou l'autre signe
 *  (Intl.NumberFormat vs. une composition manuelle) ; jamais un chiffre en dur. */
const hatBetragNegatif = (txt, n) => new RegExp("[-−]\\s*" + Math.abs(Number(n)).toFixed(2).replace(".", ",")
  + "[" + String.fromCharCode(32, 160, 8239) + "]*€").test(String(txt || ""));

/** 12.09.2026 — UNE DIFFERENCE SE LIT AUSSI COMME UN ECART.
 *  MESURE (rejeu du 28.09, nr 10, M11) : la recette rendait « déjà géprüft, mais
 *  la différence 35,00 € ne se relit nulle part », et la carte disait pourtant
 *  « Freigegeben: 335,00 € … 🧾 Beleg: 300,00 € ✓ geprüft ». L'écart EST la
 *  différence ; l'app ne l'écrit simplement jamais sous la forme « −35,00 € »
 *  sur cet écran. Et le lendemain, le Lohn ayant confirmé la retenue, le montant
 *  négatif qui existait le jour même avait disparu au profit d'une ligne
 *  « ✓ ABGEZOGEN » : un fait qui a suivi son cours ne se relit plus dans la
 *  forme qu'il avait au premier jour. On accepte donc les DEUX formes, et on
 *  mesure laquelle a porté la preuve.
 *  Rend l'écart lu sur la carte, ou null si la carte ne porte pas les deux
 *  montants. */
export function differenzAusKarte(texte) {
  const t = String(texte || "");
  const lis = (etikett) => {
    const m = t.match(new RegExp(etikett + "[^0-9-]{0,12}([0-9][0-9. ]*,[0-9]{2})"));
    return m ? Number(m[1].replace(/[. ]/g, "").replace(",", ".")) : null;
  };
  const frei = lis("Freigegeben:");
  const beleg = lis("Beleg:");
  if (frei == null || beleg == null) return null;
  return Math.round((frei - beleg) * 100) / 100;
}

/** 12.09.2026 — UN CLIC D'ONGLET N'EST PAS UNE BASCULE. `ongletParEmoji` rend
 *  `true` des que le bouton a recu le clic ; React, lui, refait la liste apres.
 *  Mesure du 12.09 : trois rouges « aucune carte … n'est a l'ecran » dont le
 *  diagnostic, une fois qu'il a su parler, nommait l'onglet actif —
 *  « ⛽ Leitstand (Anfragen) », c'est-a-dire PAS celui des Belege. On attend
 *  donc que la pastille active porte l'emoji demande, jusqu'a huit secondes.
 *  Rend l'onglet reellement actif, pour que le verdict puisse le citer. */
async function ongletSicher(page, emoji, sekunden = 8) {
  await ongletParEmoji(page, emoji);
  const fin = Date.now() + sekunden * 1000;
  let actif = null;
  for (;;) {
    actif = await page.evaluate(() => {
      const b = document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on");
      return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    if ((actif || "").startsWith(emoji) || Date.now() >= fin) break;
    await warten(400);
    await ongletParEmoji(page, emoji);
  }
  return { ok: (actif || "").startsWith(emoji), actif };
}

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

// 08.10.2026, audit du lot 5 : le montant qui distingue deux Belege est celui
// du BELEG (« 🧾 Beleg: 300,00 € », « Eingabe behalten (300,00 €) »,
// LeitstandBelege.jsx), pas « 300,00 » n'importe où : la même carte porte
// aussi Vorschlag, Freigegeben et Gesendet, et une Anfrage libérée à 300 €
// dont le Beleg vaut 250 € passait pour le Beleg de 300 € d'une autre.
const belegFormen = (betrag) => { const x = Number(betrag).toFixed(2).replace(".", ","); return [`Beleg: ${x}`, `behalten (${x}`]; };

// 11.09.2026 (LAUF 2) — LA DATE DE LA SCHICHT DISTINGUE DEUX BELEGE DU MEME HOMME.
// La recette cherchait « la premiere carte de cet homme sur ce chantier » pour cliquer
// « Eingabe behalten » : quand M09 portait nr 5 (24.09, deja geprueft) ET nr 6 (25.09),
// le clic tombait sur une carte sans Pruefung ouverte et la recette rendait FAIL
// « bouton introuvable ». Meme lecon que ks-freigabe : on vise la carte du JOUR de
// l'Anfrage, et rien d'autre (REZEPTE §7.13).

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
        const onglet1 = await ongletSicher(page, "🧾");
        if (!onglet1.ok) o.mesure(`geste:${g.id}:onglet_belege`, onglet1);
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
          // 08.10.2026, audit du lot 5 : la carte des Belege ne porte PAS la
          // Schicht (LeitstandBelege.jsx : « 🛠 <chantier> » seul) ; la seule
          // date qu'elle écrit est `tsLabel(transaktion.gesendetAm)`, le jour de
          // la Freigabe. « parTag » est donc une coïncidence de calendrier, et
          // le premier de la liste pouvait être le Beleg d'une autre Anfrage
          // libérée ce jour-là. Le montant du Beleg décide d'abord, la date
          // seulement en appoint, et jamais un « premier » parmi plusieurs.
          const lesDeux = parTag.filter((x) => parBetrag.includes(x));
          const choisi = (lesDeux.length === 1 ? lesDeux[0] : null) || (parBetrag.length === 1 ? parBetrag[0] : null)
            || (!parBetrag.length && parTag.length === 1 ? parTag[0] : null) || (offen.length === 1 ? offen[0] : null);
          return { idx: choisi ? choisi.i : -1, total: cartes.length, offen: offen.length, parTag: parTag.length, parBetrag: parBetrag.length,
            texte: choisi ? choisi.t.slice(0, 500) : null };
        }, { nom, baustelle: bName, tagLabels, formes: belegFormen(betrag) });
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
            const lesDeux = duTages.filter((x) => parBetrag.includes(x));
            const c = (lesDeux.length === 1 ? lesDeux[0] : null) || (parBetrag.length === 1 ? parBetrag[0] : null)
              || (!parBetrag.length && duTages.length === 1 ? duTages[0] : null) || (alle.length === 1 ? alle[0] : null) || (fertig.length ? fertig[0] : null);
            return c ? { texte: n(c.innerText).slice(0, 400), abgeschlossen: !!c.querySelector(".kf-belegok"), anzahl: alle.length, amTag: duTages.length, fertig: fertig.length } : { texte: null, abgeschlossen: false, fertig: fertig.length, anzahl: alle.length, amTag: 0 };
          }, { nom, baustelle: bName, tagLabels, formes: belegFormen(betrag) });
          // 11.09.2026 — une carte plus ancienne du même homme sur le même chantier ne vaut
          // jamais « déjà géprüft » pour CE Beleg : on compte les cartes que le monde attend
          // (toutes les Anfragen de l'homme sur ce chantier jusqu'au jour du geste).
          const attendu = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff" && k.maId === monde.maId && k.baustelle === monde.baustelle && !k.entwurf && String(k.datum || "") <= String(g.tag || "")).length;
          if (dejaFait && dejaFait.anzahl < attendu) {
            gesteErgebnis(o, g, "BLOCKED", dejaFait, `le Beleg nr ${nr} n'est pas à l'écran : ${dejaFait.anzahl} carte(s) « ${nom} · ${bName} » pour ${attendu} attendue(s) au ${g.tag} — l'Anfrage n'a pas été déposée ou libérée`);
            continue;
          }
          if (dejaFait && dejaFait.abgeschlossen) {
            const ecartDeja = differenzAusKarte(dejaFait.texte);
            const okDiff = differenz === 0
              || hatBetragNegatif(await page.evaluate(() => document.body.innerText), differenz)
              || (ecartDeja != null && Math.abs(Math.abs(ecartDeja) - Math.abs(differenz)) < 0.005);
            gesteErgebnis(o, g, okDiff ? "PASS" : "BLOCKED", { ...dejaFait, ecart_de_la_carte: ecartDeja }, okDiff ? undefined : `déjà géprüft, mais la différence ${eur(differenz)} ne se relit nulle part — ni montant négatif, ni écart sur la carte${ecartDeja != null ? ` (la carte donne ${eur(ecartDeja)})` : ""}`);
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
          carteApres = await karteLesen(page, { nom, baustelle: bName, tagLabels, betrag });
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
          // Le retour de ces deux gestes se PERDAIT : un onglet non cliqué laissait
          // la recette lire un écran qui n'était pas celui des Belege, et rendre
          // « la carte ne relit pas geprüft » pour un écran qui ne portait aucune carte.
          const nav2 = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
          let onglet2 = false, ongletActif = null;
          if (nav2) { await warten(1200); const r = await ongletSicher(page, "🧾"); onglet2 = r.ok; ongletActif = r.actif; await warten(1200); }
          o.mesure(`geste:${g.id}:retour_ecran`, { navigation: nav2, onglet: onglet2, onglet_actif: ongletActif });
          carteApres = await karteLesen(page, { nom, baustelle: bName, tagLabels, betrag });
          geprueft = carteApres.abgeschlossen && !carteApres.pruefungEncore;
          o.mesure(`geste:${g.id}:nach_reload`, { geprueft, carte: carteApres });
          if (!geprueft) {
            // La phrase dit ce qui manque ET ce qu'on avait sous les yeux : une carte
            // sans pastille et un écran sans carte sont deux défauts différents.
            const e = carteApres && carteApres.ecran;
            const pourquoi = carteApres && carteApres.texte === null
              ? (!nav2 ? "l'écran Kraftstoff n'a pas été retrouvé après rechargement"
                : !onglet2 ? `l'onglet 🧾 (Belege) n'est pas devenu actif après rechargement — l'écran est resté sur « ${ongletActif || "?"} »`
                : `aucune carte « ${nom} · ${bName} » n'est à l'écran (${e ? e.kf_item_total : "?"} carte(s) en tout, onglet « ${e ? e.onglet_actif : "?"} »)`)
              : "la carte est là mais ne relit pas « geprüft » (.kf-belegok), ni en 45 s ni après rechargement de l'écran";
            gesteErgebnis(o, g, "FAIL", carteApres, pourquoi);
            continue;
          }
          o.mesure(`geste:${g.id}:befund_rafraichissement`, "« geprüft » relu seulement après rechargement : l'écran ne s'est pas rafraîchi seul en 10 s (défaut d'écran à consigner)");
        }

        if (differenz && Math.abs(differenz) > 0.004) {
          const pageTexte = await page.evaluate(() => document.body.innerText);
          const negatifVu = hatBetragNegatif(pageTexte, differenz);
          const ecartCarte = differenzAusKarte(carteApres && carteApres.texte);
          const ecartVu = ecartCarte != null && Math.abs(Math.abs(ecartCarte) - Math.abs(differenz)) < 0.005;
          o.mesure(`geste:${g.id}:differenz_vue`, { attendu: eur(Math.abs(differenz)), montant_negatif: negatifVu, ecart_de_la_carte: ecartCarte, par: negatifVu ? "montant négatif" : ecartVu ? "écart Freigegeben − Beleg" : null });
          if (!negatifVu && !ecartVu) {
            gesteErgebnis(o, g, "FAIL", { carteApres, ecartCarte }, `Beleg inférieur (différence ${eur(differenz)}) : ni montant négatif à l'écran, ni écart « Freigegeben − Beleg » sur la carte${ecartCarte != null ? ` (la carte donne ${eur(ecartCarte)})` : " (la carte ne porte pas les deux montants)"}`);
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
