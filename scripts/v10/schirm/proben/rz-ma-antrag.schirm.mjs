// ============================================================
//  VT2609 · RECETTE rz-ma-antrag — le Mitarbeiter dépose sa demande
//  (Krankmeldung, Urlaubsantrag) depuis son écran « Anträge ».
//  params : { maId, art, datum } — art ∈ krank | urlaub | up ;
//  datum = « 25.09. » (jour.mois. du cahier 2026).
//
//  11.09.2026 — LU AVANT D'ÉCRIRE (App.jsx, MaAntraege l.14352-14432 ;
//  AntragModal l.14680-14853). L'écran du Mitarbeiter n'ouvre que NEUF
//  portes (`.antr-btns`, l.14395-14409) : Kraftstoff, Leistungsnachweise
//  (si Sakra), Urlaub 🏖, Krankmeldung 🤒, Gespräch 💬, Sonstiger Antrag 📝,
//  Schicht-Tausch, Vorschuss, Check-in. AUCUNE ne dépose une
//  Sicherheitsunterweisung (UP) : `ANTRAG_META` (l.7806-7820) ne connaît
//  que urlaub/krank/gespraech/vorschuss/tausch/sonstige. L'UP est une
//  Schulung posée par la VERWALTUNG (famille vw-schulung, rz-vw-schulung,
//  écran « Schulungen », VerwaltungBereich.jsx) — jamais un Antrag du
//  Mitarbeiter. art==="up" rend donc BLOCKED : rien ne se pose côté
//  Mitarbeiter, la porte que le Drehbuch range ici n'existe pas ici.
//
//  LANGUE : chacun des quinze mNN porte la sienne (datensatz.json —
//  de/tr/fr/en/ro/pl). Cette recette n'emploie donc AUCUN mot d'écran côté
//  Mitarbeiter : icônes (🤒/🏖, universelles), position fixe du tabbar,
//  structure du DOM (_vt2609-antraege-gemeinsam.mjs). Seule la date posée
//  (ISO, jamais traduite) et l'icône servent de preuve de lecture.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import {
  sessionMitarbeiter, maTabZu, klickIcone, modalDatum, modalSenden,
  datumIso, ligneAntragMitarbeiter,
} from "./_vt2609-antraege-gemeinsam.mjs";

// App.jsx l.7806-7810 — l'icône est le SEUL repère universel du type.
const ICONE = { krank: "🤒", urlaub: "🏖" };

export const probe = {
  nom: "rz-ma-antrag",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-antrag (Drehbuch, profil mNN) — Krankmeldung / Urlaub / UP",
  joue: async (page, o) => {
    const s = await sessionMitarbeiter(page, o);
    o.ok(s.ok, `session Mitarbeiter connectée${s.ok ? "" : " — " + s.grund}`);
    if (!s.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + s.grund);
      return;
    }
    for (const g of gestenLesen()) {
      const { art, datum } = g.params || {};
      try {
        await maTabZu(page);
        if (art === "up") {
          // Lu avant d'écrire (contrat §3.4) : la liste réelle des portes,
          // consignée comme preuve — le motif, lui, vient du code (voir
          // l'en-tête) et ne dépend d'aucun aléa d'écran.
          const boutons = await page.evaluate(() => [...document.querySelectorAll(".antr-btns button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
          gesteErgebnis(o, g, "BLOCKED", { boutons }, "l'UP se pose côté Verwaltung");
          continue;
        }
        if (art !== "krank" && art !== "urlaub") {
          gesteErgebnis(o, g, "BLOCKED", null, `art « ${art} » inconnu de la recette`);
          continue;
        }
        const iso = datumIso(datum);
        if (!iso) { gesteErgebnis(o, g, "FAIL", null, `date « ${datum} » illisible (attendu « JJ.MM. »)`); continue; }
        const icone = ICONE[art];

        // Idempotence : un rejeu ou un agent concurrent sur le même profil
        // Mitarbeiter (contrat §piège) a pu déjà poser ce fait.
        let lu = await ligneAntragMitarbeiter(page, iso, icone);
        if (!lu.gefunden) {
          const ouvert = await klickIcone(page, ".antr-btns", icone);
          if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, `porte « ${icone} » absente de l'écran Anträge`); continue; }
          await warten(700);
          const pose = await modalDatum(page, 0, iso);
          if (!pose) { gesteErgebnis(o, g, "FAIL", null, "premier champ date de la modale introuvable"); continue; }
          await warten(300);
          const envoye = await modalSenden(page);
          if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "bouton d'envoi de la modale introuvable ou inactif"); continue; }
          await warten(2000);
          lu = await ligneAntragMitarbeiter(page, iso, icone);
        }
        const ok = lu.gefunden && lu.iconeOk;
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `l'écran Anträge ne relit pas la demande (icône ${icone}, date ${iso})`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
