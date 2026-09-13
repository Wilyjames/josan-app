// ============================================================
//  VT2609 · NETTOYAGE rz-ks-m11-putzen — profil kraftstoff.
//
//  13.09.2026. CETTE SONDE ECRIT : elle REFUSE des demandes d'argent.
//  Decision du pupitre du 13.09 (« nettoyer et rejouer sur le 04.10 »).
//
//  CE QU'ELLE REFUSE, ET RIEN D'AUTRE. Les cartes « M11 Sarah Collins ·
//  VT2609-B03 Karlsruhe » qui sont ENCORE OUVERTES (elles offrent « ✕
//  Ablehnen ») ET rattachees a la Schicht du 24.09.2026. Ce sont les deux
//  depots de l'Anfrage nr 12 : la recette du 05.10 n'a trouve aucune Schicht
//  ce jour-la — M11 est en Urlaub — et s'est rabattue sur la premiere du
//  chantier, celle du 24.09, DEJA VERGÜTET ; puis un rejeu du 12.09 a depose
//  la meme demande une seconde fois, la recette n'etant pas idempotente.
//
//  SA GARDE, et elle est double :
//   · une carte sans bouton de refus n'est pas touchee — les deux Anfragen
//     ABGESCHLOSSEN de M11 (nr 9 du 24.09, nr 10 du 26.09) sont conformes au
//     monde et doivent le rester ;
//   · une carte ouverte dont la Schicht n'est PAS celle du 24.09 n'est pas
//     touchee non plus. Si un jour une Anfrage legitime est ouverte, cette
//     sonde passera a cote d'elle sans rien faire, ce qui est le comportement
//     voulu : elle nettoie un residu nomme, elle ne fait pas le menage.
//
//  LA PORTE, LUE AVANT D'ETRE ACTIONNEE (LeitstandAnfragen.jsx l.131-156 et
//  l.387-396). Refuser demande QUATRE gestes, pas un :
//   ① « ✕ Ablehnen » (.bst-nein) n'agit pas : il ouvre un formulaire ;
//   ② le motif est OBLIGATOIRE et se saisit a l'ecran (textarea.inp.ta),
//     pas dans une boite — `tuAblehnen` refuse net si `grund` est vide ;
//   ③ « ✕ Ablehnen » plein (.bst-nein.solid) declenche `tuAblehnen` ;
//   ④ qui ouvre une DERNIERE question (`frage`, gefahr:true, « Ja, ablehnen »)
//     sans champ de saisie — on clique son bouton primaire.
//  Une garde de plus existe en amont : `dateiGeprueft`. Tant qu'un justificatif
//  joint n'a pas ete OUVERT, les deux boutons d'argent sont inactifs. Sur ces
//  Anfragen il n'y a pas de piece jointe, donc `alleDateien.every(...)` rend
//  vrai sur une liste vide ; on le VERIFIE quand meme en lisant `disabled`,
//  plutot que de le supposer.
//
//  Et l'on juge sur l'EFFET : la carte doit porter un statut refuse et perdre
//  ses boutons d'argent. Jamais sur le clic.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const NOM = "M11 Sarah Collins";
const CHANTIER = "VT2609-B03 Karlsruhe";
const SCHICHT_FAUSSE = "24/09/26";
const GRUND = "Doppelte Anfrage mit falscher Schicht-Zuordnung. Für den 05.10.2026 gibt es keine Schicht "
  + "(Urlaub), deshalb wurde die Anfrage irrtümlich der bereits vergüteten Schicht vom 24.09.2026 zugeordnet "
  + "und zweimal eingereicht. Sie wird mit der richtigen Schicht neu gestellt.";

async function ongletZu(page, emoji, sekunden = 10) {
  await page.evaluate((e) => {
    const b = [...document.querySelectorAll(".kf-lt .seg2.wide[role=tablist] button")]
      .find((x) => String(x.innerText || "").trim().startsWith(e));
    if (b) b.click();
  }, emoji);
  for (let i = 0; i < sekunden * 2; i++) {
    await warten(500);
    const actif = await page.evaluate(() => {
      const b = document.querySelector(".kf-lt .seg2.wide[role=tablist] button.on");
      return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    if (actif && actif.startsWith(emoji)) return { ok: true, actif };
  }
  return { ok: false };
}

/** Les cartes de cet homme sur ce chantier, avec ce qui décide du geste. */
const etatLire = (page) => page.evaluate(({ nom, chantier, fausse }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const toutes = [...document.querySelectorAll(".kf-item")];
  const miennes = toutes.filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier));
  return miennes.map((c, i) => {
    const refus = c.querySelector(".kf-lt-akt .bst-nein");
    const schicht = n((c.querySelector(".kf-item-g") || {}).innerText);
    return {
      i,
      chips: [...c.querySelectorAll(".kf-chip")].map((x) => n(x.innerText)),
      horodatage: n((c.querySelector(".kf-item-d") || {}).innerText) || null,
      schicht,
      ouverte: !!refus,
      refus_inactif: refus ? !!refus.disabled : null,
      sur_schicht_fausse: schicht.includes(fausse),
      cible: !!refus && schicht.includes(fausse),
    };
  });
}, { nom: NOM, chantier: CHANTIER, fausse: SCHICHT_FAUSSE });

/** ============================================================
 *  OUVRIR LE JUSTIFICATIF, PARCE QUE L'APP L'EXIGE AVANT TOUTE DECISION.
 *
 *  13.09.2026, mesure. Le premier lauf a refuse la carte du 24.09 sans
 *  difficulte, puis s'est heurte a la seconde : « ✕ Ablehnen » INACTIF. La
 *  cause n'est pas un defaut, c'est une garde de la maison — `dateiGeprueft`
 *  (LeitstandAnfragen.jsx l.72-77) exige que TOUTE piece jointe ait ete
 *  ouverte avant qu'une decision d'argent soit offerte : « Bitte zuerst den
 *  hochgeladenen Beleg öffnen ». La premiere carte n'avait pas de piece
 *  jointe (`every` sur une liste vide rend vrai), la seconde en a une.
 *
 *  On l'ouvre donc comme un humain : clic sur « 📎 », ce qui charge le fichier
 *  et appelle `onOpened` (DateiLink.jsx l.17-29) ; un SECOND clic sur le meme
 *  bouton referme l'apercu sans effacer la marque, pour ne pas laisser une
 *  vignette par-dessus les boutons du formulaire. Et l'on attend que la porte
 *  s'ouvre VRAIMENT — `disabled` retombe a faux — plutot que de compter sur un
 *  delai : `getFile` est asynchrone.
 *  ============================================================ */
async function belegOeffnen(page, idx, sekunden = 20) {
  const clic = await page.evaluate(({ nom, chantier, idx }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".kf-item")]
      .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
    if (!c) return { ok: false, grund: "carte introuvable" };
    const liens = [...c.querySelectorAll(".kf-datei button.linkbtn")];
    if (!liens.length) return { ok: false, grund: "aucune piece jointe sur cette carte" };
    liens.forEach((b) => { b.scrollIntoView({ block: "center" }); b.click(); });
    return { ok: true, pieces: liens.length, libelles: liens.map((b) => n(b.innerText)) };
  }, { nom: NOM, chantier: CHANTIER, idx });
  if (!clic.ok) return clic;

  for (let i = 0; i < sekunden * 2; i++) {
    await warten(500);
    const libre = await page.evaluate(({ nom, chantier, idx }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".kf-item")]
        .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
      const b = c && c.querySelector(".kf-lt-akt .bst-nein");
      return b ? !b.disabled : null;
    }, { nom: NOM, chantier: CHANTIER, idx });
    if (libre) {
      // refermer l'apercu : meme bouton, second clic (DateiLink l.18)
      await page.evaluate(({ nom, chantier, idx }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const c = [...document.querySelectorAll(".kf-item")]
          .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
        [...(c ? c.querySelectorAll(".kf-datei button.linkbtn") : [])]
          .filter((b) => /▴/.test(String(b.innerText || ""))).forEach((b) => b.click());
      }, { nom: NOM, chantier: CHANTIER, idx });
      await warten(700);
      return { ...clic, libere: true, essais: i + 1 };
    }
  }
  return { ...clic, libere: false, grund: "la piece a ete ouverte mais « ✕ Ablehnen » reste inactif" };
}

/** Refuse LA carte d'indice donné, en quatre gestes, et rend ce qu'il a vu. */
async function refuser(page, idx, grund) {
  const trace = { idx };
  // ⓪ la garde `dateiGeprueft` : ouvrir la piece jointe si la porte est fermee
  const ferme = await page.evaluate(({ nom, chantier, idx }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".kf-item")]
      .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
    const b = c && c.querySelector(".kf-lt-akt .bst-nein");
    return b ? !!b.disabled : null;
  }, { nom: NOM, chantier: CHANTIER, idx });
  if (ferme) trace.beleg = await belegOeffnen(page, idx);

  // ① ouvrir le formulaire
  trace.ouvrir = await page.evaluate(({ nom, chantier, idx }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".kf-item")]
      .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
    if (!c) return { ok: false, grund: "carte introuvable" };
    const b = c.querySelector(".kf-lt-akt .bst-nein");
    if (!b) return { ok: false, grund: "la carte n'offre pas « ✕ Ablehnen »" };
    if (b.disabled) return { ok: false, grund: "« ✕ Ablehnen » est INACTIF — un justificatif joint n'a pas ete ouvert (dateiGeprueft)" };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, texte: n(b.innerText) };
  }, { nom: NOM, chantier: CHANTIER, idx });
  if (!trace.ouvrir.ok) return trace;
  await warten(900);

  // ② le motif obligatoire, saisi à l'écran
  trace.motif = await page.evaluate(({ nom, chantier, idx, grund }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".kf-item")]
      .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
    const ta = c && c.querySelector(".kf-lt-form textarea.inp.ta");
    if (!ta) return { ok: false, grund: "le formulaire de refus n'offre pas son champ de motif" };
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, grund);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, pose: ta.value.length };
  }, { nom: NOM, chantier: CHANTIER, idx, grund });
  if (!trace.motif.ok) return trace;
  await warten(500);

  // ③ déclencher le refus
  trace.declencher = await page.evaluate(({ nom, chantier, idx }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".kf-item")]
      .filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(chantier))[idx];
    const b = c && c.querySelector(".kf-lt-form .bst-nein.solid");
    if (!b) return { ok: false, grund: "le bouton plein de refus est absent" };
    if (b.disabled) return { ok: false, grund: "le bouton plein de refus est inactif" };
    b.click();
    return { ok: true };
  }, { nom: NOM, chantier: CHANTIER, idx });
  if (!trace.declencher.ok) return trace;

  // ④ la dernière question — sans champ : on clique son bouton primaire
  for (let i = 0; i < 24; i++) {
    await warten(500);
    const vue = await page.evaluate(() => {
      const b = document.querySelector(".frage-box");
      if (!b) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ok = b.querySelector(".m-actions .btn-prim");
      return { texte: n(b.innerText).slice(0, 200), okLabel: ok ? n(ok.innerText) : null, okAus: ok ? !!ok.disabled : null };
    });
    if (vue) {
      trace.boite = vue;
      trace.valide = await page.evaluate(() => {
        const b = document.querySelector(".frage-box .m-actions .btn-prim");
        if (!b || b.disabled) return false;
        b.click(); return true;
      });
      break;
    }
  }
  await warten(2500);
  return trace;
}

export const probe = {
  nom: "rz-ks-m11-putzen",
  braucht: "sitzung",
  origine: "VT2609 · decision du pupitre 13.09 — retirer les deux depots de l'Anfrage nr 12 mal rattaches au 24.09",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const m = await aufDerMaison(page, o);
    o.ok(m.ok, `session connectee${m.ok ? "" : " — " + m.grund}`);
    if (!m.ok) return;

    let surEcran = false;
    for (let essai = 0; essai < 3 && !surEcran; essai++) {
      surEcran = (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
        || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
      if (!surEcran) await warten(4000);
    }
    o.ok(surEcran, "ecran Kraftstoff (Leitstand) atteint");
    if (!surEcran) return;
    await warten(1500);
    const ong = await ongletZu(page, "⛽");
    o.ok(ong.ok, "onglet « ⛽ Anfragen » actif");
    if (!ong.ok) return;
    await warten(1500);

    const avant = await etatLire(page);
    o.mesure("avant", avant);
    const cibles = avant.filter((c) => c.cible);
    const ouvertes = avant.filter((c) => c.ouverte);
    o.ok(true, `${avant.length} carte(s) « ${NOM} · ${CHANTIER} » — ${ouvertes.length} ouverte(s), ${cibles.length} sur la Schicht du ${SCHICHT_FAUSSE}`);

    if (!cibles.length) {
      o.ok(true, "GARDE : aucune carte ouverte rattachee a la Schicht du 24.09 — rien a refuser, aucune ecriture");
      return;
    }
    // Une carte ouverte qui n'est PAS sur la fausse Schicht ne doit pas exister
    // ici : si elle existe, on s'arrete plutot que de deviner.
    const ouvertesAilleurs = ouvertes.filter((c) => !c.sur_schicht_fausse);
    if (ouvertesAilleurs.length) {
      o.mesure("ouvertes_ailleurs", ouvertesAilleurs);
      o.ok(false, `GARDE : ${ouvertesAilleurs.length} Anfrage(n) ouverte(s) sur une AUTRE Schicht — la sonde s'arrete sans rien refuser`);
      return;
    }

    // On refuse toujours la PREMIERE cible restante : le DOM se renumerote
    // apres chaque refus, donc on relit entre deux gestes.
    const traces = [];
    for (let tour = 0; tour < 4; tour++) {
      const etat = await etatLire(page);
      const c = etat.find((x) => x.cible);
      if (!c) break;
      const t = await refuser(page, c.i, GRUND);
      traces.push({ tour, carte: c, ...t });
      o.mesure(`refus_${tour}`, { carte: c, trace: t });
      // ============================================================
      //  13.09.2026 — NE PAS TOURNER A VIDE, ET NE PAS COMPTER LES TOURS
      //  POUR DES REFUS. Le premier lauf a rendu « 4 refusee(s) » pour UN
      //  seul refus reel : la boucle relisait le DOM avant que React ait
      //  retire le bouton, retrouvait la meme carte « cible », et echouait
      //  trois fois de suite sur une porte desormais fermee. Le verdict
      //  etait juste, son COMPTE etait faux — et un compte faux dans un
      //  rapport vaut un faux vert. On s'arrete des qu'un tour n'a rien
      //  pu faire, et on ne compte que les refus reellement valides.
      // ============================================================
      if (!t.valide) break;
      await warten(1500);
    }
    const faits = traces.filter((t) => t.valide === true).length;
    o.mesure("refus_reels", faits);
    o.mesure("tours", traces.length);

    // L'EFFET, relu : plus aucune carte ouverte sur la Schicht du 24.09.
    let apres = null;
    for (let i = 0; i < 20; i++) {
      await warten(700);
      apres = await etatLire(page);
      if (!apres.some((x) => x.cible)) break;
    }
    o.mesure("apres", apres);
    const reste = (apres || []).filter((x) => x.cible);
    o.ok(reste.length === 0, `plus aucune Anfrage ouverte sur la Schicht du ${SCHICHT_FAUSSE}`
      + (reste.length ? ` — il en reste ${reste.length}` : ` (${faits} refus reel(s) en ${traces.length} tour(s))`));
    // Et les deux conformes n'ont pas bouge.
    const fermes = (apres || []).filter((x) => (x.chips || []).some((t) => /ABGESCHLOSSEN/i.test(t)));
    o.ok(fermes.length === 2, `les deux Anfragen ABGESCHLOSSEN de M11 sont intactes (lu : ${fermes.length})`);
  },
};
