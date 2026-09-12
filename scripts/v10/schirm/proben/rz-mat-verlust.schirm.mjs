// ============================================================
//  VT2609 · RECETTE « mat-verlust » — l'article sorti n'est pas revenu : le
//  Material déclare le Verlust, avec motif.
//
//  Joué sous le profil material. Écran : MaterialVerfolgung.jsx, onglet
//  « 🕓 Journal » — chaque ligne « ➡ Ausgabe » encore ouverte (pas
//  storniert, pas fehlgeschlagen) porte un bouton « ✖ Verlust » (colonne
//  Aktionen). Le clic ouvre TROIS boîtes de la maison (frage(), jamais un
//  prompt) dans cet ordre : (1) la Menge perdue (« Weiter »), (2) le motif —
//  Pflicht, repository.js « Der Grund des Verlusts ist Pflicht » — (« Weiter »),
//  (3) le porteur, optionnel, préposé au nom déjà inscrit sur la ligne
//  (« Verlust buchen »).
//
//  Le Drehbuch NOMME le porteur mais ne porte aucun motif réel (le texte
//  s'arrête sur le mot « motif », sans phrase) : cette recette en compose un
//  générique, traçable, puisque la porte du repository refuse toute Buchung
//  sans lui.
//
//  Params par geste : { menge, artikel, baustelle, maId }.
//
//  IRRÉVERSIBLE À L'ÉCRAN : `verlustBuchen` (repository.js) n'a pas de
//  porte symétrique (contrairement à une Rückgabe, qui se démentit par
//  « Entscheidung ändern ») — une fois buché, aucun bouton ne « lève » un
//  Verlust. Ne jouer l'essai que sur une Ausgabe qui n'a AUCUN autre
//  mouvement scénarisé dans le Drehbuch (vérifié à la main avant la mise au
//  point), pour que la répétition ne collisionne pas avec le jour réel.
// ============================================================
import { gestenLesen, gesteErgebnis, feld, klick, modalTexte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang, tabelleAbwarten } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** La ligne « ➡ Ausgabe » encore ouverte de cet article/cette
 *  Baustelle/ce Mitarbeiter, et son bouton « ✖ Verlust » — jamais le
 *  premier « Verlust » de la page, qui viserait la première Ausgabe venue
 *  si le Journal en porte plusieurs. */
async function journalVerlustKlick(page, { artikel, bsName, maNameStr }) {
  return page.evaluate(({ artikel, bsName, maNameStr }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll("table.mv-journal tbody tr")];
    const zeile = zeilen.find((tr) => {
      const t = nu(tr.innerText);
      return t.includes(artikel) && t.includes(bsName) && t.includes(maNameStr)
        && /➡/.test(t) && !/storniert/.test(t) && !/fehlgeschlagen/.test(t);
    });
    if (!zeile) return "ligne_absente";
    const btn = [...zeile.querySelectorAll("button")].find((b) => /Verlust/.test(b.innerText || ""));
    if (!btn) return "bouton_absent";
    btn.click();
    return "ok";
  }, { artikel, bsName, maNameStr });
}

async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

export const probe = {
  nom: "rz-mat-verlust",
  braucht: "sitzung",
  origine: "VT2609 · famille mat-verlust (Drehbuch, profil material) — déclarer le Verlust d'un article sorti et non revenu",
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
    const onJournal = await tabKlick(page, "Journal");
    o.ok(onJournal, "onglet « Journal » ouvert");
    if (!onJournal) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Journal » introuvable sur l'écran Material-QR");
      return;
    }
    await warten(900);

    for (const g of gestes) {
      const { menge, artikel, baustelle, maId } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle || !maId) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const maNameStr = maName(maId);

        const clique = await journalVerlustKlick(page, { artikel, bsName, maNameStr });
        if (clique !== "ok") {
          gesteErgebnis(o, g, "BLOCKED", null, `Journal : ${clique} pour ${artikel} · ${bsName} · ${maNameStr} (l'Ausgabe a-t-elle été jouée avant ce geste ?)`);
          continue;
        }
        await warten(600);

        // Boîte 1/3 : la Menge perdue.
        const okMenge = await feld(page, "Menge", String(menge));
        if (!okMenge) throw new Error("champ « Menge » introuvable dans la boîte de Verlust");
        await warten(200);
        const okWeiter1 = await klick(page, "Weiter");
        if (!okWeiter1) throw new Error("bouton « Weiter » (boîte Menge) introuvable");
        await warten(500);

        // Boîte 2/3 : le motif (Pflicht — le Drehbuch n'en porte pas de réel).
        const motif = `VT2609 Kampagne · Verlust constaté (${artikel} · ${bsName} · porteur ${maNameStr})`;
        const okGrund = await feld(page, "Grund des Verlusts", motif);
        if (!okGrund) throw new Error("champ « Grund des Verlusts (Pflicht) » introuvable");
        await warten(200);
        const okWeiter2 = await klick(page, "Weiter");
        if (!okWeiter2) throw new Error("bouton « Weiter » (boîte Grund) introuvable");
        await warten(500);

        // Boîte 3/3 : le porteur (optionnel, déjà préposé — on le confirme).
        await feld(page, "Empfänger", maNameStr).catch(() => {});
        await warten(200);
        const avant = await modalTexte(page);
        const okBuchen = await klick(page, "Verlust buchen");
        if (!okBuchen) {
          gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 300), "bouton « Verlust buchen » absent ou désactivé");
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(1300);

        // 11.09.2026 — LE JOURNAL SE RELIT AVEC PATIENCE (doctrine B : l'écriture
        // converge parfois quelques secondes après le clic), sur le tuple complet et daté.
        const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
        const tuple = (z) => z.some((c) => /Verlust/.test(c)) && z.some((c) => c.includes(artikel)) && z.some((c) => c.includes(bsName))
          && z.some((c) => c.includes(String(menge))) && (!wann || z.some((c) => c.includes(wann)));
        const { t, zeilen, gewartet_s } = await tabelleAbwarten(page, "Wann|Aktion|Material", tuple, { sekunden: 15 });
        const ligne = zeilen[0] || null;
        const lu = ligne ? ligne.join(" · ") : (t ? "table lue en " + gewartet_s + " s, aucune ligne Verlust " + artikel + "/" + bsName : "table « Journal » introuvable");
        const ok = !!ligne;
        o.mesure(`journal:${g.id}:gewartet_s`, gewartet_s);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `le Journal ne relit pas le Verlust posé (attendu ✖ Verlust ${menge} × ${artikel} sur ${bsName})`);

        await warten(400);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await modalFermer(page);
        await warten(400);
      }
    }
  },
};
