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
    // Lot H4 (517) : les essais de H3 visaient lundi à mercredi des cinq premiers chantiers ; la semaine de démo
    // n y porte aucune ligne libre (45 essais, tous « nicht durchgeführt »). Les lignes LIBRES (une fonction, ni
    // gemeldet ni abgerechnet) se lisent au semis de la semaine affichée, et la phrase vise l une d elles ; la
    // personne essayée change tant que la porte de qualification la refuse. Les anciens essais restent en repli.
    const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
    const dd = demoData(); const wAnz = dd.weeks[dd.weeks.length > 1 ? 1 : 0];
    const frei = [];
    (wAnz.blocks || []).forEach((bl) => (bl.pers || []).forEach((p) => (p.perDay || []).forEach((c, t) => {
      if (c && c.funktion && !c.gemeldet && !c.abgerechnet) frei.push({ b: String((bl.titles || [])[t] || (bl.titles || [])[0] || "").trim(), tag: TAGE[t], fn: String(c.funktion).split(" ").pop() });
    })));
    const versuchsListe = [];
    for (const f of frei) for (const n of alle.slice().reverse().slice(0, 8)) versuchsListe.push({ ...f, name: n });
    const bsts = ziel.titel.map((t) => t.split(/InfraGo|Fwd|DB Netz|DB Bahnbau|·/)[0].trim()).filter(Boolean);
    for (const b of bsts) for (const tag of ["Montag", "Dienstag", "Mittwoch"]) for (const fn of ["SA", "SI", "Sakra"]) versuchsListe.push({ b, tag, fn, name });
    let satz = "", vorschau = { text: "" }, bericht = { text: "" }, planVor = 0, planNach = 0, versuche = 0;
    let wer = name;
    const imPlan = () => page.evaluate(async (n) => { const st = await import("/src/lib/storage.js"); return Object.keys(st.MEM || {}).filter((k) => /plan:week/.test(k)).reduce((s, k) => s + (JSON.stringify(st.MEM[k]).split(JSON.stringify(n).slice(1, -1)).length - 1), 0); }, wer);
    aussen: for (const v of versuchsListe) {
      const { b, tag, fn } = v; wer = v.name;
      versuche++;
      await vue(page, "assistent"); await warte(1200);
      if (!(await ankerDa(page, "assistent.eingabe", 10000))) return { statut: "FAIL", grund: "assistent.eingabe absent" };
      satz = `Plane ${wer} am ${tag} in ${b} als ${fn}`;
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
      const v = keys.filter((k) => /verlauf|eventlog/i.test(k)).flatMap((k) => { const x = st.MEM[k]; return Array.isArray(x) ? x : []; });
      const entfernt = v.filter((e) => e && /schicht_entfernt/.test(JSON.stringify(e)) && /rueckgaengig|rückgängig/i.test(JSON.stringify(e)));
      const glocke = keys.filter((k) => /glocke|notif|benachricht/i.test(k)).flatMap((k) => { const x = st.MEM[k]; return Array.isArray(x) ? x : (x && typeof x === "object" ? Object.values(x).flat() : []); });
      // Lot H4 : la cloche part à la PERSONNE (« ma:<id> »), son texte nomme le chantier, pas le nom : on la lit par l identifiant de la fiche.
      const sd = (await st.sGet("app:stammdaten", null)) || {};
      const ma = (sd.mitarbeiter || []).find((m) => m && m.name === n);
      // Lot H4 : dans la démo la cloche vit dans la mémoire du module des notifications (backend « demo »), pas
      // dans un magasin state: ; on la lit par sa porte de lecture, sous l adresse de la personne planifiée.
      const zMaId = (v.filter((e) => e && e.aktion === "schicht_zugewiesen").slice(-1)[0] || {}).details?.maId || (ma && ma.id) || null;
      const nr = await import("/src/modules/notifications/repository.js");
      const seine = zMaId ? await nr.notificationsRepository.list({ art: "ma", id: zMaId }) : [];
      const g = (seine || []).filter((e) => e && e.titel === "Aus Schicht entfernt" && e.an === "ma:" + zMaId);
      const roh = glocke.filter((e) => e && /^schicht_/.test(String(e.typ || ""))).slice(-6).map((e) => ({ an: e.an, titel: e.titel, typ: e.typ, erledigt: e.erledigt || e.status || null }));
      const zug = v.filter((e) => e && e.aktion === "schicht_zugewiesen").slice(-1).map((e) => ({ maId: (e.details || {}).maId || null, nachher: e.nachher }));
      return { verlauf_schicht_entfernt_rueckgaengig: entfernt.length, glocke_aus_schicht_entfernt: g.length, glocken_gelesen: roh, ma_id: ma ? ma.id : null, zugewiesen: zug, schluessel: keys.filter((k) => /verlauf|eventlog|glocke|notif/i.test(k)).slice(0, 6) };
    }, wer);
    const lu = { versuche, satz: satz.replace(wer, "<Name>"), vorschau: vorschau.text.slice(0, 200), bericht: bericht.text.slice(0, 200), zurueck_bericht: zb.text.slice(0, 200), verlauf_vor: verlaufVor, nom_au_plan: { avant: planVor, apres_ja: planNach, apres_retour: planZurueck }, ...spur };
    const ok = /durchgeführt/i.test(bericht.text) && /durchgeführt/i.test(zb.text) && spur.verlauf_schicht_entfernt_rueckgaengig > 0 && spur.glocke_aus_schicht_entfernt > 0 && planNach > planVor && planZurueck === planVor;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le bericht ou le retour ne disent pas « durchgeführt », ou le Verlauf (schicht_entfernt, rueckgaengig) ou la cloche « Aus Schicht entfernt » manquent" };
  }, tally);
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
