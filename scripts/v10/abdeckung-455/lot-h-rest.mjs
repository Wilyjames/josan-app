// WORTLAUT 455, LOT H : le Datencenter Nachweis-Paket (dcnp-r1, r2), Unterwegs (uw-r1 à r6) et
// Erfahrung (erf-r1 à r5), jouées en LOCAL (?dev=dispo, ?dev=ma). Lecture par ANCRE data-anker.
// Aucun nom de la démo n'entre dans un verdict. Aucun fichier ne descend sur le disque : le
// téléchargement du paquet JSON est CAPTÉ dans la page (le lien est lu, jamais suivi).
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, toasts, toastDa, spielen, BASE, setzeSel } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
await page.evaluateOnNewDocument(() => {
  window.__downloads = [];
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download || (this.href && this.href.startsWith("blob:"))) {
      const rec = { name: this.download || "", href: this.href.slice(0, 20) };
      window.__downloads.push(rec);
      try { fetch(this.href).then((r) => r.text()).then((t) => { rec.laenge = t.length; try { rec.json = JSON.parse(t); } catch { rec.text = t.slice(0, 200); } }); } catch { /* lu tel quel */ }
      return; // aucun fichier ne descend
    }
    return orig.apply(this, arguments);
  };
});
const N = (a) => page.evaluate((s) => document.querySelectorAll(`[data-anker="${s}"]`).length, a);
const echt = async (sel, nth = 0) => { const h = (await page.$$(sel))[nth]; if (!h) return false; await h.evaluate((e) => e.scrollIntoView({ block: "center" })); await h.click(); return true; };
const setzeAnker = (a, w) => page.evaluate((a, w) => {
  const e = document.querySelector(`[data-anker="${a}"]`); if (!e) return false;
  const i = e.matches("input,textarea,select") ? e : e.querySelector("input,textarea,select"); if (!i) return false;
  const proto = i.tagName === "SELECT" ? HTMLSelectElement.prototype : i.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(i, w);
  i.dispatchEvent(new Event(i.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true;
}, a, w);

try {
  // ================= DATENCENTER NACHWEIS-PAKET =================
  await profilWaehlen(page, "Administrator");
  await vue(page, "datencenter"); await warte(2500);
  const dc0 = await page.evaluate(() => { const b = document.querySelector('[data-anker="datencenter.nachweis-paket.vorbereiten"]'); return { da: !!b, disabled: b ? !!b.disabled : null, title: b ? b.getAttribute("title") || "" : "" }; });
  await setzeAnker("datencenter.nachweis-paket.kasten", "05.10-11.10.26|0"); await warte(500);
  const dc1 = await page.evaluate(() => { const b = document.querySelector('[data-anker="datencenter.nachweis-paket.vorbereiten"]'); return { disabled: !!b.disabled, title: b.getAttribute("title") || "" }; });
  await spielen("datencenter-nachweis-paket", "dcnp-r2", "master", async () => {
    const lu = { ohne_wahl: dc0, nach_kasten: dc1 };
    const ok = dc0.da && dc0.disabled && /Zuerst einen Kasten wählen\./.test(dc0.title) && dc1.disabled && /Zuerst den Zeitraum wählen\./.test(dc1.title);
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le bouton ne refuse pas, ou son title ne dit pas « Zuerst einen Kasten wählen. » puis « Zuerst den Zeitraum wählen. »" };
  }, tally);

  const kastenWerte = await page.evaluate(() => [...document.querySelector('[data-anker="datencenter.nachweis-paket.kasten"]').options].map((o) => o.value).filter(Boolean));
  const tagVon = (w) => { const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})\|/.exec(w); return m ? { von: `20${m[5]}-${m[2]}-${m[1]}`, bis: `20${m[5]}-${m[4]}-${m[3]}` } : null; };
  const lesePaket = () => page.evaluate(() => {
    const t = (a) => { const e = document.querySelector(`[data-anker="${a}"]`); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; };
    return { stand: t("datencenter.nachweis-paket.stand"), deckung: t("datencenter.nachweis-paket.deckung"), offen: t("datencenter.nachweis-paket.offen"), aussage: t("datencenter.nachweis-paket.aussage"), downloads: window.__downloads.map((d) => ({ name: d.name, laenge: d.laenge, json: d.json ? { luecken: JSON.stringify(d.json).includes("deckung_nicht_bewertet") } : null })) };
  });
  const paketLauf = [];
  let dc = null;
  for (const w of kastenWerte) {
    const tg = tagVon(w); if (!tg) continue;
    await page.evaluate(() => { window.__downloads.length = 0; });
    await setzeAnker("datencenter.nachweis-paket.kasten", w); await setzeAnker("datencenter.nachweis-paket.von", tg.von); await setzeAnker("datencenter.nachweis-paket.bis", tg.bis); await warte(300);
    await echt('[data-anker="datencenter.nachweis-paket.vorbereiten"]'); await warte(2600);
    const r = await lesePaket();
    paketLauf.push({ kasten: w.replace(/\|.*/, "|…"), bewertet: !/Nicht bewertet/.test(r.deckung || ""), deckung: (r.deckung || "").replace(/^.*·\s*/, ""), luecke_im_manifest: r.downloads[0] && r.downloads[0].json ? r.downloads[0].json.luecken : null });
    if (!dc || (!/Nicht bewertet/.test(r.deckung || "") && /Nicht bewertet/.test(dc.deckung || ""))) dc = r;
    if (!/Nicht bewertet/.test(r.deckung || "")) { dc = r; break; }
  }
  await spielen("datencenter-nachweis-paket", "dcnp-r1", "master", async () => {
    const lu = { kasten_essayes: paketLauf.length, ceux_dont_la_couverture_est_bewertet: paketLauf.filter((p) => p.bewertet).length, dernier: dc && { stand: dc.stand && dc.stand.slice(0, 200), deckung: dc.deckung, aussage: dc.aussage && dc.aussage.slice(0, 100) }, lauf: paketLauf.slice(0, 6) };
    if (!dc || !dc.stand) return { statut: "FAIL", lu, grund: "le paquet ne rend pas datencenter.nachweis-paket.stand" };
    const bewertet = !/Nicht bewertet/.test(dc.deckung || "");
    const hatDeckung = /\d+\s*\/\s*\d+ Schichten gedeckt/.test(dc.deckung || "");
    const luecken = Number((dc.stand.match(/Lücken:\s*(\d+)/) || [])[1] || 0);
    const pille = /nicht vollständig/.test(dc.stand) === (luecken > 0);
    const json = dc.downloads[0] && dc.downloads[0].json;
    if (!hatDeckung || !pille || !/kein vollständiges Dossier/.test(dc.aussage || "") || dc.offen === null) return { statut: "FAIL", lu, grund: "le paquet ne dit pas « n / m Schichten gedeckt », la pastille « nicht vollständig » ne suit pas les lacunes, l aveu manque ou les jours ouverts ne sont pas nommés" };
    if (!json) return { statut: "BLOCKED", lu, grund: "le fichier JSON n a pas pu être capté dans la page" };
    if (!bewertet) return { statut: "BLOCKED", lu, grund: "aucun des Kästen de la démo n a une couverture évaluable : le paquet dit lui-même « Nicht bewertet » (aucune Leistung confirmée, donc pas de Nachweis dû) et son manifeste garde la lacune deckung_nicht_bewertet ; la moitié « le manifeste ne porte plus la lacune » exige un monde où la Leistung est confirmée. La couverture, la pastille, les jours ouverts et l aveu sont lus justes." };
    return !json.luecken ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la couverture est évaluée mais le manifeste porte encore la lacune deckung_nicht_bewertet" };
  }, tally);

  // ================= UNTERWEGS =================
  const demoIds = (await import("../../../src/lib/demoData.js")).demoData().stammdaten.mitarbeiter.map((x) => x.id);
  const ladeMa = async (id) => {
    await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(id), { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".macontent", { timeout: 60000 }).catch(() => {});
    await warte(3500);
  };
  const lsMappe = () => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("unterwegs:mappe") || "null"); } catch { return null; } });
  // un Mitarbeiter avec document (Schicht avec Mappe) et un de langue allemande
  let mitDok = null; const de = demoIds[0];
  for (const id of demoIds) { await ladeMa(id); const m = await lsMappe(); if (m && m.dokumente && m.dokumente.length) { mitDok = id; break; } }
  await ladeMa(de);
  const deTexte = { lese: (await lies(page, "ln-unterwegs-lesestand")).text, kopie: (await lies(page, "ln-unterwegs-kopie")).text };
  const deMappe = await lsMappe();
  await ladeMa(mitDok || de);
  const dokMappe = await lsMappe();
  const dokSicht = { lese: await N("ln-unterwegs-lesestand"), kopie: await N("ln-unterwegs-kopie"), dokumente: await N("sakra-mappe-dokument") };
  await spielen("ln-unterwegs", "uw-r1", "mitarbeiter", async () => {
    const lu = { deutsch: { lesestand: deTexte.lese, kopie_mit_uhrzeit: /\d{2}:\d{2}/.test(deTexte.kopie) && /Für unterwegs auf diesem Gerät gespeichert/.test(deTexte.kopie) },
      mappe_der_schicht: { dokumente_im_speicher: dokMappe ? (dokMappe.dokumente || []).length : null, schichten: dokMappe ? (dokMappe.schichten || []).length : null, sichtbar: dokSicht },
      hinweis: "la démo ne porte pas de Leistungsnachweis InfraGO en 150 SA : le document de la Mappe est un Checklist de chantier" };
    const ok = /Vom Server gelesen\./.test(deTexte.lese) && lu.deutsch.kopie_mit_uhrzeit && dokMappe && (dokMappe.dokumente || []).length === 1 && dokMappe.schichten.length >= 1;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "l état de lecture ou la copie de l appareil ne disent pas ce que la recette lit (« Vom Server gelesen. », « Für unterwegs auf diesem Gerät gespeichert », un seul document)" };
  }, tally);

  const frischLokal = await page.evaluate(async () => { const m = await import("/src/lib/storage.js"); return { demo: m.DEMO === true, team: m.istTeamModus() , frisch: m.frischGelesen("dokumente") }; });
  await spielen("ln-unterwegs", "uw-r2", "mitarbeiter", async () => ({ statut: "BLOCKED", lu: { storage: frischLokal, quelle_gelesen: await page.evaluate(() => (document.querySelector('[data-anker="ln-unterwegs"]') || {}).getAttribute?.("data-quelle") || null) },
    grund: "la coupure du réseau ne change rien en local : hors mode équipe et en démo, frischGelesen() vaut vrai par construction (storage.js), donc la Mappe vient toujours du « serveur » (la mémoire) et jamais de la copie de l appareil ; la lecture hors réseau se joue sur le staging (mode équipe)" }), tally);

  for (const [r, was] of [["uw-r3", "signer la zone SAKRA hors réseau"], ["uw-r4", "la signature part par la porte au retour du réseau"], ["uw-r5", "le conflit nommé quand le document change pendant l absence"], ["uw-r6", "écarter demande un motif, le geste revient du panier"]]) {
    await spielen("ln-unterwegs", r, "mitarbeiter", async () => ({ statut: "BLOCKED", lu: { le_document_de_la_demo: "Checklist de chantier en brouillon, 0 signature sur 3, version non libérée pour signature", recette: was },
      grund: "aucun document SIGNABLE dans le monde de démo : le seul document de la Mappe est un brouillon de Checklist (« pas encore libéré »), il n y a pas de Leistungsnachweis libéré pour la signature SAKRA ; la signature hors réseau se joue sur le staging avec un monde semé" }), tally);
  }

  // ================= ERFAHRUNG =================
  const lnw = async (profil, kasten) => {
    await profilWaehlen(page, profil);
    await vue(page, "ln"); await warte(1800);
    await page.evaluate(() => { const b = [...document.querySelectorAll(".content button")].find((x) => x.textContent.trim() === "LNW-Vorbereitung"); b && b.click(); }); await warte(2000);
    if (kasten) { await setzeAnker("lnw.baustelle-waehlen", kasten); await warte(1500); }
  };
  await lnw("LN-Management", "05.10-11.10.26|9");
  const e2 = await page.evaluate(() => { const t = (a) => { const e = document.querySelector(`[data-anker="${a}"]`); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; };
    return { keine: t("erfahrung.statistik-keine-aussage"), aussage: !!document.querySelector('[data-anker="erfahrung.statistik-aussage"]'), davon: /davon mit Rückgabe wegen/.test((document.querySelector('[data-anker="erfahrung.statistik"]') || { textContent: "" }).textContent) }; });
  await spielen("erfahrung-karte", "erf-r2", "lnb", async () => {
    const lu = { keine_aussage: e2.keine, aussage_gemalt: e2.aussage, davon_satz_gemalt: e2.davon };
    const ok = /Weniger als drei vergleichbare Dossiers — keine Aussage\./.test(e2.keine || "") && /\b2\b/.test(e2.keine || "") === false ? true : false;
    // la pastille « 2 » est un élément voisin : on la lit dans la carte de la statistique
    return /Weniger als drei vergleichbare Dossiers — keine Aussage\./.test(e2.keine || "") && !e2.aussage && !e2.davon ? { statut: "PASS", lu: { ...lu, pastille: (e2.keine.match(/(\d+)$/) || [])[1] || null } } : { statut: "FAIL", lu, grund: "avec moins de trois dossiers la carte conclut au lieu de compter" };
  }, tally);

  await spielen("erfahrung-karte", "erf-r1", "lnb", async () => ({ statut: "BLOCKED", lu: { clients_de_la_demo: "un client avec 0, 1, 2, 3 ou 4 dossiers comparables, aucun avec six dossiers dont quatre rejets « Unterschrift fehlt »" },
    grund: "précondition absente du monde de démo : aucun client n a six dossiers passés dont quatre rendus pour « Unterschrift fehlt » (le plus fourni en porte quatre sans rejet catégorisé) ; l historique de LN ne se sème pas depuis l écran" }), tally);

  // ----- erf-r3 / erf-r4 : le Teamleiter, une carte avec leçons -----
  const kastenListe = ["05.10-11.10.26|10", "05.10-11.10.26|5", "05.10-11.10.26|0", "05.10-11.10.26|2", "05.10-11.10.26|8", "05.10-11.10.26|11"];
  let gefunden = null;
  await lnw("Teamleiter", null);
  for (const k of kastenListe) {
    await setzeAnker("lnw.baustelle-waehlen", k);
    for (let i = 0; i < 12 && !(await N("erfahrung.lehre")); i++) await warte(500);
    const z = await page.evaluate(() => ({ lehren: document.querySelectorAll('[data-anker="erfahrung.lehre"]').length, quellenKandidaten: document.querySelectorAll('[data-anker="erfahrung.festhalten-quelle"]').length, festhalten: !!document.querySelector('[data-anker="erfahrung.festhalten"]') }));
    if (z.lehren > 0) { gefunden = { kasten: k, ...z }; break; }
  }
  const nachweise = { gefunden: gefunden && { lehren: gefunden.lehren, quellenKandidaten: gefunden.quellenKandidaten, festhalten: gefunden.festhalten } };
  if (gefunden) {
    // erf-r3, 2e moitié : l action et la source de la leçon
    await echt('[data-anker="erfahrung.lehre-aktion"]'); await warte(500);
    nachweise.kontakte = await page.evaluate(() => { const k = document.querySelector('[data-anker="erfahrung.kontakte"]'); return k ? k.textContent.replace(/\s+/g, " ").trim().slice(0, 140) : null; });
    await echt('[data-anker="erfahrung.lehre-quelle"]'); await warte(500);
    nachweise.quelleListe = await page.evaluate(() => { const k = document.querySelector('[data-anker="erfahrung.lehre-quelle-liste"]'); return k ? { da: true, eintraege: k.querySelectorAll("li").length, text: k.textContent.replace(/\s+/g, " ").trim().slice(0, 120) } : null; });
    // erf-r3, 1re moitié : tenter de la tenir
    nachweise.festhalten = { quellen: gefunden.quellenKandidaten };
    if (gefunden.festhalten && gefunden.quellenKandidaten > 0) {
      await page.evaluate(() => { const d = document.querySelector('[data-anker="erfahrung.festhalten"]'); d && (d.open = true); });
      await setzeAnker("erfahrung.festhalten-text", "Probe Wortlaut 455 : Kontakt am Vortag"); await setzeAnker("erfahrung.festhalten-aktion", "kontakt_unterschrift"); await warte(300);
      const lehren0 = await N("erfahrung.lehre");
      await echt('[data-anker="erfahrung.festhalten-speichern"]'); await warte(1200);
      nachweise.festhalten.lehren = [lehren0, await N("erfahrung.lehre")];
    }
  }
  await spielen("erfahrung-karte", "erf-r3", "teamleiter", async () => {
    const lu = nachweise;
    if (!gefunden) return { statut: "BLOCKED", lu, grund: "aucune carte du monde de démo ne porte de leçon" };
    const zweiteHaelfte = nachweise.kontakte !== null && nachweise.quelleListe && nachweise.quelleListe.da;
    if (!zweiteHaelfte) return { statut: "FAIL", lu, grund: "erfahrung.lehre-aktion n ouvre pas les contacts, ou erfahrung.lehre-quelle n ouvre pas la liste de la source" };
    if (!nachweise.festhalten || nachweise.festhalten.quellen === 0 || !nachweise.festhalten.lehren) return { statut: "BLOCKED", lu, grund: "la première moitié (tenir une leçon) exige une Quelle : aucune des cartes de la démo ne propose une source cochable (« ohne Quelle wird keine Lehre festgehalten »), l historique de rejets ne se sème pas depuis l écran ; la seconde moitié (action → contacts, source → liste) est lue juste" };
    return nachweise.festhalten.lehren[1] === nachweise.festhalten.lehren[0] + 1 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la leçon tenue ne paraît pas dans erfahrung.lehren" };
  }, tally);

  const frageSetzen = (w) => page.evaluate((w) => { const e = document.querySelector(".frage-box textarea.frage-voll, .frage-box input.frage-voll"); if (!e) return; const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(e, w); e.dispatchEvent(new Event("input", { bubbles: true })); }, w);
  const frageOk = () => page.evaluate(() => { const ok = [...document.querySelectorAll(".frage-box .m-actions button")].pop(); if (ok && !ok.disabled) { ok.click(); return true; } return false; });
  await spielen("erfahrung-karte", "erf-r4", "teamleiter", async () => {
    if (!gefunden) return { statut: "BLOCKED", lu: null, grund: "aucune leçon dans le monde de démo" };
    const zahl0 = await N("erfahrung.lehre");
    await echt('[data-anker="erfahrung.lehre-schliessen"]'); await warte(600);
    const f1 = await page.evaluate(() => { const b = document.querySelector(".frage-box"); if (!b) return null; const ok = [...b.querySelectorAll(".m-actions button")].pop(); return { ok_gesperrt: !!(ok && ok.disabled) }; });
    const klickOhne = await frageOk(); await warte(500);
    const zahlOhne = await N("erfahrung.lehre");
    await frageSetzen("Probe Wortlaut 455 : plus gueltig"); await warte(300);
    await frageOk(); await warte(1300);
    const zahlNach = await N("erfahrung.lehre");
    const geschlossen = await page.evaluate(() => { const g = document.querySelector('[data-anker="erfahrung.geschlossen"]'); if (!g) return null; g.open = true; return g.textContent.replace(/\s+/g, " ").trim().slice(0, 460); });
    await warte(300);
    const knopfWieder = await N("erfahrung.lehre-wiederoeffnen");
    let zahlWieder = null;
    if (knopfWieder) {
      await echt('[data-anker="erfahrung.lehre-wiederoeffnen"]'); await warte(600);
      await frageSetzen("Probe Wortlaut 455 : doch gueltig"); await warte(300);
      await frageOk(); await warte(1300);
      zahlWieder = await N("erfahrung.lehre");
    }
    const lu = { vor: zahl0, ohne_motiv: { ok_gesperrt: f1 && f1.ok_gesperrt, ok_cliquable: klickOhne, lehren: zahlOhne }, mit_motiv: { lehren: zahlNach, geschlossen_zeile: geschlossen }, wiedergeoeffnet: { knopf: knopfWieder, lehren: zahlWieder }, nicht_am_schirm_lesbar: "la cloche du profil de l auteur et les lignes du Verlauf (Lehre geschlossen, Lehre wieder geöffnet) : lues par banc" };
    if (!f1) return { statut: "FAIL", lu, grund: "la question avec motif ne s ouvre pas" };
    if (zahlOhne !== zahl0) return { statut: "FAIL", lu, grund: "sans motif la leçon a été close" };
    if (zahlNach !== zahl0 - 1 || !geschlossen || !/Probe Wortlaut 455/.test(geschlossen)) return { statut: "FAIL", lu, grund: "avec motif la leçon ne quitte pas erfahrung.lehren ou ne paraît pas dans erfahrung.geschlossen avec son motif" };
    return zahlWieder === zahl0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "rouverte avec motif, la leçon ne revient pas dans erfahrung.lehren" };
  }, tally);

  // ----- erf-r5 : la portée invérifiable, et le profil sans droit -----
  await profilWaehlen(page, "Materialwirtschaft");
  await vue(page, "matverfolgung"); await warte(2500);
  const e5 = await page.evaluate(() => ({ erfahrung: document.querySelectorAll('[data-anker^="erfahrung."]').length, unklar: !!document.querySelector('[data-anker="erfahrung.unklar"]'), festhalten: !!document.querySelector('[data-anker="erfahrung.festhalten"]'), schliessen: !!document.querySelector('[data-anker="erfahrung.lehre-schliessen"]') }));
  await spielen("erfahrung-karte", "erf-r5", "material", async () => {
    const lu = { materialwirtschaft: e5 };
    if (e5.erfahrung === 0) return { statut: "BLOCKED", lu, grund: "aucune proposition de sortie (ausgeben_geplant) ne porte la carte Erfahrung dans le monde de démo : la scène exige une proposition pour une Baustelle absente du plan alors qu une leçon vaut pour Kunde et Material ; la carte ne s ouvre pas ici" };
    const sansDroit = !e5.festhalten && !e5.schliessen;
    return e5.unklar && sansDroit ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: e5.unklar ? "sans droit, des gestes de leçon sont peints" : "la portée invérifiable n est pas dite (erfahrung.unklar)" };
  }, tally);
} finally { console.log("TALLY", tally); await browser.close(); }
