// ============================================================
//  VT2609 · LES RECHNUNGEN CONTRE LE MONDE — huit Rechnungen, sept chantiers,
//  deux qui attendent la leur.
//
//  Copie généralisée de vt10f-rechnungen-oracle. VT10F lisait ses quatre
//  Rechnungen dans un DUMP DE STAGING (docs/AUTOPILOT/VT10F/WELT-DUMP.json,
//  `state:finanzen.rechnungen`) parce que son datensatz.json ne les portait
//  que noyées dans chaque `baustellen[].rechnung`. VT2609 les porte déjà à
//  plat, au niveau racine (`datensatz.json rechnungen`, HUIT lignes —
//  welt.rechnungen = 8) : B01/B02/B04/B06 sont facturés dès la phase A1,
//  B03 porte en plus un Nachtrag (RE-VT2609-9003-N1, phase A3), et B05/B07
//  ne reçoivent leur Rechnung qu'en A3 (05/06.10) — avant quoi ils sont
//  UNVOLLSTÄNDIG (`orakel.json vorRechnungen`, l'équivalent du `b04VorRechnung`
//  de VT10F, ici sur DEUX chantiers). Aucun dump de staging n'existe encore
//  pour VT2609 : cette sonde lit donc `datensatz.rechnungen` directement,
//  une source plus simple et tout aussi fiable. Elle relit Kosten & Erlöse
//  puis la Rentabilität — pour CHAQUE Baustelle du monde, jamais une liste de
//  quatre écrite en dur. Lecture seule.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, DATENSATZ, KEYS, BAUSTELLE, eur, norm, anfang, seitenText } from "./_vt2609-gemeinsam.mjs";
import { monatSetzen } from "./_hauswahl.mjs";

const RECHNUNGEN = DATENSATZ.rechnungen || [];

/** « 20.000,00 € » ou « 20000,00 € », espace ou insécable avant le € — un montant tel que l'écran l'écrit. */
const betragMuster = (n) => {
  const [ganz, dez] = Number(n).toFixed(2).split(".");
  const mitPunkt = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, "\\.");
  return `(?:${mitPunkt}|${ganz}),${dez}[   ]*€`;
};

/** Kosten & Erlöse : mode Monat, mois `mk`, onglet Baustellen.
 *  AUDIT 8, 08.10.2026 : le mois de FinanzenView (App.jsx l.16708) est une
 *  JosanWahl dont l'option porte `monthLabel(m)` et la valeur `m` ; la
 *  recherche de `select.inp` ne trouvait plus rien et chaque mois sortait
 *  `select: false`, si bien qu'aucune Rechnung n'était jamais cherchée. Le
 *  mois se pose par `monatSetzen` (libellé recalculé, égalité stricte), dans
 *  la barre `.plan-toolbar` dont c'est la seule liste en mode Monat. */
async function monatWaehlen(page, o, mk) {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => /^Monat$/.test((x.innerText || "").trim()));
    if (b && !b.classList.contains("on")) b.click();
  });
  await o.attendre(600);
  const r = await monatSetzen(page, o, { innerhalb: ".plan-toolbar", index: 0 }, mk);
  if (!r.ok) return { select: false, art: r.art, grund: r.grund };
  await page.evaluate(() => {
    const t = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((x) => /^Baustellen$/.test((x.innerText || "").trim()));
    if (t && !t.classList.contains("on")) t.click();
  });
  return { select: true, art: r.art, wert: r.text, marke: r.marke };
}

/** Les lignes de la Rentabilität : nom, classe de la ligne (st-neg = défizit). */
const rentabZeilen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /RENTABILITÄT JE BAUSTELLE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  return [...s.querySelectorAll("tbody tr")].map((tr) => ({ name: ((tr.querySelector("td") || {}).innerText || "").trim(), klasse: tr.className || "" }));
});

export const probe = {
  nom: "vt2609-rechnungen-oracle",
  braucht: "sitzung",
  origine: "VT2609 · datensatz.json rechnungen (8), orakel.json statistik + vorRechnungen (B05/B07) — cahier chaîne Rechnungen",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    o.mesure("rechnungen_monde", RECHNUNGEN.map((r) => [r.nr, r.baustelle, r.betrag, r.bezahlt, r.phase]));
    o.ok(RECHNUNGEN.length === ORAKEL.welt.rechnungen, `le monde porte ${ORAKEL.welt.rechnungen} Rechnungen RE-VT2609 (oracle welt.rechnungen) — lu ${RECHNUNGEN.length}`);

    // ---- Kosten & Erlöse : les huit Rechnungen, nommées, chiffrées, bezahlt ----
    const nav = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.ok(nav.ok, `écran Kosten & Erlöse atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    const gesehen = {};
    for (const mk of [...ORAKEL.periode.monate].reverse()) {
      const w = await monatWaehlen(page, o, mk);
      // Un mois que la liste n'offre pas reste une MESURE (son motif est dans
      // `w.grund`), comme avant : la recette ne juge que les Rechnungen.
      o.mesure(`monat_${mk}`, w);
      if (!w.select) continue;
      await o.attendre(1500);
      const txt = norm(await seitenText(page));
      const karten = await page.evaluate(() => ({ karten: document.querySelectorAll(".bst-card").length, tab: [...document.querySelectorAll(".seg2 button.on")].map((b) => b.innerText.trim()) }));
      o.mesure(`schirm_${mk}`, { ...karten, auszuege: (txt.match(/.{0,60}(Manuell erfasst|RE-VT2609|VT2609-B0\d).{0,140}/g) || []).slice(0, 6) });
      for (const r of RECHNUNGEN) {
        if (gesehen[r.nr]) continue;
        const statut = r.bezahlt ? "bezahlt" : "offen";
        const re = new RegExp(`Nr\\. ${r.nr} · ${betragMuster(r.betrag)} · ${statut}`, "i"); // la puce est en capitales par CSS (« NR. … · BEZAHLT »)
        if (re.test(txt)) gesehen[r.nr] = mk;
      }
      if (Object.keys(gesehen).length === RECHNUNGEN.length) break;
    }
    o.mesure("rechnungen_gesehen", gesehen);
    for (const r of RECHNUNGEN) {
      o.ok(!!gesehen[r.nr], `${r.nr} (${r.baustelle}) : « Nr. ${r.nr} · ${eur(r.betrag)} · ${r.bezahlt ? "bezahlt" : "offen"} » se lit sur la carte de la Baustelle${gesehen[r.nr] ? " (" + gesehen[r.nr] + ")" : ""}`);
    }

    // ---- Rentabilität : chaque chantier dans le rouge que dit l'oracle, et
    //      lui seul ; aucune Baustelle « sans Erlös » (les deux tardives —
    //      B05/B07 — ont déjà leur Rechnung au moment du test) ----
    const nav2 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(nav2.ok, `écran Rentabilität je Baustelle atteint${nav2.ok ? "" : " — " + nav2.grund}`);
    if (!nav2.ok) return;
    await o.attendre(2000);
    // AUDIT 8 : « Jahr » se pose sur le PeriodSwitch (StatistikBereich.jsx
    // l.204, quatrième bouton de `.st-period .seg`), pas sur le premier bouton
    // « Jahr » de la page, et il se relit.
    await page.evaluate(() => {
      const bs = [...document.querySelectorAll(".st-period .seg button")];
      if (bs.length === 4 && !bs[3].classList.contains("on")) bs[3].click();
    });
    await o.attendre(1200);
    const jahrOn = await page.evaluate(() => {
      const bs = [...document.querySelectorAll(".st-period .seg button")];
      return bs.length === 4 && bs[3].classList.contains("on");
    });
    o.ok(jahrOn, "la période « Jahr » est posée et relue sur le PeriodSwitch de la Rentabilität");
    const vorschlag = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].some((t) => /RECHNUNGEN — LEISTUNGSZEITRAUM/.test(t.innerText || "")));
    o.mesure("vorschlag_section", vorschlag);
    o.ok(!vorschlag, "sans Rechnungsausgang chargé, la section « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG) » ne se rend pas (elle ne lit que le register, jamais les Rechnungen manuelles)");
    const zeilen = await rentabZeilen(page);
    o.mesure("rentab_zeilen", zeilen);
    o.ok(Array.isArray(zeilen) && zeilen.length >= KEYS.length, `la Rentabilität rend ses lignes (lu ${zeilen ? zeilen.length : "aucune"})`);
    if (Array.isArray(zeilen)) {
      for (const key of KEYS) {
        const z = zeilen.find((x) => x.name.includes(BAUSTELLE[key]));
        const soll = !!ORAKEL.statistik[key].defizit;
        o.ok(!!z && /st-neg/.test(z.klasse) === soll, `${BAUSTELLE[key]} : ${soll ? "DÉFICITAIRE (ligne st-neg)" : "pas déficitaire (ligne sans st-neg)"} — oracle gewinn ${ORAKEL.statistik[key].gewinn} — lu ${z ? JSON.stringify(z.klasse) : "aucune ligne"}`);
      }
    }
    const txt = norm(await seitenText(page));
    const S = ORAKEL.statistik.summe;
    o.ok(new RegExp(`${S.defizitaer} Baustelle\\(n\\) im Minus`).test(txt), `le bandeau compte ${S.defizitaer} Baustelle(n) im Minus (oracle summe.defizitaer)`);
    o.ok(!/ohne erfassten Erlös/.test(txt), "aucune Baustelle « ohne erfassten Erlös » — B05 et B07 ont déjà reçu leur Rechnung (oracle summe.erloesFehlt = 0)");
    // vorRechnungen : simple cohérence interne de l'oracle — à l'arrêt P2
    // (03.10), B05 et B07 étaient « Erlös fehlt » et non « Defizit » (cahier
    // §4 T), exactement comme b04VorRechnung pour VT10F.
    for (const key of Object.keys(ORAKEL.vorRechnungen).filter((k) => KEYS.includes(k))) {
      const v = ORAKEL.vorRechnungen[key];
      o.mesure(`vor_rechnung_${key}`, v);
      o.ok(v.erloesFehlt === true && v.defizit === false, `l'oracle atteste que ${BAUSTELLE[key]} sans Rechnung (au 2026-10-03) est « Erlös fehlt » et non « Defizit » — l'écran d'après la Rechnung est cohérent avec lui`);
    }
  },
};
