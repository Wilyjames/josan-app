// ============================================================
//  VT2609 · LES QUATRE ÉCRANS — le monde prouvé à blanc se voit sur staging.
//
//  Copie généralisée de vt10f-vier-schirme. Cette sonde ne sème rien et ne
//  juge pas l'application : elle relit, sous la session du couloir, que
//  chacun des quatre écrans porte ce que les bancs ont prouvé — sinon un vert
//  à blanc ne dit rien de l'écran (« un banc n'est pas un navigateur »).
//
//  VT10F avait quatre Baustellen en tout ; VT2609 en a SEPT (B01…B07), et la
//  liste des Mitarbeiter/Baustellen à chercher n'est donc jamais recopiée —
//  elle vient de `datensatz.json`. La semaine du Wochenplan à relire (celle
//  qui contient le premier jour du monde, jeudi 24.09.2026) se calcule aussi
//  depuis `periode.von`, plutôt que d'être écrite en dur : ISO, elle court du
//  lundi 21.09 au dimanche 27.09.2026. Les chantiers attendus dans CETTE
//  semaine sont ceux qui portent une Schicht `sonder` entre le 24 et le
//  27.09 (`kalender.mitarbeiter[*].sonder`) — dérivés, jamais recopiés. Fait
//  à noter : contrairement à VT10F (où ce calcul ne retrouvait que trois des
//  quatre Baustellen par la seule `sonder`, la quatrième arrivant en fin de
//  semaine), le sol VT2609 fait travailler du premier jour ses quinze hommes
//  sur ses SEPT chantiers à la fois — la liste dérivée compte donc sept
//  Baustellen, pas un sous-ensemble.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { DATENSATZ, KEYS, BAUSTELLE } from "./_vt2609-gemeinsam.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheLesen, wocheSetzen, monatMarken } from "./_hauswahl.mjs";
// AUDIT 8, 08.10.2026 : le Lohn-Monat (App.jsx LohnMonatView l.16100) choisit
// son mois par une BARRE `.mp` (‹ libellé ›), jamais par un <select> ; la
// recherche de `select` rendait toujours « aucun sélecteur », et le mois
// n'était jugé présent que si son nom traînait quelque part dans la page.
// La barre se parcourt par l'outil commun du Lohn.
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";

const MA = DATENSATZ.mitarbeiter.map((m) => m.name);
const BAUSTELLEN_ALLE = KEYS.map((k) => BAUSTELLE[k]);

/** Le lundi et le dimanche de la semaine ISO qui porte `vonISO` — calcul en
 *  UTC pour ne pas dépendre du fuseau de la machine qui joue la sonde. */
function semaineIso(vonISO) {
  const [jj, mm, dd] = vonISO.split("-").map(Number);
  const d = new Date(Date.UTC(jj, mm - 1, dd));
  const dow = (d.getUTCDay() + 6) % 7; // 0 = lundi … 6 = dimanche
  const lundi = new Date(d); lundi.setUTCDate(d.getUTCDate() - dow);
  const dimanche = new Date(lundi); dimanche.setUTCDate(lundi.getUTCDate() + 6);
  const p2 = (n) => String(n).padStart(2, "0");
  const iso = (dt) => `${dt.getUTCFullYear()}-${p2(dt.getUTCMonth() + 1)}-${p2(dt.getUTCDate())}`;
  const libelle = `${p2(lundi.getUTCDate())}.${p2(lundi.getUTCMonth() + 1)}-${p2(dimanche.getUTCDate())}.${p2(dimanche.getUTCMonth() + 1)}.${String(dimanche.getUTCFullYear()).slice(-2)}`;
  return { libelle, lundiIso: iso(lundi), dimancheIso: iso(dimanche) };
}
const { libelle: WOCHE, dimancheIso: SEMAINE_FIN } = semaineIso(DATENSATZ.periode.von);
const SEMAINE_DEBUT = DATENSATZ.periode.von; // le monde ne porte rien avant son propre début

/** Les chantiers qui ont une Schicht `sonder` entre SEMAINE_DEBUT et
 *  SEMAINE_FIN, dérivés du calendrier — jamais une liste recopiée. */
const BAUSTELLEN_WOCHE = [...new Set(
  Object.values(DATENSATZ.kalender.mitarbeiter || {})
    .flatMap((k) => k.sonder || [])
    .filter((s) => s.datum >= SEMAINE_DEBUT && s.datum <= SEMAINE_FIN && s.baustelle)
    .map((s) => s.baustelle),
)].filter((k) => KEYS.includes(k)).map((k) => BAUSTELLE[k]);

/** Un seuil de tolérance qui garde le RATIO des sondes vt10f (3 des 4
 *  Baustellen pour Wochenplan/Rentabilität = 75 % ; 4 des 6 Mitarbeiter pour
 *  Lohn-Monat ≈ 67 %) plutôt qu'un compte écrit en dur. */
const seuil = (n, ratio) => Math.max(1, Math.ceil(n * ratio));

const texte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const compte = (t, liste) => liste.filter((x) => t.includes(x));

export const probe = {
  nom: "vt2609-vier-schirme",
  braucht: "sitzung",
  origine: "VT2609 · datensatz.json (mitarbeiter, baustellen, kalender.sonder) — cahier §2 (le monde)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // ① Stammdaten : les quinze Mitarbeiter du monde
    const n1 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(n1.ok, "écran Stammdaten atteint");
    await o.attendre(1200);
    const nomsStamm = await page.evaluate(() => [...document.querySelectorAll('td[data-lbl="Name"] input')].map((i) => i.value));
    const maVus = MA.filter((m) => nomsStamm.includes(m));
    o.mesure("stammdaten_vt2609", maVus);
    o.ok(maVus.length === MA.length, `Stammdaten : les ${MA.length} Mitarbeiter VT2609 sont là (vus : ${maVus.length})`);

    // ② Wochenplan, semaine du monde : les chantiers qui y ont une Schicht
    const n2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(n2.ok, "écran Wochenplan atteint");
    await o.attendre(1500);
    // CLAUSE 459 — `.wp select` est une JosanWahl (App.jsx l.3339) : le geste
    // passe par le sélecteur de la maison, qui lit la forme et la nomme. La
    // semaine se cherche par son libellé, comme avant.
    const semaine = await (async () => {
      const r = await wocheSetzen(page, WOCHE);
      if (r.ok) return { ok: true, art: r.art, libelle: r.woche };
      const lu = await wocheLesen(page);
      return { ok: false, art: r.art || null, grund: r.grund,
        options: lu.da ? lu.optionen.map((o) => o.text).slice(0, 8) : [] };
    })();
    o.mesure("woche_gewaehlt", semaine);
    o.ok(semaine.ok, `la semaine ${WOCHE} se choisit dans le Wochenplan${semaine.ok ? "" : " — " + semaine.grund}`);
    await o.attendre(1800);
    const tPlan = await texte(page);
    const bsVus = compte(tPlan, BAUSTELLEN_WOCHE);
    o.mesure("wochenplan_baustellen", { attendues: BAUSTELLEN_WOCHE, vues: bsVus });
    o.ok(bsVus.length >= seuil(BAUSTELLEN_WOCHE.length, 0.75), `Wochenplan ${WOCHE} : les Baustellen VT2609 de cette semaine sont posées (attendues ${BAUSTELLEN_WOCHE.length}, vues : ${bsVus.join(", ") || "aucune"})`);

    // ③ Lohn-Monat : le premier mois de la période porte les Mitarbeiter du monde
    const MOIS1 = DATENSATZ.periode.monate[0]; // "2026-09" — jamais recopié en dur
    const n3 = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(n3.ok, "écran Lohn-Monat atteint");
    await o.attendre(1800);
    const moisLibelle = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" })
      .format(new Date(Date.UTC(Number(MOIS1.slice(0, 4)), Number(MOIS1.slice(5, 7)) - 1, 1)));
    const marken = monatMarken(MOIS1);
    const muster = new RegExp("^(?:" + (marken.length ? marken : [moisLibelle]).join("|") + ")$", "i");
    const moisOk = await monatSuchenNachLabel(page, o, muster);
    o.mesure("lohnmonat_premier_mois", moisOk);
    await o.attendre(1800);
    // Les noms se lisent ENTIERS dans les lignes `tr.lm-row` du tableau
    // (App.jsx l.16151), pas par le prénom seul n'importe où dans la page :
    // « Jonas » se lirait dans un menu, un fil ou un toast.
    const lignes = await page.evaluate(() => [...document.querySelectorAll("tr.lm-row")]
      .map((r) => (((r.querySelector("td") || {}).innerText) || "").replace(/\s+/g, " ").trim()));
    const maLohn = MA.filter((m) => lignes.some((l) => l.includes(m)));
    o.mesure("lohnmonat_vt2609", maLohn);
    // Le mois est PRÉSENT quand la barre s'est posée dessus et le relit.
    const moisPresent = !!moisOk.trouve;
    o.ok(moisPresent && maLohn.length >= seuil(MA.length, 2 / 3), `Lohn-Monat ${moisLibelle} : les Mitarbeiter VT2609 y ont une ligne (mois ${moisPresent ? "à l'écran" : "ABSENT"}, vus : ${maLohn.length}/${MA.length})`);

    // ④ Rentabilité : les sept Baustellen du monde et leur Erlös
    const n4 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(n4.ok, "écran Rentabilität atteint");
    await o.attendre(2000);
    const tStat = await texte(page);
    const bsStat = compte(tStat, BAUSTELLEN_ALLE);
    o.mesure("rentabilitaet_vt2609", bsStat);
    o.ok(bsStat.length >= seuil(BAUSTELLEN_ALLE.length, 0.75), `Rentabilität : les Baustellen VT2609 apparaissent (vues : ${bsStat.join(", ") || "aucune"})`);
  },
};
