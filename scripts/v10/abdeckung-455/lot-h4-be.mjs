// ============================================================
//  WORTLAUT 473, 497, 500 et 517, LOT H4 : les fonctions du document (bloc BE) rejouées en local.
//  Usage : node scripts/v10/abdeckung-455/lot-h4-be.mjs [waisen]
//
//  master-baustellen-waisen : la seule preuve du registre datait du 26.09 sur le staging (« le nettoyage a été
//  confirmé mais un second balayage retrouve des chantiers orphelins »). La cause a été corrigée le 01.10
//  (clauses 310 et 334, baustelleCascade.js : les magasins de TRACES sortent du ramassage, un nom se compte une fois).
//  Elle n'avait jamais été rejouée. Ici, dans la démo locale : premier balayage (la question nomme N chantiers),
//  nettoyage confirmé par le mot LÖSCHEN, puis SECOND balayage. Le geste recharge la page 1,2 s après son toast,
//  et dans la démo un rechargement refait le monde : la sonde pose donc un « beforeunload » et refuse ce
//  rechargement, pour que le second balayage lise le monde que le nettoyage a laissé, pas un monde ressemé.
// ============================================================
import { starten, profilWaehlen, vue, warte, beSpielen, toastDa, frageLesen, frageKlick } from "./lot-h-lib.mjs";

process.env.LOTH_LOS = process.env.LOTH_LOS || "Wortlaut 517 Lot H4";
const NUR = process.argv[2] || "";
const teil = (n) => !NUR || NUR.split(",").includes(n);
const tally = {};
const { browser, page } = await starten();
const tippeFrage = async (txt) => { const e = await page.$(".frage-box input.frage-voll, .frage-box textarea.frage-voll, .frage-box input, .frage-box textarea"); if (!e) return false; await e.type(txt, { delay: 12 }); return true; };

try {
  if (teil("waisen")) {
    await beSpielen("master-baustellen-waisen", "master", async () => {
      await profilWaehlen(page, "Administrator");
      await vue(page, "diagnose"); await warte(2500);
      const knopf = async () => {
        const h = await page.evaluateHandle(() => [...document.querySelectorAll(".content button")].find((x) => /Verwaiste Baustellendaten löschen/.test(x.textContent)) || null);
        return h.asElement();
      };
      const k1 = await knopf();
      if (!k1) return { statut: "FAIL", grund: "ADMINISTRATOR-WERKZEUGE ne porte pas « Verwaiste Baustellendaten löschen »" };
      await k1.click(); await warte(1500);
      const f1 = await frageLesen(page);
      if (!f1) {
        const t = await toastDa(page, "Keine verwaisten", 2000);
        return { statut: "FAIL", lu: { premier_balayage: t ? t.text : null }, grund: "la démo ne porte aucun chantier orphelin : le nettoyage n a rien à prouver" };
      }
      const n1 = Number((f1.titel.match(/(\d+) Baustellen/) || [])[1] || 0);
      // Le rechargement du geste est refusé : un « beforeunload » armé par un vrai clic (activation de la page).
      let neuLaden = 0;
      const dlg = async (d) => { if (d.type() === "beforeunload") { neuLaden++; await d.dismiss(); } else await d.dismiss(); };
      page.on("dialog", dlg);
      await page.evaluate(() => { window.__h4bu = (e) => { e.preventDefault(); e.returnValue = ""; }; window.addEventListener("beforeunload", window.__h4bu); });
      await tippeFrage("LÖSCHEN"); await warte(300);
      const okIdx = f1.knoepfe.length - 1;
      const okH = await page.evaluateHandle((n) => document.querySelectorAll(".frage-box .m-actions button")[n], okIdx);
      await okH.asElement().click();
      const t1 = await toastDa(page, "verwaiste Baustellen vollständig bereinigt", 30000);
      await warte(3000);
      // Le second balayage, sur le monde que le nettoyage a laissé.
      const k2 = await knopf();
      if (!k2) return { statut: "FAIL", lu: { n1, toast: t1 ? t1.text : null, rechargement_refuse: neuLaden }, grund: "après le nettoyage, la page ne porte plus le bouton (rechargée ?)" };
      await k2.click(); await warte(1500);
      const f2 = await frageLesen(page);
      const t2 = f2 ? null : await toastDa(page, "Keine verwaisten Baustellendaten gefunden", 4000);
      if (f2) await frageKlick(page, 0);
      page.off("dialog", dlg); await page.evaluate(() => window.__h4bu && window.removeEventListener("beforeunload", window.__h4bu));
      const lu = { premier_balayage: { titel: f1.titel, chantiers: n1, details: String(f1.details || "").split("\n")[0].slice(0, 200) },
        nettoyage: t1 ? t1.text : null, rechargement_refuse: neuLaden,
        second_balayage: f2 ? { titel: f2.titel, details: String(f2.details || "").split("\n")[0].slice(0, 200) } : (t2 ? t2.text : null) };
      if (!t1) return { statut: "FAIL", lu, grund: "le nettoyage confirmé n a pas rendu son toast « ✓ n verwaiste Baustellen vollständig bereinigt »" };
      if (f2) return { statut: "FAIL", lu, grund: `le second balayage retrouve des chantiers orphelins (« ${f2.titel} ») : la porte n a pas fait ce qu elle annonce` };
      if (!t2) return { statut: "FAIL", lu, grund: "le second balayage ne dit ni « Keine verwaisten Baustellendaten gefunden » ni une question" };
      return { statut: "PASS", lu };
    }, tally);
  }
  // uu-r2 (Unterkunft-Übersicht) : « un parc vide le DIT ». Le monde sans aucun logement ET sans paiement se pose par
  // le geste de l écran Diagnose « Alle Dashboards zurücksetzen » (motif et mot ZURÜCKSETZEN), dans le monde jetable ;
  // son rechargement est refusé comme plus haut. Supprimer les maisons une à une laissait leurs paiements (n°125 c).
  if (teil("uu")) {
    const ankerN = (a) => page.evaluate((s) => document.querySelectorAll(`[data-anker="${s}"]`).length, a);
    const panels = () => page.evaluate(() => {
      const out = {};
      for (const a of ["optimierung", "verluste", "nachfassen"]) {
        const t = document.querySelector(`[data-anker="unterkunft.uebersicht.${a}"]`);
        if (!t) { out[a] = null; continue; }
        const m = t.textContent.match(/\((\d+)\)/);
        const sec = t.closest(".sec-h").parentElement;
        out[a] = { titelzahl: m ? Number(m[1]) : null, zeilen: [...sec.querySelectorAll(".drow")].filter((r) => !/frei, keine Nachfrage/.test(r.textContent)).length };
      }
      return out;
    });
    const { spielen, klick, lies, frageTippe } = await import("./lot-h-lib.mjs");
    await spielen("unterkunft-uebersicht", "uu-r2", "master", async () => {
      await profilWaehlen(page, "Administrator");
      await vue(page, "unterkunft"); await klick(page, "unterkunft.seg-uebersicht"); await warte(1200);
      const demo = await panels();
      // « Alle Dashboards zurücksetzen » garde state:unterkunft (mesuré : 2 maisons et leurs paiements restent) ;
      // le Werksreset vide les occupations et les paiements et GARDE les maisons (« Unterkünfte BLEIBEN ») ;
      // les maisons se suppriment ensuite par le geste de leur carte. Les deux gestes sont ceux de l écran.
      await vue(page, "diagnose"); await warte(2500);
      const h = await page.evaluateHandle(() => [...document.querySelectorAll(".content button")].find((x) => /Werksreset ausführen/.test(x.textContent)) || null);
      if (!h.asElement()) return { statut: "BLOCKED", lu: { demo }, grund: "Diagnose ne porte pas « Werksreset ausführen » : le monde vide ne se pose pas par l écran" };
      const zu = await page.evaluate((b) => ({ disabled: b.disabled, title: b.getAttribute("title") || "" }), h);
      if (zu.disabled) return { statut: "BLOCKED", lu: { demo, werksreset: zu }, grund: `le Werksreset est fermé dans la démo locale (« ${zu.title} ») : le monde sans paiement ne se pose pas par l écran` };
      let neuLaden = 0;
      const dlg = async (d) => { if (d.type() === "beforeunload") neuLaden++; await d.dismiss(); };
      page.on("dialog", dlg);
      await page.evaluate(() => { window.__h4bu = (e) => { e.preventDefault(); e.returnValue = ""; }; window.addEventListener("beforeunload", window.__h4bu); });
      await h.asElement().click(); await warte(900);
      const f = await frageLesen(page);
      if (!f) { page.off("dialog", dlg); await page.evaluate(() => window.__h4bu && window.removeEventListener("beforeunload", window.__h4bu)); return { statut: "BLOCKED", lu: { demo }, grund: "le Werksreset n ouvre pas sa question" }; }
      await frageTippe(page, "Lot H4 Probe: leerer Park (uu-r2)", 0); await frageTippe(page, "WERKSRESET", 1); await warte(300);
      const okH = await page.evaluateHandle((n) => document.querySelectorAll(".frage-box .m-actions button")[n], f.knoepfe.length - 1);
      await okH.asElement().click();
      const t = await toastDa(page, "Werksreset", 30000) || await toastDa(page, "Backup", 5000);
      await warte(2500);
      await vue(page, "unterkunft"); await klick(page, "unterkunft.seg-haeuser"); await warte(900);
      const haeuserVor = await ankerN("unterkunft.haeuser.karte");
      for (let i = 0; i < haeuserVor; i++) {
        await klick(page, "unterkunft.haeuser.karte.loeschen"); await warte(400);
        await frageTippe(page, "Lot H4 Probe: leerer Park", 0); await frageTippe(page, "LÖSCHEN", 1); await warte(250);
        await page.evaluate(() => { const b = [...document.querySelectorAll(".frage-box .m-actions button")]; const x = b[b.length - 1]; if (x && !x.disabled) x.click(); }); await warte(900);
      }
      const haeuser = await ankerN("unterkunft.haeuser.karte");
      await klick(page, "unterkunft.seg-uebersicht"); await warte(1200);
      const leer = await lies(page, "unterkunft.uebersicht.leer");
      const leerIcon = await page.evaluate(() => { const e = document.querySelector('[data-anker="unterkunft.uebersicht.leer"]'); if (!e) return null; const ic = e.querySelector("svg, .empty-ic, [class*=icon], [class*=ico], [aria-hidden=true]"); return ic ? (ic.textContent || ic.tagName).trim().slice(0, 4) : ((e.textContent.trim().match(/^\p{Extended_Pictographic}/u) || [null])[0]); });
      const leerPanels = {};
      for (const a of ["optimierung", "verluste", "nachfassen"]) leerPanels[a] = await ankerN("unterkunft.uebersicht." + a);
      page.off("dialog", dlg); await page.evaluate(() => window.__h4bu && window.removeEventListener("beforeunload", window.__h4bu));
      const lu = { demo, werksreset: t ? t.text : null, rechargement_refuse: neuLaden, leerer_parc: { haeuser_avant_suppression: haeuserVor, haeuser, leer_phrase: leer.da ? leer.text : null, icone: leerIcon, panels: leerPanels } };
      const demoOK = ["optimierung", "verluste", "nachfassen"].every((a) => demo[a] && demo[a].titelzahl === demo[a].zeilen);
      if (!t) return { statut: "BLOCKED", lu, grund: "le Werksreset n a pas rendu son toast : le monde vide n est pas posé" };
      if (haeuser !== 0) return { statut: "BLOCKED", lu, grund: "après le Werksreset et la suppression par les cartes, le parc porte encore des maisons" };
      if (!demoOK) return { statut: "FAIL", lu, grund: "sur la démo, le compte d un panneau n est pas celui de ses lignes : " + JSON.stringify(demo) };
      if (!leer.da || !leer.text) return { statut: "FAIL", lu, grund: "un parc vide ne dit pas sa phrase (unterkunft.uebersicht.leer)" };
      if (!leerIcon) return { statut: "FAIL", lu, grund: "un parc vide dit sa phrase sans son icône" };
      if (!Object.values(leerPanels).every((n) => n === 0)) return { statut: "FAIL", lu, grund: "un panneau s ouvre sur un parc vide sans paiement : " + JSON.stringify(leerPanels) };
      return { statut: "PASS", lu };
    }, tally);
  }
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
