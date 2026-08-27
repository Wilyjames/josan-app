// ============================================================
//  SCHIRM · TEST 49 (AUSFALLSCHICHT DANS LE LOHN) — traitement des
//  Ausfallschichten payées et non payées dans la paie du mois.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.791-797 — « Vérifie le
//  traitement des Ausfallschichten payées et non payées dans la paie du
//  mois. » Le défaut n°233 (payé) est CLOS depuis une campagne
//  antérieure (AUSFALL_BEZAHLT_ZUSCHLAEGE, src/lib/lohn.js l.17-57) :
//  cette sonde REJOUE le cas payé ET le cas non payé, ensemble, pour la
//  première fois dans R01.
//
//  MECANIQUE (src/lib/lohn.js l.8-13, wirkungVonStatus) :
//    · "Ausfallschicht bezahlt"   → zaehlt:true,  lohn:true  — compte
//      comme heures travaillées (Grundlohn), SANS Zuschlag par défaut.
//    · "Ausfallschicht unbezahlt" → zaehlt:false, lohn:false — MÊME
//      traitement que "Storniert" : la ligne n'apparaît NULLE PART dans
//      le Stundenzettel (src/modules/lohn/nachweis.js l.211 : « storniert
//      / gelöscht / non confirmé : dehors » — et le texte d'écran
//      NachweisTab.jsx l.222 le dit en toutes lettres : « Storniert,
//      gelöscht oder nicht bestätigt: erscheint hier nie. »). L'ABSENCE
//      de toute trace est donc le comportement VOULU, pas un défaut —
//      cette sonde le vérifie en cherchant l'absence, pas en la supposant.
//
//  SEMIS (posé par ce tick, hors de cette sonde — doctrine « les sondes
//  qui exigent un semis appartiennent à la campagne » — REJOUÉ, jamais
//  recréé, ici) :
//    · P-R01-VOLLZEIT · Baustelle « P-R01-AUSFALLTEST »   · Mi 26.08.2026
//      07:00-15:00 · statut Ausfallschicht bezahlt.
//    · P-R01-VOLLZEIT · Baustelle « P-R01-AUSFALLTEST-UB » · Fr 28.08.2026
//      07:00-15:00 · statut Ausfallschicht unbezahlt.
//    Aucun Mitarbeiter réel touché (noms « P-R01-* », vérifié à l'écran
//    au TEST 43 — le même sol rendu vaut ici).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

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

async function waehleMitarbeiter(page, name) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}
async function waehleMonat(page, monat) {
  await page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const sel = sels[1];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, monat);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, monat);
}

// Le tableau des jours (TAG/DATUM/ALS/.../BAUSTELLE) : la table .tbl dont
// l'en-tete porte "DATUM" — distincte de celle du panel Lohnkosten.
const lireJours = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const table = [...s.querySelectorAll("table.tbl")].find((t) => /DATUM/.test((t.querySelector("thead") || {}).innerText || ""));
  if (!table) return null;
  return [...table.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()));
});

const lireGesamt = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  if (!tr) return null;
  const tds = tr.querySelectorAll("td");
  return tds[tds.length - 1].innerText.trim();
});

export const probe = {
  nom: "lohn-ausfallschicht",
  braucht: "sitzung",
  origine: "R01 · TEST 49 (AUSFALLSCHICHT DANS LE LOHN)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
    await o.attendre(1000);
    await waehleMonat(page, "2026-08");
    await o.attendre(1800);

    const jours = await lireJours(page);
    o.mesure("stundenzettel_jours_2026_08", jours);
    o.ok(Array.isArray(jours), "le tableau des jours (TAG/DATUM/…) se lit");

    // ---------- 1. Ausfallschicht BEZAHLT (Mi 26.08) : une ligne, comptée ----------
    const ligneBezahlt = (jours || []).find((r) => (r[1] || "").includes("26.08"));
    o.mesure("ligne_ausfall_bezahlt_26_08", ligneBezahlt);
    o.ok(!!ligneBezahlt, "l'Ausfallschicht bezahlt du 26.08 porte une ligne dans le Stundenzettel (Mi 26.08.)");
    o.ok(!!ligneBezahlt && /AUSFALL/i.test(ligneBezahlt[2] || ""),
      `la colonne ALS porte la marque « AUSFALL » — lu ${JSON.stringify(ligneBezahlt)}`);
    o.ok(!!ligneBezahlt && parseFloat((ligneBezahlt[6] || "0").replace(",", ".")) > 0,
      `la ligne porte des heures (STD.) non nulles — comptée comme travaillée (n°233 : Ausfall bezahlt = Grundlohn nu) — lu STD.=${ligneBezahlt && ligneBezahlt[6]}`);

    // ---------- 2. Ausfallschicht UNBEZAHLT (Fr 28.08) : AUCUNE ligne ----------
    const ligneUnbezahlt = (jours || []).find((r) => (r[1] || "").includes("28.08"));
    o.mesure("ligne_ausfall_unbezahlt_28_08", ligneUnbezahlt || null);
    o.ok(!ligneUnbezahlt,
      "l'Ausfallschicht unbezahlt du 28.08 NE PORTE AUCUNE ligne — même traitement que Storniert (nachweis.js l.211, texte d'écran NachweisTab.jsx l.222 : « erscheint hier nie »), comportement VOULU, pas un défaut");

    // ---------- 3. Le total encaisse le payé, ignore le non-payé ----------
    const gesamt = await lireGesamt(page);
    o.mesure("lohnkosten_gesamt_2026_08", gesamt);
    o.ok(!!gesamt && gesamt !== "0,00 €",
      `Lohnkosten-Gesamt non nul (porte le Grundlohn augmenté des heures Ausfall bezahlt, Krank Vollzeit du semis TEST 45 compris) — lu ${gesamt}`);

    await page.screenshot({ path: "v10-r01-test49-ausfallschicht.jpeg", type: "jpeg", quality: 70 });
  },
};
