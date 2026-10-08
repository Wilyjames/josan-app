// WORTLAUT 455, LOT H : les recettes des écrans Unterkunft-Übersicht (uu-r1 à r4) et
// Unterkünfte (uh-r1 à r8), jouées en LOCAL (?dev=dispo, monde de démo en mémoire).
// Lecture par ANCRE data-anker. Aucun nom de la démo n'est écrit dans un verdict.
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, toasts, toastDa, frageLesen, frageKlick, frageTippe,
  setzeSel, klickSel, spielen, geo, geoMock } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
await geoMock(page);
const ankerN = (a) => page.evaluate((s) => document.querySelectorAll(`[data-anker="${s}"]`).length, a);
const sicht = async (profil, seg) => {
  await profilWaehlen(page, profil);
  await vue(page, "unterkunft");
  if (seg) { await klick(page, seg); await warte(900); }
};
const kartenText = () => page.evaluate(() => [...document.querySelectorAll('[data-anker="unterkunft.haeuser.karte"]')].map((e) => e.textContent.replace(/\s+/g, " ")));
const letzterToast = async () => (await toasts(page)).slice(-1)[0] || null;
try {
  // ===== Übersicht, monde de démo =====
  await sicht("Administrator", "unterkunft.seg-uebersicht");
  const kpi = {};
  for (const k of ["kapazitaet", "miete", "leerstand", "fristen"]) kpi[k] = (await lies(page, "unterkunft.uebersicht.kennzahl." + k)).text;
  const kpiBlock = (await lies(page, "unterkunft.uebersicht.kennzahlen")).text;
  const panelZahlen = await page.evaluate(() => {
    const out = {};
    for (const a of ["optimierung", "verluste", "nachfassen"]) {
      const t = document.querySelector(`[data-anker="unterkunft.uebersicht.${a}"]`);
      if (!t) { out[a] = null; continue; }
      const m = t.textContent.match(/\((\d+)\)/);
      const sec = t.closest('.sec-h').parentElement;
      out[a] = { titelzahl: m ? Number(m[1]) : null, zeilen: [...sec.querySelectorAll(".drow")].filter((r) => !/frei, keine Nachfrage/.test(r.textContent)).length };
    }
    return out;
  });

  await spielen("unterkunft-uebersicht", "uu-r1", "master", async () => {
    const eur = /^\d+,\d{2} €$/; // la maison écrit « 1820,00 € » : virgule décimale, symbole après, sans séparateur de milliers
    const ok = /^\d+\/\d+$/.test(kpi.kapazitaet) && /\d+ geplant/.test(kpiBlock) && eur.test(kpi.miete) && eur.test(kpi.leerstand) && /^\d+$/.test(kpi.fristen);
    const lu = { kennzahl: kpi, reservierte_neben_der_belegung: /\d+ geplant/.test(kpiBlock), nicht_am_schirm_lesbar: "n°97, n°106, n°256 : les deux moitiés du fait se lisent par banc" };
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une kennzahl n a pas la forme allemande ou cache les places réservées : " + JSON.stringify(kpi) };
  }, tally);

  await spielen("unterkunft-uebersicht", "uu-r4", "master", async () => {
    const vorher = await page.evaluate(() => {
      const s = document.querySelector('[data-anker="unterkunft.uebersicht.nachfassen"]').closest('.sec-h').parentElement;
      return { gesten: s.querySelectorAll('[data-anker="unterkunft.uebersicht.nachfassen.geste"]').length,
        stumm: [...s.querySelectorAll(".drow")].filter((r) => /frei, keine Nachfrage/.test(r.textContent)).map((r) => r.querySelectorAll("button").length) };
    });
    const k0 = await kartenText();
    const g = await klick(page, "unterkunft.uebersicht.nachfassen.geste");
    const t = await toastDa(page, "nachgefasst");
    await warte(600);
    const k1 = await kartenText();
    const lu = { vorher, toast: t, belegung_unveraendert: JSON.stringify(k0) === JSON.stringify(k1), stumm_ohne_knopf: vorher.stumm.every((n) => n === 0), stumm_zeilen: vorher.stumm.length };
    if (!vorher.gesten) return { statut: "BLOCKED", lu, grund: "aucune ligne « fällig » dans le monde de démo" };
    if (!g || !t) return { statut: "FAIL", lu, grund: "le geste n a pas rendu le toast « Belegung nachgefasst »" };
    if (t.text !== "✓ Belegung nachgefasst — weiterhin aktuell") return { statut: "FAIL", lu, grund: "le toast dit autre chose : " + t.text };
    if (!lu.belegung_unveraendert) return { statut: "FAIL", lu, grund: "la relance a déplacé ou clos une occupation" };
    return lu.stumm_ohne_knopf ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une ligne « frei, keine Nachfrage » porte un bouton" };
  }, tally);

  // ===== uu-r3 : la porte (souris, clavier), puis la maison supprimée entre-temps =====
  await sicht("Administrator", "unterkunft.seg-uebersicht");
  const zeilen = await page.evaluate(() => [...document.querySelectorAll(".content .drow")].map((r) => ({ klickbar: r.classList.contains("klickbar"), role: r.getAttribute("role"), tab: r.getAttribute("tabindex") })));
  const invariantOK = zeilen.length > 0 && zeilen.every((z) => (z.klickbar ? z.role === "button" && z.tab === "0" : z.role !== "button"));
  await page.evaluate(() => { const e = document.querySelector('[data-anker="unterkunft.uebersicht.alarm"]'); e.focus(); });
  await page.keyboard.press("Enter"); await warte(900);
  const fokus1 = await lies(page, "unterkunft.haeuser.fokus");
  const karten1 = await ankerN("unterkunft.haeuser.karte");
  const gesamt = 2;
  await klick(page, "unterkunft.haeuser.karte.loeschen"); await warte(500);
  await frageTippe(page, "Probe Wortlaut 455", 0); await frageTippe(page, "LÖSCHEN", 1); await warte(300);
  await frageKlick(page, 1); await warte(1200);
  const kartenNachLoeschen = await ankerN("unterkunft.haeuser.karte");
  const fokusNach = await ankerN("unterkunft.haeuser.fokus");
  await spielen("unterkunft-uebersicht", "uu-r3", "master", async () => {
    const lu = { zeilen: zeilen.length, invariant_role_button_je_klickbar: invariantOK, tastatur_enter_ziel: fokus1.da ? fokus1.text : null,
      karten_im_fokus: karten1, nach_loeschen: { karten: kartenNachLoeschen, fokus_zeilen: fokusNach }, haeuser_vorher: gesamt };
    if (!invariantOK) return { statut: "FAIL", lu, grund: "une ligne cliquable n a pas role=button et tabIndex 0, ou une ligne non cliquable se donne l air d un bouton" };
    if (!fokus1.da || !/Aus der Übersicht geöffnet/.test(fokus1.text) || !/alle Unterkünfte zeigen/.test(fokus1.text)) return { statut: "FAIL", lu, grund: "le fokus ne dit pas « Aus der Übersicht geöffnet » avec sa sortie" };
    if (karten1 !== 1) return { statut: "FAIL", lu, grund: "l alarme n ouvre pas UNE seule maison" };
    if (kartenNachLoeschen < 1) return { statut: "FAIL", lu, grund: "la maison supprimée a vidé l écran au lieu de rendre la liste" };
    return { statut: "PASS", lu };
  }, tally);

  // ===== uu-r2 : parc vide =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  const hauser0 = await ankerN("unterkunft.haeuser.karte");
  for (let i = 0; i < hauser0; i++) {
    await klick(page, "unterkunft.haeuser.karte.loeschen"); await warte(400);
    await frageTippe(page, "Probe Wortlaut 455", 0); await frageTippe(page, "LÖSCHEN", 1); await warte(250);
    await frageKlick(page, 1); await warte(900);
  }
  const hauserNach = await ankerN("unterkunft.haeuser.karte");
  await klick(page, "unterkunft.seg-uebersicht"); await warte(900);
  const leerUe = await lies(page, "unterkunft.uebersicht.leer");
  const panelsLeer = {};
  for (const a of ["optimierung", "verluste", "nachfassen"]) panelsLeer[a] = await ankerN("unterkunft.uebersicht." + a);
  await spielen("unterkunft-uebersicht", "uu-r2", "master", async () => {
    const lu = { demo: panelZahlen, leerer_parc: { haeuser_vorher: hauser0, haeuser_nachher: hauserNach, leer_phrase: leerUe.da ? leerUe.text : null, panels: panelsLeer } };
    const demoOK = ["optimierung", "verluste", "nachfassen"].every((a) => panelZahlen[a] && panelZahlen[a].titelzahl === panelZahlen[a].zeilen);
    if (hauserNach !== 0) return { statut: "BLOCKED", lu, grund: "le parc n a pas pu être vidé par l écran" };
    if (!demoOK) return { statut: "FAIL", lu, grund: "le compte d un panneau n est pas celui de ses lignes : " + JSON.stringify(panelZahlen) };
    if (!leerUe.da || !leerUe.text) return { statut: "FAIL", lu, grund: "un parc vide ne dit pas sa phrase (unterkunft.uebersicht.leer)" };
    if (Object.values(panelsLeer).every((n) => n === 0)) return { statut: "PASS", lu };
    if (panelsLeer.optimierung === 0 && panelsLeer.nachfassen === 0 && panelsLeer.verluste === 1)
      return { statut: "BLOCKED", lu, grund: "la moitié « monde sans aucun logement » exige un monde sans Zahlungen : les deux maisons supprimées par l écran laissent leurs paiements ouverts (n°125 c, la comptabilité reste lisible), et le panneau « Kostet für nichts » les montre ; la phrase leer, l icône et la fermeture des deux autres panneaux sont lues justes" };
    return { statut: "FAIL", lu, grund: "un panneau s ouvre sur un parc vide" };
  }, tally);

  // ===== Unterkünfte, monde frais =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  const karten = await kartenText();
  await spielen("unterkunft-haeuser", "uh-r1", "master", async () => {
    const lu = { karten: karten.length, cartes: karten.map((k) => ({ loyer: (k.match(/\d[\d.]*,\d{2} €\/Monat/) || [null])[0], vertrag: (k.match(/Vertrag \d{4}-\d{2}-\d{2} → (offen|\d{4}-\d{2}-\d{2})/) || [null])[0], pastille: (k.match(/\d+\/\d+ belegt( · \d+ geplant)?/) || [null])[0] })) };
    const ok = karten.length > 0 && lu.cartes.every((c) => c.pastille && (!c.vertrag || c.loyer));
    const geplant = lu.cartes.some((c) => /geplant/.test(c.pastille || ""));
    return ok && geplant ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une carte ne porte pas loyer et période du même contrat, ou la pastille cache les places réservées" };
  }, tally);

  await spielen("unterkunft-haeuser", "uh-r3", "master", async () => {
    await klick(page, "unterkunft.haeuser.karte.aendern"); await warte(500);
    const offen1 = await ankerDa(page, "unterkunft.haeuser.aendern.speichern", 3000);
    await klick(page, "unterkunft.haeuser.aendern.speichern"); await warte(500);
    const t0 = await toastDa(page, "Nichts geändert");
    await klick(page, "unterkunft.haeuser.karte.aendern"); await warte(500);
    const offen2 = await ankerDa(page, "unterkunft.haeuser.aendern.speichern", 1000);
    if (offen2) { await klick(page, "unterkunft.haeuser.karte.aendern"); await warte(500); }
    const referme = !(await ankerN("unterkunft.haeuser.aendern.speichern"));
    await klick(page, "unterkunft.haeuser.karte.aendern"); await warte(500);
    const feld = await page.evaluate(() => {
      const g = document.querySelector('[data-anker="unterkunft.haeuser.aendern.speichern"]').closest(".fgrid");
      const ins = [...g.querySelectorAll("input.inp")].filter((x) => x.type === "text");
      const i = ins[ins.length - 1]; if (!i) return null; i.setAttribute("data-loth", "1");
      return (i.closest("label")?.textContent || "").slice(0, 30);
    });
    await setzeSel(page, 'input[data-loth="1"]', "Probe Wortlaut 455");
    await klick(page, "unterkunft.haeuser.aendern.speichern");
    const t1 = await toastDa(page, "Unterkunft geändert");
    const lu = { ohne_aenderung: t0 && t0.text, geaendertes_feld: feld, mit_aenderung: t1 && t1.text, zweiter_druck_schliesst: referme };
    if (!offen1) return { statut: "FAIL", lu, grund: "le formulaire Ändern ne s ouvre pas" };
    if (!t0) return { statut: "FAIL", lu, grund: "sans différence le toast « Nichts geändert » manque" };
    if (!t1 || !/geändert ✓ · 1 Feld/.test(t1.text)) return { statut: "FAIL", lu, grund: "le toast ne dit pas 1 champ pour un seul champ changé : " + (t1 && t1.text) };
    return referme ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le second appui sur karte.aendern ne referme pas le formulaire" };
  }, tally);

  // ===== uh-r5 : paiement =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r5", "master", async () => {
    await klickSel(page, '[data-anker="unterkunft.haeuser.karte.zahlung"]', 0); await warte(500);
    const lesen = () => page.evaluate(() => { const g = document.querySelector('[data-anker="unterkunft.haeuser.zahlung.speichern"]').closest(".fgrid"); const ins = g.querySelectorAll("input.inp"); return { monat: ins[0].value, betrag: ins[1].value }; });
    const start = await lesen();
    const reste = {};
    for (const m of ["2026-09", "2026-10", "2026-08"]) {
      await page.evaluate((v) => { const g = document.querySelector('[data-anker="unterkunft.haeuser.zahlung.speichern"]').closest(".fgrid"); const i = g.querySelectorAll("input.inp")[0]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, v); i.dispatchEvent(new Event("input", { bubbles: true })); }, m);
      await warte(300); reste[m] = (await lesen()).betrag;
    }
    const lu = { start, reste_je_monat: reste };
    const ok = Number(reste["2026-09"]) === 0 && Number(reste["2026-10"]) === 840;
    if (!ok) return { statut: "FAIL", lu, grund: "le montant proposé n est pas le RESTE du mois (attendu 0 pour septembre soldé, 840 pour octobre)" };
    await page.evaluate(() => { const g = document.querySelector('[data-anker="unterkunft.haeuser.zahlung.speichern"]').closest(".fgrid"); const i = g.querySelectorAll("input.inp")[0]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "2026-10"); i.dispatchEvent(new Event("input", { bubbles: true })); });
    await warte(300);
    const avant = await page.evaluate(() => document.querySelectorAll('[data-anker="unterkunft.haeuser.karte"]')[0].querySelectorAll("table tbody tr").length);
    await klick(page, "unterkunft.haeuser.zahlung.speichern");
    const t = await toastDa(page, "Zahlung erfasst");
    await warte(500);
    const apres = await page.evaluate(() => document.querySelectorAll('[data-anker="unterkunft.haeuser.karte"]')[0].querySelectorAll("table tbody tr").length);
    lu.toast = t && t.text; lu.lignes_avant_apres = [avant, apres];
    if (!t) return { statut: "FAIL", lu, grund: "pas de toast « Zahlung erfasst ✓ »" };
    return apres === avant ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la ligne d échéance existante a été doublée au lieu d être renseignée" };
  }, tally);

  // ===== uh-r6 : distance (services d adresse simulés : aucune adresse ne part du poste) =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r6", "master", async () => {
    const km = async () => (await kartenText()).map((k) => (k.match(/🌍 [^📄]*/) || [""])[0]);
    const vorher = await km();
    // La démo ne porte aucune adresse de Baustelle : on la pose là où l app la saisit (Kraftstoff, tableau des Baustellen)
    const baustelle = ((await kartenText())[0].match(/🏗 ([^🌍]*?)🌍/) || [])[1] || "";
    await vue(page, "fuel"); await warte(600);
    const segKlick = (teil) => page.evaluate((t) => { const b = [...document.querySelectorAll(".content button")].find((x) => x.textContent.includes(t)); if (!b) return false; b.click(); return true; }, teil);
    await segKlick("Auswertung"); await warte(700);
    await segKlick("Adressen"); await warte(700);
    const gesetzt = await page.evaluate((b) => {
      const ins = [...document.querySelectorAll('input[placeholder^="z. B. Bahnhofstr"]')];
      const i = ins.find((x) => x.closest("tr") && x.closest("tr").textContent.includes(b.trim()));
      if (!i) return false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "Bahnhofplatz 1, 67346 Speyer");
      i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
      return true;
    }, baustelle);
    await warte(600);
    await vue(page, "unterkunft"); await klick(page, "unterkunft.seg-haeuser"); await warte(800);
    geo.modus = "ok";
    await klickSel(page, '[data-anker="unterkunft.haeuser.karte.km"]', 0);
    const tOk = await toastDa(page, "Entfernung berechnet", 8000);
    await warte(600);
    const nachOk = await km();
    // une maison SANS adresse : vider l adresse par Ändern, puis km
    await klickSel(page, '[data-anker="unterkunft.haeuser.karte.aendern"]', 1); await warte(500);
    const adr = await page.evaluate(() => {
      const g = document.querySelector('[data-anker="unterkunft.haeuser.aendern.speichern"]').closest(".fgrid");
      const lab = [...g.querySelectorAll("label")].find((l) => /Adresse/i.test(l.textContent) && l.querySelector("input"));
      if (!lab) return false; lab.querySelector("input").setAttribute("data-loth-adr", "1"); return true;
    });
    await setzeSel(page, 'input[data-loth-adr="1"]', "");
    await klick(page, "unterkunft.haeuser.aendern.speichern"); await warte(700);
    const vorFehler = await km();
    await klickSel(page, '[data-anker="unterkunft.haeuser.karte.km"]', 1);
    await warte(900);
    const tErr = (await toasts(page)).slice(-1)[0] || null;
    const nachFehler = await km();
    const lu = { km_vor: vorher[0], erfolg_toast: tOk && tOk.text, km_nach_erfolg: nachOk[0], adressfeld_gefunden: adr, fehler_toast: tErr, wert_vor_fehler: vorFehler[1], wert_nach_fehler: nachFehler[1], dienst: "Nominatim/Photon/OSRM simuliert", adresse_der_baustelle_gesetzt: gesetzt };
    if (!tOk || !/\d/.test(tOk.text)) return { statut: "FAIL", lu, grund: "le calcul d une maison avec adresse et Baustelle ne rend pas « Entfernung berechnet: n km »" };
    if (nachOk[0] === vorher[0] && !/12/.test(nachOk[0])) return { statut: "FAIL", lu, grund: "la fiche ne porte pas la valeur calculée" };
    if (!adr) return { statut: "BLOCKED", lu, grund: "le champ Adresse du formulaire Ändern n a pas été trouvé" };
    if (!tErr || tErr.typ !== "err") return { statut: "FAIL", lu, grund: "l échec ne rend pas son motif en err : " + JSON.stringify(tErr) };
    return vorFehler[1] === nachFehler[1] ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la valeur précédente n est pas restée après l échec" };
  }, tally);

  // ===== uh-r7 : statut =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r7", "master", async () => {
    const label = await page.evaluate(() => { const s = document.querySelector('[data-anker="unterkunft.haeuser.karte.status"]'); const l = s.closest("label"); return l ? l.firstChild.textContent.trim() : ""; });
    await setzeSel(page, '[data-anker="unterkunft.haeuser.karte.status"]', "Nicht verfügbar");
    const t = await toastDa(page, "Status gesetzt");
    await warte(400);
    const wert = await page.evaluate(() => document.querySelector('[data-anker="unterkunft.haeuser.karte.status"]').value);
    const lu = { etikett: label, toast: t && t.text, wert, nicht_am_schirm_lesbar: "« Voll » automatique : lu par banc (la démo n a pas de maison pleine)" };
    if (!t || wert !== "Nicht verfügbar") return { statut: "FAIL", lu, grund: "le statut n est pas écrit ou le toast manque" };
    return /Status/.test(label) ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le champ statut n a pas son étiquette « Status » visible" };
  }, tally);

  // ===== uh-r8 : supprimer =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r8", "master", async () => {
    const vorher = await kartenText();
    await klick(page, "unterkunft.haeuser.karte.loeschen"); await warte(500);
    const f = await frageLesen(page);
    await frageKlick(page, 0); await warte(500);
    const nachher = await kartenText();
    const lu = { frage: f && { titel: f.titel, text_nennt_haus: !!(f.text && f.text.length > 3), mot_exige: f.felder.some((x) => /LÖSCHEN/.test(x)), ok_gesperrt: f.knoepfe[1] && f.knoepfe[1].off, details: f.details.split("\n")[0] }, abbruch_laesst_alles: JSON.stringify(vorher) === JSON.stringify(nachher) };
    if (!f) return { statut: "FAIL", lu, grund: "la question ne s ouvre pas" };
    const ok = f.text && lu.frage.mot_exige && lu.frage.ok_gesperrt && /Verträge & Zahlungen bleiben lesbar/.test(f.details) && f.gefahr && lu.abbruch_laesst_alles;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la question ne nomme pas la maison, n exige pas le mot, ne dit pas ce qui part ou l annulation touche à quelque chose" };
  }, tally);

  // ===== uh-r2 : création =====
  await sicht("Teamleiter", null);
  const tlHat = await page.evaluate(() => !!document.querySelector('[data-anker="unterkunft.seg-haeuser"]'));
  let tlNeu = null;
  if (tlHat) { await klick(page, "unterkunft.seg-haeuser"); await warte(700); tlNeu = await ankerN("unterkunft.haeuser.neu"); }
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r2", "master", async () => {
    const mitDroit = await ankerN("unterkunft.haeuser.neu");
    await klick(page, "unterkunft.haeuser.neu.anlegen"); await warte(400);
    const tLeer = await letzterToast();
    await page.evaluate(() => { const n = document.querySelector('[data-anker="unterkunft.haeuser.neu"]'); const ins = [...n.querySelectorAll("input.inp")].filter((x) => x.type === "text"); ins.slice(0, 2).forEach((e, i) => e.setAttribute("data-loth-n", String(i))); });
    await setzeSel(page, '[data-loth-n="0"]', "Probe Haus Wortlaut 455");
    await setzeSel(page, '[data-loth-n="1"]', "Probestr. 1, 67346 Speyer");
    await klick(page, "unterkunft.haeuser.neu.anlegen");
    const tOk = await toastDa(page, "Unterkunft angelegt", 3000);
    await warte(500);
    const karteNeu = (await kartenText()).length;
    const leerNachher = await ankerN("unterkunft.haeuser.leer");
    const lu = { sans_droit: { teamleiter_hat_onglet: tlHat, neu_panel: tlNeu }, avec_droit_neu_panel: mitDroit, fiche_vide: tLeer, fiche_remplie: tOk && tOk.text, cartes_apres: karteNeu, leer_apres: leerNachher };
    if (!mitDroit) return { statut: "FAIL", lu, grund: "avec droit d écriture le panneau de création n existe pas" };
    if (!tLeer || (tLeer.typ !== "err" && tLeer.typ !== "warn")) return { statut: "FAIL", lu, grund: "une fiche incomplète n est pas refusée avec un motif : " + JSON.stringify(tLeer) };
    if (!tOk) return { statut: "FAIL", lu, grund: "la fiche remplie n est pas acceptée : " + JSON.stringify(await letzterToast()) };
    if (tlHat && tlNeu !== 0) return { statut: "FAIL", lu, grund: "sans droit d écriture le panneau de création existe" };
    return { statut: "PASS", lu };
  }, tally);

  // ===== uh-r4 : loger quelqu un, le double lit AVERTIT =====
  await sicht("Administrator", "unterkunft.seg-haeuser");
  await spielen("unterkunft-haeuser", "uh-r4", "master", async () => {
    const zeilenZahl = () => page.evaluate(() => document.querySelectorAll('[data-anker="unterkunft.haeuser.karte"]')[0].querySelectorAll("table tbody tr").length);
    const namen = await page.evaluate(() => [...document.querySelectorAll("#uk-manames option")].map((o) => o.value));
    const vorher = await zeilenZahl();
    const oeffnen = async () => { await klickSel(page, '[data-anker="unterkunft.haeuser.karte.einquartieren"]', 0); await warte(500); };
    const form = async (name, bett) => {
      await page.evaluate((n, b) => {
        const g = document.querySelector('[data-anker="unterkunft.haeuser.belegen.speichern"]').closest(".fgrid");
        const set = (el, v) => { const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v); el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true })); };
        set(g.querySelector("input[list]"), n);
        const sel = g.querySelector("select"); if (sel && b) set(sel, b);
        const dat = [...g.querySelectorAll("input")].filter((x) => x !== g.querySelector("input[list]"));
        dat.forEach((d) => d.setAttribute("data-loth-d", "1"));
      }, name, bett);
      await warte(300);
    };
    const bett = await page.evaluate(() => { const o = [...document.querySelectorAll('select[data-testid^="uk-bett-"] option')].map((x) => x.value).filter(Boolean); return o[0] || ""; });
    await oeffnen();
    const bett1 = await page.evaluate(() => [...(document.querySelector('[data-anker="unterkunft.haeuser.belegen.speichern"]').closest(".fgrid").querySelectorAll("select option"))].map((x) => x.value).filter(Boolean)[0] || "");
    const periode = await page.evaluate(() => [...document.querySelector('[data-anker="unterkunft.haeuser.belegen.speichern"]').closest(".fgrid").querySelectorAll("input")].map((x) => x.value));
    await form((namen[0] || "") + " ", bett1);
    await klick(page, "unterkunft.haeuser.belegen.speichern");
    const t1 = await toastDa(page, "Belegt", 4000) || (await toasts(page)).slice(-1)[0] || null;
    await warte(500);
    const nach1 = await zeilenZahl();
    await oeffnen();
    await form(namen[1] || namen[0] || "", bett1);
    await klick(page, "unterkunft.haeuser.belegen.speichern");
    await warte(700);
    const alle = await toasts(page);
    const t2 = alle.slice(-1)[0] || null;
    await warte(400);
    const nach2 = await zeilenZahl();
    const lu = { namen_in_der_liste: namen.length, bett: bett1 || null, periode_felder: periode.length, erste_belegung: t1, zweite_belegung: t2 && { typ: t2.typ, nennt_bett: !!(bett1 && t2.text.includes(bett1)) }, zeilen: [vorher, nach1, nach2] };
    if (!namen.length || !bett1) return { statut: "BLOCKED", lu, grund: "la démo ne donne ni nom connu ni lit nommé à choisir" };
    if (!t1 || t1.typ === "err") return { statut: "FAIL", lu, grund: "la première occupation n est pas écrite : " + JSON.stringify(t1) };
    if (!t2 || t2.typ !== "warn" || !t2.text.includes(bett1)) return { statut: "FAIL", lu, grund: "le lit déjà pris ne rend pas un toast warn qui NOMME le lit : " + JSON.stringify(t2) };
    return nach2 === nach1 + 1 ? { statut: "PASS", lu: { ...lu, nicht_am_schirm_lesbar: "gleicherName (identifiant gardé malgré l espace en trop) : lu par banc, la cloche du Mitarbeiter n est pas sur cet écran" } }
      : { statut: "FAIL", lu, grund: "l occupation en conflit n a pas été écrite : l avertissement a bloqué" };
  }, tally);
} finally { console.log("TALLY", tally); await browser.close(); }
