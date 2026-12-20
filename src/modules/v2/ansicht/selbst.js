// ============================================================
//  V2 · ÉCRANS · selbst.js — Zwilling-Steuerung › Selbstständigkeit : par domaine, ce qui est vraiment parti, ce qui a
//  répondu, ce qui est fermé avec preuve (concept 14.6–14.7 ; maquette #selbst), et un « Stopp » par domaine.
//  PUR. Les lectures sont celles de la page d'aujourd'hui (zwilling_selbststaendigkeit_lesen ; la trace du jour
//  netz_automatik_heute + zwilling_automatik_alle_heute), données par l'appelant. Comptés en DOSSIERS, jamais en tentatives :
//  seule la trace du jour existe dans l'app (exécutions par domaine) ; « beantwortet » et « mit Nachweis geschlossen » n'y
//  sont pas mesurés → « nicht gemessen », jamais 0 (14.7 : une action n'est pas un résultat).
//  Stopp = le niveau du domaine passe à 1 « Ich informiere » par la porte EXISTANTE (zwilling_selbststaendigkeit_setzen) :
//  plus aucun nouveau départ ; ce qui est parti reste vérifiable. Geschäftsführung seule (décision 3 de la coordination ;
//  la porte serveur le vérifie aussi). Lohn (toujours 1) et Geld · Lexoffice (jamais automatique) : exclus, pas de Stopp.
// ============================================================
export const NAME = Object.freeze({
  planung: "Planung", terrain: "Mitarbeiter & Baustelle", leistung: "Leistungsnachweise", projekte: "Projekte",
  ressourcen: "Ressourcen", konformitaet: "Verwaltung & Nachweise", kommunikation: "Kommunikation", ablaeufe: "Abläufe & Netz", zentral: "Zentrale",
});
export const AUSGESCHLOSSEN = Object.freeze([
  { key: "lohn", name: "Lohn", stufe: "immer Stufe 1", satz: "Josan liest Lohn nicht, zählt nichts, schickt nichts." },
  { key: "geld", name: "Geld · Lexoffice", stufe: "nie automatisch", satz: "Kraftstoff-Belege gehen nur nach deinem Ja an Lexoffice, auf jeder Stufe." },
]);
export const STOPP_STUFE = 1;

const ganz = (n) => Number.isInteger(n) && n >= 0;

/** Les exécutions du jour par domaine, depuis la trace ({ automatisch_heute, alle: { terrain, geld, kommunikation, planung } }). */
export function heuteJeBereich(heute) {
  const out = {};
  if (!heute || typeof heute !== "object" || heute.fehler) return out;
  if (ganz(heute.automatisch_heute)) out.ablaeufe = heute.automatisch_heute;
  const a = heute.alle && typeof heute.alle === "object" ? heute.alle : null;
  if (a) for (const k of ["terrain", "kommunikation", "planung"]) if (ganz(a[k])) out[k] = a[k];
  return out;
}

/**
 * Les lignes de la page. `d` : la lecture zwilling_selbststaendigkeit_lesen ({ global, darf, bereiche: [{ bereich, stufe, wirksam }] }).
 * → { darf, zeilen: [{ bereich, name, wirksam, eigene, gestoppt, losgeschickt|null, beantwortet: null, geschlossen: null }], ausgeschlossen }
 */
export function selbstZeilen(d, heute = null) {
  if (!d || typeof d !== "object" || d.fehler) return null;
  const h = heuteJeBereich(heute);
  const zeilen = (Array.isArray(d.bereiche) ? d.bereiche : []).filter((b) => b && NAME[b.bereich]).map((b) => {
    const wirksam = Number.isInteger(b.wirksam) ? b.wirksam : Number.isInteger(b.stufe) ? b.stufe : d.global;
    return { bereich: b.bereich, name: NAME[b.bereich], wirksam, eigene: Number.isInteger(b.stufe) ? b.stufe : null, gestoppt: wirksam === STOPP_STUFE,
      losgeschickt: b.bereich in h ? h[b.bereich] : null, beantwortet: null, geschlossen: null };
  });
  return { darf: d.darf === true, zeilen, ausgeschlossen: AUSGESCHLOSSEN.map((x) => ({ ...x })) };
}

/** Le geste d'un bouton : Stopp → niveau 1 ; Wieder starten → la valeur d'avant le Stopp (null = « wie überall »). */
export function stoppGeste(zeile, vorher = undefined) {
  if (!zeile) return null;
  if (!zeile.gestoppt) return { stufe: STOPP_STUFE, bereich: zeile.bereich, vorher: zeile.eigene };
  return { stufe: vorher === undefined ? null : vorher, bereich: zeile.bereich };
}
