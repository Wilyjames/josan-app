// ============================================================
//  VT2609 · COUP D'ŒIL (lecture seule) AVANT LE MONATSABSCHLUSS — les écrans
//  que rz-lohn-monatsabschluss et rz-abschluss-sperre vont toucher, LUS tels
//  qu'ils sont, sans un seul clic d'action : sections, chips, boutons, lignes,
//  champs. Sert à vérifier les sélecteurs sur le build servi avant de fermer
//  un mois de paie pour de bon. Aucune écriture : navigation et segments
//  seulement (params.profil : « lohn » ou « statistiker »).
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, wartenAufText } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { anfangLohn, segment, zumLohnMonatSeptember, zumBueroSeptember, abschlussLesen, bueroLesen, bisWahr } from "./_rz-abschluss-gemeinsam.mjs";

const abzugZeilenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((x) => /KRAFTSTOFF-ABZÜGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { da: false, titres: [...document.querySelectorAll("section.sec .sec-t")].map((t) => n(t.innerText)) };
  const zeilen = [...sec.querySelectorAll("tr, .kf-item, .abz-zeile, li")].map((z) => ({ text: n(z.innerText).slice(0, 160), knoepfe: [...z.querySelectorAll("button")].map((b) => n(b.innerText)) })).filter((z) => z.knoepfe.length && /€/.test(z.text));
  return { da: true, zeilen: zeilen.slice(0, 10) };
});

const praesenzLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".pkx-card")].slice(0, 12).map((c) => ({
    tag: n((c.querySelector(".pkx-h .pkx-tag") || {}).innerText), status: n((c.querySelector(".pkx-h .wchip") || {}).innerText),
    personen: [...c.querySelectorAll(".anw-btns")].slice(0, 3).map((bt) => ({ on: n(((bt.querySelector("button.anw.on") || {}).innerText) || ""), knoepfe: [...bt.querySelectorAll("button.anw")].map((b) => n(b.innerText)) })),
    aktionen: [...c.querySelectorAll(".pkx-actions button")].map((b) => n(b.innerText)),
  }));
});

async function blickLohn(page, o, g) {
  const weg = await zumLohnMonatSeptember(page, o);
  o.mesure("blick:weg", weg);
  if (!weg.ok) return gesteErgebnis(o, g, "BLOCKED", weg, weg.grund);
  o.mesure("blick:abschluss", await abschlussLesen(page));
  o.mesure("blick:sektionen", await page.evaluate(() => [...document.querySelectorAll("section.sec .sec-t")].map((t) => (t.innerText || "").trim())));
  o.mesure("blick:segmente", await page.evaluate(() => [...document.querySelectorAll(".plan-toolbar .seg2 button")].map((b) => (b.innerText || "").trim())));
  o.mesure("blick:buero_weg", await zumBueroSeptember(page, o));
  const buero = (await bisWahr(() => bueroLesen(page), (l) => l.da && l.zeilen.length > 0, 20)).lu;
  o.mesure("blick:buero", buero && { ...buero, boutons: [...new Set(buero.boutons)], zeilen: buero.zeilen.filter((z) => /^2026-09-(29|30)/.test(z.tds[0]) || /M01/.test(z.tds[1])).slice(0, 6), zeilen_nb: buero.zeilen.length });
  await segment(page, "Abzüge");
  await wartenAufText(page, "KRAFTSTOFF-ABZÜGE", 15);
  o.mesure("blick:abzuege", await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".kf-saldozeile")].map((z) => ({ nom: n((z.querySelector(".kf-saldozeile-n") || {}).innerText || ""), betrag: n((z.querySelector(".kf-bew-b") || {}).innerText || ""), chip: n((z.querySelector(".kf-chip") || {}).innerText || ""), knoepfe: [...z.querySelectorAll("button")].map((b) => n(b.innerText)), text: n(z.innerText).slice(0, 120) }));
  }));
  await segment(page, "Nachweis");
  await warten(1200);
  // 08.10.2026, audit 3 : depuis la clause 459 les listes de l'écran sont des
  // JosanWahl (un bouton `.jw-knopf`, options seulement feuille ouverte) ; un
  // relevé de `select.inp` seul rendait une liste vide qui se lisait comme une
  // absence. On relève les deux formes, et la forme est nommée.
  o.mesure("blick:nachweis", await page.evaluate(() => ({
    selects: [...document.querySelectorAll("select.inp")].map((s) => ({ art: "nativ", klasse: s.className, optionen: [...s.options].slice(0, 6).map((x) => x.value + "=" + x.text) }))
      .concat([...document.querySelectorAll(".jw-knopf")].filter((k) => k.getBoundingClientRect().width > 0).map((k) => ({ art: "hauswahl", klasse: (k.parentElement || {}).className || "", affiche: ((k.querySelector(".jw-wert") || k).innerText || "").trim() }))),
    anw: [...document.querySelectorAll("button.anw")].map((b) => (b.innerText || "").trim()),
    pdf: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => /PDF|Drucken/.test(t)),
  })));
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
  o.mesure("blick:durchfuehrung_nav", nav);
  if (nav.ok) { await warten(2500); await wartenAufText(page, "PRÄSENZ-KONTROLLE", 15); o.mesure("blick:praesenz", await praesenzLesen(page)); }
  const nav2 = await naviZu(page, o, "PLANUNG", "Wochenbilanz");
  o.mesure("blick:wochenbilanz_nav", nav2);
  if (nav2.ok) { await warten(2000); o.mesure("blick:wochenbilanz", await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300))); }
  gesteErgebnis(o, g, "PASS", { gelesen: true }, "");
}

async function blickStatistiker(page, o, g) {
  const nav = await naviZu(page, o, "STATISTIK", "Kostenmodell");
  o.mesure("blick:kostenmodell_nav", nav);
  if (nav.ok) {
    await warten(2000);
    o.mesure("blick:kostenmodell_form", await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // Audit 3 (08.10) : un label qui porte une JosanWahl (`.jw-knopf`) compte
      // aussi ; son option affichée se lit, ses autres options n'existent pas
      // feuille fermée.
      const labels = [...document.querySelectorAll("label")].filter((l) => l.querySelector("input, select, textarea, .jw-knopf") && l.getBoundingClientRect().height > 0)
        .map((l) => { const jw = l.querySelector(".jw-knopf"); const el = l.querySelector("input, select, textarea") || jw; return { label: n([...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ")), tag: jw && el === jw ? "JOSANWAHL" : el.tagName, type: (l.querySelector("input") || {}).type || null,
          affiche: jw ? n((jw.querySelector(".jw-wert") || jw).innerText) : null,
          optionen: l.querySelector("select") ? [...l.querySelector("select").options].slice(0, 12).map((x) => x.value + "=" + x.text) : null }; });
      return { labels: labels.slice(0, 16), speichern: [...document.querySelectorAll("button")].map((b) => n(b.innerText)).filter((t) => /Speichern|Anlegen/.test(t)) };
    }));
  }
  const nav2 = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
  o.mesure("blick:rentab_nav", nav2);
  if (nav2.ok) {
    await warten(2500);
    await wartenAufText(page, "LEISTUNGSZEITRAUM", 15);
    o.mesure("blick:rechnungen", await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => /LEISTUNGSZEITRAUM/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      if (!sec) return { da: false, titres: [...document.querySelectorAll("section.sec .sec-t")].map((t) => n(t.innerText)) };
      return { da: true, kopfKnoepfe: [...sec.querySelectorAll(".sec-h button")].map((b) => n(b.innerText)), zeilen: [...sec.querySelectorAll("tbody tr")].map((tr) => ({ tds: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)), daten: [...tr.querySelectorAll('input[type="date"]')].map((i) => i.value), knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)) })) };
    }));
  }
  gesteErgebnis(o, g, "PASS", { gelesen: true }, "");
}

export const probe = {
  nom: "rz-abschluss-blick",
  braucht: "sitzung",
  origine: "VT2609 · coup d'œil en lecture seule avant le Monatsabschluss de septembre",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const profil = (gesten[0] && gesten[0].params && gesten[0].params.profil) || "lohn";
    const ok = profil === "lohn" ? await anfangLohn(page, o) : await anfang(page, o);
    if (!ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    for (const g of gesten) {
      try {
        await uhrSetzen(page, berlin(g.tag, "09:30"));
        if (profil === "lohn") await blickLohn(page, o, g); else await blickStatistiker(page, o, g);
      } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300)); }
    }
  },
};
