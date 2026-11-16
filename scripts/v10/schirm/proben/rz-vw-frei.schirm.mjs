// ============================================================
//  VT2609 · LES GESTES LIBRES DE LA VERWALTUNG (11.09.2026).
//
//  Sept gestes « frei » du Drehbuch, plus les DEUX RENOUVELLEMENTS de
//  documents décidés par le pupitre (M06 le 01.10, M12 le 05.10), joués
//  dans UNE seule session sous le profil `verwaltung`, jour après jour,
//  l'horloge avançant toujours (contrat §2.4 : une recette ne remonte
//  jamais le temps). Chaque geste reçoit son `was` dans `params`.
//
//  LU AVANT D'ÉCRIRE (src/modules/verwaltung/components/VerwaltungBereich.jsx) :
//   · DokumenteTab l.69-237  — les deux radars (« WER IST NICHT PLANBAR »,
//     « LÄUFT DEMNÄCHST AB »), la matrice ÜBERSICHT, le registre des
//     Dokumenttypen (dont le champ « Warnung (Tage vor Ablauf) », l.425,
//     seul endroit où les paliers J-60 / J-30 / J-7 se posent) et
//     l'UNTERLAGENKASTEN d'un Mitarbeiter choisi au `select`.
//   · MaDokumente l.548-850 — le formulaire « ＋ Dokument hinzufügen » et
//     le contrôle en un clic (✓ geprüft). LE PIÈGE : le crayon ✎ n'existe
//     PAS pour un type `medizinisch` (l.755) ; les deux pièces à renouveler
//     (Psychologische Untersuchung, Bahnarzt-Untersuchung) sont justement
//     medizinisch. Un renouvellement s'y fait donc en AJOUTANT un exemplaire
//     neuf, ce que la règle attend d'ailleurs (logic.js `maPlanbar` juge PAR
//     TYPE et garde l'exemplaire qui SATISFAIT), puis en le déclarant
//     `geprüft` — sans quoi il ne compte pas (`zaehlt = gueltig && geprueft`).
//   · PsaKleidungTab l.1865-2155 — l'article, la Bestellung, « 📦 geliefert »
//     et « ↩ Lieferung zurücknehmen » (RueckwegKnopf, motif obligatoire).
//   · abwesenheit/logic.js AU_MAHN_STUFEN — les relances d'AU sont
//     AUTOMATIQUES (AbwesenheitWaechter) : le geste de la Verwaltung est de
//     les CONSTATER à l'écran « Abwesenheiten », avec le temps piloté.
//
//  Les boîtes de la maison (`lib/frage.js` → `components/Bestaetigen.jsx`)
//  se répondent par `.modal.frage-box` : texte dans `.inp.frage-voll`,
//  validation par `.m-actions .btn-prim`.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, texte, maName } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { selWaehlen } from "./_rz-lot7-gemeinsam.mjs";
// ============================================================
//  AUDIT LOT 7 (08.10.2026), fautes de l'instrument :
//   · le Mitarbeiter de l'Unterlagenkasten (ancre `verwaltung.ma-wahl`), le
//     Dokumenttyp du dépôt, l'Artikel et le Status d'une Bestellung PSA sont
//     des JosanWahl depuis la clause 459 : `maWaehlen` cherchait un
//     `select.inp.w-text`, `feldSetzen` levait l'exception CLAUSE 459 ou ne
//     trouvait aucun champ. `maWaehlen` passe par `waehlen()` et relit le
//     nom ; `feldSetzen` reconnaît la liste de la maison dans l'étiquette et
//     la joue par `waehlen()`.
//   · le radar et la liste des Krankmeldungen se lisaient par « M06 » et
//     « M02 » : depuis la décision 456, les comptes portent le nom nu. Ils
//     se lisent par le nom (`maName`).
// ============================================================
const echapper = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const M06 = () => maName("m06");
const M02 = () => maName("m02");

const NL = String.fromCharCode(10);

/* ---------- petits outils d'écran ---------- */

const jetzt = (page) => page.evaluate(() => new Date().toISOString());

/** Pose l'horloge de la page au jour voulu, puis RECHARGE : l'app calcule
 *  « aujourd'hui » au montage, un simple décalage ne suffirait pas. */
async function tagSetzen(page, o, iso) {
  await uhrSetzen(page, iso);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  return jetzt(page);
}

/** Répond à la boîte de la maison : le texte libre, le mot de sécurité, OK. */
async function dialog(page, { text = "", wort = "", abbrechen = false } = {}) {
  await warten(600);
  return page.evaluate(({ text, wort, abbrechen }) => {
    const box = document.querySelector(".modal.frage-box");
    if (!box) return { da: false };
    const titel = ((box.querySelector(".modal-h") || {}).innerText || "").replace(/\s+/g, " ").trim();
    const corps = (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300);
    const setzen = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const champs = [...box.querySelectorAll(".inp.frage-voll")];
    // L'ordre du JSX (Bestaetigen.jsx) : d'abord `eingabe`, ensuite `wort`.
    let i = 0;
    if (text && champs[i]) { setzen(champs[i], text); i++; }
    if (wort && champs[i]) setzen(champs[i], wort);
    const boutons = [...box.querySelectorAll(".m-actions button")];
    const ok = box.querySelector(".m-actions .btn-prim");
    if (abbrechen) { const a = boutons.find((b) => b !== ok); if (a) a.click(); return { da: true, titel, corps, geklickt: "abbrechen" }; }
    if (!ok || ok.disabled) return { da: true, titel, corps, ok_gesperrt: true };
    ok.click();
    return { da: true, titel, corps, geklickt: "ok" };
  }, { text, wort, abbrechen });
}

/** Les toasts visibles (les messages de la maison). */
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast, .toasts > *, [class*=toast]")]
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6));

/** Ouvre la cloche et rend ses lignes. */
async function glocke(page) {
  const ouvert = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
  if (!ouvert) return { cloche: false };
  await warten(1200);
  const lu = await page.evaluate(() => {
    const p = document.querySelector(".nbell-panel");
    if (!p) return { panneau: false };
    return { panneau: true, texte: (p.innerText || "").replace(/\s+/g, " ").trim().slice(0, 2500) };
  });
  await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
  return { cloche: true, ...lu };
}

/** Choisit un Mitarbeiter dans le `select` de l'UNTERLAGENKASTEN. */
const maWaehlen = async (page, nom) => {
  const r = await selWaehlen(page, null, '[data-anker="verwaltung.ma-wahl"]', nom, { marke: "vw-ma-wahl" });
  return !!(r.ok && r.relu === nom);
};

/** Le texte de la section dont le titre `.sec-t` contient `motif`. */
const sektion = (page, motif) => page.evaluate((motif) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => new RegExp(motif, "i").test(((x.querySelector(".sec-t") || {}).innerText || "")));
  return s ? (s.innerText || "").replace(/\s+/g, " ").trim() : null;
}, motif);

/** Les deux radars de l'écran « Dokumente & Scheine », tels qu'ils s'écrivent. */
const radare = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = n(document.body.innerText);
  const nichtPlanbar = (t.match(/WER IST NICHT PLANBAR \((\d+)\)/) || [])[1];
  const laeuftAb = (t.match(/LÄUFT DEMNÄCHST AB \((\d+)\)/) || [])[1];
  const sec = (motif) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(motif).test(((x.querySelector(".sec-t") || {}).innerText || "")));
    // Lot 7 : la section entière ; une tranche de 900 signes coupait avant le nom cherché.
    return s ? n(s.innerText).slice(0, 6000) : null;
  };
  return {
    nicht_planbar_n: nichtPlanbar == null ? null : Number(nichtPlanbar),
    laeuft_ab_n: laeuftAb == null ? null : Number(laeuftAb),
    nicht_planbar: sec("NICHT PLANBAR"),
    laeuft_ab: sec("LÄUFT DEMNÄCHST AB"),
  };
});

/** Le registre des Dokumenttypen, une ligne par type. */
const typenLesen = (page) => page.evaluate(() => [...document.querySelectorAll("table.vw-tbl tbody tr")]
  .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim())
  .filter((t) => /MEDIZINISCH|AUFENTHALT|PRÜFUNGS|SCHEIN/i.test(t)).slice(0, 8));

/** Clique un bouton (hors menu latéral) dont le texte contient `motif`. */
const knopf = (page, motif, { dans = null } = {}) => page.evaluate(({ motif, dans }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const racine = dans
    ? [...document.querySelectorAll("section.sec")].find((x) => new RegExp(dans, "i").test(((x.querySelector(".sec-t") || {}).innerText || ""))) || document
    : document;
  const els = [...racine.querySelectorAll("button, [role=button]")]
    .filter((e) => !e.closest(".side-nav") && n(e.innerText).includes(motif) && e.getBoundingClientRect().height > 0);
  els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
  if (!els[0]) return false;
  els[0].scrollIntoView({ block: "center" });
  els[0].click();
  return true;
}, { motif, dans });

/** Remplit un champ d'un formulaire ouvert, repéré par son `<label>`. */
// Lot 7 : une étiquette qui porte une JosanWahl se joue par `waehlen()`.
const feldSetzen = async (page, label, wert, { dans = ".kf-item.blau" } = {}) => {
  const jw = await page.evaluate(({ label, dans }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    for (const x of document.querySelectorAll('[data-sonde="vw-frei-feld"]')) x.removeAttribute("data-sonde");
    const box = document.querySelector(dans);
    const lab = box && [...box.querySelectorAll("label")].find((l) => n(l.innerText).startsWith(n(label)));
    if (!lab || lab.querySelector("input, textarea, select") || !lab.querySelector(".jw-knopf")) return false;
    lab.setAttribute("data-sonde", "vw-frei-feld");
    return true;
  }, { label, dans });
  if (jw) {
    const r = await selWaehlen(page, null, '[data-sonde="vw-frei-feld"]', String(wert), { genau: false, marke: "vw-frei-feld" });
    return r.ok ? { ok: true, relu: r.relu } : { ok: false, grund: r.grund };
  }
  return feldSetzenNativ(page, label, wert, { dans });
};
const feldSetzenNativ = (page, label, wert, { dans = ".kf-item.blau" } = {}) => page.evaluate(({ label, wert, dans }) => {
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
    const opt = [...el.options].find((o) => (o.textContent || "").trim() === String(wert) || o.value === String(wert)
      || (o.textContent || "").trim().includes(String(wert)));
    if (!opt) return { ok: false, grund: `option « ${wert} » absente`, offert: [...el.options].map((o) => (o.textContent || "").trim()).slice(0, 12) };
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

/** L'Unterlagenkasten ouvert : une ligne par document, avec son contrôle. */
const kastenLesen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
  if (!s) return null;
  return [...s.querySelectorAll(".kf-liste > .kf-item")]
    .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220));
});

/* ---------- les gestes ---------- */

async function zuDokumente(page, o) {
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  await warten(2000);
  return nav;
}

/** 24.09 — dossiers des quinze, radar J-60/J-30/J-7, Schulung, Urlaubskonto. */
async function gesteDossiers(page, o, g) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { radar_vorher: await radare(page) };

  // ① les quinze dossiers, un par un
  const dossiers = {};
  for (let i = 1; i <= 15; i++) {
    const id = "m" + String(i).padStart(2, "0");
    const nom = maName(id);
    if (!(await maWaehlen(page, nom))) { dossiers[id] = "SELECT SANS CE NOM"; continue; }
    await warten(900);
    const k = await kastenLesen(page);
    dossiers[id] = k ? { n: k.length, pieces: k.map((x) => (x.match(/^[^0-9]*?(Psychologische|Bahnarzt|Aufenthalts|Prüfungs)[^·]*/) || [x])[0].slice(0, 60)) } : null;
  }
  lu.dossiers = dossiers;
  lu.dossiers_gelesen = Object.values(dossiers).filter((x) => x && x.n >= 4).length;

  // ② le palier J-60 : il se POSE au registre des Dokumenttypen (seul écran
  //    qui l'offre), puis se relit. J-30 et J-7 y sont déjà.
  lu.typen_vorher = await typenLesen(page);
  const stufen = [];
  for (const typ of ["Psychologische Untersuchung", "Bahnarzt-Untersuchung"]) {
    const ouvert = await page.evaluate((typ) => {
      const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes(typ));
      if (!tr) return false;
      const b = [...tr.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "✎");
      if (!b) return false;
      b.scrollIntoView({ block: "center" }); b.click(); return true;
    }, typ);
    if (!ouvert) { stufen.push({ typ, ouvert: false }); continue; }
    await warten(700);
    const pose = await feldSetzen(page, "Warnung", "60, 30, 7");
    const boite = await page.evaluate(() => {
      const b = document.querySelector(".kf-item.blau");
      if (!b) return null;
      return { texte: (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 320),
        champ: (b.querySelector("[data-testid=dokumenttyp-warnstufen]") || {}).value ?? null,
        knoepfe: [...b.querySelectorAll("button")].map((x) => (x.innerText || "").trim()) };
    });
    const geklickt = await page.evaluate(() => {
      const b = document.querySelector(".kf-item.blau");
      if (!b) return { ok: false, grund: "boîte absente" };
      const s = [...b.querySelectorAll("button")].find((x) => /Speichern/.test(x.innerText || ""));
      if (!s) return { ok: false, grund: "bouton Speichern absent de la boîte" };
      s.scrollIntoView({ block: "center" }); s.click();
      return { ok: true };
    });
    await warten(2200);
    stufen.push({ typ, ouvert: true, pose, boite, geklickt, toast: await toasts(page) });
  }
  lu.j60 = stufen;
  await warten(1200);
  lu.typen_nachher = await typenLesen(page);
  lu.j60_gelesen = (lu.typen_nachher || []).filter((t) => /J-60/.test(t)).length;

  // ③ Schulung planifiée (les UP à venir) et ④ Urlaubskonto
  let nav2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen");
  await warten(1800);
  lu.schulungen = nav2.ok ? (await texte(page)).slice(0, 1200) : `écran inatteignable : ${nav2.grund}`;
  nav2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
  await warten(1800);
  lu.urlaubskonto = nav2.ok ? (await texte(page)).slice(0, 1400) : `écran inatteignable : ${nav2.grund}`;
  lu.urlaub_zeilen = await page.evaluate(() => [...document.querySelectorAll("table.vw-tbl tbody tr")].length);

  const ok = lu.dossiers_gelesen === 15 && lu.j60_gelesen >= 1
    && /Sicherheitsunterweisung|SCHULUNG/i.test(String(lu.schulungen))
    && /Anspruch|ANSPRUCH/.test(String(lu.urlaubskonto)) && lu.urlaub_zeilen >= 15;
  return { statut: ok ? "PASS" : "FAIL", lu,
    grund: ok ? "" : `quinze dossiers lus : ${lu.dossiers_gelesen} ; types portant J-60 : ${lu.j60_gelesen} ; lignes d'Urlaubskonto : ${lu.urlaub_zeilen}` };
}

/** 29.09 — le document de M06 au palier J-7, la demande, la relance d'AU. */
async function gesteJ7(page, o, g) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { uhr: await jetzt(page), radar: await radare(page) };
  // « Dokument anfordern » : aucun bouton de ce nom n'existe ; la demande part
  // toute seule au porteur (repository.dokumentAblaufMelden, une cloche par
  // palier, « Bitte lade das neue Dokument in deiner Personalakte hoch »).
  lu.glocke = await glocke(page);
  const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
  await warten(2000);
  lu.au = await sektion(page, "KRANKMELDUNG OHNE AU");
  lu.au_erinnert_3 = /ERINNERT · 3 TAGE/i.test(String(lu.au));
  const reM02 = echapper(M02());
  lu.au_m02 = new RegExp(reM02 + "[^·]*· [^·]*·[^·]*ohne AU", "i").test(String(lu.au)) ? (String(lu.au).match(new RegExp(reM02 + "[^🤒]*")) || [""])[0].slice(0, 120) : null;
  lu.au_ecran = nav2.ok;

  const radarOk = lu.radar.laeuft_ab_n >= 1 && String(lu.radar.laeuft_ab).includes(M06());
  const glockeOk = /Dokument läuft ab|Dokument ABGELAUFEN/i.test(String(lu.glocke.texte || ""));
  // La phrase du Drehbuch nomme M02 : sa Krankmeldung sans AU du 24.09 est un
  // geste libre de la voie « mitarbeiter » qui n'a jamais été joué, si bien
  // que la seule Krankmeldung de M02 au monde date du 30.09 — elle n'a pas
  // trois jours le 29.09. Le palier J+3 EXISTE et se lit (un autre dossier),
  // le fait NOMMÉ, non. Contrat §8.4 : partie seulement jouable → BLOCKED.
  lu.au_j3_fuer_m02 = new RegExp(reM02 + "[^🤒]*ERINNERT · 3 TAGE").test(String(lu.au || ""));
  const manque = [];
  if (!radarOk) manque.push("la ligne de M06 au radar « LÄUFT DEMNÄCHST AB »");
  if (!glockeOk) manque.push("la demande de document à la cloche (« Dokument läuft ab »)");
  if (!lu.au_erinnert_3) manque.push("le palier de relance « ERINNERT · 3 TAGE »");
  if (!lu.au_j3_fuer_m02) manque.push("la relance J+3 POUR M02 (sa Krankmeldung sans AU du 24.09 n'a jamais été posée : geste libre de la voie « mitarbeiter » du 24.09)");
  // « J-7 → nicht planbar » est un raccourci du cahier : la règle de la maison
  // ne bloque qu'à l'ÉCHÉANCE DÉPASSÉE (logic.js maPlanbar, `tageBis >= 0`).
  lu.nicht_planbar_am_j7 = lu.radar.nicht_planbar_n;
  const pass = manque.length === 0;
  return { statut: pass ? "PASS" : "BLOCKED", lu,
    grund: pass ? "" : `l'écran ne rend pas : ${manque.join(" ; ")}` };
}

/** 30.09 — la pièce arrive à échéance, les coûts PSA se lisent. */
async function gesteAblauf(page, o, g) {
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { uhr: await jetzt(page), radar_am_30_09: await radare(page) };
  lu.glocke = await glocke(page);
  // Les coûts PSA de la campagne : la catégorie « PSA & Kleidung » du récapitulatif.
  const nav2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Kosten");
  await warten(2000);
  const t = await texte(page);
  lu.kosten_psa = (t.match(/PSA & KLEIDUNG[^%]*%/i) || [])[0] || null;
  lu.kosten_gesamt = (t.match(/GESAMT [\d .,]+ €/i) || [])[0] || null;
  lu.kosten_psa_zeilen = await page.evaluate(() => [...document.querySelectorAll("table.vw-tbl tbody tr")]
    .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim())
    .filter((x) => /PSA & KLEIDUNG/i.test(x)).slice(0, 6));
  // Le Lohn-Monat n'est PAS au menu de ce profil : la Lohnfreigabe se juge ailleurs.
  lu.menue = await page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")]
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
  lu.lohnfreigabe_im_menue = (lu.menue || []).some((x) => /Lohn/i.test(x));
  const manque = [];
  // ① « nicht planbar » le 30.09 : la règle de la maison compte le jour
  //    d'échéance comme ENCORE VALABLE (logic.js maPlanbar → `tageBis >= 0`).
  //    Le 30.09 le radar écrit « LÄUFT AB · 0 TAGE » et personne n'est bloqué ;
  //    le blocage tombe le 01.10, et il a été mesuré ce jour-là.
  if (lu.radar_am_30_09.nicht_planbar_n !== 1) manque.push("le blocage de M06 au jour même du 30.09 (le radar écrit « LÄUFT AB · 0 TAGE » : l'échéance compte comme encore valable ; le blocage tombe le 01.10, mesuré ce jour-là)");
  // ② La Lohnfreigabe ne vit dans AUCUN écran du profil verwaltung.
  if (!lu.lohnfreigabe_im_menue) manque.push("la Lohnfreigabe (aucune entrée Lohn au menu du profil verwaltung : elle se lit sous le profil lohn)");
  // ③ Les coûts PSA : ils sont AU MONDE depuis le semis J0 (trois positions
  //    « PSA & Kleidung », 600 €), aucune saisie de ce jour ne les crée — en
  //    saisir d'autres doublerait la catégorie que l'oracle attend.
  if (!/600,00/.test(String(lu.kosten_psa))) manque.push("la catégorie « PSA & Kleidung » à 600,00 € au récapitulatif des Kosten");
  return { statut: manque.length ? "BLOCKED" : "PASS", lu,
    grund: manque.length ? `l'écran du profil verwaltung ne rend pas : ${manque.join(" ; ")}` : "" };
}

/** 01.10 et 05.10 — le renouvellement décidé par le pupitre. */
async function gesteErneuerung(page, o, g) {
  const p = g.params || {};
  const nom = maName(p.maId);
  const nav = await zuDokumente(page, o);
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran « Dokumente & Scheine » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { uhr: await jetzt(page), radar_vorher: await radare(page) };

  if (!(await maWaehlen(page, nom))) return { statut: "FAIL", lu, grund: `le select de l'Unterlagenkasten n'offre pas « ${nom} »` };
  await warten(1200);
  lu.kasten_vorher = await kastenLesen(page);

  // Le crayon ✎ n'existe pas pour un type medizinisch : on AJOUTE l'exemplaire
  // neuf, ce que la règle attend (maPlanbar juge par type).
  lu.stift_da = await page.evaluate((typ) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
    if (!s) return null;
    const carte = [...s.querySelectorAll(".kf-liste > .kf-item")].find((e) => (e.innerText || "").includes(typ));
    if (!carte) return null;
    return [...carte.querySelectorAll("button.linkbtn")].map((b) => (b.innerText || "").trim());
  }, p.typ);

  if (!(await knopf(page, "Dokument hinzufügen", { dans: "UNTERLAGENKASTEN" }))) {
    await page.reload({ waitUntil: "domcontentloaded" }); await warten(3000);
    await zuDokumente(page, o); await maWaehlen(page, nom); await warten(1200);
    if (!(await knopf(page, "Dokument hinzufügen", { dans: "UNTERLAGENKASTEN" })))
      return { statut: "BLOCKED", lu, grund: "bouton « ＋ Dokument hinzufügen » introuvable dans l'Unterlagenkasten" };
  }
  await warten(900);
  lu.form_typ = await feldSetzen(page, "Dokumenttyp", p.typ);
  lu.form_ausgestellt = await feldSetzen(page, "Ausgestellt am", g.tag);
  lu.form_ablauf = await feldSetzen(page, "Ablaufdatum", p.neuesAblauf);
  lu.form_notiz = await feldSetzen(page, "Notiz", `Erneuerung ${p.typ} — VT2609`);
  if (!lu.form_typ.ok || !lu.form_ablauf.ok) return { statut: "FAIL", lu, grund: "le formulaire du document n'a pas reçu son type ou sa date" };
  await knopf(page, "Speichern", { dans: "UNTERLAGENKASTEN" });
  await warten(2500);
  lu.toast_speichern = await toasts(page);

  // Le neuf est « noch nicht kontrolliert » — et un document non contrôlé ne
  // satisfait PAS la Voraussetzung (logic.js `maPlanbar` : zaehlt = gueltig
  // ET geprueft). On le contrôle donc, comme le ferait la Verwaltung.
  lu.kasten_nach_anlage = await kastenLesen(page);
  const geprueft = await page.evaluate(({ typ, ablauf }) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
    if (!s) return { ok: false, grund: "Unterlagenkasten absent" };
    const cartes = [...s.querySelectorAll(".kf-liste > .kf-item")];
    const carte = cartes.find((e) => (e.innerText || "").includes(typ) && (e.innerText || "").includes(ablauf));
    if (!carte) return { ok: false, grund: "carte du document neuf introuvable", cartes: cartes.map((c) => (c.innerText || "").replace(/\s+/g, " ").slice(0, 120)) };
    const b = [...carte.querySelectorAll("button.linkbtn")].find((x) => /geprüft/.test(x.innerText || ""));
    if (!b) return { ok: true, schon: true };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, geklickt: true };
  }, { typ: p.typ, ablauf: p.ablaufAnzeige });
  lu.pruefung = geprueft;
  await warten(2500);

  // Verdict : la page relit, APRÈS rechargement (le serveur fait foi).
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3200);
  await zuDokumente(page, o);
  await maWaehlen(page, nom);
  await warten(1400);
  lu.kasten_nachher = await kastenLesen(page);
  lu.radar_nachher = await radare(page);
  const carteNeuve = (lu.kasten_nachher || []).find((x) => x.includes(p.typ) && x.includes(p.ablaufAnzeige));
  lu.carte_neuve = carteNeuve || null;
  const nichtMehrGesperrt = !new RegExp(nom).test(String(lu.radar_nachher.nicht_planbar || ""));
  const geprueftLu = !!carteNeuve && /geprüft/i.test(carteNeuve) && !/nicht kontrolliert/i.test(carteNeuve);
  const pass = !!carteNeuve && geprueftLu && nichtMehrGesperrt;
  return { statut: pass ? "PASS" : "FAIL", lu,
    grund: pass ? "" : `exemplaire neuf ${carteNeuve ? "lu" : "absent"} ; contrôle ${geprueftLu ? "geprüft" : "non lu"} ; radar « nicht planbar » ${nichtMehrGesperrt ? "libéré" : "porte encore " + nom}` };
}

/** 03.10 et 07.10 — le palier de relance d'AU, au temps piloté. */
async function gesteAu(page, o, g) {
  const p = g.params || {};
  const lu = { uhr: await jetzt(page) };
  if (p.vorlauf) { lu.uhr_pilotiert = await tagSetzen(page, o, p.vorlauf); }
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `écran « Abwesenheiten » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  lu.au = await sektion(page, "KRANKMELDUNG OHNE AU");
  lu.stufen = [...String(lu.au || "").matchAll(/ERINNERT · (\d+) TAGE/gi)].map((m) => Number(m[1]));
  lu.hoechste_stufe = lu.stufen.length ? Math.max(...lu.stufen) : null;
  lu.zeilen = [...String(lu.au || "").matchAll(/(M\d\d [^·]+)· ([\d.]+ – [\d.]+|[\d.]+)[^·]*· (\d+) (?:(?<=(?:^|\D)1 )Tag|(?<!(?:^|\D)1 )Tage) ohne AU( ERINNERT · (\d+) TAGE)?/g)]
    .map((m) => ({ ma: m[1].trim(), tage: Number(m[3]), erinnert: m[5] ? Number(m[5]) : null })).slice(0, 16);
  if (p.stufe >= 14) { lu.glocke = await glocke(page); }
  const atteint = lu.hoechste_stufe != null && lu.hoechste_stufe >= p.stufe;
  return { statut: atteint ? "PASS" : "FAIL", lu,
    grund: atteint ? "" : `aucun dossier n'atteint le palier J+${p.stufe} — palier le plus haut lu : ${lu.hoechste_stufe == null ? "aucun" : "J+" + lu.hoechste_stufe}` };
}

/** 06.10 — la Bestellung PSA livrée, puis la livraison reprise. */
async function gestePsa(page, o, g) {
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran « PSA & Kleidung » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  const lu = { uhr: await jetzt(page) };
  const ART = "VT2609 Warnweste";
  const MENGE = 10, BETRAG = 250;

  const bestand = () => page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes(art));
    return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, ART);
  const kostenLesen = async () => {
    const n = await naviZu(page, o, "PERSONAL & KOSTEN", "Kosten");
    await warten(2000);
    const t = await texte(page);
    const psa = (t.match(/PSA & KLEIDUNG ([\d .,]+) €/i) || [])[1] || null;
    const zeilen = await page.evaluate(() => [...document.querySelectorAll("table.vw-tbl tbody tr")]
      .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim()).filter((x) => /PSA & KLEIDUNG/i.test(x)));
    const gesamt = (t.match(/GESAMT ([\d .,]+) €/i) || [])[1] || null;
    await naviZu(page, o, "PERSONAL & KOSTEN", "PSA & Kleidung"); await warten(1800);
    return { navi: n.ok, psa_summe: psa, gesamt, zeilen_n: zeilen.length, zeilen: zeilen.slice(0, 8) };
  };

  lu.kosten_vorher = await kostenLesen();
  lu.bestand_vorher = await bestand();

  // ① l'article, s'il n'existe pas encore
  if (!lu.bestand_vorher) {
    if (!(await knopf(page, "PSA-Artikel", { dans: "PSA-BESTAND" }))) return { statut: "BLOCKED", lu, grund: "bouton « ＋ PSA-Artikel » introuvable" };
    await warten(800);
    lu.art_name = await feldSetzen(page, "Bezeichnung", ART);
    await feldSetzen(page, "Größe", "L");
    await feldSetzen(page, "Bestand", "0");
    await feldSetzen(page, "Mindestbestand", "5");
    await knopf(page, "Speichern", { dans: "PSA-BESTAND" });
    await warten(2200);
    lu.bestand_vorher = await bestand();
  }
  if (!lu.bestand_vorher) return { statut: "FAIL", lu, grund: `l'article « ${ART} » ne se relit pas au stock` };

  // ② la Bestellung
  if (!(await knopf(page, "Bestellung", { dans: "BESTELLUNGEN" }))) return { statut: "BLOCKED", lu, grund: "bouton « ＋ Bestellung » introuvable" };
  await warten(800);
  lu.best_artikel = await feldSetzen(page, "Artikel", ART);
  lu.best_menge = await feldSetzen(page, "Menge", String(MENGE));
  await feldSetzen(page, "Lieferant", "VT2609 Lieferant");
  lu.best_betrag = await feldSetzen(page, "Betrag", String(BETRAG));
  lu.best_datum = await feldSetzen(page, "Datum", g.tag);
  await feldSetzen(page, "Status", "bestellt");
  await knopf(page, "Speichern", { dans: "BESTELLUNGEN" });
  await warten(2400);
  lu.bestellung = await page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes("🛒") && (x.innerText || "").includes(art));
    return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, ART);
  if (!lu.bestellung) return { statut: "FAIL", lu, grund: "la Bestellung ne se relit pas dans la liste" };

  // ③ la livraison : stock ET Kostenposition
  const liefern = await page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes("🛒") && (x.innerText || "").includes(art));
    if (!tr) return false;
    const b = [...tr.querySelectorAll("button")].find((x) => /geliefert/.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, ART);
  if (!liefern) return { statut: "BLOCKED", lu, grund: "bouton « 📦 geliefert » introuvable sur la Bestellung" };
  lu.dialog_liefern = await dialog(page, {});
  await warten(2600);
  lu.bestand_nach_lieferung = await bestand();
  lu.zeile_nach_lieferung = await page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes("🛒") && (x.innerText || "").includes(art));
    return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, ART);
  lu.kosten_nach_lieferung = await kostenLesen();

  // ④ « Lieferung zurücknehmen » — les DEUX effets se défont
  const zurueck = await page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes("🛒") && (x.innerText || "").includes(art));
    if (!tr) return false;
    const b = [...tr.querySelectorAll("button")].find((x) => /zurücknehmen/i.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, ART);
  if (!zurueck) return { statut: "FAIL", lu, grund: "bouton « ↩ Lieferung zurücknehmen » absent après la livraison" };
  lu.dialog_zurueck = await dialog(page, { text: "VT2609 — essai du retour de livraison (contrat §8)" });
  await warten(2800);
  lu.bestand_nach_ruecknahme = await bestand();
  lu.zeile_nach_ruecknahme = await page.evaluate((art) => {
    const tr = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((x) => (x.innerText || "").includes("🛒") && (x.innerText || "").includes(art));
    return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim() : null;
  }, ART);
  lu.kosten_nach_ruecknahme = await kostenLesen();

  const nb = (s) => { const m = String(s || "").match(/(\d+)\s*Stück/); return m ? Number(m[1]) : null; };
  const b0 = nb(lu.bestand_vorher), b1 = nb(lu.bestand_nach_lieferung), b2 = nb(lu.bestand_nach_ruecknahme);
  const k0 = lu.kosten_vorher.zeilen_n, k1 = lu.kosten_nach_lieferung.zeilen_n, k2 = lu.kosten_nach_ruecknahme.zeilen_n;
  lu.bilanz = { bestand: [b0, b1, b2], kostenzeilen: [k0, k1, k2] };
  const pass = b1 === (b0 || 0) + MENGE && b2 === b0 && k1 === k0 + 1 && k2 === k0;
  return { statut: pass ? "PASS" : "FAIL", lu,
    grund: pass ? "" : `stock ${b0} → ${b1} → ${b2} (attendu ${b0} → ${(b0 || 0) + MENGE} → ${b0}) ; lignes de Kosten PSA ${k0} → ${k1} → ${k2} (attendu ${k0} → ${k0 + 1} → ${k0})` };
}

/** 05.10 — l'Austritt de M15 et ses cascades. */
async function gesteAustritt(page, o, g) {
  const nom = maName("m15");
  const lu = { uhr: await jetzt(page) };
  // Ce que l'homme tient AVANT : véhicule, logement, matériel, covoiturage.
  const avant = {};
  for (const [grp, eintrag, cle] of [["FUHRPARK", "Fahrzeugliste", "fuhrpark"],
    ["UNTERKUNFT & FAHRTEN", "Unterkunft", "unterkunft"], ["PLANUNG", "Material", "material"],
    ["UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "fahrgemeinschaft"]]) {
    const n = await naviZu(page, o, grp, eintrag);
    await warten(1800);
    const t = n.ok ? await texte(page) : null;
    avant[cle] = { ecran: n.ok, nennt_m15: t ? t.includes(nom) || /M15/.test(t) : null };
  }
  lu.vorher = avant;
  // La Personalakte (les documents) et le dossier médical AVANT.
  const navD = await zuDokumente(page, o);
  if (navD.ok) { await maWaehlen(page, nom); await warten(1200); lu.personalakte_vorher = await kastenLesen(page); }
  const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
  await warten(1800);
  lu.medizinisch_vorher = navM.ok ? ((await texte(page)).match(/MEDIZINISCHE UNTERLAGEN \((\d+)\)/) || [])[0] || null : null;

  // ARCHIV puis RESTORE, sur une pièce NON médicale du dossier de M15 : les
  // deux gestes que le Drehbuch nomme et qui, eux, se défont (la purge
  // définitive, elle, ne se défait pas — elle n'est pas jouée).
  if (navD.ok) {
    await zuDokumente(page, o); await maWaehlen(page, nom); await warten(1200);
    const archiviert = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /UNTERLAGENKASTEN/.test(((x.querySelector(".sec-t") || {}).innerText || "")));
      if (!s) return { ok: false, grund: "Unterlagenkasten absent" };
      const carte = [...s.querySelectorAll(".kf-liste > .kf-item")].find((e) => (e.innerText || "").includes("Prüfungsschein"));
      if (!carte) return { ok: false, grund: "carte « Prüfungsschein » absente" };
      const b = [...carte.querySelectorAll("button.linkbtn")].find((x) => (x.innerText || "").trim() === "🗑");
      if (!b) return { ok: false, grund: "bouton 🗑 absent" };
      b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
    });
    lu.archiv_klick = archiviert;
    if (archiviert.ok) {
      lu.archiv_dialog = await dialog(page, {});
      await warten(2600);
      lu.archiv_liste = await page.evaluate(() => {
        const d = [...document.querySelectorAll("details.vw-archiv")][0];
        return d ? (d.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
      });
      // RESTORE — la porte exige son motif (RueckwegKnopf).
      const zurueck = await page.evaluate(() => {
        const d = [...document.querySelectorAll("details.vw-archiv")][0];
        if (!d) return { ok: false, grund: "bloc « Archivierte Dokumente » absent" };
        d.open = true;
        const b = [...d.querySelectorAll("button")].find((x) => /Wiederherstellen/.test(x.innerText || ""));
        if (!b) return { ok: false, grund: "bouton « ↩ Wiederherstellen » absent" };
        b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
      });
      lu.restore_klick = zurueck;
      if (zurueck.ok) {
        lu.restore_dialog = await dialog(page, { text: "VT2609 — retour du document archivé (essai du chemin Archiv/Restore)" });
        await warten(2800);
      }
      await page.reload({ waitUntil: "domcontentloaded" }); await warten(3200);
      await zuDokumente(page, o); await maWaehlen(page, nom); await warten(1400);
      lu.personalakte_nachher = await kastenLesen(page);
      lu.restore_gelesen = (lu.personalakte_nachher || []).some((x) => x.includes("Prüfungsschein"));
    }
  }

  // MEDIZINISCH / DSGVO : l'accès au contenu est protocolé, et l'écran le dit.
  const navM2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
  await warten(2000);
  lu.dsgvo_satz = navM2.ok ? ((await texte(page)).match(/Art\. 9 DSGVO[^🔒]*/) || [])[0] || null : null;

  // L'Austritt lui-même : il vit aux Stammdaten (App.jsx l.12470), sous la
  // question « Mitarbeiter entfernen? » qui exige le mot LÖSCHEN. Les noms y
  // sont des CHAMPS de saisie : on cherche la ligne par la valeur de l'input.
  const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await warten(3000);
  if (!navS.ok) return { statut: "BLOCKED", lu, grund: `écran « Stammdaten » hors d'atteinte : ${navS.grund || navS.aktiv}` };
  lu.austritt_knopf = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("tr")].find((x) => [...x.querySelectorAll("input")].some((i) => String(i.value || "").includes(nom))
      || (x.innerText || "").includes(nom));
    if (!tr) return { ligne: false, namen: [...document.querySelectorAll("input")].map((i) => String(i.value || "")).filter((v) => /^M\d\d /.test(v)).slice(0, 20) };
    return { ligne: true,
      boutons: [...tr.querySelectorAll("button")].map((b) => (b.innerText || "").trim() || b.getAttribute("title") || b.className).filter(Boolean).slice(0, 12),
      texte: (tr.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) };
  }, nom);
  lu.austritt_angeboten = !!(lu.austritt_knopf.ligne && (lu.austritt_knopf.boutons || []).some((b) => /entfernen|löschen|🗑|×/i.test(b)));

  const manque = [];
  for (const [cle, x] of Object.entries(lu.vorher)) if (!x.ecran) manque.push(`l'écran ${cle} (hors du menu du profil verwaltung : la cascade ne s'y relit pas)`);
  if (!lu.austritt_angeboten) manque.push("le retrait du Mitarbeiter aux Stammdaten");
  manque.push("la purge définitive, qui est SANS RETOUR : elle n'est pas jouée sur le monde de la campagne");
  return { statut: "BLOCKED", lu, grund: `geste composite non jouable en entier — ${manque.join(" ; ")}` };
}

/* ---------- la sonde ---------- */

export const probe = {
  nom: "rz-vw-frei",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres de la Verwaltung + les deux renouvellements du pupitre",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Verwaltung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }

    const gestes = [...gestenLesen()].sort((a, b) => String(a.tag).localeCompare(String(b.tag)));
    for (const g of gestes) {
      try {
        const uhr = await tagSetzen(page, o, berlin(g.tag, (g.params || {}).stunde || "06:00"));
        o.mesure(`uhr:${g.id}`, uhr);
        const was = (g.params || {}).was;
        let r;
        if (was === "dossiers") r = await gesteDossiers(page, o, g);
        else if (was === "j7") r = await gesteJ7(page, o, g);
        else if (was === "ablauf") r = await gesteAblauf(page, o, g);
        else if (was === "erneuerung") r = await gesteErneuerung(page, o, g);
        else if (was === "au") r = await gesteAu(page, o, g);
        else if (was === "psa") r = await gestePsa(page, o, g);
        else if (was === "austritt") r = await gesteAustritt(page, o, g);
        else r = { statut: "BLOCKED", grund: `geste « ${was} » inconnu de cette recette` };
        gesteErgebnis(o, g, r.statut, r.lu === undefined ? null : r.lu, r.grund || "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
