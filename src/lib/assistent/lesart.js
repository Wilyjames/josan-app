// ============================================================
//  S10 · 01.10.2026 — LA RÉPONSE CONFORTABLE, ÉCRITE ET PARLÉE.
//  (Wortlaut 324 : « la reponse doit etre confortables..ecrite et vocale..on
//   doit pouvoir bien lire la reponse » ; concept version 4, sections 2, 3
//   et 6.)
//
//  CE QUE CE FICHIER EST : la mise en forme PURE de ce que `formulieren`
//  rend. Il ne lit aucun fait, n'en invente aucun : il range les phrases
//  déjà écrites en une ANATOMIE (phrase de tête, blocs de faits, réserves,
//  question de précision), et il compose à part le TEXTE POUR L'OREILLE.
//
//  DEUX SORTIES, UNE SEULE MATIÈRE.
//   · `gliedern(f)`    — ce que l'écran pose : `{ kopf, bloecke, hinweise,
//                        rueckfrage }`. Les sources quittent le corps des
//                        phrases et se rangent sous leur bloc.
//   · `sprechtext(f)`  — ce que la voix dit : la tête, les faits en phrases
//                        courtes, la réserve qui compte, la question. Ni
//                        source, ni sigle lu lettre à lettre, ni « 07:00 ».
//
//  ET LE POSTE DE L'ASSISTANT (section 6 du concept) : son métier auprès de
//  chaque profil et sa salutation selon l'heure. Des clés allemandes, que
//  l'écran traduit.
// ============================================================
import { FUNKTIONS_KATALOG } from "../funktionen.js";

/** Les titres des blocs de faits. Un bloc sans titre connu porte « Fakten ». */
export const BLOCK_TITEL = Object.freeze({
  eingeplant: "Eingeplant",
  frei: "Frei",
  verfuegbar: "Verfügbar gemeldet",
  offen: "Ohne Angabe",
  nein: "Nicht verfügbar gemeldet",
  ohne_nachweis: "Ohne diese Funktion",
  abwesend: "Abwesende",
  // QM5 — LES BLOCS DE LA QUALITE. Les sept premiers sont les etats DERIVES
  //  d un dossier du registre (le module les calcule, cette table les nomme) ;
  //  les deux derniers sont les deux manques que la file surveille deja.
  erfasst: "Erfasst",
  bewertet: "Bewertet",
  massnahmen: "Maßnahmen festgelegt",
  korrektur_gemeldet: "Korrektur gemeldet",
  wirksamkeit_geprueft: "Wirksamkeit bestätigt",
  wirksamkeit_fehlgeschlagen: "Maßnahme nicht wirksam",
  geschlossen: "Geschlossen",
  massnahme_ueberfaellig: "Überfällige Maßnahmen",
  wirksamkeit_offen: "Wirksamkeit zu prüfen",
  auffaellig: "Auffällige Werte",
  schritte: "Schritte",
  beispiele: "Beispiele",   // JOSAN VOLL (Z1, 13.12.2026) : « Was kannst du? »
  was_jetzt: "Was jetzt?", loesung: "" /* la question « Soll ich …? » : sans titre, juste au-dessus de son bouton */, zwilling_faelle: "Das kommt zuerst", zwilling_fall: "Der Fall", zwilling_wege: "Mögliche Wege", zwilling_ersatz: "Wer in Frage kommt, wie im Planungsassistenten", zwilling_schichten_schon: "Schon offen, trifft es auch", zwilling_team: "Im Digitalen Zwilling", zwilling_schichten: "Diese Schichten werden offen", zwilling_offen: "Der offene Fall im Digitalen Zwilling", zwilling_entschieden: "Entschieden", zwilling_liegt: "Was jetzt bei dir liegt", zwilling_sieht: "Was im Betrieb offen ist", zwilling_thema: "In deiner Lage", zwilling_warum: "Warum das hier steht", zwilling_drei_plaene: "" /* la phrase de tête dit déjà « Drei Pläne für … » */,   // EIN KOPF (S7-EINS, josan:zwilling_eins_1223)
  bester_plan_funktion: "Funktion fehlt", bester_plan_klaeren: "Noch zu klären",   // part P (24.12.) : le meilleur plan de la semaine, dit par Josan (einsatzsteuerung/besterPlan/josan.js)
  schreiben: "", fakten: "Fakten", leicht: "",   // MA-1 24.12 (leicht1224.js) : ohne Überschrift
});

/** Combien de cartes ou de noms un bloc montre avant de se déplier. */
export const BLOCK_SICHTBAR = 6;

const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 *  L'ANATOMIE D'UNE RÉPONSE.
 *
 *  @param f  ce que `formulieren` a rendu (`{ art, saetze, gesten, … }`).
 *  @returns `{ kopf, bloecke:[{ id, titel, zahl, karten, liste, saetze,
 *             quellen }], hinweise, rueckfrage }`. `kopf` vaut `null` quand
 *             il n'y a rien à dire : l'écran ne fabrique pas de tête.
 */
export function gliedern(f) {
  const leer = { kopf: null, bloecke: [], hinweise: [], rueckfrage: null };
  if (!f || !Array.isArray(f.saetze) || !f.saetze.length) return leer;
  let saetze = f.saetze.slice();
  let rueckfrage = null;
  // La question de précision est la DERNIÈRE phrase d'une précision : elle
  // se pose à part, au-dessus des propositions à cliquer.
  if (f.art === "praezisierung") rueckfrage = saetze.pop() || null;
  const hinweise = saetze.filter((s) => s.grenze);
  const fakten = saetze.filter((s) => !s.grenze);
  const kopf = fakten.find((s) => s.kopf) || fakten[0] || (rueckfrage ? null : hinweise[0]) || null;
  const bloecke = [];
  const nachId = new Map();
  for (const s of fakten) {
    if (s === kopf) continue;
    const id = txt(s.block) || "fakten";
    let b = nachId.get(id);
    if (!b) {
      b = { id, titel: BLOCK_TITEL[id] ?? BLOCK_TITEL.fakten, zahl: 0, karten: [], liste: [], saetze: [], quellen: [] };
      nachId.set(id, b); bloecke.push(b);
    }
    if (s.karte) { b.karten.push(s.karte); if (id !== "was_jetzt") b.zahl += 1; }
    else if (Array.isArray(s.liste)) { b.liste.push(...s.liste); b.zahl += s.liste.length; }
    else b.saetze.push(s);
    if (s.quelleText && !b.quellen.includes(s.quelleText)) b.quellen.push(s.quelleText);
  }
  return { kopf, bloecke, hinweise: hinweise.filter((s) => s !== kopf), rueckfrage };
}

// ------------------------------------------------------------
//  LA VOIX. Un texte parlé n'est pas un texte lu : les heures se disent,
//  les sigles deviennent le nom de la fonction, les longues listes se
//  résument.
// ------------------------------------------------------------
const UHR = Object.freeze({
  de: (h, m) => (m ? `${h} Uhr ${m}` : `${h} Uhr`),
  fr: (h, m) => (m ? `${h} heures ${m}` : `${h} heures`),
  en: (h, m) => (m ? `${h} ${m < 10 ? "oh " : ""}${m}` : `${h} o'clock`),
});
const BIS = Object.freeze({ de: "bis", fr: "à", en: "to", tr: "–", pl: "do", ro: "până la" });
export const WEITERE = Object.freeze({
  de: "und {zahl} weitere", fr: "et {zahl} autres", en: "and {zahl} more",
  tr: "ve {zahl} kişi daha", pl: "i {zahl} innych", ro: "și încă {zahl}",
});

/** Un texte de l'écran, rendu DICIBLE : « 07:00 » devient « 7 Uhr », « 150
 *  SA » devient le nom de la fonction au catalogue, les tirets de plage
 *  deviennent un mot. */
export function fuersOhr(text, sprache = "de") {
  let t = txt(text);
  if (!t) return "";
  // « 150 SA » puis « SA » seul, en mot entier : « SAS » ne devient pas « Sakra S ».
  for (const fn of FUNKTIONS_KATALOG) {
    const k = txt(fn.kuerzel), n = txt(fn.name);
    if (!k || !n) continue;
    t = t.split(`${fn.code} ${k}`).join(n);
  }
  //  BUGS-947/S037-5 — LE SECOND REMPLACEMENT N'EXISTAIT PAS. La promesse du
  //  commentaire ci-dessus ne tenait qu'a moitie : un sigle NU — ce qu'une
  //  pastille porte d'ordinaire — restait un sigle, et la synthese vocale le
  //  lisait lettre par lettre. Une seule passe, avec les sigles les plus longs
  //  d'abord, pour que « SAS » ne devienne jamais « Sakra S » et qu'un nom
  //  qui contiendrait un sigle ne soit pas relu.
  const sigel = FUNKTIONS_KATALOG
    .filter((f) => txt(f.kuerzel) && txt(f.name))
    .sort((a, b) => txt(b.kuerzel).length - txt(a.kuerzel).length);
  if (sigel.length) {
    const nameVon = new Map(sigel.map((f) => [txt(f.kuerzel).replace(/\s+/g, " "), txt(f.name)]));
    const muster = sigel
      .map((f) => txt(f.kuerzel).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"))
      .join("|");
    t = t.replace(new RegExp(`(^|[^\\p{L}\\d])(${muster})(?=$|[^\\p{L}\\d])`, "gu"),
      (_, vor, sigel2) => vor + (nameVon.get(sigel2.replace(/\s+/g, " ")) || sigel2));
  }
  const uhr = UHR[sprache];
  t = t.replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g, (_, h, m) =>
    (uhr ? uhr(Number(h), Number(m)) : `${Number(h)}:${m}`));
  t = t.replace(/\s[–-]\s/g, ` ${BIS[sprache] || BIS.de} `);
  return t.replace(/\s+/g, " ").trim();
}

const punkt = (s) => (/[.!?:]$/.test(s) ? s : `${s}.`);

/**
 *  CE QUE LA VOIX DIT. La tête, puis chaque bloc (son titre, ses premiers
 *  éléments, « und N weitere »), puis la PREMIÈRE réserve, puis la question
 *  de précision. Jamais une source.
 *
 *  @param t  le traducteur des clés allemandes (`ttFor(sprache, …)`) ; sans
 *            lui, les titres restent en allemand.
 */
export function sprechtext(f, sprache = "de", t = (x) => x) {
  const g = gliedern(f);
  const teile = [];
  if (g.kopf) teile.push(punkt(fuersOhr(g.kopf.text, sprache)));
  for (const b of g.bloecke) {
    const stuecke = [
      ...b.karten.map((k) => fuersOhr(k.sprich || [k.name, k.pastille, k.zeile].filter(Boolean).join(", "), sprache)),
      ...b.liste.map((n) => fuersOhr(n, sprache)),
    ];
    if (stuecke.length) {
      const sichtbar = stuecke.slice(0, BLOCK_SICHTBAR);
      const rest = stuecke.length - sichtbar.length;
      let satz = `${t(b.titel)}: ${sichtbar.join("; ")}`;
      if (rest > 0) satz += `, ${(WEITERE[sprache] || WEITERE.de).replace("{zahl}", String(rest))}`;
      teile.push(punkt(satz));
    }
    for (const s of b.saetze) teile.push(punkt(fuersOhr(s.text, sprache)));
  }
  if (g.hinweise[0]) teile.push(punkt(fuersOhr(g.hinweise[0].text, sprache)));
  if (g.rueckfrage) teile.push(punkt(fuersOhr(g.rueckfrage.text, sprache)));
  return teile.join(" ");
}

// ------------------------------------------------------------
//  LE POSTE DE L'ASSISTANT (concept version 4, section 6).
// ------------------------------------------------------------
/** Son métier auprès de chaque profil (Wortlaut 321 : « Qu il puisse aider
 *  non seulement le einsatzleiter mais tout les autres profil »). La clé vide
 *  est le Mitarbeiter. */
export const BERUF = Object.freeze({
  "": "Dein Assistent für deine Schicht",
  einsatzleiter: "Dein Assistent für die Disposition",
  teamleiter: "Dein Assistent für die Teamführung",
  chefin: "Dein Assistent für die Geschäftsführung",
  lohn: "Dein Assistent für die Lohnbuchhaltung",
  verwaltung: "Dein Assistent für das Personal",
  material: "Dein Assistent für das Lager",
  fuhrpark: "Dein Assistent für den Fuhrpark",
  kraftstoff: "Dein Assistent für den Kraftstoff",
  unterkunft: "Dein Assistent für die Unterkunft",
  fahrgemeinschaft: "Dein Assistent für die Fahrten",
  statistiker: "Dein Assistent für die Auswertung",
  lnb: "Dein Assistent für die Leistungsnachweise",
  projektmanager: "Dein Assistent für die Projekte",
  qm: "Dein Assistent für die Qualität",
  master: "Dein Assistent für das System",
});
export const berufFuer = (drole) => BERUF[txt(drole)] || BERUF[""];

/** La salutation selon l'heure de l'appareil. */
export const GRUSS = Object.freeze({ nacht: "Schöne Nacht", morgen: "Guten Morgen", tag: "Guten Tag", abend: "Guten Abend" }); // W3 : la barre du haut dit « Schöne Nacht » avant 5 h (App.jsx:964) ; la Lage disait « Guten Morgen » à 00:36
export function grussFuer(jetzt = new Date()) {
  const h = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt.getHours() : 12;
  return h < 5 ? GRUSS.nacht : h < 11 ? GRUSS.morgen : h < 18 ? GRUSS.tag : GRUSS.abend;
}

/** Le prénom, pour saluer : le premier mot du nom, ou rien.
 *  AUD-D19-G1-006 (04.11.2026) : quand le profil n'a pas de nom, l'hôte passe
 *  l'adresse e-mail en repli, et la Lage saluait « Schöne Nacht,
 *  p-rolle-verwaltung@josan-test.invalid ». Une adresse n'est pas un prénom :
 *  rien plutôt qu'elle (la salutation reste « Schöne Nacht »). */
export const vorname = (name) => { const w = txt(name).split(/\s+/)[0] || ""; return w.includes("@") ? "" : w; };
