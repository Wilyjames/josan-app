// ============================================================
//  REPRISE 15.12.2026 — AUDIT DES CHIFFRES « RESSOURCEN » DU JUMEAU — clé client `hotfix:chiffres_ressourcen_1215`.
//  Fiche : docs/schalter/hotfix-chiffres-ressourcen-1215.md. Rapport : relevé sur les VRAIES données (lecture seule).
//  Ce que la clé corrige (VALEURS et LIBELLÉS seulement, aucune mise en page, aucune écriture) :
//   R1 · Vorausblick › Kraftstoff je KW : « teilweise erfasst · 0 von 7 » et « 0 km · 0 l » quand AUCUN trajet n'a de
//        distance → « nicht erfasst · 0 von 7 Fahrten mit Betrag », sans faux zéro de km ni de litres ;
//   R2 · Vorausblick › Deckung je KW : « −56 · Posten fehlen » alors que le plan les tient (Machbarkeit : 0 fehlen) —
//        la Deckung compte les Posten SANS PERSONNE SÛRE (pièce ou Schein encore offen) : elle le dit ;
//   R3 · Zwilling · Kraftstoff : tuiles « 0 passen / 0 ohne Begründung / 0 Fahrzeug auffällig » sans aucune mesure →
//        « – … nicht gemessen » ; Tankbeleg über der Auszahlung : seulement les Belege ENCORE OUVERTS ; le bouton
//        Lexoffice dit le chiffre du Reiter (à faire), plus « 76 geprüfte Belege » déjà en partie dans Lexoffice ;
//   R4 · Zwilling · Unterkunft : « Jedes gebuchte Bett hat seine Schicht » sans aucune Buchung → la base (0 Buchungen) ;
//   R5 · Zwilling · Material : « Kein Artikel erreicht … » dit sa base (Artikel mit Mindestbestand / ohne) ;
//   R6 · Zwilling · Fuhrpark : « 1 Fahrt braucht … » comptait un Fahrer sur plusieurs jours → « 1 Fahrer · 4 Fahrtage » ;
//        vue TÜV : la flotte hors plan (TÜV abgelaufen, TÜV-Datum fehlt) dite au lieu de « nichts läuft ab » seul ;
//   R7 · Zwilling · Projekte : « 0 Hülle reicht nicht » sans prévision possible → « Prognose noch nicht gemessen » ;
//   R8 · Zwilling · LN / LN-Postfach : un jour couvert par un LN de Box accepté (LN-Management : « akzeptiert », pas dû)
//        n'est plus compté « erwartet / überfällig » ;
//   R9 · Zwilling · Wirtschaftlichkeit / Defizite : sans aucun Erlös erfasst, « 0 € Gewinn », « 0 im Minus » → « nicht
//        gemessen ».
//  AUS (absente, « aus », autre valeur, carte illisible) : chaque fonction rend son entrée telle quelle — l'app
//  d'aujourd'hui, à l'octet. Pur : aucun React, aucun DOM ; ne lève jamais. Aucun montant de paie n'est lu ni montré.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const RESSOURCEN_SCHALTER = "hotfix:chiffres_ressourcen_1215";
export const NICHT_GEMESSEN = "nicht gemessen";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function ressourcenAn() {
  try { return schalterAn(RESSOURCEN_SCHALTER) === true; } catch { return false; }
}

const ganz = (x) => (Number.isFinite(Number(x)) && x !== null && x !== "" ? Math.round(Number(x)) : null);
const de = (n) => Number(n).toLocaleString("de-DE");
const mehr = (n, eins, viele) => (n === 1 ? eins : viele);

// ------------------------------------------------------------ R1 · Kraftstoff je KW (vorausO2.js, kraftstoffKachel)
/**
 * La tuile « unbekannt » de la Kraftstoff-Prognose. `u` : la tuile d'hier (lesbarZahlen1215#kraftstoffUnbekannt) ;
 * `w` : la semaine (kraftstoffJeKw). Aucun trajet chiffré : « nicht erfasst · 0 von n Fahrten mit Betrag », et les km/l
 * seulement s'ils sont connus (> 0) — un total de 0 km fait de trajets sans distance n'est pas une mesure.
 */
export function kraftstoffKachel1215(u, w) {
  try {
    if (!u || !ressourcenAn() || !w) return u;
    const n = ganz(w.fahrten), offen = ganz(w.offen);
    if (!(n > 0) || offen == null) return u;
    const mit = n - Math.min(n, offen);
    if (mit > 0) return u;
    const km = Number(w.km), l = Number(w.liter);
    const teile = [`nicht erfasst · 0 von ${de(n)} ${mehr(n, "Fahrt", "Fahrten")} mit Betrag`];
    if (km > 0) teile.push(`${de(Math.round(km))}\u00a0km`);
    if (l > 0) teile.push(`${de(Math.round(l))}\u00a0l`);
    return { ...u, fuss: teile.join(" · ") };
  } catch { return u; }
}

// ------------------------------------------------------------ R2 · Deckung je KW (VorausblickPremium.jsx)
/** Le mot du chiffre fort et du pied de la tuile Deckung : `alt` (« Posten fehlen ») sous AUS. */
export function deckungWort1215(n, alt) {
  try { return ressourcenAn() ? "Posten noch nicht sicher besetzt" : alt; } catch { return alt; }
}
/** Le pied de la tuile Deckung : la même unité que la Machbarkeit (« noch nicht sicher besetzt »), sous AUS `alt`. */
export function deckungFuss1215(w, alt) {
  try {
    if (!ressourcenAn() || !w || !(w.defizit > 0)) return alt;
    return [`Posten noch nicht sicher besetzt · Bedarf ${w.bedarf} Posten`, (w.funktionen || []).slice(0, 2).map((f) => f.funktion).join(", ")].filter(Boolean).join(" · ");
  } catch { return alt; }
}

// ------------------------------------------------------------ R3 · Zwilling · Kraftstoff (kraftstoffZwilling.js)
/** N6 24.12 : « 2 × Adresse fehlt » ; die Gründe kommen aus der geplanten Fahrt (kraftstoffZwilling.js#ohnePlanGrund). */
const gruendeText = (m) => { const g = Object.entries(m.gruende || {}).sort((x, y) => y[1] - x[1]); return g.length ? g.map(([w, n]) => `${de(n)} × ${w}`).join(", ") : `${de(m.ohnePlan)} ohne Betrag aus dem Plan`; };
/**
 * Le Befund du Leitstand Kraftstoff, corrigé. `b` : le Befund d'hier ; `m` : ce que la règle a mesuré en passant
 * ({ eingereicht, vergleichbar, ohnePlan, fzGemessen, belegZu:Set(keys), lexofficeZahl }).
 */
export function kraftstoffBefund1215(b, m) {
  try {
    if (!b || !ressourcenAn() || !m) return b;
    const zu = m.belegZu instanceof Set ? m.belegZu : new Set();
    const zeilen = (b.zeilen || []).filter((z) => !zu.has(z.key));
    const belegOffen = zeilen.filter((z) => z.rang === 2).length;
    const ohne = (b.zahlen && b.zahlen[1] && b.zahlen[1].n) || 0;
    const fzAuff = (b.zahlen && b.zahlen[2] && b.zahlen[2].n) || 0;
    const begruendet = zeilen.filter((z) => z.rang === 1).length;
    const keinVergleich = m.eingereicht > 0 && !m.vergleichbar;
    const zahlen = [
      keinVergleich ? { n: "–", text: `passen zum Plan — ohne Vergleich: ${gruendeText(m)}`, ton: "info" } : b.zahlen[0],
      keinVergleich ? { n: "–", text: "ohne Begründung — erst mit dem geplanten Weg", ton: "info" } : b.zahlen[1],
      !m.fzGemessen ? { n: "–", text: "Fahrzeug auffällig — braucht zwei Tankbelege mit Kilometerstand", ton: "info" } : b.zahlen[2],
    ];
    const titel = ohne ? b.titel : begruendet ? b.titel
      : belegOffen ? `${belegOffen} offene${belegOffen === 1 ? "r" : ""} Tankbeleg${belegOffen === 1 ? "" : "e"} über der Auszahlung (noch nicht geprüft)`
        : fzAuff ? (/Tankbeleg/.test(String(b.titel)) ? `${fzAuff} ${fzAuff === 1 ? "Fahrzeug verbraucht" : "Fahrzeuge verbrauchen"} auffällig anders als geplant` : b.titel)
          : keinVergleich ? `${de(m.eingereicht)} offene ${mehr(m.eingereicht, "Anfrage", "Anfragen")}: noch kein Vergleich mit dem Plan (${gruendeText(m)})`
            : /Tankbeleg/.test(String(b.titel)) ? "Alle offenen Anfragen passen zum geplanten Weg" : b.titel;
    const ruhigText = keinVergleich ? `${de(m.eingereicht)} offene ${mehr(m.eingereicht, "Anfrage", "Anfragen")}: noch kein Vergleich mit dem Plan (${gruendeText(m)})` : b.ruhigText;
    let aktion = b.aktion;
    if (aktion && Number.isInteger(m.lexofficeZahl)) aktion = m.lexofficeZahl > 0 ? { ...aktion, text: `${de(m.lexofficeZahl)} ${mehr(m.lexofficeZahl, "Beleg wartet", "Belege warten")} im Lexoffice-Reiter` } : null;
    return { ...b, titel, ruhig: !zeilen.length, ruhigText, zahlen, zeilen, aktion };
  } catch { return b; }
}

// ------------------------------------------------------------ R4 · Zwilling · Unterkunft (unterkunftZwilling.js)
/** Sans aucune Buchung dans les 14 jours, la ligne calme dit sa base. `n` : { haeuser, buchungen }. */
export function unterkunftBefund1215(b, n) {
  try {
    if (!b || !ressourcenAn() || !n || !b.ruhig || n.buchungen > 0) return b;
    return { ...b, ruhigText: `Keine Buchung in den nächsten 14 Tagen — ${de(n.haeuser)} ${mehr(n.haeuser, "Unterkunft", "Unterkünfte")} erfasst, nichts zu prüfen` };
  } catch { return b; }
}

// ------------------------------------------------------------ R5 · Zwilling · Material (materialZwilling.js)
/** La ligne calme dit combien d'articles ont un Mindestbestand (les autres ne sont pas prévus). */
export function materialBefund1215(b, inventar) {
  try {
    if (!b || !ressourcenAn() || !b.ruhig || !Array.isArray(inventar)) return b;
    const alle = inventar.filter(Boolean).length;
    const mit = inventar.filter((a) => a && a.mindest != null && a.mindest !== "" && Number.isFinite(+a.verfuegbar)).length;
    if (mit === alle) return { ...b, ruhigText: `${b.ruhigText} (${de(alle)} Artikel mit Mindestbestand)` };
    return { ...b, ruhigText: `${b.ruhigText} — geprüft: ${de(mit)} von ${de(alle)} Artikeln; ${de(alle - mit)} ohne Mindestbestand ${NICHT_GEMESSEN}` };
  } catch { return b; }
}

// ------------------------------------------------------------ R6 · Zwilling · Fuhrpark (fuhrparkZwilling.js)
/**
 * `liste` : les besoins montrés (un Fahrer, une semaine, n jours). Le titre compte des Fahrer et des Fahrtage ; la vue
 * TÜV dit aussi la flotte hors plan. `flotte` : { abgelaufen, ohneDatum } (véhicules non stillgelegt) ou null.
 */
export function fuhrparkBefund1215(b, liste, view, flotte) {
  try {
    if (!b || !ressourcenAn()) return b;
    let aus = b;
    if (Array.isArray(liste) && liste.length) {
      const tage = liste.reduce((s, x) => s + ((x && (x.betroffen || x.tage)) || []).length, 0);   // A4 23.12 : les jours touchés, et chaque Fahrer une seule fois
      const wer = new Set(liste.map((x, i) => (x && (x.maId || x.name)) || i)).size;
      aus = { ...aus, titel: `${de(wer)} ${mehr(wer, "Fahrer braucht", "Fahrer brauchen")} eine Entscheidung vor der Schicht (${de(tage)} ${mehr(tage, "Fahrtag", "Fahrtage")})` };
    }
    if (view === "fzwartung" && aus.ruhig && flotte) {
      const teile = [];
      if (flotte.abgelaufen) teile.push(`${de(flotte.abgelaufen)} ${mehr(flotte.abgelaufen, "Fahrzeug", "Fahrzeuge")} mit abgelaufenem TÜV ohne geplante Fahrt`);
      if (flotte.ohneDatum) teile.push(`${de(flotte.ohneDatum)} ohne TÜV-Datum (${NICHT_GEMESSEN})`);
      if (teile.length) aus = { ...aus, ruhigText: `TÜV gegen die künftigen Schichten: keine geplante Fahrt betroffen · ${teile.join(" · ")}` };
    }
    return aus;
  } catch { return b; }
}

/** La flotte hors plan : TÜV dépassé à `heute` (jour ISO) ou sans date ; les véhicules stillgelegt ne comptent pas. */
export function flotteTuev1215(fahrzeuge, heute) {
  try {
    if (!ressourcenAn() || !Array.isArray(fahrzeuge) || !/^\d{4}-\d{2}-\d{2}/.test(String(heute || ""))) return null;
    let abgelaufen = 0, ohneDatum = 0;
    for (const f of fahrzeuge) {
      if (!f || f.geloescht || /stillgelegt/i.test(String(f.status || ""))) continue;
      const t = String(f.tuevBis || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) ohneDatum++;
      else if (t < String(heute).slice(0, 10)) abgelaufen++;
    }
    return { abgelaufen, ohneDatum };
  } catch { return null; }
}

// ------------------------------------------------------------ R7 · Zwilling · Projekte (projekteZwilling.js)
/** `ohnePrognose` : les projets actifs dont la prévision n'est pas encore possible (période entamée < 10 %). */
export function projekteBefund1215(b, ohnePrognose) {
  try {
    if (!b || !ressourcenAn() || !(ohnePrognose > 0) || !Array.isArray(b.zahlen) || !b.zahlen[0]) return b;
    const zahlen = b.zahlen.slice(), prog = `Prognose für ${de(ohnePrognose)} ${mehr(ohnePrognose, "Projekt", "Projekte")} noch ${NICHT_GEMESSEN}`;
    zahlen[0] = { ...zahlen[0], text: `${zahlen[0].text} · ${prog}` };
    // calme : « bleiben bis zum Ende in ihrer LV-Hülle » n'est pas mesuré tant que la prévision manque
    return b.ruhig ? { ...b, zahlen, ruhigText: `Keine geplante Funktion außerhalb des LV — LV-Hülle bis zum Ende: ${prog}` } : { ...b, zahlen };
  } catch { return b; }
}

// ------------------------------------------------------------ R8 · Zwilling · LN (lnZwilling.js)
/** Le LN-Management tient déjà ce jour pour réglé (LN de Box accepté, LN dérivé signé) ou non dû : le jumeau ne l'attend plus. */
export function lnSchonDa1215(e) {
  try {
    if (!e || !ressourcenAn()) return false;
    return e.needsLn === false || e.lnStatus === "akzeptiert" || e.lnStatus === "unterschrieben";
  } catch { return false; }
}

/**
 * R10 · Le titre du LN-Postfach / LN-Management dit ce qui est compté : « Kein erwarteter LN offen » ou « Alle LN geprüft
 * und im Zeitplan » au-dessus de lignes « ohne Gewohnheit » (LN pas encore là, Rücklauf inconnu) devient le compte de
 * ces lignes. Les autres titres comptent déjà leur catégorie : inchangés.
 */
export function lnTitel1215(b) {
  try {
    if (!b || !ressourcenAn() || !Array.isArray(b.zeilen)) return b;
    const ohne = b.zeilen.filter((z) => z && z.klein === "ohne Gewohnheit").length;
    if (!ohne || (b.titel !== "Kein erwarteter LN offen" && b.titel !== "Alle LN geprüft und im Zeitplan")) return b;
    return { ...b, titel: `${de(ohne)} LN noch nicht da — Rücklauf ${NICHT_GEMESSEN} (weniger als 3 frühere Rückläufe)` };
  } catch { return b; }
}

// ------------------------------------------------------------ R9 · Zwilling · Wirtschaft / Defizite (geldZwilling.js)
/** `mitErloes` : les lignes (Baustellen) qui ont un Erlös ; `alle` : les lignes montrées. Sans aucun Erlös : « nicht gemessen ». */
export function wirtschaftBefund1215(b, mitErloes, alle) {
  try {
    if (!b || !ressourcenAn() || mitErloes > 0 || !(alle > 0)) return b;
    return { ...b, titel: `Prognose der nächsten 8 Wochen: ${NICHT_GEMESSEN} — kein Erlös erfasst (${de(alle)} ${mehr(alle, "Baustelle", "Baustellen")})`,
      zahlen: [
        { n: "–", text: `${(b.zahlen && b.zahlen[0] && b.zahlen[0].text) || "Gewinn bis heute"} — ${NICHT_GEMESSEN}, kein Erlös`, ton: "info" },
        { n: "–", text: `Prognose 8 Wochen — ${NICHT_GEMESSEN}`, ton: "info" },
        { n: "–", text: `Prognose im Minus — ${NICHT_GEMESSEN}`, ton: "info" },
      ] };
  } catch { return b; }
}
export function defizitBefund1215(b, mitErloes, ohneErloes) {
  try {
    if (!b || !ressourcenAn() || mitErloes > 0 || !(ohneErloes > 0) || !Array.isArray(b.zahlen)) return b;
    const zahlen = b.zahlen.slice();
    zahlen[0] = { n: "–", text: `im Minus — ${NICHT_GEMESSEN}, kein Erlös erfasst`, ton: "info" };
    zahlen[1] = { n: "–", text: `Verlust gesamt — ${NICHT_GEMESSEN}`, ton: "info" };
    return { ...b, titel: `Defizit ${NICHT_GEMESSEN} — ${de(ohneErloes)} ${mehr(ohneErloes, "Baustelle", "Baustellen")} ohne Erlös`, zahlen };
  } catch { return b; }
}

