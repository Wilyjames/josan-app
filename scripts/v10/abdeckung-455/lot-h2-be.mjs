// WORTLAUT 473, LOT H2 : les fonctions du document (bloc BE, 469 fiches) restées rouges, jouées en LOCAL
// (?dev=dispo, ?dev=ma&mid=…), sur le monde de démo qui renaît à chaque chargement. Chaque verdict passe
// par beUrteil (lot-h-lib.mjs) : un PASS exige une lecture, un FAIL ou un BLOCKED dit sa raison, et la
// ligne va dans PROBE/H2 sous un identifiant à part, sans jamais réécrire une ligne du staging.
// Usage : LOTH_BASE=http://localhost:5251 node scripts/v10/abdeckung-455/lot-h2-be.mjs [teil,teil]
import { starten, profilWaehlen, profilWechseln, vue, warte, ankerDa, klick, lies, beSpielen, toastDa, toasts,
  frageLesen, frageKlick, frageTippe, bereit, BASE, klickSel, textSel } from "./lot-h-lib.mjs";

const NUR = process.argv[2] || "";
const teil = (n) => !NUR || NUR.split(",").includes(n);
const tally = {};
const { browser, page } = await starten();
const tippeFrage = async (txt) => { const e = await page.$(".frage-box input.frage-voll, .frage-box textarea.frage-voll, .frage-box input, .frage-box textarea"); if (!e) return false; await e.type(txt, { delay: 12 }); return true; };
const inhalt = () => page.evaluate(() => (document.querySelector(".content") || document.body).innerText);
const maLaden = async (mid) => {
  await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(mid), { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => document.body && document.body.innerText.length > 40, { timeout: 120000 });
  await warte(3500);
};

try {
  // ================= MITARBEITER =================
  if (teil("ma")) {
    await beSpielen("mitarbeiter-erstlogin", "mitarbeiter", async () => {
      // Une fiche du semis sans setupOk : la démo en porte une (demoData.js).
      const { demoData } = await import("../../../src/lib/demoData.js");
      const neu = demoData().stammdaten.mitarbeiter.find((m) => !m.setupOk);
      if (!neu) return { statut: "BLOCKED", grund: "le semis ne porte aucune fiche sans setupOk" };
      await maLaden(neu.id);
      const offen = await page.evaluate(() => !!document.querySelector(".fl-card"));
      if (!offen) return { statut: "FAIL", lu: { fiche_sans_setup: true }, grund: "l assistant de bienvenue ne s ouvre pas pour une fiche sans setupOk" };
      const schritt1 = await page.evaluate(() => ({ sprachen: document.querySelectorAll(".fl-lang").length, geburtstag: !!document.querySelector(".fl-body .inp") }));
      await klickSel(page, ".fl-cta"); await warte(500);
      const felder = await page.$$(".fl-body input.inp");
      if (felder.length < 2) return { statut: "FAIL", lu: { schritt1 }, grund: "l étape 2 ne porte pas les deux champs du contact d urgence" };
      await felder[0].type("Notfall H2", { delay: 10 }); await felder[1].type("0170 0000000", { delay: 10 });
      await klickSel(page, ".fl-cta");
      const t = await page.waitForFunction(() => /Willkommen an Bord/.test(document.body.innerText), { timeout: 6000 }).then(() => ({ text: "Willkommen an Bord! Profil eingerichtet ✓" })).catch(() => null);
      await warte(800);
      const zu = await page.evaluate(() => !document.querySelector(".fl-card"));
      // « Ne réapparaît jamais une fois setupOk:true » : on change d onglet et on revient.
      await page.evaluate(() => { const b = [...document.querySelectorAll(".tabbar button, .mobbar button, nav button")]; if (b[1]) b[1].click(); if (b[0]) b[0].click(); });
      await warte(800);
      const nieWieder = await page.evaluate(() => !document.querySelector(".fl-card"));
      const lu = { etape1: schritt1, toast: t ? t.text : null, ferme: zu, ne_revient_pas: nieWieder };
      return zu && nieWieder ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Los geht's! » ne ferme pas l assistant, ou l assistant revient" };
    }, tally);

    await beSpielen("mitarbeiter-sans-fiche", "mitarbeiter", async () => {
      await maLaden("h2-konto-ohne-akte");
      const t = await page.evaluate(() => document.body.innerText);
      const knopf = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.textContent.trim()).filter(Boolean));
      const lu = { titre: /Kein Mitarbeiter-Datensatz/.test(t), phrase: /mit keinem Mitarbeiter verknüpft/.test(t), boutons: knopf.slice(0, 5), tabbar: await page.evaluate(() => !!document.querySelector(".tabbar, .mobbar")) };
      const ok = lu.titre && lu.phrase && !lu.tabbar;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "un compte sans fiche ne rend pas l écran « Kein Mitarbeiter-Datensatz », ou ouvre l app" };
    }, tally);
  }
  // ================= MASTER : STAMMDATEN =================
  // Le Verlauf compte les lignes d'un libellé : lu AVANT et APRÈS le geste, dans la même session.
  const verlaufZahl = async (wort) => {
    await vue(page, "verlauf"); await warte(2500);
    // L'archive se déplie quand elle existe : un compte partiel ne vaut rien.
    await page.evaluate(() => { for (const d of document.querySelectorAll(".content details")) d.open = true; });
    await warte(500);
    return page.evaluate((w) => ((document.querySelector(".content") || document.body).innerText.split(w).length - 1), wort);
  };
  const stamm = async () => { await vue(page, "stamm"); await warte(2500); };
  if (teil("master")) {
    await profilWaehlen(page, "Administrator");
    // ---- Schreibrechte : une case, puis « Standard »
    const vorRechte = await verlaufZahl("Schreibrechte geändert");
    await stamm();
    const zeile = await page.evaluate(() => {
      const sec = document.querySelector('[data-anker="stammdaten.schreibrechte"]'); if (!sec) return { fehlt: true };
      const rows = [...sec.querySelectorAll("tbody tr")];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if ([...r.querySelectorAll("button")].some((b) => /Standard/.test(b.textContent))) continue; // déjà surchargée
        const cbs = [...r.querySelectorAll('input[type="checkbox"]')];
        const j = cbs.findIndex((c) => !c.disabled && !c.checked);
        if (j >= 0) return { i, j, bereich: r.querySelector("td b")?.textContent.trim(), rolle: cbs[j].parentElement.textContent.trim(), vorher: cbs.filter((c) => c.checked).length };
      }
      return { keine: true };
    });
    await beSpielen("master-schreibrecht-case", "master", async () => {
      if (zeile.fehlt || zeile.keine) return { statut: "FAIL", lu: zeile, grund: "la matrice des Schreibrechte n offre aucune case libre sur un domaine sans surcharge" };
      await page.evaluate((z) => { const r = document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] tbody tr')[z.i]; r.querySelectorAll('input[type="checkbox"]')[z.j].click(); }, zeile);
      await warte(1200);
      const nach = await page.evaluate((z) => { const r = document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] tbody tr')[z.i]; const cbs = [...r.querySelectorAll('input[type="checkbox"]')];
        return { coche: cbs[z.j].checked, cochees: cbs.filter((c) => c.checked).length, standard: [...r.querySelectorAll("button")].some((b) => /Standard/.test(b.textContent)) }; }, zeile);
      const n = await verlaufZahl("Schreibrechte geändert");
      const lu = { bereich: zeile.bereich, rolle: zeile.rolle, avant: zeile.vorher, apres: nach, verlauf_avant: vorRechte, verlauf_apres: n };
      return nach.coche && nach.standard && n === vorRechte + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la case cochée ne tient pas, « Standard » n apparaît pas, ou le Verlauf ne gagne pas sa ligne « Schreibrechte geändert »" };
    }, tally);
    await beSpielen("master-schreibrecht-standard", "master", async () => {
      if (zeile.fehlt || zeile.keine) return { statut: "BLOCKED", grund: "aucune surcharge n a pu être posée (master-schreibrecht-case)" };
      const vor = await verlaufZahl("Schreibrechte geändert");
      await stamm();
      const k = await page.evaluate((z) => { const r = document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] tbody tr')[z.i]; const b = [...r.querySelectorAll("button")].find((x) => /Standard/.test(x.textContent)); if (!b) return false; b.click(); return true; }, zeile);
      if (!k) return { statut: "FAIL", lu: { zeile: zeile.bereich }, grund: "le bouton « Standard » manque sur la ligne surchargée" };
      await warte(1200);
      const nach = await page.evaluate((z) => { const r = document.querySelectorAll('[data-anker="stammdaten.schreibrechte"] tbody tr')[z.i]; const cbs = [...r.querySelectorAll('input[type="checkbox"]')];
        return { coche: cbs[z.j].checked, cochees: cbs.filter((c) => c.checked).length, standard: [...r.querySelectorAll("button")].some((b) => /Standard/.test(b.textContent)) }; }, zeile);
      const n = await verlaufZahl("Schreibrechte geändert");
      const lu = { bereich: zeile.bereich, apres: nach, retour_au_standard: nach.cochees === zeile.vorher, verlauf_avant: vor, verlauf_apres: n };
      return !nach.standard && !nach.coche && nach.cochees === zeile.vorher && n === vor + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Standard » n efface pas la surcharge, ou le Verlauf ne gagne pas sa ligne" };
    }, tally);

    // ---- Mitarbeiter : ajouter puis retirer
    await beSpielen("master-mitarbeiter-crud", "master", async () => {
      const vA = await verlaufZahl("Mitarbeiter angelegt"); const vE = await verlaufZahl("Mitarbeiter entfernt");
      await stamm();
      const n0 = await page.evaluate(() => document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length);
      const add = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="stammdaten.mitarbeiter"] button.btn-addp')].find((x) => /Mitarbeiter/.test(x.textContent)); if (!b) return false; b.click(); return true; });
      if (!add) return { statut: "FAIL", grund: "« + Mitarbeiter » absent" };
      await warte(1200);
      const n1 = await page.evaluate(() => document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length);
      // nommer la nouvelle fiche (dernière ligne) : le champ Name est le premier input
      const name = "H2 Probe Neu";
      const h = await page.evaluateHandle(() => { const r = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].pop(); return r && r.querySelector("input"); });
      if (h.asElement()) { await h.asElement().click({ clickCount: 3 }); await h.asElement().type(name, { delay: 10 }); await page.keyboard.press("Tab"); }
      await warte(1000);
      const del = await page.evaluate(() => { const r = [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].pop(); const b = r && r.querySelector("button.edp-del"); if (!b) return false; b.click(); return true; });
      if (!del) return { statut: "FAIL", lu: { n0, n1 }, grund: "le « × » de la ligne neuve manque" };
      await warte(800);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", lu: { n0, n1 }, grund: "le retrait n ouvre pas sa question" };
      const wort = (f.details.match(/LÖSCHEN/) || f.text.match(/LÖSCHEN/)) ? "LÖSCHEN" : "LÖSCHEN";
      const feld = await page.$(".frage-box input.frage-voll, .frage-box input");
      if (feld) { await feld.type(wort, { delay: 20 }); }
      await warte(300);
      const ok = await frageKlick(page, f.knoepfe.length - 1);
      await warte(1500);
      await stamm();
      const n2 = await page.evaluate(() => document.querySelectorAll("table.stamm-mitarbeiter tbody tr").length);
      const nA = await verlaufZahl("Mitarbeiter angelegt"); const nE = await verlaufZahl("Mitarbeiter entfernt");
      const lu = { lignes: [n0, n1, n2], question: f.titel, confirme: ok, verlauf_angelegt: [vA, nA], verlauf_entfernt: [vE, nE] };
      return n1 === n0 + 1 && n2 === n0 && nA === vA + 1 && nE >= vE + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la création ou le retrait ne tient pas, ou le Verlauf ne porte pas « Mitarbeiter angelegt » puis « Mitarbeiter entfernt »" };
    }, tally);

    // ---- Sperrregel : aller et retour, deux lignes « Dokumentregel geändert »
    for (const [anker, profil, tuile] of [["master-sperrregel", "master", "Administrator"], ["verwaltung-sperrregel", "verwaltung", "Verwaltung"]]) {
      await beSpielen(anker, profil, async () => {
        if (tuile !== "Administrator") await profilWechseln(page, tuile);
        const v0 = await verlaufZahl("Dokumentregel geändert");
        await stamm();
        const radios = () => page.evaluate(() => [...document.querySelectorAll('input[type="radio"][name="dokregel"]')].map((r) => ({ an: r.checked, t: r.parentElement.textContent.trim().slice(0, 60) })));
        const r0 = await radios();
        if (!r0.length) return { statut: "FAIL", lu: { profil: tuile }, grund: "la section « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » n est pas rendue" };
        const i0 = r0.findIndex((x) => x.an); const ziel = i0 === 0 ? 1 : 0;
        const wechseln = async (i) => {
          await page.evaluate((k) => document.querySelectorAll('input[type="radio"][name="dokregel"]')[k].click(), i); await warte(700);
          const f = await frageLesen(page); if (!f) return { ok: false };
          await frageKlick(page, f.knoepfe.length - 1); await warte(1500);
          return { ok: true, titel: f.titel, gefahr: f.gefahr, details: f.details.slice(0, 160) };
        };
        const hin = await wechseln(ziel);
        const r1 = await radios();
        const zur = await wechseln(i0);
        const r2 = await radios();
        const v2 = await verlaufZahl("Dokumentregel geändert");
        const lu = { profil: tuile, depart: r0[i0] && r0[i0].t, aller: { question: hin, regle: r1.find((x) => x.an)?.t }, retour: { question: zur, regle: r2.find((x) => x.an)?.t }, verlauf: [v0, v2] };
        const ok = hin.ok && zur.ok && /Sperrregel für die Planung ändern\?/.test(hin.titel || "") && r1[ziel].an && r2[i0].an && v2 === v0 + 2;
        return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "l aller et le retour de la Sperrregel ne tiennent pas, ou le Verlauf ne gagne pas deux lignes « Dokumentregel geändert »" };
      }, tally);
    }
  }
  // ================= KRAFTSTOFF (et la retenue décidée au Lohn) =================
  // Une section du Leitstand se lit par son titre (.sec-t) et son compte entre parenthèses ;
  // un geste vise un bouton par son libellé DANS cette section.
  const sektion = (titel) => page.evaluate((t) => {
    const s = [...document.querySelectorAll(".content section.sec, .content .sec")].find((x) => (x.querySelector(".sec-t")?.textContent || "").includes(t));
    if (!s) return null; const kopf = s.querySelector(".sec-t").textContent; const m = kopf.match(/\((\d+)\)/);
    return { n: m ? Number(m[1]) : null, kopf: kopf.trim().slice(0, 80) };
  }, titel);
  const knopfIn = (titel, wort, nth = 0) => page.evaluate((t, w, n) => {
    const s = [...document.querySelectorAll(".content section.sec, .content .sec")].find((x) => (x.querySelector(".sec-t")?.textContent || "").includes(t));
    if (!s) return false; const b = [...s.querySelectorAll("button")].filter((x) => x.textContent.includes(w) && !x.disabled)[n];
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, titel, wort, nth);
  const reiter = async (wort) => { await page.evaluate((x) => { const b = [...document.querySelectorAll('[role="tab"], .seg button')].find((y) => y.textContent.includes(x)); b && b.click(); }, wort); await warte(1500); };
  const revision = async (titel, wort, grund) => {
    if (!(await knopfIn(titel, wort))) return { ok: false, grund: `« ${wort} » absent de « ${titel} »` };
    await warte(500);
    const ta = await page.$(".kf-revision textarea");
    if (!ta) return { ok: false, grund: "le champ « Grund (Pflicht) » ne s ouvre pas" };
    const zu = await page.evaluate(() => document.querySelector(".kf-revision .bst-ok")?.disabled);
    await ta.type(grund, { delay: 10 }); await warte(300);
    await page.evaluate(() => document.querySelector(".kf-revision .bst-ok")?.click()); await warte(1500);
    return { ok: true, sans_motif_ferme: zu };
  };
  if (teil("kraft")) {
    await profilWaehlen(page, "Kraftstoff");
    await vue(page, "fuel"); await warte(2000);
    await reiter("Belege");
    await beSpielen("kraftstoff-tankbeleg-pruefen", "kraftstoff", async () => {
      const p0 = await sektion("PRÜFUNG"); const a0 = await sektion("ABGESCHLOSSEN");
      if (!p0 || !p0.n) return { statut: "FAIL", lu: { pruefung: p0 }, grund: "aucune carte « BELEG ERHALTEN — PRÜFUNG » dans le monde" };
      await klick(page, "kraftstoff.beleg-uebernehmen");
      const t = await toastDa(page, "Eingabe übernommen", 5000);
      await warte(1200);
      const p1 = await sektion("PRÜFUNG"); const a1 = await sektion("ABGESCHLOSSEN");
      const lu = { pruefung: [p0.n, p1 ? p1.n : 0], abgeschlossen: [a0 ? a0.n : 0, a1 ? a1.n : 0], toast: t ? t.text : null };
      return t && (p1 ? p1.n : 0) === p0.n - 1 && (a1 ? a1.n : 0) === (a0 ? a0.n : 0) + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Eingabe behalten » ne fait pas passer le Beleg de la Prüfung à ABGESCHLOSSEN avec son toast" };
    }, tally);
    await beSpielen("kraftstoff-pruefung-wieder-oeffnen", "kraftstoff", async () => {
      const p0 = await sektion("PRÜFUNG"); const a0 = await sektion("ABGESCHLOSSEN");
      const alle = () => page.evaluate(() => [...document.querySelectorAll(".content .sec-t")].map((x) => x.textContent.trim().slice(0, 60)));
      const k0 = await alle();
      const r = await revision("ABGESCHLOSSEN", "Prüfung wieder öffnen", "H2 Probe: Betrag falsch gelesen");
      if (!r.ok) return { statut: "FAIL", lu: { abgeschlossen: a0 }, grund: r.grund };
      const p1 = await sektion("PRÜFUNG"); const a1 = await sektion("ABGESCHLOSSEN");
      const lu = { sections_avant: k0, sections_apres: await alle(), sans_motif_ferme: r.sans_motif_ferme, pruefung: [p0 ? p0.n : 0, p1 ? p1.n : 0], abgeschlossen: [a0.n, a1 ? a1.n : 0] };
      return r.sans_motif_ferme === true && (p1 ? p1.n : 0) === (p0 ? p0.n : 0) + 1 && (a1 ? a1.n : 0) === a0.n - 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la réouverture n exige pas son motif, ou le Beleg ne revient pas en Prüfung" };
    }, tally);
    await beSpielen("kraftstoff-lohnabzug-vorschlagen", "kraftstoff", async () => {
      if (!(await knopfIn("KONTEN", "Vom Lohn abziehen"))) return { statut: "FAIL", grund: "« Vom Lohn abziehen » absent des comptes négatifs" };
      const t = await toastDa(page, "An die Lohnbuchhaltung gemeldet", 6000);
      await warte(1000);
      const chip = await page.evaluate(() => [...document.querySelectorAll(".kf-chip")].some((c) => /Lohnabzug vorgeschlagen/.test(c.textContent)));
      const lu = { toast: t ? t.text.replace(/[\d.,]+\s*€/, "<€>") : null, pastille_en_attente: chip };
      return t && chip ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la proposition ne part pas vers la Lohnbuchhaltung, ou le compte ne dit pas « Lohnabzug vorgeschlagen »" };
    }, tally);
    await beSpielen("lohn-abzuege-kraftstoff-decide", "lohn", async () => {
      await profilWechseln(page, "Lohnbuchhaltung");
      await vue(page, "lohnauto"); await warte(2000);
      await page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => x.textContent.trim() === "Abzüge"); b && b.click(); }); await warte(1500);
      const vor = await page.evaluate(() => [...document.querySelectorAll(".kf-saldozeile")].filter((z) => z.querySelector("button.btn-prim")).length);
      const k = await page.evaluate(() => { const b = [...document.querySelectorAll(".kf-saldozeile button.btn-prim")].find((x) => /Abzug bestätigen/.test(x.textContent)); if (!b) return false; b.click(); return true; });
      if (!k) return { statut: "FAIL", lu: { propositions: vor }, grund: "aucune retenue « vorgeschlagen » à décider à l onglet Abzüge" };
      await warte(700);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", grund: "« Abzug bestätigen » n ouvre pas sa question" };
      await frageKlick(page, f.knoepfe.length - 1); await warte(1500);
      const nach = await page.evaluate(() => [...document.querySelectorAll(".kf-saldozeile")].filter((z) => z.querySelector("button.btn-prim")).length);
      const lu = { question: f.titel, detail_nomme_le_compte: /Kraftstoff-Konto/.test(f.details + f.text), en_attente: [vor, nach] };
      return /Abzug vom Lohn bestätigen\?/.test(f.titel) && nach === vor - 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la question n est pas « Abzug vom Lohn bestätigen? », ou la retenue reste à décider" };
    }, tally);
    await profilWechseln(page, "Kraftstoff");
    await vue(page, "fuel"); await warte(1500);
    await reiter("Zuordnung");
    await beSpielen("kraftstoff-zuordnung-auto", "kraftstoff", async () => {
      const a0 = await sektion("AUTOMATISCH"); const z0 = await sektion("ZUGEORDNET (");
      if (!a0 || !a0.n) return { statut: "FAIL", grund: "aucune carte « AUTOMATISCH ZUORDENBAR »" };
      await knopfIn("AUTOMATISCH", "Vorschlag übernehmen"); await warte(1500);
      const a1 = await sektion("AUTOMATISCH"); const z1 = await sektion("ZUGEORDNET (");
      const lu = { automatisch: [a0.n, a1 ? a1.n : 0], zugeordnet: [z0 ? z0.n : 0, z1 ? z1.n : 0] };
      return (a1 ? a1.n : 0) === a0.n - 1 && (z1 ? z1.n : 0) === (z0 ? z0.n : 0) + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« Vorschlag übernehmen » ne fait pas passer la carte de AUTOMATISCH à ZUGEORDNET" };
    }, tally);
  }
  // ================= KOSTEN-ZUORDNUNG (Geschäftsführung, Statistiker) =================
  if (teil("kosten")) {
    await profilWaehlen(page, "Geschäftsführung");
    await vue(page, "statzuord"); await warte(2500);
    await beSpielen("chefin-kosten-zuordnung", "gf", async () => {
      const v0 = await sektion("VORSCHLÄGE"); const b0 = await sektion("BEREITS ZUGEORDNET");
      if (!v0 || !v0.n) return { statut: "FAIL", lu: { vorschlaege: v0 }, grund: "aucune proposition de Kosten-Zuordnung à confirmer" };
      if (!(await knopfIn("VORSCHLÄGE", "Vorschlag annehmen"))) return { statut: "FAIL", grund: "« Vorschlag annehmen » absent" };
      await warte(700);
      const f = await frageLesen(page); if (f) { await frageKlick(page, f.knoepfe.length - 1); }
      await warte(1500);
      const v1 = await sektion("VORSCHLÄGE"); const b1 = await sektion("BEREITS ZUGEORDNET");
      const lu = { vorschlaege: [v0.n, v1 ? v1.n : 0], bereits: [b0 ? b0.n : 0, b1 ? b1.n : 0], question: f ? f.titel : null };
      return (v1 ? v1.n : 0) === v0.n - 1 && (b1 ? b1.n : 0) === (b0 ? b0.n : 0) + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la confirmation par la Geschäftsführung ne range pas la position sous « BEREITS ZUGEORDNET »" };
    }, tally);
    await profilWechseln(page, "Statistiker");
    await vue(page, "statzuord"); await warte(2500);
    await beSpielen("statistiker-alle-zuruecksetzen", "statistiker", async () => {
      const v0 = await sektion("VORSCHLÄGE"); const b0 = await sektion("BEREITS ZUGEORDNET");
      if (!b0 || !b0.n) return { statut: "FAIL", lu: { bereits: b0 }, grund: "aucune position décidée à remettre en file" };
      if (!(await knopfIn("BEREITS ZUGEORDNET", "Alle Zuordnungen zurücksetzen"))) return { statut: "FAIL", grund: "« Alle Zuordnungen zurücksetzen » absent" };
      await warte(700);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", grund: "le geste n ouvre pas sa question" };
      const sansMotif = f.knoepfe[f.knoepfe.length - 1].off;
      await tippeFrage("H2 Probe: Modell geändert"); await warte(400);
      const f2 = await frageLesen(page);
      await frageKlick(page, f2.knoepfe.length - 1); await warte(2000);
      const v1 = await sektion("VORSCHLÄGE"); const b1 = await sektion("BEREITS ZUGEORDNET");
      const lu = { question: f.titel, nomme_nombre_et_euros: /\d/.test(f.text + f.details) && /€/.test(f.text + f.details), danger: f.gefahr, ferme_sans_motif: sansMotif, vorschlaege: [v0 ? v0.n : 0, v1 ? v1.n : 0], bereits: [b0.n, b1 ? b1.n : 0] };
      const ok = sansMotif === true && (b1 ? b1.n : 0) === 0 && (v1 ? v1.n : 0) === (v0 ? v0.n : 0) + b0.n;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la remise en file n exige pas son motif, ou les positions ne reviennent pas toutes dans les Vorschläge" };
    }, tally);
  }
  // ================= TEAMLEITER : la Präsenz-Kontrolle =================
  if (teil("praesenz")) {
    await profilWaehlen(page, "Teamleiter");
    await vue(page, "durchfuehrung"); await warte(2500);
    await beSpielen("teamleiter-praesenz-kontrolle", "teamleiter", async () => {
      // une carte ouverte (pas « abgeschlossen ») avec une personne sans constat
      const ziel = await page.evaluate(() => {
        const cards = [...document.querySelectorAll(".pkx-card")];
        for (let i = 0; i < cards.length; i++) {
          const c = cards[i]; const st = c.querySelector(".pkx-h .wchip")?.textContent.trim() || "";
          if (/abgeschlossen/.test(st)) continue;
          const zeilen = [...c.querySelectorAll(".anw-btns")];
          const j = zeilen.findIndex((z) => !z.querySelector(".anw.on"));
          if (j >= 0 && c.querySelector(".pkx-actions")) return { i, j, status: st };
        }
        return null;
      });
      if (!ziel) return { statut: "FAIL", grund: "aucune carte ouverte de Präsenz-Kontrolle avec une personne sans constat" };
      const karte = (fn, arg) => page.evaluate(fn, ziel, arg);
      // ① présent
      await karte((z) => document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".anw-btns")[z.j].querySelectorAll("button.anw")[0].click()); await warte(1200);
      const anw = await karte((z) => document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".anw-btns")[z.j].querySelector(".anw.on")?.textContent.trim() || null);
      // ② la situation, puis la clôture (question de danger), puis la réouverture
      await karte((z) => [...document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".pkx-actions button")].find((b) => /Situation bestätigen/.test(b.textContent)).click()); await warte(800);
      let f = await frageLesen(page); if (f) { await frageKlick(page, f.knoepfe.length - 1); await warte(1200); }
      const st1 = await karte((z) => document.querySelectorAll(".pkx-card")[z.i].querySelector(".pkx-h .wchip").textContent.trim());
      await karte((z) => [...document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".pkx-actions button")].find((b) => /Kontrolle abschließen/.test(b.textContent)).click()); await warte(800);
      f = await frageLesen(page);
      const frage2 = f ? { titel: f.titel, gefahr: f.gefahr } : null;
      if (f) { await frageKlick(page, f.knoepfe.length - 1); await warte(1500); }
      const st2 = await karte((z) => ({ st: document.querySelectorAll(".pkx-card")[z.i].querySelector(".pkx-h .wchip").textContent.trim(), verrou: /Kontrolle abgeschlossen/.test(document.querySelectorAll(".pkx-card")[z.i].textContent), wieder: [...document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".pkx-actions button")].some((b) => /wieder öffnen/.test(b.textContent)) }));
      await karte((z) => [...document.querySelectorAll(".pkx-card")[z.i].querySelectorAll(".pkx-actions button")].find((b) => /wieder öffnen/.test(b.textContent))?.click()); await warte(800);
      f = await frageLesen(page); if (f) { await frageKlick(page, f.knoepfe.length - 1); await warte(1200); }
      const st3 = await karte((z) => document.querySelectorAll(".pkx-card")[z.i].querySelector(".pkx-h .wchip").textContent.trim());
      const lu = { statut_depart: ziel.status, presence: anw, apres_bestaetigen: st1, cloture: { question: frage2, ...st2 }, apres_reouverture: st3 };
      const ok = /anwesend/.test(anw || "") && /bestätigt/.test(st1) && /abgeschlossen/.test(st2.st) && st2.verrou && st2.wieder && !/abgeschlossen/.test(st3);
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la présence, la confirmation, la clôture verrouillée ou la réouverture ne se relisent pas sur la carte" };
    }, tally);
  }
  // ================= MATERIAL : la cascade du retrait d'un Mitarbeiter =================
  if (teil("material")) {
    await beSpielen("material-mitarbeiter-entfernt", "material", async () => {
      // Le porteur : un Mitarbeiter du semis à qui une Ausgabe a été faite sans retour (seedeDemoMaterial).
      const { readFileSync } = await import("node:fs");
      const src = readFileSync(new URL("../../../src/modules/material/repository.js", import.meta.url), "utf8");
      // Le reste porté par personne : Ausgaben moins retours, par article et chantier (le semis seul fait foi).
      const netz = new Map();
      for (const m of src.matchAll(/artikelId: "([^"]+)", typ: "(ausgabe|rueckgabe)", menge: (\d+), baustelle: "([^"]+)", wer: "([^"]+)", empfaenger: (?:"([^"]+)"|null)/g)) {
        const wer = m[2] === "ausgabe" ? m[6] : m[5]; const k = m[1] + "|" + m[4] + "|" + wer;
        netz.set(k, (netz.get(k) || 0) + (m[2] === "ausgabe" ? 1 : -1) * Number(m[3]));
      }
      // Un consommable posé sur la voie n est plus « porté » (décision 38) : on prend un article durable.
      const kand = [...netz.entries()].filter(([k, v]) => v > 0 && !/leitkegel|verbrauch/i.test(k)).map(([k]) => k.split("|"));
      const traeger = kand.length ? { a: kand[0][0], b: kand[0][1], e: kand[0][2] } : null;
      if (!traeger) return { statut: "FAIL", grund: "le semis ne porte aucune Ausgabe sans retour" };
      await profilWaehlen(page, "Materialwirtschaft");
      await vue(page, "matverfolgung"); await warte(2500);
      const chip = () => page.evaluate(() => [...document.querySelectorAll(".kf-chip")].filter((c) => /Empfänger entfernt/.test(c.textContent)).length);
      const vor = await chip();
      await profilWechseln(page, "Administrator");
      await stamm();
      const idx = await page.evaluate((n) => [...document.querySelectorAll("table.stamm-mitarbeiter tbody tr")].findIndex((r) => r.querySelector("input")?.value === n), traeger.e);
      if (idx < 0) return { statut: "FAIL", grund: "le porteur n est pas une ligne de Stammdaten › Mitarbeiter" };
      await page.evaluate((i) => document.querySelectorAll("table.stamm-mitarbeiter tbody tr")[i].querySelector("button.edp-del").click(), idx); await warte(800);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", grund: "le retrait n ouvre pas sa question" };
      await tippeFrage("LÖSCHEN"); await warte(300);
      await frageKlick(page, f.knoepfe.length - 1); await warte(2500);
      await profilWechseln(page, "Materialwirtschaft");
      await vue(page, "matverfolgung"); await warte(2500);
      const nach = await chip();
      const offen = await sektion("RÜCKGABEN OFFEN");
      const lu = { pastilles_avant: vor, pastilles_apres: nach, rueckgaben_offen: offen ? offen.n : null, rien_rendu_tout_seul: offen ? offen.n > 0 : null };
      return nach > vor && offen && offen.n > 0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "après le retrait du porteur, aucune position de « RÜCKGABEN OFFEN » ne porte « 🚪 Empfänger entfernt »" };
    }, tally);
  }
  // ================= LN-MANAGEMENT : Rechnung et Tankbelege =================
  const lnReiter = async (wort) => { await page.evaluate((w) => { const b = [...document.querySelectorAll(".content .ln-reiter button, .content button")].find((x) => x.textContent.replace(/\d+$/, "").trim() === w); b && b.click(); }, wort); await warte(1800); };
  if (teil("lnb")) {
    await profilWaehlen(page, "LN-Management");
    await vue(page, "ln"); await warte(2000);
    await lnReiter("Rechnungen");
    await beSpielen("lnb-rechnung-abgleich", "lnb", async () => {
      const v0 = await sektion("AUTOMATISCHE VORSCHLÄGE"); const a0 = await sektion("ABGELEHNTE VORSCHLÄGE"); const z0 = await sektion("ZUGEORDNET (");
      if (!v0 || v0.n < 1) return { statut: "FAIL", lu: { vorschlaege: v0 }, grund: "aucun Vorschlag 1:1 de Rechnung dans la semaine" };
      // ✕ ablehnen, puis ↩ wieder als Vorschlag, puis ✓ bestätigen & RE setzen
      await knopfIn("AUTOMATISCHE VORSCHLÄGE", "Vorschlag ablehnen"); await warte(700);
      let f = await frageLesen(page); if (f) { if (await page.$(".frage-box textarea, .frage-box input")) await tippeFrage("H2 Probe: falscher Vorschlag"); await warte(200); await frageKlick(page, f.knoepfe.length - 1); }
      await warte(1500);
      const v1 = await sektion("AUTOMATISCHE VORSCHLÄGE"); const a1 = await sektion("ABGELEHNTE VORSCHLÄGE");
      await knopfIn("ABGELEHNTE VORSCHLÄGE", "Wieder als Vorschlag"); await warte(700);
      f = await frageLesen(page); if (f) { if (await page.$(".frage-box textarea, .frage-box input")) await tippeFrage("H2 Probe"); await warte(200); await frageKlick(page, f.knoepfe.length - 1); }
      await warte(1500);
      const v2 = await sektion("AUTOMATISCHE VORSCHLÄGE");
      await knopfIn("AUTOMATISCHE VORSCHLÄGE", "Bestätigen & RE setzen"); await warte(700);
      f = await frageLesen(page); if (f) { await frageKlick(page, f.knoepfe.length - 1); }
      await warte(2000);
      const v3 = await sektion("AUTOMATISCHE VORSCHLÄGE"); const z3 = await sektion("ZUGEORDNET (");
      const n = (x) => (x ? x.n : 0);
      const lu = { vorschlaege: [n(v0), n(v1), n(v2), n(v3)], abgelehnt: [n(a0), n(a1)], zugeordnet: [n(z0), n(z3)] };
      const ok = n(v1) === n(v0) - 1 && n(a1) === n(a0) + 1 && n(v2) === n(v0) && n(v3) === n(v0) - 1 && n(z3) === n(z0) + 1;
      return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "ablehnen, wiederherstellen ou bestätigen ne déplacent pas la Rechnung entre les trois sections" };
    }, tally);
    await lnReiter("Tankbelege");
    await beSpielen("lnb-tankbeleg", "lnb", async () => {
      // H4 du lot H : « Zuordnen » par Leistungszeitraum, puis l écran relit-il la note du Tankbeleg ?
      const note = "H2 Probe Tankbeleg Zeitraum";
      const k = await page.evaluate(() => { const b = [...document.querySelectorAll(".content .ln-card-actions button")].find((x) => /Baustellenkasten zuordnen|Zuordnung ändern/.test(x.textContent)); if (!b) return null; b.click(); return b.textContent.trim(); });
      if (!k) return { statut: "FAIL", grund: "aucun Tankbeleg n offre « Baustellenkasten zuordnen »" };
      await warte(800);
      await page.evaluate(() => [...document.querySelectorAll(".ln-panel .rowbtns button")].find((x) => /Leistungszeitraum/.test(x.textContent))?.click()); await warte(600);
      const ta = await page.$(".ln-panel textarea");
      if (ta) { await ta.click({ clickCount: 3 }); await ta.type(note, { delay: 8 }); }
      await page.evaluate(() => [...document.querySelectorAll(".ln-panel button")].find((x) => x.textContent.trim() === "Zuordnen")?.click());
      // Lot H4 : le toast de la porte, attendu dès le clic (il passe), pas celui du refus (« Bitte einen Zeitraum wählen » disait aussi « Zeitraum »).
      const tz = await toastDa(page, "per Zeitraum", 20000);
      const t = tz ? tz.text : null;
      await warte(2000);
      const n = t ? Number((t.match(/(\d+) Baustellen/) || [])[1] || 0) : 0;
      // Lot H4 : un Tankbeleg attribué QUITTE « OHNE KASTEN » et se relit sous « PRO BAUSTELLENKASTEN », une ligne
      // (.drow) par Kasten couvert, la note dans sa colonne .fns. L ancienne lecture cherchait .ln-card-z, qui n existe
      // que sur la carte d un Tankbeleg encore sans Kasten : elle ne pouvait que rendre FAIL.
      const karte = await page.evaluate((nt) => {
        const zeilen = [...document.querySelectorAll(".content .ln-card .drow")].filter((r) => (r.querySelector(".fns")?.textContent || "").includes(nt));
        return { kaesten_mit_note: zeilen.length, erste: zeilen[0] ? zeilen[0].closest(".ln-card").querySelector(".ln-card-t")?.textContent.trim() || null : null,
          note: zeilen[0] ? zeilen[0].querySelector(".fns").textContent.trim() : null };
      }, note);
      const lu = { geste: k, toast: t ? t.replace(/\d+ Baustellen/, "<n> Baustellen") : null, baustellen_toast: n, carte: karte };
      if (!t) return { statut: "FAIL", lu, grund: "« Zuordnen » par Leistungszeitraum n a pas rendu le toast de la porte (« Tankbeleg per Zeitraum → n Baustellen »)" };
      return karte.note && karte.kaesten_mit_note === n ? { statut: "PASS", lu }
        : { statut: "FAIL", lu, grund: `après « Zuordnen » par Leistungszeitraum (${n} Baustellen), ${karte.kaesten_mit_note} ligne(s) de « PRO BAUSTELLENKASTEN » relisent la note du Tankbeleg` };
    }, tally);
  }
  // ================= EINSATZLEITUNG : les Ist-Zeiten hors tolérance (Wortlaut 497 ③) =================
  if (teil("ist")) {
    await profilWaehlen(page, "Einsatzleitung");
    await vue(page, "cockpit"); await warte(2500);
    await beSpielen("einsatzleiter-cockpit-ist-zeiten", "einsatzleiter", async () => {
      const v0 = await sektion("IST-ZEITEN BESTÄTIGEN");
      if (!v0 || !v0.n) return { statut: "FAIL", lu: { block: v0 }, grund: "le Cockpit ne porte aucune Ist-Zeit hors tolérance à décider" };
      const zeilen = await page.evaluate(() => { const s = [...document.querySelectorAll(".content .sec")].find((x) => /IST-ZEITEN BESTÄTIGEN/.test(x.querySelector(".sec-t")?.textContent || "")); return [...s.querySelectorAll(".drow")].map((r) => ({ ist: r.querySelector(".mono")?.textContent.trim(), quelle: r.querySelector('[data-anker="cockpit.ist-quelle"]')?.textContent.trim() || null })); });
      const ok1 = zeilen.every((z) => z.quelle && (/\d{1,2}:\d{2}–\d{1,2}:\d{2}/.test(z.ist) || /nicht gemessen/.test(z.ist)));
      await knopfIn("IST-ZEITEN BESTÄTIGEN", "bestätigen"); await warte(700);
      const f = await frageLesen(page);
      if (f) { await frageKlick(page, f.knoepfe.length - 1); await warte(1500); }
      const v1 = await sektion("IST-ZEITEN BESTÄTIGEN");
      const lu = { lignes: zeilen.map((z) => ({ ist: (z.ist || "").replace(/^.*→ Ist/, "→ Ist"), quelle_dite: !!z.quelle, quelle_inconnue_dite: /nicht gemessen/.test(z.quelle || "") })), question: f ? f.titel : null, avant: v0.n, apres: v1 ? v1.n : 0 };
      return ok1 && f && /Ist-Zeiten bestätigen\?/.test(f.titel) && (v1 ? v1.n : 0) === v0.n - 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une Ist-Zeit ne dit pas sa source ou son « nicht gemessen », ou la confirmation ne la retire pas du bloc" };
    }, tally);
  }

  // ================= LE MOIS : fermer (Lohn), rouvrir (Master), revenir à la photo d'avant (Master) =================
  const monatsLeiste = () => page.evaluate(() => (document.querySelector(".mp .mp-l") || {}).title || (document.querySelector(".mp .mp-l") || {}).textContent || null);
  const schliessKnopf = () => page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => /Monat schließen/.test(x.textContent) && x.classList.contains("btn-prim")); return b ? !b.disabled : null; });
  if (teil("monat")) {
    await profilWaehlen(page, "Lohnbuchhaltung");
    await vue(page, "lohnauto"); await warte(1500); await page.evaluate(() => [...document.querySelectorAll(".seg2 button")].find((x) => x.textContent.trim() === "Lohn-Monat")?.click()); await warte(2000);
    let monat = null; const essais = [];
    for (let i = 0; i < 14; i++) {
      const m = await monatsLeiste(); const k = await schliessKnopf();
      essais.push([m, k]);
      if (k === true) { monat = m; break; }
      const z = await page.evaluate(() => { const mp = document.querySelector(".mp"); const b = mp && [...mp.querySelectorAll("button")].find((x) => x.textContent.trim() === "‹"); if (!b || b.disabled) return false; b.click(); return true; });
      if (!z) break;
      await warte(1500);
    }
    await beSpielen("lohn-abschluss-schliessen", "lohn", async () => {
      if (!monat) return { statut: "FAIL", lu: { essais: essais.slice(0, 14) }, grund: "aucun mois de la barre n est prêt (« 🔒 Monat schließen » jamais offert, seulement « Trotzdem schließen »)" };
      await page.evaluate(() => [...document.querySelectorAll(".content button")].find((x) => /Monat schließen/.test(x.textContent) && x.classList.contains("btn-prim")).click()); await warte(700);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", grund: "« Monat schließen » n ouvre pas sa question" };
      const okVor = f.knoepfe[f.knoepfe.length - 1].off;
      await tippeFrage("SCHLIESSEN"); await warte(400);
      await frageKlick(page, f.knoepfe.length - 1); await warte(2500);
      const zu = await page.evaluate(() => /Monat geschlossen/.test(document.querySelector(".content").innerText));
      const lu = { mois: monat, question: f.titel, mot_exige: okVor === true, ferme: zu };
      return zu && okVor === true ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le mois ne se lit pas « Monat geschlossen » après le mot SCHLIESSEN, ou le mot n est pas exigé" };
    }, tally);
    await beSpielen("master-mois-reouvrir", "master", async () => {
      if (!monat) return { statut: "BLOCKED", grund: "aucun mois fermé par lohn-abschluss-schliessen" };
      await profilWechseln(page, "Administrator");
      await vue(page, "lohnauto"); await warte(1500); await page.evaluate(() => [...document.querySelectorAll(".seg2 button")].find((x) => x.textContent.trim() === "Lohn-Monat")?.click()); await warte(2000);
      for (let i = 0; i < 14 && (await monatsLeiste()) !== monat; i++) { await page.evaluate(() => [...document.querySelectorAll(".mp button")].find((x) => x.textContent.trim() === "‹")?.click()); await warte(1200); }
      const link = await page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => x.textContent.trim() === "Monat wieder öffnen"); if (!b) return false; b.click(); return true; });
      if (!link) return { statut: "FAIL", lu: { mois: await monatsLeiste() }, grund: "« Monat wieder öffnen » absent sur le mois fermé" };
      await warte(600);
      const feld = await page.$(".content .kf-beleg-row textarea, .content .kf-beleg-row input");
      if (feld) await feld.type("H2 Probe: Korrektur", { delay: 10 });
      await page.evaluate(() => [...document.querySelectorAll(".content .kf-beleg-row button")].find((x) => /Öffnen/.test(x.textContent) && !x.disabled)?.click()); await warte(700);
      const f = await frageLesen(page);
      if (f) { await frageKlick(page, f.knoepfe.length - 1); }
      await warte(2500);
      const offen = await page.evaluate(() => !/Monat geschlossen/.test(document.querySelector(".content").innerText));
      const lu = { mois: monat, question: f ? f.titel : null, danger: f ? f.gefahr : null, rouvert: offen };
      return offen && f ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le mois reste « Monat geschlossen » après la réouverture" };
    }, tally);
    await beSpielen("master-backup-mois-reouvert", "master", async () => {
      if (!monat) return { statut: "BLOCKED", grund: "aucun mois rouvert" };
      await vue(page, "diagnose"); await warte(2500);
      const k = await page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => /Stand vor Monats-Wiedereröffnung wiederherstellen/.test(x.textContent)); if (!b) return false; b.click(); return true; });
      if (!k) return { statut: "FAIL", grund: "la carte 💾 n offre pas « Stand vor Monats-Wiedereröffnung wiederherstellen » après une réouverture" };
      await warte(700);
      const f = await frageLesen(page);
      if (!f) return { statut: "FAIL", grund: "le retour n ouvre pas sa question" };
      await tippeFrage("WIEDERHERSTELLEN"); await warte(300);
      await frageKlick(page, f.knoepfe.length - 1); await warte(4000);
      await bereit(page, 60);
      await vue(page, "lohnauto"); await warte(1500); await page.evaluate(() => [...document.querySelectorAll(".seg2 button")].find((x) => x.textContent.trim() === "Lohn-Monat")?.click()); await warte(2000);
      for (let i = 0; i < 14 && (await monatsLeiste()) !== monat; i++) { await page.evaluate(() => [...document.querySelectorAll(".mp button")].find((x) => x.textContent.trim() === "‹")?.click()); await warte(1200); }
      const zu = await page.evaluate(() => /Monat geschlossen/.test(document.querySelector(".content").innerText));
      const lu = { question: f.titel, detail_nomme_le_mois: f.details.includes(String(monat || "").slice(0, 4)) || /\d{4}-\d{2}/.test(f.details), mois_de_nouveau_ferme: zu };
      return zu ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "après le retour à la photo d avant la réouverture, le mois ne redevient pas « geschlossen »" };
    }, tally);
  }
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
