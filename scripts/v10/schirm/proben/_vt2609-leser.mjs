// ============================================================
//  VT2609 · LAUF 3 · LES LECTEURS D'ÉCRAN, UNE FOIS POUR TOUTES — et le juge
//  PUR de la règle « même nombre partout » (concept §7).
//
//  POURQUOI CE MODULE EXISTE. La règle du LAUF 3 est qu'une valeur du monde se
//  relit sur TOUS les écrans qui la montrent, et que les lectures soient
//  égales entre elles ET à l'oracle. La sonde transversale
//  `vt2609-gleich-ueberall` doit donc lire les mêmes écrans que les neuf
//  sondes d'oracle déjà en place. Recopier leurs lecteurs aurait fait DEUX
//  lecteurs par écran : le jour où une ancre bouge, l'un suit et l'autre
//  reste, et le second rougit pour une raison qui n'est pas celle de l'app
//  ([[une-loi-ecrite-en-arithmetique-derive]]). Les lecteurs vivent donc ici,
//  une fois, et les sondes qui les avaient chez elles les importent.
//
//  CE QU'UN LECTEUR FAIT, ET NE FAIT PAS. Il relit l'écran et rend ce qu'il a
//  lu, en TEXTE brut tel que l'écran l'imprime. Il ne juge pas, il ne
//  convertit pas, il ne comble pas : une ancre absente rend `null`, jamais
//  zéro ni une chaîne vide ([[une-source-absente-et-un-zero-disent-deux-choses]]).
//  Les ancres sont LUES DANS LE CODE de chaque écran, jamais devinées, et le
//  commentaire de chaque lecteur dit chez quel producteur.
//
//  LE JUGE EST PUR ET SÉPARÉ (`gleichUeberall`) : c'est lui que le banc
//  éprouve, avec un témoin positif et un témoin négatif. Un écart entre deux
//  écrans est un défaut MÊME quand l'un des deux dit vrai (concept §7) : le
//  juge nomme donc la PAIRE, pas seulement l'écart à l'oracle.
// ============================================================
import { zahl, norm } from "./_vt2609-gemeinsam.mjs";
// La LOI de la regle transversale vit seule, sans aucun import, pour qu un
// banc puisse la juger sans tirer le navigateur avec elle.
export { gleichEuro, gleichUeberall } from "./_vt2609-gleichheit.mjs";

// ============================================================
//  ② LES LECTEURS D'ÉCRAN.
// ============================================================

/** --- RENTABILITÄT JE BAUSTELLE (STATISTIK › Rentabilität je Baustelle).
 *  Producteur : src/modules/statistik/components/StatistikBereich.jsx — le
 *  tableau n'a pas d'ancre nominative, il se trouve par SON EN-TÊTE (même
 *  lecture que `vt2609-statistik-oracle` depuis le 10.09). Rend
 *  `{ kopf, zeilen, spalten }` ; `spalten` donne l'index de chaque colonne
 *  nommée, −1 quand l'écran ne la montre pas. */
export const rentabilitaetLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const re = /Baustelle.*Erl.s.*Lohn.*Kraftstoff/i;
  const t = [...document.querySelectorAll("table")]
    .find((x) => re.test(((x.querySelector("thead") || {}).innerText) || ""));
  if (!t) return null;
  const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
  const zeilen = [...t.querySelectorAll("tbody tr")]
    .map((tr) => [...tr.querySelectorAll("td,th")].map((td) => n(td.innerText)));
  const col = (muster) => kopf.findIndex((k) => new RegExp(muster, "i").test(k));
  return { kopf, zeilen, spalten: {
    erloes: col("Erl.s"), lohn: col("^Lohn"), kraftstoff: col("Kraftstoff"),
    material: col("Material"), sonstige: col("Sonstige"), pauschal: col("Pauschal"),
    kosten: col("^Kosten"), gewinn: col("Gewinn"),
  } };
});

/** --- WIRTSCHAFT (STATISTIK › Wirtschaft), la carte d'UNE Baustelle.
 *  Producteur : src/modules/statistik/components/Wirtschaft.jsx — ancres
 *  `wirtschaft.*` (l.310 à l.350), stables et non traduites.
 *  `kostenB` = [Kosten, Ergebnis, Marge] dans l'ordre de `.wis-gegen`. */
export const wirtschaftLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const voll = document.querySelector('[data-anker="wirtschaft.vollstaendigkeit"]');
  const urteil = document.querySelector('[data-anker="wirtschaft.urteil"]');
  const stufe = (anker) => {
    const el = document.querySelector(`[data-anker="${anker}"] .wis-stufe-zahl`);
    return el ? n(el.innerText) : null;
  };
  const kosten = document.querySelector('[data-anker="wirtschaft.kosten"]');
  const kostenB = kosten ? [...kosten.querySelectorAll("b")].map((b) => n(b.innerText)) : [];
  return {
    presente: !!voll,
    vollTexte: voll ? n(voll.innerText) : null,
    urteilMot: urteil ? urteil.getAttribute("data-urteil") : null,
    urteilTexte: urteil ? n(urteil.innerText) : null,
    fakturiert: stufe("wirtschaft.erloes.fakturiert"),
    eingegangen: stufe("wirtschaft.erloes.eingegangen"),
    erbracht: stufe("wirtschaft.erloes.erbracht"),
    kostenB,
  };
});

/** Pose la Baustelle sur la Wahl de Wirtschaft (`wirtschaft.baustelle-wahl`).
 *  Rend `false` quand l'écran ne l'offre pas — un choix qui n'existe pas ne
 *  se devine pas. */
// 08.10.2026 — LA LISTE NATIVE N'EXISTE PLUS (clause 459) : la Baustelle-Wahl
// est la feuille de la maison (JosanWahl.jsx). On ouvre son bouton, on attend
// la feuille `<ancre>.blatt` posée par portail, et on clique l'option
// `role="option"` qui porte le nom. Prouvé à l'écran sur CbCej41A (première
// lecture du LAUF 3) : la version <select>, factorisée ici avant cette preuve,
// ne trouvait aucun chantier, ni pour vt2609-wirtschaft ni pour
// vt2609-gleich-ueberall.
export async function wirtschaftBaustelleWaehlen(page, name) {
  const ouverte = await page.evaluate(() => {
    const w = document.querySelector('[data-anker="wirtschaft.baustelle-wahl"]');
    const k = w && (w.matches("button") ? w : w.querySelector("button.jw-knopf, button"));
    if (!k) return false;
    k.click();
    return true;
  });
  if (!ouverte) return false;
  for (let t = 0; t < 10; t++) {
    await new Promise((r) => setTimeout(r, 300));
    const r = await page.evaluate((nom) => {
      const blatt = document.querySelector('[data-anker="wirtschaft.baustelle-wahl.blatt"]');
      if (!blatt) return null;
      const op = [...blatt.querySelectorAll('[role="option"]')].find((x) => (x.innerText || "").includes(nom));
      if (!op) return false;
      op.click();
      return true;
    }, name);
    if (r !== null) return r;
  }
  return false;
}

/** --- LOHN-MONAT (VERWALTUNG › Lohn (automatisch)), la ligne d'UN homme.
 *  Producteur : src/legacy/App.jsx — section « LOHN-MONAT — AUTOMATISCH »,
 *  lignes `tr.lm-row`. Rend les cellules en texte, ou null.
 *  Rappel du cahier : le DÉTAIL du dernier homme se reconnaît par `tr.lm-det`,
 *  jamais par `tr.lm-row` ([[couverture-par-ancre-pas-par-mot]]). */
export const lmZeileLesen = (page, nomMuster) => page.evaluate((nom) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test(((x.querySelector(".sec-t") || {}).innerText) || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tr.lm-row")]
    .find((r) => (((r.querySelector("td") || {}).innerText) || "").includes(nom));
  if (!tr) return null;
  return [...tr.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nomMuster);

/** --- STUNDENZETTEL (Lohn (automatisch) › onglet Nachweis) : poser l'homme
 *  et le mois. Producteur : src/modules/lohn/components/NachweisTab.jsx —
 *  les deux `select` de `.kf-lt-akt`. */
export const stundenzettelWaehlen = (page, name, monat) => page.evaluate((nom, mois) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test(((x.querySelector(".sec-t") || {}).innerText) || ""));
  if (!s) return { section: false };
  const sels = [...s.querySelectorAll(".kf-lt-akt select")];
  if (sels.length < 2) return { section: true, selects: sels.length };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  const opt = (sel, v) => [...sel.options].some((o) => o.value === v);
  const nomOffert = opt(sels[0], nom), moisOffert = opt(sels[1], mois);
  setter.call(sels[0], nom); sels[0].dispatchEvent(new Event("change", { bubbles: true }));
  setter.call(sels[1], mois); sels[1].dispatchEvent(new Event("change", { bubbles: true }));
  return { section: true, nomOffert, moisOffert, nomPose: sels[0].value, moisPose: sels[1].value };
}, name, monat);

/** --- STUNDENZETTEL : la dernière cellule de la ligne « Lohnkosten-Gesamt »
 *  du panneau « Lohnkosten ». */
export const stundenzettelLohnkosten = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test(((x.querySelector(".sec-t") || {}).innerText) || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")]
    .find((p) => /^Lohnkosten$/.test(((p.querySelector(".ln-panel-t") || {}).innerText) || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")]
    .find((r) => (((r.querySelector("td") || {}).innerText) || "").trim() === "Lohnkosten-Gesamt");
  const tds = tr ? tr.querySelectorAll("td") : null;
  return tds ? tds[tds.length - 1].innerText.trim() : null;
});

/** --- BÜRO-KALENDER (Lohn (automatisch) › Büro), le bilan du mois d'UN homme.
 *  Producteur : src/modules/lohn/components/BueroKalender.jsx l.384-388 —
 *  ancres `bk-summe-*`, chacune un `<b>`. */
export const bueroBilanzLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const g = (anker) => { const el = document.querySelector(`[data-anker="${anker}"] b`); return el ? n(el.innerText) : null; };
  return {
    gitter: !!document.querySelector('[data-anker="bk-gitter"]'),
    vertrag: g("bk-summe-vertrag"), erfasst: g("bk-summe-erfasst"),
    abwesend: g("bk-summe-abwesend"), stunden: g("bk-summe-stunden"),
  };
});

/** --- BÜRO-TAB › LA VENTILATION « Baustelle und Büro getrennt ».
 *
 *  Producteur : src/modules/lohn/components/BueroTab.jsx l.886-950. Ce
 *  tableau est le SEUL endroit de l'écran où les quatre nombres de
 *  `bueroLohnMonat()` se lisent : Büro (h) = `stunden` (heures VALIDÉES),
 *  Büro (€) = `betrag`, la pastille rouge `+x` = `erfasst − stunden`, et
 *  Büro-Soll = `bueroSoll(konfig).monat`.
 *
 *  POURQUOI IL SE TROUVE PAR SA FORME ET NON PAR UNE ANCRE. Les deux colonnes
 *  « (€) » n'ont VOLONTAIREMENT pas de `data-lbl` : deux bancs (`n392`,
 *  `agenten-buero-foto-k1675`) épinglent leur forme EXACTE, et le commentaire
 *  du composant l'écrit (« On ne leur ajoute donc pas de data-lbl »). Le
 *  tableau n'a pas non plus d'ancre. Il se reconnaît donc par sa STRUCTURE,
 *  lue dans le code : l'écran porte deux `table.lohn-tbl`, celle des écritures
 *  du mois a SEPT colonnes (l.597), la ventilation en a SIX (l.888). Six
 *  colonnes est unique, et ce n'est pas un mot traduit.
 *
 *  Rend `[{ name, baustelleStd, baustelleEuro, bueroStd, bueroPlus, bueroEuro,
 *  bueroSoll }]` en TEXTE, ou null si le tableau n'est pas rendu. */
export const bueroVentilationLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table.lohn-tbl")]
    .find((x) => x.querySelectorAll("thead th").length === 6);
  if (!t) return null;
  const kopf = [...t.querySelectorAll("thead th")].map((th) => n(th.innerText));
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")];
    if (td.length < 6) return null;
    // La pastille rouge « +x » vit DANS la cellule « Büro (h) » : on la sort
    // du texte pour que les heures validées ne soient pas lues collées à
    // l'écart non validé.
    const plus = td[3].querySelector(".wchip");
    const plusTxt = plus ? n(plus.innerText) : null;
    const std = plus
      ? n(td[3].innerText.replace(plus.innerText, ""))
      : n(td[3].innerText);
    // La pastille « fix » vit DANS la cellule du nom : on la sort du texte,
    // sinon le nom lu ne serait plus celui des Stammdaten.
    const fixChip = td[0].querySelector(".wchip.blue");
    return {
      name: n(fixChip ? td[0].innerText.replace(fixChip.innerText, "") : td[0].innerText),
      fix: !!fixChip,
      baustelleStd: n(td[1].innerText), baustelleEuro: n(td[2].innerText),
      bueroStd: std, bueroPlus: plusTxt, bueroEuro: n(td[4].innerText),
      bueroSoll: n(td[5].innerText),
    };
  }).filter(Boolean);
  return { kopf, zeilen };
});

/** --- ZEITERFASSUNG, la grille ligne par ligne.
 *
 *  Producteur : src/modules/zeitbefund/components/Zeiterfassung.jsx —
 *  `ze-gitter` (l.834), `ze-gruppe` (l.836) et son `.ze-gruppe-name`,
 *  `ze-kasten` (l.846) et son `.ze-kasten-tag`, `ze-zeile` (l.994),
 *  `td.ze-plan` (l.1003), `ze-ist-von` / `ze-ist-bis` (l.1017, l.1020),
 *  `ze-chip-abweichung` (l.1062).
 *
 *  L'IDENTIFIANT DE LA LIGNE. `tr.ze-zeile` n'en porte PAS. Le seul endroit du
 *  DOM où il vit est `.ze-zeit[data-zelle]`, posé par `zellId(z.id, "ist")` =
 *  `${z.id}::ist` (zeiterfassung.js l.537). On le relit et on retire le
 *  suffixe — c'est l'identifiant de Zeitbefund (`s:<sid>|p:<personne>`, ou
 *  `t:<jour>|p:<personne>` quand le plan n'a donné aucune Schicht).
 *
 *  Rend `{ gitter, gruppen: [...], zeilen: [{ baustelle, tagText, person, id,
 *  planText, funktion, istVon, istBis, abweichung, offen }] }`. */
export const zeiterfassungZeilenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const gitter = document.querySelector('[data-anker="ze-gitter"]');
  if (!gitter) return { gitter: false, gruppen: [], zeilen: [] };
  const gruppen = [];
  const zeilen = [];
  for (const g of gitter.querySelectorAll('[data-anker="ze-gruppe"]')) {
    const gname = n((g.querySelector(".ze-gruppe-name") || {}).innerText);
    gruppen.push(gname);
    for (const k of g.querySelectorAll('[data-anker="ze-kasten"]')) {
      const tagText = n((k.querySelector(".ze-kasten-tag") || {}).innerText);
      for (const tr of k.querySelectorAll('[data-anker="ze-zeile"]')) {
        const zeit = tr.querySelector(".ze-zeit[data-zelle]");
        const zelle = zeit ? String(zeit.getAttribute("data-zelle") || "") : "";
        const id = zelle.endsWith("::ist") ? zelle.slice(0, -5) : (zelle || null);
        const plan = tr.querySelector("td.ze-plan");
        const fn = plan ? plan.querySelector(".ze-funktion") : null;
        const von = tr.querySelector('[data-anker="ze-ist-von"]');
        const bis = tr.querySelector('[data-anker="ze-ist-bis"]');
        const abw = tr.querySelector('[data-anker="ze-chip-abweichung"]');
        zeilen.push({
          baustelle: gname, tagText,
          person: n((tr.querySelector(".ze-name") || {}).innerText),
          id,
          planText: plan ? n(plan.innerText) : null,
          funktion: fn ? n(fn.innerText) : null,
          istVon: von ? String(von.value || "") : null,
          istBis: bis ? String(bis.value || "") : null,
          abweichung: abw ? n(abw.innerText) : null,
          offen: tr.classList.contains("ze-zeile-offen"),
        });
      }
    }
  }
  return { gitter: true, gruppen, zeilen };
});

/** --- JOSAN-ASSISTENT : poser une question dans le champ et l'envoyer.
 *  Producteur : src/modules/assistent/components/AssistentFrage.jsx —
 *  `assistent.eingabe` (l.743), `assistent.fragen` (l.755). Les deux ancres
 *  sont déclarées dans src/modules/assistent/anker.js. */
export const assistentFragen = (page, frage) => page.evaluate((txt) => {
  const inp = document.querySelector('[data-anker="assistent.eingabe"]');
  const btn = document.querySelector('[data-anker="assistent.fragen"]');
  if (!inp || !btn) return { gestellt: false, feld: !!inp, knopf: !!btn };
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  set.call(inp, txt);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  if (btn.disabled) return { gestellt: false, feld: true, knopf: true, zu: true };
  btn.click();
  return { gestellt: true, feld: true, knopf: true };
}, frage);

/** --- JOSAN-ASSISTENT : la DERNIÈRE réponse du fil, lue par ses ancres.
 *
 *  Producteur : AssistentFrage.jsx l.200-240 (`Antwort`) et l.92-128 (`Block`).
 *
 *  LE NOMBRE SE LIT DANS SON ANCRE, PAS DANS LA PHRASE. Chaque bloc de faits
 *  porte `data-anker="assistent.block"`, `data-block="<id>"` et, dans sa tête,
 *  `span.ja-zahl` = `b.zahl` (lesart.js l.84-85 : une carte compte un, une
 *  liste compte sa longueur). C'est le compte ENTIER, alors que les cartes
 *  rendues sont tronquées à `BLOCK_SICHTBAR` (6) : compter les `<li>`
 *  mentirait sur un bloc de plus de six.
 *
 *  Rend `{ art, bloecke: { <id>: { zahl, karten, zeilen } }, grenzen, refus }`
 *  où `art` est « antwort », « praezisierung » ou « refus » — le troisième
 *  état est ce que la sonde doit NOMMER au lieu d'inventer une réponse. */
export const assistentAntwortLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alle = [...document.querySelectorAll(
    '[data-anker="assistent.antwort"], [data-anker="assistent.praezisierung"], [data-anker="assistent.refus"]')];
  if (!alle.length) return null;
  const a = alle[alle.length - 1];
  const art = a.getAttribute("data-anker") === "assistent.antwort" ? "antwort"
    : a.getAttribute("data-anker") === "assistent.praezisierung" ? "praezisierung" : "refus";
  const bloecke = {};
  for (const b of a.querySelectorAll('[data-anker="assistent.block"]')) {
    const id = b.getAttribute("data-block") || "?";
    const z = b.querySelector(".ja-zahl");
    bloecke[id] = {
      zahl: z ? n(z.innerText) : null,
      karten: [...b.querySelectorAll(".ja-karte")].map((k) => ({
        name: n((k.querySelector(".ja-name") || {}).innerText),
        pastille: n((k.querySelector(".ja-pille") || {}).innerText) || null,
        zeile: n((k.querySelector(".ja-karte-z") || {}).innerText) || null,
      })),
      namen: [...b.querySelectorAll(".ja-nam")].map((x) => n(x.innerText)),
    };
  }
  return {
    art,
    kopf: n((a.querySelector(".ja-kopf") || {}).innerText) || null,
    bloecke,
    grenzen: [...a.querySelectorAll('[data-anker="assistent.grenze"]')].map((x) => n(x.innerText)),
    rueckfrage: n((a.querySelector('[data-anker="assistent.rueckfrage"] .ja-rueck-t') || {}).innerText) || null,
    text: n(a.innerText).slice(0, 600),
  };
});

/** --- KRAFTSTOFF-LEITSTAND : les cinq vues, et leur texte.
 *  Producteur : src/modules/kraftstoff/… — les onglets se cliquent par
 *  PRÉFIXE de libellé, le badge de compte s'ajoutant au libellé
 *  (« ⛽ Anfragen32 »). Même lecture que `vt2609-kraftstoff-oracle`. */
export async function kraftstoffAnsichten(page, o, prefixes = ["🧾 Belege", "🛠 Zuordnung", "Σ Bericht", "↩ Rückzahlungen", "⛽ Anfragen"]) {
  const vues = {};
  for (const pref of prefixes) {
    const ok = await page.evaluate((p) => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim().startsWith(p));
      if (b) { b.click(); return true; }
      return false;
    }, pref);
    await o.attendre(1300);
    const t = await page.evaluate(() => {
      const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
      return (c.innerText || "").replace(/\s+/g, " ");
    });
    vues[pref] = { geklickt: ok, texte: t };
  }
  return vues;
}

/** La somme des Belege lus dans l'onglet « Belege & Konten », Beleg par Beleg
 *  (le Leitstand ne porte PAS cette somme : règle de lecture héritée du
 *  cahier, « la somme des Belege n'est pas au Leitstand »). */
export function belegeSumme(texte) {
  const lus = [...String(texte || "").matchAll(/Beleg: ([0-9.]+,[0-9]{2}) €/g)]
    .map((m) => Number(m[1].split(".").join("").replace(",", ".")));
  return { n: lus.length, summe: Math.round(lus.reduce((s, v) => s + v, 0) * 100) / 100, lus };
}

/** Une lecture, prête pour `gleichUeberall` : le texte brut et son nombre. */
export const lesung = (schirm, anker, roh) => ({ schirm, anker, roh: roh == null ? null : String(roh), wert: zahl(roh) });
/** La même, pour une valeur déjà en nombre (un compte, des minutes). */
export const lesungZahl = (schirm, anker, wert) => ({ schirm, anker, roh: wert == null ? null : String(wert), wert });

export { zahl, norm };

/** --- LE SÉLECTEUR DE SEMAINE DU PLAN. Producteur : src/legacy/App.jsx — le
 *  `select` de `.wp`, dont les options portent le libellé « 23.11-29.11.26 ».
 *  La semaine choisie est celle que TOUS les écrans montés sur `week`
 *  reçoivent, la Zeiterfassung de « Durchführung » comprise. Même lecture que
 *  `vt2609-vier-schirme`, désormais ici une seule fois. */
export const wocheWaehlen = (page, libelle) => page.evaluate((w) => {
  const sel = document.querySelector(".wp select")
    || [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => op.textContent.includes(w)));
  if (!sel) return { ok: false, grund: "sélecteur de semaine introuvable" };
  const op = [...sel.options].find((x) => x.textContent.includes(w));
  if (!op) return { ok: false, grund: "semaine absente du sélecteur",
    options: [...sel.options].map((x) => x.textContent).slice(0, 10) };
  const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  set.call(sel, op.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, libelle: op.textContent };
}, libelle);

/** Ouvre un volet par son ancre (`df-volet-zeit`, `lm-volet-zeit`, …).
 *  Rend `{ da, zu, geklickt }` : une ancre absente n'est pas un clic manqué,
 *  c'est un volet qui n'existe pas, et les deux se disent autrement. */
export const voletOeffnen = (page, anker) => page.evaluate((a) => {
  const b = document.querySelector(`[data-anker="${a}"]`);
  if (!b) return { da: false, zu: false, geklickt: false };
  if (b.disabled) return { da: true, zu: true, geklickt: false };
  b.click();
  return { da: true, zu: false, geklickt: true };
}, anker);
