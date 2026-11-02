// ============================================================
//  VT2609 · RECETTE — LOHN-VORSCHUSS : LA RETENUE SE LIT AU LOHN-MONAT.
//
//  Cette recette ne POSE rien : la retenue du Vorschuss est décidée
//  ailleurs (Antrag du Mitarbeiter, décision de la Geschäftsführung, puis
//  le clic « am 15. abgezogen » sur l'onglet Abzüge — section VORSCHÜSSE de
//  LohnabzuegeTab.jsx). Ici, le Lohn LIT ce que l'écran du Lohn-Monat
//  (« Lohn (automatisch) » → onglet Lohn-Monat) en montre : la colonne
//  Abzüge de la ligne `tr.lm-row` du Mitarbeiter — le TOTAL, et le DÉTAIL
//  par motif quand il y a plus d'une retenue ce mois-là (FragmentRow,
//  LohnBereich.jsx : le détail ne s'affiche QUE si `abzugPositionen.length
//  > 1` — avec une seule retenue, seul le total se lit).
//
//  Si la retenue n'existe pas encore (Vorschuss pas encore accordé, ou pas
//  encore retenu ce mois-ci — un autre agent joue cette chaîne), la recette
//  rend BLOCKED avec le motif : ce n'est pas un défaut de l'écran, c'est une
//  étape qui n'a pas encore eu lieu (doctrine « un banc n'est pas un
//  navigateur » : BLOCKED quand l'écran n'offre pas le fait à lire).
//
//  params : { maId, betrag, monat }
// ============================================================
import { gestenLesen, gesteErgebnis, maName, klick, hatBetrag } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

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

/** « 2026-10 » → « Oktober 2026 » — le libellé que la barre des mois affiche
 *  (même geste que les sondes vt2609-lohn-monat-oracle). */
const moisLabel = (cle) => {
  const [jj, mm] = String(cle || "").split("-").map(Number);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(jj, mm - 1, 1)));
};

/** La ligne `tr.lm-row` de ce Mitarbeiter : ses colonnes, le TOTAL de la
 *  cellule Abzüge (son texte DIRECT, hors détail) et le DÉTAIL par motif
 *  (chaque `div` du bloc `.hint`, visible seulement si plus d'une retenue
 *  ce mois-ci — FragmentRow, LohnBereich.jsx). `null` si la ligne n'existe
 *  pas du tout dans le mois affiché. */
const lmAbzuegeLire = (page, nom) => page.evaluate((nom) => {
  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const rows = [...document.querySelectorAll("tr.lm-row")];
  const tr = rows.find((r) => norm((r.querySelector("td") || {}).innerText || "").includes(nom));
  if (!tr) return null;
  const tds = [...tr.querySelectorAll("td")];
  const zeile = tds.map((td) => norm(td.innerText));
  // Colonnes du Lohn-Monat : 0 Mitarbeiter, 1 Einsätze, 2 Netto h, 3 Grundlohn,
  // 4 Zuschläge, 5 Brutto €, 6 Abzüge, 7 Auszahlung € (même index que la sonde
  // vt2609-lohn-monat-oracle.schirm.mjs, prouvé contre l'oracle le 10.09).
  const abzTd = tds[6] || null;
  let total = "";
  if (abzTd) {
    for (const noeud of abzTd.childNodes) if (noeud.nodeType === 3) total += noeud.textContent;
    total = norm(total);
  }
  const positions = abzTd
    ? [...abzTd.querySelectorAll(".hint > div")].map((d) => ({ texte: norm(d.innerText), motif: d.getAttribute("title") || "" }))
    : [];
  return { zeile, total, positions };
}, nom);

export const probe = {
  nom: "rz-lohn-vorschuss",
  braucht: "sitzung",
  origine: "VT2609 · famille lohn-vorschuss (Drehbuch, profil lohn) — la retenue se lit au Lohn-Monat, colonne Abzüge (FragmentRow, LohnBereich.jsx)",
  joue: async (page, o) => {
    if (!(await anfangLohn(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    for (const g of gestenLesen()) {
      try {
        const { maId, betrag, monat } = g.params;
        const nom = maName(maId);
        const label = moisLabel(monat);

        const auf = await monatSuchenNachLabel(page, o, new RegExp(label));
        o.mesure(`mois_${g.id}`, auf);
        if (!auf.trouve) {
          gesteErgebnis(o, g, "BLOCKED", auf, `le mois ${label} n'apparaît pas dans la barre des mois — ${monatFehlschlagSatz(label, auf)}`);
          continue;
        }

        const lu = await lmAbzuegeLire(page, nom);
        o.mesure(`ligne_${g.id}`, lu);
        if (!lu) {
          gesteErgebnis(o, g, "BLOCKED", null, `aucune ligne pour ${nom} dans le Lohn-Monat de ${label} — le Vorschuss n'a probablement pas encore été retenu ce mois-ci`);
          continue;
        }
        if (!lu.total || lu.total === "–") {
          gesteErgebnis(o, g, "BLOCKED", lu, `${nom} · ${label} : la colonne Abzüge affiche « ${lu.total || "vide"} » — aucune retenue posée ce mois-ci`);
          continue;
        }

        if (lu.positions.length >= 2) {
          // Plus d'une retenue ce mois-ci : le détail nomme chaque motif
          // (« Vorschuss » ou « Vorschuss · <grund> », cf. logic.js#zu).
          const posVorschuss = lu.positions.find((p) => /^Vorschuss/.test(p.motif) && hatBetrag(p.texte, betrag));
          if (posVorschuss) gesteErgebnis(o, g, "PASS", lu, "");
          else gesteErgebnis(o, g, "FAIL", lu, `${nom} · ${label} : aucune position « Vorschuss » à ${betrag} € dans le détail Abzüge — lu ${JSON.stringify(lu.positions)}`);
        } else if (hatBetrag(lu.total, betrag)) {
          // Une seule retenue ce mois-ci : le détail ne s'affiche pas
          // (FragmentRow n'ouvre le bloc `.hint` qu'à partir de 2 positions) ;
          // le total seul suffit à prouver le montant.
          gesteErgebnis(o, g, "PASS", lu, "détail non affiché (une seule retenue ce mois-ci) — total conforme");
        } else {
          gesteErgebnis(o, g, "FAIL", lu, `${nom} · ${label} : Abzüge total = « ${lu.total} », attendu ${betrag} €`);
        }
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
