// ============================================================
//  Z2-STEUERUNG — CE QUE LE ZWILLING COMMENCE LUI-MÊME. Le niveau dit ce qu'il a le droit de faire ; il n'agit que si quelque chose lance le
//  pas : la fin d'un autre Ablauf (ereignisse.gen, luecken.gen : lib/vernetzung/ereignis.js) ou un déclencheur (lauf.js). Sans l'un des deux,
//  « Er macht es » serait faux : l'écran dit « Beginnt er nicht selbst ». PUR.
// ============================================================
import { FOLGEN_ROH } from "../../../lib/vernetzung/ereignisse.gen.js";
import { FOLGEN_V8 } from "../../../lib/vernetzung/luecken.gen.js";

/** Une suite qui revient vers son déclencheur attend toujours un Ja (ereignis.js, KREIS_DECKEL). */
const KREIS = 3;
/** Les pas des déclencheurs enregistrés par lib/vernetzung/wirkung/* (ces fichiers sont lourds : ils ne se chargent pas pour un texte).
 *  Un banc les compare au vrai registre. */
export const AUSLOESER_SCHRITTE = Object.freeze([
  "D4.anforderungen.anforderungStellen|anforderungen.anforderungErinnern", "D4.audit.nkAbschlussTl|audit.nkSchliessen", "D4.audit.nkAbschlussTl|audit.nkWiedereroeffnen",
  "D4.audit.nkBewertungQm|audit.nkBewerten", "D4.audit.nkBewertungQm|audit.nkUrsacheFesthalten", "D4.audit.nkMassnahmeEinsatz|audit.nkSofortmassnahme",
  "D4.audit.nkMassnahmeEinsatz|audit.nkMassnahmeHinzufuegen", "D4.audit.nkMassnahmeEinsatz|audit.nkKorrekturMelden", "D4.audit.nkWirksamkeitQm|audit.nkWirksamkeitPruefen",
  "D4.audit.auditMappeVorbereiten|audit.parcoursKorrekturZuweisen", "D4.audit.auditMappeVorbereiten|audit.parcoursKorrekturErledigt", "D4.audit.auditMappeVorbereiten|audit.parcoursWirksamkeit",
  "D4.audit.auditMappeVorbereiten|audit.mappeZurueckziehen", "D4.audit.qmNachfassen|audit.qmNachfassen", "D4.arbeitsunfall.melden|arbeitsunfall.krankVerknuepfen",
  "D4.arbeitsunfall.verbandbuch|arbeitsunfall.verbandbuchBearbeiten", "D4.arbeitsunfall.verbandbuch|arbeitsunfall.nkErfassen", "D4.dateien.fotoDossier|dateien.fotoLoeschen",
  "D4.dateien.tankbelegPostfach|dateien.tankbelegEntfernen", "D4.dateien.speicherFreigeben|dateien.lnDateienFreigeben", "D4.dateien.dokumentAusgeben|dateien.dokZustandSetzen",
  "D4.dateien.dokumentKorrektur|dateien.dokNeueVersion", "D4.dateien.dokumentArchiv|dateien.dokArchivieren", "D4.datencenter.auffaelligkeitBehandeln|datencenter.zeigerSchliessen",
  "D4.datencenter.auffaelligkeitBehandeln|datencenter.auffaelligkeitZurueckholen", "D4.datencenter.registerNachfuehrung|datencenter.registerNachfuehren", "D4.datencenter.vorschlagKlaeren|datencenter.vorschlagBestaetigen",
  "D4.datencenter.pflichtDeckung|datencenter.pruefungSpeichern", "D4.stammdaten.neueinstellung|stammdaten.mitarbeiterFeldAendern", "D4.stammdaten.austritt|stammdaten.mitarbeiterEntfernen",
  "D4.stammdaten.planungNachVertrag|stammdaten.wochenkontingentSetzen", "D4.verwaltung.nachweisAblauf|verwaltung.dokumentAnfordern", "D4.verwaltung.nachweisAblauf|verwaltung.dokumentPruefen",
  "D4.verwaltung.nachweisAblauf|verwaltung.dokumentLoeschen", "D4.verwaltung.dokumentTypen|verwaltung.dokumentTypLoeschen", "D4.verwaltung.dokumentTypen|verwaltung.dokumentTypEndgueltigLoeschen",
  "D4.verwaltung.psaBestand|verwaltung.psaBestellungSpeichern", "D4.verwaltung.psaAusgabe|verwaltung.psaBestandZurueckbuchen",
  "projekte.ablauf.nachtragKreislauf|projekte.mehrleistungAlsNachtrag", "projekte.ablauf.nachtragKreislauf|projekte.nachtragStatusSetzen", "projekte.ablauf.nachtragKreislauf|projekte.nachtragNachweisSetzen",
  "projekte.ablauf.nachtragBeantragen|projekte.nachtragAusLosBeantragen", "D2.anschlaege.erinnern|anschlaege.erinnern",   // P3 (23.12)
]);
const V8 = new Map(), FOLGE = new Map();
for (const l of Object.values(FOLGEN_ROH)) for (const [nach, schritt, , kreis] of l) { const k = `${nach}|${schritt}`; FOLGE.set(k, Math.max(FOLGE.get(k) || 0, kreis === 1 ? KREIS : 4)); }
for (const l of Object.values(FOLGEN_V8)) for (const [nach, schritt, dom] of l) V8.set(`${nach}|${schritt}`, dom);
const AUSLOESER = new Set(AUSLOESER_SCHRITTE);

/** Jusqu'à quel niveau ce pas part de lui-même (0 : rien ne le lance). `s` : pult.schluessel, les clés du moteur. */
function lanciert(ablauf, schritt, s) {
  const k = `${ablauf}|${schritt}`;
  if (AUSLOESER.has(k)) return 4;
  if (!s || !s.ereignis) return 0;
  return Math.max(FOLGE.get(k) || 0, V8.has(k) && s.luecken[V8.get(k)] ? 4 : 0);
}
/** Ce que l'Ablauf fait de lui-même (0 … 4) ; false = il ne le commence pas ; null = niveau pas lu. `aus` : le Bereich n'a pas d'Ausführer. */
export function selbstVon(a, s, aus = false) {
  if (!Number.isInteger(a.wirksam)) return null;
  const n = a.schritte.map((x) => Math.min(a.wirksam, x.deckel, lanciert(a.id, x.id, s))).filter((_, i) => lanciert(a.id, a.schritte[i].id, s));
  return n.length ? Math.min(Math.max(...n), aus ? 1 : 4) : false;
}
