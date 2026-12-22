// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — LE CONTRAT DE L'ÉTAT COMMUN (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md).
//  Clé planspiel:plan_konzept_1222 (AUS : personne ne charge ce dossier). FEUILLE : aucun import, ni React, ni réseau, ni horloge.
//  Toutes les fenêtres du plan LISENT cet état ; aucune ne recalcule un Soll, un Ist, un goulot ou une somme.
//  Donnée d'essai : _probe.js (inventée, même forme). L'état réel : stand.js.
//
//  stand = {
//    vertrag, gelesenAm (ISO | null), kw ("KW 52"), fenster { montag, bis, vorschau, text },
//                                 fenster.text : la plage de jours à écrire À CÔTÉ de chaque Ist (« bis gestern », « bis heute », « ganze Woche » …)
//    glieder[7]      Glied      = { nr, key, label, profil, messung, verlustStunden, offenStunden, engpass, nochNichtFaellig, totzeit, totzeitFehlt, schaetzung?, sollWoche? }
//                                 sollWoche (maillon 1, contrat) : l'enveloppe de la semaine ENTIÈRE tant qu'elle court ; aucun écart n'en est tiré
//                                 nochNichtFaellig : le Soll vaut 0 parce que rien n'est encore dû → écrire « noch nicht fällig », pas « Ziel 0 Std. »
//                                 schaetzung (l'observateur) = { ist, von, bis, text } : à montrer « geschätzt » à côté de l'Ist prouvé
//    bedingungen[8]  Bedingung  = { key, label, profil, messung, faelle, totzeit }
//    profile[15]     Profil     = { key, label, glieder[nr], bedingung, messung, faelle, gewicht (0..1 | null), ziele[], totzeit }
//                                 ziele, aktionen (≤ 3), alleWahr : mesurés pour le profil du compte seulement (ziele.js) ; ailleurs ziele = [] = pas lu
//    projekte[]      Projekt    = { id, name, glieder[7], stunden, verlustStunden, offenStunden, schichten[id], rest[] }
//                                 le maillon 6 (Lohn) n'a jamais de chiffre par projet ni par Schicht : nichtGelesen le dit
//    schichten[]     Schicht    = { id, datum, baustelle, projekt (id), stunden, stufen { 1..7: "ja"|"offen"|"nein"|null },
//                                   verlorenAn (nr | null), offenAn (nr | null), bedingungen { [key]: "blockiert"|"frei"|null } }
//                                 + verlustAn [{ profil, stunden }] : à qui revient l'heure perdue (la cause ; sinon celui qui tient le maillon)
//                                 + faellig (le jour est échu), gezaehlt (entre dans les sommes ; une Schicht à venir : non),
//                                 zeit { von, bis }, funktion, besetzt (bool) — jamais un nom de personne, ni un identifiant de personne
//    engpass         { nr, key, label, profil, regel "unter_soll"|"verlust", stunden, satz, wege[{ nr, label, stunden }],
//                      ursachen[{ regel, text, profil, stunden }] | null (cas pas lus) } | null
//    summe           { stunden, verlust, offen, projekte, schichten, organisation, stimmt } (voir SUMME plus bas)
//    nichtGelesen[]  { quelle, text }
//  }
//
//  MESURE = { soll, sollHerkunft, ist, istQuelle, istZeit, geschaetzt, abstandStunden, einheit, nichtGelesen? }
//   · soll, ist       : dans `einheit` ("h", "Fälle", …) ; pas lu = null + nichtGelesen: "<source>" ; JAMAIS un 0 inventé ;
//   · sollHerkunft    : { rang 1..6, key, text, stand, erreichbar, anteil, wochen, nieErreicht, gedeckelt? } | null (les six rangs du concept, ch. 4) ;
//  glied.vertragsZiel (facultatif) = { stunden, woche, stand, geplant? } : le Ziel du contrat, dit même quand un autre rang commande ou que le plan ne l'atteint pas ;
//  « Woher kommt diese Zahl? » au clic (source, population, jours, fuseau, chantier, plan, état exigé, unité, responsable, dernière lecture) : nachweis.js
//   · ist             : ce qui est PROUVÉ (les heures encore en route sont à part, `offenStunden`) — comme le Leitstand ;
//   · geschaetzt      : true = valeur de l'observateur (la mesure arrive tard) ; elle n'entre jamais dans le goulot ;
//   · abstandStunden  : SIGNÉ, + = mauvais, partout : maillon = Soll − Ist, les heures offen comblant jusqu'au Soll (0) ; condition (heures bloquées, « weniger ist
//                       besser ») = Ist − Soll. null si l'écart ne se traduit pas en heures (alors `abstand`, dans l'unité propre).
//  glied.nichtErfasstStunden (facultatif) : le magasin est LU, mais aucune heure n'est encore jugée (LN en route) : « noch nicht erfasst · N Std. warten », jamais « nicht gelesen » ni un Ist.
//  stand.wirdGelesen : les entrées encore en route (["Wochenplan", "Bestätigungen", "Offene Fälle"]) ; sans plan ou sans confirmations, AUCUN chiffre. L'état est une fonction
//    pure de ses entrées : même entrées, même état, quel que soit l'ordre d'arrivée (reihenfolge-1222.test.js).
//  Condition sans cas : 0 seulement si toutes ses règles ont été mesurées ; sinon ist null et nichtGelesen dit quelles règles manquent.
//  totzeit (temps mort) = { medianStunden, p90Stunden, wartend, aeltesteStunden, beobachter, text, weitere[] } | null = nicht gemessen ; glied.totzeitFehlt dit alors pourquoi (la donnée qui manque)
//  « verlustStunden » est autre chose : les heures perdues À ce maillon. C'est elle qui s'additionne d'un niveau à l'autre
//  (Σ des 7 maillons = Lücke de l'entreprise = Beauftragt − bout de la chaîne).
// ============================================================
export const VERTRAG = 1;
export const PLAN_SCHALTER = "planspiel:plan_konzept_1222";

/** Les 7 maillons — mêmes clés, libellés et profils que zwillingRegler/stundenKette.js#GLIEDER (égalité prouvée par le banc). */
export const GLIEDER = Object.freeze([
  { nr: 1, key: "beauftragt", label: "Beauftragt", profil: "projektmanager" },
  { nr: 2, key: "geplant", label: "Geplant", profil: "einsatzleiter" },
  { nr: 3, key: "bestaetigt", label: "Bestätigt", profil: "einsatzleiter" },
  { nr: 4, key: "durchgefuehrt", label: "Durchgeführt", profil: "einsatzleiter" },
  { nr: 5, key: "nachgewiesen", label: "Nachgewiesen", profil: "lnb" },
  { nr: 6, key: "freigegeben", label: "Freigegeben", profil: "lohn" },
  { nr: 7, key: "bilanz", label: "Bilanz", profil: "projektmanager" },
].map(Object.freeze));

/** Les 8 conditions — mêmes clés que stundenKette.js#BEDINGUNGEN (égalité prouvée par le banc). */
export const BEDINGUNGEN = Object.freeze([
  { key: "person_regel", label: "Person in Regel", profil: "verwaltung" },
  { key: "einweisung", label: "Person eingewiesen", profil: "qm" },
  { key: "fahrzeug", label: "Fahrzeug und Fahrer", profil: "fuhrpark" },
  { key: "fahrt", label: "Fahrt", profil: "fahrgemeinschaft" },
  { key: "unterkunft", label: "Unterkunft", profil: "unterkunft" },
  { key: "material", label: "Material", profil: "material" },
  { key: "kraftstoff", label: "Kraftstoff", profil: "kraftstoff" },
  { key: "system", label: "System", profil: "master" },
].map(Object.freeze));

/** Les 15 profils (concept ch. 11), dans l'ordre de PROFIL_REGELKREISE (égalité prouvée par le banc). */
export const PROFILE = Object.freeze(["chefin", "teamleiter", "master", "einsatzleiter", "lohn", "verwaltung", "lnb", "projektmanager",
  "kraftstoff", "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "qm", "statistiker"]);

/** Les six rangs du Soll (concept ch. 4), en mots simples. */
export const HERKUNFT = Object.freeze({
  leitung: { rang: 1, text: "Von der Leitung festgelegt" },
  vertrag: { rang: 2, text: "Aus dem Vertrag" },
  fristen: { rang: 3, text: "Aus bekannten Fristen" },
  gesamt: { rang: 4, text: "Aus dem Gesamtziel abgeleitet" },
  historie: { rang: 5, text: "Bester gehaltener Wert" },
  start: { rang: 6, text: "Startwert" },
});
export function herkunft(key, { stand = null, erreichbar = null } = {}) {
  const h = HERKUNFT[key];
  return h ? { rang: h.rang, key, text: h.text, stand, erreichbar } : null;
}

const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const R1 = (x) => Math.round(x * 10) / 10;

/** Une mesure au contrat. Sans Ist : `nichtGelesen` nomme la source (jamais un 0). `offen` : heures en route (déjà hors de l'Ist). */
export function messung({ soll = null, sollHerkunft = null, ist = null, istQuelle = null, istZeit = null, geschaetzt = false,
  einheit = "h", offen = 0, wenigerIstBesser = false, nichtGelesen = null } = {}) {
  const s = zahl(soll), i = zahl(ist);
  // les heures en route comblent le Soll, elles ne le dépassent jamais (rien de dû : pas de faux « 400 h d'avance »)
  const unterwegs = s == null || i == null ? 0 : Math.min(zahl(offen) || 0, Math.max(0, s - i));
  const abstand = s == null || i == null ? null : R1(wenigerIstBesser ? i - s : s - i - unterwegs);
  const m = { soll: s, sollHerkunft: s == null ? null : sollHerkunft, ist: i, istQuelle: i == null ? null : istQuelle, istZeit: i == null ? null : istZeit,
    geschaetzt: i != null && geschaetzt === true, abstandStunden: einheit === "h" ? abstand : null, einheit };
  if (einheit !== "h") m.abstand = abstand;
  if (i == null) m.nichtGelesen = nichtGelesen || istQuelle || "Quelle unbekannt";
  return m;
}

// ------------------------------------------------------------
//  SUMME — l'addition exacte, en MINUTES ENTIÈRES (un dixième d'heure = 6 minutes : aucun arrondi ne se cache).
//   summe.verlust   = heures perdues de l'entreprise (= Lücke du Leitstand)
//   summe.projekte  = { stunden, rest }          Σ projets + rest === verlust
//   summe.schichten = { stunden, rest, gruende[{ text, stunden }] }   Σ Schichten + rest === verlust ; chaque reste est nommé
//   summe.organisation = { je: [{ profil, stunden }], ohneSchicht[{ profil, text, stunden }], rest }   Σ profils + rest === verlust
//     (l'Abteilung de l'app EST le profil : FUNKTION_ABTEILUNG) ; la descente jusqu'à l'étape : organisation.js
// ------------------------------------------------------------
export const minuten = (stunden) => Math.round((zahl(stunden) || 0) * 60);
export const stundenAus = (min) => Math.round((min / 60) * 100) / 100;

/** Une case d'addition : le tout, ses parties, et le reste TOUJOURS visible. `gruende` : [{ text, stunden }] ; ce qui n'est pas expliqué s'appelle « nicht zuordenbar ». */
export function addition(ganzes, teile, gruende = [], toleranz = 3) {   // toleranz : minutes qu'un arrondi au dixième peut expliquer (3 par valeur arrondie)
  const g = minuten(ganzes), t = teile.reduce((s, x) => s + minuten(x), 0), rest = g - t;
  const nennt = gruende.map((x) => ({ text: x.text, min: minuten(x.stunden) })).filter((x) => x.min);
  const unerklaert = rest - nennt.reduce((s, x) => s + x.min, 0);
  if (unerklaert) nennt.push({ text: Math.abs(unerklaert) <= toleranz ? "Rundung" : "nicht zuordenbar", min: unerklaert });
  return { stunden: stundenAus(t), rest: stundenAus(rest), gruende: nennt.map((x) => ({ text: x.text, stunden: stundenAus(x.min) })) };
}

// ------------------------------------------------------------
//  LE CONTRÔLEUR : chaque fenêtre peut vérifier un état (le réel comme sa donnée d'essai). [] = conforme.
// ------------------------------------------------------------
function messungFehler(m, wo) {
  const f = [];
  if (!m || typeof m !== "object") return [`${wo}: keine Messung`];
  for (const k of ["soll", "sollHerkunft", "ist", "istQuelle", "istZeit", "geschaetzt", "abstandStunden", "einheit"]) if (!(k in m)) f.push(`${wo}: Feld ${k} fehlt`);
  if (m.ist == null && !m.nichtGelesen) f.push(`${wo}: ohne Ist und ohne „nicht gelesen“`);
  if (m.ist != null && !m.istQuelle) f.push(`${wo}: Ist ohne Quelle`);
  if (m.ist != null && !m.istZeit) f.push(`${wo}: Ist ohne Uhrzeit`);
  if (m.soll != null && !(m.sollHerkunft && m.sollHerkunft.rang >= 1 && m.sollHerkunft.rang <= 6)) f.push(`${wo}: Soll ohne Herkunft`);
  if (m.einheit !== "h" && m.abstandStunden != null) f.push(`${wo}: Stunden bei Einheit ${m.einheit}`);
  return f;
}

/** La plage de jours que mesurent les Ist, en mots : deux écrans qui s'arrêtent à deux jours différents doivent se voir. */
export function fensterText(fenster, heute = "", bisJetzt = false) {
  if (!fenster || !fenster.montag) return null;
  if (fenster.vorschau) return "ganze Woche, Vorschau";
  const { montag, bis } = fenster, tag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  if (!bis) return null;
  if (bis < montag) return "noch kein Tag abgeschlossen";
  if (bisJetzt && bis === heute) return "bis jetzt";   // fix:ein_fenster_1222 : les Schichten finies de la journée comptent
  if (bis >= tag(montag, 6)) return "ganze Woche";
  if (heute && bis === heute) return "bis heute";
  if (heute && bis === tag(heute, -1)) return "bis gestern";
  return `bis ${bis.slice(8, 10)}.${bis.slice(5, 7)}.${bis.slice(0, 4)}`;
}
export function standPruefen(s) {
  if (!s || typeof s !== "object") return ["kein Stand"];
  const f = [];
  for (const k of ["vertrag", "gelesenAm", "kw", "glieder", "bedingungen", "profile", "projekte", "schichten", "engpass", "summe", "nichtGelesen"]) if (!(k in s)) f.push(`Feld ${k} fehlt`);
  if (f.length) return f;
  if (s.fenster && !s.fenster.text) f.push("fenster: Text fehlt");
  const gleich = (name, liste, soll) => { const a = liste.map((x) => x.key).join(), b = soll.join(); if (a !== b) f.push(`${name}: ${a} statt ${b}`); };
  gleich("glieder", s.glieder, GLIEDER.map((g) => g.key));
  gleich("bedingungen", s.bedingungen, BEDINGUNGEN.map((b) => b.key));
  gleich("profile", s.profile, [...PROFILE]);
  for (const [n, l] of [["glieder", s.glieder], ["bedingungen", s.bedingungen], ["profile", s.profile]]) for (const x of l) f.push(...messungFehler(x.messung, `${n}.${x.key}`));
  for (const p of s.projekte) for (const g of p.glieder) f.push(...messungFehler(g.messung, `projekt ${p.id}.${g.key}`));
  // une heure ne renaît pas en route : ce qui passe un maillon (Ist + offen) ne dépasse jamais ce qui a passé le précédent ; prouvé ≤ durchgeführt
  const fluss = (glieder, wo) => {
    let v = null;
    for (const g of glieder) {
      const i = zahl(g.messung.ist); if (i == null || g.messung.geschaetzt || g.messung.einheit !== "h") continue;
      const da = i + (zahl(g.offenStunden) || 0);
      if (v && da > v.da + 0.15) f.push(`${wo}„${g.label}“ ${R1(da)} Std. ist mehr als „${v.label}“ ${R1(v.da)} Std.`);
      else if (v && g.nr === 5 && v.nr === 4 && i > v.ist + 0.15) f.push(`${wo}„${g.label}“ ${R1(i)} Std. ist mehr als „${v.label}“ ${R1(v.ist)} Std.`);
      v = { nr: g.nr, label: g.label, da, ist: i };
    }
  };
  fluss(s.glieder, ""); for (const p of s.projekte) fluss(p.glieder, `Projekt ${p.id}: `);
  if (s.engpass && s.glieder.filter((g) => g.engpass).map((g) => g.nr).join() !== String(s.engpass.nr)) f.push("engpass: Glied nicht markiert");
  // l'addition
  const S = s.summe;
  if (S.verlust != null) {
    const v = minuten(S.verlust);
    const eben = (name, teile, rest) => { const t = teile.reduce((a, x) => a + minuten(x), 0) + minuten(rest); if (t !== v) f.push(`Summe ${name}: ${stundenAus(t)} statt ${S.verlust}`); };
    eben("Glieder", s.glieder.map((g) => g.verlustStunden), 0);
    eben("Projekte", s.projekte.map((p) => p.verlustStunden), S.projekte.rest);
    eben("Schichten", s.schichten.filter((x) => x.verlorenAn != null && x.gezaehlt !== false).map((x) => x.stunden), S.schichten.rest);
    eben("Organisation", S.organisation.je.map((o) => o.stunden), S.organisation.rest);
    for (const n of ["projekte", "schichten", "organisation"]) if (minuten(S[n].rest) !== S[n].gruende.reduce((a, g) => a + minuten(g.stunden), 0)) f.push(`Summe ${n}: Rest ohne Grund`);
  }
  return f;
}
