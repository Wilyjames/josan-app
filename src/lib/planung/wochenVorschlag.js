// ============================================================
//  P2 · 01.10.2026 — LE PLANUNGSASSISTENT PROPOSE UN PLAN, PAS UNE LISTE.
//  (Wortlaut 332 et Wortlaut 333 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md,
//   sections 3 à 6, lots B, C et D.)
//
//  CE QUE CE FICHIER EST : PUR. Ni React, ni magasin, ni réseau. Il reçoit la
//  semaine et le contexte que l'hôte passe déjà à son Planungsassistent, et
//  rend deux choses :
//   · `zuTun`           — ce que la semaine demande : les postes ouverts, et
//                         les affectations que la porte refuserait AUJOURD'HUI
//                         (congé, formation, pièce échue), avec son motif ;
//   · `wochenVorschlag` — un BROUILLON : pour chaque poste ouvert, la personne
//                         proposée, pourquoi elle, qui vient après, et pourquoi
//                         un poste reste vide.
//
//  TROIS RÈGLES.
//   ① LA PORTE DÉCIDE SEULE. Les candidats viennent de `kandidatenBefund`,
//     donc de `tuerLage`, donc de `darfEingeplantWerden` : la même liste, le
//     même ordre et les mêmes refus que l'écran. Ce fichier ne desserre rien.
//   ② IL N'ÉCRIT RIEN. Le brouillon se pose sur une COPIE de la semaine, pour
//     qu'un homme proposé lundi de nuit ne soit pas proposé mardi matin. La
//     semaine reçue n'est jamais touchée ; c'est l'hôte qui écrit, après le
//     oui, par sa propre porte.
//   ③ RIEN N'EST INVENTÉ. Un poste sans candidat reste vide et dit pourquoi ;
//     une raison naît d'un fait lu (déclaration, titre, repos mesuré), jamais
//     d'une phrase rassurante. Un repos qui ne se mesure pas ne se dit pas
//     « eingehalten ».
// ============================================================
import { amStueck, PAUSE } from "./inRuhe.js";
import { kandidatenBefund, qualifikationFuer } from "../planungsAssistent.js";
import { darfEingeplantWerden, sperrText, personDerZelle } from "../../modules/einsatzsteuerung/logic.js"; import { sichereGruende } from "../../modules/verwaltung/medizinUrteil.js";
import { ruheFuerAnfrage } from "../assistent/ruheAnfrage.js"; import { arbzgMessung } from "../arbzg.js"; import { weekEinsaetze } from "../woche.js";
import { dayDate, isoDay } from "../dates.js"; import { markenVon } from "../tagMarken.js";
import { clean, splitUhrzeit, namensSchluessel } from "../format.js";
import { maByName, netMinutes } from "../lohn.js"; import { schalterAn } from "../schalterKarte.js"; import { ARBZG_STRENG } from "../arbzgSchreiben.js";

const STORNIERT = "Storniert";

/** Combien de personnes suivantes le brouillon garde à portée de doigt. */
export const ALTERNATIVEN = 3;

/** Les jours d'un Kasten qui portent vraiment une Schicht. Exporte depuis
 *  BUGS-947 (S077-5) : `wochenLots.js` doit juger « ce jour porte-t-il une
 *  Schicht ? » avec la MEME regle que `offenePosten`, sinon il compte des
 *  postes que le brouillon n'a jamais regardes. */
export const tagAktiv = (b, d) => {
  const D = (b && b.days && b.days[d]) || {};
  if (clean(D.status) === STORNIERT) return false;
  return !!(clean(D.uhrzeit) || clean(D.kunde) || clean(D.anr) || (b.titles && clean(b.titles[d])) || markenVon(D).geplant);   // revue 11.11 (l-revue-d W1) : la marque « geplant » (jour activé ou dupliqué sans ses infos) est une Schicht pour le Wochenplan — elle l'est aussi pour l'assistant
};

/**
 *  LES POSTES OUVERTS : une ligne qui porte une FONCTION et aucun nom, sur un
 *  jour actif. Triés par jour, puis par Kasten, puis par ligne : c'est l'ordre
 *  dans lequel le brouillon se remplit.
 *
 *  @param tage  les jours à regarder (index 0…6) ; `null` = toute la semaine.
 *  @param kaesten les Kästen à regarder (index) ; `null` = tous. Wortlaut 455,
 *              lot F : « Tag vorschlagen », « diese Schicht vorschlagen » et
 *              « Woche vorschlagen für <Baustelle> » (concept §4.1, V5 §7.4.5)
 *              sont le même brouillon sur un périmètre plus petit.
 */
export function offenePosten(week, { tage = null, kaesten = null, ohneFunktion = false } = {}) {
  if (ohneFunktion) return [...offenePosten(week, { tage, kaesten }), ...schichtenOhneFunktion(week, { tage, kaesten })].sort((x, y) => (x.d - y.d) || (x.bi - y.bi));   // tri stable : l'ordre des lignes reste
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  const erlaubt = Array.isArray(tage) ? new Set(tage) : null;
  const nurKaesten = Array.isArray(kaesten) ? new Set(kaesten) : null;
  for (let d = 0; d < 7; d++) {
    if (erlaubt && !erlaubt.has(d)) continue;
    week.blocks.forEach((b, bi) => {
      if (!b || !tagAktiv(b, d)) return;
      if (nurKaesten && !nurKaesten.has(bi)) return;
      (b.pers || []).forEach((p, pi) => {
        const z = (p && p.perDay && p.perDay[d]) || {};
        if (!clean(z.funktion) || clean(z.gemeldet) || clean(z.abgerechnet)) return;
        const D = (b.days && b.days[d]) || {};
        const [von, bis] = splitUhrzeit(D.uhrzeit);
        out.push({
          bi, pi, d,
          datum: week.monday ? isoDay(dayDate(week.monday, d)) : null,
          funktion: clean(z.funktion),
          baustelle: clean((b.titles && b.titles[d]) || ""),
          adresse: clean(b.addr) || null,
          uhrzeit: clean(D.uhrzeit), von: von || "", bis: bis || "",
        });
      }); sollPostenAnhaengen(out, week, b, bi, d);   // L-REFUS-7 · F-BA02-01b : la Sollbesetzung compte aussi
    });
  }
  return out;
}

/**
 *  UNE SCHICHT SANS PERSONNE ET SANS FONCTION EST UN POSTE OUVERT (24.12.2026, ronde de la production).
 *  Un jour actif d'un Kasten où aucune ligne ne porte ni nom ni fonction, et où la Sollbesetzung ne demande rien :
 *  `offenePosten` ne la voyait pas (il lui faut une fonction), donc ni « Zu tun », ni Josan, ni « Der beste Plan ».
 *  Le brouillon ne peut pas la remplir (sans fonction, personne n'est jugé) : elle se dit « Funktion fehlt », avec
 *  la saisie. Même règle de jour actif (`tagAktiv`) et mêmes périmètres que `offenePosten`.
 *  → [{ bi, pi:-1000, d, datum, funktion:"", ohneFunktion:true, baustelle, adresse, uhrzeit, von, bis }]
 */
export function schichtenOhneFunktion(week, { tage = null, kaesten = null } = {}) {
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  const erlaubt = Array.isArray(tage) ? new Set(tage) : null, nurKaesten = Array.isArray(kaesten) ? new Set(kaesten) : null;
  for (let d = 0; d < 7; d++) {
    if (erlaubt && !erlaubt.has(d)) continue;
    week.blocks.forEach((b, bi) => {
      if (!b || !tagAktiv(b, d) || (nurKaesten && !nurKaesten.has(bi))) return;
      if ((b.pers || []).some((p) => { const z = (p && p.perDay && p.perDay[d]) || {}; return clean(z.funktion) || clean(z.gemeldet) || clean(z.abgerechnet); })) return;
      if (sollAbgleich(b, d).length) return;   // la Sollbesetzung dit déjà quelle fonction manque : ce sont des postes de `offenePosten`
      const D = (b.days && b.days[d]) || {}, [von, bis] = splitUhrzeit(D.uhrzeit);
      out.push({ bi, pi: -1000, d, datum: week.monday ? isoDay(dayDate(week.monday, d)) : null, funktion: "", ohneFunktion: true,
        baustelle: clean((b.titles && b.titles[d]) || ""), adresse: clean(b.addr) || null, uhrzeit: clean(D.uhrzeit), von: von || "", bis: bis || "" });
    });
  }
  return out;
}

/** La semaine COPIÉE jusqu'aux cellules : le brouillon s'y pose, l'original
 *  ne bouge pas. */
function kopie(week) {
  return { ...week, blocks: (week.blocks || []).map((b) => (b ? {
    ...b, pers: (b.pers || []).map((p) => (p ? { ...p, perDay: (p.perDay || []).map((z) => ({ ...(z || null) })) } : p)),
  } : b)) };
}

/** S6-PLANEN : à l'intérieur de l'ordre choisi, qui tient déjà passe devant qui reste à confirmer (ordre stable, sinon inchangé). */
function bereiteZuerst(l) {
  const rang = (x) => (zeitKnapp(x.fakten) ? 10 : 0) + (x.fakten.nachweis ? 3 : 0) + (x.fakten.machbar && x.fakten.machbar.nachrang ? 2 : x.fakten.machbar && x.fakten.machbar.stand === "zu_bestaetigen" ? 1 : 0);   // sans obstacle, puis le titre qui manque, puis le repos et les heures (COORD4, 23.12)
  l.sort((a, b) => rang(a) - rang(b));
}

/** Moins de 11 Std. de repos ou plus de 60 Std. dans la semaine : dit avant le oui, derrière les autres, jamais un refus (sauf réglage, `ARBZG_STRENG`). */
const zeitKnapp = (f) => f.ruheKurz != null || f.wocheVoll != null || !!(f.machbar && (f.machbar.gruende || []).some((g) => g.code === "RUHE" || g.code === "WOCHE"));

/** Pourquoi un poste reste vide. Des codes ; les phrases sont plus bas. */
export const OFFEN_GRUND = Object.freeze({
  NIEMAND_FREI: "niemand_frei",
  KEIN_NACHWEIS: "kein_nachweis",
  RUHE: "ruhe", WOCHE: "woche", MACHBAR: "machbar", SOLL_OHNE_ZEILE: "soll_ohne_zeile",   // L-REFUS-7 · F-BA02-01b ; 27.10.2026 : WOCHE — wer frei ist, käme über WOCHE_MAX_MINUTEN
});

/** Pourquoi un candidat a été passé. */
export const UEBERGANGEN = Object.freeze({ NACHWEIS: "nachweis", RUHE: "ruhe", WOCHE: "woche", MACHBAR: "machbar" });

/** Un titre qui manque ou n'est plus valable, quand l'app ne bloque pas pour autant : dit sur la carte, jamais un refus. */
const NACHWEIS_FEHLT = Object.freeze({ fehlt: "Kein Nachweis für diese Funktion erfasst, laut App nicht gesperrt", abgelaufen: "Nachweis für diese Funktion abgelaufen, laut App nicht gesperrt" });

/** Les FAITS d'une proposition : ce qui a été lu, pas ce qui a été pesé. */
function fakten(name, posten, ctx, ruhe) {
  const m = maByName((ctx && ctx.sd) || {}, name);
  const schein = qualifikationFuer(ctx ? ctx.qualis : null, name, posten.funktion,
    posten.datum ? new Date(`${posten.datum}T12:00:00`) : null, m && m.id);
  const gemeldet = ctx && typeof ctx.verfuegbar === "function" ? clean(ctx.verfuegbar(name)) : null;
  return {
    gemeldet: gemeldet === null ? null : gemeldet === "plus",   // null = non lu
    schein,                                                      // ja | unbekannt | ungelesen | …
    ruheMinuten: ruhe && ruhe.gemessen ? ruhe.minuten : undefined, // undefined = non mesuré
    ruheGemessen: !!(ruhe && ruhe.gemessen),
  };
}

/**
 *  LE BROUILLON DE LA SEMAINE.
 *
 *  @param week     la semaine affichée (jamais modifiée).
 *  @param ctxFuer  `(Date) => ctx` : le contexte du Planungsassistent de l'hôte.
 *  @param gewichte l'ordre des propositions en vigueur (ou `null`).
 *  @param tage     les jours à proposer ; `null` = toute la semaine.
 *  @param ausgeschlossen  des noms que l'APPELANT retire de la proposition
 *                     (lots E et F : la personne qu'on remplace, celle qu'on
 *                     retire pour « Was wäre wenn »). Ce n'est pas un refus de
 *                     la porte : ils ne sont ni proposés ni comptés parmi les
 *                     passés, et la porte, elle, n'est pas desserrée.
 *  @returns `{ gemessen, zeilen, zahl:{offen, vorgeschlagen, leer} }`, ou
 *           `{ gemessen:false, grund }` quand le plan ou le contexte manque.
 *  @param richter  S6-PLANEN (23.12.2026) : `(week) => séance | null`, le juge du
 *                     Planspiel (modules/planenSmart/planung/richter.js) : véhicule, trajet,
 *                     lit. Absent (clé éteinte) : le brouillon d'hier, au caractère près.
 *                     Présent mais sans état lu : `machbarGelesen: false`, dit à l'écran.
 */
export function wochenVorschlag(o = {}) { return amStueck(vorschlagLauf(o)); }
/** Le même brouillon, une étape par personne jugée (lib/planung/inRuhe.js). */
export function* vorschlagLauf({ week = null, ctxFuer = null, gewichte = null, tage = null, kaesten = null, ausgeschlossen = null, richter = null } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  if (typeof ctxFuer !== "function") return { gemessen: false, grund: "kontext_ungelesen" };
  const sim = kopie(week); let basis = weekEinsaetze(sim); const plus = new Map(); const vorherJe = new Map();   // 27.10.2026 : les Einsätze de la copie, lus une fois (puis Kasten par Kasten) ; les minutes que le brouillon a déjà posées ; la mesure du repos d'avant, par personne
  const aus = new Set(Array.isArray(ausgeschlossen) ? ausgeschlossen.map(clean).filter(Boolean) : []);
  const jeNachRegler = typeof richter === "function"; const zeilen = []; const R = typeof richter !== "function" ? null : richter.schritte ? yield* richter.schritte(week) : richter(week);
  for (const posten of offenePosten(sim, { tage, kaesten })) { if (posten.virtuell) { zeilen.push(sollZeile(posten)); continue; } if (R) yield PAUSE;   // L-REFUS-7 · F-BA02-01b : pas de ligne où poser un nom
    const dd = dayDate(week.monday, posten.d);
    const ctx = mitEntwurf(ctxFuer(dd), plus);
    const befund = kandidatenBefund(sim, posten.d, ctx, { funktion: posten.funktion, adresse: posten.adresse, gewichte });
    const fremd = new Set(befund.ohneFunktion || []);
    const passend = [];
    const uebergangen = []; let schichtHindernis = null;
    const kandidaten = aus.size ? befund.kandidaten.filter((n) => !aus.has(clean(n))) : befund.kandidaten;
    for (const name of kandidaten) {
      // 23.12.2026, ordre du Chef : la porte a déjà écarté qui est fermé par une
      // Sperre activée ; un papier échu ou absent recule dans le rang (n°409) et
      // se lit dans `fakten.schein`, il n'écarte plus. On ne PROPOSE pas qui n'a
      // ni titre ni cette fonction ; il reste dans la liste de l'écran.
      // Règle du Chef (18.12., une seule partout le 23.12.) : proposé sauf si l'app, avec ses réglages, le dit gesperrt (la porte l'a déjà
      // écarté). Avec le juge (clé AN), un titre qui manque se DIT (`fakten.nachweis`) ; sans lui, seul qui n'a ni titre ni fonction reste dehors.
      if (!jeNachRegler && fremd.has(name)) { uebergangen.push({ name, grund: UEBERGANGEN.NACHWEIS }); continue; } const woche = wochenLast(ctx, name, posten, dd); if (woche != null && !jeNachRegler) { uebergangen.push({ name, grund: UEBERGANGEN.WOCHE, minuten: woche }); continue; }
      const ruhe = posten.von && posten.bis
        ? ruheFuerAnfrage(sim, posten.d, { name, von: posten.von, bis: posten.bis, funktion: posten.funktion, ort: posten.baustelle }, { einsaetze: basis, vorher: vorherFuer(vorherJe, sim, name, ctx, basis), vorwoche: (ctx && ctx.vorwoche) || null })
        : null;
      if (ruhe && ruhe.verstoss && (!jeNachRegler || !(ruhe.minuten > 0) || schalterAn(ARBZG_STRENG))) { uebergangen.push({ name, grund: UEBERGANGEN.RUHE, minuten: ruhe.minuten }); continue; }
      let urteil = null;
      if (R) {   // la règle du Planspiel : une option impossible ne se propose pas
        yield name;
        urteil = R.pruefen(posten, name);
        if (urteil.stand === "nicht_moeglich") {
          if (urteil.schichtweit) { schichtHindernis = urteil; break; }   // aucune personne n'y changerait rien
          uebergangen.push({ name, grund: UEBERGANGEN.MACHBAR, hindernis: urteil.hindernis, text: urteil.gruende[0].text, km: urteil.km }); continue;
        }
      }
      const fk = fakten(name, posten, ctx, ruhe);
      passend.push({ name, fakten: { ...fk, ...(jeNachRegler && NACHWEIS_FEHLT[fk.schein] ? { nachweis: fk.schein } : {}), ...(jeNachRegler && ruhe && ruhe.verstoss ? { ruheKurz: ruhe.minuten } : {}), ...(jeNachRegler && woche != null ? { wocheVoll: woche + (netMinutes(posten.von, posten.bis, dd) || 0) } : {}), ...(urteil ? { machbar: urteil } : {}) } });
      if (passend.filter((x) => !(x.fakten.machbar && x.fakten.machbar.nachrang) && !zeitKnapp(x.fakten)).length > ALTERNATIVEN) break;   // S6 : une personne sans lit enregistré ne prend pas la place d'une autre qui n'en a pas besoin
    }
    if (R && !schichtHindernis) bereiteZuerst(passend);
    const erste = schichtHindernis ? null : passend[0] || null;
    let offenGrund = null;
    if (schichtHindernis || (!erste && uebergangen.some((u) => u.grund === UEBERGANGEN.MACHBAR))) offenGrund = OFFEN_GRUND.MACHBAR;
    else if (!erste) {
      offenGrund = !kandidaten.length ? OFFEN_GRUND.NIEMAND_FREI
        : uebergangen.every((u) => u.grund === UEBERGANGEN.NACHWEIS) ? OFFEN_GRUND.KEIN_NACHWEIS
          : uebergangen.every((u) => u.grund === UEBERGANGEN.WOCHE) ? OFFEN_GRUND.WOCHE : OFFEN_GRUND.RUHE;
    } else {
      // Le brouillon se pose sur la COPIE : le poste suivant voit cet homme pris.
      const zelle = sim.blocks[posten.bi].pers[posten.pi].perDay[posten.d];
      zelle.gemeldet = erste.name;
      const m = maByName((ctx && ctx.sd) || {}, erste.name);
      if (R) R.setzen(posten, erste.name, erste.fakten.machbar);
      if (m && m.id) zelle.maId = m.id; basis = nachSetzen(sim, basis, posten, erste.name, plus, vorherJe);
    }
    zeilen.push({
      ...posten,
      vorschlag: erste ? erste.name : null,
      fakten: erste ? erste.fakten : null,
      alternativen: schichtHindernis ? [] : passend.slice(1, 1 + ALTERNATIVEN),
      uebergangen, ...(schichtHindernis ? { hindernis: { art: schichtHindernis.hindernis, text: schichtHindernis.gruende[0].text } } : {}),
      gesperrt: befund.gesperrt ? befund.gesperrt.anzahl : 0,
      ...(jeNachRegler && befund.gesperrt ? { gesperrtePersonen: befund.gesperrt.personen } : {}),   // avec leurs motifs, ceux de la porte
      offenGrund,
    });
  }
  const vorgeschlagen = zeilen.filter((z) => z.vorschlag).length;
  return { gemessen: true, zeilen, zahl: { offen: zeilen.length, vorgeschlagen, leer: zeilen.length - vorgeschlagen },
    ...(typeof richter === "function" ? { machbarGelesen: !!R, nichtGelesen: R ? R.nichtGelesen : [] } : {}) };
}

// ------------------------------------------------------------
//  « ZU TUN » — ce que la semaine demande, dans l'ordre du calendrier.
// ------------------------------------------------------------
export const ZU_TUN = Object.freeze({ OFFEN: "offen", TUER: "tuer" });

/**
 *  @param tuerKontext  le contexte de la porte unique (celui de l'hôte) ;
 *                      sans lui, les refus ne sont PAS mesurés et la liste le
 *                      dit (`tuerGemessen: false`), au lieu de se dire propre.
 *  @returns `{ gemessen, punkte:[…], zahl:{offen, tuer}, tuerGemessen }`
 */
export function zuTun({ week = null, stammdaten = null, tuerKontext = null, t = (x) => x } = {}) {
  if (!week || !Array.isArray(week.blocks)) return { gemessen: false, grund: "plan_ungelesen" };
  const punkte = offenePosten(week, { ohneFunktion: true }).map((p) => ({ art: ZU_TUN.OFFEN, ...p }));   // 24.12 : une Schicht sans personne et sans fonction compte aussi
  const tuerGemessen = !!tuerKontext; let ungeprueft = 0;   // 24.12 : sans réponse sur les Pflichtnachweise, ce n'est ni un conflit ni rien : compté à part
  if (tuerGemessen) {
    for (let d = 0; d < 7; d++) {
      const dd = dayDate(week.monday, d);
      week.blocks.forEach((b, bi) => {
        if (!b || !tagAktiv(b, d)) return;
        (b.pers || []).forEach((p, pi) => {
          const z = (p && p.perDay && p.perDay[d]) || {};
          const name = clean(z.abgerechnet) || clean(z.gemeldet);
          if (!name) return;
          const ma = personDerZelle(stammdaten, z).ma;
          const u = darfEingeplantWerden(ma, { datum: dd, funktion: clean(z.funktion), name, zweitfunktion: clean(z.zweitfunktion) || "" }, tuerKontext);
          const g = u && u.erlaubt === false ? sichereGruende(u.gruende) : []; if (u && u.erlaubt === false && g.length < (u.gruende || []).length) ungeprueft += 1;
          if (u && u.erlaubt === false && (g.length || !(u.gruende || []).length)) {
            punkte.push({ art: ZU_TUN.TUER, bi, pi, d, datum: isoDay(dd), name, funktion: clean(z.funktion),
              baustelle: clean((b.titles && b.titles[d]) || ""), grund: sperrText(g, t), gruende: g });
          }
        });
      });
    }
  }
  punkte.sort((a, b) => (a.d - b.d) || (a.bi - b.bi) || (a.pi - b.pi));
  return { gemessen: true, punkte, tuerGemessen, ...(ungeprueft ? { ungeprueft } : {}),
    zahl: { offen: punkte.filter((x) => x.art === ZU_TUN.OFFEN).length, tuer: punkte.filter((x) => x.art === ZU_TUN.TUER).length } };
}

// ------------------------------------------------------------
//  LES RAISONS, EN PHRASES (concept section 5). Des gabarits allemands, que
//  l'écran traduit ; les valeurs se posent après la traduction.
// ------------------------------------------------------------
export const VORSCHLAG_SATZ = Object.freeze({
  gemeldet: "hat sich für den Tag gemeldet",
  nicht_gemeldet: "ohne Meldung für den Tag",
  schein_ja: "Nachweis gültig",
  ruhe_ok: "Ruhezeit eingehalten",
  ruhe_stunden: "{stunden} h Ruhe zur nächsten Schicht",
  uebergangen_nachweis: "ohne gültigen Nachweis für diese Funktion",
  uebergangen_ruhe: "nur {stunden} h Ruhe", uebergangen_woche: "schon {stunden} h in dieser Woche (höchstens 60 h)",
  offen_niemand_frei: "Niemand ist an diesem Tag frei.",
  offen_kein_nachweis: "Niemand mit gültigem Nachweis für diese Funktion ist frei.",
  offen_ruhe: "Wer frei ist, hätte zu wenig Ruhezeit.", offen_woche: "Wer frei ist, käme über 60 h in dieser Woche.", offen_soll_ohne_zeile: "Laut Sollbesetzung fehlt hier eine Person; im Kasten gibt es dafür noch keine Zeile.",
  gesperrt: "{zahl} Personen schließt die Planungsregel aus.",
  ruhe_kurz: "nur {stunden} Std. Ruhe zwischen zwei Schichten (vorgesehen: 11 Std.)", woche_voll: "{stunden} Std. in dieser Woche (vorgesehen: höchstens 60 Std.)",
  km: "{km} km bis zur Baustelle", bett_belegt: "Bett schon auf den Namen belegt", bett_frei: "freies Bett, noch zu belegen",   // S6-PLANEN : la règle du Planspiel
  offen_machbar: "Wer frei ist, kann nicht kommen: {grund}.", offen_schicht: "Diese Schicht geht so nicht: {grund}.",
});

const stunden = (minuten) => String(Math.round((minuten / 60) * 10) / 10).replace(".", ",");
const fuellen = (s, w) => String(s).replace(/\{([a-z]+)\}/g, (m, k) => (w && w[k] != null ? String(w[k]) : m));

/** Les raisons d'une proposition : une liste de morceaux `{ schluessel, werte }`
 *  et leur texte. Seuls les faits LUS y entrent. */
export function vorschlagGruende(f, t = (x) => x) {
  const out = [];
  const satz = (schluessel, werte = null) => out.push({ schluessel, werte, text: fuellen(t(VORSCHLAG_SATZ[schluessel]), werte) });
  if (!f) return out;
  if (f.gemeldet === true) satz("gemeldet");
  else if (f.gemeldet === false) satz("nicht_gemeldet");
  if (f.schein === "ja") satz("schein_ja");
  if (f.ruheGemessen && f.ruheKurz == null) {
    if (f.ruheMinuten == null) satz("ruhe_ok");
    else satz("ruhe_stunden", { stunden: stunden(f.ruheMinuten) });
  }
  const m = f.machbar;
  if (m) {
    if (m.km != null) satz("km", { km: String(Math.round(m.km)) });
    if (m.unterkunft && m.unterkunft.art === "belegt") satz("bett_belegt"); else if (m.unterkunft && m.unterkunft.art === "frei") satz("bett_frei");
    if (m.fahrzeug && m.fahrzeug.sicher) out.push({ schluessel: "fahrzeug", werte: null, text: t(m.fahrzeug.text) });
  }
  return out;
}
/** Ce qui reste à confirmer pour une proposition (S6-PLANEN) : [] quand tout est lu et tient. */
export function zuBestaetigen(f, t = (x) => x) {
  const g = f && f.machbar && f.machbar.gruende ? f.machbar.gruende.filter((x) => !(x.code === "RUHE" && f.ruheKurz != null) && !(x.code === "WOCHE" && f.wocheVoll != null) && !(x.code === "BETT" && f.machbar.unterkunft && f.machbar.unterkunft.art === "frei")).map((x) => (x.km != null ? `${t(x.text)} (${Math.round(x.km)} km)` : t(String(x.text).replace(/^für [^,;]+ zulässig, noch zu bestätigen: /u, "")))) : [];   // la carte dit déjà « Noch zu bestätigen »
  const zeit = !f ? [] : [...(f.ruheKurz != null ? [fuellen(t(VORSCHLAG_SATZ.ruhe_kurz), { stunden: stunden(f.ruheKurz) })] : []), ...(f.wocheVoll != null ? [fuellen(t(VORSCHLAG_SATZ.woche_voll), { stunden: stunden(f.wocheVoll) })] : [])];
  return f && f.nachweis && !g.some((x) => /Nachweis/.test(x)) ? [...zeit, t(NACHWEIS_FEHLT[f.nachweis]), ...g] : [...zeit, ...g];   // le juge le dit déjà avec sa fonction : une seule fois
}

/** Pourquoi un candidat est passé. */
export function uebergangenText(u, t = (x) => x) {
  if (!u) return "";
  if (u.grund === UEBERGANGEN.MACHBAR) return t(u.text);
  if (u.grund === UEBERGANGEN.RUHE) return fuellen(t(VORSCHLAG_SATZ.uebergangen_ruhe), { stunden: stunden(u.minuten || 0) }); if (u.grund === UEBERGANGEN.WOCHE) return fuellen(t(VORSCHLAG_SATZ.uebergangen_woche), { stunden: stunden(u.minuten || 0) });
  return t(VORSCHLAG_SATZ.uebergangen_nachweis);
}

/** Pourquoi un poste reste vide. */
export function offenText(z, t = (x) => x) {
  if (!z || !z.offenGrund) return "";
  if (z.offenGrund === OFFEN_GRUND.MACHBAR) {
    if (z.hindernis) return fuellen(t(VORSCHLAG_SATZ.offen_schicht), { grund: t(z.hindernis.text) });
    const zahl = new Map(); for (const u of z.uebergangen || []) if (u.grund === UEBERGANGEN.MACHBAR) zahl.set(u.text, (zahl.get(u.text) || 0) + 1);
    return fuellen(t(VORSCHLAG_SATZ.offen_machbar), { grund: [...zahl].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([x]) => t(x)).join(", ") });
  }
  const k = { [OFFEN_GRUND.NIEMAND_FREI]: "offen_niemand_frei", [OFFEN_GRUND.KEIN_NACHWEIS]: "offen_kein_nachweis", [OFFEN_GRUND.RUHE]: "offen_ruhe", [OFFEN_GRUND.WOCHE]: "offen_woche", [OFFEN_GRUND.SOLL_OHNE_ZEILE]: "offen_soll_ohne_zeile" }[z.offenGrund];
  return t(VORSCHLAG_SATZ[k]);
}

// ------------------------------------------------------------
//  27.10.2026 — LE BROUILLON COMPTE CE QU'IL A DÉJÀ POSÉ.
//
//  Mesuré (audit Wochenplan) : sept jours ouverts « 150 SA », la même
//  personne proposée les sept jours (56 h) — les heures de la semaine et du
//  mois venaient de la semaine AFFICHÉE, et le brouillon ne les tenait pas à
//  jour sur sa copie. Et chaque candidat faisait relire DEUX fois tout le plan
//  à la mesure du repos (80 personnes, 25 Kästen : 10 s ; 300 : 56 s).
// ------------------------------------------------------------

/** § 3 ArbZG : six jours ouvrés de dix heures au plus. Le brouillon ne
 *  propose personne au-delà ; l'écran peut toujours planifier à la main. */
export const WOCHE_MAX_MINUTEN = 60 * 60;

/** Le contexte de l'hôte, avec les minutes que le brouillon a déjà posées. */
function mitEntwurf(ctx, plus) {
  if (!ctx || !plus.size) return ctx;
  const addiert = (karte) => {
    const out = { ...(karte || {}) };
    for (const [k, min] of plus) out[k] = (out[k] || 0) + min;
    return out;
  };
  return { ...ctx, wochenMinuten: addiert(ctx.wochenMinuten), monatsMinuten: addiert(ctx.monatsMinuten) };
}

/** Les minutes de la semaine si ce poste les porte au-delà de la limite,
 *  sinon `null`. Sans horaire lisible, rien n'est compté. */
function wochenLast(ctx, name, posten, dd) {
  if (!ctx || !posten.von || !posten.bis) return null;
  const schon = (ctx.wochenMinuten || {})[namensSchluessel(name)] || 0;
  const neu = netMinutes(posten.von, posten.bis, dd) || 0;
  return schon + neu > WOCHE_MAX_MINUTEN ? schon : null;
}

/** La mesure du repos d'AVANT pour une personne, sur la copie telle qu'elle
 *  est : gardée tant qu'on ne lui pose rien. */
function vorherFuer(cache, sim, name, ctx, basis) {
  const vw = (ctx && ctx.vorwoche) || null;
  if (!cache.has(name)) cache.set(name, arbzgMessung(sim, name, vw, { einsaetze: basis }));
  return cache.get(name);
}

/** Après avoir posé `name` : les Einsätze du SEUL Kasten touché sont relus,
 *  ses minutes s'ajoutent, sa mesure du repos est oubliée. */
function nachSetzen(sim, basis, posten, name, plus, vorherJe) {
  const nur = new Array(posten.bi);
  nur.push(sim.blocks[posten.bi]);
  const frisch = weekEinsaetze({ ...sim, blocks: nur });
  const e = frisch.find((x) => x.tag === posten.d && x.pi === posten.pi);
  const k = namensSchluessel(name);
  if (e && e.net) plus.set(k, (plus.get(k) || 0) + e.net);
  vorherJe.delete(name);
  return basis.filter((x) => x.block !== posten.bi).concat(frisch);
}

// ------------------------------------------------------------
//  L-REFUS-7 · F-BA02-01b (12.11.2026) — LA SOLLBESETZUNG ÉTAIT IGNORÉE.
//  `offenePosten` ne voyait que les LIGNES posées : un Kasten « 3 × 100 SI »
//  avec un seul homme nommé et aucune autre ligne ne comptait aucun poste
//  ouvert, alors que `sollAbgleich` (le même que la couleur « incomplet » de
//  l'écran) dit « 100 SI · 2 fehlt ». Chaque personne qui manque devient un
//  POSTE VIRTUEL (`virtuell: true`, `pi` négatif, unique dans le Kasten et le
//  jour), moins les lignes ouvertes déjà listées pour la même fonction.
//  La porte de l'hôte pose un nom sur une ligne `bi|pi|d` existante et ne sait
//  pas en ajouter une : le brouillon garde donc ce poste pour le COMPTE, sans
//  proposer de nom, avec son motif (`soll_ohne_zeile`). Rien n'est inventé.
// ------------------------------------------------------------
const sollFn = (f) => normFunktion(f) || clean(f);
function sollPostenAnhaengen(out, week, b, bi, d) {
  const fehlt = sollAbgleich(b, d);
  if (!fehlt.length) return;
  const D = (b.days && b.days[d]) || {};
  const [von, bis] = splitUhrzeit(D.uhrzeit);
  let k = 0;
  for (const m of fehlt) {
    const schon = out.filter((p) => p.bi === bi && p.d === d && !p.virtuell && sollFn(p.funktion) === m.funktion).length;
    for (let i = schon; i < m.fehlt; i++) {
      k += 1;
      out.push({
        bi, pi: -k, d,
        datum: week.monday ? isoDay(dayDate(week.monday, d)) : null,
        funktion: m.funktion,
        baustelle: clean((b.titles && b.titles[d]) || ""),
        adresse: clean(b.addr) || null,
        uhrzeit: clean(D.uhrzeit), von: von || "", bis: bis || "",
        virtuell: true, grund: OFFEN_GRUND.SOLL_OHNE_ZEILE,
      });
    }
  }
}
function sollZeile(posten) {
  return { ...posten, vorschlag: null, fakten: null, alternativen: [], uebergangen: [], gesperrt: 0, offenGrund: OFFEN_GRUND.SOLL_OHNE_ZEILE };
}
import { sollAbgleich } from "../sollBesetzung.js"; import { normFunktion } from "../funktionen.js";   // L-REFUS-7 · F-BA02-01b (import en fin de module)
