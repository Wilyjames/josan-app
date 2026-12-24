// ============================================================
//  11.11.2026 · LOT G 1 — UNE SAISIE HORS LIGNE N'ÉCRASE JAMAIS EN SILENCE
//  UN CHAMP SENSIBLE (inventaire du 10.11, B3).
//
//  LE FAIT. Au rejeu de la file, la fusion à trois voies (lib/storage.js,
//  `dreiWege`) tranchait un champ changé des DEUX côtés « à l'heure » : la
//  décision la plus récente restait, l'autre partait dans une trace. Une heure
//  réelle saisie hors ligne à 8 h, rejouée à 10 h, pouvait ainsi passer
//  par-dessus la correction faite en ligne à 9 h — ou céder devant elle sans
//  que la personne le voie. Tracé, jamais MONTRÉ.
//
//  LA RÈGLE. Sur les heures, la paie, l'argent, les quantités et les statuts
//  de validation, on ne tranche plus seul : la saisie est GARÉE (elle reste
//  dans la file, entière ; rien n'est écrit au serveur) avec les deux valeurs
//  de chaque champ, et la personne choisit — « Meine Eingabe senden »,
//  « Gespeicherten Wert behalten » ou « Verwerfen » (Papierkorb). Les champs
//  ordinaires (note, commentaire, horodatage) passent comme avant.
//
//  Module PUR, sans import : il ne décide que « ce conflit est-il sensible ? »
//  et « que dire à l'écran ? ». Banc : src/__tests__/lot-g-1111/offline-sensibel.test.js
// ============================================================

/** Domaines où TOUT champ métier est sensible (heures, paie, argent,
 *  quantités, décisions) : seul un champ ORDINAIRE nommé y passe seul. */
const DOMAENE_GANZ = /^(demo:)?state:(ist|anwesen|zeitbefunde|conf|conf2|lohn[a-z_]*|nachweis|azk[a-z_]*|monatsabschluss|bueroabschluss|fuelreq|finanzen|rechnreg|rechnungzuordnung|erloeszuordnung|unterkunft_zahlungen|material|antraege|sonstige_antraege)$/;

/** Champs ordinaires : jamais sensibles, même dans un domaine sensible. */
const FELD_GEWOEHNLICH = /^(ts|am|id|sid|tag|updated_?at|created_?at|geaendert(am|von)?|aktualisiert(am|von)?|bearbeitet(am|von)?|erstellt(am|von)?|von_wem|autor|notiz|notizen|bemerkung|bemerkungen|kommentar|kommentare|hinweis|hinweise|text|titel|beschreibung|gelesen|gesehen|farbe|sortierung|reihenfolge)$/i;

/** Noms de champs sensibles, où qu'ils soient. */
const FELD_SENSIBEL = /^(von|bis|pause|pausen|beginn|ende|start|stop)$|stunde|minute|dauer|arbeitszeit|istzeit|lohn|gehalt|satz$|saetze$|zuschlag|zuschlaege|zulage|abzug|abzuege|vorschuss|betrag|summe|preis|kosten|netto|brutto|euro|iban|zahlung|bezahlt|erstattung|menge|anzahl|stueck|stück|bestand|liter|^km$|kilometer|status|freigabe|freigegeben|genehmig|abgelehnt|entschieden|entscheidung|bestaetig|bestätig|abgeschlossen|gesperrt|storniert|geprueft|geprüft/i;

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const gleich = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Les feuilles qui diffèrent entre deux valeurs : [{pfad, meins, server}].
 *  Une liste est une feuille (elle ne se compare pas élément par élément ici :
 *  la fusion l'a déjà fait quand elle le pouvait). */
export function unterschiede(meins, server, pfad = "", aus = [], tiefe = 0) {
  if (gleich(meins, server)) return aus;
  if ((istObjekt(meins) || meins === undefined) && (istObjekt(server) || server === undefined) && (istObjekt(meins) || istObjekt(server)) && tiefe < 12) {
    const m = meins || {}, s = server || {};
    for (const k of new Set([...Object.keys(m), ...Object.keys(s)])) unterschiede(m[k], s[k], pfad ? pfad + "." + k : k, aus, tiefe + 1);
    return aus;
  }
  aus.push({ pfad: pfad || "(ganz)", meins, server });
  return aus;
}

/** Les segments NOMMÉS d'un chemin (« KW12_0_mo.m1.bis » → [KW12_0_mo, m1, bis] ;
 *  « liste[a7].betrag » → [liste, betrag]). */
const segmente = (pfad) => String(pfad || "").replace(/\[[^\]]*\]/g, "").split(".").filter((s) => s && s !== "(ganz)" && !s.startsWith("(ganz"));

/** Le dernier segment nommé : le champ, tel que la personne le connaît. */
export const feldVon = (pfad) => { const s = segmente(pfad); return s.length ? s[s.length - 1] : ""; };

/** Ce chemin, dans cette clé, est-il un champ sensible ? */
export function istSensibel(key, pfad) {
  const feld = feldVon(pfad);
  if (feld && FELD_GEWOEHNLICH.test(feld)) return false;
  if (DOMAENE_GANZ.test(String(key || ""))) return true;
  return segmente(pfad).some((s) => FELD_SENSIBEL.test(s));
}

// MA-1 24.12 : ce que le SERVEUR écrit lui-même sur une Anfrage neuve (kraftstoff_anfrage_server_zeit, 20261111422300). La réponse perdue en
// route, le téléphone ne le connaît pas : ce n'est la valeur de personne. Pris pour un désaccord, l'envoi restait garé pour toujours.
const SERVER_STEMPEL = /^(demo:)?state:fuelreq$/, STEMPEL_FELD = /^(eingegangenAm|createdAtGeraet)$/;
const vomServer = (key, u) => u.meins === undefined && u.server !== undefined && SERVER_STEMPEL.test(String(key || "")) && STEMPEL_FELD.test(feldVon(u.pfad));

/** Garée avant cette règle, et seulement pour cela : elle repart, et la réunion rejuge tout. */
export const nurServerStempel = (g) => !!g && g.ursache === "sensibel" && !g.weitere && Array.isArray(g.felder) && g.felder.length > 0
  && g.felder.every((f) => f && f.meins === null && f.server !== null && /^anfragen\[[^\]]*\]\./.test(String(f.pfad || "")) && STEMPEL_FELD.test(f.feld));

const KURZ = 160;
const kurz = (x) => {
  if (x === undefined) return null;
  let t; try { t = typeof x === "string" ? x : JSON.stringify(x); } catch { t = String(x); }
  if (t === undefined) return null;
  return t.length > KURZ ? t.slice(0, KURZ) + "…" : t;
};
export const SENSIBEL_MAX_FELDER = 12;

/** Des conflits de la fusion (`{pfad, meins, server}` : le MÊME chemin changé
 *  des deux côtés), ceux qui touchent un champ sensible, feuille par feuille.
 *  Rend `{felder:[{pfad, feld, meins, server}], weitere}` — `felder` borné à
 *  SENSIBEL_MAX_FELDER, valeurs coupées à 160 signes (elles vont dans la file
 *  de l'appareil et à l'écran ; les valeurs entières restent dans la saisie
 *  garée et au serveur). Vide : rien de sensible, la fusion passe. */
export function sensibleKonflikte(key, konflikte) {
  const alle = [];
  for (const k of Array.isArray(konflikte) ? konflikte : []) {
    if (!k) continue;
    const basis = String(k.pfad || "").startsWith("(ganz") ? "" : String(k.pfad || "");
    for (const u of unterschiede(k.meins, k.server, basis)) {
      if (!istSensibel(key, u.pfad) || vomServer(key, u)) continue;
      alle.push({ pfad: u.pfad, feld: feldVon(u.pfad), meins: kurz(u.meins), server: kurz(u.server) });
    }
  }
  return { felder: alle.slice(0, SENSIBEL_MAX_FELDER), weitere: Math.max(0, alle.length - SENSIBEL_MAX_FELDER) };
}

// ------------------------------------------------------------
//  LES MOTS DE L'ÉCRAN (allemand ; passent par tt() chez l'appelant).
// ------------------------------------------------------------
export const SENSIBEL_SATZ = "Offline eingegeben — inzwischen hat jemand anderes denselben Wert geändert. Nichts wurde überschrieben, bitte entscheide:";
export const SENSIBEL_KURZ = "Derselbe Wert wurde inzwischen von jemand anderem geändert — bitte entscheiden";
export const SENSIBEL_MEINS = "Meine Eingabe senden";
export const SENSIBEL_SERVER = "Gespeicherten Wert behalten";
export const SENSIBEL_MEINS_WORT = "deine Eingabe";
export const SENSIBEL_SERVER_WORT = "inzwischen gespeichert";
export const SENSIBEL_LEER = "(leer)";
export const SENSIBEL_WEITERE = "weitere Felder";

const FELD_NAMEN = { von: "Beginn", bis: "Ende", pause: "Pause", betrag: "Betrag", menge: "Menge", anzahl: "Anzahl", status: "Status", stunden: "Stunden", netto: "Netto", brutto: "Brutto", preis: "Preis", liter: "Liter", km: "Kilometer", bezahlt: "Bezahlt", freigabe: "Freigabe" };
/** Le nom lisible d'un champ (« bis » → « Ende ») ; inconnu : le nom tel quel. */
export const feldName = (feld) => FELD_NAMEN[String(feld || "").toLowerCase()] || String(feld || "Wert");

/** Les lignes à montrer pour une entrée garée « sensibel » (telle que la rend
 *  `ausstehendeSchreibungen`) : [{feld, name, pfad, meins, server}], et le
 *  nombre de champs non listés. Tolérante : une entrée sans détail rend []. */
export function sensibelZeilen(eintrag) {
  const g = eintrag && eintrag.geparkt;
  if (!g || g.ursache !== "sensibel") return { zeilen: [], weitere: 0 };
  const felder = Array.isArray(g.felder) ? g.felder : [];
  return {
    zeilen: felder.map((f) => ({ feld: f.feld || "", name: feldName(f.feld), pfad: f.pfad || "", meins: f.meins == null ? null : String(f.meins), server: f.server == null ? null : String(f.server) })),
    weitere: Number.isFinite(g.weitere) ? g.weitere : 0,
  };
}

/** L'entrée (telle que la rend `ausstehendeSchreibungen`) est-elle garée pour un champ sensible ? */
export const istSensibelGeparkt = (x) => !!(x && x.wartetAufBestaetigung && x.geparkt && x.geparkt.ursache === "sensibel");
