// ============================================================
//  VT2609 · LES GESTES LIBRES DU FUHRPARK (11.09.2026).
//
//  Quatre gestes « frei » du Drehbuch, joués dans UNE session sous le
//  profil `fuhrpark`, jour après jour, l'horloge avançant toujours.
//
//  LU AVANT D'ÉCRIRE (src/modules/fuhrpark/components/FuhrparkBereich.jsx,
//  FahrzeugProtokollSheet.jsx, repository.js) :
//   · EreignisseTab l.1467-1662 — le formulaire « ＋ Ereignis » (dans
//     `.kf-item.blau`, deux <select> : Fahrzeug puis Ereignistyp) et le
//     CYCLE DE LA PANNE. Ce cycle ne se rend que si la carte porte un
//     `panneStatus` (l.1625 : `e.typ === "panne" && e.panneStatus`) — et
//     `ereignisSpeichern` (repository.js) n'en pose AUCUN : seul
//     `panneMelden`, la porte du MITARBEITER, ouvre le cycle. Une panne
//     saisie par le Fuhrpark lui-même n'offre donc ni « Kosten schätzen »
//     ni « Rechnung an die Leitung senden ».
//   · FahrzeuglisteTab l.268-356 — la fiche du véhicule : « TÜV bis »
//     (DatumFeld), « Status » (verfuegbar / unterwegs / werkstatt /
//     stillgelegt), « Notiz », bouton « Fahrzeug speichern ».
//   · ProtokollTab l.1102-1195 — « FAHRZEUG-ANFRAGEN DER MITARBEITER »
//     (rendue SEULEMENT s'il existe une demande ouverte) et, par véhicule,
//     « 📝 Protokoll unterschreiben ».
//   · FahrzeugProtokollSheet — Übernahme/Rückgabe : Kilometerstand*,
//     Tankstand, Zustand*, Mängel, et la SIGNATURE au doigt (canvas
//     `.signatur-pad`, pointer events). Une Übernahme est refusée par le
//     TÜV périmé (`tuevSperrGrund`) et par le permis (`fuehrerscheinSperre`).
//     Une Rückgabe rend le véhicule sans conducteur : la recette rejoue
//     donc l'Übernahme derrière, pour laisser le parc tel qu'elle l'a pris.
//
//  AUDIT LOT 7 (08.10.2026), les fautes de l'instrument relevées et réparées :
//   · « Status » de la fiche véhicule, Fahrzeug et Ereignistyp du formulaire
//     « ＋ Ereignis », Tankstand du protocole sont des JosanWahl depuis la
//     clause 459. `feldSetzen` ne trouvait aucun champ dans leur étiquette
//     et rendait { ok:false } que personne ne lisait : le véhicule ne passait
//     jamais en « Werkstatt », l'Ereignis tuev sortait FAIL « 0 select(s) ».
//     Ils se choisissent par `waehlen()` (labelWaehlen) et se relisent.
//   · La carte du véhicule se trouvait par `innerText.includes(kz)` sur toute
//     la carte, et la fiche s'ouvrait sans vérifier QUELLE fiche s'ouvrait :
//     la faute qui a écrit deux TÜV sur les mauvais véhicules au J0. La carte
//     se vise par son titre, le bouton par son ancre
//     (`fp.fahrzeug-bearbeiten`), et rien ne s'écrit tant que le champ
//     Kennzeichen du formulaire ouvert ne porte pas le véhicule attendu.
//   · Le geste « ereignis-tuev » ne reçoit du joueur que `{ was }` (FAMILIEN,
//     spielen.mjs) : `p.kennzeichen`, `p.art` et `p.text` valaient undefined.
//     Ils se lisent dans la phrase du geste (« Ereignis tuev · KL-VT 2607 … ·
//     TÜV-Nachuntersuchung ») quand le joueur ne les donne pas.
//   · « Déjà fait » se lisait sur une carte ou un protocole de N'IMPORTE quel
//     jour : la contre-visite et les deux procès-verbaux du 05.10 (LAUF 2)
//     rendaient le geste du 07.12 PASS sans un clic. Seuls comptent les
//     faits datés du jour du geste.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, texte, maName } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { labelFeld, labelWaehlen, knopfIn } from "./_rz-lot7-gemeinsam.mjs";

/** « 07.12.26 » pour « 2026-12-07 » (dateLabel / tagLbl, année sur deux chiffres). */
const kurzDatum = (iso) => { const [y, m, d] = String(iso || "").split("-"); return d ? `${d}.${m}.${String(y).slice(2)}` : ""; };

/** Ouvre la fiche du véhicule `kz` par l'ancre de SA carte, et marque le
 *  formulaire (`data-sonde="lot7-fzform"`) seulement si son champ
 *  Kennzeichen porte bien `kz`. Rend { ok, grund }. */
async function fahrzeugFormular(page, kz) {
  const clic = await page.evaluate((kz) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karte = [...document.querySelectorAll('[data-anker="fp.fahrzeug"]')].find((c) => {
      const t = n((c.querySelector(".kf-item-t") || {}).innerText).replace(/^\S+\s/, "");
      return t === kz || t.startsWith(kz + " ·");
    });
    const b = karte && karte.querySelector('[data-anker="fp.fahrzeug-bearbeiten"]');
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, kz);
  if (!clic) return { ok: false, grund: `« ✎ Bearbeiten » introuvable sur la carte ${kz}` };
  let lu = null;
  for (let i = 0; i < 12; i++) {
    await warten(400);
    lu = await page.evaluate((kz) => {
      for (const x of document.querySelectorAll('[data-sonde="lot7-fzform"]')) x.removeAttribute("data-sonde");
      const formen = [...document.querySelectorAll(".kf-item.blau")].filter((f) => f.querySelector(".fp-form"));
      for (const f of formen) {
        const inp = f.querySelector(".fp-form label.lbl input.inp");
        if (inp && inp.value.replace(/\s+/g, " ").trim() === kz) { f.setAttribute("data-sonde", "lot7-fzform"); return { ok: true }; }
      }
      return { ok: false, gelesen: formen.map((f) => { const i = f.querySelector(".fp-form label.lbl input.inp"); return i ? i.value : null; }) };
    }, kz);
    if (lu.ok) return lu;
  }
  return { ok: false, grund: `formulaire ouvert sur « ${(lu && lu.gelesen || []).join(", ") || "rien"} », pas sur « ${kz} » : rien n'est écrit` };
}

/** Enregistre la fiche marquée et attend qu'elle se referme. */
async function fahrzeugSpeichern(page) {
  const k = await knopfIn(page, '[data-sonde="lot7-fzform"]', "Fahrzeug speichern", { genau: true });
  if (!k.ok) return k;
  for (let i = 0; i < 20; i++) {
    await warten(500);
    if (!(await page.evaluate(() => !!document.querySelector('[data-sonde="lot7-fzform"]')))) return { ok: true };
  }
  const phrase = await page.evaluate(() => { const f = document.querySelector('[data-sonde="lot7-fzform"] .fp-form-fehler'); return f ? (f.innerText || "").trim() : null; });
  return { ok: false, grund: `la fiche reste ouverte après « Fahrzeug speichern »${phrase ? " : " + phrase : ""}` };
}

const jetzt = (page) => page.evaluate(() => new Date().toISOString());

async function tagSetzen(page, o, iso) {
  await uhrSetzen(page, iso);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  return jetzt(page);
}

const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6));

async function dialog(page, { text = "", wort = "" } = {}) {
  await warten(700);
  return page.evaluate(({ text, wort }) => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { da: false };
    const corps = (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260);
    const setzen = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const champs = [...box.querySelectorAll(".inp.frage-voll")];
    let i = 0;
    if (text && champs[i]) { setzen(champs[i], text); i++; }
    if (wort && champs[i]) setzen(champs[i], wort);
    const ok = box.querySelector(".m-actions .btn-prim");
    if (!ok || ok.disabled) return { da: true, corps, ok_gesperrt: true };
    ok.click();
    return { da: true, corps, geklickt: "ok" };
  }, { text, wort });
}

async function glocke(page) {
  const ouvert = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
  if (!ouvert) return { cloche: false };
  await warten(1200);
  const lu = await page.evaluate(() => {
    const p = document.querySelector(".nbell-panel");
    return p ? { panneau: true, texte: (p.innerText || "").replace(/\s+/g, " ").trim().slice(0, 2200) } : { panneau: false };
  });
  await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
  return { cloche: true, ...lu };
}

/** Les cartes de l'écran « Ereignisse », texte brut. */
const ereignisse = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const entete = (document.body.innerText || "").match(/EREIGNISSE\s*\((\d+)\)/);
  const kosten = (document.body.innerText || "").replace(/\s+/g, " ").match(/Kosten gesamt: ([\d .,]+ €)/);
  return {
    n: entete ? Number(entete[1]) : null,
    kosten_gesamt: kosten ? kosten[1] : null,
    karten: [...document.querySelectorAll(".kf-liste .kf-item")].map((e) => n(e.innerText).slice(0, 240)),
  };
});

/** La carte d'un véhicule dans la Fahrzeugliste. */
const fahrzeugKarte = (page, kz) => page.evaluate((kz) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // Lot 7 : la carte se reconnaît par son TITRE (« 🚗 KL-VT 2607 · … »).
  const e = [...document.querySelectorAll('[data-anker="fp.fahrzeug"]')].find((c) => {
    const t = n((c.querySelector(".kf-item-t") || {}).innerText).replace(/^\S+\s/, "");
    return t === kz || t.startsWith(kz + " ·");
  });
  return e ? n(e.innerText).slice(0, 260) : null;
}, kz);

// (Lot 7 : l'ancien `fahrzeugBearbeiten`, qui ouvrait la fiche de la
// première carte CONTENANT le Kennzeichen sans relire laquelle s'ouvrait,
// est remplacé par `fahrzeugFormular`, plus haut.)

/** Remplit un champ du formulaire ouvert, repéré par son `<label>`. */
const feldSetzen = (page, label, wert, { dans = ".kf-item.blau" } = {}) => page.evaluate(({ label, wert, dans }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const box = document.querySelector(dans);
  if (!box) return { ok: false, grund: `formulaire ${dans} absent` };
  const lab = [...box.querySelectorAll("label")].find((l) => n(l.innerText).startsWith(n(label)));
  const el = lab ? lab.querySelector("input, textarea, select") : null;
  if (!el) return { ok: false, grund: `champ « ${label} » absent`, labels: [...box.querySelectorAll("label")].map((l) => n(l.innerText).slice(0, 40)) };
  el.scrollIntoView({ block: "center" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((op) => (op.textContent || "").trim() === String(wert) || op.value === String(wert)
      || (op.textContent || "").trim().includes(String(wert)));
    if (!opt) return { ok: false, grund: `option « ${wert} » absente`, offert: [...el.options].map((op) => (op.textContent || "").trim()).slice(0, 12) };
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  if (el.type === "checkbox") { if (!!el.checked !== !!wert) el.click(); return { ok: true }; }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { label, wert, dans });

const knopf = (page, motif) => page.evaluate((motif) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const els = [...document.querySelectorAll("button, [role=button]")]
    .filter((e) => !e.closest(".side-nav") && n(e.innerText).includes(motif) && e.getBoundingClientRect().height > 0 && !e.disabled);
  els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
  if (!els[0]) return false;
  els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
}, motif);

/* ---------- les gestes ---------- */

/** 29.09 — la panne du Sprinter de Nürnberg, son coût, l'atelier, la facture. */
async function gestePanne(page, o, g) {
  const KZ = "N-VT 2606";
  const lu = { uhr: await jetzt(page) };
  let nav = await naviZu(page, o, "FUHRPARK", "Ereignisse");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Ereignisse » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  lu.ereignisse = await ereignisse(page);
  lu.karte_panne = (lu.ereignisse.karten || []).find((k) => k.includes("Panne") && k.includes(KZ)) || null;
  // Le cycle de la panne : il ne se rend que sur une carte qui porte un
  // `panneStatus`. On mesure donc CE QUE LA CARTE OFFRE, sans le deviner.
  lu.zyklus = await page.evaluate((kz) => {
    const e = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) => (x.innerText || "").includes(kz) && (x.innerText || "").includes("Panne"));
    if (!e) return null;
    return {
      knoepfe: [...e.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
      chips: [...e.querySelectorAll(".kf-chip")].map((c) => (c.innerText || "").replace(/\s+/g, " ").trim()),
    };
  }, KZ);
  lu.kosten_schaetzen_angeboten = !!(lu.zyklus && lu.zyklus.knoepfe.some((b) => /Kosten schätzen/.test(b)));
  lu.rechnung_an_leitung_angeboten = !!(lu.zyklus && lu.zyklus.knoepfe.some((b) => /Rechnung an die Leitung/.test(b)));

  // « Werkstatt » : la seule main du Fuhrpark sur l'état du véhicule.
  nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
  await warten(2400);
  lu.fahrzeug_vorher = await fahrzeugKarte(page, KZ);
  const fiche = await fahrzeugFormular(page, KZ);
  if (!fiche.ok) return { statut: "BLOCKED", lu, grund: fiche.grund };
  lu.form_status = await labelWaehlen(page, o, "Status", "Werkstatt", { innerhalb: '[data-sonde="lot7-fzform"]' });
  lu.form_notiz = await labelFeld(page, "Notiz (optional)", "Getriebeschaden — Werkstatt Nürnberg, Reparatur 2200 € (VT2609)", { innerhalb: '[data-sonde="lot7-fzform"]' });
  if (!lu.form_status.ok || !lu.form_notiz.ok) {
    await knopfIn(page, '[data-sonde="lot7-fzform"]', "Abbrechen", { genau: true });
    return { statut: "FAIL", lu, grund: `fiche ${KZ} : ${lu.form_status.ok ? "" : "Status : " + lu.form_status.grund} ${lu.form_notiz.ok ? "" : "Notiz : " + lu.form_notiz.grund}`.trim() };
  }
  lu.speichern = await fahrzeugSpeichern(page);
  await warten(800);
  lu.toast = await toasts(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
  await warten(2200);
  lu.fahrzeug_nachher = await fahrzeugKarte(page, KZ);
  lu.werkstatt_gelesen = /Werkstatt/i.test(String(lu.fahrzeug_nachher));
  lu.glocke = await glocke(page);
  lu.glocke_rechnung = /Reparatur-Rechnung zur Freigabe/i.test(String((lu.glocke || {}).texte || ""));

  const pass = !!lu.karte_panne && lu.werkstatt_gelesen && lu.rechnung_an_leitung_angeboten && lu.glocke_rechnung;
  const manque = [];
  if (!lu.karte_panne) manque.push("la carte de la Panne");
  if (!lu.werkstatt_gelesen) manque.push("l'état « Werkstatt » du véhicule");
  if (!lu.kosten_schaetzen_angeboten) manque.push("le bouton « 💶 Kosten schätzen »");
  if (!lu.rechnung_an_leitung_angeboten) manque.push("le bouton « ➡ Rechnung an die Leitung senden »");
  // 11.09.2026 (F4) — CE QUI EST FAIT SE DIT AUSSI. L'état « Werkstatt » et sa
  // note sont posés PAR CE GESTE et relus sur la carte du véhicule ; ce qui
  // manque est nommé pièce par pièce. Et la carte de la Panne, elle, n'est pas
  // à poser ici : elle appartient à la famille fp-ereignis du même jour (le
  // Drehbuch la porte en geste séparé, 2200 € que l'oracle attend une seule
  // fois) — la poser depuis le geste libre la compterait deux fois (§7.10).
  const fait = [];
  if (lu.werkstatt_gelesen) fait.push("l'état « Werkstatt » du Sprinter et sa note de réparation, posés et relus sur la carte du véhicule");
  if (lu.karte_panne) fait.push("la carte de la Panne au journal des Ereignisse");
  return { statut: pass ? "PASS" : "BLOCKED", lu,
    grund: pass ? "" : `posé et relu : ${fait.join(" ; ") || "rien"}. L'écran n'offre pas : ${manque.join(" ; ")}. Le cycle de la panne (gemeldet → geschaetzt → an_leitung) ne se rend que sur un Ereignis portant un « panneStatus », et seule la porte du Mitarbeiter (panneMelden) en pose un ; l'Ereignis saisi par le Fuhrpark (ereignisSpeichern) n'en a aucun. L'Ereignis « Panne » lui-même est le geste de la famille fp-ereignis du 29.09 (registre : sans verdict), il ne se repose pas ici sous peine de compter deux fois les 2 200 €` };
}

/** 01.10 — le TÜV du Kombi de Saarbrücken, le refus du Kraftstoff, la demande de véhicule. */
async function gesteTuevSb(page, o, g) {
  const KZ = "SB-VT 2604";
  const lu = { uhr: await jetzt(page) };
  lu.menue = await page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")]
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
  let nav = await naviZu(page, o, "FUHRPARK", "TÜV & Wartung");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « TÜV & Wartung » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const t = await texte(page);
  lu.tuev_ecran = t.slice(0, 1400);
  lu.tuev_sb = (t.match(new RegExp(KZ + "[^🚗🚐]*")) || [])[0] || null;
  nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
  await warten(2200);
  lu.fahrzeug_sb = await fahrzeugKarte(page, KZ);

  // Le refus du Kraftstoff (nr 29) se lit à l'écran Kraftstoff — s'il est au
  // menu de ce profil.
  lu.kraftstoff_im_menue = (lu.menue || []).some((x) => /Kraftstoff/i.test(x));
  if (lu.kraftstoff_im_menue) {
    const n2 = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    await warten(2600);
    const tk = n2.ok ? await texte(page) : "";
    lu.kraftstoff_ecran = n2.ok;
    lu.kraftstoff_29 = (tk.match(/(Nr\.?\s*29|#29)[^]{0,240}/i) || [])[0] || null;
    lu.kraftstoff_tuev = /TÜV/i.test(tk) ? (tk.match(/[^.]{0,120}TÜV[^.]{0,160}/i) || [])[0] : null;
  }

  // La Fahrzeug-Anfrage : le Fuhrpark ne peut que RÉPONDRE ; la demande se
  // pose du côté du Mitarbeiter (App.jsx `fahrzeugAnfrageStellen`).
  nav = await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
  await warten(2400);
  const tp = nav.ok ? await texte(page) : "";
  lu.anfragen_abschnitt = /FAHRZEUG-ANFRAGEN DER MITARBEITER/.test(tp)
    ? (tp.match(/FAHRZEUG-ANFRAGEN DER MITARBEITER[^]{0,400}/) || [])[0] : null;
  lu.anfragen_offen = !!lu.anfragen_abschnitt;

  const manque = [];
  if (!lu.tuev_sb) manque.push(`la ligne TÜV de ${KZ}`);
  if (!lu.kraftstoff_im_menue) manque.push("l'écran Kraftstoff (hors du menu du profil fuhrpark : le refus nr 29 se lit sous le profil kraftstoff)");
  if (!lu.anfragen_offen) manque.push("une « Fahrzeug-Anfrage » ouverte à traiter (aucune n'a été posée : ce geste appartient au Mitarbeiter, App.jsx « 🙋 Fahrzeug anfragen »)");
  const pass = manque.length === 0;
  const fait = [];
  if (lu.tuev_sb) fait.push(`la ligne TÜV de ${KZ} au tableau « TÜV FÄLLIG / DEMNÄCHST », échue au jour même`);
  return { statut: pass ? "PASS" : "BLOCKED", lu, grund: pass ? "" : `relu : ${fait.join(" ; ") || "rien"}. L'écran du Fuhrpark n'offre pas : ${manque.join(" ; ")}. Le refus nr 29 (« véhicule TÜV expiré ») est déjà PASS au registre du 01.10 par la famille ks-ablehnen, sous le profil kraftstoff : il est relu là-bas, il ne se repose pas ici` };
}

/** 05.10 — l'Ereignis « tuev » du Kombi de Kaiserslautern. */
async function gesteEreignisTuev(page, o, g) {
  // Le joueur ne passe que `{ was }` : le reste se lit dans la phrase du
  // geste, « Ereignis tuev · KL-VT 2607 Kombi Kaiserslautern · TÜV-Nachuntersuchung ».
  const m = /^Ereignis (\S+) · (\S+ \S+) [^·]+ · (.+?)\s*$/.exec(String(g.text || ""));
  const p = { art: m && m[1], kennzeichen: m && m[2], text: m && m[3], ...(g.params || {}) };
  if (!p.kennzeichen || !p.text || !p.art) return { statut: "BLOCKED", lu: { text: g.text, params: g.params || null }, grund: "ni les params ni la phrase du geste ne nomment le véhicule, le type et le texte de l'Ereignis" };
  const TYP = { panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV / HU", sonstiges: "Sonstiges" };
  const tagK = kurzDatum(g.tag);
  // Une carte compte si elle porte CE véhicule, CE texte, et la date du geste.
  const meine = (karten) => (karten || []).filter((k) => k.includes(p.kennzeichen) && k.includes(p.text) && k.includes("📅 " + tagK));
  const lu = { uhr: await jetzt(page) };
  const nav = await naviZu(page, o, "FUHRPARK", "Ereignisse");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Ereignisse » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  lu.vorher = await ereignisse(page);
  const deja = meine(lu.vorher.karten)[0];
  if (deja) return { statut: "PASS", lu: { ...lu, karte: deja }, grund: "" };

  // Le « ＋ Ereignis » de l'en-tête de la SECTION, jamais une autre case.
  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-er"]')) x.removeAttribute("data-sonde");
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^EREIGNISSE \(\d+\)$/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    if (!sek) return false;
    sek.setAttribute("data-sonde", "lot7-er");
    return true;
  });
  if (!auf) return { statut: "BLOCKED", lu, grund: "section « EREIGNISSE » absente" };
  const ouvre = await knopfIn(page, '[data-sonde="lot7-er"] .sec-h', "＋ Ereignis", { genau: true });
  if (!ouvre.ok) return { statut: "BLOCKED", lu, grund: `bouton « ＋ Ereignis » : ${ouvre.grund}` };
  await warten(900);
  const F = '[data-sonde="lot7-er"] .kf-item.blau';
  const fz = await labelWaehlen(page, o, "Fahrzeug", p.kennzeichen, { innerhalb: F, genau: false });
  const typ = fz.ok ? await labelWaehlen(page, o, "Ereignistyp", TYP[p.art] || p.art, { innerhalb: F }) : null;
  const da = typ && typ.ok ? await labelFeld(page, "Datum", g.tag, { innerhalb: F }) : null;
  const be = da && da.ok ? await labelFeld(page, "Beschreibung", p.text, { innerhalb: F }) : null;
  const fzOk = fz.ok && (fz.relu === p.kennzeichen || String(fz.relu || "").startsWith(p.kennzeichen + " "));
  const rempli = { ok: fzOk && !!(typ && typ.ok) && !!(da && da.ok) && !!(be && be.ok),
    fahrzeug: fz.ok ? fz.relu : fz.grund, typ: typ && (typ.ok ? typ.relu : typ.grund), datum: da && (da.ok ? da.relu : da.grund), text: be && (be.ok ? be.relu : be.grund) };
  lu.formulaire = rempli;
  if (!rempli.ok) {
    await knopfIn(page, F, "Abbrechen", { genau: true });
    return { statut: "FAIL", lu, grund: `le formulaire « ＋ Ereignis » n'a pas reçu ses champs : ${JSON.stringify(rempli)}` };
  }
  const sauve = await knopfIn(page, F, "Speichern", { genau: true });
  if (!sauve.ok) return { statut: "FAIL", lu, grund: `Speichern : ${sauve.grund}` };
  await warten(2800);
  lu.toast = await toasts(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await naviZu(page, o, "FUHRPARK", "Ereignisse");
  await warten(2200);
  lu.nachher = await ereignisse(page);
  const carte = meine(lu.nachher.karten)[0];
  lu.karte = carte || null;
  const compteur = lu.vorher.n == null || lu.nachher.n === lu.vorher.n + 1;
  const pass = !!carte && compteur;
  return { statut: pass ? "PASS" : "FAIL", lu,
    grund: pass ? "" : `compteur EREIGNISSE ${lu.vorher.n} → ${lu.nachher.n} ; carte ${carte ? "lue" : "absente"}` };
}

/** Signe dans le pad : des mouvements de pointeur sur le canvas. */
async function unterschreiben(page) {
  const boite = await page.evaluate(() => {
    const c = document.querySelector(".signatur-pad");
    if (!c) return null;
    c.scrollIntoView({ block: "center" });
    const r = c.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  });
  if (!boite) return { ok: false, grund: "canvas .signatur-pad absent" };
  await warten(400);
  const b2 = await page.evaluate(() => { const c = document.querySelector(".signatur-pad"); const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const y0 = b2.y + b2.h / 2;
  await page.mouse.move(b2.x + 20, y0);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(b2.x + 20 + i * (b2.w - 50) / 12, y0 + (i % 2 ? -18 : 18));
  await page.mouse.up();
  await warten(500);
  const etat = await page.evaluate(() => {
    const f = document.querySelector(".signatur-fuss");
    return f ? (f.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  return { ok: /unterschrieben/.test(String(etat)) && !/Hier mit dem Finger/.test(String(etat)), etat };
}

/** Remplit et signe UN protocole (art = uebernahme | rueckgabe). */
async function protokoll(page, { art, maName: nom, km, tank, zustand }) {
  const out = { art };
  out.umschalten = await page.evaluate((art) => {
    const seg = document.querySelector(".seg2");
    if (!seg) return false;
    const b = [...seg.querySelectorAll("button")].find((x) => new RegExp(art === "uebernahme" ? "Übernahme" : "Rückgabe").test(x.innerText || ""));
    if (!b) return false;
    b.click(); return true;
  }, art);
  await warten(700);
  out.sperren = await page.evaluate(() => [...document.querySelectorAll(".modal .okrow")]
    .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 4));
  const setz = (label, wert) => feldSetzen(page, label, wert, { dans: ".modal.ma-mat-sheet" });
  out.ma = await setz("Mitarbeiter", nom);
  out.km = await setz("Kilometerstand", String(km));
  // Lot 7 : le Tankstand est une JosanWahl (clause 459), `feldSetzen` n'y
  // trouvait aucun champ et rendait { ok:false } en silence.
  out.tank = await labelWaehlen(page, null, "Tankstand", tank, { innerhalb: ".modal.ma-mat-sheet" });
  out.zustand = await setz("Zustand des Fahrzeugs", zustand);
  await setz("Mängel", "keine neuen Schäden festgestellt");
  if (art === "uebernahme") {
    out.bedingungen = await setz("Schriftliche Bedingungen", "Nutzung dienstlich, VT2609");
    out.check1 = await page.evaluate(() => {
      const ch = [...document.querySelectorAll(".modal .fz-prot-check input[type=checkbox]")];
      ch.forEach((c) => { if (!c.checked) c.click(); });
      return ch.length;
    });
  }
  out.signatur = await unterschreiben(page);
  await warten(400);
  out.knopf = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".modal .kf-lt-akt button.btn-prim")][0];
    if (!b) return { da: false };
    if (b.disabled) return { da: true, gesperrt: true, text: (b.innerText || "").trim() };
    b.scrollIntoView({ block: "center" }); b.click();
    return { da: true, text: (b.innerText || "").trim() };
  });
  await warten(3000);
  out.fehler = await page.evaluate(() => {
    const f = document.querySelector(".fp-form-fehler");
    return f ? (f.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  out.offen = await page.evaluate(() => !!document.querySelector(".modal.ma-mat-sheet"));
  return out;
}

/** La contre-visite du Kombi, l'efficacité du véhicule, remise et reprise. */
async function gesteNachuntersuchung(page, o, g) {
  const KZ = "KL-VT 2607";
  const NOM = maName("m05");
  const lu = { uhr: await jetzt(page) };
  // 08.10.2026 (LAUF 3) — CE BLOC ÉCRIVAIT UNE DATE DE SEPTEMBRE SUR LE
  // STAGING. La Notiz du véhicule portait « bestanden am 05.10.2026 » en
  // clair : joué un jour de décembre, ce champ aurait inscrit dans
  // l'application une contre-visite passée deux mois plus tôt — une donnée
  // fausse, posée par la recette elle-même. Le jour de la contre-visite EST le
  // jour du geste ; la nouvelle échéance est ce même jour deux ans plus tard,
  // comme le veut un TÜV de voiture légère.
  const [jj, mm, aaaa] = [g.tag.slice(8, 10), g.tag.slice(5, 7), g.tag.slice(0, 4)];
  const tuevBis = `${Number(aaaa) + 2}-${mm}-${jj}`;
  const tuevKurz = `${jj}.${mm}.${String(Number(aaaa) + 2).slice(2)}`;

  // ① la contre-visite : la nouvelle échéance de TÜV, sur la fiche du véhicule
  let nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
  await warten(2400);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Fahrzeugliste » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  lu.karte_vorher = await fahrzeugKarte(page, KZ);
  const fiche = await fahrzeugFormular(page, KZ);
  if (!fiche.ok) return { statut: "BLOCKED", lu, grund: fiche.grund };
  const FF = '[data-sonde="lot7-fzform"]';
  lu.tuev_gesetzt = await labelFeld(page, "TÜV bis", tuevBis, { innerhalb: FF });
  lu.notiz_gesetzt = lu.tuev_gesetzt.ok ? await labelFeld(page, "Notiz (optional)", `TÜV-Nachuntersuchung bestanden am ${jj}.${mm}.${aaaa} (VT2609)`, { innerhalb: FF }) : null;
  if (!lu.tuev_gesetzt.ok || !(lu.notiz_gesetzt && lu.notiz_gesetzt.ok)) {
    await knopfIn(page, FF, "Abbrechen", { genau: true });
    return { statut: "FAIL", lu, grund: `fiche ${KZ} : ${lu.tuev_gesetzt.ok ? "Notiz : " + (lu.notiz_gesetzt && lu.notiz_gesetzt.grund) : "TÜV bis : " + lu.tuev_gesetzt.grund}` };
  }
  lu.speichern_tuev = await fahrzeugSpeichern(page);
  await warten(800);
  lu.toast_tuev = await toasts(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
  await warten(2400);
  lu.karte_nachher = await fahrzeugKarte(page, KZ);
  lu.tuev_bis = tuevBis;
  // La date se lit dans le chip « TÜV jj.mm.aa » de la carte, pas n'importe
  // où dans son texte (« seit jj.mm.aa » y figure aussi).
  lu.tuev_gelesen = new RegExp("TÜV " + tuevKurz.replace(/\./g, "\\.") + "(?![0-9])").test(String(lu.karte_nachher));

  // ② l'efficacité du véhicule : ce que le parc coûte pour rien
  const tf = await texte(page);
  lu.effizienz = (tf.match(/WAS DER FUHRPARK UNNÖTIG KOSTET[^]{0,900}/) || [])[0] || null;
  lu.effizienz_kl = (String(lu.effizienz || "").match(new RegExp(KZ + "[^🚗🚐]{0,160}")) || [])[0] || null;
  const nf = await naviZu(page, o, "FUHRPARK", "Fahrten je Fahrzeug");
  await warten(2600);
  const tff = nf.ok ? await texte(page) : "";
  lu.fahrten_kl = (tff.match(new RegExp(KZ + "[^]{0,300}")) || [])[0] || null;

  // ③ remise et reprise, signées
  nav = await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
  await warten(2600);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Übergabe-Protokolle » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  // IDEMPOTENCE : un procès-verbal signé est un fait, il ne se rejoue pas.
  // Si la table des protocoles porte déjà la Rückgabe ET l'Übernahme du jour,
  // la recette se contente de les RELIRE (contrat §2.3 : le verdict se prend
  // sur ce que l'écran rend, pas sur le nombre de clics).
  // Lot 7 : seules les lignes du tableau des protocoles (ancre
  // `fp.protokolle`) datées du JOUR DU GESTE (« 07.12.26 », dateLabel) et
  // non widerrufen comptent ; celles du 05.10 (LAUF 2) ne prouvent rien.
  const tagK = kurzDatum(g.tag);
  const tabelle = () => page.evaluate(({ kz, tagK }) => [...document.querySelectorAll('[data-anker="fp.protokolle"] table tbody tr')]
    .map((tr) => [...tr.querySelectorAll("td")].map((td) => (td.innerText || "").replace(/\s+/g, " ").trim()))
    .filter((c) => c[0] === tagK && c[1] === kz && !/widerrufen/i.test(c.join(" ")))
    .map((c) => c.join(" ")).slice(0, 8), { kz: KZ, tagK });
  lu.protokolle_vorher = await tabelle();
  const schonDa = (l) => (l || []).some((x) => /Rückgabe/.test(x)) && (l || []).some((x) => /Übernahme/.test(x));

  const ouvrir = schonDa(lu.protokolle_vorher) ? "schon" : await page.evaluate((kz) => {
    // Lot 7 : la carte du véhicule par son TITRE, pas par tout son texte.
    const e = [...document.querySelectorAll(".kf-liste .kf-item, .sec-b .kf-item")].find((x) => {
      const t = ((x.querySelector(".kf-item-t") || {}).innerText || "").replace(/\s+/g, " ").trim().replace(/^\S+\s/, "");
      return t === kz || t.startsWith(kz + " ·");
    });
    if (!e) return false;
    const b = [...e.querySelectorAll("button")].find((x) => /Protokoll unterschreiben/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, KZ);
  if (ouvrir === "schon") {
    lu.rueckgabe = { art: "rueckgabe", schon_da: true, offen: false, fehler: null };
    lu.uebernahme = { art: "uebernahme", schon_da: true, offen: false, fehler: null };
    lu.protokoll_tabelle = lu.protokolle_vorher;
    const pass0 = lu.tuev_gelesen && !!lu.effizienz && lu.protokoll_tabelle.length >= 2;
    return { statut: pass0 ? "PASS" : "FAIL", lu,
      grund: pass0 ? "" : "la contre-visite ou l'écran d'efficacité manque, les deux procès-verbaux étant déjà au dossier" };
  }
  if (!ouvrir) return { statut: "BLOCKED", lu, grund: `« 📝 Protokoll unterschreiben » introuvable pour ${KZ}` };
  await warten(1600);

  // La Rückgabe d'abord (le Kombi revient pour la contre-visite), l'Übernahme
  // ensuite (il repart chez le même conducteur) : le parc reste tel quel.
  lu.rueckgabe = await protokoll(page, { art: "rueckgabe", maName: NOM, km: 84200, tank: "voll", zustand: "sauber, keine neuen Kratzer, Warnweste vorhanden — Rückgabe zur TÜV-Nachuntersuchung" });
  await warten(1800);
  if (lu.rueckgabe.offen) { await page.evaluate(() => { const x = document.querySelector(".modal .m-x"); if (x) x.click(); }); await warten(900); }

  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
  await warten(2600);
  lu.protokolle_nach_rueckgabe = await page.evaluate(() => {
    const t = (document.body.innerText || "").replace(/\s+/g, " ");
    return (t.match(/LETZTE PROTOKOLLE[^]{0,600}/) || [])[0] || (t.match(/ÜBERGABE \/ RÜCKGABE JE FAHRZEUG[^]{0,500}/) || [])[0] || null;
  });
  const ouvrir2 = await page.evaluate((kz) => {
    // Lot 7 : la carte du véhicule par son TITRE, pas par tout son texte.
    const e = [...document.querySelectorAll(".kf-liste .kf-item, .sec-b .kf-item")].find((x) => {
      const t = ((x.querySelector(".kf-item-t") || {}).innerText || "").replace(/\s+/g, " ").trim().replace(/^\S+\s/, "");
      return t === kz || t.startsWith(kz + " ·");
    });
    if (!e) return false;
    const b = [...e.querySelectorAll("button")].find((x) => /Protokoll unterschreiben/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, KZ);
  if (ouvrir2) {
    await warten(1600);
    lu.uebernahme = await protokoll(page, { art: "uebernahme", maName: NOM, km: 84210, tank: "voll", zustand: "TÜV-Nachuntersuchung bestanden, Fahrzeug einsatzbereit" });
    await warten(1800);
    if (lu.uebernahme.offen) { await page.evaluate(() => { const x = document.querySelector(".modal .m-x"); if (x) x.click(); }); await warten(900); }
  } else { lu.uebernahme = { ok: false, grund: "le bouton du protocole n'est pas revenu après la Rückgabe" }; }

  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await naviZu(page, o, "FUHRPARK", "Übergabe-Protokolle");
  await warten(2600);
  const tpp = await texte(page);
  lu.protokolle_schluss = (tpp.match(new RegExp(KZ + "[^]{0,260}")) || [])[0] || null;
  lu.protokoll_tabelle = await tabelle();

  // LE VERDICT SE PREND SUR LA TABLE DES PROTOCOLES, PAS SUR LA FENÊTRE.
  // 11.09 — premier lauf : les deux PV étaient ENREGISTRÉS (la table les
  // relisait, avec km, Tankstand et « ✍ Unterschrift ») alors que le modal
  // était encore dans le DOM à l'instant de la mesure. Juger sur `offen`
  // rendait donc FAIL un geste que l'écran avait bel et bien inscrit : un
  // rouge d'INSTRUMENT. Ce qui compte est le refus ÉCRIT (`.fp-form-fehler`)
  // et ce que la table rend après rechargement.
  const zeile = (art) => (lu.protokoll_tabelle || []).find((x) => new RegExp(art).test(x)) || null;
  lu.zeile_rueckgabe = zeile("Rückgabe");
  lu.zeile_uebernahme = zeile("Übernahme");
  const rOk = !lu.rueckgabe.fehler && !!lu.zeile_rueckgabe && /Unterschrift/.test(lu.zeile_rueckgabe);
  const uOk = lu.uebernahme && !lu.uebernahme.fehler && !!lu.zeile_uebernahme && /Unterschrift/.test(lu.zeile_uebernahme);
  const pass = lu.tuev_gelesen && !!lu.effizienz && rOk && uOk;
  const manque = [];
  if (!lu.tuev_gelesen) manque.push("la nouvelle échéance de TÜV ne se relit pas sur la carte du véhicule");
  if (!lu.effizienz) manque.push("l'écran d'efficacité du parc");
  if (!rOk) manque.push(`la Rückgabe signée (${lu.rueckgabe.fehler || "absente de la table des protocoles"})`);
  if (!uOk) manque.push(`l'Übernahme signée (${(lu.uebernahme && (lu.uebernahme.fehler || lu.uebernahme.grund)) || "absente de la table des protocoles"})`);
  return { statut: pass ? "PASS" : "FAIL", lu, grund: pass ? "" : manque.join(" ; ") };
}

/* ---------- la sonde ---------- */

export const probe = {
  nom: "rz-fp-frei",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres du Fuhrpark (panne B06, TÜV Saarbrücken, Ereignis tuev, Nachuntersuchung)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Fuhrpark connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }

    const gestes = [...gestenLesen()].sort((a, b) => String(a.tag).localeCompare(String(b.tag)) || String(a.id).localeCompare(String(b.id)));
    for (const g of gestes) {
      try {
        const uhr = await tagSetzen(page, o, berlin(g.tag, (g.params || {}).stunde || "06:00"));
        o.mesure(`uhr:${g.id}`, uhr);
        const was = (g.params || {}).was;
        // 08.10.2026 (LAUF 3) — L'AIGUILLAGE ÉTAIT DÉJÀ LE BON, ET SA CLEF
        // N'ÉTAIT JAMAIS REMPLIE : le câblage ne posait que `{ lauf, tagLauf2 }`,
        // et chaque geste du Drehbuch v3 sortait « geste « undefined » inconnu
        // de cette recette ». Le sous-fait vient maintenant de la table
        // (_vt2609-l3-recours.mjs) ; un geste de couverture part à la lecture
        // par ancre, chez ce profil.
        if (was === "anker") { await gesteSpielen(page, o, g, { stunde: (g.params || {}).stunde || "06:00" }); continue; }
        let r;
        if (was === "panne") r = await gestePanne(page, o, g);
        else if (was === "tuev-sb") r = await gesteTuevSb(page, o, g);
        else if (was === "ereignis-tuev") r = await gesteEreignisTuev(page, o, g);
        else if (was === "nachuntersuchung") r = await gesteNachuntersuchung(page, o, g);
        else { sousFaitInconnu(o, g, "rz-fp-frei"); continue; }
        gesteErgebnis(o, g, r.statut, r.lu === undefined ? null : r.lu, r.grund || "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
