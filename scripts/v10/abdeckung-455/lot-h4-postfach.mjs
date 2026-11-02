// ============================================================
//  WORTLAUT 473 et 517, LOT H4 : ln-postfach › lnp-r1, lnp-r3, lnp-r4, lnp-r8, jouées dans le monde JETABLE.
//  Usage : node scripts/v10/abdeckung-455/lot-h4-postfach.mjs [r1,r3,r4,r8]
//
//  Sur le staging partagé, la sonde du couloir (u-ln-postfach.schirm.mjs) se refusait ces quatre recettes : la
//  Zuordnung, le dépôt d'un scan, la réaffectation et la priorité n'ont pas de porte de retour. Le monde de démo
//  local renaît à chaque chargement : on y pose la précondition PAR LE GESTE DE L'ÉCRAN (déposer un scan, l'accepter)
//  et on joue la recette entière. Lecture par ancre ; le Verlauf et la file de la Geschäftsführung se lisent à
//  l'écran, le Verlauf aussi au magasin de l'app (module servi par Vite, même instance).
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { starten, profilWaehlen, profilWechseln, vue, warte, ankerDa, klick, lies, tippe, spielen, toastDa } from "./lot-h-lib.mjs";

process.env.LOTH_LOS = process.env.LOTH_LOS || "Wortlaut 517 Lot H4";
const NUR = process.argv[2] || "";
const teil = (n) => !NUR || NUR.split(",").includes(n);
const tally = {};
const LNP = '[data-anker="ln-postfach"]';

// Un PDF minimal et valide : une page vide, rien de personnel.
const PDF = join(tmpdir(), "lot-h4-scan.pdf");
writeFileSync(PDF, "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");

const { browser, page } = await starten();

const zeilenLesen = (bereich = "zutun") => page.evaluate((lnp, b) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const root = document.querySelector(`${lnp} [data-anker="ln-postfach.${b}"]`) || document.querySelector(lnp);
  if (!root) return [];
  return [...root.querySelectorAll('[data-anker="ln-postfach.zeile"]')].map((z, i) => ({ i,
    titel: t(z.querySelector('[data-anker="ln-postfach.waehlen"]')), text: t(z).slice(0, 400),
    meta: [...z.querySelectorAll(".lnp-meta .wchip")].map(t),
    lage: [...z.querySelectorAll('[data-anker="ln-postfach.lage"] .wchip')].map(t),
    naechste: t(z.querySelector(".lnp-naechste .fns")),
    aufgabe: z.querySelector('[data-anker="ln-postfach.aufgabe"]') ? t(z.querySelector('[data-anker="ln-postfach.aufgabe"]')) : null,
    knoepfe: [...z.querySelectorAll("button[data-anker]")].map((x) => ({ a: x.getAttribute("data-anker"), disabled: !!x.disabled, title: x.getAttribute("title") || "" })) }));
}, LNP, bereich);
/** Clique un bouton d'une ligne (par l'index de la ligne dans le bereich). */
const zeileKlick = (bereich, i, anker) => page.evaluate((lnp, b, n, a) => {
  const root = document.querySelector(`${lnp} [data-anker="ln-postfach.${b}"]`) || document.querySelector(lnp);
  const z = root && root.querySelectorAll('[data-anker="ln-postfach.zeile"]')[n];
  const k = z && z.querySelector(`[data-anker="${a}"]`);
  if (!k || k.disabled) return false; k.scrollIntoView({ block: "center" }); k.click(); return true;
}, LNP, bereich, i, anker);
/** Choisit dans une JosanWahl portée par son ancre (le bouton .jw-knopf) : rang ou texte. */
async function wahl(anker, w) {
  const auf = await page.evaluate((a) => { const k = document.querySelector(`[data-anker="${a}"]`); if (!k) return false; k.click(); return true; }, anker);
  if (!auf) return null;
  await warte(350);
  return page.evaluate((x) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    const o = typeof x === "number" ? z[x] : z.find((e) => (e.querySelector(".jw-zeile-t")?.textContent || "").trim() === x);
    if (!o) return null; const t = o.querySelector(".jw-zeile-t").textContent.trim(); o.click(); return t;
  }, w);
}
const wahlOptionen = (anker) => page.evaluate(async (a) => {
  const k = document.querySelector(`[data-anker="${a}"]`); if (!k) return null; k.click();
  await new Promise((r) => setTimeout(r, 300));
  const z = [...document.querySelectorAll(".jw-blatt .jw-zeile .jw-zeile-t")].map((e) => e.textContent.trim());
  k.click(); return z;
}, anker);
async function postfach(profil = "Administrator") {
  await profilWaehlen(page, profil);
  await vue(page, "ln"); await warte(1500);
  if (!(await ankerDa(page, "ln-volet-postfach", 30000))) return false;
  await klick(page, "ln-volet-postfach");
  if (!(await ankerDa(page, "ln-postfach", 30000))) return false;
  await warte(2500);
  await klick(page, "ln-postfach.sicht-zutun"); await warte(800);
  return true;
}
/** Les titres des lignes « Nicht zugeordnet » de « Zu tun ». */
async function nichtZugeordnetTitel() {
  await klick(page, "ln-postfach.sicht-zutun"); await warte(700);
  return (await zeilenLesen("zutun")).filter((x) => x.lage.some((l) => /Nicht zugeordnet/.test(l))).map((x) => x.titel);
}
/** Dépose un scan et rend { toast, titel } : le titre de la ligne NÉE du dépôt (la provenance ne s'écrit pas sur la ligne). */
async function scanNeu(herkunft) {
  const vor = await nichtZugeordnetTitel();
  const t = await scanAblegen(herkunft);
  if (!t) return { toast: null, titel: null };
  await warte(1500);
  const nach = await nichtZugeordnetTitel();
  const zaehl = (l) => l.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const a = zaehl(vor), b = zaehl(nach);
  const neu = [...b.keys()].find((k) => (b.get(k) || 0) > (a.get(k) || 0)) || null;
  return { toast: t, titel: neu, vorher: vor.length, nachher: nach.length };
}
/** Dépose un scan par le geste de l'écran ; rend le toast. */
async function scanAblegen(herkunft) {
  await klick(page, "ln-postfach.papier-anlegen"); await warte(500);
  if (!(await ankerDa(page, "ln-postfach.papier-form", 5000))) return null;
  await tippe(page, "ln-postfach.papier-herkunft", herkunft); await warte(200);
  const inp = await page.$('[data-anker="ln-postfach.papier-datei"]');
  await inp.uploadFile(PDF);
  return toastDa(page, "Papier-Leistungsnachweis erfasst", 15000);
}
const verlauf = (aktion) => page.evaluate(async (a) => {
  const st = await import("/src/lib/storage.js");
  const log = (await st.sGet("state:eventlog", [])) || [];
  return (Array.isArray(log) ? log : []).filter((e) => e && e.aktion === a).map((e) => ({ vorher: e.vorher ?? null, nachher: e.nachher ?? null, details: e.details || null, ref: e.ref || null, akteur: e.akteur || null }));
}, aktion);

const merk = {};
try {
  if (!(await postfach())) throw new Error("ln-postfach n a pas pu être ouvert");

  // ---------------- lnp-r1 : l'osmose ----------------
  if (teil("r1")) await spielen("ln-postfach", "lnp-r1", "master", async () => {
    const herkunft = "Lot H4 Probe r1 " + Date.now().toString(36);
    const sn = await scanNeu(herkunft);
    const t0 = sn.toast;
    if (!t0) return { statut: "BLOCKED", grund: "le dépôt d un scan (papier-anlegen) n a pas rendu « Papier-Leistungsnachweis erfasst » : la précondition « Nicht zugeordnet » n est pas posée" };
    let z = await zeilenLesen("zutun");
    const j = z.findIndex((x) => x.titel === sn.titel && x.lage.some((l) => /Nicht zugeordnet/.test(l)) && x.knoepfe.some((b) => b.a === "ln-postfach.zuordnen" && !b.disabled));
    if (j < 0) return { statut: "FAIL", lu: { lignes: z.length, depot: t0.text }, grund: "le scan déposé n apparaît pas dans « Zu tun » comme « Nicht zugeordnet » avec un Zuordnen ouvert" };
    const vorher = z[j];
    await zeileKlick("zutun", j, "ln-postfach.zuordnen"); await warte(700);
    if (!(await ankerDa(page, "ln-postfach.zuordnen-form", 5000))) return { statut: "FAIL", grund: "le formulaire de Zuordnung ne s ouvre pas" };
    const ohne = await lies(page, "ln-postfach.zu-speichern");
    const opts = (await wahlOptionen("ln-postfach.zu-baustelle")) || [];
    const kl = opts.findIndex((o) => /^Kaiserslautern Hbf/.test(o));
    const bst = await wahl("ln-postfach.zu-baustelle", kl > 0 ? kl : 1);
    if (!bst) return { statut: "FAIL", grund: "ln-postfach.zu-baustelle n offre aucune Baustelle" };
    const iso = (d) => d.toISOString().slice(0, 10);
    const heute = new Date(); const mo = new Date(heute); mo.setDate(heute.getDate() - ((heute.getDay() + 6) % 7));
    const von = iso(mo), bis = iso(new Date(mo.getTime() + 86400000));
    await tippe(page, "ln-postfach.zu-von", von); await tippe(page, "ln-postfach.zu-bis", bis);
    await tippe(page, "ln-postfach.zu-grund", "Lot H4 Probe: Scan dem Kasten zugeordnet");
    await warte(300);
    const vor = await verlauf("ausgangsdokument_zugeordnet");
    await klick(page, "ln-postfach.zu-speichern");
    const t1 = await toastDa(page, "Zuordnung gespeichert", 10000);
    await warte(1500);
    const nach = await verlauf("ausgangsdokument_zugeordnet");
    const neu = nach.slice(vor.length);
    // L'autre côté : le Baustellen-Postfach de CE chantier, sans rien saisir là-bas.
    const titel = bst.split(" · ")[0].trim();
    await vue(page, "postfach"); await warte(2000);
    await page.evaluate((x) => { const i = document.querySelector(".content input.search"); if (!i) return; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, x); i.dispatchEvent(new Event("input", { bubbles: true })); }, titel);
    await warte(1500);
    const lesenDrueben = () => page.evaluate((h) => {
      const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
      const kopf = document.querySelector('[data-anker="bau-postfach-ln"]');
      const lp = kopf ? kopf.nextElementSibling : null;
      const zeilen = lp ? [...lp.querySelectorAll('[data-anker="ln-postfach.zeile"]')] : [];
      // Rangé, le scan prend le nom de son chantier : il se reconnaît par sa période et sa pièce papier.
      const z = zeilen.find((x) => t(x).includes(h) && /Papier/.test(t(x)));
      return { zeilen: zeilen.length, gefunden: !!z, text: z ? t(z).slice(0, 300) : null };
    }, von.slice(8, 10) + "." + von.slice(5, 7) + "." + von.slice(2, 4));
    let da = await ankerDa(page, "bau-postfach-ln", 15000);
    await warte(2000);
    let drueben = await lesenDrueben();
    // Plusieurs Kästen portent le même nom (une semaine chacun) : on parcourt le choix de l écran, comme une main.
    for (let n = 0; n < 8 && !drueben.gefunden; n++) {
      const ok = await page.evaluate(() => { const b = [...document.querySelectorAll(".content .jw-knopf")][0]; if (!b) return false; b.click(); return true; });
      if (!ok) break;
      await warte(300);
      const g = await page.evaluate((k) => { const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")]; if (!z[k]) return false; z[k].click(); return true; }, n);
      if (!g) break;
      await warte(2000);
      da = await ankerDa(page, "bau-postfach-ln", 8000);
      drueben = await lesenDrueben();
    }
    const lu = { depot: t0.text, ligne_avant: { lage: vorher.lage, naechste: vorher.naechste }, sans_rien: ohne,
      baustelle: titel, periode: [von, bis], toast: t1 ? t1.text : null, verlauf: neu.slice(-1),
      baustellen_postfach: { volet: da, periode_cherchee: von, ...drueben } };
    const fehlt = [];
    if (!ohne.disabled) fehlt.push("zu-speichern n est pas fermé avant le choix");
    if (!t1) fehlt.push("pas de toast « Zuordnung gespeichert »");
    if (!neu.length) fehlt.push("le Verlauf ne gagne pas « Leistungsnachweis zugeordnet »");
    else if (!JSON.stringify(neu[neu.length - 1]).match(/ln-postfach/)) fehlt.push("la ligne de Verlauf ne nomme pas l écran d origine");
    if (!drueben.gefunden) fehlt.push("le Baustellen-Postfach du chantier ne montre pas le même dossier");

    merk.r1 = { herkunft, titel };
    return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
  }, tally);

  // ---------------- lnp-r3 : un scan sans période se range sous sa réception ----------------
  if (teil("r3")) await spielen("ln-postfach", "lnp-r3", "master", async () => {
    await postfach();
    const herkunft = "Lot H4 Probe r3 " + Date.now().toString(36);
    const sn = await scanNeu(herkunft);
    const t0 = sn.toast;
    if (!t0) return { statut: "BLOCKED", grund: "le dépôt d un scan n a pas rendu « Papier-Leistungsnachweis erfasst »" };
    const zt = (await zeilenLesen("zutun")).find((x) => x.titel === sn.titel);
    await klick(page, "ln-postfach.sicht-zeitraum"); await warte(800);
    await klick(page, "ln-postfach.achse-tag"); await warte(1200);
    const gruppen = await page.evaluate((lnp, h) => {
      const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
      const root = document.querySelector(`${lnp} [data-anker="ln-postfach.zeitraum"]`) || document.querySelector(lnp);
      const out = [];
      for (const g of root.querySelectorAll('[data-anker="ln-postfach.gruppe"]')) {
        const k = t(g.querySelector(".lnp-g-kopf h5"));
        for (const z of g.querySelectorAll('[data-anker="ln-postfach.zeile"]')) if (t(z.querySelector('[data-anker="ln-postfach.waehlen"]')) === h) out.push({ gruppe: k.slice(0, 60), meta: [...z.querySelectorAll(".lnp-meta .wchip")].map(t), lage: [...z.querySelectorAll('[data-anker="ln-postfach.lage"] .wchip')].map(t), naechste: t(z.querySelector(".lnp-naechste .fns")) });
      }
      const ohne = document.querySelector(`${lnp} [data-anker="ln-postfach.ohne-zeitraum"]`);
      return { treffer: out, ohne_zeitraum: ohne ? t(ohne).includes(h) : null, gruppen: root.querySelectorAll('[data-anker="ln-postfach.gruppe"]').length };
    }, LNP, sn.titel);
    const heute = new Date(); const p2 = (n) => String(n).padStart(2, "0");
    const tag = `${p2(heute.getDate())}.${p2(heute.getMonth() + 1)}.${String(heute.getFullYear()).slice(2)}`;
    const e = gruppen.treffer[0] || null;
    const lu = { depot: t0.text, zu_tun: zt ? { lage: zt.lage, naechste: zt.naechste } : null, pro_tag: gruppen, jour_de_reception: tag };
    const fehlt = [];
    if (!zt) fehlt.push("le scan n entre pas dans « Zu tun »");
    else {
      if (!zt.lage.some((l) => /Nicht zugeordnet/.test(l))) fehlt.push("la ligne ne porte pas « Nicht zugeordnet »");
      if (!/Zuordnen/.test(zt.naechste)) fehlt.push(`la prochaine action n est pas « Zuordnen … » (« ${zt.naechste} »)`);
    }
    if (!e) fehlt.push("en « Pro Tag » le scan n apparaît sous aucun groupe");
    else {
      if (!e.meta.some((m) => /Empfangsdatum/.test(m) && /Leistungszeitraum ungeklärt/.test(m))) fehlt.push("la ligne ne porte pas « Empfangsdatum — Leistungszeitraum ungeklärt »");
      if (!e.meta.includes("Vorlage unbekannt")) fehlt.push("la ligne ne dit pas « Vorlage unbekannt »");
      if (!e.gruppe.includes(tag)) fehlt.push(`en « Pro Tag » le scan vit sous « ${e.gruppe} », pas sous sa date de réception ${tag}`);
    }
    return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
  }, tally);

  // ---------------- lnp-r4 : réaffecter un LN accepté ----------------
  if (teil("r4")) await spielen("ln-postfach", "lnp-r4", "master", async () => {
    await postfach();
    // La précondition par le geste : un scan déposé, rangé, puis accepté.
    const herkunft = "Lot H4 Probe r4 " + Date.now().toString(36);
    const sn = await scanNeu(herkunft);
    if (!sn.toast) return { statut: "BLOCKED", grund: "le dépôt d un scan n a pas rendu son toast" };
    let z = await zeilenLesen("zutun");
    let i = z.findIndex((x) => x.titel === sn.titel);
    if (i < 0) return { statut: "BLOCKED", lu: { lignes: z.length }, grund: "le scan déposé n apparaît pas dans « Zu tun »" };
    await zeileKlick("zutun", i, "ln-postfach.zuordnen"); await warte(700);
    const opts = (await wahlOptionen("ln-postfach.zu-baustelle")) || [];
    const kl = opts.findIndex((o) => /^Kaiserslautern Hbf/.test(o));
    const b1 = await wahl("ln-postfach.zu-baustelle", kl > 0 ? kl : 1);
    const ziel = { name: b1 };
    await tippe(page, "ln-postfach.zu-grund", "Lot H4 Probe: erste Zuordnung"); await warte(200);
    await klick(page, "ln-postfach.zu-speichern");
    if (!(await toastDa(page, "Zuordnung gespeichert", 10000))) return { statut: "BLOCKED", lu: { b1 }, grund: "la première Zuordnung (précondition) n a pas été enregistrée" };
    await warte(1500);
    const finde = async () => { for (const b of ["zutun", "zeitraum"]) { if (b === "zeitraum") { await klick(page, "ln-postfach.sicht-zeitraum"); await warte(600); await klick(page, "ln-postfach.achse-woche"); await warte(900); } else { await klick(page, "ln-postfach.sicht-zutun"); await warte(700); } const l = await zeilenLesen(b); const nm = String(ziel.name || "").split(" · ")[0].trim(); const k = l.findIndex((x) => (x.titel === sn.titel || (nm && x.titel.startsWith(nm))) && x.lage.some((y) => /Papier erhalten/.test(y))); if (k >= 0) return { b, k, z: l[k] }; } return null; };
    let f = await finde();
    if (!f) { const tl = (await zeilenLesen("zeitraum")).map((x) => x.titel + " | " + x.lage.join(",")).slice(0, 12); return { statut: "BLOCKED", lu: { b1, lignes: tl }, grund: "le scan rangé ne se retrouve plus" }; }
    const ann = await zeileKlick(f.b, f.k, "ln-postfach.annehmen");
    const ta = ann ? await toastDa(page, "Leistungsnachweis angenommen", 10000) : null;
    await warte(1500);
    f = await finde();
    if (!ta || !f || !f.z.lage.some((l) => /Angenommen/.test(l))) return { statut: "BLOCKED", lu: { b1, annehmen: ann, ligne: f && f.z }, grund: "le scan rangé n a pas pu être accepté par ln-postfach.annehmen : la précondition « LN accepté » n est pas posée" };
    // La recette : une AUTRE Baustelle, un motif, enregistrer.
    const vorher = f.z;
    await zeileKlick(f.b, f.k, "ln-postfach.zuordnen"); await warte(700);
    const autre = opts.findIndex((o, n) => n > 0 && o !== b1);
    const b2 = await wahl("ln-postfach.zu-baustelle", autre > 0 ? autre : 2);
    ziel.name = b2;
    await tippe(page, "ln-postfach.zu-grund", "Lot H4 Probe: falscher Kasten, umgeordnet"); await warte(200);
    await klick(page, "ln-postfach.zu-speichern");
    const t2 = await toastDa(page, "Zuordnung gespeichert", 10000);
    await warte(1500);
    f = await finde();
    const an = f ? f.z.knoepfe.find((b) => b.a === "ln-postfach.annehmen") : null;
    // L'aperçu : le même PDF qu'avant.
    let vorschau = null;
    if (f) {
      await zeileKlick(f.b, f.k, "ln-postfach.waehlen"); await warte(1500);
      vorschau = await page.evaluate(() => { const v = document.querySelector('[data-anker="ln-postfach.vorschau"]'); if (!v) return null; const fr = v.querySelector("iframe, embed, object, img"); return { text: (v.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300), quelle: fr ? (fr.getAttribute("src") || fr.getAttribute("data") || "").slice(0, 40) : null }; });
    }
    const lu = { avant: { lage: vorher.lage }, baustellen: [b1, b2], toast: t2 ? t2.text : null, apres: f ? { lage: f.z.lage, meta: f.z.meta } : null, annehmen: an, vorschau };
    const fehlt = [];
    if (!t2) fehlt.push("la réaffectation n a pas rendu « Zuordnung gespeichert »");
    if (!f) fehlt.push("la ligne a disparu après la réaffectation");
    else {
      if (!f.z.lage.some((l) => /Angenommen/.test(l))) fehlt.push("la ligne perd « Angenommen »");
      if (!f.z.text.includes("Annahme nach Umordnung erneut zu prüfen")) fehlt.push("la ligne ne gagne pas « Annahme nach Umordnung erneut zu prüfen »");
      if (!an || !an.disabled || !/bereits angenommen/.test(an.title)) fehlt.push(`ln-postfach.annehmen rend ${JSON.stringify(an)}`);
    }
    if (!vorschau) fehlt.push("ln-postfach.vorschau ne s ouvre pas");
    return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
  }, tally);

  // ---------------- lnp-r8 : priorité motivée, même file que la Geschäftsführung ----------------
  if (teil("r8")) await spielen("ln-postfach", "lnp-r8", "master", async () => {
    await postfach();
    let z = await zeilenLesen("zutun");
    const i = z.findIndex((x) => x.aufgabe && x.knoepfe.some((b) => b.a === "ln-postfach.prio" && !b.disabled));
    if (i < 0) return { statut: "BLOCKED", lu: { lignes: z.length }, grund: "aucune ligne de « Zu tun » ne porte ln-postfach.aufgabe avec un « Priorität ändern » ouvert" };
    const vorher = z[i];
    await zeileKlick("zutun", i, "ln-postfach.prio"); await warte(600);
    const ohne = await lies(page, "ln-postfach.prio-speichern");
    const st = await wahl("ln-postfach.prio-stufe", "Priorität niedrig");
    const grund = "Lot H4 Probe: Kunde hat Frist verlängert";
    await tippe(page, "ln-postfach.prio-grund", grund); await warte(300);
    await klick(page, "ln-postfach.prio-speichern"); await warte(2000);
    z = await zeilenLesen("zutun");
    const nach = z.find((x) => x.aufgabe && /Vom Manager gesetzt/.test(x.aufgabe) && x.aufgabe.includes("Frist verlängert")) || z.find((x) => x.titel === vorher.titel && x.aufgabe) || z[i];
    const arch = nach ? nach.knoepfe.find((b) => b.a === "ln-postfach.archivieren") : null;
    // La file de la Geschäftsführung : la même tâche, jamais « nicht gemessen » pour les règles du Postfach.
    await profilWechseln(page, "Geschäftsführung"); await warte(1500);
    await vue(page, "gfcockpit"); await warte(3000);
    const gf = await page.evaluate((titel) => {
      const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
      const k = document.querySelector('[data-anker="kompass"]');
      const auf = k ? [...k.querySelectorAll('[data-anker="kompass-aufgabe"]')].map(t) : [];
      const stumm = k ? [...k.querySelectorAll('[data-anker="kompass-stumm-punkt"]')].map(t) : [];
      return { kompass: !!k, aufgaben: auf.length, gleiche: auf.filter((x) => /Leistungsnachweis|Postfach/i.test(x)).slice(0, 3), dossier: titel ? auf.some((x) => x.includes(titel)) : null,
        postfach_stumm: stumm.filter((x) => /Postfach|Leistungsnachweis/i.test(x)).slice(0, 3) };
    }, vorher.titel);
    const lu = { vorher: vorher.aufgabe, sans_motif: ohne, stufe: st, apres: nach ? nach.aufgabe : null, archivieren: arch, geschaeftsfuehrung: gf };
    const fehlt = [];
    if (!ohne.disabled || !ohne.title) fehlt.push("prio-speichern n est pas fermé avec son motif avant le motif");
    if (!nach || !/Vom Manager gesetzt/.test(nach.aufgabe || "") || !(nach.aufgabe || "").includes(grund.slice(10))) fehlt.push("la ligne ne dit pas « Vom Manager gesetzt » avec le motif");
    if (nach && !/Keine Frist bekannt/.test(nach.aufgabe || "")) fehlt.push("« Keine Frist bekannt » n est plus écrit");
    if (!arch || !arch.disabled || !arch.title) fehlt.push("ln-postfach.archivieren n est pas grisé avec son motif");
    if (!gf.kompass) fehlt.push("la file de la Geschäftsführung n est pas lisible");
    else {
      if (gf.postfach_stumm.length) fehlt.push("la file de la Geschäftsführung dit « nicht gemessen » pour une règle du Postfach");
      if (!gf.gleiche.length) fehlt.push("la file de la Geschäftsführung ne montre aucune tâche du Postfach");
    }
    return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
  }, tally);
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
