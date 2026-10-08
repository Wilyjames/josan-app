// ============================================================
//  VT2609 · RECETTE rz-ma-vorschuss — le Mitarbeiter demande un Vorschuss
//  depuis son écran « Anträge » → « Vorschuss » (son propre bereich, P5).
//  params : { maId, betrag }.
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx l.14408 : bouton `.kf-entry
//  .antr-vorschuss` ; src/modules/antraege/components/MaSonstigeAntraege.jsx
//  l.372-379 : section « VORSCHUSS BEANTRAGEN », `AntragBlock` fixTyp=
//  "vorschuss" ; le champ Betrag l.210-212 est NESTED dans son <label> —
//  seul le formulaire krank/urlaub (AntragModal) sépare label et champ.
//  Le bouton d'envoi porte déjà `data-testid="antrag-senden"` (l.257) et
//  le refus éventuel `data-testid="antrag-absage"` (l.270) : deux repères
//  posés par le code, indépendants de toute traduction.
//
//  LANGUE : comme rz-ma-antrag, aucun mot d'écran côté Mitarbeiter n'est
//  utilisé ici — classe structurelle pour ouvrir le bereich, attribut
//  `inputmode` pour trouver le champ Betrag, `data-testid` pour l'envoi,
//  le montant lui-même (jamais traduit) pour relire.
//
//  UN ÉCART CONSTATÉ EN ESSAI (11.09.2026, M01/M14, jour 1) : cette carte
//  n'écrit PAS le montant avec `euro()` (« 300,00 € », deux décimales,
//  virgule) — MaSonstigeAntraege.jsx l.392 écrit `{a.betrag} €` en brut,
//  donc « 300 € » pour un entier. La carte GF/Lohn (AntragKarte,
//  SonstigeAntraegeBereich.jsx), elle, utilise bien `euro()`. Les deux
//  écrans du MÊME Vorschuss n'affichent donc pas le même texte pour le
//  même montant — consigné dans BEFUNDE.jsonl. Cette recette vérifie donc
//  le format BRUT réellement rendu ici, pas `eur()`.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTabZu } from "./_vt2609-antraege-gemeinsam.mjs";

/** Ouvre le bereich Vorschuss du Mitarbeiter (bouton `.kf-entry
 *  .antr-vorschuss`, App.jsx l.14408 — classe structurelle, pas un mot). */
async function ouvrirVorschussBereich(page) {
  const ok = await page.evaluate(() => {
    // 08.10.2026, audit lot 6 : déjà dans le Bereich Vorschuss (geste
    // précédent), la porte `.antr-vorschuss` n'est pas rendue ; le formulaire
    // est là, on ne cherche pas plus loin.
    if (document.querySelector(".antrag-einzeln.vorschuss")) return true;
    const b = document.querySelector(".kf-entry.antr-vorschuss");
    if (!b) return false;
    b.scrollIntoView({ block: "center" });
    b.click();
    return true;
  });
  await warten(900);
  return ok;
}

/** Le seul <input> du formulaire fixTyp="vorschuss" hors pièce jointe :
 *  le champ Betrag (`inputMode="decimal"`, MaSonstigeAntraege.jsx l.212). */
async function poserBetrag(page, betrag) {
  return page.evaluate((betrag) => {
    const el = document.querySelector(".fp-form input[inputmode='decimal']");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, String(betrag));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, betrag);
}

async function envoyerAntrag(page) {
  return page.evaluate(() => {
    const b = document.querySelector('[data-testid="antrag-senden"]');
    if (!b || b.disabled) return false;
    b.click();
    return true;
  });
}

/** Les cartes `.kf-item` de « MEINE VORSCHÜSSE » ; `betragTxt` (le format
 *  BRUT de cet écran, jamais `eur()` — voir l'en-tête) n'est jamais
 *  traduit : c'est le repère sûr de cette liste, quelle que soit la
 *  langue du Mitarbeiter. */
async function ligneVorschuss(page, betragTxt) {
  return page.evaluate((betragTxt) => {
    const cartes = [...document.querySelectorAll(".kf-liste .kf-item")];
    const zeilen = cartes.map((c) => (c.innerText || "").replace(/ /g, " ").replace(/\s+/g, " ").trim());
    // 11.09.2026 — l'écran écrit désormais « 300,00 € » (euro(), commit 08e5d506) là où il
    // écrivait « 300 € » brut : on accepte les deux formes, jamais une seule.
    // 08.10.2026, audit du LAUF 3 (lot 6). Deux fautes de lecture :
    //  . le montant se cherchait en SOUS-CHAÎNE du texte de la carte :
    //    « 1300,00 € » contient « 300,00 € ». On compare désormais la puce du
    //    montant (`.kf-item-h .kf-chip.grau`, `euro(a.betrag)`,
    //    MaSonstigeAntraege.jsx l.425) à la forme exacte ;
    //  . l'idempotence prenait N'IMPORTE QUELLE carte du même montant pour
    //    un dépôt déjà fait. Le staging garde les Vorschüsse des laufs
    //    précédents (décidés, ou retenus sur la paie) : un 300,00 € de
    //    septembre aurait rendu PASS au geste du LAUF 3 sans rien écrire.
    //    Seule une carte de ce montant encore OUVERTE (`data-status`
    //    beantragt, pruefung ou rueckfrage, jamais le mot traduit) dit
    //    « déjà déposé » ; sinon on dépose et l'on exige une carte de PLUS.
    const n = (s) => String(s || "").replace(/[\s  ]+/g, " ").trim();
    const formes = (Array.isArray(betragTxt) ? betragTxt : [betragTxt]).map(n);
    const memes = cartes.filter((c) => {
      const chip = c.querySelector(".kf-item-h .kf-chip.grau");
      return chip && formes.includes(n(chip.textContent));
    });
    const statut = (c) => { const s = c.querySelector(".kf-item-h .kf-chip[data-status]"); return s ? s.getAttribute("data-status") : ""; };
    const offene = memes.filter((c) => ["beantragt", "pruefung", "rueckfrage"].includes(statut(c)));
    const absage = document.querySelector('[data-testid="antrag-absage"]');
    return {
      gefunden: offene.length > 0, anzahl: memes.length, offen: offene.length,
      texte: offene.length ? n(offene[0].innerText).slice(0, 220) : (memes.length ? n(memes[0].innerText).slice(0, 220) : null),
      zeilen: zeilen.slice(0, 6), absage: absage ? (absage.innerText || "").trim().slice(0, 200) : null,
    };
  }, betragTxt);
}

export const probe = {
  nom: "rz-ma-vorschuss",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-vorschuss (Drehbuch, profil mNN)",
  joue: async (page, o) => {
    const s = await sessionMitarbeiter(page, o);
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund);
      return;
    }
    for (const g of gestenLesen()) {
      const { betrag } = g.params || {};
      try {
        await maTabZu(page);
        const ouvert = await ouvrirVorschussBereich(page);
        if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, "porte « Vorschuss » (.antr-vorschuss) absente de l'écran Anträge"); continue; }
        await warten(700);
        // MaSonstigeAntraege.jsx : `euro(a.betrag)` depuis le 11.09 (« 300,00 € ») ; les
        // deux formes sont acceptées pour relire un dépôt fait avant ce correctif.
        const betragTxt = `${betrag} €`;
        const formes = [betragTxt, `${Number(betrag).toFixed(2).replace(".", ",")} €`];

        // Idempotence : rejeu ou agent concurrent sur le même profil.
        let lu = await ligneVorschuss(page, formes);
        const avant = lu;
        let neu = false;
        if (!lu.gefunden) {
          const pose = await poserBetrag(page, betrag);
          if (!pose) { gesteErgebnis(o, g, "FAIL", null, "champ Betrag introuvable dans le formulaire Vorschuss"); continue; }
          await warten(300);
          const envoye = await envoyerAntrag(page);
          if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "bouton d'envoi (data-testid=antrag-senden) introuvable ou inactif"); continue; }
          // On attend le FAIT : une carte de ce montant de plus qu'avant, ou
          // le refus du magasin (`antrag-absage`), jusqu'à quinze secondes.
          for (let i = 0; i < 30; i++) {
            await warten(500);
            lu = await ligneVorschuss(page, formes);
            if (lu.anzahl > avant.anzahl || lu.absage) break;
          }
          neu = lu.anzahl > avant.anzahl;
          lu = { ...lu, avant_anzahl: avant.anzahl };
        }
        if (!neu && !avant.gefunden && lu.absage) {
          gesteErgebnis(o, g, "FAIL", lu, `l'écran refuse le dépôt : ${lu.absage}`);
          continue;
        }
        const ok = lu.gefunden && (avant.gefunden || neu);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran « Meine Vorschüsse » ne relit pas ${betragTxt}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
