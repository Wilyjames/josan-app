// ============================================================
//  VT10F · LES RECHNUNGEN CONTRE LE MONDE — chaîne C6, « B04 avant et après
//  sa Rechnung ».
//
//  Le monde pose quatre Rechnungen MANUELLES (state:finanzen.rechnungen :
//  RE-VT10F-8001…8004, A-VT10F-800x) de 20 000 / 15 000 / 9 000 / 8 000 € sur
//  B01…B04, période 24.09–07.10.2026 (14 jours), toutes bezahlt. Elles ne viennent PAS
//  du Rechnungsausgang (aucun register n'est chargé sur staging) : la section
//  « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG) » ne se rend donc pas, et
//  c'est juste. Elles se lisent sur Kosten & Erlöse, carte de la Baustelle,
//  « Manuell erfasst : Nr. … · … € · bezahlt ».
//  L'oracle en tire : B03 est DÉFICITAIRE (9 000 − 10 000 = −1 000 €), B04 ne
//  l'est PAS (8 000 − 6 000 = +2 000 €) ; et `b04VorRechnung` dit qu'au
//  03.10, sans Rechnung, B04 devait être « Erlös fehlt » et NON « Defizit »
//  (S-116/S-120). Aujourd'hui la Rechnung est tombée (09.10) : la Rentabilität
//  doit marquer B03 seul dans le rouge et ne signaler AUCUNE Baustelle sans
//  Erlös. Lecture seule.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, BAUSTELLE, eur, norm, anfang, seitenText } from "./_vt10f-gemeinsam.mjs";

const WELT = JSON.parse(readFileSync(fileURLToPath(new URL("../../../../docs/AUTOPILOT/VT10F/WELT-DUMP.json", import.meta.url)), "utf8"));
const FINANZEN = JSON.parse(WELT.dump["state:finanzen"] || "{}");
const RECHNUNGEN = (FINANZEN.rechnungen || []).filter((r) => /^RE-VT10F-/.test(r.nr));

/** « 20.000,00 € » ou « 20000,00 € », espace ou insécable avant le € — un montant tel que l'écran l'écrit. */
const betragMuster = (n) => {
  const [ganz, dez] = Number(n).toFixed(2).split(".");
  const mitPunkt = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, "\\.");
  return `(?:${mitPunkt}|${ganz}),${dez}[   ]*€`;
};

/** Kosten & Erlöse : mode Monat, mois `mk`, onglet Baustellen. */
const monatWaehlen = (page, mk) => page.evaluate((mk) => {
  const b = [...document.querySelectorAll(".seg2 button")].find((x) => /^Monat$/.test((x.innerText || "").trim()));
  if (b && !b.classList.contains("on")) b.click();
  const sel = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((op) => op.value === mk));
  if (!sel) return { select: false, optionen: [...document.querySelectorAll("select.inp")].map((s) => [...s.options].map((op) => op.value).slice(0, 12)) };
  const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  set.call(sel, mk); sel.dispatchEvent(new Event("change", { bubbles: true }));
  const t = [...document.querySelectorAll(".seg2 button")].find((x) => /^Baustellen$/.test((x.innerText || "").trim()));
  if (t && !t.classList.contains("on")) t.click();
  return { select: true, wert: sel.value };
}, mk);

/** Les lignes de la Rentabilität : nom, classe de la ligne (st-neg = défizit). */
const rentabZeilen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /RENTABILITÄT JE BAUSTELLE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  return [...s.querySelectorAll("tbody tr")].map((tr) => ({ name: ((tr.querySelector("td") || {}).innerText || "").trim(), klasse: tr.className || "" }));
});

export const probe = {
  nom: "vt10f-rechnungen-oracle",
  braucht: "sitzung",
  origine: "VT10F · WELT-DUMP state:finanzen.rechnungen (RE-VT10F-8001…8004), orakel.json statistik.B03/B04 + b04VorRechnung — CONTRAT.md chaîne C6",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    o.mesure("rechnungen_monde", RECHNUNGEN.map((r) => [r.nr, r.anr, r.baustelle, r.betrag, r.bezahlt]));
    o.ok(RECHNUNGEN.length === 4, `le monde porte quatre Rechnungen RE-VT10F (lu ${RECHNUNGEN.length})`);

    // ---- Kosten & Erlöse : les quatre Rechnungen manuelles, nommées, chiffrées, bezahlt ----
    const nav = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.ok(nav.ok, `écran Kosten & Erlöse atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    const gesehen = {};
    for (const mk of ["2026-10", "2026-09"]) {
      const w = await monatWaehlen(page, mk);
      o.mesure(`monat_${mk}`, w);
      if (!w.select) continue;
      await o.attendre(1500);
      const txt = norm(await seitenText(page));
      const karten = await page.evaluate(() => ({ karten: document.querySelectorAll(".bst-card").length, tab: [...document.querySelectorAll(".seg2 button.on")].map((b) => b.innerText.trim()) }));
      o.mesure(`schirm_${mk}`, { ...karten, auszuege: (txt.match(/.{0,60}(Manuell erfasst|RE-VT10F|VT10F-B0\d).{0,140}/g) || []).slice(0, 6) });
      for (const r of RECHNUNGEN) {
        if (gesehen[r.nr]) continue;
        const re = new RegExp(`Nr\\. ${r.nr} · ${betragMuster(r.betrag)} · bezahlt`, "i"); // la puce est en capitales par CSS (« NR. … · BEZAHLT »)
        if (re.test(txt)) gesehen[r.nr] = mk;
      }
      if (Object.keys(gesehen).length === RECHNUNGEN.length) break;
    }
    o.mesure("rechnungen_gesehen", gesehen);
    for (const r of RECHNUNGEN) {
      o.ok(!!gesehen[r.nr], `${r.nr} (${r.baustelle}) : « Nr. ${r.nr} · ${eur(r.betrag)} · bezahlt » se lit sur la carte de la Baustelle${gesehen[r.nr] ? " (" + gesehen[r.nr] + ")" : ""}`);
    }

    // ---- Rentabilität : B03 dans le rouge, B04 non ; aucune Baustelle « sans Erlös » ----
    const nav2 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.ok(nav2.ok, `écran Rentabilität je Baustelle atteint${nav2.ok ? "" : " — " + nav2.grund}`);
    if (!nav2.ok) return;
    await o.attendre(2000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Jahr$/i.test((x.innerText || "").trim())); if (b) b.click(); });
    await o.attendre(1200);
    const vorschlag = await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].some((t) => /RECHNUNGEN — LEISTUNGSZEITRAUM/.test(t.innerText || "")));
    o.mesure("vorschlag_section", vorschlag);
    o.ok(!vorschlag, "sans Rechnungsausgang chargé, la section « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG) » ne se rend pas (elle ne lit que le register, jamais les Rechnungen manuelles)");
    const zeilen = await rentabZeilen(page);
    o.mesure("rentab_zeilen", zeilen);
    o.ok(Array.isArray(zeilen) && zeilen.length >= 4, `la Rentabilität rend ses lignes (lu ${zeilen ? zeilen.length : "aucune"})`);
    if (Array.isArray(zeilen)) {
      for (const key of ["B01", "B02", "B03", "B04"]) {
        const z = zeilen.find((x) => x.name.includes(BAUSTELLE[key]));
        const soll = !!ORAKEL.statistik[key].defizit;
        o.ok(!!z && /st-neg/.test(z.klasse) === soll, `${BAUSTELLE[key]} : ${soll ? "DÉFICITAIRE (ligne st-neg)" : "pas déficitaire (ligne sans st-neg)"} — oracle gewinn ${ORAKEL.statistik[key].gewinn} — lu ${z ? JSON.stringify(z.klasse) : "aucune ligne"}`);
      }
    }
    const txt = norm(await seitenText(page));
    const S = ORAKEL.statistik.summe;
    o.ok(new RegExp(`${S.defizitaer} Baustelle\\(n\\) im Minus`).test(txt), `le bandeau compte ${S.defizitaer} Baustelle(n) im Minus (oracle summe.defizitaer)`);
    o.ok(!/ohne erfassten Erlös/.test(txt), "aucune Baustelle « ohne erfassten Erlös » — la Rechnung de B04 est tombée (b04VorRechnung : avant le 09.10, B04 aurait été « Erlös fehlt », jamais « Defizit »)");
    o.mesure("b04_vor_rechnung", { bis: ORAKEL.b04VorRechnung.bis, erloesFehlt: ORAKEL.b04VorRechnung.erloesFehlt, defizit: ORAKEL.b04VorRechnung.defizit, kosten: ORAKEL.b04VorRechnung.kosten });
    o.ok(ORAKEL.b04VorRechnung.erloesFehlt === true && ORAKEL.b04VorRechnung.defizit === false, "l'oracle atteste que B04 sans Rechnung est « Erlös fehlt » et non « Defizit » (S-116/S-120) — l'écran d'après la Rechnung est cohérent avec lui");
  },
};
