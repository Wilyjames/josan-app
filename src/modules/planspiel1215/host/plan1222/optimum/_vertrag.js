// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — LE CONTRAT DES TROIS MOTEURS PURS (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md ;
//  konzept/1-KONZEPT.md §6 et §7 n° 4, 5, 8). Clé commune planspiel:plan_konzept_1222 : AUS, personne ne charge ce dossier.
//  Aucun des trois n'écrit, n'envoie, ne lit le réseau ni l'horloge : l'heure est TOUJOURS passée (`jetzt`, minutes epoch).
//
//  LE MONDE (`welt`) est celui de la V2, sans une forme de plus : `lauf(stand, { heute }).welt` (v2/anschluss/echt.js),
//  l'entrée de `gesamtPruefen` (v2/szenario/gesamt.js) :
//    { engagements: [{ engagementId, baustelle, segment: { von, bis }, posten: [{ funktion, anzahl }], geschuetzt?, teilbar?,
//                      fahrzeug?: { fahrer?: [{ personId, fuehrerschein }] }, bett?: { naechte: [iso], ort } , material? }],
//      personal: { ressourcen, zuteilungen, quellen, pflichtQuellen, regeln }, fahrzeug: { fahrzeuge, belegt, quellen } | null,
//      betten: { unterkuenfte, quellen } | null, material: … | null }
//  Les juges restent ceux de la V2 (qualification, repos de 11 Std., Verfügbarkeit, Sperre, TÜV, places, permis, lits).
//
// ------------------------------------------------------------
//  P1 · besteKombination(welt, stoerung, opt) → la meilleure combinaison Ersatz + Fahrt + Unterkunft + Fahrzeug.
// ------------------------------------------------------------
//  stoerung = { ohnePersonen:  [id | { id, von, bis }],      malade, absent (tout le temps, ou seulement de `von` à `bis`)
//               ohneFahrzeuge: [id | { id, von, bis }],      en panne, TÜV
//               ohneHaeuser:   [id],                         logement perdu
//               ohneFuehrerschein: [id | { id, von, bis }] } sans permis valable : la personne travaille, elle ne conduit plus.
//                 Cause FAHRER_OHNE_SCHEIN si personne d'autre du team n'a de permis valable : SA place s'ouvre (elle reste candidate),
//                 le reste du team ne bouge pas. Le lit d'une personne absente se libère pour les nuits entièrement dans l'absence,
//                 « frei erst nach deren Abreise », donc toujours à confirmer.
//             Les autres perturbations (Neuer Auftrag, Nachweis expiré…) se posent dans `welt` avant l'appel ;
//             une Schicht nouvelle a simplement ses postes vides. Combinaisons : tout dans le même appel.
//  opt = { jetzt = null,             minute epoch : l'arrivée au plus tôt = jetzt + Fahrzeit
//          anzahl = 3,               combien d'options rendre (les meilleures, exactement classées)
//          umfang = "betroffen",     "betroffen" : les Schichten que la perturbation touche ; "alle" : aussi celles déjà ouvertes ;
//                                    ou une liste [engagementId]
//          beweglich = [],           engagementIds NON confirmés dont l'équipe peut être réarrangée. Tout le reste ne bouge JAMAIS.
//          wege = null,              [{ personId, baustelle, minuten, km?, quelle }] | (personId, engagement) => Weg | null
//          gruppen = [],             Fahrgemeinschaften : [{ id, fahrzeugId, fahrerId, mitfahrerIds, segment, engagementIds, plaetze? }]
//          fuehrerscheine = null,   (personId) => "gueltig"|"ungueltig"|"unbekannt", ou { [personId]: … } (sinon : ce que `welt` en dit)
//          huellen = null,           { [baustelle]: { restMinuten, quelle } } : le reste de l'enveloppe LV
//          regeln = {},              { wocheMaxMinuten = 3600, pendelnMaxMinuten = 180 }  (repos : welt.personal.regeln)
//          nebenwirkungen = true,   false : sans chercher ce que l’option coûte ailleurs (rapide ; schwach.js)
//          bettenMax = null,        au plus tant de lits à chercher, tout compris (un plafond ; null : aucun)
//          grenzeKnoten = 50000 }   au-delà : suche.vollstaendig = false, jamais une fausse certitude
//
//  → { schreibt: false, kopie: true,
//      vorher:    { minutenGefordert, minutenVerloren, engagementIds },      si l'on ne fait rien
//      betroffen: [{ engagementId, baustelle, segment, minuten, ursachen: [{ code, text }], offen: [{ platz, funktion }] }],
//      optionen:  [{ rang, id,
//          minuten: { entsperrt, sicher, bedingt, verloren }, stunden: { … les mêmes, en texte « 24 Std. » },
//          wahl: [{ engagementId, baustelle, segment, zustand: "bereit"|"zu_bestaetigen"|"nicht_moeglich", minutenEntsperrt,
//                   beginn (minute : plus tard que segment.von si quelqu'un arrive en retard),
//                   besetzung: [{ platz, funktion, personId, neu, sicher, gruende: [{ code, text }],
//                                 fahrt:      { art: "teamfahrzeug"|"fahrgemeinschaft"|"eigene_anreise"|"nicht_gelesen", minuten, km, ankunft, gruppeId, text },
//                                 unterkunft: { art: "belegt"|"frei"|"suchen"|"nicht_noetig"|"nicht_gelesen", hausId, naechte, text } }],
//                   fahrzeug: { fahrzeugId, fahrerId, art: "bleibt"|"uebergabe"|"neu"|"nicht_gelesen", sicher, text } | null,
//                   umgeplant (une Schicht non confirmée réarrangée), verlaesst: [personId] (qui la quitte) }],
//          nebenwirkungen: [{ art, text, minuten?, engagementIds, personIds }],
//          warum: [{ code, text }] }],
//      kandidaten: [{ engagementId, platz, funktion, personId, stand: "gewaehlt"|"moeglich"|"ausgeschlossen", optionen: [rang],
//                     gruende: [{ code, text }] }],                             TOUS les candidats, avec leur raison
//      fahrzeuge:  [{ engagementId, fahrzeugId, stand, optionen, gruende }],
//      offen:      [{ engagementId, baustelle, minuten, gruende }],             ce qu'aucune option ne sauve, et pourquoi
//      nichtGelesen: [source], suche: { vollstaendig, knoten, grenze } }   vollstaendig false : « beste geprüfte Möglichkeit », avec la limite
//  `kosten` (par option) : le vecteur des critères, dans l'ordre de KRITERIEN. La comparaison avec une recherche exhaustive est au banc.
//  Ordre des options, critère après critère (KRITERIEN ; audit du Chef 22.12, §6 point 6 : obligations, minutes nettes, risque restant, puis le
//  reste) : heures protégées perdues, heures perdues, heures encore à confirmer, Schichten réarrangées,
//  lits à chercher, lits libres à réserver, véhicules à remettre, trajets non lus, minutes de trajet.
//  Les textes ne portent JAMAIS un nom ni un id : la personne est dans `personId`, l'écran applique sa règle des noms.
//  Les minutes sont partout SANS la Pause (lib/pauseRegel.js), comme SIMKERN et la chaîne de la semaine.
//  Pour jouer une option dans la copie : `optionAnwenden(welt, stoerung, option)` → un nouveau `welt` pour gesamtPruefen.
//
// ------------------------------------------------------------
//  P2 · auffaelligkeiten(daten, opt) → ce qui sort de l'habitude maintenant.
//  P3 · heuteRot(welt, opt)          → ce qui passe au rouge aujourd'hui si rien n'est fait, l'heure, le geste qui l'évite.
//  (détail en tête de anormal.js et heute.js)
//  T6 · M.6 prognoseJeGare(zeilen, { heute }) (prognose.js)  → par gare, à 7, 30 et 90 jours : prévu, arrivé, erreur, mesuré depuis quand.
//  M.1 · wasMuessteSein(welt, stoerung, opt) (umkehren.js)   → ce qui doit se passer pour qu'un but tienne.
//  M.5 · schwachstellen / schwachstellenLauf (schwach.js)    → ce que coûte chaque Ausfall, même avec le meilleur Ersatz.
//  Écran · <Zwilling nur={["umkehren"]} ziel="bau:<nom>" /> : une seule partie, le but posé d'avance (pour « Wenn? » ou un point de la ville).
// ============================================================
export const OPTIMUM_VERTRAG = 1;

/** L'ordre des options : le premier critère qui diffère décide (moins = mieux). */
export const KRITERIEN = Object.freeze([
  { key: "geschuetztVerloren", text: "verlorene Stunden auf geschützten Schichten" },
  { key: "verloren", text: "verlorene Stunden" },
  { key: "bedingt", text: "Stunden, die noch zu bestätigen sind" },
  { key: "umplanungen", text: "umgeplante Einteilungen" },
  { key: "bettSuchen", text: "Nächte ohne Bett" },
  { key: "bettFrei", text: "Betten, die zu belegen sind" },
  { key: "fahrzeugWechsel", text: "Fahrzeuge, die zu übergeben sind" },
  { key: "wegUngelesen", text: "Fahrzeiten, die nicht gelesen sind" },
  { key: "wegMinuten", text: "Fahrzeit" },
].map(Object.freeze));
