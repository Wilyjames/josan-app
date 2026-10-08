// ============================================================
//  VT2609 · RECETTE — LOHN CONFIRME LE LOHNABZUG PROPOSÉ PAR LE KRAFTSTOFF.
//
//  Recherche (contrat de la mission) : `kraftstoffRepository.lohnabzugBestaetigen`
//  vit dans src/modules/kraftstoff/repository.js, mais le BOUTON qui l'appelle
//  ne vit PAS côté Kraftstoff. `useLohnabzuege().bestaetigen` (kraftstoff/hooks.js,
//  doc : « Vue LOHNBUCHHALTUNG […] C'est le SEUL endroit d'où une dette
//  carburant peut être soldée par la paie ») est consommé par
//  LohnabzuegeTab.jsx (le composant de l'onglet « Abzüge » de l'écran Lohn
//  (automatisch), profil lohn) : section « KRAFTSTOFF-ABZÜGE », composant
//  AbzugZeile — bouton « 💶 Abzug bestätigen ». Le geste se pose donc bien
//  côté LOHN ; ce n'est PAS « côté Kraftstoff seulement ».
//
//  Le bouton ouvre la question de la maison (frage()/Bestaetigen.jsx) ; son
//  bouton OK porte EXACTEMENT le même libellé que le déclencheur, SANS
//  l'emoji — c'est ce qui les distingue à l'écran (AbzugZeile#ok :
//  `okLabel: tt("Abzug bestätigen")`, sans « 💶 »). La confirmation fait
//  passer la ligne de « vorgeschlagen » (chip ⏳) à « bestaetigt » (chip
//  verte « ✓ Abgezogen ») : c'est ce que cette recette relit pour PASS.
//
//  Si aucune ligne « vorgeschlagen » n'existe encore pour ce Mitarbeiter (la
//  chaîne Kraftstoff — Anfrage, Freigabe, Beleg, proposition — n'a pas
//  atteint cette étape, jouée par le profil kraftstoff), la recette rend
//  BLOCKED avec un motif qui NOMME la dépendance : pas « se confirme côté
//  Kraftstoff », qui serait faux d'après le code, mais « l'étape amont
//  manque encore ».
//
//  params : { maId, betrag }
// ============================================================
import { gestenLesen, gesteErgebnis, maName, klick, hatBetrag, wartenAufText, schreibungenAbwarten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

/** Le début de la sonde, SOUS LE COMPTE DU LOHN — jamais l'Administrator
 *  (contrat §1.3). Voir rz-lohn-buero.schirm.mjs pour le détail du motif. */
async function anfangLohn(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
  if (!maison.ok) return false;
  const surChoix = await page.evaluate(() => /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""));
  if (surChoix) { await klick(page, "Lohnbuchhaltung"); await o.attendre(1500); }
  return true;
}

/** 12.09.2026 — LA PASTILLE EST EN CAPITALES, ET ON LA COMPARAIT EN MINUSCULES.
 *  L'ecran rendait « ✓ ABGEZOGEN » (`.kf-chip` est mis en capitales par CSS) et
 *  `/Abgezogen/.test(chip)` rendait faux : la recette declarait FAIL une ligne
 *  qu'elle venait de lire confirmee, apres avoir attendu 12 s puis recharge pour
 *  rien. Le meme fichier connaissait deja le piege vingt lignes plus haut, en
 *  `/abgezogen|abgerechnet/i`. Une seule porte desormais, insensible a la casse
 *  et au prefixe « ✓ », pour que l'oubli ne puisse plus se reintroduire.
 *  Voir la memoire « Sondes : montants et casse a l'ecran ». */
const istAbgezogen = (chip) => /abgezogen|abgerechnet/i.test(String(chip || ""));

/** Les lignes `.kf-saldozeile` (section KRAFTSTOFF-ABZÜGE, AbzugZeile) qui
 *  nomment ce Mitarbeiter : leur montant, leur chip de statut, et si le
 *  bouton « Abzug bestätigen » (statut vorgeschlagen) s'y offre encore. */
// ============================================================
//  08.10.2026, AUDIT DU LOT 5 (LAUF 3) : LE MOIS DE LA LIGNE.
//  Le LAUF 3 propose les MÊMES retenues que le LAUF 2 (M03 50 €, M09 100 €,
//  M13 50 €, M05 25 €, M11 35 €, M02 30 €), et les lignes de septembre sont
//  toujours là, « ✓ Abgezogen ». Si la proposition du lauf n'était pas encore
//  posée, la ligne de septembre au même montant rendait PASS « déjà
//  abgezogen » : un vert qui ne disait rien du lauf. Chaque ligne porte son
//  mois de paie (AbzugZeile, `<span class="fns">{l.monat}</span>`, « 2026-12 »,
//  posé par `lohnabzugVorschlagen` au mois de l'horloge) : on ne retient que
//  les lignes des mois du lauf (datensatz.json, `periode.monate`).
// ============================================================
const MONATE = (DATENSATZ.periode && DATENSATZ.periode.monate) || [];
const ksZeilesLire = (page, nom) => page.evaluate(({ nom, monate }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-saldozeile")]
    .filter((z) => { const el = z.querySelector(".kf-saldozeile-n"); return el && n(el.innerText).includes(nom); })
    .map((z) => ({
      nom: n((z.querySelector(".kf-saldozeile-n") || {}).innerText || ""),
      betrag: n((z.querySelector(".kf-bew-b") || {}).innerText || ""),
      monat: n((z.querySelector(":scope > .fns") || {}).innerText || "").slice(0, 7),
      chip: n((z.querySelector(".kf-chip") || {}).innerText || ""),
      aBoutonBestaetigen: [...z.querySelectorAll("button")].some((b) => n(b.textContent).includes("Abzug bestätigen")),
    }))
    .filter((z) => !monate.length || monate.includes(z.monat));
}, { nom, monate: MONATE });

/** Clique « 💶 Abzug bestätigen » sur la ligne de ce Mitarbeiter dont le
 *  montant contient EXACTEMENT `zifferMuster` (« 50,00 ») et qui offre
 *  encore le bouton (statut vorgeschlagen). */
const ksBestaetigenKlick = (page, { nom, zifferMuster }) => page.evaluate(({ nom, zifferMuster, monate }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const zeilen = [...document.querySelectorAll(".kf-saldozeile")]
    .filter((z) => { const el = z.querySelector(".kf-saldozeile-n"); return el && n(el.innerText).includes(nom); })
    .filter((z) => !monate.length || monate.includes(n((z.querySelector(":scope > .fns") || {}).innerText || "").slice(0, 7)));
  const cible = zeilen.find((z) => {
    const betragTxt = n((z.querySelector(".kf-bew-b") || {}).innerText || "");
    const btn = [...z.querySelectorAll("button")].find((b) => n(b.textContent).includes("Abzug bestätigen"));
    return !!btn && betragTxt.includes(zifferMuster);
  });
  if (!cible) return { ok: false, grund: "aucune ligne « vorgeschlagen » avec ce montant pour ce Mitarbeiter" };
  const btn = [...cible.querySelectorAll("button")].find((b) => n(b.textContent).includes("Abzug bestätigen"));
  btn.click();
  return { ok: true };
}, { nom, zifferMuster, monate: MONATE });

export const probe = {
  nom: "rz-lohn-lohnabzug-bestaetigen",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-lohnabzug, pas 2/2 (Drehbuch, profil lohn) — LohnabzuegeTab.jsx#AbzugZeile, section KRAFTSTOFF-ABZÜGE",
  joue: async (page, o) => {
    if (!(await anfangLohn(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    const ongletAbzuege = await klick(page, "Abzüge", { genau: true });
    o.ok(ongletAbzuege, `onglet « Abzüge » ${ongletAbzuege ? "cliqué" : "introuvable"} sur l'écran Lohn (automatisch)`);
    if (!ongletAbzuege) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Abzüge » introuvable sur l'écran Lohn (automatisch)");
      return;
    }
    await o.attendre(1500);
    await wartenAufText(page, "KRAFTSTOFF-ABZÜGE", 10);

    for (const g of gestenLesen()) {
      try {
        const { maId, betrag } = g.params;
        const nom = maName(maId);
        const zifferMuster = Number(betrag).toFixed(2).replace(".", ",");

        const avant = await ksZeilesLire(page, nom);
        o.mesure(`avant_${g.id}`, avant);
        const cible = avant.find((z) => hatBetrag(z.betrag, betrag) && z.aBoutonBestaetigen);
        if (!cible) {
          const memeMontant = avant.find((z) => hatBetrag(z.betrag, betrag));
          // 11.09.2026 (LAUF 2) — « DEJA RETENU » EST LE FAIT, PAS UN BLOCAGE. Le geste
          // demande que le Lohn confirme la retenue ; une ligne du bon montant qui porte
          // deja « ✓ ABGEZOGEN » EST cette confirmation, relue a l'ecran. La bloquer
          // faisait passer pour rouge une chaine Kraftstoff entierement close.
          if (memeMontant && istAbgezogen(memeMontant.chip)) {
            gesteErgebnis(o, g, "PASS", { ligne: memeMontant, deja_abgezogen: true }, "");
            continue;
          }
          const motif = !avant.length
            ? `aucune ligne Kraftstoff-Abzüge pour ${nom} — la chaîne Kraftstoff (Anfrage → Freigabe → Beleg → Lohnabzug proposé) n'a pas encore atteint cette étape`
            : memeMontant
              ? `la ligne ${nom} · ${memeMontant.betrag} existe déjà avec le statut « ${memeMontant.chip} » (plus « vorgeschlagen », rien à confirmer)`
              : `aucune ligne à ${betrag} € pour ${nom} — lu : ${JSON.stringify(avant)}`;
          gesteErgebnis(o, g, "BLOCKED", avant, motif);
          continue;
        }

        const clic = await ksBestaetigenKlick(page, { nom, zifferMuster });
        o.mesure(`clic_${g.id}`, clic);
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", avant, clic.grund); continue; }
        await o.attendre(1000);

        // La question de la maison (frage()/Bestaetigen.jsx). Son bouton OK
        // porte EXACTEMENT « Abzug bestätigen », SANS l'emoji du déclencheur —
        // c'est ce qui permet de le viser sans toucher au bouton de la ligne.
        const modaleVue = await wartenAufText(page, "Der Betrag wird vom nächsten Lohn abgezogen", 8);
        o.mesure(`modale_${g.id}`, modaleVue);
        const clicOk = await klick(page, "Abzug bestätigen", { genau: true });
        if (!clicOk) {
          gesteErgebnis(o, g, "FAIL", { modaleVue }, "le bouton OK « Abzug bestätigen » de la question n'a pas pu être cliqué");
          continue;
        }
        // 11.09.2026 — M05 (25 €) : la base portait « bestaetigt » à la seconde du clic et la
        // ligne montrait encore « ⏳ wartet » 1,5 s plus tard (une seule lecture). On attend le
        // fait jusqu'à 12 s ; à défaut on RECHARGE et on relit — la preuve reste celle de
        // l'écran, et le rafraîchissement manqué est mesuré à part.
        let apres = [], ligneConfirmee = null;
        for (let i = 0; i < 24 && !ligneConfirmee; i++) {
          await o.attendre(500);
          apres = await ksZeilesLire(page, nom);
          ligneConfirmee = apres.find((z) => hatBetrag(z.betrag, betrag) && istAbgezogen(z.chip)) || null;
        }
        if (!ligneConfirmee) {
          await schreibungenAbwarten(page, 90); await page.reload({ waitUntil: "networkidle2" }); await o.attendre(1500);
          const nav2 = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
          if (nav2.ok) { await o.attendre(1200); await klick(page, "Abzüge", { genau: true }); await wartenAufText(page, "KRAFTSTOFF-ABZÜGE", 10); }
          // La liste se charge après le titre : on attend ses lignes (jusqu'à 10 s), pas
          // seulement son en-tête — M09/M13 relus « [] » parce que lus trop tôt.
          for (let i = 0; i < 20 && !ligneConfirmee; i++) {
            await o.attendre(500);
            apres = await ksZeilesLire(page, nom);
            ligneConfirmee = apres.find((z) => hatBetrag(z.betrag, betrag) && istAbgezogen(z.chip)) || null;
          }
          o.mesure(`nach_reload_${g.id}`, { relu: !!ligneConfirmee, apres });
          if (ligneConfirmee) o.mesure(`befund_rafraichissement_${g.id}`, "« Abgezogen » relu seulement après rechargement : l'écran ne s'est pas rafraîchi seul en 12 s (défaut d'écran à consigner)");
        }
        o.mesure(`apres_${g.id}`, apres);
        if (ligneConfirmee) gesteErgebnis(o, g, "PASS", ligneConfirmee, "");
        else gesteErgebnis(o, g, "FAIL", apres, `après confirmation, aucune ligne ${nom} à ${betrag} € ne porte le statut « Abgezogen » — lu ${JSON.stringify(apres)}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
