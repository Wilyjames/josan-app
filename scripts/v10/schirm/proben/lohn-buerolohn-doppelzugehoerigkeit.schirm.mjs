// ============================================================
//  SCHIRM · TEST 50 (BÜROLOHN ET DOUBLE APPARTENANCE) — un Mitarbeiter
//  bureau ET chantier.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.798-806, verbatim — « Un
//  Mitarbeiter bureau et chantier. Vérifie : deux Nachweise · deux
//  exports · deux comptes d'heures · un jour de congé ne compte jamais
//  deux fois · rien ne se mélange. »
//
//  L'ÉTALON HISTORIQUE (défauts n°276/n°277, campagne v6, CLOS) : un
//  Mitarbeiter réel (T4-MA-STORNO) avait vu son PDF de série FUSIONNER
//  Baustelle et Büro (148,00 € au lieu de 88,00 + 60,00 séparés) avant
//  correctif. Cette sonde REJOUE la même famille de clauses (Wortlaut
//  143 : « deux Nachweise indépendants … jamais un total commun »),
//  mais sur un Mitarbeiter P-R01-* (Wortlaut 174 : jamais un salarié
//  réel touché), au niveau de l'écran Nachweis (pas du PDF — canal sous
//  réserve depuis le n°275/276 pour les proben SCHIRM sans lecteur PDF).
//
//  SEMIS DE CE TICK (posé hors de cette sonde, REJOUÉ ici, jamais
//  recréé — scripts/v10/tmp/r01-t50-*.mjs, non committés, scratch) :
//    · P-R01-BUERO (Vollzeit 168h, Grundlohn 20 €/h) reçoit un EINSATZ
//      Baustelle réel (pas un Ausfall) le Mo 24.08.2026 07:00-15:00,
//      fonction 100 SI, sur la Baustelle P-R01-AUSFALLTEST déjà ouverte
//      par le TEST 49 — aucune Baustelle neuve créée. La Schicht a dû
//      être CONFIRMÉE (Bestätigungen → Rückmeldung erfassen →
//      Validieren, stellvertretend par l'Einsatzleitung : une Schicht
//      normale, contrairement à un Ausfall, n'entre au Nachweis qu'une
//      fois confirmée — nachweis.js l.211, hint d'écran).
//    · Un jour Büro validé le Di 25.08.2026, 5h (le jour Büro du
//      21.12.2026, posé par TEST 45, n'est pas touché).
//    · Un Urlaub le Mi 26.08.2026 (Anträge → Abwesenheit erfassen,
//      Geschäftsführung, auto-genehmigt — Wortlaut 96).
//  Aucun Mitarbeiter réel touché ; aucune Baustelle réelle touchée.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-BUERO";
const MONAT = "2026-08";

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function waehleMitarbeiterUndMonat(page, name, monat) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sels[1], monat);
    sels[1].dispatchEvent(new Event("change", { bubbles: true }));
  }, monat);
}

// Zone active : la section qui porte le toggle Baustelle/Büro (n°143) ou,
// à défaut (compte nurBuero), le STUNDENZETTEL lui-même.
const lireEcran = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => x.querySelector(".anw-btns") || /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const zone = s || document.body;
  const toggles = [...zone.querySelectorAll(".anw-btns button")].map((b) => ({ texte: b.innerText.trim(), actif: b.className.includes("on") }));
  const hints = [...zone.querySelectorAll(".hint")].map((h) => h.innerText);
  const panel = [...zone.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const gesamtTr = panel && [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  const gesamt = gesamtTr ? [...gesamtTr.querySelectorAll("td")].pop().innerText.trim() : null;
  const table = [...zone.querySelectorAll("table.tbl")].find((t) => /DATUM/.test((t.querySelector("thead") || {}).innerText || ""));
  const jours = table ? [...table.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim())) : null;
  const kopf = (zone.querySelector(".ln-panel") || {}).innerText || null;
  return { toggles, hints, gesamt, jours, kopf };
});

async function basculerVers(page, libelle) {
  await page.evaluate((lbl) => {
    const btn = [...document.querySelectorAll(".anw-btns button")].find((b) => b.innerText.trim() === lbl);
    btn && btn.click();
  }, libelle);
  await new Promise((r) => setTimeout(r, 1500));
}

export const probe = {
  nom: "lohn-buerolohn-doppelzugehoerigkeit",
  braucht: "sitzung",
  origine: "R01 · TEST 50 (BÜROLOHN ET DOUBLE APPARTENANCE)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await versNachweis(page, o);
    o.ok(pret, "l'écran Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    await waehleMitarbeiterUndMonat(page, MA, MONAT);
    await o.attendre(1800);

    // ---------- 1. Le choix EXISTE : hatBeides (Wortlaut 143) ----------
    const baustelle = await lireEcran(page);
    o.mesure("nachweis_baustelle_aout", baustelle);
    o.ok(Array.isArray(baustelle.toggles) && baustelle.toggles.length === 2,
      `le choix « Nachweis Baustelle / Nachweis Büro » apparaît — ${MA} porte les DEUX (n°143 : « le choix n'apparaît que pour qui fait réellement les deux ») — lu ${JSON.stringify(baustelle.toggles)}`);
    o.ok(!!baustelle.toggles && baustelle.toggles[0].actif && baustelle.toggles[0].texte.includes("Baustelle"),
      "le document Baustelle est actif par défaut");

    // ---------- 2. Le bandeau du n°143 est là, mot pour mot ----------
    const banniere = (baustelle.hints || []).find((h) => /nie zusammengerechnet/.test(h));
    o.ok(!!banniere && /Zwei getrennte Nachweise/.test(banniere) && /ein Urlaubstag ist EIN Tag/.test(banniere),
      `le bandeau du n°143 est affiché mot pour mot — lu ${JSON.stringify(banniere)}`);

    // ---------- 3. Le document Baustelle : l'Einsatz réel + l'Urlaub, RIEN du Büro ----------
    const ligneEinsatz = (baustelle.jours || []).find((r) => (r[1] || "").includes("24.08"));
    o.mesure("ligne_einsatz_baustelle_24_08", ligneEinsatz);
    o.ok(!!ligneEinsatz && /100 SI/.test(ligneEinsatz[2] || ""),
      `l'Einsatz réel du 24.08 (fonction 100 SI, confirmé stellvertretend) porte une ligne au document Baustelle — lu ${JSON.stringify(ligneEinsatz)}`);

    const ligneUrlaub = (baustelle.jours || []).find((r) => (r[1] || "").includes("26.08"));
    o.mesure("ligne_urlaub_baustelle_26_08", ligneUrlaub);
    o.ok(!!ligneUrlaub && /Urlaub/.test(ligneUrlaub[2] || "") && parseFloat((ligneUrlaub[6] || "0").replace(",", ".")) > 0,
      `l'Urlaub du 26.08 porte une ligne PAYÉE au document Baustelle (Wortlaut 143 : les absences y restent, même pour une double appartenance) — lu ${JSON.stringify(ligneUrlaub)}`);

    const ligneBuero25SurBaustelle = (baustelle.jours || []).find((r) => (r[1] || "").includes("25.08"));
    o.mesure("ligne_25_08_absente_du_baustelle", ligneBuero25SurBaustelle || null);
    o.ok(!ligneBuero25SurBaustelle,
      "le jour Büro du 25.08 NE PORTE AUCUNE ligne au document Baustelle — rien ne se mélange");

    o.mesure("gesamt_baustelle_aout", baustelle.gesamt);
    o.ok(baustelle.gesamt === "310,00 €",
      `Lohnkosten-Gesamt du document Baustelle = 15,5 h × 20 €/h (7,5 h Einsatz + 8 h Urlaub) — lu ${baustelle.gesamt}`);

    // ---------- 4. Bascule vers le document Büro ----------
    await basculerVers(page, "🏢 Nachweis Büro");
    const buero = await lireEcran(page);
    o.mesure("nachweis_buero_aout", buero);
    o.ok(!!buero.toggles && buero.toggles[1].actif, "le document Büro devient actif après le clic");

    // ---------- 5. Le document Büro : SEUL le jour Büro, rien du chantier ----------
    const ligneBuero = (buero.jours || []).find((r) => (r[1] || "").includes("25.08"));
    o.mesure("ligne_buero_25_08", ligneBuero);
    o.ok(!!ligneBuero && /Büro/.test(ligneBuero[2] || ""),
      `le jour Büro du 25.08 (5 h) porte sa ligne au document Büro — lu ${JSON.stringify(ligneBuero)}`);

    const ligneEinsatzSurBuero = (buero.jours || []).find((r) => (r[1] || "").includes("24.08"));
    o.mesure("ligne_24_08_absente_du_buero", ligneEinsatzSurBuero || null);
    o.ok(!ligneEinsatzSurBuero, "l'Einsatz Baustelle du 24.08 NE PORTE AUCUNE ligne au document Büro");

    const ligneUrlaubSurBuero = (buero.jours || []).find((r) => (r[1] || "").includes("26.08"));
    o.mesure("ligne_urlaub_absente_du_buero", ligneUrlaubSurBuero || null);
    o.ok(!ligneUrlaubSurBuero,
      "L'URLAUB DU 26.08 N'APPARAÎT PAS UNE SECONDE FOIS au document Büro — un jour de congé ne compte jamais deux fois (clause centrale du TEST 50)");

    o.mesure("gesamt_buero_aout", buero.gesamt);
    o.ok(buero.gesamt === "100,00 €", `Lohnkosten-Gesamt du document Büro = 5 h × 20 €/h, JAMAIS additionné aux 310,00 € du chantier — lu ${buero.gesamt}`);

    // ---------- 6. Les deux comptes d'heures sont bien INDÉPENDANTS ----------
    const hintBuero = (buero.hints || []).find((h) => /Baustellen-Vertrag gilt hier NICHT/.test(h));
    o.ok(!!hintBuero, `le compte AZK du Büro se juge contre SES propres Konditionen, jamais le contrat de chantier — lu ${JSON.stringify(hintBuero)}`);
    const hintBaustelleAzk = (baustelle.hints || []).find((h) => /Unterdeckung/.test(h));
    o.ok(!!hintBaustelleAzk, "le compte AZK du chantier (en manque, 7,5 h Ist sous 168 h Soll) vit sur SA propre chaîne — deux comptes, jamais un seul");

    // ---------- 7. « deux exports » (clause du TEST 50) — le bouton PDF
    // marque chaque document de SA nature (nachweisPdf.js, n°277) et ne
    // plante pas. Le CONTENU du PDF reste sous réserve (n°275/276 : le
    // téléchargement sort du canal de mesure de cette sonde, qui n'arme
    // aucun intercepteur de download) — seul le geste et son toast sont
    // mesurés ici, jamais supposés.
    const exportBuero = await page.evaluate(async () => {
      const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("PDF (Vorlage)"));
      if (!btn) return { ok: false, motif: "bouton PDF absent" };
      btn.click();
      return { ok: true };
    });
    await o.attendre(1500);
    const toastBuero = await page.evaluate(() => { const t = document.querySelector(".toast"); return t ? { texte: t.innerText, type: t.className } : null; });
    o.mesure("export_pdf_buero", { exportBuero, toastBuero });
    o.ok(!!exportBuero.ok && !!toastBuero && /PDF erzeugt/.test(toastBuero.texte) && !/err/.test(toastBuero.type),
      `l'export PDF du document Büro se déclenche sans erreur — lu ${JSON.stringify(toastBuero)}`);

    await basculerVers(page, "🛠 Nachweis Baustelle");
    const exportBaustelle = await page.evaluate(async () => {
      const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("PDF (Vorlage)"));
      if (!btn) return { ok: false, motif: "bouton PDF absent" };
      btn.click();
      return { ok: true };
    });
    await o.attendre(1500);
    const toastBaustelle = await page.evaluate(() => { const t = document.querySelector(".toast"); return t ? { texte: t.innerText, type: t.className } : null; });
    o.mesure("export_pdf_baustelle", { exportBaustelle, toastBaustelle });
    o.ok(!!exportBaustelle.ok && !!toastBaustelle && /PDF erzeugt/.test(toastBaustelle.texte) && !/err/.test(toastBaustelle.type),
      `l'export PDF du document Baustelle se déclenche sans erreur — lu ${JSON.stringify(toastBaustelle)}`);

    await page.screenshot({ path: "v10-r01-test50-buerolohn-doppelzugehoerigkeit.jpeg", type: "jpeg", quality: 70 });
  },
};
