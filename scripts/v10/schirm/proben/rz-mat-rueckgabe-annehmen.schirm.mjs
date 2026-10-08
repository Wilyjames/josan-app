// ============================================================
//  VT2609 · RECETTE « ma-rueckgabe » (second pas) — le Material accepte la
//  Rückgabe soumise par le Mitarbeiter : intacte → retour au stock ;
//  defekt → Schaden, la valeur est détruite (bestand.js `verlustBuchen`
//  n'est PAS appelé ici — c'est `rueckgabeEntscheiden`, la même porte pour
//  les deux issues : c'est `r.zustand`, posé par le Mitarbeiter, qui décide).
//
//  Joué sous le profil material. Écran : MaterialVerfolgung.jsx, onglet
//  « ✅ Prüfung » — une carte par Rückgabe en attente, avec sa photo ; les
//  boutons « ✓ Freigeben » / « × Ablehnen » restent désactivés tant que la
//  photo n'a pas fini de charger (`gepruefteUploads`). Après décision, la
//  carte migre vers « 🕓 Zuletzt entschieden » avec un chip « freigegeben ».
//
//  Params par geste (identiques à ceux de rz-ma-rueckgabe, même ligne du
//  Drehbuch) : { maId, menge, artikel, baustelle, defekt }.
//
//  JOSAN_V10_ESSAI_ANNULER=1 (réservé à la mise au point, JAMAIS en
//  campagne réelle) : reprend IMMÉDIATEMENT la freigabe par « ↩ Entscheidung
//  ändern » — la seule porte qui démente proprement une Rückgabe acceptée
//  (repository.js `rueckgabeNeuEntscheiden` : le mouvement de retour est
//  retiré, le Mitarbeiter reste chargé du matériel, comme avant l'essai).
// ============================================================
import { gestenLesen, gesteErgebnis, feld, klick, texte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const ESSAI_ANNULER = process.env.JOSAN_V10_ESSAI_ANNULER === "1";

async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** La carte « en attente de Prüfung » de ce geste précis — désambiguïsée
 *  par le Zustand (intact/defekt), au cas où le même Mitarbeiter aurait deux
 *  Rückgaben du même article/de la même Baustelle en même temps (l'essai en
 *  pose deux : une intacte, une defekt). Rend l'état du bouton « Freigeben »
 *  (absent / désactivé / actif), jamais un clic à l'aveugle. */
// 08.10.2026, audit du LAUF 3 (lot 6). La carte se reconnaissait par
// sous-chaînes du texte entier, sans la MENGE : deux Rückgaben du même homme,
// du même article et du même chantier (2 et 1 pièces) se confondaient. Elle
// se lit désormais par ses champs (MaterialVerfolgung.jsx, carte de Prüfung) :
// titre `.kf-item-t` (« 📦 <article> »), Menge = premier `<b>` de
// `.kf-item-z`, homme « 👤 », chantier « 🚧 », et le Zustand dans le premier
// `<b>` de `.mat-pruef-details` (comparé sans casse : `tt()` peut le
// capitaliser). On rend aussi le NOMBRE de cartes qui répondent, pour
// prouver après le clic que la sienne a quitté la file.
// Une seule lecture pour l'état et pour le clic (`klicken`), afin que les deux
// visent la même carte.
async function pruefKarten(page, { artikel, maNameStr, bsName, defekt, menge }, klicken = false) {
  return page.evaluate(({ a, klicken }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const passt = (k) => {
      const titel = nu((k.querySelector(".kf-item-t") || {}).textContent);
      const z = [...k.querySelectorAll(".kf-item-z span")].map((s) => nu(s.textContent));
      const m = nu((k.querySelector(".kf-item-z b") || {}).textContent);
      const zustand = nu((k.querySelector(".mat-pruef-details b") || {}).textContent).toLowerCase();
      return titel.includes(a.artikel) && m === String(a.menge)
        && z.some((s) => s.startsWith("👤") && s.includes(a.maNameStr))
        && z.some((s) => s.startsWith("🚧") && s.includes(a.bsName))
        && zustand.includes(a.zustandTxt);
    };
    const cartes = [...document.querySelectorAll(".mat-pruef-grid article")].filter(passt);
    const carte = cartes[0];
    if (!carte) return { trouvee: false, anzahl: 0, geklickt: false };
    const btn = [...carte.querySelectorAll("button")].find((b) => /Freigeben/.test(b.innerText || ""));
    const actif = !!btn && !btn.disabled;
    if (klicken && actif) { btn.scrollIntoView({ block: "center" }); btn.click(); }
    return { trouvee: true, anzahl: cartes.length, bouton: !!btn, actif, geklickt: !!(klicken && actif), texte: nu(carte.innerText).slice(0, 400) };
  }, { a: { artikel, maNameStr, bsName, menge, zustandTxt: defekt ? "defekt" : "einsatzbereit" }, klicken });
}
const pruefKarteEtat = (page, a) => pruefKarten(page, a, false);
const pruefKarteFreigeben = async (page, a) => (await pruefKarten(page, a, true)).geklickt;

// ------------------------------------------------------------------
//  10.09.2026 — TROUVÉ EN METTANT AU POINT L'ESSAI (JOSAN_V10_ESSAI_ANNULER).
//
//  « Zuletzt entschieden » ne montre PAS le Zustand (intact/defekt) sur sa
//  carte (kf-item-z : menge, maName, baustelle, pruefer — jamais r.zustand).
//  Quand DEUX Rückgaben du MÊME article/de la MÊME Baustelle/du MÊME
//  Mitarbeiter sont décidées coup sur coup dans la même session (l'essai en
//  pose deux : intacte puis defekt), leurs cartes sont TEXTUELLEMENT
//  IDENTIQUES — seul le CHIP (freigegeben/abgelehnt) les distingue à
//  l'instant où on regarde. Lire « le premier item de la liste » (comme le
//  ferait un oeil pressé) attrape alors, une fois sur deux, la décision
//  D'AVANT — ici celle que l'essai précédent venait de reprendre en
//  « abgelehnt » une seconde plus tôt — jamais celle qu'on vient de poser.
//  On cherche donc la carte par SON CHIP ATTENDU, jamais par sa position.
// ------------------------------------------------------------------
async function decisionLire(page, { artikel, maNameStr, bsName, chip }) {
  return page.evaluate(({ artikel, maNameStr, bsName, chip }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const el = items.find((it) => {
      const t = nu(it.innerText);
      const c = it.querySelector(".kf-chip");
      return t.includes(artikel) && t.includes(maNameStr) && t.includes(bsName)
        && (!chip || (c && nu(c.innerText).toLowerCase() === chip));
    });
    if (!el) return null;
    const c = el.querySelector(".kf-chip");
    return { texte: nu(el.innerText).slice(0, 400), chip: c ? nu(c.innerText).toLowerCase() : null };
  }, { artikel, maNameStr, bsName, chip: chip || null });
}

/** Clique « Entscheidung ändern » DE LA carte au chip demandé (jamais le
 *  premier bouton venu — voir le trouvé ci-dessus). */
async function entscheidungAendernKlick(page, { artikel, maNameStr, bsName, chip }) {
  return page.evaluate(({ artikel, maNameStr, bsName, chip }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const el = items.find((it) => {
      const t = nu(it.innerText);
      const c = it.querySelector(".kf-chip");
      return t.includes(artikel) && t.includes(maNameStr) && t.includes(bsName)
        && c && nu(c.innerText).toLowerCase() === chip;
    });
    const btn = el && [...el.querySelectorAll("button")].find((b) => /Entscheidung ändern/.test(b.innerText || ""));
    if (!btn) return false;
    btn.click();
    return true;
  }, { artikel, maNameStr, bsName, chip });
}

export const probe = {
  nom: "rz-mat-rueckgabe-annehmen",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-rueckgabe, second pas (Drehbuch, profil material) — le Material accepte la Rückgabe en Prüfung",
  joue: async (page, o) => {
    // 12.09.2026 — SORTIR MUET LAISSAIT LE GESTE « SANS VERDICT ». Le joueur
    // de campagne l'inscrivait alors « OHNE, la recette n'a pas rendu de
    // verdict », ce qui est vrai mais ne dit pas POURQUOI. Le motif est
    // pourtant connu ici : la porte d'entree n'a pas rendu la main.
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const gestes = gestenLesen();
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint — ${nav.grund}`);
      return;
    }
    await warten(1200);
    const onPruefung = await tabKlick(page, "Prüfung");
    o.ok(onPruefung, "onglet « Prüfung » ouvert");
    if (!onPruefung) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Prüfung » introuvable sur l'écran Material-QR");
      return;
    }
    await warten(900);

    for (const g of gestes) {
      const { menge, artikel, baustelle, maId, defekt } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle || !maId) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const maNameStr = maName(maId);

        // attendre que la photo ait fini de charger (le bouton reste
        // désactivé tant que gepruefteUploads ne porte pas l'id, 15 s max).
        let etat = null;
        for (let i = 0; i < 30; i++) {
          etat = await pruefKarteEtat(page, { artikel, maNameStr, bsName, defekt, menge });
          if (etat.trouvee && etat.actif) break;
          await warten(500);
        }
        if (!etat || !etat.trouvee) {
          gesteErgebnis(o, g, "BLOCKED", null,
            `aucune Rückgabe en Prüfung pour ${artikel} · ${maNameStr} · ${bsName} · ${defekt ? "defekt" : "einsatzbereit"} (rz-ma-rueckgabe a-t-il été joué avant ce geste ?)`);
          continue;
        }
        if (!etat.actif) {
          gesteErgebnis(o, g, "BLOCKED", etat.texte, "bouton « Freigeben » resté désactivé — la photo n'a pas fini de charger après 15 s");
          continue;
        }

        const enAttenteAvant = etat.anzahl;
        const ok = await pruefKarteFreigeben(page, { artikel, maNameStr, bsName, defekt, menge });
        if (!ok) throw new Error("le clic sur « Freigeben » a échoué malgré un bouton lu actif");

        // Relecture PAR CHIP ATTENDU, jamais « le premier item de la liste »
        // (voir le trouvé en tête de fichier) — et en scrutant, la même
        // doctrine que rz-ma-rueckgabe pour la même famille de lenteur.
        // ============================================================
        //  13.09.2026 — CINQ SECONDES, ET UN VERDICT QUI NE DIT RIEN.
        //  Deux pas du 06.10 rendaient « ne relit pas la freigabe attendue »
        //  avec `lu: null` : ni ce que la section portait, ni si la carte
        //  etait restee en attente. Or le clic avait REUSSI (une exception
        //  serait partie sinon) : seule la migration vers « Zuletzt
        //  entschieden » n'etait pas encore faite. La meme famille de lenteur
        //  que partout ailleurs ce jour-la — et la meme correction : attendre
        //  le FAIT jusqu'a 30 s, puis RAPPORTER l'ecran tel qu'il est.
        // ============================================================
        // 08.10.2026, audit lot 6 : une carte « freigegeben » du même
        // article, du même homme et du même chantier, décidée un jour plus
        // tôt, rendait PASS à 0 s, avant même que le clic n'ait rien écrit.
        // La preuve demande désormais DEUX faits : la carte de ce geste a
        // QUITTÉ la file de Prüfung (une de moins qu'avant le clic), et une
        // décision « freigegeben » se relit dans « Zuletzt entschieden ».
        let decide = null, enAttenteApres = null;
        for (let i = 0; i < 60; i++) {
          enAttenteApres = (await pruefKarteEtat(page, { artikel, maNameStr, bsName, defekt, menge })).anzahl;
          decide = enAttenteApres < enAttenteAvant
            ? await decisionLire(page, { artikel, maNameStr, bsName, chip: "freigegeben" }) : null;
          if (decide) break;
          await warten(500);
        }
        if (decide) decide = { ...decide, en_attente_avant: enAttenteAvant, en_attente_apres: enAttenteApres };
        const passe = !!decide;
        let ecran = null;
        if (!passe) {
          ecran = await page.evaluate(() => {
            const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
            const sections = [...document.querySelectorAll("section.sec")].map((x) => ({
              titre: n((x.querySelector(".sec-t") || {}).innerText),
              cartes: [...x.querySelectorAll(".kf-item")].map((c) => n(c.innerText).slice(0, 120)),
            }));
            return { sections, onglet: n((document.querySelector(".seg2 button.on") || {}).innerText) || null };
          }).catch(() => null);
        }
        gesteErgebnis(o, g, passe ? "PASS" : "FAIL", decide || { ecran },
          passe ? "" : `« Zuletzt entschieden » ne relit pas la freigabe attendue pour ${artikel} · ${maNameStr} · ${bsName}`
            + (ecran ? ` — onglet « ${ecran.onglet || "?"} », sections lues : ${ecran.sections.map((x) => x.titre + " (" + x.cartes.length + ")").join(" | ") || "aucune"}` : ""));

        if (ESSAI_ANNULER && passe) {
          const okAendern = await entscheidungAendernKlick(page, { artikel, maNameStr, bsName, chip: "freigegeben" });
          if (okAendern) {
            await warten(600);
            await feld(page, "Grund", "VT2609 essai · reprise immédiate pour ne pas garder ce mouvement dans le monde de répétition");
            await warten(200);
            await klick(page, "Entscheidung ändern");
            let apres = null;
            for (let i = 0; i < 10; i++) {
              apres = await decisionLire(page, { artikel, maNameStr, bsName, chip: "abgelehnt" });
              if (apres) break;
              await warten(500);
            }
            o.ok(!!apres, `essai repris : « Entscheidung ändern » relit « abgelehnt » pour ${artikel} · ${maNameStr} · ${bsName} — le Mitarbeiter reste chargé du matériel, comme avant l'essai`);
          } else {
            o.ok(false, "essai : bouton « ↺ Entscheidung ändern » introuvable — la freigabe de l'essai reste actée");
          }
        }

        await warten(600);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await warten(400);
      }
    }
  },
};
