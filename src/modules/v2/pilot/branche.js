// ============================================================
//  V2 · PILOT · branche.js (compte 2, C2-PILOT-BRANCHE, lot F36 = audit §17 K2 ; concept 17.3, 17.4)
//  LE PILOTE BRANCHÉ SUR LES ÉCRANS : le modèle (pur) de la carte « Pilot · Stand aus den Daten » de l'écran Pilot.
//   · Population je Bildschirm (17.3 « Extension », l. 1334) : chaque clé d'écran à "population" (population.js), ses
//     profils, comptes, Baustellen et équipes, von/bis en TT.MM.JJJJ, l'état (aktiv / noch nicht / abgelaufen /
//     leer = niemand), et pour l'utilisateur courant « Sie sehen diesen Bildschirm » / « nicht in der Population » ;
//     plus la proposition `populationVorschlag` avec sa source (Baustellen : « nicht gesetzt — Entscheidung des Chefs »).
//   · P2 (17.3 « Comparaison », l. 1331) : les différences V1/V2 RÉELLES (vergleich/echt.js) passées à
//     `abweichungenFinden` de pilot1218.js (audit B) ;
//   · P1 (17.4, l. 1344) : chaque différence du registre devient une fiche, vérifiée par `abweichungPruefen` ; la
//     décision motivée n'est jamais complétée ici (aucun stockage : BESOIN COMPTE 1, lot K1) ;
//   · P3 (17.3, l. 1336) : `aussetzenPruefen` sur les compteurs passés ; absent = « nicht gemessen » → « unklar » ;
//   · P4 (17.4, l. 1346) : `passageEntscheiden` sur les fiches réelles ; recettes / arrêt non lus = « nicht gemessen ».
//  Clé : concept:v2_pilot_1218 (celle de l'audit B, réutilisée ; aucune deuxième clé). AUS : la carte n'est pas rendue.
//  PUR : carte, jour (« YYYY-MM-DD », Berlin), utilisateur et comparaison sont PASSÉS ; aucune lecture, aucune écriture.
//  Personne n'est nommé : un compte n'est jamais affiché par son nom (seulement compté) ; aucun lieu de Mitarbeiter.
// ============================================================
import { PROFILE, PROFIL_NAME, SCHLUESSEL } from "./plan.js";
import { populationStand, bildschirmFuer, populationVorschlag, POPULATION_SCHALTER } from "./population.js";
import { pilotVorschlag } from "./profilSchalter.js";
import { abweichungenFinden, abweichungPruefen, aussetzenPruefen, passageEntscheiden } from "./pilot1218.js";

const TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
/** « 2026-12-21 » → « 21.12.2026 » ; illisible → null. */
export const datumDe = (t) => { const m = typeof t === "string" ? TAG.exec(t) : null; return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };

export const ZUSTAND_TEXT = Object.freeze({ aktiv: "aktiv", noch_nicht: "noch nicht", abgelaufen: "abgelaufen", leer: "leer = niemand" });

/** L'état d'une population au jour `heute`. */
export function populationZustand(pop, heute) {
  if (!pop || !pop.gueltig) return "leer";
  if (typeof heute !== "string" || !TAG.test(heute)) return "leer";
  if (heute < pop.von) return "noch_nicht";
  if (heute > pop.bis) return "abgelaufen";
  return "aktiv";
}

const liste = (x) => (Array.isArray(x) ? x : []);
/** Les contextes de l'utilisateur courant : un par profil du bureau qu'il porte ; Baustellen / équipes non lues. */
export function ichKontexte(ich) {
  const a = ich && typeof ich === "object" ? ich : null;
  if (!a) return [];
  const profile = [...new Set((Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : []).map(String))];
  const konto = a.id != null ? String(a.id) : a.user_id != null ? String(a.user_id) : null;
  return profile.filter((p) => PROFILE.includes(p)).map((profil) => ({ profil, konto, baustellen: liste(a.baustellen), teams: liste(a.teams) }));
}

/**
 * Population je Bildschirm (lecture seule).
 * → { gelesen, mechanismus: bool|null, zeilen: [{ key, was, profile:[name], konten: n, baustellen:[id], teams:[id],
 *      von, bis (TT.MM.JJJJ|null), zustand, zustandText, gruende, rechtFehlt:[name], ich: "sieht"|"nicht"|"nicht gelesen" }] }
 */
export function populationJeBildschirm(karte, heute, ich) {
  const st = populationStand(karte, heute);
  if (!st.gelesen) return Object.freeze({ gelesen: false, mechanismus: null, zeilen: Object.freeze([]) });
  const kx = ichKontexte(ich);
  const zeilen = st.eintraege.map((e) => {
    const p = e.population;
    const zustand = populationZustand(p, heute);
    const sieht = kx.some((k) => bildschirmFuer(e.key, k, karte, heute));
    return Object.freeze({
      key: e.key, was: e.was,
      profile: Object.freeze(p.profile.map((x) => PROFIL_NAME[x] || x)),
      konten: p.konten.length, baustellen: p.baustellen, teams: p.teams,
      von: datumDe(p.von), bis: datumDe(p.bis), zustand, zustandText: ZUSTAND_TEXT[zustand],
      gruende: p.gruende, rechtFehlt: Object.freeze(e.rechtFehlt.map((x) => PROFIL_NAME[x] || x)),
      ich: !kx.length ? "nicht gelesen" : sieht ? "sieht" : "nicht",
    });
  });
  return Object.freeze({ gelesen: true, mechanismus: st.mechanismus, zeilen: Object.freeze(zeilen) });
}

/** La proposition de population (jamais écrite), avec sa source. Jour illisible → null. */
export function vorschlagMitQuelle(heute) {
  const schluessel = Object.keys(pilotVorschlag().karte).filter((k) => SCHLUESSEL.some((s) => s.key === k));
  const v = populationVorschlag(heute, schluessel);
  if (!v) return null;
  return Object.freeze({
    von: datumDe(v.von), bis: datumDe(v.bis),
    profile: Object.freeze(v.profile.map((x) => PROFIL_NAME[x] || x)),
    bildschirme: Object.keys(v.karte).filter((k) => k !== POPULATION_SCHALTER && !k.startsWith(`${POPULATION_SCHALTER}:`)),
    baustellen: "nicht gesetzt — Entscheidung des Chefs",
    quelle: "concept 17.4: eine Disposition, ein Ressourcen-Verantwortlicher, ein Entscheider (+ Administrator), eine Woche ab dem nächsten Montag; Bildschirme der Phasen Vergleich und Pilot auf Lesen (pilotVorschlag)",
    rueckweg: v.rueckweg,
  });
}

/** V1 (classe ramenée à l'échelle V2 par vergleich.js) → l'échelle V1 attendue par `abweichungenFinden`. */
const ZURUECK_V1 = Object.freeze({ bereit: "gedeckt", zu_bestaetigen: "zu_bestaetigen", nicht_moeglich: "luecke" });
/** Les lignes de `v1v2Vergleichen` → les lignes de P2 ({ id, v1, v2, wichtig }). */
export function zeilenAusVergleich(vergleich) {
  if (!vergleich || vergleich.stand !== "gemessen") return null;
  return liste(vergleich.zeilen).map((z) => ({ id: z.engagementId, v1: z.v1Klasse ? ZURUECK_V1[z.v1Klasse] : "nicht_beurteilbar", v2: z.v2Klasse, wichtig: z.wichtig === true }));
}
/** Le registre des différences → les fiches P1 (la décision reste vide : rien n'est inventé). */
export function fichenAusVergleich(vergleich) {
  if (!vergleich || vergleich.stand !== "gemessen") return null;
  return liste(vergleich.register).map((r) => ({
    id: r.engagementId, vorschlagV1: r.aktuell, varianteV2: r.v2, wichtig: r.wichtig !== false,
    versionen: { ...(r.versionen && r.versionen.quellen ? r.versionen.quellen : {}), ...(r.versionen && r.versionen.rechnungsId ? { rechnung: r.versionen.rechnungsId } : {}) },
    entscheidung: r.entscheidung || null,
  }));
}

/**
 * Le modèle de la carte. vergleich : résultat de `vergleichEcht` (null = non lu) ; befunde : compteurs P3 (absent =
 * « nicht gemessen ») ; recetteGruen / stoppGetestet : null = « nicht gemessen ».
 */
export function brancheModell({ karte = null, heute = null, ich = null, vergleich = null, befunde = undefined, recetteGruen = null, stoppGetestet = null, p3Quellen = undefined, rollen = undefined } = {}) {   // lot 26 : `rollen` seulement sous concept:v2_pilot_passage_1220 AN (passage1220.js) ; absent = comme avant
  const zeilen = zeilenAusVergleich(vergleich);
  const fichen = fichenAusVergleich(vergleich);
  const geprueft = fichen ? fichen.map((f) => ({ ...abweichungPruefen(f), wichtig: f.wichtig })) : null;
  return Object.freeze({
    population: populationJeBildschirm(karte, heute, ich),
    vorschlag: vorschlagMitQuelle(heute),
    p2: zeilen ? abweichungenFinden(zeilen) : null,
    p2Grund: zeilen ? null : (vergleich && vergleich.grund) || "V1/V2-Vergleich nicht gelesen",
    p1: geprueft ? Object.freeze({ gesamt: geprueft.length, vollstaendig: geprueft.filter((g) => g.vollstaendig).length,
      wichtigOffen: geprueft.filter((g) => g.wichtig && !g.vollstaendig).length }) : null,
    p3: aussetzenPruefen(befunde),
    p4: passageOhneLuecke(passageEntscheiden({ abweichungen: fichen || [], recetteGruen, stoppGetestet, ...(rollen ? { rollen } : {}) }), !!fichen),
    ...(Array.isArray(p3Quellen) ? { p3Quellen } : {}),   // C2-PILOT-P3 : seulement clé concept:v2_pilot_p3_1219 AN (p3Messung.js)
  });
}
/** Sans comparaison lue, « 0 offen » ne veut rien dire : la raison est ajoutée, le passage reste « lesepilot ». */
function passageOhneLuecke(p, gelesen) {
  if (gelesen) return p;
  return { naechste: "lesepilot", gruende: ["Abweichungen: nicht gemessen (V1/V2-Vergleich nicht gelesen)", ...p.gruende], offen: null };
}
