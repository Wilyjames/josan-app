// ============================================================
//  VT2609 · KRAFTSTOFF — la Prüfung du Beleg (famille ks-beleg, profil
//  kraftstoff). LeitstandBelege.jsx#BelegPruefung, onglet « Belege & Konten » :
//  la saisie du Mitarbeiter fait foi (« Eingabe behalten ») — l'OCR n'est
//  qu'un Vorschlag, jamais appliqué seul. Differenz 0 → ABGESCHLOSSEN direct ;
//  Beleg inférieur → la différence se lit au compte du Mitarbeiter (Salden).
// ============================================================
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";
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
      try {
        await ongletParEmoji(page, "🧾");
        await warten(1200);

        const av = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item")];
          const idx = cartes.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(baustelle) && !!c.querySelector(".kf-pruef"));
          return { idx, total: cartes.length, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 500) : null };
        }, { nom, baustelle: bName });
        if (av.idx < 0) {
          // Peut-être déjà géprüft (essai précédent) : on le dit sans fabriquer un vert.
          const dejaFait = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            return c ? { texte: n(c.innerText).slice(0, 400), abgeschlossen: !!c.querySelector(".kf-belegok") } : null;
          }, { nom, baustelle: bName });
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
        const retenu = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
          const b = c && c.querySelector(".kf-pruef .bst-ok");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName });
        if (!retenu) { gesteErgebnis(o, g, "FAIL", av, "le bouton « Eingabe behalten » (.kf-pruef .bst-ok) est introuvable"); continue; }

        // PASS : la carte relit « geprüft » (.kf-belegok remplace .kf-pruef) et,
        // si la différence n'est pas nulle, le compte du Mitarbeiter la porte.
        let carteApres = null, geprueft = false;
        for (let i = 0; i < 20; i++) {
          await warten(500);
          carteApres = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            return c ? { texte: n(c.innerText).slice(0, 500), abgeschlossen: !!c.querySelector(".kf-belegok"), pruefungEncore: !!c.querySelector(".kf-pruef") } : { texte: null, abgeschlossen: false, pruefungEncore: false };
          }, { nom, baustelle: bName });
          geprueft = carteApres.abgeschlossen && !carteApres.pruefungEncore;
          if (geprueft) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, carteApres);
        if (!geprueft) { gesteErgebnis(o, g, "FAIL", carteApres, "la carte ne relit pas « geprüft » (.kf-belegok) 10 s après « Eingabe behalten »"); continue; }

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
