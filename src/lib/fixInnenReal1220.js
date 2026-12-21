// ============================================================
//  K-INNEN-REAL · 20.12.2026 (ordre n°136, plainte du Chef) — clé fix:innen_real_1220 (AUS par défaut).
//  Fiche : docs/schalter/fix-innen-real-1220.md.
//  Le Chef voyait dans l'intérieur du profil Kraftstoff 8 maisons « ✓ In Ordnung » : c'étaient les profils liés dans le CATALOGUE
//  des Abläufe (Gibt/Bekommt/Meldet = nombre de pas du catalogue, ✓ = seulement n > 0). Rien n'était vérifié.
//  Sous la clé AN, l'intérieur d'un profil (TOUS les profils, même adaptateur) :
//   · ne dessine plus les liens du catalogue comme des maisons : ils deviennent un bloc texte « Zusammenarbeit laut Ablauf »
//     (« X Schritte an <Profil> »), sans ✓ ni couleur d'état ;
//   · dessine la RÉALITÉ lue : les Vorgänge de la semaine (dossiers réels), et pour Kraftstoff les Tankanfragen, Tankbelege,
//     Rückzahlungen, le Papierkorb et les Fahrzeuge, avec leur état lu ;
//   · ne pose un ✓ (ton « ok ») que sur un état réellement lu qui le dit (genehmigt, geprüft, erledigt, verfügbar) ;
//     un Schirm du profil est neutre (« ohne Prüfung »).
//  Module PUR : ni React, ni lecture, ni écriture, ni horloge, ni paie (un profil ou un Vorgang de paie n'est jamais montré).
//  Aucun nom de personne, aucun motif d'absence. AUS : rien ici n'est appelé (host/innenReal1220.js rend le modèle tel quel).
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { istPaieView } from "./hotfixTexte1214.js";

export const INNEN_REAL_SCHALTER = "fix:innen_real_1220";
export const NG = "nicht gelesen";

/** Vrai seulement si la carte dit « an » ; toute erreur = AUS. */
export function innenRealAn({ schalter = schalterAn } = {}) {
  try { return schalter(INNEN_REAL_SCHALTER) === true; } catch { return false; }
}

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const isoTag = (v) => { const m = /^(\d{4}-\d{2}-\d{2})/.exec(txt(v)); return m ? m[1] : null; };
/** TT.MM.JJJJ */
export const datumText = (v) => { const d = isoTag(v); return d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : null; };
const istLohn = (v) => /lohn/i.test(txt(v));

// Les « zustand » ci-dessous sont des jetons de TON (lus par karte.jsx#tonVon) : « fehlt » → Achtung, « offen » → Offen,
// « erledigt » → In Ordnung, "" → Ohne Zustand. Le mot montré est zustandText.
const TON = Object.freeze({ gefahr: "fehlt", warn: "offen", ok: "erledigt", neutral: "" });

export const TEXT = Object.freeze({
  zusammenarbeitTitel: "Zusammenarbeit laut Ablauf",
  zusammenarbeitHinweis: "Aus dem Ablauf-Katalog: wer laut Plan mit wem arbeitet. Das ist keine Prüfung und kein Zustand.",
  keineZusammenarbeit: "Im Ablauf-Katalog steht keine Zusammenarbeit mit anderen Profilen.",
  kraftstoffTitel: "Kraftstoff in dieser Woche",
  tankkarten: "Tankkarten: in der App nicht als eigene Liste geführt, nicht gelesen.",
  schirm: "Bildschirm des Profils",
  schirmZustand: "kann geöffnet werden (keine Prüfung)",
  verweigert: "Kraftstoff-Daten: dein Profil darf sie nicht sehen.",
});

const ANFRAGE = Object.freeze({
  eingereicht: { gruppe: "offen", ton: "warn", text: "offen, wartet auf Entscheidung" },
  angenommen: { gruppe: "genehmigt", ton: "ok", text: "genehmigt" },
  ausgezahlt: { gruppe: "genehmigt", ton: "ok", text: "genehmigt, ausgezahlt" },
  beleg_erhalten: { gruppe: "genehmigt", ton: "ok", text: "genehmigt, Beleg erhalten" },
  abgeschlossen: { gruppe: "genehmigt", ton: "ok", text: "genehmigt, abgeschlossen" },
  abgelehnt: { gruppe: "abgelehnt", ton: "gefahr", text: "abgelehnt" },
  storniert: { gruppe: "abgelehnt", ton: "neutral", text: "zurückgezogen" },
});
// Le Beleg tel que lesen/innen/kraftstoff.js le lit (BELEG_TEXT de ce lecteur → état).
const BELEG = Object.freeze([
  [/^Beleg fehlt/, { gruppe: "fehlend", ton: "gefahr", text: "fehlt" }],
  [/^Beleg verloren/, { gruppe: "verloren", ton: "gefahr", text: "als verloren gemeldet" }],
  [/^Beleg erwartet/, { gruppe: "erwartet", ton: "warn", text: "erwartet (Schicht noch nicht vorbei)" }],
  [/^Beleg eingereicht/, { gruppe: "eingereicht", ton: "warn", text: "eingereicht, noch nicht geprüft" }],
  [/^Beleg geprüft/, { gruppe: "geprueft", ton: "ok", text: "geprüft" }],
  [/^Beleg abgelehnt/, { gruppe: "abgelehnt", ton: "gefahr", text: "abgelehnt" }],
]);
const FAHRZEUG = Object.freeze({
  verfuegbar: { ton: "ok", text: "verfügbar" }, frei: { ton: "ok", text: "verfügbar" },
  zugeordnet: { ton: "neutral", text: "zugeordnet" }, unterwegs: { ton: "neutral", text: "unterwegs" },
  werkstatt: { ton: "warn", text: "in der Werkstatt" }, defekt: { ton: "gefahr", text: "defekt" },
  gesperrt: { ton: "gefahr", text: "gesperrt" },
});

const ohneBetrag = (w) => { const o = {}; for (const [k, v] of Object.entries(istObj(w) ? w : {})) if (!/betrag/i.test(k)) o[k] = v; return o; };

/**
 * La réalité Kraftstoff de la KW, à partir de la sortie du lecteur du DOMAINE (lesen/innen/kraftstoff.js, déjà filtrée par la KW)
 * et de la liste des Fahrzeuge lue (kraftstoffRepository.fahrzeuge()). `null` pour une source = « nicht gelesen ».
 * → { objekte: [maisons], zahlen: { anfragen, belege, fahrzeuge }, nichtGelesen: [texte] }
 */
export function kraftstoffReal(domaene, fahrzeuge, { heute = null } = {}) {
  const D = istObj(domaene) && !domaene.verweigert ? domaene : null;
  const ng = [];
  const objekte = [];
  const quellen = D && istObj(D.stand) && istObj(D.stand.quellen) ? D.stand.quellen : {};
  const leitstandGelesen = !!D && quellen.leitstand === "gelesen";
  if (domaene && domaene.verweigert) ng.push(TEXT.verweigert);
  else if (!leitstandGelesen) ng.push("Tankanfragen und Tankbelege: nicht gelesen.");
  const anfragen = leitstandGelesen ? { offen: 0, genehmigt: 0, abgelehnt: 0 } : null;
  const belege = leitstandGelesen ? { fehlend: 0, verloren: 0, papierkorb: 0, eingereicht: 0 } : null;
  if (leitstandGelesen) for (const o of liste(D.objekte)) {
    if (!istObj(o)) continue;
    if (o.art === "anfrage") {
      const m = ANFRAGE[txt(o.zustand)] || { gruppe: null, ton: "neutral", text: txt(o.zustandText) || NG };
      if (m.gruppe) anfragen[m.gruppe] += 1;
      const tag = datumText(o.werte && o.werte.schichtTag);
      objekte.push({ id: o.id, art: "anfrage", titel: ["Tankanfrage", tag ? `Schicht ${tag}` : null].filter(Boolean).join(" · "),
        zustand: TON[m.ton], zustandText: m.text,
        werte: { ...ohneBetrag(o.werte), schichtTag: tag || NG }, innen: null });
    } else if (o.art === "beleg") {
      const hit = BELEG.find(([rx]) => rx.test(txt(o.zustandText)));
      const m = hit ? hit[1] : { gruppe: null, ton: "neutral", text: txt(o.zustandText) || NG };
      if (m.gruppe === "fehlend" || m.gruppe === "verloren" || m.gruppe === "eingereicht") belege[m.gruppe] += 1;
      objekte.push({ id: o.id, art: "beleg", titel: "Tankbeleg", zustand: TON[m.ton], zustandText: m.text, werte: {}, innen: null });
    } else if (o.art === "papierkorb") {
      belege.papierkorb += 1;
      objekte.push({ id: o.id, art: "papierkorb", titel: "Tankbeleg im Papierkorb", zustand: TON.neutral, zustandText: "im Papierkorb", werte: {}, innen: null });
    } else if (o.art === "rueckzahlung") {
      const offen = txt(o.zustand) === "offen", erl = txt(o.zustand) === "erledigt";
      objekte.push({ id: o.id, art: "rueckzahlung", titel: "Rückzahlung", zustand: TON[offen ? "warn" : erl ? "ok" : "neutral"],
        zustandText: offen ? "offen" : erl ? "erledigt" : txt(o.zustandText) || NG, werte: {}, innen: null });
    }
  }
  let fz = null;
  const h = isoTag(heute);
  if (Array.isArray(fahrzeuge)) {
    fz = { alle: 0, tuevAbgelaufen: 0 };
    for (const f of fahrzeuge) {
      if (!istObj(f) || !txt(f.id)) continue;
      fz.alle += 1;
      const tuev = isoTag(f.tuevBis);
      const abgelaufen = !!(tuev && h && tuev < h);
      if (abgelaufen) fz.tuevAbgelaufen += 1;
      const m = FAHRZEUG[txt(f.status)] || { ton: "neutral", text: txt(f.status) || NG };
      objekte.push({ id: `fahrzeug:${txt(f.id)}`, art: "fahrzeug", titel: txt(f.kennzeichen) || "Fahrzeug",
        zustand: TON[abgelaufen ? "gefahr" : m.ton], zustandText: abgelaufen ? `${m.text}, TÜV abgelaufen` : m.text,
        werte: { typ: txt(f.typ) || NG, tuevBis: datumText(f.tuevBis) || NG, hinweis: "Tankkarte: in der App nicht erfasst" }, innen: null });   // sans lien : la fiche d'un intérieur de profil ne nomme pas un autre intérieur
    }
  } else ng.push("Fahrzeuge: nicht gelesen.");
  ng.push(TEXT.tankkarten);
  return { objekte, zahlen: { anfragen, belege, fahrzeuge: fz }, nichtGelesen: ng };
}

/** Les lignes du bloc Kraftstoff (texte simple, sans ✓). */
export function kraftstoffZeilen(real) {
  const z = istObj(real) && istObj(real.zahlen) ? real.zahlen : {};
  const n = (v) => (istZahl(v) ? v.toLocaleString("de-DE") : NG);
  const a = z.anfragen, b = z.belege, f = z.fahrzeuge;
  return [
    a ? `Tankanfragen: ${n(a.offen)} offen · ${n(a.genehmigt)} genehmigt · ${n(a.abgelehnt)} abgelehnt` : `Tankanfragen: ${NG}`,
    b ? `Tankbelege: ${n(b.fehlend)} fehlend · ${n(b.verloren)} verloren gemeldet · ${n(b.eingereicht)} noch nicht geprüft · ${n(b.papierkorb)} im Papierkorb` : `Tankbelege: ${NG}`,
    f ? `Fahrzeuge: ${n(f.alle)}${f.tuevAbgelaufen ? ` · davon ${n(f.tuevAbgelaufen)} mit abgelaufenem TÜV` : ""}` : `Fahrzeuge: ${NG}`,
    TEXT.tankkarten,
  ];
}

const schritte = (n) => `${n.toLocaleString("de-DE")} ${n === 1 ? "Schritt" : "Schritte"}`;
/** « Zusammenarbeit laut Ablauf » : une ligne par profil lié dans le catalogue (sans paie), avec les échanges RÉELS de la semaine. */
export function zusammenarbeit(austausch) {
  if (!Array.isArray(austausch)) return null;
  const out = [];
  for (const x of austausch.filter(istObj)) {
    const mit = txt(x.mit); if (!mit || istPaieView(mit) || istLohn(mit)) continue;
    const an = (istZahl(x.gibt) ? x.gibt : 0) + (istZahl(x.meldet) ? x.meldet : 0);
    const von = istZahl(x.bekommt) ? x.bekommt : 0;
    const name = txt(x.name) || mit;
    const teile = [];
    if (an > 0) teile.push(`${schritte(an)} an ${name}`);
    if (von > 0) teile.push(`${schritte(von)} von ${name}`);
    const woche = istZahl(x.dieseWoche) ? (x.dieseWoche > 0 ? `diese Woche: ${x.dieseWoche.toLocaleString("de-DE")} ${x.dieseWoche === 1 ? "Vorgang liegt" : "Vorgänge liegen"} bei ${name}` : null) : `diese Woche: ${NG}`;
    if (!teile.length && !woche) continue;
    out.push({ mit, text: [teile.length ? teile.join(" · ") : `${name}: nur diese Woche`, woche].filter(Boolean).join(" — ") });
  }
  return out;
}

/** Les Vorgänge RÉELS de la semaine (dossiers lus : laufend, kommend, erledigt) ; jamais un Vorgang de paie. */
export function vorgaengeReal(ablaeufe) {
  const A = istObj(ablaeufe) ? ablaeufe : {};
  const out = [];
  const add = (l, art, ton, text) => liste(l).filter(istObj).forEach((e, i) => {
    if (e.lohn || istLohn(e.ablaufId)) return;
    const frist = datumText(e.frist || e.am);
    out.push({ id: `${art}:${txt(e.ketteId) || i}:${e.nr == null ? i : e.nr}`, art: "vorgang",
      titel: [txt(e.name) || "Ablauf", txt(e.schritt) || null].filter(Boolean).join(" · "),
      zustand: TON[ton], zustandText: frist ? `${text} (${frist})` : text, werte: {}, innen: null });
  });
  add(A.laufend, "laufend", "warn", "offen, das Profil ist dran");
  add(A.kommend, "kommend", "warn", "kommt bald");
  add(A.erledigt, "erledigt", "ok", "erledigt diese Woche");
  return out;
}

/** Les écrans du profil, NEUTRES (aucune vérification derrière) ; jamais un écran de paie. */
export function schirmeNeutral(schirme, labelVon = (v) => v) {
  if (!Array.isArray(schirme)) return [];
  return schirme.map(txt).filter((v) => v && !istPaieView(v)).map((v) => ({ id: `schirm:${v}`, art: "schirm", titel: labelVon(v),
    zustand: TON.neutral, zustandText: TEXT.schirmZustand, werte: {}, innen: null }));
}

/**
 * Le champ `real1220` posé par l'hôte (clé AN) sur un intérieur de profil.
 * @param {object} modell  sortie de lesenProfilInnen
 * @param {object|null} kraftstoff  sortie de kraftstoffReal (profil kraftstoff seulement), sinon null
 */
export function real1220Bauen(modell, kraftstoff = null) {
  const O = istObj(modell && modell.objekte) ? modell.objekte : {};
  return {
    vorgaenge: vorgaengeReal(modell && modell.ablaeufe),
    vorgaengeGelesen: Array.isArray(modell && modell.ablaeufe && modell.ablaeufe.laufend),
    zusammenarbeit: zusammenarbeit(O.austausch),
    kraftstoff: istObj(kraftstoff) ? { ...kraftstoff, zeilen: kraftstoffZeilen(kraftstoff) } : null,
    texte: TEXT,   // les mots, pour la Liste (profil.jsx n'importe que ses modules permis)
  };
}

// ============================================================
//  n°137 (ordre du Chef 22:47Z : « pareil pour tous les autres intérieurs ») — LA RÈGLE COMMUNE, pour chaque intérieur de DOMAINE.
//  Inventaire (bancs, données inventées) : un ✓ « In Ordnung » sortait aussi pour un état NON vérifié —
//   · « eingereicht » (Tankanfrage, Tankbeleg, Tagesbericht, Leistungsnachweis, Dokument, Nachtrag) : remis, pas encore contrôlé ;
//   · « aktiv » / « laufend » / « läuft » / « eingestellt » (Unterkunft, Projekt …) : un statut, pas une vérification.
//  Sous la clé AN : « eingereicht » → Offen (« …, noch nicht geprüft ») ; statut seul → Ohne Zustand. Un ✓ reste pour un état lu
//  qui dit une vérification (verfügbar, bezahlt, erledigt, unterschrieben, vorrätig, besetzt, gültig, geprüft, genehmigt …).
//  Signale : les types de signaux du CATALOGUE (art « signaltyp ») ne sont plus des maisons, sauf ceux qui ont des Meldungen réelles
//  ouvertes (werte.offen > 0) ; le reste est compté en texte.
// ============================================================
const ZUSTAND_OK = /gültig|gueltig|bezahlt|erledigt|akzeptiert|vorhanden|vorrätig|laufend|eingereicht|verfuegbar|verfügbar|geliefert|abgelegt|unterschrieben|bereit|frei|\baktiv|läuft|ausgeführt|eingestellt/i;
const NICHT_OK = /nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler|gestoppt|bald|offen|niedrig|pruefung|prüfung|leitung|erwartet|wartet|gemeldet|befristet|künftig|unterwegs|werkstatt|bestellt|zu bestätigen|knapp|zugeordnet|nicht geprüft|nicht belegt|einspruch|fällig|vorschlag/i;
const STATUS_SEUL = /laufend|läuft|\baktiv|eingestellt/i;
const GEPRUEFT = /gültig|gueltig|bezahlt|erledigt|akzeptiert|vorhanden|vorrätig|verfuegbar|verfügbar|geliefert|abgelegt|unterschrieben|ausgeführt|geprüft|genehmigt|besetzt|bereit|frei/i;

/** L'objet avec un état honnête (nouvel objet si changé, sinon le même). Seul un objet que la Liste marquerait ✓ est regardé. */
export function echterZustand(o) {
  if (!istObj(o)) return o;
  const z = txt(o.zustand);
  if (!ZUSTAND_OK.test(z) || NICHT_OK.test(z)) return o;   // pas « ok » pour la Liste : inchangé
  const wort = txt(o.zustandText) || z;
  if (/eingereicht/i.test(z) || /eingereicht/i.test(wort)) return { ...o, zustand: "offen", zustandText: `${wort}, noch nicht geprüft` };
  if (STATUS_SEUL.test(z) && !GEPRUEFT.test(z) && !GEPRUEFT.test(wort)) return { ...o, zustand: "", zustandText: wort };
  return o;
}

/** Les objets d'un intérieur de domaine sous la clé AN : états honnêtes ; Signale sans les types du catalogue sans Meldung. */
export function echteObjekte(domaene, objekte) {
  if (!Array.isArray(objekte)) return { objekte, katalogOhneMeldung: 0 };
  let katalogOhneMeldung = 0;
  const aus = [];
  for (const o of objekte) {
    if (domaene === "signale" && istObj(o) && o.art === "signaltyp" && !(istZahl(o.werte && o.werte.offen) && o.werte.offen > 0)) { katalogOhneMeldung += 1; continue; }
    aus.push(echterZustand(o));
  }
  return { objekte: aus, katalogOhneMeldung };
}

/** Le texte d'un intérieur de domaine (sans ✓). */
export function domaeneText(R) {
  const n = istObj(R) && istZahl(R.katalogOhneMeldung) ? R.katalogOhneMeldung : 0;
  return n > 0 ? `${n.toLocaleString("de-DE")} Signalarten aus dem Katalog ohne offene Meldung: nicht als Haus gezeigt.` : null;
}
