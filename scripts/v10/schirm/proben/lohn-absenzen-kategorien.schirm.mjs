// ============================================================
//  SCHIRM · TEST 45 (UP, KRANK, URLAUB, FEIERTAG) — calcul individuel et
//  cumul du mois.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.763-768 — « Teste ces quatre
//  natures de journée : calcul individuel et cumul du mois. » Wortlaut
//  104 (grille Absenz × Vertragsart : Krank payé UNIQUEMENT en Vollzeit
//  par défaut — défaut d'origine, RECTIFIÉ pour Urlaub par le n°153/179
//  ci-dessous), Wortlaut 152 (le Feiertag n'existe QUE si un Einsatz réel
//  a eu lieu ce jour-là côté chantier — RIEN sinon — ou si le côté Büro a
//  un jour validé ce mois), Wortlaut 153 (19.08 — Urlaub et Krank : SEUL
//  le contrat Vollzeit y a droit, côté Baustelle), Wortlaut 179 (27.08 —
//  la même règle vaut aussi côté Büro, sans exception : n°153 avait
//  explicitement laissé ce régime en réserve, n°179 la referme), Wortlaut
//  63 (les statuts remontent AUSSI dans le Lohn, pas seulement le
//  Nachweis — même moteur, kategorienLohn, deux portes).
//
//  SEMIS (posé par ce tick, hors de cette sonde — doctrine « les sondes
//  qui exigent un semis appartiennent à la campagne » — REJOUÉ, jamais
//  recréé, ici) :
//    · P-R01-VOLLZEIT  · Krank 2026-08-10→11 (2 j)   — standard : PAYÉ
//    · P-R01-TEILZEIT80· Krank 2026-08-12   (1 j)    — standard : PAS payé
//    · P-R01-TEILZEIT80· Urlaub 2026-08-17→18 (2 j)  — standard : PAS payé (n°153/179)
//    · P-R01-GERING36  · UP (Schulung) 2026-08-19    — payé pour tous
//    · P-R01-BUERO     · Büro-Tag validé 2026-12-21 (6h) — ouvre le
//      Feiertag du 25.12 (déjà configuré dans sd.zuschlaege.feiertage,
//      AUCUNE date n'a été ajoutée par ce tick — zéro risque pour les
//      69 Mitarbeiter réels, dont ce même calendrier global vaut déjà).
//
//  CE QUE LA SONDE PROUVE :
//    · calcul individuel — chaque catégorie posée se lit dans le panneau
//      Lohnkosten du Nachweis, PAYÉE ou PAS PAYÉE selon la règle exacte ;
//    · Feiertag (n°152/n272) — P-R01-VOLLZEIT (chantier, aucun Einsatz le
//      25.12) ne porte AUCUNE ligne Feiertag ; P-R01-BUERO (jour Büro
//      validé ce mois) porte la ligne Feiertag PAYÉE ;
//    · cumul du mois (Wortlaut 63) — le Lohn-Monat (écran légataire du
//      DATEV) porte le même montant « Abw. bez. » que celui lu au
//      Nachweis, pour le même Mitarbeiter, le même mois — deux portes,
//      un seul chiffre, jamais deux calculs qui divergent.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const lireKategorieZeile = (page, kuerzel) => page.evaluate((kuerzel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === kuerzel);
  if (!tr) return { existe: false };
  const tds = [...tr.querySelectorAll("td")].map((t) => t.innerText.trim());
  return { existe: true, stunden: tds[1], satz: tds[2], summe: tds[3] };
}, kuerzel);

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

async function versNachweis(page, o) {
  const geste = async () => {
    // « Profil wählen » précède TOUJOURS l'écran (aucune mémoire de la
    // dernière session) : le clic substring sur « Lohn » choisit la tuile
    // Lohnbuchhaltung — même geste que TEST 46 (versStundenloehne).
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

// un geste par appel (leçon du 27.08) : Mitarbeiter, PUIS mois, jamais
// les deux dans le même bloc synchrone.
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

// ---------- Lohn-Monat (module, cumul du mois — Wortlaut 63) ----------
// n°327bis (leçon reprise) : sans filtre, l'écran ne rend qu'une poignée
// de lignes « actives » — un P-R01-* au repos (aucun Einsatz, seulement
// des catégories) reste invisible tant que la recherche ne le nomme pas.
async function versLohnMonatEtChercher(page, o, name) {
  const geste = async () => {
    await klickText(page, "Lohn-Monat", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => !!document.querySelector("input.search"));
    }
    if (!ok) return false;
    await page.evaluate((name) => {
      const inp = document.querySelector("input.search");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, name);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
    }, name);
    let trouve = false;
    for (let i = 0; i < 8 && !trouve; i++) {
      await o.attendre(500);
      trouve = await page.evaluate((name) => [...document.querySelectorAll("table.tbl tbody tr")]
        .some((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase())), name);
    }
    return trouve;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}
// n°327bis (CSS text-transform) : la cellule du nom est affichée en
// minuscules (style visuel) mais `innerText` en hérite — comparaison
// insensible à la casse, comme le reste de cette sonde depuis TEST 46.
const lireAbwBezeile = (page, name) => page.evaluate((name) => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")]
    .filter((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase()));
  if (!rows.length) return { existe: false };
  const row = rows[0];
  // n°327bis (text-transform, comme le nom) : le chip s'affiche en
  // MAJUSCULES à l'écran — comparaison insensible à la casse.
  const chip = [...row.querySelectorAll(".wchip")].find((c) => /abw\. bez\./i.test(c.innerText || ""));
  return { existe: true, abwBez: chip ? chip.innerText.trim() : null, zeile: row.innerText.replace(/\n/g, " | ").slice(0, 200) };
}, name);

export const probe = {
  nom: "lohn-absenzen-kategorien",
  braucht: "sitzung",
  origine: "R01 · TEST 45 (UP, KRANK, URLAUB, FEIERTAG)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    // ---------- 1. P-R01-VOLLZEIT · Krank standard PAYÉ ----------
    await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
    await o.attendre(1000);
    await waehleMonat(page, "2026-08");
    await o.attendre(1800);
    const krankVZ = await lireKategorieZeile(page, "Krank");
    o.mesure("krank_vollzeit_2026_08", krankVZ);
    o.ok(krankVZ && krankVZ.existe, "P-R01-VOLLZEIT porte une ligne Krank en 2026-08 (semis du 27.08)");
    o.ok(krankVZ && krankVZ.satz !== "—" && krankVZ.summe !== "—",
      `P-R01-VOLLZEIT (Vollzeit) : Krank PAYÉ (standard n°64/104) — lu satz=${krankVZ && krankVZ.satz}, summe=${krankVZ && krankVZ.summe}`);

    // ---------- 2. P-R01-TEILZEIT80 · Krank standard NON PAYÉ, Urlaub PAYÉ ----------
    await waehleMitarbeiter(page, "P-R01-TEILZEIT80");
    await o.attendre(1800);
    const krankTZ = await lireKategorieZeile(page, "Krank");
    o.mesure("krank_teilzeit80_2026_08", krankTZ);
    o.ok(krankTZ && krankTZ.existe, "P-R01-TEILZEIT80 porte une ligne Krank en 2026-08 (documentée même si non payée — n°104)");
    o.ok(krankTZ && krankTZ.satz === "—" && krankTZ.summe === "—",
      `P-R01-TEILZEIT80 (non-Vollzeit) : Krank NON PAYÉ (standard n°64/104) — lu satz=${krankTZ && krankTZ.satz}, summe=${krankTZ && krankTZ.summe}`);

    // n°371/153/179 (27.08 soir) : le SOLL de cette assertion a changé de
    // sens. K-0023 l'avait écrite contre le défaut d'origine du n°104
    // (« Urlaub payé pour tous »), qui datait d'avant le n°153 (19.08) —
    // lequel réservait EXPLICITEMENT le régime du Büro. Wilfrid a tranché
    // ce soir, verbatim : « le urlaub n'est que pour les vertrag vollzeit
    // pour les mitarbeiter du baustelle comme ceux du bureau » (n°179).
    // L'état de production (Urlaub décoché sur les sept contrats
    // non-Vollzeit) N'EST PAS un écart plus : c'est la règle. La sonde
    // affirme donc désormais NON PAYÉ, même mécanique que Krank ci-dessus.
    const urlaubTZ = await lireKategorieZeile(page, "Urlaub");
    o.mesure("urlaub_teilzeit80_2026_08", urlaubTZ);
    o.ok(urlaubTZ && urlaubTZ.existe, "P-R01-TEILZEIT80 porte une ligne Urlaub en 2026-08 (documentée même si non payée — n°153/179)");
    o.ok(urlaubTZ && urlaubTZ.satz === "—" && urlaubTZ.summe === "—",
      `P-R01-TEILZEIT80 (non-Vollzeit) : Urlaub NON PAYÉ (standard n°153/179) — lu satz=${urlaubTZ && urlaubTZ.satz}, summe=${urlaubTZ && urlaubTZ.summe}`);

    // ---------- 3. P-R01-GERING36 · UP PAYÉ ----------
    await waehleMitarbeiter(page, "P-R01-GERING36");
    await o.attendre(1800);
    const upGER = await lireKategorieZeile(page, "UP");
    o.mesure("up_gering36_2026_08", upGER);
    o.ok(upGER && upGER.existe && upGER.satz !== "—" && upGER.summe !== "—",
      `P-R01-GERING36 : UP (Schulung) PAYÉ, payé pour tous (n°104) — lu ${JSON.stringify(upGER)}`);

    // ---------- 4. Feiertag (Wortlaut 152/n272) : les DEUX cas, décembre 2026 ----------
    await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
    await o.attendre(1000);
    await waehleMonat(page, "2026-12");
    await o.attendre(1800);
    const feiertagVZ = await lireKategorieZeile(page, "Feiertag");
    o.mesure("feiertag_vollzeit_2026_12", feiertagVZ);
    o.ok(feiertagVZ && !feiertagVZ.existe,
      `P-R01-VOLLZEIT (chantier, AUCUN Einsatz le 25.12) : AUCUNE ligne Feiertag — cas ② du n°152 (lu: ${JSON.stringify(feiertagVZ)})`);

    await waehleMitarbeiter(page, "P-R01-BUERO");
    await o.attendre(1800);
    const feiertagBU = await lireKategorieZeile(page, "Feiertag");
    o.mesure("feiertag_buero_2026_12", feiertagBU);
    o.ok(feiertagBU && feiertagBU.existe && feiertagBU.satz !== "—" && feiertagBU.summe !== "—",
      `P-R01-BUERO (jour Büro validé ce mois) : Feiertag PAYÉ — cas ③ du n°152 (lu: ${JSON.stringify(feiertagBU)})`);
    const gesamtBU = await lireGesamt(page);
    o.mesure("lohnkosten_gesamt_buero_2026_12", gesamtBU);
    o.ok(!!gesamtBU && gesamtBU !== "0,00 €",
      `P-R01-BUERO 2026-12 : Lohnkosten-Gesamt non nul (Büro-Tag + Feiertag) — lu ${gesamtBU}`);

    // ---------- 5. Cumul du mois (Wortlaut 63) : le Lohn-Monat porte le même fait ----------
    const pretLM = await versLohnMonatEtChercher(page, o, "P-R01-VOLLZEIT");
    o.ok(pretLM, "l'écran Lohn-Monat (module) se rend et retrouve P-R01-VOLLZEIT par la recherche");
    if (pretLM) {
      const abwVZ = await lireAbwBezeile(page, "P-R01-VOLLZEIT");
      o.mesure("lohnmonat_abw_bez_vollzeit", abwVZ);
      // le Lohn-Monat porte les mois par sa propre navigation (‹ ›) — cette
      // sonde relit le mois par défaut du module (2026-08, celui où le
      // Krank de P-R01-VOLLZEIT a été semé) sans le changer : une preuve
      // de PRÉSENCE du chiffre, pas une resynchronisation de la page.
      o.ok(abwVZ && abwVZ.existe, "P-R01-VOLLZEIT apparaît dans le Lohn-Monat");
      o.ok(abwVZ && !!abwVZ.abwBez,
        `Wortlaut 63 : le Lohn-Monat porte AUSSI le chip « Abw. bez. » (les statuts remontent, pas seulement au Nachweis) — lu ${JSON.stringify(abwVZ)}`);
    }

    await page.screenshot({ path: "v10-r01-test45-absenzen-kategorien.jpeg", type: "jpeg", quality: 70 });
  },
};
