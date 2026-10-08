// WORTLAUT 473, LOT H2 : le tiroir de Josan, le bilan de la semaine, l'onglet Heute, l'Audit-Mappe et les
// trois regards du Datencenter, joués en LOCAL (?dev=dispo). Lecture par ancre data-anker ; les états brefs
// (non lu, en chargement) sont RELEVÉS au moment où le navigateur les peint (beobachten), jamais simulés.
// Usage : LOTH_BASE=http://localhost:5251 LOTH_LOS="Wortlaut 473 Lot H2" node scripts/v10/abdeckung-455/lot-h2-smart.mjs [teil]
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, spielen, toastDa, beobachten, gesehen, frageLesen, frageKlick, frageTippe, josanWahl, profilWechseln, BASE } from "./lot-h-lib.mjs";

const NUR = process.argv[2] || "";
const teil = (n) => !NUR || NUR.split(",").includes(n);
const tally = {};
const { browser, page } = await starten();
await beobachten(page);
const pfad = () => page.evaluate(() => location.pathname);
const neuTippen = async (feld, txt, opt = {}) => { await feld.focus(); await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control"); await page.keyboard.press("Backspace"); if (txt) await feld.type(txt, opt); };
const feldLeeren = async () => { const f = await page.$(".content input.inp.search"); if (f) { await neuTippen(f, ""); await warte(800); } };
const titel = () => page.evaluate(() => (document.querySelector('[data-anker="schale-schirm-titel"]')?.textContent || "").trim());
const alle = (a) => page.evaluate((s) => [...document.querySelectorAll(`[data-anker="${s}"]`)].map((e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 200)), a);
const verlaufZeilen = async (wort) => {
  await vue(page, "verlauf"); await warte(2500);
  return page.evaluate((w) => (document.querySelector(".content")?.innerText || "").split("\n").filter((l) => l.includes(w)).length, wort);
};

try {
  // ================= LE TIROIR =================
  if (teil("tiroir")) {
    await profilWaehlen(page, "Administrator");
    await vue(page, "plan"); await warte(2500);
    await spielen("josan-tiroir", "tiroir-r1", "master", async () => {
      const zahl = await lies(page, "josan-knopf-zahl");
      await klick(page, "josan-knopf"); await warte(1200);
      if (!(await ankerDa(page, "josan-tiroir", 5000))) return { statut: "FAIL", grund: "josan-knopf n ouvre pas josan-tiroir" };
      const kontext = await page.evaluate(() => [...document.querySelectorAll('[data-anker="josan-tiroir-kontext"] .jt-kv-z')].map((z) => z.textContent.replace(/\s+/g, " ").trim()));
      const saetze = await page.evaluate(() => document.querySelectorAll('[data-anker="josan-tiroir-saetze"] .jt-liste > li').length);
      const weitere = await lies(page, "josan-tiroir-weitere");
      const w = weitere.da ? Number((weitere.text.match(/(\d+)\s*$/) || [])[1] || 0) : 0;
      const pastille = zahl.da ? Number(zahl.text) : 0;
      const lu = { pastille: zahl.da ? zahl.text : "(sans pastille)", kontext, saetze, weitere: w, still: (await lies(page, "josan-tiroir-still")).da, titel: await titel() };
      const ok = kontext.some((k) => /^Schirm/.test(k)) && kontext.some((k) => /^Woche/.test(k)) && saetze + w === pastille;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le contexte ne porte pas « Schirm » et « Woche », ou phrases + weitere ≠ pastille" };
    }, tally);
    await spielen("josan-tiroir", "tiroir-r2", "master", async () => {
      if (!(await lies(page, "josan-tiroir")).da) { await klick(page, "josan-knopf"); await warte(1000); }
      const vorP = await pfad(); const vorT = await titel();
      await page.keyboard.press("Escape"); await warte(800);
      const lu = { tiroir_present: (await lies(page, "josan-tiroir")).da, meme_adresse: (await pfad()) === vorP, meme_titre: (await titel()) === vorT, titre: vorT };
      return !lu.tiroir_present && lu.meme_adresse && lu.meme_titre ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "Échap ne ferme pas le tiroir, ou l écran a bougé" };
    }, tally);
  }

  // ================= LE BILAN =================
  if (teil("bilanz")) {
    await profilWaehlen(page, "Geschäftsführung");
    await warte(3000);
    const g1 = await gesehen(page, "bilanz");
    const wochen1 = await page.evaluate(() => [...document.querySelectorAll('[data-anker="bilanz.woche"]')].map((b) => b.getAttribute("data-woche")));
    await vue(page, "plan"); await warte(800); await vue(page, "lage"); await warte(2500);
    const wochen2 = await page.evaluate(() => [...document.querySelectorAll('[data-anker="bilanz.woche"]')].map((b) => b.getAttribute("data-woche")));
    const listen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="bilanz-liste"]')].map((l) => ({ id: l.getAttribute("data-liste"), zahl: !!l.querySelector('[data-anker="bilanz-zahl"]'), stumm: !!l.querySelector('[data-anker="bilanz-stumm"]') })));
    const n = await verlaufZeilen("Momentaufnahme der Aufgabenliste angelegt");
    await spielen("bilanz", "bilanz-r1", "chefin", async () => {
      await profilWaehlen(page, "Einsatzleitung"); await warte(2500);
      const el = { lage_bilanz: (await lies(page, "lage.bilanz")).da, lage_schirm: (await lies(page, "lage.schirm")).da };
      const lu = { semaines_1: wochen1, semaines_2: wochen2, verlauf_lignes_photo: n, einsatzleitung: el };
      const ok = wochen1.length >= 1 && JSON.stringify(wochen1) === JSON.stringify(wochen2) && n === 1 && el.lage_schirm && !el.lage_bilanz;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la semaine en cours n a pas sa photo unique (Verlauf ≠ 1 ligne), la rouverture en pose une autre, ou la Lage de l Einsatzleitung porte le bilan" };
    }, tally);
    await spielen("bilanz", "bilanz-r2", "chefin", async () => {
      const leer = g1["bilanz.wochen-leer"] || g1["bilanz.wochen-ungelesen"];
      const unge = g1["bilanz-ungelesen"];
      const lu = { premier_etat_peint: leer ? leer[0] : null, bilanz_ungelesen: unge ? unge[0] : null, ensuite: Object.keys(g1) };
      if (!leer && !unge) return { statut: "FAIL", lu, grund: "la première image porte déjà une semaine : aucun état sans photo n a été peint" };
      const ok = !!leer && !!unge && /nicht gemessen/.test(unge[0].text) && !/\b0\b/.test(unge[0].text);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "sans photo, bilanz-ungelesen ne dit pas « nicht gemessen »" };
    }, tally);
    await spielen("bilanz-listen", "bilanz-listen-r1", "chefin", async () => {
      const lu = { listen };
      const ids = listen.map((l) => l.id).sort().join(",");
      const ok = listen.length === 5 && listen.every((l) => l.zahl !== l.stumm);
      return ok ? { statut: "PASS", lu: { ...lu, ids } } : { statut: "FAIL", lu, grund: "pas cinq bilanz-liste, ou une liste porte à la fois (ou ni) bilanz-zahl et bilanz-stumm" };
    }, tally);
  }

  // ================= HEUTE =================
  if (teil("heute")) {
    await profilWaehlen(page, "Administrator");
    await vue(page, "assistent"); await warte(1500);
    await klick(page, "assistent.reiter-heute"); await warte(1200);
    await spielen("assistent-heute", "heute-r1", "master", async () => {
      if (!(await ankerDa(page, "assistent.dauer.neu", 6000))) return { statut: "FAIL", lu: { anker: Object.keys(await gesehen(page, "assistent.")) }, grund: "assistent.dauer.neu absent de l onglet Heute" };
      // Un ordre créé avec une heure DÉJÀ passée se planifie la semaine suivante (naechsterTermin) : il
      // ne devient jamais dû. L'ordre se pose donc à la minute qui suit, et la sonde attend qu'elle passe.
      const heute = await page.evaluate(() => { const d = new Date(Date.now() + 90000); return { tag: (d.getDay() + 6) % 7, hhmm: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") }; });
      const stunde = heute.hhmm;
      await page.focus('[data-anker="assistent.dauer.neu"] input.inp:not([type="time"])');
      await page.keyboard.type("Plane die Woche", { delay: 20 });
      const tagGesetzt = await josanWahl(page, '[data-anker="assistent.dauer.neu"]', heute.tag);
      await page.evaluate((u) => { const s = document.querySelector('[data-anker="assistent.dauer.neu"] input[type="time"]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(s, u); s.dispatchEvent(new Event("input", { bubbles: true })); }, stunde);
      await klick(page, "assistent.dauer.anlegen"); await warte(1000);
      const liste1 = await alle("assistent.dauer");
      await warte(150000);
      await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector('[data-anker="schale-schirm-titel"]', { timeout: 120000 }); await warte(2500);
      if (!/assistent/.test(await pfad())) await vue(page, "assistent");
      await klick(page, "assistent.reiter-heute"); await warte(1500);
      const faellig = await alle("assistent.dauer.faellig");
      const vb = await lies(page, "assistent.dauer.vorbereiten");
      if (!vb.da) return { statut: "FAIL", lu: { tag: tagGesetzt, stunde, liste_apres_anlegen: liste1, faellig }, grund: "l ordre dû ne porte pas assistent.dauer.vorbereiten après rechargement" };
      await klick(page, "assistent.dauer.vorbereiten"); await warte(2500);
      const lu = { tag: tagGesetzt, stunde, liste_apres_anlegen: liste1, faellig, befehl: (await lies(page, "assistent.befehl")).da, vorschau: (await lies(page, "assistent.befehl.vorschau")).da, ja: (await lies(page, "assistent.befehl.ja")).da, fehlt: (await lies(page, "assistent.befehl.fehlt")).text || null };
      const ok = lu.befehl && ((lu.vorschau && lu.ja) || !!lu.fehlt);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Jetzt vorbereiten » n ouvre pas la conversation sur assistent.befehl avec son aperçu et son oui" };
    }, tally);
  }

  // ================= AUDIT-MAPPE =================
  if (teil("amp")) {
    await profilWaehlen(page, "Qualitätsmanagement");
    await vue(page, "auditmappe"); await warte(3000);
    const g = await gesehen(page, "auditmappe");
    await spielen("audit-mappe", "amp-r1", "qm", async () => {
      const vorKette = (g["auditmappe.laedt"] || g["auditmappe.ungelesen"] || [])[0];
      const kette = (g["auditmappe.kette"] || [])[0];
      const lu = { premier: vorKette || null, kette_peinte_a: kette ? kette.t : null, ordre: Object.keys(g) };
      if (!vorKette) return { statut: "FAIL", lu, grund: "aucun état auditmappe.laedt ni auditmappe.ungelesen n a été peint avant la Mappe" };
      const ok = !kette || kette.t >= vorKette.t;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une chaîne est peinte avant que le magasin ait répondu" };
    }, tally);
    await spielen("audit-mappe", "amp-r2", "qm", async () => {
      let wahl = await lies(page, "auditmappe.wahl");
      const vorher = { wahl: wahl.da, anlegen: (await lies(page, "auditmappe.anlegen")).da, leer: (await lies(page, "auditmappe.leer")).text || null };
      if (!wahl.da && vorher.anlegen) {
        // la précondition « une Mappe existante » se pose par le geste de l'écran : « Neue Audit-Mappe »
        await page.focus('[data-anker="auditmappe.anlegen"] input'); await page.keyboard.type("H2 Probe-Audit", { delay: 15 });
        await page.evaluate(() => document.querySelector('[data-anker="auditmappe.anlegen"] button')?.click()); await warte(2500);
        vorher.angelegt_par_le_geste = true;
      }
      wahl = await lies(page, "auditmappe.wahl");
      // La chaîne d'une Mappe neuve naît de son Umfang (« Umfang festlegen ») ; ses maillons se lisent
      // en dépliant la Baustelle dans auditmappe.kette.
      if (!(await page.evaluate(() => !!document.querySelector('[data-anker="auditmappe.umfang.stand"]')))) {
        if (await klick(page, "auditmappe.ziehen")) { await warte(2500); vorher.umfang_par_le_geste = true; }
      }
      // la première Baustelle de la chaîne est dépliée d office ; on ne la replie pas
      await page.evaluate(() => { const b = document.querySelector('[data-anker="auditmappe.baustelle.oeffnen"][aria-expanded="false"]'); if (b && !document.querySelector('[data-anker="auditmappe.baustelle.oeffnen"][aria-expanded="true"]')) b.click(); });
      await warte(1200);
      const version = await lies(page, "auditmappe.version");
      const glieder = await alle("auditmappe.glied");
      const lu = { vorher, wahl: wahl.da, version: version.text || null, kette: (await lies(page, "auditmappe.kette")).da, glieder: glieder.length };
      const ok = wahl.da && version.da && /\d/.test(version.text) && lu.kette && glieder.length > 0;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la Mappe choisie ne montre pas sa version et sa chaîne" };
    }, tally);
  }

  // ================= DATENCENTER =================
  if (teil("dc")) {
    await profilWaehlen(page, "Administrator");
    await vue(page, "datencenter"); await warte(3000);
    const g0 = await gesehen(page, "datencenter.");
    await spielen("datencenter-blicke-suche", "dcb-r1", "master", async () => {
      await klick(page, "datencenter.blick.dossiers"); await warte(1500); const p1 = await pfad();
      await klick(page, "datencenter.blick.situationen"); await warte(1500); const p2 = await pfad();
      await klick(page, "datencenter.blick.dokumente"); await warte(1500); const p3 = await pfad();
      await page.goBack(); await warte(2500); const zurueck = await pfad(); const zurueckBlick = await ankerDa(page, "datencenter.situationen", 8000);
      await klick(page, "datencenter.blick.dossiers"); await warte(1500);
      await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector('[data-anker="schale-schirm-titel"]', { timeout: 120000 });
      const nachReload = { dossiers: await ankerDa(page, "datencenter.dossiers", 30000), pfad: await pfad() };
      const lu = { p1, p2, p3, retour: zurueck, retour_regard_situationen: zurueckBlick, rechargement: nachReload };
      const ok = p1 === "/datencenter/dc-dossiers" && p2 === "/datencenter/dc-situationen" && p3 === "/datencenter" && zurueck === "/datencenter/dc-situationen" && zurueckBlick && nachReload.pfad === "/datencenter/dc-dossiers" && nachReload.dossiers;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "les regards n écrivent pas leur chemin, Retour ne revient pas au regard précédent, ou le rechargement le perd" };
    }, tally);
    await spielen("datencenter-dossiers", "dcd-r1", "master", async () => {
      if (!(await lies(page, "datencenter.dossiers")).da) { await klick(page, "datencenter.blick.dossiers"); await warte(1500); }
      const gruppen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="datencenter.dossiers.gruppe"]')].map((d, i) => ({ i, kopf: (d.querySelector("summary")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 140), deckung: d.querySelector('[data-anker="datencenter.dossiers.deckung"]')?.textContent.trim() || null })));
      const person = gruppen.find((x) => x.deckung);
      if (!person) return { statut: "FAIL", lu: { gruppen: gruppen.length }, grund: "aucun dossier Person ne porte datencenter.dossiers.deckung" };
      await page.evaluate((i) => { const d = document.querySelectorAll('[data-anker="datencenter.dossiers.gruppe"]')[i]; d.open = true; }, person.i); await warte(600);
      const inhalt = await page.evaluate((i) => { const d = document.querySelectorAll('[data-anker="datencenter.dossiers.gruppe"]')[i]; return [...d.querySelectorAll("li")].map((l) => l.textContent.replace(/\s+/g, " ").trim().slice(0, 120)).slice(0, 6); }, person.i);
      const lu = { gruppen: gruppen.length, deckung: person.deckung, pieces: inhalt.length, vorschlag: inhalt.some((x) => /Vorschlag/.test(x)) };
      const ok = /gedeckt|Pflicht offen: \d+|nicht gemessen/.test(person.deckung);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la pastille ne dit ni « gedeckt », ni « Pflicht offen: n », ni « nicht gemessen »" };
    }, tally);
    await spielen("datencenter-dossiers", "dcd-r2", "master", async () => {
      const sys = await lies(page, "datencenter.dossiers.system");
      const oz = await lies(page, "datencenter.dossiers.ohne-zeiger");
      await page.evaluate(() => document.querySelectorAll('[data-anker="datencenter.dossiers.system"], [data-anker="datencenter.dossiers.ohne-zeiger"]').forEach((d) => { d.open = true; })); await warte(500);
      const sysNamen = await page.evaluate(() => { const d = document.querySelector('[data-anker="datencenter.dossiers.system"]'); return d ? [...d.querySelectorAll("li")].map((l) => l.textContent.replace(/\s+/g, " ").trim().slice(0, 80)) : []; });
      const anderswo = await page.evaluate((namen) => { const andere = [...document.querySelectorAll('[data-anker="datencenter.dossiers.gruppe"] li')].map((l) => l.textContent.replace(/\s+/g, " ").trim().slice(0, 80)); return namen.filter((n) => andere.includes(n)).length; }, sysNamen);
      const satz = sys.da ? sys.text : "";
      const lu = { system_present: sys.da, pieces_systeme: sysNamen.length, aussi_ailleurs: anderswo, ohne_zeiger: oz.da, phrase_original: /Original/.test(satz) };
      if (!sys.da) return { statut: "BLOCKED", lu, grund: "la démo ne porte aucune pièce « Vom System erzeugt » : la section datencenter.dossiers.system n existe pas (elle naît d une pièce générée)" };
      const ok = anderswo === 0 && /Original/.test(satz) && oz.da;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une pièce du système apparaît dans un autre dossier, ou la phrase « l original fait foi » manque" };
    }, tally);
    await spielen("datencenter-blicke-suche", "dcb-r2", "master", async () => {
      await vue(page, "datencenter"); await warte(1500);
      await klick(page, "datencenter.blick.dokumente"); await warte(1000);
      await page.evaluate(() => [...document.querySelectorAll(".content button")].find((x) => /Ganzes Haus/.test(x.textContent))?.click()); await warte(800);
      await klick(page, "datencenter.suche.volltext"); await warte(800);
      const feld = await page.$(".content input.inp.search");
      if (!feld) return { statut: "FAIL", grund: "le champ de recherche manque" };
      await neuTippen(feld, "AKTE-2026-0001", { delay: 15 }); await warte(2500);
      const s1 = await lies(page, "datencenter.suche.stand");
      const lesGruende = () => page.evaluate(() => [...document.querySelectorAll('[data-anker="datencenter.suche.gruende"]')].map((e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 100)));
      let gruende = await lesGruende();
      // si l AKTE ne porte aucune pièce, un second mot de la maison pour lire « Gefunden über »
      let zweit = null;
      if (!gruende.length) {
        for (const w of ["2026-KW41", "KW41", "KW 41", "A-2291"]) {
          await neuTippen(feld, w, { delay: 15 }); await warte(2000);
          gruende = await lesGruende();
          if (gruende.length) { zweit = w; break; }
        }
      }
      await neuTippen(feld, "Gleis", { delay: 15 }); await warte(2500);
      const s2 = await lies(page, "datencenter.suche.stand");
      const lu = { stand_akte: s1.text, second_mot: zweit, lignes_avec_gruende: gruende.length, exemple: gruende[0] || null, stand_mot_libre: s2.text };
      const ok = /Verstanden: AKTE-2026-0001 \(Akte\)/.test(s1.text || "") && gruende.length > 0 && gruende.every((g) => /Gefunden über/.test(g)) && /Text der Dateien nicht gelesen|Text gelesen: 0 \/ \d+/.test(s2.text || "");
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la recherche ne dit pas ce qu elle a compris, une ligne ne dit pas « Gefunden über », ou le mot libre ne dit pas « Text der Dateien nicht gelesen »" };
    }, tally);
    await spielen("datencenter-fiche", "dcf-r1", "master", async () => {
      await feldLeeren();
      await page.evaluate(() => [...document.querySelectorAll(".content button")].find((x) => /Ganzes Haus/.test(x.textContent))?.click()); await warte(800);
      const k = await klick(page, "datencenter.fiche.oeffnen");
      if (!k) return { statut: "FAIL", grund: "aucune ligne ne porte datencenter.fiche.oeffnen" };
      const da = await ankerDa(page, "datencenter.fiche.herkunft", 15000);
      const teile = await page.evaluate(() => ["herkunft", "versionen", "zeiger", "geschlossen", "anforderungen"].filter((t) => !!document.querySelector(`[data-anker="datencenter.fiche.${t}"]`)));
      const p1 = await pfad();
      await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector('[data-anker="schale-schirm-titel"]', { timeout: 120000 });
      const wieder = await ankerDa(page, "datencenter.fiche.herkunft", 40000);
      const lu = { fiche: da, parties: teile, pfad_form: p1.replace(/dc-dok-[^/?]+/, "dc-dok-<empreinte>"), apres_rechargement: { rouverte: wieder, meme_pfad: (await pfad()) === p1 } };
      const ok = da && teile.length === 5 && /^\/datencenter\/dc-dok-/.test(p1) && wieder && lu.apres_rechargement.meme_pfad;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la fiche n a pas ses cinq parties, l adresse ne devient pas /datencenter/dc-dok-<empreinte>, ou le rechargement la perd" };
    }, tally);
    const situationenAuf = async () => {
      await vue(page, "datencenter"); await warte(1500); await klick(page, "datencenter.blick.situationen"); await warte(1500);
      if ((await lies(page, "datencenter.vorschlaege.suchen")).da) { await klick(page, "datencenter.vorschlaege.suchen"); await warte(3000); }
      return page.evaluate(() => document.querySelectorAll('[data-anker="datencenter.vorschlag"]').length);
    };
    await spielen("datencenter-zu-klaeren", "dcz-r1", "master", async () => {
      const vB = await verlaufZeilen("Vorgeschlagener Zeiger bestätigt");
      const m0 = await situationenAuf();
      if (!m0) return { statut: "FAIL", lu: { vorschlaege: 0 }, grund: "aucune proposition dans datencenter.vorschlaege après la recherche" };
      await klick(page, "datencenter.vorschlag.bestaetigen");
      const t = await toastDa(page, "Zuordnung bestätigt", 8000);
      await warte(1200);
      const m1 = await page.evaluate(() => document.querySelectorAll('[data-anker="datencenter.vorschlag"]').length);
      const vN = await verlaufZeilen("Vorgeschlagener Zeiger bestätigt");
      const lu = { file_avant: m0, file_apres: m1, toast: t ? t.text : null, verlauf: [vB, vN] };
      return t && m1 === m0 - 1 && vN === vB + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la confirmation ne dit pas « Zuordnung bestätigt », ne retire pas la ligne, ou le Verlauf ne gagne pas sa ligne" };
    }, tally);
    await spielen("datencenter-zu-klaeren", "dcz-r2", "master", async () => {
      const m0 = await situationenAuf();
      if (!m0) return { statut: "FAIL", grund: "plus aucune proposition à écarter" };
      await klick(page, "datencenter.vorschlag.verwerfen"); await warte(700);
      const f = await frageLesen(page);
      const okZu = f ? f.knoepfe[f.knoepfe.length - 1] : null;
      if (f) { await frageKlick(page, 0); await warte(500); }
      // sous un profil qui voit le Datencenter sans le droit « Dateien & Postfach »
      const wechsel = await profilWechseln(page, "Statistiker");
      const s0 = await situationenAuf();
      const kb = await klick(page, "datencenter.vorschlag.bestaetigen");
      const t = await toastDa(page, "Keine Berechtigung", 6000);
      await warte(800);
      const s1 = await page.evaluate(() => document.querySelectorAll('[data-anker="datencenter.vorschlag"]').length);
      const lu = { boite: f ? { titre: f.titel, champs: f.felder, ok_ferme_sans_motif: okZu ? okZu.off : null } : null, statistiker: { wechsel, vorschlaege: s0, clic: kb, toast: t ? t.text : null, reste: s1 } };
      const ok = !!f && !!okZu && okZu.off === true && !!t && /darf im Bereich „Dateien & Postfach“ nicht schreiben/.test(t.text) && s1 === s0;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "écarter accepte sans motif, ou le profil sans droit n est pas refusé avec son motif, ou la proposition quitte la file" };
    }, tally);
    await profilWaehlen(page, "Administrator");
    await page.goto(BASE + "/datencenter/dc-situationen?dev=dispo", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-anker="schale-schirm-titel"]', { timeout: 120000 }); await warte(4000);
    await spielen("datencenter-zu-klaeren", "dcz-r3", "master", async () => {
      const g = await gesehen(page, "datencenter.situationen");
      const q = (g["datencenter.situationen.quellen"] || []).map((x) => x.text);
      const d = (g["datencenter.situationen.deckung"] || []).map((x) => x.text);
      const lu = { quellen_peintes: q.slice(0, 3), deckung_peinte: d.slice(0, 3) };
      const ok = q.some((x) => /nicht gemessen/i.test(x)) && d.some((x) => /Nicht gemessen/.test(x));
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "avant la lecture des sources, le regard ne dit pas « Nicht gemessen » et ne nomme pas la source muette" };
    }, tally);
  }
  // ================= LAGE ET QM-ÜBERSICHT : la file non lue =================
  if (teil("lage")) {
    // lage-r1 : la file non lue se lit par source. On cherche, profil par profil, une Lage qui porte À LA
    // FOIS des sources muettes dans kompass-stumm et une dimension sans source (lage.dimension.stumm).
    const lauf = [];
    for (const p of ["Teamleiter", "Einsatzleitung", "Kraftstoff", "Unterkunft", "Lohnbuchhaltung", "Statistiker", "Administrator"]) {
      await profilWaehlen(page, p); await warte(4000);
      const r = await page.evaluate(() => ({
        stumm: [...document.querySelectorAll('[data-anker="kompass-stumm-punkt"]')].map((e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 80)),
        dims: [...document.querySelectorAll('[data-anker="lage.dimension"]')].map((d) => ({ zahl: d.querySelector('[data-anker="lage.dimension.zahl"]')?.textContent.trim() ?? null, stumm: d.querySelector('[data-anker="lage.dimension.stumm"]')?.textContent.trim() ?? null })),
        horizonte: [...document.querySelectorAll('[data-anker="lage.horizont"]')].map((h) => h.textContent.replace(/\s+/g, " ").trim().slice(0, 60)),
        nichtGelesen: !!document.querySelector('[data-anker="lage.nicht-gelesen"]') }));
      lauf.push({ profil: p, muets: r.stumm.length, exemple: r.stumm[0] || null, dim_stumm: r.dims.filter((d) => d.stumm).map((d) => d.stumm), dims: r.dims.length, double: r.dims.filter((d) => d.zahl && d.stumm).length, horizonte: r.horizonte, nicht_gelesen: r.nichtGelesen });
      if (r.stumm.length) break;
    }
    await spielen("lage", "lage-r1", lauf[lauf.length - 1].profil === "Administrator" ? "master" : "teamleiter", async () => {
      const t = lauf.find((x) => x.muets);
      const lu = { lauf };
      if (!t) return { statut: "FAIL", lu, grund: "aucune Lage ne range de source muette dans kompass-stumm" };
      const ok = lauf.every((x) => x.double === 0 && !x.nicht_gelesen) && t.exemple && /nicht gemessen/.test(t.exemple);
      return ok ? { statut: "PASS", lu: { ...lu, temoin: t.profil } } : { statut: "FAIL", lu, grund: "une dimension porte à la fois un compte et le mot de son manque, ou un zéro tient lieu d inconnu" };
    }, tally);
  }
  if (teil("qm")) {
    // qm-ue-r1 : chaque espace, à chaque mutation depuis le premier rendu, avec l'état qu'il PEINT.
    await page.evaluateOnNewDocument(() => {
      const spur = (window.__qmSpur = []);
      const t0 = performance.now();
      const lies = () => { for (const r of document.querySelectorAll('[data-anker="qm.raum"]')) {
        const st = r.querySelector('[data-anker="qm.raum.leer"]') ? "leer" : r.querySelector('[data-anker="qm.raum.ungelesen"]') ? "ungelesen" : r.querySelector('[data-anker="qm.raum.ohne-quelle"]') ? "ohne-quelle" : "fakten";
        const code = r.getAttribute("data-raum"); const l = spur.filter((x) => x.code === code).pop();
        if (!l || l.st !== st) spur.push({ code, st, t: Math.round(performance.now() - t0) }); } };
      new MutationObserver(lies).observe(document, { childList: true, subtree: true, characterData: true });
    });
    await profilWaehlen(page, "Qualitätsmanagement");
    await vue(page, "qmcockpit"); await warte(4000);
    await spielen("qm-uebersicht", "qm-ue-r1", "qm", async () => {
      const spur = await page.evaluate(() => window.__qmSpur || []);
      const codes = [...new Set(spur.map((x) => x.code))];
      const faux = codes.filter((c) => { const l = spur.filter((x) => x.code === c); return l.some((x) => x.st === "leer") && l[l.length - 1].st !== "leer"; });
      const lu = { espaces: codes.length, etats_peints: spur.slice(0, 30), calme_puis_autre: faux, ungelesen_peint: spur.some((x) => x.st === "ungelesen") };
      if (codes.length !== 6) return { statut: "FAIL", lu, grund: "l écran ne peint pas six espaces" };
      return !faux.length ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: `un espace s est peint calme avant d avoir lu ses sources : ${faux.join(", ")}` };
    }, tally);
    const lauf = [];
    for (const p of ["Qualitätsmanagement", "Geschäftsführung", "Administrator"]) {
      await profilWaehlen(page, p);
      await vue(page, "qmcockpit"); await warte(2500);
      const r = await page.evaluate(() => [...document.querySelectorAll('[data-anker="qm.raum"]')].map((x) => ({
        ohneQuelle: !!x.querySelector('[data-anker="qm.raum.ohne-quelle"]'), leer: !!x.querySelector('[data-anker="qm.raum.leer"]'),
        ungelesen: !!x.querySelector('[data-anker="qm.raum.ungelesen"]'), offen: x.querySelector('[data-anker="qm.raum.offen"]')?.textContent.trim() ?? null })));
      lauf.push({ profil: p, raeume: r.length, ohne_quelle: r.filter((x) => x.ohneQuelle).length, leer_et_ohne_quelle: r.filter((x) => x.ohneQuelle && x.leer).length, g: Object.keys(await gesehen(page, "qm.")).filter((k) => /ungelesen|raum\.ungelesen/.test(k)) });
    }
    await spielen("qm-uebersicht", "qm-ue-r4", "qm", async () => {
      const lu = { lauf };
      const ok = lauf.every((l) => l.raeume === 6 && l.ohne_quelle === 0 && l.leer_et_ohne_quelle === 0);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "un profil de l ecran ne rend pas six espaces, ou un espace sans source se montre calme" };
    }, tally);
  }
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
