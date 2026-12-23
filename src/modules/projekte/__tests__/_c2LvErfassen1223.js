// 23.12.2026 — les lignes de LvLosePanel.jsx changées par C2-BAUSTELLE-GANZ (« Leistungsnachweis erfassen » prérempli depuis la
// Rechnung absente du LV), mot pour mot. Référence des bancs qui comparent ce fichier à une ancienne version.
export const C2_LV_ERFASSEN = [
  "import { projektLvStand, nachtragVorschlagAusLos } from \"../lvLose.js\"; import { lvSummeKopf } from \"../trackerSchalter1204.js\"; import { insBild } from \"../rechnungOhneLv.js\";",
  "export function LnErfassen({ los, onSpeichern, premium = false, vorgabe = null }) {   // M11 : réutilisé tel quel par l'onglet Los du Nachtrag-Modell · NM 14.12 : premium = projekte:nachtrag_premium_1213",
  "  const [ln, setLn] = useState((vorgabe && vorgabe.ln) || \"\"), [nr, setNr] = useState((vorgabe && vorgabe.rechnungNr) || \"\"), [datum, setDatum] = useState((vorgabe && vorgabe.datum) || \"\");   // 23.12 : depuis « Rechnung … nicht im LV », le numéro et le jour sont déjà là",
  "    <details data-testid=\"lv-ln-erfassen\" open={vorgabe ? true : undefined} ref={vorgabe ? insBild : undefined}>",
  "function LosBlock({ s, los, darf, darfNachtrag, onLos, onNachtrag, an = false, t = null, gesperrt = \"\", projekt = null, vorgabe = null }) {",
  "      {darf && <LnErfassen key={vorgabe ? vorgabe.rechnungNr : \"leer\"} vorgabe={vorgabe && { ...vorgabe, ln: `LN ${(los.abrufe || []).length + 1}` }} los={s} onSpeichern={(abruf) => onLos((l) => ({ ...l, abrufe: [...(l.abrufe || []), abruf] }))} />}",
  "  const [antragLos, setAntragLos] = useState(antragStart); const [vorgabe, setVorgabe] = useState(null);",
  "        {an && tStand && !tStand.fehler && reiter === \"cockpit\" && <TrackerCockpit projekt={projekt} stand={tStand} onLos={(id) => setReiter(`los:${id}`)} bloecke={tBloecke} onErfassen={darf ? (losId, x) => { setVorgabe({ ...x, losId }); setReiter(\"lose\"); } : null} />}",
  "            t={tStand && !tStand.fehler ? tStand.lose.find((x) => x.losId === s.id) : null} gesperrt={nachtragGesperrt(s.id)} projekt={projekt} vorgabe={stand.lose.length === 1 || (vorgabe && vorgabe.losId === s.id) ? vorgabe : null} />"
];
