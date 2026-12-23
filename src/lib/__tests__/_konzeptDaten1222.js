// Complément NOMMÉ de Konzept-Daten 1222 (81ea203cfed, bd652b12cc9 ; clé planspiel:konzept_auftrag_daten_1222, AUS) dans les
// trois hôtes de fix:keine_quelle_1221 : [texte d'aujourd'hui, texte d'avant], à l'octet, chacun présent UNE fois.
// ohneKonzeptDaten rend l'hôte sans ce lot ; un écart de plus reste rouge dans keine-quelle-1221.test.jsx.
export const KONZEPT_DATEN = {
  "src/modules/planspiel1215/host/pupitre/PilotPult.jsx": [
    ["import { losStandLesenAn, losStandLesen, losStandTexte, losStandText, HINWEIS_AN } from \"./losStandLesen1222.js\";   /* C2 22.12 : Stand der Lose lu (planspiel:konzept_auftrag_daten_1222 ; AUS : à l'octet) */\n",
      ""],
    ["  return <g.V2Pilot {...(losStandLesenAn() ? { losNurLesen: true } : {})} />;   // C2 22.12 : jamais d'écriture depuis le Planspiel → « Stand der Lose » sans bouton (AUS : aucune prop, à l'octet)\n",
      "  return <g.V2Pilot />;\n"],
    ["  const losAn = losStandLesenAn();\n  const [losKarte, setLosKarte] = useState(null);\n  useEffect(() => {\n    if (!losAn || !PILOT_SICHT.includes(profil)) return undefined;\n    let lebt = true;\n    losStandLesen().then((z) => { if (lebt) setLosKarte(losStandTexte(z)); }, () => {});\n    return () => { lebt = false; };\n  }, [losAn, profil]);\n",
      ""],
    ["                <div className=\"pp-kopf\"><b>{`${l.los} · ${tt(l.name)}`}</b><span className=\"pp-meta\">{`${tt(\"Stand\")}: ${tt(losAn ? losStandText(losKarte, l.los) : standWort())}`}</span></div>\n",
      "                <div className=\"pp-kopf\"><b>{`${l.los} · ${tt(l.name)}`}</b><span className=\"pp-meta\">{`${tt(\"Stand\")}: ${tt(standWort())}`}</span></div>\n"],
    ["          <p className=\"pp-hinweis\">{tt(losAn ? HINWEIS_AN : \"Ob ein Los fertig ist, steht hier nicht: dafür gibt es keine gelesene Quelle. Den Stand der Schalter zeigt „Phasen und Ablauf“.\")}</p>\n",
      "          <p className=\"pp-hinweis\">{tt(\"Ob ein Los fertig ist, steht hier nicht: dafür gibt es keine gelesene Quelle. Den Stand der Schalter zeigt „Phasen und Ablauf“.\")}</p>\n"],
  ],
  "src/modules/v2/ansicht/lage/fuenfFragen1220.js": [
    ["export function lageFuenfFragen({ kopf = null, liste = null, glieder = [], hindernis = null, gelesen = false, art = null } = {}) {   // C2 22.12 : `art` = auftragArt1222.js#artZeile (clé planspiel:konzept_auftrag_daten_1222) ; absent → le texte d'hier\n",
      "export function lageFuenfFragen({ kopf = null, liste = null, glieder = [], hindernis = null, gelesen = false } = {}) {\n"],
    ["    a.zusichern = { text: ((s) => (typeof art === \"string\" && art ? `${s}${art}` : ohneQuelle(`${s}Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen`)))(`Geplant: ${geplant} · ${liste.gesamt} ${liste.gesamt === 1 ? \"Einsatz\" : \"Einsätze\"} · `), quelle: LAGE };\n",
      "    a.zusichern = { text: ohneQuelle(`Geplant: ${geplant} · ${liste.gesamt} ${liste.gesamt === 1 ? \"Einsatz\" : \"Einsätze\"} · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen`), quelle: LAGE };\n"],
  ],
  "src/modules/planspiel1215/host/ficheVertrag1221.js": [
    ["import { prioritaetLesenAn, prioritaetLesen } from \"./vertragPrioritaet1222.js\";   /* C2 22.12 : Vertragspriorität lue (AUS : rien) */\n",
      ""],
    ["export async function ficheVertragLesen({ heute = \"\", an = schalterAn, laden: laden0 = null, uhr = jetztMs, prioritaetLeser = prioritaetLesen } = {}) {\n  // C2 22.12 (planspiel:konzept_auftrag_daten_1222) : AN → la priorité lue du contrat client (vertragPrioritaet1222.js) ; AUS → le texte d'hier.\n  const PRIORITAET = prioritaetLesenAn(an) ? await prioritaetLeser() : ohneQuelle(PRIORITAET_TEXT);\n",
      "export async function ficheVertragLesen({ heute = \"\", an = schalterAn, laden: laden0 = null, uhr = jetztMs } = {}) {\n"],
    ["  const leer = (z = NG) => ({ vertrag: z, prioritaet: PRIORITAET, zeit: \"nicht gemessen\", teil: sicher(an, TEIL) ? NG : AUS_TEXT });\n",
      "  const leer = (z = NG) => ({ vertrag: z, prioritaet: ohneQuelle(PRIORITAET_TEXT), zeit: \"nicht gemessen\", teil: sicher(an, TEIL) ? NG : AUS_TEXT });\n"],
    ["  return { vertrag, prioritaet: PRIORITAET, zeit: zeitText(ms, { zwischenspeicher: zw }), teil };\n",
      "  return { vertrag, prioritaet: ohneQuelle(PRIORITAET_TEXT), zeit: zeitText(ms, { zwischenspeicher: zw }), teil };\n"],
  ],
};
export function ohneKonzeptDaten(p, text) {
  let t = text;
  for (const [neu, alt] of KONZEPT_DATEN[p]) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`${p} : complément Konzept-Daten 1222 trouvé ${n} fois : ${neu.slice(0, 120)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}
