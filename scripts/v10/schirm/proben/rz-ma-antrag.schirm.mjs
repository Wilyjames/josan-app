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
  datumIso,
} from "./_vt2609-antraege-gemeinsam.mjs";

// App.jsx l.7806-7810 — l'icône est le SEUL repère universel du type.
const ICONE = { krank: "🤒", urlaub: "🏖" };

// 08.10.2026, audit du LAUF 3 (lot 6). `ligneAntragMitarbeiter` du module
// partagé lit `document.querySelector(".antr-list")`, la PREMIÈRE liste : or
// MaAntraege (App.jsx, vers l.20845) en rend deux, la réclamation de LN
// (`data-testid="antr-ln-anfragen"`) AVANT les demandes de l'homme
// (`data-testid="antr-meine"`). Chez un Sakra qui a une réclamation ouverte,
// la relecture lisait la mauvaise liste. Elle rendait aussi la première ligne
// qui porte la date, même si c'est l'autre type (un Urlaub et une
// Krankmeldung du même jour) : l'idempotence concluait « déjà posé » sur la
// mauvaise demande. Ici : la liste des demandes, et la ligne qui porte la
// date ET l'icône.
async function ligneMeine(page, iso, icone) {
  return page.evaluate(({ iso, icone }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const list = document.querySelector('.antr-list[data-testid="antr-meine"]');
    if (!list) return { gefunden: false, grund: "aucune demande listée (« Noch keine Anträge »)" };
    const zeilen = [...list.querySelectorAll(".antr-item")].map((it) => n(it.innerText));
    const z = zeilen.find((t) => t.includes(iso) && t.includes(icone));
    if (!z) return { gefunden: false, grund: "aucune ligne ne porte cette date avec cette icône", zeilen: zeilen.slice(0, 8) };
    return { gefunden: true, iconeOk: true, texte: z.slice(0, 220) };
  }, { iso, icone });
}

// La modale se ferme quand le dépôt est fait ; si elle reste ouverte, sa
// phrase d'erreur (« Bitte Datum wählen. », refus de date) est le motif du
// rouge (AntragModal, App.jsx vers l.21384).
async function modaleFermee(page, sekunden = 8) {
  for (let i = 0; i < sekunden * 2; i++) {
    const offen = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
    if (!offen) return { ok: true };
    await warten(500);
  }
  const phrase = await page.evaluate(() => { const m = document.querySelector(".modal-bg .modal"); return m ? (m.innerText || "").replace(/\s+/g, " ").slice(-200) : ""; });
  return { ok: false, phrase };
}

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
        let lu = await ligneMeine(page, iso, icone);
        if (!lu.gefunden) {
          const ouvert = await klickIcone(page, ".antr-btns", icone);
          if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, `porte « ${icone} » absente de l'écran Anträge`); continue; }
          await warten(700);
          const pose = await modalDatum(page, 0, iso);
          if (!pose) { gesteErgebnis(o, g, "FAIL", null, "premier champ date de la modale introuvable"); continue; }
          await warten(300);
          const envoye = await modalSenden(page);
          if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "bouton d'envoi de la modale introuvable ou inactif"); continue; }
          const zu = await modaleFermee(page);
          if (!zu.ok) {
            gesteErgebnis(o, g, "FAIL", zu, `la modale reste ouverte après l'envoi : ${zu.phrase}`);
            await page.evaluate(() => { const b = document.querySelector(".modal-bg .m-actions button.btn-ghost"); if (b) b.click(); }).catch(() => {});
            continue;
          }
          await warten(1500);
          // Relecture sur l'écran Anträge rouvert, pas sur la vue d'avant.
          await maTabZu(page);
          lu = await ligneMeine(page, iso, icone);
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
