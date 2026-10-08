// WORTLAUT 473, LOT H3 : assistent-befehl › befehl-r1, joué en LOCAL (?dev=dispo, monde jetable, tuile Einsatzleitung).
// « Plane <Name> am <Tag> in <Baustelle> als <Funktion> », Ja, puis Rückgängig. Lecture par ancre data-anker ;
// le Verlauf et la cloche se lisent au magasin de l'app (import du module servi par Vite, la même instance).
// Usage : LOTH_BASE=http://localhost:5253 node scripts/v10/abdeckung-455/lot-h3-befehl.mjs
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, spielen } from "./lot-h-lib.mjs";

const karte = (page, a) => page.evaluate((x) => { const ks = document.querySelectorAll('[data-anker="assistent.befehl"]'); const k = ks[ks.length - 1]; const e = k && k.querySelector(`[data-anker="${x}"]`); return e ? { da: true, text: e.textContent.replace(/\s+/g, " ").trim() } : { da: false, text: "" }; }, a);
const karteKlick = (page, a) => page.evaluate((x) => { const ks = document.querySelectorAll('[data-anker="assistent.befehl"]'); const k = ks[ks.length - 1]; const e = k && k.querySelector(`[data-anker="${x}"]`); if (!e || e.disabled) return false; e.click(); return true; }, a);
const tally = {};
const { browser, page } = await starten();
try {
  await profilWaehlen(page, "Einsatzleitung");
  await vue(page, "plan"); await warte(2500);
  // Une Baustelle de la semaine affichée, et un Mitarbeiter du semis qui n'y est pas planifié lundi.
  const ziel = await page.evaluate(async () => {
    const st = await import("/src/lib/storage.js");
    const idx = (await st.sGet("plan:index", [])) || [];
    const sd = (await st.sGet("app:stammdaten", null)) || {};
    return { idx, mitarbeiter: (sd.mitarbeiter || []).map((m) => m.name).filter(Boolean), titel: [...document.querySelectorAll(".wm-band .wm-zl, .wm-bst, [data-anker='wochenplan.baustelle']")].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 5) };
  });
  // Le titre de la bande colle le nom, le client et l'A-Nummer (« Karlsruhe GbfInfraGo · A-2305 ») : le nom s'arrête au client.
  const bst = (ziel.titel[0] || "").split(/InfraGo|Fwd|DB Netz|DB Bahnbau|·/)[0].trim();
  const { demoData } = await import("../../../src/lib/demoData.js");
  const alle = demoData().stammdaten.mitarbeiter.map((m) => m.name).filter(Boolean);
  const name = alle[alle.length - 1] || "";
  await spielen("assistent-befehl", "befehl-r1", "einsatzleiter", async () => {
    if (!bst || !name) return { statut: "BLOCKED", lu: ziel, grund: "ni Baustelle ni Mitarbeiter lisible dans la semaine affichée" };
    // Une phrase qui trouve une ligne libre : chaque Baustelle de la semaine, deux jours, trois fonctions.
    // Une phrase refusée (« Keine freie Zeile … ») ne pose rien : on passe à la suivante.
    const bsts = ziel.titel.map((t) => t.split(/InfraGo|Fwd|DB Netz|DB Bahnbau|·/)[0].trim()).filter(Boolean);
    let satz = "", vorschau = { text: "" }, bericht = { text: "" }, planVor = 0, planNach = 0, versuche = 0;
    const imPlan = () => page.evaluate(async (n) => { const st = await import("/src/lib/storage.js"); return Object.keys(st.MEM || {}).filter((k) => /plan:week/.test(k)).reduce((s, k) => s + (JSON.stringify(st.MEM[k]).split(JSON.stringify(n).slice(1, -1)).length - 1), 0); }, name);
    aussen: for (const b of bsts) for (const tag of ["Montag", "Dienstag", "Mittwoch"]) for (const fn of ["SA", "SI", "Sakra"]) {
      versuche++;
      await vue(page, "assistent"); await warte(1200);
      if (!(await ankerDa(page, "assistent.eingabe", 10000))) return { statut: "FAIL", grund: "assistent.eingabe absent" };
      satz = `Plane ${name} am ${tag} in ${b} als ${fn}`;
      await page.evaluate(() => { const e = document.querySelector('[data-anker="assistent.eingabe"]'); if (e) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, ""); e.dispatchEvent(new Event("input", { bubbles: true })); } });
      await page.focus('[data-anker="assistent.eingabe"]'); await page.keyboard.type(satz, { delay: 5 });
      await klick(page, "assistent.fragen"); await warte(2000);
      const n = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.befehl"]').length);
      if (!n) continue;
      const letzte = n - 1;
      if (!(await karte(page, "assistent.befehl.ja")).da) continue;
      planVor = await imPlan();
      vorschau = await karte(page, "assistent.befehl.vorschau");
      if (!(await karteKlick(page, "assistent.befehl.ja"))) continue;
      await warte(2500);
      bericht = await karte(page, "assistent.befehl.bericht");
      void letzte;
      if (/nicht durchgeführt/i.test(bericht.text) || !/Wochenplan/.test(bericht.text)) continue;
      planNach = await imPlan();
      break aussen;
    }
    if (!/Wochenplan/.test(bericht.text) || /nicht durchgeführt/i.test(bericht.text)) return { statut: "FAIL", lu: { versuche, dernier_bericht: bericht.text.slice(0, 200) }, grund: "aucune phrase « Plane … » n a trouvé de ligne libre dans la semaine affichée" };
    const verlaufVor = 0;
    if (!(await karte(page, "assistent.befehl.zurueck")).da) return { statut: "FAIL", lu: { satz, bericht: bericht.text }, grund: "assistent.befehl.zurueck absent après l exécution" };
    await karteKlick(page, "assistent.befehl.zurueck"); await warte(3000);
    const zb = await karte(page, "assistent.befehl.zurueck-bericht");
    const planZurueck = await imPlan();
    const spur = await page.evaluate(async (n) => {
      const st = await import("/src/lib/storage.js");
      const keys = Object.keys(st.MEM || {});
      const v = keys.filter((k) => /verlauf/i.test(k)).flatMap((k) => { const x = st.MEM[k]; return Array.isArray(x) ? x : []; });
      const entfernt = v.filter((e) => e && /schicht_entfernt/.test(JSON.stringify(e)) && /rueckgaengig|rückgängig/i.test(JSON.stringify(e)));
      const glocke = keys.filter((k) => /glocke|notif|benachricht/i.test(k)).flatMap((k) => { const x = st.MEM[k]; return Array.isArray(x) ? x : (x && typeof x === "object" ? Object.values(x).flat() : []); });
      const g = glocke.filter((e) => e && /Aus Schicht entfernt/.test(JSON.stringify(e)) && JSON.stringify(e).includes(n));
      return { verlauf_schicht_entfernt_rueckgaengig: entfernt.length, glocke_aus_schicht_entfernt: g.length, schluessel: keys.filter((k) => /verlauf|glocke|notif/i.test(k)).slice(0, 6) };
    }, name);
    const lu = { versuche, satz: satz.replace(name, "<Name>"), vorschau: vorschau.text.slice(0, 200), bericht: bericht.text.slice(0, 200), zurueck_bericht: zb.text.slice(0, 200), verlauf_vor: verlaufVor, nom_au_plan: { avant: planVor, apres_ja: planNach, apres_retour: planZurueck }, ...spur };
    const ok = /durchgeführt/i.test(bericht.text) && /durchgeführt/i.test(zb.text) && spur.verlauf_schicht_entfernt_rueckgaengig > 0 && spur.glocke_aus_schicht_entfernt > 0 && planNach > planVor && planZurueck === planVor;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le bericht ou le retour ne disent pas « durchgeführt », ou le Verlauf (schicht_entfernt, rueckgaengig) ou la cloche « Aus Schicht entfernt » manquent" };
  }, tally);
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
