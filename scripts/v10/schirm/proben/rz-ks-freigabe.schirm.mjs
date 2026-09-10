// ============================================================
//  VT2609 · KRAFTSTOFF — la Freigabe du Leitstand (famille ks-freigabe,
//  profil kraftstoff). LeitstandAnfragen.jsx : la carte porte DEUX montants
//  (Vorschlag de l'app, Freigegeben éditable) — on pose ici le montant du
//  MONDE (params.betrag), jamais la proposition de l'app.
//
//  L'Anfrage se retrouve par (Mitarbeiter, Baustelle) — jamais un nr recopié
//  à l'écran (celui-ci n'existe que dans le monde, datensatz.json). Comme la
//  recette du Mitarbeiter, celle-ci évite tout libellé traduit susceptible
//  de varier avec la langue du compte kraftstoff (onglets visés par leur
//  EMOJI, boutons par leur classe — bst-ok/bst-nein, jamais « Annehmen »).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

/** Session connectée (rôle kraftstoff : coquille side-nav) — sans forcer un
 *  rôle « Administrator » que ce compte dédié ne porte pas. */
async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}

/** Le premier onglet du Leitstand dont le libellé commence par l'EMOJI donné
 *  (jamais son mot traduit). */
const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".kf-lt .seg2.wide button, .seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

/** La carte `.kf-item` de l'écran Anfragen qui porte le nom ET la Baustelle.
 *  L'INDEX N'EST JAMAIS MIS EN CACHE D'UN APPEL À L'AUTRE : `leitstandSortiert`
 *  (logic.js) range les Anfragen « eingereicht » en tête — dès qu'UNE carte
 *  bascule en « angenommen » pendant qu'on traite les six du jour, TOUTES les
 *  cartes qui suivent glissent d'un rang. On retrouve donc la carte par son
 *  CONTENU (nom + Baustelle) à CHAQUE geste sur elle, jamais par un index gardé. */
const carteAnfrage = (page, nom, baustelle) => page.evaluate(({ nom, baustelle }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".kf-item")];
  const idx = cartes.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(baustelle));
  return { idx, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 600) : null, total: cartes.length };
}, { nom, baustelle });

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

export const probe = {
  nom: "rz-ks-freigabe",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-freigabe (Drehbuch, profil kraftstoff) — LeitstandAnfragen.jsx",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) return;
    let surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
      || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
    o.ok(surEcran, "écran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);

    for (const g of gestenLesen()) {
      const { nr, betrag } = g.params || {};
      const monde = anfrageDuMonde(nr);
      if (!monde) { gesteErgebnis(o, g, "BLOCKED", null, `nr ${nr} absent de datensatz.json kosten[quelle=kraftstoff]`); continue; }
      const nom = maName(monde.maId), bName = baustelleName(monde.baustelle);
      try {
        await ongletParEmoji(page, "⛽");
        await warten(1000);
        const av = await carteAnfrage(page, nom, bName);
        if (av.idx < 0) { gesteErgebnis(o, g, "BLOCKED", av, `aucune carte « ${nom} · ${bName} » dans l'onglet Anfragen (${av.total} carte(s) au total) — l'Anfrage n'a pas été déposée, ou déjà traitée`); continue; }

        const accepte = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
          const b = c && c.querySelector(".bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName });
        if (!accepte) {
          // Déjà tranchée (un essai précédent, ou une Anfrage qui a depuis
          // avancé jusqu'au Beleg/Prüfung — kf-chip GRIS « abgeschlossen »,
          // plus vert du tout) : ce n'est un défaut que si le montant ne
          // correspond PAS au monde — sinon l'écran relit exactement le fait
          // qu'on cherchait à poser. « Freigegeben » reste affiché tant que
          // betragFreigegeben est posé, quel que soit le statut qui a suivi
          // (AnfrageKarte.jsx, .kf-lt-b.frei) — c'est CE fait-là qu'on vérifie,
          // jamais un mot de statut traduit.
          const dejaAcceptee = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            return !!(c && !c.querySelector(".bst-ok") && !c.querySelector(".bst-nein"));
          }, { nom, baustelle: bName });
          if (dejaAcceptee && hatBetrag(av.texte, betrag)) {
            gesteErgebnis(o, g, "PASS", { carte: av.texte, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}`, deja_traitee: true });
          } else {
            gesteErgebnis(o, g, "BLOCKED", av, `pas de bouton d'acceptation sur la carte « ${nom} · ${bName} », et son texte ne relit pas ${eur(betrag)} avec le statut « angenommen » — l'Anfrage n'est peut-être plus « eingereicht » sans avoir le bon montant`);
          }
          continue;
        }
        await warten(500);

        // Le montant FREIGEGEBEN est celui du MONDE, jamais le Vorschlag de l'app.
        // Le champ .kf-betrag vit dans .kf-lt-betraege (toujours visible tant que
        // « offen »), la Notiz Pflicht dans .kf-lt-form (n'apparaît qu'une fois
        // modus === "annehmen") — deux conteneurs distincts sur la même carte.
        // La carte se retrouve à CHAQUE étape par son contenu, jamais un index
        // gardé (leitstandSortiert la déplace dès qu'une autre bascule).
        const betragPose = await page.evaluate(({ nom, baustelle, betrag }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
          const champ = c && c.querySelector("input.kf-betrag");
          const notiz = c && c.querySelector(".kf-lt-form textarea");
          if (!champ || !notiz) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setter.call(champ, String(betrag));
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          const setterTa = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
          setterTa.call(notiz, "Freigegeben gemäß Fahrtantrag (VT2609).");
          notiz.dispatchEvent(new Event("input", { bubbles: true }));
          notiz.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { nom, baustelle: bName, betrag });
        if (!betragPose) { gesteErgebnis(o, g, "FAIL", av, "le formulaire de Freigabe (montant + notiz) ne s'est pas ouvert sur la carte"); continue; }
        await warten(400);

        const envoye = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
          const b = c && c.querySelector(".kf-lt-form .bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName });
        if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "le bouton « Annehmen & senden » est introuvable dans le formulaire"); continue; }
        await warten(900);

        // La question de la maison (Bestaetigen.jsx) — un seul .btn-prim dans .m-actions.
        const confirme = await page.evaluate(() => {
          const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
          if (!b || b.disabled) return false;
          b.click(); return true;
        });
        if (!confirme) { gesteErgebnis(o, g, "FAIL", null, "la boîte de confirmation (Bestaetigen.jsx) ne s'est pas ouverte, ou son bouton est désactivé"); continue; }

        // PASS : la carte relit FREIGEGEBEN avec le montant du monde — le
        // magasin écrit puis l'écran se recharge (invalidateQueries) : on
        // attend le fait (et on la retrouve par son contenu, la liste s'étant
        // peut-être triée à nouveau), on ne le suppose pas après un délai fixe.
        let apres = null;
        for (let i = 0; i < 20; i++) {
          await warten(500);
          apres = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            return c ? n(c.innerText).slice(0, 600) : null;
          }, { nom, baustelle: bName });
          if (apres && hatBetrag(apres, betrag)) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, apres);
        if (!apres || !hatBetrag(apres, betrag)) {
          gesteErgebnis(o, g, "FAIL", { apres }, `la carte ne relit pas ${eur(betrag)} après la Freigabe (10 s accordées)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { carte: apres, montant_freigegeben: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom} · Baustelle=${bName}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
