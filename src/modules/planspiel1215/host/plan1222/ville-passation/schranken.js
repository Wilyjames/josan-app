// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — CE QUI EST AUTORISÉ POUR CHAQUE GESTE, PUR (concept V2 §14.6).
//  Cinq barrières, dans l'ordre du concept : la règle propre au geste, le droit, les clés, le niveau (et d'où il vient), l'accord ou
//  l'opposition. Le verdict est celui de la V2 (ausfuehrung/tore.js : torPruefen) ; ici on dit seulement à quelle barrière il s'arrête.
//  Rien n'est lancé d'ici, aucune clé ni aucun niveau ne change.
// ============================================================
import { INVENTAR } from "../../../../autopilotRessourcen/inventar.js";
import { AUTOPILOT_REGEL, WEITERE_GESTEN, autopilotLage, gesteBeschreiben, torPruefen } from "../../../../v2/ausfuehrung/tore.js";

const BEREICH = { res: "Ressourcen", plan: "Planung", verw: "Verwaltung", geld: "Geld", ln: "Leistungsnachweise", lohn: "Lohn", komm: "Kommunikation", terrain: "Baustelle", netz: "Netz" };
/** Les noms simples des gestes de l'inventaire (l'inventaire parle d'écrans et de familles serveur). */
export const NAME = Object.freeze({
  "res-aufgabe-fakt": "Aufgabe aus einer Meldung machen", "res-aufgabe-material": "Aufgabe aus einer Materialmeldung machen", "res-psa-mindest": "Schutzausrüstung nachbestellen", "res-fg-analyse": "Fahrgemeinschaften berechnen",
  "res-miete-glocken": "An Mietende und Kaution erinnern", "res-fz-bedarf-glocke": "Fehlendes Fahrzeug melden", "res-tuev-60": "An TÜV und Führerschein erinnern", "res-uk-familien": "Fehlendes und leeres Bett melden", "res-psa-signatur": "An Unterschrift erinnern",
  "res-panne-werkstatt": "Fahrzeug auf „Werkstatt“ stellen", "res-uk-auszug": "Auszug eintragen", "res-uk-nachfassen": "Alten Bettbedarf nachfragen", "res-mieteende-projekt": "Miete am Baustellenende beenden", "res-anfrage-zuordnen": "Fahrzeuganfrage beantworten",
  "res-fz-bedarf-zuordnen": "Fahrzeug zuordnen", "res-fg-bestaetigen": "Fahrgemeinschaft bestätigen", "res-versicherung-frist": "An Versicherung erinnern", "res-bussgeld-abzug": "Bußgeld vom Lohn abziehen", "res-kaution-abzug": "Kaution vom Lohn abziehen",
  "res-verlust-verschuldet": "Verlorenes Material berechnen", "res-reparatur-freigabe": "Reparatur freigeben", "res-protokoll-signatur": "Übergabeprotokoll unterschreiben", "res-rueckgabe-freigabe": "Rückgabe von Material freigeben", "res-radar-rueckgabe": "Material zurückbuchen",
  "res-uk-buchen": "Unterkunft buchen", "res-uk-plan-erkennung": "„Unterkunft fehlt“ melden", "res-kaution-erstattet": "Kaution als erstattet eintragen", "res-psa-geliefert": "Lieferung eintragen",
  tausch_umsetzen: "Schichttausch in den Plan eintragen", dokument_anfordern: "Fehlendes Dokument anfordern", sicherheitsrisiko_melden: "Sicherheitsrisiko melden", lexoffice_freigabe: "Tankbeleg an Lexoffice senden",
});
const WEITERE_PROFIL = { tausch_umsetzen: "einsatzleiter", dokument_anfordern: "verwaltung", sicherheitsrisiko_melden: "verwaltung", lexoffice_freigabe: "kraftstoff" };
/** Les gestes d'un bâtiment : ceux que l'app connaît, rien d'inventé. */
export const gestenFuer = (profil) => [...INVENTAR.filter((e) => e.profil === profil && NAME[e.id]).map((e) => e.id), ...Object.keys(WEITERE_GESTEN).filter((g) => WEITERE_PROFIL[g] === profil)];

const STUFE = { 1: "Josan informiert", 2: "Josan schlägt vor", 3: "Josan macht es nach deinem Ja", 4: "Josan handelt, du kannst widersprechen", 5: "Josan passt auch seine Schwellen an" };
export const BARRIEREN = Object.freeze(["Regel", "Recht", "Schalter", "Stufe", "Ja oder Einspruch"]);
const GRUND1 = { mensch: "Dieser Schritt bleibt bei einem Menschen.", netz: "Diesen Schritt führt das Netz mit seiner eigenen Stufe. So handelt nur einer.", server: "Diesen Schritt führt schon eine feste Automatik mit eigenem Schalter.", verboten: "Diesen Schritt darf Josan nie allein tun." };

/** UN geste devant ses cinq barrières. lage = { karte, stufen } (null = pas lu) ; `konten` = comptes du profil responsable (null = pas lu). */
export function schrankeVon(id, { karte = null, stufen = null, konten = null } = {}) {
  const op = { geste: id, version: 1 }, recht = konten == null ? undefined : konten > 0, L = autopilotLage({ karte: karte || {}, stufen });
  const r = torPruefen(op, { karte: karte || {}, stufen, jetzt: null }, { recht, version: 1 }), g = gesteBeschreiben(op), d = r.domaene || g.domaene, n = d ? L.stufe(d) : null, roh = stufen && d ? stufen[d] : null;
  const bereich = BEREICH[d] || "ohne Bereich", fest = GRUND1[r.modus];
  const halt = !karte ? 3 : fest ? 1 : recht !== true ? 2 : r.modus === "aus" || !L.v2An || !d || !L.domaeneAn(d) ? 3 : n == null || n <= AUTOPILOT_REGEL.VORSCHLAG ? 4 : r.modus === "allein" ? null : 5;
  const T = [
    ["Keine eigene Sperre für diesen Schritt.", fest || ""],
    ["Das zuständige Profil ist besetzt.", recht === false ? "Das zuständige Profil ist nicht besetzt." : "Wer das Recht hat: nicht gelesen."],
    [`Automatik für ${bereich} ist an.`, !karte ? "Schalter: nicht gelesen." : `Automatik für ${bereich} ist aus. Josan schlägt nur vor.`],
    [`Stufe ${n}: ${STUFE[n]}.`, n == null ? "Stufe: nicht gelesen." : `Stufe ${n}: ${STUFE[n]}.`],
    ["Kein Ja nötig. Josan handelt nur, wenn die Daten eindeutig sind. Du kannst es zurücknehmen.", r.modus === "nach_ja" ? "Wartet auf dein Ja, genau für diese Fassung." : r.modus === "ankuendigen" || r.modus === "warten_einspruch" ? "Erst ankündigen, dann 24 Stunden Zeit für ein Nein." : "Noch nicht freigegeben."],
  ];
  return { id, name: NAME[id] || id, modus: r.modus, halt, allein: halt == null,
    fazit: halt == null ? "Josan darf das allein tun." : fest ? "Das macht nicht der Autopilot." : halt === 5 ? "Josan bereitet vor und wartet auf dich." : "Josan schlägt nur vor.",
    herkunft: r.modus === "netz" ? (stufen && Number.isInteger(stufen.netz) ? `Das Netz steht auf Stufe ${stufen.netz}. Das ist seine eigene Skala, nicht die der Bereiche.` : "Stufe des Netzes: nicht gelesen.") : fest ? "Keine Stufe ändert daran etwas." : d ? (Number.isInteger(roh) ? `Stufe ${roh} kommt vom Bereich ${bereich}. Das Netz hat eine eigene Stufe, die hier nicht zählt.` : `Stufe für ${bereich}: nicht gelesen.`) : "Für diesen Schritt gibt es keine Bereichsstufe.",
    barrieren: BARRIEREN.map((titel, i) => ({ titel, stand: halt == null || i + 1 < halt ? "auf" : i + 1 === halt ? "zu" : "danach", text: halt == null || i + 1 < halt ? T[i][0] : i + 1 === halt ? T[i][1] : "Wird erst danach geprüft." })) };
}
const RANG = (s) => (s.allein ? 0 : s.halt === 5 ? 1 : s.halt === 1 ? 3 : 2);
/** Toutes les barrières d'un bâtiment. */
export function schrankenFuer(profil, { karte = null, stufen = null, regler = null } = {}) {
  const m = regler && Array.isArray(regler.matrix) ? regler.matrix : null, konten = (p) => { const z = m && m.find((x) => x && x.profil === p); return z && Number.isInteger(z.konten) ? z.konten : null; };
  return gestenFuer(profil).map((id) => schrankeVon(id, { karte, stufen, konten: konten(profil) })).sort((a, b) => RANG(a) - RANG(b));
}
