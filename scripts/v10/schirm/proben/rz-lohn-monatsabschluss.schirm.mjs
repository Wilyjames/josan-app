// ============================================================
//  VT2609 · RECETTE — LE MONATSABSCHLUSS DE SEPTEMBRE, SOUS LE LOHN.
//
//  Geste libre « 2026-10-04|lohn|0 » (Drehbuch, cahier §AV « Monatsabschluss
//  transversal »). La phrase nomme dix faits ; cette recette en porte sept,
//  en TROIS phases jouées par trois lancements séparés (params.phase), pour
//  que l'orchestrateur prenne un instantané du sol entre la clôture et les
//  corrections tentées, puis après elles :
//
//   « schliessen » — fermer septembre : le Lohn-Monat (MonatsAbschluss.jsx,
//                    mot SCHLIESSEN) ET le Büro-Monat (BueroTab.jsx, même
//                    mot). Deux clôtures parce que la maison tient deux paies
//                    (Wortlaut n°143, « Baustelle und Büro werden GETRENNT
//                    gerechnet ») : chacune a sa serrure, aucune n'entraîne
//                    l'autre (abschluss/repository.js l.128-142). La recette
//                    MESURE, entre les deux, ce que la clôture du Lohn seule
//                    fait à la carte Büro (rien : c'est la règle, pas un défaut).
//   « sperren »    — les corrections tentées côté Lohn : Büro (la carte de
//                    saisie et les boutons de ligne ont disparu : le refus par
//                    absence), Lohnabzug (« Abzug bestätigen » sur une retenue
//                    proposée de septembre → refus de kraftstoff#monatsTor),
//                    Ist (Präsenz-Kontrolle d'une Schicht de septembre → la
//                    boîte « Korrektur in einem abgeschlossenen Monat », puis
//                    le refus de korrekturPruefen : le Lohn n'est pas dans les
//                    profils qui changent une Schicht arrêtée). Chaque refus se
//                    relit : rien n'a bougé à l'écran.
//   « wieder »     — rouvrir le Lohn-Monat avec motif, rouvrir le Büro-Monat
//                    avec motif, corriger (les Büro-Stunden de M01 du 29.09 :
//                    08:00-12:00 → 08:00-12:30, motif obligatoire, puis
//                    revalider), recalcul (la ligne et la Summe du Büro
//                    relues), Nachweis (PDF sur la Vorlage, M01, septembre),
//                    DATEV (Lohn-Monat et Büro), Statistik (Wochenbilanz, la
//                    vue statistique du profil), refermer les deux mois.
//
//  Les portes Statistik Kosten et Rechnung Zeitraum se jouent sous le
//  Statistiker (rz-abschluss-sperre), Unterkunft sous le gestionnaire des
//  logements (rz-uk-monatssperre) ; Fuhrpark se constate au sol (voir
//  l'orchestrateur). Le registre reçoit UNE ligne pour le geste, composée de
//  toutes ces mesures (scripts/v10/kampagne/abschluss-eintragen.mjs).
//
//  LA CORRECTION EST CHOISIE POUR NE PAS TOUCHER L'ORACLE : l'oracle de la
//  campagne (orakel.mjs) ne lit pas les Büro-Stunden ; une demi-heure de
//  bureau en plus pour M01 change la paie Büro de septembre (c'est le but :
//  « corriger ; recalcul ; Nachweise ; DATEV »), jamais les montants que
//  l'oracle attend des Baustellen.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, klick, warten, texte, maName, schreibungenAbwarten, wartenAufText } from "./_vt2609-kampagne.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { freigabeFrageBeantworten } from "./_lohn-freigabe-frage.mjs";
import { anfangLohn, segment, zumLohnMonatSeptember, zumBueroSeptember, toastsAbwarten, toastsLesen, frageLesen, frageBeantworten, frageAbbrechen,
  abschlussLesen, bueroLesen, sektionKlick, sektionFeld, bisWahr, n } from "./_rz-abschluss-gemeinsam.mjs";

const GRUND_WIEDER = "VT2609 · Drehbuch 04.10 : Büro-Stunden M01 vom 29.09. korrigieren (08:00-12:00 → 08:00-12:30)";
const GRUND_KORREKTUR = "VT2609 · Drehbuch 04.10 : Korrektur nach Wiederöffnung — Feierabend 12:30 statt 12:00";
const GRUND_SPERRPROBE = "VT2609 · Sperrprobe Monatsabschluss (lohn) — darf nicht durchgehen";

// ------------------------------------------------------------ clôtures
async function lohnMonatSchliessen(page, o, marke) {
  const avant = await abschlussLesen(page);
  o.mesure(`${marke}:abschluss_vorher`, avant);
  if (!avant.da) return { ok: false, grund: "panneau MONATSABSCHLUSS absent (profil sans le domaine « abschluss » ?)", avant };
  if (avant.geschlossen) return { ok: true, schonZu: true, avant, nachher: avant };
  const clic = await sektionKlick(page, /MONATSABSCHLUSS/, /^🔒 (Monat schließen|Trotzdem schließen)$/);
  o.mesure(`${marke}:klick_schliessen`, clic);
  if (!clic.ok) return { ok: false, grund: `porte de clôture : ${clic.grund}`, avant };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure(`${marke}:frage`, frage);
  if (!frage.da) return { ok: false, grund: "la question « endgültig schließen? » ne s'est pas ouverte", avant };
  const antwort = await frageBeantworten(page, { wort: frage.wort || "SCHLIESSEN", okMuster: /Monat schließen/ });
  o.mesure(`${marke}:antwort`, antwort);
  if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question de clôture : ${antwort.grund}`, avant }; }
  const toast = await toastsAbwarten(page, /geschlossen/i, 20);
  o.mesure(`${marke}:toast`, toast);
  const zu = await bisWahr(() => abschlussLesen(page), (l) => l.da && l.geschlossen, 40);
  o.mesure(`${marke}:abschluss_nachher`, zu.lu);
  if (!zu.ok) return { ok: false, grund: `le panneau ne relit pas « Monat geschlossen » après la clôture — ${JSON.stringify(zu.lu && zu.lu.chip)} / ${JSON.stringify(zu.lu && zu.lu.boutons)}`, avant, toast };
  return { ok: true, avant, nachher: zu.lu, toast: toast.treffer };
}

async function bueroMonatSchliessen(page, o, marke) {
  const seg = await zumBueroSeptember(page, o);
  o.mesure(`${marke}:buero_weg`, seg);
  if (!seg.ok) return { ok: false, grund: seg.grund };
  const avant = (await bisWahr(() => bueroLesen(page), (l) => l.da, 20)).lu;
  o.mesure(`${marke}:buero_vorher`, avant);
  if (!avant || !avant.da) return { ok: false, grund: "section BÜRO-STUNDEN absente" };
  if (avant.chipGeschlossen || avant.karteGeschlossen) return { ok: true, schonZu: true, avant, nachher: avant };
  const clic = await sektionKlick(page, /BÜRO-STUNDEN/, /^🔒 Monat schließen$/);
  o.mesure(`${marke}:klick_buero_schliessen`, clic);
  if (!clic.ok) return { ok: false, grund: `porte Büro-Monat : ${clic.grund}`, avant };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure(`${marke}:buero_frage`, frage);
  if (!frage.da) return { ok: false, grund: "la question « Büro-Monat schließen? » ne s'est pas ouverte", avant };
  const antwort = await frageBeantworten(page, { wort: frage.wort || "SCHLIESSEN", okMuster: /Monat schließen/ });
  o.mesure(`${marke}:buero_antwort`, antwort);
  if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question Büro : ${antwort.grund}`, avant }; }
  const toast = await toastsAbwarten(page, /Monat geschlossen/i, 20);
  o.mesure(`${marke}:buero_toast`, toast);
  const zu = await bisWahr(() => bueroLesen(page), (l) => l.da && (l.chipGeschlossen || l.karteGeschlossen), 40);
  o.mesure(`${marke}:buero_nachher`, zu.lu);
  if (!zu.ok) return { ok: false, grund: "la section BÜRO-STUNDEN ne relit pas « Monat geschlossen »", avant, toast };
  return { ok: true, avant, nachher: zu.lu, toast: toast.treffer };
}

async function phaseSchliessen(page, o, g) {
  const weg = await zumLohnMonatSeptember(page, o);
  o.mesure("schliessen:weg", weg);
  if (!weg.ok) return gesteErgebnis(o, g, "BLOCKED", weg, weg.grund);
  const lohn = await lohnMonatSchliessen(page, o, "schliessen:lohn");
  if (!lohn.ok) return gesteErgebnis(o, g, "FAIL", lohn, lohn.grund);

  // Entre les deux clôtures : ce que la clôture du Lohn seule fait à la carte Büro (mesure, pas un geste).
  const wegB = await zumBueroSeptember(page, o);
  o.mesure("schliessen:buero_weg_zwischen", wegB);
  const bueroZwischen = (await bisWahr(() => bueroLesen(page), (l) => l.da, 20)).lu;
  o.mesure("schliessen:buero_nach_lohnabschluss", { karteErfassen: bueroZwischen && bueroZwischen.karteErfassen, chipGeschlossen: bueroZwischen && bueroZwischen.chipGeschlossen });

  const buero = await bueroMonatSchliessen(page, o, "schliessen:buero");
  if (!buero.ok) return gesteErgebnis(o, g, "FAIL", { lohn, buero }, buero.grund);
  await schreibungenAbwarten(page, 120);
  gesteErgebnis(o, g, "PASS", {
    lohn_monat: { schonZu: !!lohn.schonZu, chip_vorher: lohn.avant.chip, boutons_vorher: lohn.avant.boutons, photo: lohn.nachher.photo, toast: lohn.toast && lohn.toast.texte },
    buero_nach_lohnabschluss_karte_noch_da: !!(bueroZwischen && bueroZwischen.karteErfassen),
    buero_monat: { schonZu: !!buero.schonZu, toast: buero.toast && buero.toast.texte, chip: buero.nachher.chipGeschlossen || buero.nachher.karteGeschlossen },
  }, "");
}

// ------------------------------------------------------------ corrections tentées (côté Lohn)
async function sperreBuero(page, o) {
  const seg = await zumBueroSeptember(page, o);
  o.mesure("sperren:buero_weg", seg);
  if (!seg.ok) return { statut: "BLOCKED", grund: seg.grund };
  const lu = (await bisWahr(() => bueroLesen(page), (l) => l.da && l.zeilen.length > 0, 25)).lu;
  if (!lu || !lu.da) return { statut: "BLOCKED", grund: "section BÜRO-STUNDEN absente" };
  // 08.10.2026, audit du lot 5 : la date de la ligne s'écrit « 29.09.2026 »
  // (berlinDatum) ; le seul motif ISO ne trouvait AUCUNE ligne de septembre,
  // et « aucun bouton sur zéro ligne » rendait PASS sans avoir rien regardé.
  const zeilenSept = lu.zeilen.filter((z) => /^2026-09|^\d\d\.09\.2026/.test(z.tds[0]));
  if (!zeilenSept.length) return { statut: "BLOCKED", grund: `aucune ligne Büro de septembre lue dans la section (${lu.zeilen.length} ligne(s), dates : ${lu.zeilen.map((z) => z.tds[0]).slice(0, 6).join(", ")}) : le refus ne se prouve pas sur zéro ligne` };
  const knoepfeSept = zeilenSept.flatMap((z) => z.knoepfe);
  const verschlossen = (lu.chipGeschlossen || lu.karteGeschlossen) && !lu.karteErfassen && !knoepfeSept.some((k) => /Validieren|Korrigieren|Zurücknehmen|×/.test(k));
  return {
    statut: verschlossen ? "PASS" : "FAIL",
    grund: verschlossen ? "" : `la section Büro offre encore une porte sur septembre clos — carte de saisie : ${lu.karteErfassen}, boutons de ligne : ${JSON.stringify(knoepfeSept.slice(0, 8))}`,
    lu: { chipGeschlossen: lu.chipGeschlossen, karteErfassen: lu.karteErfassen, zeilen_september: zeilenSept.length, knoepfe_september: [...new Set(knoepfeSept)], boutons_section: lu.boutons.slice(0, 12) },
  };
}

// Les lignes de retenue sont des `.kf-saldozeile` (LohnabzuegeTab.jsx#AbzugZeile, comme rz-lohn-lohnabzug-bestaetigen).
const abzugZeilenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((x) => /KRAFTSTOFF-ABZÜGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const wurzel = sec || document;
  const zeilen = [...wurzel.querySelectorAll(".kf-saldozeile")].map((z) => ({
    text: n(z.innerText).slice(0, 220),
    nom: n((z.querySelector(".kf-saldozeile-n") || {}).innerText || ""),
    betrag: n((z.querySelector(".kf-bew-b") || {}).innerText || ""),
    chip: n((z.querySelector(".kf-chip") || {}).innerText || ""),
    knoepfe: [...z.querySelectorAll("button")].map((b) => n(b.innerText)),
  }));
  return { da: !!sec, zeilen, texte: sec ? n(sec.innerText).slice(0, 300) : null };
});

async function sperreLohnabzug(page, o) {
  const seg = await segment(page, "Abzüge");
  if (!seg) return { statut: "BLOCKED", grund: "segment « Abzüge » introuvable" };
  await wartenAufText(page, "KRAFTSTOFF-ABZÜGE", 20);
  const avant = await abzugZeilenLesen(page);
  o.mesure("sperren:abzug_vorher", avant);
  if (!avant.da) return { statut: "BLOCKED", grund: "section KRAFTSTOFF-ABZÜGE absente" };
  const ziel = avant.zeilen.find((z) => z.knoepfe.some((k) => /Abzug bestätigen/.test(k)));
  if (!ziel) return { statut: "BLOCKED", grund: "aucune retenue « vorgeschlagen » de septembre n'offre « Abzug bestätigen » (monde : toutes déjà confirmées)", lu: avant };
  const clic = await page.evaluate((zielText) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const z = [...document.querySelectorAll(".kf-saldozeile")].find((el) => n(el.innerText).slice(0, 220) === zielText);
    const b = z && [...z.querySelectorAll("button")].find((x) => /Abzug bestätigen/.test(n(x.innerText)));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, ziel.text);
  if (!clic) return { statut: "FAIL", grund: "le bouton « Abzug bestätigen » n'a pas pu être cliqué", lu: ziel };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure("sperren:abzug_frage", frage);
  let antwort = null;
  if (frage.da) {
    antwort = await frageBeantworten(page, { okMuster: /Abzug bestätigen/ });
    o.mesure("sperren:abzug_antwort", antwort);
    if (!antwort.ok) { await frageAbbrechen(page); return { statut: "FAIL", grund: `question « Abzug bestätigen » : ${antwort.grund}`, lu: { ziel, frage } }; }
  }
  const toast = await toastsAbwarten(page, /abgeschlossen|geschlossen/i, 12);
  o.mesure("sperren:abzug_toast", toast);
  await warten(1500);
  const nachher = await abzugZeilenLesen(page);
  const nochDa = nachher.da && nachher.zeilen.some((z) => z.text === ziel.text && z.knoepfe.some((k) => /Abzug bestätigen/.test(k)));
  const refus = toast.treffer && toast.treffer.typ === "err";
  return {
    statut: refus && nochDa ? "PASS" : "FAIL",
    grund: refus && nochDa ? "" : !refus ? `aucun toast de refus « abgeschlossen » (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})` : "le refus est apparu mais la ligne n'offre plus « Abzug bestätigen » (elle a changé)",
    lu: { zeile: ziel.text, refus: toast.treffer && toast.treffer.texte, zeile_unveraendert: nochDa },
  };
}

const praesenzLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".pkx-card")].map((c, i) => {
    const tag = n((c.querySelector(".pkx-h .pkx-tag") || {}).innerText);
    const status = n((c.querySelector(".pkx-h .wchip") || {}).innerText);
    const personen = [...c.querySelectorAll(".anw-btns")].map((bt, j) => {
      const zeile = bt.closest(".pkx-row, .pk-row, div");
      const on = n(((bt.querySelector("button.anw.on") || {}).innerText) || "");
      return { j, on, knoepfe: [...bt.querySelectorAll("button.anw")].map((b) => n(b.innerText)), zeile: zeile ? n(zeile.innerText).slice(0, 120) : "" };
    });
    return { i, tag, status, personen, aktionen: [...c.querySelectorAll(".pkx-actions button")].map((b) => n(b.innerText)) };
  });
});

async function sperreIst(page, o) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
  if (!nav.ok) return { statut: "BLOCKED", grund: `écran Durchführung inatteignable — ${nav.grund || nav.aktiv}` };
  await warten(2500);
  await wartenAufText(page, "PRÄSENZ-KONTROLLE", 20);
  const karten = await praesenzLesen(page);
  o.mesure("sperren:praesenz_karten", karten.map((k) => ({ tag: k.tag, status: k.status, personen: k.personen.length, verriegelt: k.personen.some((p) => p.knoepfe.some((b) => /🔒/.test(b))) })));
  const sept = karten.filter((k) => /(28|29|30)\.\s?09\.?\s?(20)?26|2026-09-(28|29|30)/.test(k.tag));
  if (!sept.length) return { statut: "BLOCKED", grund: `aucune carte Präsenz-Kontrolle d'un jour de septembre sur l'écran (cartes : ${karten.map((k) => k.tag).join(" | ") || "aucune"})` };
  // Mesuré le 11.09 (coup d'œil) : les lignes de septembre n'ont AUCUN état posé (`on` vide) — on vise donc
  // une personne dont le bouton « abwesend » porte le cadenas 🔒 (le mois est clos), quel que soit son état.
  const ziel = sept.map((k) => ({ k, p: k.personen.find((p) => !/abwesend/i.test(p.on) && p.knoepfe.some((b) => /abwesend/i.test(b) && /🔒/.test(b))) })).find((x) => x.p);
  if (!ziel) {
    const absent = sept.every((k) => k.personen.every((p) => !p.knoepfe.length));
    return {
      statut: absent ? "PASS" : "BLOCKED",
      grund: absent ? "" : "aucune ligne de septembre ne porte un bouton « abwesend » verrouillé 🔒 (le mois n'est pas lu comme clos ici, ou le contrôle est déjà arrêté)",
      lu: { refus_par_absence: absent, karten: sept.map((k) => ({ tag: k.tag, status: k.status, knoepfe: [...new Set(k.personen.flatMap((p) => p.knoepfe))] })) },
    };
  }
  const clic = await page.evaluate(({ i, j }) => {
    const c = [...document.querySelectorAll(".pkx-card")][i];
    const bt = c && [...c.querySelectorAll(".anw-btns")][j];
    const b = bt && [...bt.querySelectorAll("button.anw")].find((x) => /abwesend/i.test(x.innerText || ""));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, { i: ziel.k.i, j: ziel.p.j });
  if (!clic) return { statut: "FAIL", grund: "le bouton « abwesend 🔒 » n'a pas pu être cliqué" };
  await warten(700);
  const frage = await frageLesen(page);
  o.mesure("sperren:ist_frage", frage);
  if (!frage.da || !/abgeschlossenen Monat/i.test(frage.texte)) {
    if (frage.da) await frageAbbrechen(page);
    return { statut: "FAIL", grund: `la boîte « Korrektur in einem abgeschlossenen Monat » ne s'est pas ouverte (lu : ${JSON.stringify(frage.texte || null)})` };
  }
  const antwort = await frageBeantworten(page, { eingabe: GRUND_SPERRPROBE, okMuster: /Korrektur speichern/ });
  o.mesure("sperren:ist_antwort", antwort);
  if (!antwort.ok) { await frageAbbrechen(page); return { statut: "FAIL", grund: `question de correction : ${antwort.grund}` }; }
  const toast = await toastsAbwarten(page, /darf .*nicht ändern|nicht ändern|Grund ist Pflicht/i, 12);
  o.mesure("sperren:ist_toast", toast);
  await warten(1500);
  const nachher = await praesenzLesen(page);
  const p2 = nachher[ziel.k.i] && nachher[ziel.k.i].personen[ziel.p.j];
  const unveraendert = !!p2 && p2.on === ziel.p.on && !/abwesend/i.test(p2.on);
  const refus = !!toast.treffer && toast.treffer.typ === "err";
  return {
    statut: refus && unveraendert ? "PASS" : "FAIL",
    grund: refus && unveraendert ? "" : !refus ? `aucun toast de refus (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})` : "le refus est apparu mais la présence a changé à l'écran",
    lu: { karte: ziel.k.tag, person: ziel.p.zeile, frage: frage.texte.slice(0, 200), refus: toast.treffer && toast.treffer.texte, unveraendert },
  };
}

async function phaseSperren(page, o, g) {
  const weg = await zumLohnMonatSeptember(page, o);
  o.mesure("sperren:weg", weg);
  if (!weg.ok) return gesteErgebnis(o, g, "BLOCKED", weg, weg.grund);
  const zustand = await abschlussLesen(page);
  o.mesure("sperren:abschluss_zustand", zustand);
  if (!zustand.da || !zustand.geschlossen) return gesteErgebnis(o, g, "BLOCKED", zustand, "septembre n'est pas clos à l'instant du jeu — la phase « schliessen » doit passer d'abord");
  const buero = await sperreBuero(page, o); o.mesure("sperren:buero", buero);
  const abzug = await sperreLohnabzug(page, o); o.mesure("sperren:lohnabzug", abzug);
  const ist = await sperreIst(page, o); o.mesure("sperren:ist", ist);
  await schreibungenAbwarten(page, 120);
  const teile = { buero, lohnabzug: abzug, ist };
  const statut = Object.values(teile).some((t) => t.statut === "FAIL") ? "FAIL" : Object.values(teile).some((t) => t.statut === "BLOCKED") ? "BLOCKED" : "PASS";
  const grund = Object.entries(teile).filter(([, t]) => t.statut !== "PASS").map(([k, t]) => `${k} : ${t.statut} — ${t.grund}`).join(" · ");
  gesteErgebnis(o, g, statut, Object.fromEntries(Object.entries(teile).map(([k, t]) => [k, { statut: t.statut, lu: t.lu || null }])), grund);
}

// ------------------------------------------------------------ rouvrir, corriger, recalcul, Nachweis, DATEV, Statistik, refermer
async function lohnMonatOeffnen(page, o) {
  const avant = await abschlussLesen(page);
  if (!avant.da) return { ok: false, grund: "panneau MONATSABSCHLUSS absent" };
  if (!avant.geschlossen) return { ok: true, schonOffen: true, avant };
  const link = await sektionKlick(page, /MONATSABSCHLUSS/, /^Monat wieder öffnen$/);
  o.mesure("wieder:lohn_link", link);
  if (!link.ok) return { ok: false, grund: `« Monat wieder öffnen » : ${link.grund}` };
  await warten(500);
  const feld = await sektionFeld(page, /MONATSABSCHLUSS/, "Warum wird der Monat wieder geöffnet", GRUND_WIEDER);
  o.mesure("wieder:lohn_grund", feld);
  if (!feld.ok) return { ok: false, grund: `champ du motif : ${feld.grund}` };
  await warten(500);
  const oeffnen = await sektionKlick(page, /MONATSABSCHLUSS/, /^Öffnen$/);
  o.mesure("wieder:lohn_oeffnen", oeffnen);
  if (!oeffnen.ok) return { ok: false, grund: `bouton « Öffnen » : ${oeffnen.grund}` };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure("wieder:lohn_frage", frage);
  if (frage.da) {
    const antwort = await frageBeantworten(page, { okMuster: /^Öffnen$/ });
    o.mesure("wieder:lohn_antwort", antwort);
    if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question de réouverture : ${antwort.grund}` }; }
  }
  const toast = await toastsAbwarten(page, /wieder geöffnet/i, 20);
  o.mesure("wieder:lohn_toast", toast);
  const offen = await bisWahr(() => abschlussLesen(page), (l) => l.da && !l.geschlossen, 40);
  o.mesure("wieder:lohn_nachher", offen.lu);
  if (!offen.ok) return { ok: false, grund: "le panneau relit encore « geschlossen » après la réouverture" };
  return { ok: true, avant, nachher: offen.lu, toast: toast.treffer && toast.treffer.texte };
}

async function bueroMonatOeffnen(page, o) {
  const seg = await zumBueroSeptember(page, o);
  o.mesure("wieder:buero_weg", seg);
  if (!seg.ok) return { ok: false, grund: seg.grund };
  const avant = (await bisWahr(() => bueroLesen(page), (l) => l.da, 20)).lu;
  if (!avant || !avant.da) return { ok: false, grund: "section BÜRO-STUNDEN absente" };
  if (!(avant.chipGeschlossen || avant.karteGeschlossen)) return { ok: true, schonOffen: true, avant };
  const link = await sektionKlick(page, /BÜRO-STUNDEN/, /^Monat wieder öffnen$/);
  o.mesure("wieder:buero_link", link);
  if (!link.ok) return { ok: false, grund: `Büro « Monat wieder öffnen » : ${link.grund}` };
  await warten(500);
  const feld = await sektionFeld(page, /BÜRO-STUNDEN/, "Warum wird der Monat wieder geöffnet", GRUND_WIEDER);
  o.mesure("wieder:buero_grund", feld);
  if (!feld.ok) return { ok: false, grund: `Büro, champ du motif : ${feld.grund}` };
  await warten(500);
  const oeffnen = await sektionKlick(page, /BÜRO-STUNDEN/, /^Öffnen$/);
  o.mesure("wieder:buero_oeffnen", oeffnen);
  if (!oeffnen.ok) return { ok: false, grund: `Büro, bouton « Öffnen » : ${oeffnen.grund}` };
  await warten(600);
  const frage = await frageLesen(page);
  if (frage.da) { const a = await frageBeantworten(page, { okMuster: /^Öffnen$/ }); o.mesure("wieder:buero_antwort", a); }
  const toast = await toastsAbwarten(page, /wieder geöffnet/i, 20);
  o.mesure("wieder:buero_toast", toast);
  const offen = await bisWahr(() => bueroLesen(page), (l) => l.da && l.karteErfassen && !l.chipGeschlossen, 40);
  o.mesure("wieder:buero_nachher", offen.lu);
  if (!offen.ok) return { ok: false, grund: "la section Büro ne rend pas la carte « Büro-Tag erfassen » après la réouverture" };
  return { ok: true, avant, nachher: offen.lu, toast: toast.treffer && toast.treffer.texte };
}

// ------------------------------------------------------------ la Lohn-Freigabe de l'homme (mesuré le 11.09, 21 h 39 :
// « Der Lohn ist freigegeben (2026-09) — erst Freigabe zurücknehmen (mit Grund) » — la paie de M01 est freigegeben
// depuis le 02.10, et une Büro-Stunde ne se corrige pas sous une Freigabe : on la retire avec motif, on corrige,
// on la redonne. LohnBereich.jsx#freigabeZurueck / #freigeben, boutons de la rangée `tr.lm-row`.)
const lohnZeileLesen = (page, nom) => page.evaluate((nom) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("tr.lm-row")].find((r) => n((r.querySelector("td") || {}).innerText).startsWith(nom));
  if (!tr) return { da: false, zeilen: [...document.querySelectorAll("tr.lm-row")].length };
  return { da: true, tds: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)).slice(0, 8), knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)) };
}, nom);

const lohnZeileKlick = (page, nom, muster) => page.evaluate(({ nom, quelle, flags }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const re = new RegExp(quelle, flags);
  const tr = [...document.querySelectorAll("tr.lm-row")].find((r) => n((r.querySelector("td") || {}).innerText).startsWith(nom));
  const b = tr && [...tr.querySelectorAll("button")].find((x) => re.test(n(x.innerText)));
  if (!b) return { ok: false, grund: `bouton /${quelle}/ absent de la ligne` };
  if (b.disabled) return { ok: false, grund: `bouton « ${n(b.innerText)} » désactivé` };
  b.scrollIntoView({ block: "center" }); b.click(); return { ok: true, text: n(b.innerText) };
}, { nom, quelle: muster.source, flags: muster.flags });

async function freigabeZurueck(page, o, nom) {
  const weg = await zumLohnMonatSeptember(page, o);
  if (!weg.ok) return { ok: false, grund: weg.grund };
  const z = await bisWahr(() => lohnZeileLesen(page, nom), (l) => l.da, 30);
  o.mesure("wieder:freigabe_zeile_vorher", z.lu);
  if (!z.ok) return { ok: false, grund: `ligne Lohn-Monat de ${nom} absente (${JSON.stringify(z.lu)})` };
  if (z.lu.knoepfe.some((k) => /Lohn freigeben/.test(k))) return { ok: true, schonZurueck: true, zeile: z.lu };
  const clic = await lohnZeileKlick(page, nom, /Freigabe zurücknehmen/);
  o.mesure("wieder:freigabe_zurueck_klick", clic);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure("wieder:freigabe_zurueck_frage", frage);
  if (!frage.da) return { ok: false, grund: "la question « Lohn-Freigabe zurücknehmen » ne s'est pas ouverte" };
  const antwort = await frageBeantworten(page, { eingabe: GRUND_WIEDER, okMuster: /^Zurücknehmen$/ });
  o.mesure("wieder:freigabe_zurueck_antwort", antwort);
  if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question : ${antwort.grund}` }; }
  const toast = await toastsAbwarten(page, /zurückgenommen|fehlgeschlagen|Freigabe/i, 20);
  o.mesure("wieder:freigabe_zurueck_toast", toast);
  const nach = await bisWahr(() => lohnZeileLesen(page, nom), (l) => l.da && l.knoepfe.some((k) => /Lohn freigeben/.test(k)), 30);
  o.mesure("wieder:freigabe_zeile_nachher", nach.lu);
  if (!nach.ok) return { ok: false, grund: `la ligne de ${nom} n'offre pas « Lohn freigeben » après le retrait (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})` };
  return { ok: true, toast: toast.treffer && toast.treffer.texte, zeile: nach.lu };
}

async function freigeben(page, o, nom) {
  const weg = await zumLohnMonatSeptember(page, o);
  if (!weg.ok) return { ok: false, grund: weg.grund };
  const z = await bisWahr(() => lohnZeileLesen(page, nom), (l) => l.da, 30);
  if (!z.ok) return { ok: false, grund: `ligne Lohn-Monat de ${nom} absente` };
  if (z.lu.knoepfe.some((k) => /Freigabe zurücknehmen/.test(k))) return { ok: true, schonFrei: true, zeile: z.lu };
  const clic = await lohnZeileKlick(page, nom, /Lohn freigeben/);
  o.mesure("wieder:freigeben_klick", clic);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  await warten(600);
  const frage = await frageLesen(page);
  o.mesure("wieder:freigeben_frage", frage);
  if (frage.da) {
    const antwort = await frageBeantworten(page, { okMuster: /Lohn freigeben/ });
    o.mesure("wieder:freigeben_antwort", antwort);
    if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question : ${antwort.grund}` }; }
  }
  const toast = await toastsAbwarten(page, /freigegeben|fehlgeschlagen/i, 20);
  o.mesure("wieder:freigeben_toast", toast);
  const nach = await bisWahr(() => lohnZeileLesen(page, nom), (l) => l.da && l.knoepfe.some((k) => /Freigabe zurücknehmen/.test(k)), 30);
  o.mesure("wieder:freigeben_zeile_nachher", nach.lu);
  if (!nach.ok) return { ok: false, grund: `la ligne de ${nom} n'offre pas « Freigabe zurücknehmen » après la Freigabe (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})` };
  return { ok: true, toast: toast.treffer && toast.treffer.texte, zeile: nach.lu };
}

/** La ligne Büro de `datum` / `nom` (tds : Datum, Mitarbeiter, Std., Notiz, Erfasst von, Validiert).
 *  08.10.2026, audit du lot 5 : la colonne Datum s'écrit par `berlinDatum`
 *  (« 29.09.2026 », BueroTab.jsx, lib/dates.js), jamais en ISO. L'égalité
 *  avec « 2026-09-29 » ne tenait jamais : la ligne à corriger restait
 *  « introuvable ». On accepte les deux écritures. */
const datumDe = (iso) => { const [y, m, d] = String(iso || "").split("-"); return d ? `${d}.${m}.${y}` : String(iso || ""); };
const bueroZeile = (lu, datum, nom) => (lu && lu.zeilen || []).find((z) => (z.tds[0] === datum || z.tds[0] === datumDe(datum)) && z.tds[1] === nom) || null;

async function bueroKorrigieren(page, o, { datum, nom }) {
  const seg = await zumBueroSeptember(page, o);
  o.mesure("wieder:korrektur_weg", seg);
  if (!seg.ok) return { ok: false, grund: seg.grund };
  const vor = (await bisWahr(() => bueroLesen(page), (l) => l.da && !!bueroZeile(l, datum, nom), 25)).lu;
  const zeileVor = bueroZeile(vor, datum, nom);
  o.mesure("wieder:korrektur_zeile_vorher", { zeile: zeileVor, summe: vor && vor.summe });
  if (!zeileVor) return { ok: false, grund: `ligne Büro ${datum} / ${nom} introuvable` };
  if (!zeileVor.knoepfe.some((k) => /Korrigieren/.test(k))) return { ok: false, grund: `la ligne ${datum} / ${nom} n'offre pas « Korrigieren » (boutons : ${JSON.stringify(zeileVor.knoepfe)})` };
  const oeffnen = await page.evaluate(({ datum, de, nom }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...sec.querySelectorAll("tbody tr")].find((r) => { const tds = [...r.querySelectorAll("td")].map((td) => n(td.innerText)); return (tds[0] === datum || tds[0] === de) && tds[1] === nom; });
    const b = tr && [...tr.querySelectorAll("button")].find((x) => /Korrigieren/.test(n(x.innerText)));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, { datum, de: datumDe(datum), nom });
  if (!oeffnen) return { ok: false, grund: "« ✎ Korrigieren » n'a pas pu être cliqué" };
  await warten(700);
  // buero.js#bearbeiten préfère « oder Std. » quand il est renseigné (l.283) — et le formulaire le pré-remplit
  // avec l'ancienne valeur : mesuré le 11.09 (21 h 47), bis passait à 12:30 et les heures restaient à 4.
  // On pose donc les DEUX, cohérents : 08:00-12:30 = 4,5 h.
  // 08.10.2026, audit du lot 5 : UN CHAMP PAR APPEL, une pause entre deux.
  // Les champs de la carte écrivent `setKorrForm({ ...korrForm, x })` sur le
  // `korrForm` du DERNIER rendu (BueroTab.jsx) : posés dans le même bloc
  // synchrone, « oder Std. » réécrivait le formulaire d'avant et emportait
  // le « bis » posé une ligne plus haut (la faute que rz-lohn-buero décrit
  // dans son en-tête).
  const feldSetzen = (marque, wert) => page.evaluate(({ marque, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const karte = [...document.querySelectorAll(".uk-karte")].find((k) => /Büro-Stunden korrigieren/.test((k.querySelector(".uk-name") || {}).innerText || ""));
    if (!karte) return null;
    const direct = (el) => [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ");
    const lab = [...karte.querySelectorAll("label")].find((l) => n(direct(l)) === n(marque) || n(direct(l)).startsWith(n(marque)));
    const el = lab && lab.querySelector("input, textarea");
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, wert);
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert });
  const pose = { ok: true };
  pose.bis = await feldSetzen("bis", "12:30");
  if (pose.bis === null) { pose.ok = false; pose.grund = "carte « Büro-Stunden korrigieren » absente"; }
  else {
    await warten(500);
    pose.stunden = await feldSetzen("oder Std.", "4.5");
    await warten(500);
    pose.grund = await feldSetzen("Grund der Korrektur", GRUND_KORREKTUR);
    await warten(300);
    // Relecture : les deux valeurs doivent avoir survécu l'une à l'autre.
    pose.relu = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      const karte = [...document.querySelectorAll(".uk-karte")].find((k) => /Büro-Stunden korrigieren/.test((k.querySelector(".uk-name") || {}).innerText || ""));
      const direct = (el) => [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ");
      const wert = (m) => { const l = karte && [...karte.querySelectorAll("label")].find((x) => n(direct(x)) === m); const el = l && l.querySelector("input"); return el ? el.value : null; };
      return { bis: wert("bis"), stunden: wert("oder std.") };
    });
    if (!pose.relu || pose.relu.bis !== "12:30") pose.bis = false;
    if (!pose.relu || String(pose.relu.stunden) !== "4.5") pose.stunden = false;
  }
  o.mesure("wieder:korrektur_pose", pose);
  if (!pose.ok || !pose.bis || !pose.stunden || !pose.grund) return { ok: false, grund: `formulaire de correction : ${JSON.stringify(pose)}` };
  await warten(600);
  const speichern = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const karte = [...document.querySelectorAll(".uk-karte")].find((k) => /Büro-Stunden korrigieren/.test((k.querySelector(".uk-name") || {}).innerText || ""));
    const b = karte && [...karte.querySelectorAll("button")].find((x) => /Korrektur speichern/.test(n(x.innerText)));
    if (!b) return { ok: false, grund: "bouton « Korrektur speichern » absent" };
    if (b.disabled) return { ok: false, grund: "« Korrektur speichern » désactivé (motif non pris ?)" };
    b.click(); return { ok: true };
  });
  o.mesure("wieder:korrektur_speichern", speichern);
  if (!speichern.ok) return { ok: false, grund: speichern.grund };
  const toast = await toastsAbwarten(page, /korrigiert|abgeschlossen|geschlossen/i, 15);
  o.mesure("wieder:korrektur_toast", toast);
  const nach = await bisWahr(() => bueroLesen(page), (l) => { const z = bueroZeile(l, datum, nom); return !!z && z.tds[2] !== zeileVor.tds[2]; }, 40);
  const zeileNach = bueroZeile(nach.lu, datum, nom);
  o.mesure("wieder:korrektur_zeile_nachher", { zeile: zeileNach, summe: nach.lu && nach.lu.summe });
  if (!nach.ok) return { ok: false, grund: `les heures de la ligne n'ont pas changé (avant ${zeileVor.tds[2]}, après ${zeileNach && zeileNach.tds[2]}) — toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))}` };
  // Revalider : « seules les heures VALIDÉES font foi » (BueroTab).
  let valide = zeileNach.valide;
  if (!valide && zeileNach.knoepfe.some((k) => /^Validieren$/.test(k))) {
    await page.evaluate(({ datum, de, nom }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const tr = [...sec.querySelectorAll("tbody tr")].find((r) => { const tds = [...r.querySelectorAll("td")].map((td) => n(td.innerText)); return (tds[0] === datum || tds[0] === de) && tds[1] === nom; });
      const b = tr && [...tr.querySelectorAll("button")].find((x) => /^Validieren$/.test(n(x.innerText)));
      if (b) b.click();
    }, { datum, de: datumDe(datum), nom });
    const v = await bisWahr(() => bueroLesen(page), (l) => { const z = bueroZeile(l, datum, nom); return !!z && z.valide; }, 30);
    valide = v.ok;
    o.mesure("wieder:korrektur_validiert", { valide, zeile: bueroZeile(v.lu, datum, nom) });
  }
  const fin = await bueroLesen(page);
  return { ok: true, vorher: { zeile: zeileVor.tds, summe: vor.summe }, nachher: { zeile: bueroZeile(fin, datum, nom) && bueroZeile(fin, datum, nom).tds, summe: fin.summe, valide }, toast: toast.treffer && toast.treffer.texte };
}

async function nachweisPdf(page, o, { nom }) {
  const seg = await segment(page, "Nachweis");
  if (!seg) return { ok: false, grund: "segment « Nachweis » introuvable" };
  await warten(1200);
  // 08.10.2026, audit du lot 5 : les deux listes du Nachweis (Mitarbeiter,
  // Monat) sont des JosanWahl (NachweisTab.jsx, clause 459) et non plus des
  // `select.inp` : la lecture native rendait « Mitarbeiter absent du choix ».
  // On les pilote par leur bouton (`.jw-knopf`, le premier = Mitarbeiter, le
  // second = Monat, dans la rangée qui porte « AZK Vormonat »), et l'ancienne
  // voie native reste servie si un <select> revient.
  const jwKnoepfe = () => page.evaluate(() => {
    const lab = [...document.querySelectorAll(".kf-lt-akt label")].find((l) => /AZK Vormonat/.test(l.textContent || ""));
    const reihe = lab && lab.closest(".kf-lt-akt");
    return reihe ? [...reihe.querySelectorAll(".jw-knopf")].length : 0;
  });
  const jwWaehlen = async (idx, ziel) => {
    const auf = await page.evaluate((idx) => {
      const lab = [...document.querySelectorAll(".kf-lt-akt label")].find((l) => /AZK Vormonat/.test(l.textContent || ""));
      const k = lab && [...lab.closest(".kf-lt-akt").querySelectorAll(".jw-knopf")][idx];
      if (!k) return false;
      if (k.getAttribute("aria-expanded") !== "true") k.click();
      return true;
    }, idx);
    if (!auf) return false;
    await warten(350);
    const r = await page.evaluate((ziel) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => n((x.querySelector(".jw-zeile-t") || x).textContent) === ziel);
      if (!z || z.disabled) return false;
      z.click(); return true;
    }, ziel);
    if (!r) await page.keyboard.press("Escape").catch(() => null);
    return r;
  };
  if (await jwKnoepfe() >= 2) {
    const ma = await jwWaehlen(0, nom);
    await warten(1200);
    const septLabel = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" }).format(new Date(Date.UTC(2026, 8, 1)));
    const mon = ma ? await jwWaehlen(1, septLabel) : false;
    o.mesure("wieder:nachweis_wahl", { ma, monat: mon, liste: "JosanWahl" });
    if (!ma) return { ok: false, grund: `Mitarbeiter « ${nom} » absent du choix du Nachweis (JosanWahl)` };
    if (!mon) return { ok: false, grund: `mois « ${septLabel} » absent du choix du Nachweis (JosanWahl)` };
    await warten(1500);
  }
  const wahl = (await jwKnoepfe()) >= 2 ? { ma: true, monat: true, jw: true } : await page.evaluate(({ nom }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setzen = (sel, wert) => {
      const opt = [...sel.options].find((x) => x.value === wert || n(x.text) === n(wert));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true })); return true;
    };
    const selects = [...document.querySelectorAll("select.inp")];
    const ma = selects.find((s) => [...s.options].some((x) => n(x.text) === n(nom)));
    const mon = selects.find((s) => [...s.options].some((x) => x.value === "2026-09"));
    return { ma: ma ? setzen(ma, nom) : false, monat: mon ? setzen(mon, "2026-09") : false, selects: selects.length };
  }, { nom });
  o.mesure("wieder:nachweis_wahl", wahl);
  if (!wahl.ma) return { ok: false, grund: `Mitarbeiter « ${nom} » absent du choix du Nachweis`, wahl };
  await warten(1500);
  if (wahl.monat === false) {
    // Le mois se choisit parfois APRÈS le Mitarbeiter (la liste des mois dépend de lui).
    const nochmal = await page.evaluate(() => {
      const mon = [...document.querySelectorAll("select.inp")].find((s) => [...s.options].some((x) => x.value === "2026-09"));
      if (!mon) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(mon, "2026-09"); mon.dispatchEvent(new Event("change", { bubbles: true })); return true;
    });
    o.mesure("wieder:nachweis_monat_nochmal", nochmal);
    await warten(1500);
  }
  const bereich = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.anw")].find((x) => /Büro/.test(x.innerText || ""));
    if (!b) return null;
    b.click(); return (b.innerText || "").trim();
  });
  o.mesure("wieder:nachweis_bereich", bereich);
  await warten(1200);
  const clic = await klick(page, "PDF (Vorlage)", { tag: "button" });
  o.mesure("wieder:nachweis_klick", clic);
  if (!clic) return { ok: false, grund: "bouton « ⬇ PDF (Vorlage) » absent (Nachweis non rendu pour ce Mitarbeiter / ce mois ?)" };
  const toast = await toastsAbwarten(page, /PDF erzeugt|fehlgeschlagen/i, 25);
  o.mesure("wieder:nachweis_toast", toast);
  const ok = !!toast.treffer && /PDF erzeugt/i.test(toast.treffer.texte);
  return { ok, grund: ok ? "" : `pas de toast « PDF erzeugt ✓ » (toasts : ${JSON.stringify(toast.alle.map((t) => t.texte))})`, toast: toast.treffer && toast.treffer.texte, bereich };
}

async function datevExporte(page, o) {
  const seg = await segment(page, "Lohn-Monat");
  if (!seg) return { ok: false, grund: "segment « Lohn-Monat » introuvable" };
  await warten(1200);
  const k1 = await sektionKlick(page, /LOHN-MONAT — AUTOMATISCH/, /^DATEV$/);
  o.mesure("wieder:datev_klick", k1);
  if (!k1.ok) return { ok: false, grund: `bouton DATEV (Lohn-Monat) : ${k1.grund}` };
  const f1 = await freigabeFrageBeantworten(page);
  o.mesure("wieder:datev_frage", f1);
  const t1 = await toastsAbwarten(page, /DATEV-Export erstellt|Ersetzt die|DATEV/i, 20);
  o.mesure("wieder:datev_toast", t1);
  const seg2 = await zumBueroSeptember(page, o);
  o.mesure("wieder:datev_buero_weg", seg2);
  const k2 = seg2.ok ? await sektionKlick(page, /BÜRO-STUNDEN/, /DATEV \(Büro\)/) : { ok: false, grund: seg2.grund };
  o.mesure("wieder:datev_buero_klick", k2);
  let t2 = { alle: [], treffer: null };
  if (k2.ok) {
    const f2 = await freigabeFrageBeantworten(page);
    o.mesure("wieder:datev_buero_frage", f2);
    t2 = await toastsAbwarten(page, /DATEV-Export Büro erzeugt|Keine validierten Bürostunden|Ersetzt die|DATEV/i, 20);
    o.mesure("wieder:datev_buero_toast", t2);
  }
  const ok1 = !!t1.treffer && !/err/.test(t1.treffer.typ);
  const ok2 = k2.ok && !!t2.treffer && !/err/.test(t2.treffer.typ);
  return { ok: ok1 && ok2, grund: ok1 && ok2 ? "" : `DATEV Lohn-Monat : ${ok1 ? "ok" : JSON.stringify(t1.alle.map((t) => t.texte))} · DATEV Büro : ${ok2 ? "ok" : (k2.grund || JSON.stringify(t2.alle.map((t) => t.texte)))}`, lohn: t1.treffer && t1.treffer.texte, buero: t2.treffer && t2.treffer.texte };
}

async function statistikLesen(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Wochenbilanz");
  if (!nav.ok) return { ok: false, grund: `Wochenbilanz inatteignable — ${nav.grund || nav.aktiv}` };
  await warten(2500);
  // Le contenu de l'écran, pas le menu latéral (qui porte déjà le mot « Wochenbilanz »).
  const t = await page.evaluate(() => {
    const c = document.querySelector(".content") || document.querySelector(".main") || document.querySelector("main") || document.body;
    return (c.innerText || "").replace(/\s+/g, " ").trim();
  });
  const auszug = t.slice(0, 700);
  o.mesure("wieder:statistik_auszug", auszug);
  return { ok: /Bilanz|BILANZ|Woche|WOCHE|€/i.test(t) && t.length > 80, auszug: auszug.slice(0, 300) };
}

async function phaseWieder(page, o, g) {
  const weg = await zumLohnMonatSeptember(page, o);
  o.mesure("wieder:weg", weg);
  if (!weg.ok) return gesteErgebnis(o, g, "BLOCKED", weg, weg.grund);
  const nom = maName("m01");
  const lu = {};

  const oeffnen = await lohnMonatOeffnen(page, o);
  lu.wieder_oeffnen_lohn = { ok: oeffnen.ok, schonOffen: !!oeffnen.schonOffen, toast: oeffnen.toast || null, verlauf: oeffnen.nachher && oeffnen.nachher.verlaufZeile };
  if (!oeffnen.ok) return gesteErgebnis(o, g, "FAIL", lu, `rouvrir le Lohn-Monat : ${oeffnen.grund}`);

  const bOeffnen = await bueroMonatOeffnen(page, o);
  lu.wieder_oeffnen_buero = { ok: bOeffnen.ok, schonOffen: !!bOeffnen.schonOffen, toast: bOeffnen.toast || null };
  if (!bOeffnen.ok) return gesteErgebnis(o, g, "FAIL", lu, `rouvrir le Büro-Monat : ${bOeffnen.grund}`);

  // La paie de l'homme est freigegeben (02.10) : la correction passe par le retrait de la Freigabe, avec motif.
  const fz = await freigabeZurueck(page, o, nom);
  lu.freigabe_zurueck = { ok: fz.ok, schonZurueck: !!fz.schonZurueck, toast: fz.toast || null, grund: fz.grund || "" };
  if (!fz.ok) return gesteErgebnis(o, g, "FAIL", lu, `retirer la Lohn-Freigabe de ${nom} : ${fz.grund}`);

  const korr = await bueroKorrigieren(page, o, { datum: "2026-09-29", nom });
  lu.korrektur = korr.ok ? { vorher: korr.vorher, nachher: korr.nachher, toast: korr.toast } : { grund: korr.grund };
  if (!korr.ok) return gesteErgebnis(o, g, "FAIL", lu, `corriger : ${korr.grund}`);
  lu.recalcul = { std_vorher: korr.vorher.zeile[2], std_nachher: korr.nachher.zeile && korr.nachher.zeile[2], summe_vorher: korr.vorher.summe, summe_nachher: korr.nachher.summe };

  // La Freigabe est redonnée : le DATEV ne sort que les lignes freigegeben, et le monde retrouve son état.
  const fg = await freigeben(page, o, nom);
  lu.freigabe = { ok: fg.ok, schonFrei: !!fg.schonFrei, toast: fg.toast || null, grund: fg.grund || "" };
  if (!fg.ok) return gesteErgebnis(o, g, "FAIL", lu, `redonner la Lohn-Freigabe de ${nom} : ${fg.grund}`);

  const nw = await nachweisPdf(page, o, { nom });
  lu.nachweis = { ok: nw.ok, toast: nw.toast || null, bereich: nw.bereich || null };
  if (!nw.ok) return gesteErgebnis(o, g, "FAIL", lu, `Nachweis : ${nw.grund}`);

  const dv = await datevExporte(page, o);
  lu.datev = { ok: dv.ok, lohn: dv.lohn || null, buero: dv.buero || null };
  if (!dv.ok) return gesteErgebnis(o, g, "FAIL", lu, `DATEV : ${dv.grund}`);

  const st = await statistikLesen(page, o);
  lu.statistik = st;
  if (!st.ok) return gesteErgebnis(o, g, "FAIL", lu, `Statistik : ${st.grund || "la Wochenbilanz ne se lit pas"}`);

  const weg2 = await zumLohnMonatSeptember(page, o);
  if (!weg2.ok) return gesteErgebnis(o, g, "FAIL", lu, `retour à septembre : ${weg2.grund}`);
  const zu = await lohnMonatSchliessen(page, o, "wieder:refermer_lohn");
  lu.refermer_lohn = { ok: zu.ok, photo: zu.nachher && zu.nachher.photo, toast: zu.toast && zu.toast.texte };
  if (!zu.ok) return gesteErgebnis(o, g, "FAIL", lu, `refermer le Lohn-Monat : ${zu.grund}`);
  const bZu = await bueroMonatSchliessen(page, o, "wieder:refermer_buero");
  lu.refermer_buero = { ok: bZu.ok, toast: bZu.toast && bZu.toast.texte };
  if (!bZu.ok) return gesteErgebnis(o, g, "FAIL", lu, `refermer le Büro-Monat : ${bZu.grund}`);
  await schreibungenAbwarten(page, 120);
  gesteErgebnis(o, g, "PASS", lu, "");
}

export const probe = {
  nom: "rz-lohn-monatsabschluss",
  braucht: "sitzung",
  origine: "VT2609 · geste frei 2026-10-04|lohn|0 (Monatsabschluss septembre, cahier §AV) — MonatsAbschluss.jsx, BueroTab.jsx, LohnabzuegeTab.jsx, PraesenzKontrolle.jsx, NachweisTab.jsx",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!(await anfangLohn(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session lohn absente"); return; }
    for (const g of gesten) {
      const phase = (g.params && g.params.phase) || "schliessen";
      try {
        await uhrSetzen(page, berlin(g.tag, (g.params && g.params.uhr) || "10:00"));
        if (phase === "schliessen") await phaseSchliessen(page, o, g);
        else if (phase === "sperren") await phaseSperren(page, o, g);
        else if (phase === "wieder") await phaseWieder(page, o, g);
        else gesteErgebnis(o, g, "BLOCKED", null, `phase « ${phase} » inconnue de la recette`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
