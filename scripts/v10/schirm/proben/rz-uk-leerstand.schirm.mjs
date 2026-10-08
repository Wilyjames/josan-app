// ============================================================
//  VT2609 · UNTERKUNFT — « Leerstand » (Drehbuch 06.10, profil unterkunft,
//  fragment 5/6). Lecture seule (FREIE-GESTEN.md le confirme : « Écran
//  dédié déjà identifié ») — UnterkunftUebersicht.jsx §13, deux formes du
//  même fait : la tuile « Leerstand (bezahlt, unbewohnt) » en euros, et la
//  ligne « X % genutzt · Y % leer (heute) » juste au-dessus (sollIstLeerstand).
//
//  Le monde ne pose AUCUNE tête « tatsächlich » sur les Zuordnungen (seul
//  `geplant` est semé, welt.js §6) : `kapazitaetsBilanz` lit alors
//  `tatsaechlich = 0` pour les quatre maisons (une Zuordnung active existe
//  partout, donc AUCUN repli sur le compte réel des lits — logic.js
//  l.959-976), et cet écran doit donc afficher 0 % genutzt / 100 % leer
//  MALGRÉ dix têtes réellement couchées (Belegungen). Ce n'est pas un
//  défaut de cette recette : `aufteilungJeBaustelle` (le calcul qui COMPTE,
//  pour l'oracle) lit les Zuordnungen, jamais les Belegungen (commentaire de
//  welt.js l.249) — la note en va dans BEFUNDE.jsonl pour le pupitre, cette
//  recette RELIT ce que l'écran rend, quel que soit le chiffre.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, texte } from "./_vt2609-kampagne.mjs";
import { connecte, zuUnterkunft } from "./_vt2609-uk-gemeinsam.mjs";

export const probe = {
  nom: "rz-uk-leerstand",
  braucht: "sitzung",
  origine: "VT2609 · famille unterkunft, 06.10 (5/6 : Leerstand) — UnterkunftUebersicht.jsx, logic.js#sollIstLeerstand",
  joue: async (page, o) => {
    if (!(await connecte(page, o))) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const surEcran = await zuUnterkunft(page, o, "Übersicht");
    if (!surEcran || surEcran.ok === false) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", surEcran, "écran « Übersicht » inatteignable"); return; }
    await warten(1500);

    for (const g of gestenLesen()) {
      try {
        // Après rechargement — la tuile vient d'un calcul dérivé, pas d'un
        // état de page qu'un simple montage suffirait à fabriquer.
        await page.reload({ waitUntil: "networkidle2" });
        await warten(1200);
        await zuUnterkunft(page, o, "Übersicht");
        await warten(1500);

        let t = "";
        for (let i = 0; i < 10; i++) {
          t = await texte(page);
          if (/leerstand/i.test(t)) break;
          await warten(500);
        }
        // 11.09.2026 — LA TUILE S'ÉCRIT EN CAPITALES À L'ÉCRAN. Le CSS des
        // libellés « .lbl » de l'Übersicht transforme le texte en majuscules
        // (`KAPAZITÄT GESAMT`, `MIETE GESAMT / MONAT` mesurés à côté) —
        // `innerText` (que lit `texte()`) rend le texte TEL QUE PEINT, casse
        // comprise. Chercher le libellé mot pour mot comme il est écrit dans
        // le JSX ne trouve donc rien : la recherche doit être insensible à
        // la casse. La ligne « % genutzt · % leer (heute) », elle, vit dans
        // une autre classe (.fns) et n'est PAS transformée — mesuré dans le
        // même extrait, d'où les deux graphies différentes ci-dessous.
        const mTuile = /leerstand\s*\(bezahlt,\s*unbewohnt\)/i.exec(t);
        if (!mTuile) { gesteErgebnis(o, g, "FAIL", { extrait: t.slice(0, 300) }, "la tuile « Leerstand (bezahlt, unbewohnt) » n'est pas rendue sur l'Übersicht"); continue; }
        const apresTuile = t.slice(mTuile.index, mTuile.index + 100);
        // AUDIT LOT 7 (08.10.2026) : le montant se lit d'abord dans SA case,
        // par l'ancre `unterkunft.uebersicht.kennzahl.leerstand`
        // (UnterkunftUebersicht.jsx), et non dans les cent signes qui suivent
        // le libellé ; la lecture par le texte reste le repli.
        const parAnker = await page.evaluate(() => {
          const el = document.querySelector('[data-anker="unterkunft.uebersicht.kennzahl.leerstand"]');
          return el ? String(el.innerText || "").replace(/\s+/g, " ").trim() : null;
        });
        const montant = (parAnker && parAnker.match(/^([\d.]+,\d{2})\s*€$/)) || apresTuile.match(/([\d.]+,\d{2})\s*€/);
        if (!montant) { gesteErgebnis(o, g, "FAIL", { extrait: apresTuile }, "la tuile Leerstand ne porte pas de montant en euros lisible juste après son libellé"); continue; }

        const ligneQuote = t.match(/([\d.,]+)\s*%\s*genutzt[^%]*?([\d.,]+)\s*%\s*leer \(heute\)/i);
        gesteErgebnis(o, g, "PASS", {
          leerstand_euro: montant[1] + " €",
          genutzt_pct: ligneQuote ? ligneQuote[1] + " %" : null,
          leer_pct: ligneQuote ? ligneQuote[2] + " %" : null,
        });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
