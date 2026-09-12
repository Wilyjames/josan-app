// ============================================================
//  VT2609 · RECETTE « mat-ausgabe » — l'Ausgabe d'un article de l'inventaire
//  du Lager à un Mitarbeiter, pour une Baustelle, au jour g.tag.
//
//  Le cahier dit « par QR », mais l'écran Material-QR (MaterialVerfolgung.jsx,
//  onglet « Artikel ») offre TROIS portes vers la même fiche d'action
//  (MaterialAktionSheet) : la caméra (BarcodeDetector), la saisie manuelle du
//  code court « M-XXXXXX » (MaterialScan.jsx), et la SÉLECTION dans la liste
//  des articles — le bouton « Ausgeben / Zurücknehmen » sur la carte de
//  l'article (MaterialVerfolgung.jsx l.1548). Une recette sans caméra ne
//  bloque donc PAS : elle passe par la liste, filtrée par le nom de
//  l'article (le champ « Artikel / Code suchen … » de ce même onglet).
//
//  Joué sous le profil material (Material-Manager). Params par geste :
//  { menge, artikel, baustelle (clé courte « B01 »), maId (« m03 ») }.
//
//  PASS seulement quand le Journal RELIT la ligne posée : Aktion « ➡
//  Ausgabe », l'article, la Menge, la Baustelle (nom complet) et le
//  Mitarbeiter (nom complet) — jamais seulement « le clic n'a pas fait
//  d'erreur ».
// ============================================================
import { gestenLesen, gesteErgebnis, klick, klickGeduldig, feld, modalTexte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang, tabelleAbwarten } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** Clique un onglet du segment (.plan-toolbar .seg2) de MaterialVerfolgung —
 *  jamais un klick() de pleine page : « Artikel » et « Journal » peuvent
 *  aussi apparaître ailleurs dans le texte de l'écran. */
async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** Ferme une fiche modale ouverte (MaterialAktionSheet, MaterialScan) si le
 *  geste précédent a échoué à mi-chemin — jamais un « × » de pleine page,
 *  qui pourrait viser une corbeille de tableau. */
async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

export const probe = {
  nom: "rz-mat-ausgabe",
  braucht: "sitzung",
  origine: "VT2609 · famille mat-ausgabe (Drehbuch, profil material) — Ausgabe d'un article de l'inventaire à un Mitarbeiter pour une Baustelle",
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
    const onArtikel = await tabKlick(page, "Artikel");
    o.ok(onArtikel, "onglet « Artikel » ouvert");
    if (!onArtikel) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Artikel » introuvable sur l'écran Material-QR");
      return;
    }
    await warten(900);

    for (const g of gestes) {
      const { menge, artikel, baustelle, maId } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle || !maId)
          throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const maNameStr = maName(maId);

        // 1. filtrer la liste des articles jusqu'à UNE seule carte.
        const okRecherche = await feld(page, "Artikel / Code suchen", artikel);
        if (!okRecherche) throw new Error("champ « Artikel / Code suchen » introuvable");
        await warten(600);

        // 2. ouvrir la fiche de l'article (sans caméra, sans code : la carte).
        const okOuvrir = await klick(page, "Ausgeben / Zurücknehmen");
        if (!okOuvrir) {
          gesteErgebnis(o, g, "BLOCKED", (await modalTexte(page)).slice(0, 300),
            `carte « ${artikel} » introuvable dans l'onglet Artikel après recherche`);
          continue;
        }
        await warten(700);

        // 3. entrer en mode Ausgabe.
        // 11.09.2026 — clic PATIENT (klickGeduldig) : la fiche rend son bouton un
        // instant après son titre (26.09|material|2, BLOCKED puis PASS au rejeu).
        const okStart = await klickGeduldig(page, "Materialausgabe starten", { sekunden: 6 });
        if (!okStart) {
          const t = await modalTexte(page);
          gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300),
            "bouton « Materialausgabe starten » introuvable ou désactivé pendant 6 s — la fiche n'a pas rendu son bouton, ou une règle d'unité (einheitFehler) le tient");
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(500);

        // 4. remplir le formulaire.
        await feld(page, "Baustelle (aus der Einsatzplanung)", bsName);
        await warten(250);
        await feld(page, "Menge", String(menge));
        await warten(250);
        const okEmpf = await feld(page, "Wer nimmt es mit", maNameStr);
        if (!okEmpf) {
          const t = await modalTexte(page);
          gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300),
            `« ${maNameStr} » introuvable dans « Wer nimmt es mit? » — la Baustelle « ${bsName} » n'existe peut-être pas (encore) dans l'Einsatzplanung`);
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(300);

        // n°310 : un destinataire qui n'est pas « eingeplant » exige un motif.
        const txtForm = await modalTexte(page);
        if (txtForm.includes("Warum NICHT ein Eingeplanter")) {
          await feld(page, "Warum NICHT ein Eingeplanter", "VT2609 Kampagne · Material-Ausgabe");
          await warten(250);
        }

        const avant = await modalTexte(page);
        const sperre = /Fehlt: [^\n.]+|Nicht genügend Bestand[^\n.]*|existiert nicht mehr[^\n.]*/i.exec(avant);

        // 5. buchen, puis relire.
        const okBuchen = await klick(page, "Ausgabe verbindlich buchen");
        if (!okBuchen) {
          gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 300),
            `bouton « Ausgabe verbindlich buchen » absent ou désactivé${sperre ? " — " + sperre[0] : ""}`);
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(1400);

        const onJournal = await tabKlick(page, "Journal");
        if (!onJournal) throw new Error("onglet « Journal » introuvable après la Buchung");
        await warten(1000);
        // 11.09.2026 — LE JOURNAL SE RELIT AVEC PATIENCE (doctrine B), sur le tuple
        // COMPLET et DATÉ : la première ligne article+Baustelle pouvait être une Ausgabe
        // plus ancienne vers un AUTRE Mitarbeiter, et faire dire FAIL à une Buchung réussie.
        const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
        const tuple = (z) => z.some((c) => /Ausgabe/.test(c)) && z.some((c) => c.includes(artikel))
          && z.some((c) => c.includes(bsName)) && z.some((c) => c.includes(String(menge))) && z.some((c) => c.includes(maNameStr))
          && (!wann || z.some((c) => c.includes(wann)));
        const { t, zeilen, gewartet_s } = await tabelleAbwarten(page, "Wann|Aktion|Material", tuple, { sekunden: 15 });
        const ligne = zeilen[0] || null;
        const lu = ligne ? ligne.join(" · ") : (t ? "table lue en " + gewartet_s + " s, aucune ligne " + artikel + "/" + bsName + "/" + maNameStr : "table « Journal » introuvable");
        const ok = !!ligne;
        o.mesure(`journal:${g.id}:gewartet_s`, gewartet_s);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `le Journal ne relit pas l'Ausgabe posée (attendu ${menge} × ${artikel} → ${bsName} / ${maNameStr})`);

        await tabKlick(page, "Artikel");
        await warten(600);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await modalFermer(page);
        await tabKlick(page, "Artikel").catch(() => {});
        await warten(500);
      }
    }
  },
};
