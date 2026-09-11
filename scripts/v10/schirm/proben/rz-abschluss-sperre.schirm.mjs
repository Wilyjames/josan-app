// ============================================================
//  VT2609 · RECETTE — LES PORTES DU STATISTIKER SUR UN MOIS CLOS.
//
//  Geste libre « 2026-10-04|lohn|0 », les deux corrections tentées qui ne
//  vivent pas sous le Lohn :
//   · « statistik » — Statistik Kosten : une position propre de catégorie
//     Lohn, datée du 30.09.2026, posée dans le Kostenmodell → la porte
//     `statistik/repository.js#monatsWache` refuse (« Monat 2026-09 ist
//     abgeschlossen — dieser Betrag ist bezahlt und bleibt stehen ») et
//     aucune carte ne naît. Un coût hors paie (Kfz, leasing…) passerait :
//     c'est la règle de la maison (S59, 05.09.2026 : « deux serrures
//     distinctes »), la recette choisit donc une catégorie de PAIE.
//   · « rechnung » — Rechnung Zeitraum : « ✓ Übernehmen » sur le
//     Leistungszeitraum proposé d'une Rechnung dont le `von` tombe en
//     septembre (RE-VT2609-9001 : 24.09 → 07.10) → `rechnungZeitraumSetzen`
//     appelle `monatsWache(von)` sans catégorie → refus, la ligne reste
//     « Vorschlag (auto) ».
//  params.tuer choisit la porte ; le refus se relit (toast err + rien n'a
//  bougé). Si l'écriture PASSE, c'est un défaut : la recette le dit (FAIL)
//  et, pour la position, la remet à la corbeille avec motif.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, klick, feld, warten, wartenAufText } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { toastsAbwarten, frageLesen, frageBeantworten, frageAbbrechen, sektionKlick, bisWahr, labelFeld } from "./_rz-abschluss-gemeinsam.mjs";

const BEZ = "VT2609 Sperrprobe Lohn 09";

const kartenLesen = (page, muster) => page.evaluate((quelle) => {
  const re = new RegExp(quelle, "i");
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")].map((el) => n(el.innerText)).filter((t) => re.test(t)).map((t) => t.slice(0, 200));
}, muster.source);

async function tuerStatistik(page, o, g) {
  const nav = await naviZu(page, o, "STATISTIK", "Kostenmodell");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Kostenmodell inatteignable — ${nav.grund || nav.aktiv}`);
  await warten(2000);
  const optionen = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const sel = [...document.querySelectorAll("label")].filter((l) => n(l.innerText).startsWith("kategorie")).map((l) => l.querySelector("select")).find(Boolean)
      || [...document.querySelectorAll("select")].find((s) => [...s.options].some((x) => /lohn|gehalt|personal/i.test(x.text + " " + x.value)));
    if (!sel) return null;
    return [...sel.options].map((x) => ({ value: x.value, text: x.text }));
  });
  o.mesure("statistik:kategorien", optionen);
  // Mesuré le 11.09 (coup d'œil) : le catalogue n'offre pas de catégorie de paie toute faite ; il offre
  // « Freie Kategorie » + un champ libre. La serrure lit AUSSI ce champ (lib/lohn.js#istLohnKosten :
  // `kategorieFrei`, « Lohn/Gehalt » → lohn_gehalt), c'est donc la voie d'une position de PAIE.
  const lohnKat = (optionen || []).find((x) => /lohn|gehalt|personal/i.test(x.value + " " + x.text));
  const freiKat = (optionen || []).find((x) => /^frei$/i.test(x.value) || /Freie Kategorie/i.test(x.text));
  if (!lohnKat && !freiKat) return gesteErgebnis(o, g, "BLOCKED", { optionen }, "ni catégorie de paie ni « Freie Kategorie » dans le choix « Kategorie » du formulaire");
  const vorher = await kartenLesen(page, new RegExp(BEZ));
  const okKat = await labelFeld(page, "Kategorie", lohnKat ? lohnKat.value : freiKat.value); await warten(500);
  const okFrei = lohnKat ? { ok: true, saute: true } : await labelFeld(page, "Freie Kategorie", "Lohn/Gehalt"); await warten(400);
  const okBez = await labelFeld(page, "Bezeichnung", BEZ); await warten(400);
  const okBet = await labelFeld(page, "Betrag (€)", "1"); await warten(400);
  const okDat = await labelFeld(page, "Datum", "2026-09-30"); await warten(400);
  const okVer = await feld(page, "Verteilung", "direkt"); await warten(400);
  const pose = { okKat, okFrei, okBez, okBet, okDat, okVer, kategorie: lohnKat || { ...freiKat, frei: "Lohn/Gehalt" } };
  o.mesure("statistik:pose", pose);
  if (!(okKat.ok && okFrei.ok && okBez.ok && okBet.ok && okDat.ok)) return gesteErgebnis(o, g, "BLOCKED", pose, "un champ du formulaire Kostenmodell n'a pas pu être posé");
  const datumLu = await page.evaluate(() => { const i = [...document.querySelectorAll('input[type="date"]')].find((x) => x.getBoundingClientRect().width > 0); return i ? i.value : null; });
  o.mesure("statistik:datum_lu", datumLu);
  const clic = await klick(page, "Speichern", { tag: "button" });
  if (!clic) return gesteErgebnis(o, g, "BLOCKED", pose, "bouton « Speichern » absent");
  const toast = await toastsAbwarten(page, /abgeschlossen|geschlossen/i, 12);
  o.mesure("statistik:toast", toast);
  await warten(2500);
  const nachher = await kartenLesen(page, new RegExp(BEZ));
  const entstanden = nachher.length > vorher.length;
  // Mesuré le 11.09 (21 h 37) : le refus de monatsWache arrive mot pour mot dans le toast, mais l'écran
  // Kostenmodell le peint en toast NEUTRE (sans la classe « err ») — le refus se lit au texte, la
  // couleur est consignée comme mesure (BEFUNDE, classe C).
  const refus = !!toast.treffer;
  o.mesure("statistik:toast_typ", toast.treffer ? toast.treffer.typ : null);
  if (entstanden) {
    // Défaut : la position est née sur un mois clos. On la remet à la corbeille (motif), et on le dit.
    const loeschen = await page.evaluate((bez) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const karte = [...document.querySelectorAll(".kf-item")].find((el) => n(el.innerText).includes(bez));
      const b = karte && [...karte.querySelectorAll("button")].find((x) => /löschen|🗑/i.test(n(x.innerText)));
      if (!b) return false;
      b.click(); return true;
    }, BEZ);
    await warten(600);
    const fr = await frageLesen(page);
    if (fr.da) await frageBeantworten(page, { eingabe: "VT2609 · Aufräumen der Sperrprobe (Position hätte nicht entstehen dürfen)", okMuster: /löschen|Papierkorb|OK/i });
    o.mesure("statistik:aufraeumen", { loeschen, frage: fr });
    return gesteErgebnis(o, g, "FAIL", { vorher: vorher.length, nachher: nachher.length, toasts: toast.alle, datumLu }, `la position de paie datée du 30.09 est NÉE sur un mois clos (aucun refus) — remise à la corbeille par la recette`);
  }
  if (!refus) return gesteErgebnis(o, g, "FAIL", { toasts: toast.alle, datumLu, nachher }, `ni refus lu, ni position née — l'écran n'a rien dit (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})`);
  gesteErgebnis(o, g, "PASS", { refus: toast.treffer.texte, toast_typ: toast.treffer.typ, position_entstanden: false, kategorie: lohnKat ? lohnKat.text : `${freiKat.text} · Lohn/Gehalt`, datum: datumLu }, "");
}

const rechnungZeilenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((x) => /LEISTUNGSZEITRAUM/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { da: false };
  const zeilen = [...sec.querySelectorAll("tbody tr")].map((tr) => ({
    tds: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)),
    daten: [...tr.querySelectorAll('input[type="date"]')].map((i) => i.value),
    knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)),
  }));
  return { da: true, zeilen, boutons: [...sec.querySelectorAll(".sec-h button")].map((b) => n(b.innerText)) };
});

async function tuerRechnung(page, o, g) {
  const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Rentabilität inatteignable — ${nav.grund || nav.aktiv}`);
  await warten(2500);
  await wartenAufText(page, "LEISTUNGSZEITRAUM", 20);
  let lu = await rechnungZeilenLesen(page);
  if (lu.da && !lu.zeilen.length) {
    await sektionKlick(page, /LEISTUNGSZEITRAUM/, /anzeigen/);
    lu = (await bisWahr(() => rechnungZeilenLesen(page), (l) => l.da && l.zeilen.length > 0, 15)).lu;
  }
  o.mesure("rechnung:zeilen_vorher", lu);
  if (!lu || !lu.da) return gesteErgebnis(o, g, "BLOCKED", null, "section « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG) » absente");
  const ziel = lu.zeilen.find((z) => /^2026-09/.test(z.daten[0] || "") && z.knoepfe.some((k) => /Übernehmen/.test(k)));
  if (!ziel) return gesteErgebnis(o, g, "BLOCKED", lu, "aucune Rechnung dont le Leistungszeitraum commence en septembre n'offre « Übernehmen » (monde)");
  const clic = await page.evaluate((nr) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /LEISTUNGSZEITRAUM/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...sec.querySelectorAll("tbody tr")].find((r) => n((r.querySelector("td") || {}).innerText) === nr);
    const b = tr && [...tr.querySelectorAll("button")].find((x) => /Übernehmen/.test(n(x.innerText)));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, ziel.tds[0]);
  if (!clic) return gesteErgebnis(o, g, "FAIL", ziel, "« Übernehmen » n'a pas pu être cliqué");
  await warten(600);
  const fr = await frageLesen(page);
  o.mesure("rechnung:frage", fr);
  if (fr.da) {
    const a = await frageBeantworten(page, { eingabe: fr.eingabe ? "VT2609 · Sperrprobe Rechnung Zeitraum" : null, okMuster: /übernehmen|OK/i });
    o.mesure("rechnung:antwort", a);
    if (!a.ok) { await frageAbbrechen(page); return gesteErgebnis(o, g, "FAIL", { ziel, fr }, `question : ${a.grund}`); }
  }
  const toast = await toastsAbwarten(page, /abgeschlossen|geschlossen/i, 12);
  o.mesure("rechnung:toast", toast);
  await warten(2000);
  const nach = await rechnungZeilenLesen(page);
  const zeileNach = nach.da && nach.zeilen.find((z) => z.tds[0] === ziel.tds[0]);
  const unveraendert = !!zeileNach && zeileNach.tds[5] === ziel.tds[5] && zeileNach.knoepfe.some((k) => /Übernehmen/.test(k));
  const refus = !!toast.treffer && toast.treffer.typ === "err";
  if (refus && unveraendert) return gesteErgebnis(o, g, "PASS", { rechnung: ziel.tds[0], zeitraum: ziel.daten, status_vorher: ziel.tds[5], status_nachher: zeileNach.tds[5], refus: toast.treffer.texte }, "");
  gesteErgebnis(o, g, "FAIL", { ziel, zeileNach, toasts: toast.alle }, !refus ? `aucun toast de refus « abgeschlossen » (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})` : "le refus est apparu mais la ligne a changé de statut");
}

/** Le chemin du retour : « ↩ zurücksetzen » sur le Leistungszeitraum d'une Rechnung que l'instrument a
 *  accepté par erreur (second passage du 11.09, joué pendant que septembre était rouvert) — motif obligatoire,
 *  la ligne revient à « Vorschlag (auto) ». Ne se joue que si la porte est ouverte (mois non clos). */
async function tuerRechnungZuruecksetzen(page, o, g) {
  const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Rentabilität inatteignable — ${nav.grund || nav.aktiv}`);
  await warten(2500);
  await wartenAufText(page, "LEISTUNGSZEITRAUM", 20);
  let lu = await rechnungZeilenLesen(page);
  if (lu.da && !lu.zeilen.length) {
    await sektionKlick(page, /LEISTUNGSZEITRAUM/, /anzeigen/);
    lu = (await bisWahr(() => rechnungZeilenLesen(page), (l) => l.da && l.zeilen.length > 0, 15)).lu;
  }
  const nr = (g.params && g.params.nr) || "RE-VT2609-9007";
  const ziel = lu && lu.da && lu.zeilen.find((z) => z.tds[0] === nr);
  o.mesure("zuruecksetzen:zeile_vorher", ziel || lu);
  if (!ziel) return gesteErgebnis(o, g, "BLOCKED", lu, `Rechnung ${nr} absente de la section`);
  if (!ziel.knoepfe.some((k) => /zurücksetzen/.test(k))) return gesteErgebnis(o, g, "PASS", { zeile: ziel, schonZurueck: true }, "");
  const clic = await page.evaluate((nr) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /LEISTUNGSZEITRAUM/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...sec.querySelectorAll("tbody tr")].find((r) => n((r.querySelector("td") || {}).innerText) === nr);
    const b = tr && [...tr.querySelectorAll("button")].find((x) => /zurücksetzen/.test(n(x.innerText)));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, nr);
  if (!clic) return gesteErgebnis(o, g, "FAIL", ziel, "« ↩ zurücksetzen » n'a pas pu être cliqué");
  await warten(600);
  const fr = await frageLesen(page);
  o.mesure("zuruecksetzen:frage", fr);
  if (!fr.da) return gesteErgebnis(o, g, "FAIL", ziel, "la question « Leistungszeitraum zurücksetzen? » ne s'est pas ouverte");
  const a = await frageBeantworten(page, { eingabe: "VT2609 · retour : l'acceptation du 11.09 (21 h 46) est un geste d'instrument joué pendant que septembre était rouvert, pas une décision du Statistiker", okMuster: /zurücksetzen/ });
  o.mesure("zuruecksetzen:antwort", a);
  if (!a.ok) { await frageAbbrechen(page); return gesteErgebnis(o, g, "FAIL", { ziel, fr }, `question : ${a.grund}`); }
  const toast = await toastsAbwarten(page, /zurückgesetzt|abgeschlossen|geschlossen/i, 15);
  o.mesure("zuruecksetzen:toast", toast);
  const nach = await bisWahr(() => rechnungZeilenLesen(page), (l) => l.da && l.zeilen.some((z) => z.tds[0] === nr && /Vorschlag/i.test(z.tds[5] || "")), 20);
  const zeileNach = nach.lu && nach.lu.zeilen.find((z) => z.tds[0] === nr);
  o.mesure("zuruecksetzen:zeile_nachher", zeileNach);
  if (nach.ok) return gesteErgebnis(o, g, "PASS", { rechnung: nr, status_vorher: ziel.tds[5], status_nachher: zeileNach.tds[5], toast: toast.treffer && toast.treffer.texte }, "");
  gesteErgebnis(o, g, "FAIL", { ziel, zeileNach, toasts: toast.alle }, `la ligne ne revient pas à « Vorschlag (auto) » (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})`);
}

export const probe = {
  nom: "rz-abschluss-sperre",
  braucht: "sitzung",
  origine: "VT2609 · geste frei 2026-10-04|lohn|0, portes du Statistiker sur septembre clos — statistik/repository.js#monatsWache, #rechnungZeitraumSetzen",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session statistiker absente"); return; }
    for (const g of gesten) {
      const tuer = (g.params && g.params.tuer) || "statistik";
      try {
        await uhrSetzen(page, berlin(g.tag, (g.params && g.params.uhr) || "10:40"));
        if (tuer === "statistik") await tuerStatistik(page, o, g);
        else if (tuer === "rechnung") await tuerRechnung(page, o, g);
        else if (tuer === "rechnung-zuruecksetzen") await tuerRechnungZuruecksetzen(page, o, g);
        else gesteErgebnis(o, g, "BLOCKED", null, `porte « ${tuer} » inconnue de la recette`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
