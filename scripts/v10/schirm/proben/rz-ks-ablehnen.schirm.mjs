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

const ongletParEmoji = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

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
      try {
        await ongletParEmoji(page, "⛽");
        await warten(1000);

        const av = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item")];
          const idx = cartes.findIndex((c) => n(c.innerText).includes(nom) && n(c.innerText).includes(baustelle) && !!c.querySelector(".bst-nein"));
          return { idx, total: cartes.length, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 400) : null };
        }, { nom, baustelle: bName });
        if (av.idx < 0) {
          // Déjà abgelehnt (essai précédent) ? On le dit — jamais un second refus.
          // Deux cartes peuvent partager (nom, Baustelle) — on cherche CELLE qui
          // porte le motif, jamais « la première qui porte le nom ».
          const dejaAbgelehnt = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const c = cartes.find((x) => x.querySelector(".kf-abl")) || cartes[0];
            return c ? { texte: n(c.innerText).slice(0, 400), rouge: !!c.querySelector(".kf-chip.rot") && !!c.querySelector(".kf-abl") } : null;
          }, { nom, baustelle: bName });
          if (dejaAbgelehnt && dejaAbgelehnt.rouge && dejaAbgelehnt.texte.includes((grund || "").slice(0, 20))) {
            gesteErgebnis(o, g, "PASS", dejaAbgelehnt);
          } else {
            gesteErgebnis(o, g, "BLOCKED", av, `aucune carte « ${nom} · ${bName} » encore « eingereicht » (bouton ✕ absent) — l'Anfrage n'a peut-être pas été déposée, ou déjà tranchée`);
          }
          continue;
        }

        // Deux Anfragen du même Mitarbeiter et de la même Baustelle peuvent
        // coexister (un essai à côté de l'Anfrage réelle, déjà tranchée) : à
        // chaque étape, on cible la carte qui porte ENCORE .bst-nein / le
        // formulaire ouvert — jamais « la première qui porte le nom ».
        const ouvre = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle) && !!x.querySelector(".bst-nein"));
          const b = c && c.querySelector(".bst-nein");
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName });
        if (!ouvre) { gesteErgebnis(o, g, "FAIL", av, "le bouton « ✕ Ablehnen » (.bst-nein) est introuvable"); continue; }
        await warten(500);

        // Le motif Pflicht — dans le formulaire .kf-lt-form ouvert par le ✕.
        const motifPose = await page.evaluate(({ nom, baustelle, grund }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle) && !!x.querySelector(".kf-lt-form"));
          const champ = c && c.querySelector(".kf-lt-form textarea");
          if (!champ) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
          setter.call(champ, String(grund));
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { nom, baustelle: bName, grund });
        if (!motifPose) { gesteErgebnis(o, g, "FAIL", av, "le champ du motif (.kf-lt-form textarea) ne s'est pas ouvert"); continue; }
        await warten(400);

        // « ✕ Ablehnen » du formulaire — classe « solid », distincte du bouton
        // initial (même .bst-nein, mais À L'INTÉRIEUR de .kf-lt-form).
        const envoye = await page.evaluate(({ nom, baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle) && !!x.querySelector(".kf-lt-form"));
          const b = c && c.querySelector(".kf-lt-form .bst-nein");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { nom, baustelle: bName });
        if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "le bouton « ✕ Ablehnen » du formulaire est introuvable ou désactivé (motif vide ?)"); continue; }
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
