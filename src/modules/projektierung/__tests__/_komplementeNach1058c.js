// Projektierung (23.12.2026) : LA LISTE FERMÉE des ajouts voulus dans ProjektierungBereich.jsx, depuis 630a1ddafe2. Aucun ne touche l'entête (n°1058-c).
// Venus de deux lots : 8bb09402573 (feuille avec détecteur et Lageplan, « ENTWURF » dans chaque papier) et 67fa7d25c86 (lecture : un dossier qui ne se
// charge pas n'est pas créé deux fois, PDF à mot de passe nommé, le PDF d'un autre plan ne reste pas attaché, la saisie à la main garde son contenu).
// Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois : une ligne de plus dans l'écran = rouge ici.
export const PROJEKTIERUNG_NACH_1058C = Object.freeze([
  ["      // Le dossier existe mais ne se charge pas : en créer un second, vide, ferait croire que tout est à refaire.\n      if (altes && altes.fehler && !(altes.fehler === \"nicht_gefunden\" && altes.frisch !== false)) {\n        if (toast) toast(`${tt(\"Zu diesem Sicherungsplan gibt es schon ein Dossier. Es konnte nicht geladen werden, darum wird kein zweites angelegt. Bitte erneut versuchen.\")} ${tt(SPEICHER_SATZ[altes.fehler] || SPEICHER_UNBEKANNT)}`);\n        return;\n      }\n      if (listeNichtGelesen && toast) toast(tt(\"Die Liste der Projektierungen konnte nicht gelesen werden. Ob es zu diesem Sicherungsplan schon ein Dossier gibt, ist nicht geprüft.\"));\n",
    ""],   // l.406
  ["        setManuell({ start: modell, datei: f, nr: dossierIdNeu() });   // la lecture n'a pas suffi : la saisie à la main s'ouvre, pré-remplie\n",
    "        setManuell({ start: modell });   // la lecture n'a pas suffi : la saisie à la main s'ouvre, pré-remplie\n"],   // l.418
  ["    } catch (e) {\n      if (toast) toast(tt(e && e.name === \"PasswordException\" ? \"Die PDF-Datei ist mit einem Kennwort geschützt und kann nicht gelesen werden. Bitte eine Fassung ohne Kennwort wählen oder von Hand erfassen.\"\n        : \"Die Datei konnte nicht gelesen werden. Der Sicherungsplan lässt sich von Hand erfassen.\"));\n      setManuell({ start: null, datei: f, nr: dossierIdNeu() });\n",
    "    } catch {\n      if (toast) toast(tt(\"Die Datei konnte nicht gelesen werden. Der Sicherungsplan lässt sich von Hand erfassen.\"));\n      setManuell({ start: null });\n"],   // l.427
  ["  // `f` : le PDF qui appartient à CE dossier ; celui d'un plan ouvert avant ne reste jamais attaché au nouveau.\n  async function dossierUebernehmen(d, f = null) {\n",
    "  async function dossierUebernehmen(d) {\n"],   // l.435
  ["    setDatei(f && typeof f.arrayBuffer === \"function\" ? f : null); setAuszug(false);\n",
    ""],   // l.438
  ["    const eigene = manuell && manuell.datei ? manuell.datei : null;\n    const r = dossierAnlegen({ id: dossierIdNeu(), modell, datei: eigene ? { name: eigene.name } : null, akteur, zeit: jetzt() });\n",
    "    const r = dossierAnlegen({ id: dossierIdNeu(), modell, datei: datei ? { name: datei.name } : null, akteur, zeit: jetzt() });\n"],   // l.442
  ["    await dossierUebernehmen(d, eigene);\n",
    "    await dossierUebernehmen(d);\n"],   // l.447
  ["    const teile = [{ titel: \"Streckenband\", seiten: async (pdfLib) => (await streckenbandPdf(pdfLib, m, plan, { planKmAbsteigend: optionen.planKmAbsteigend === true, zentraleKm: optionen.zentraleKm, kettenBeginnKm: (optionen.aufbau || {}).kettenBeginnKm, status: ausgabe })).bytes }];\n",
    "    const teile = [{ titel: \"Streckenband\", seiten: async (pdfLib) => (await streckenbandPdf(pdfLib, m, plan, { planKmAbsteigend: optionen.planKmAbsteigend === true, zentraleKm: optionen.zentraleKm, status: ausgabe })).bytes }];\n"],   // l.502
  ["      if (p.length) teile.push({ titel: \"Protokolle des Warnsystems\", seiten: async (pdfLib) => (await protokollePdf(pdfLib, p, { firma, status: ausgabe })).bytes });\n",
    "      if (p.length) teile.push({ titel: \"Protokolle des Warnsystems\", seiten: async (pdfLib) => (await protokollePdf(pdfLib, p, { firma })).bytes });\n"],   // l.505
  ["    ...(mitSystem ? { aufbau: () => <AufbauAbschnitt {...eingabe} status={ausgabe} /> } : {}),\n",
    "    ...(mitSystem ? { aufbau: () => <AufbauAbschnitt {...eingabe} /> } : {}),\n"],   // l.593
  ["      {manuell && <ManuellErfassung key={manuell.nr} start={manuell.start} onFertig={manuellFertig} onAbbruch={() => setManuell(null)} />}\n",
    "      {manuell && <ManuellErfassung start={manuell.start} onFertig={manuellFertig} onAbbruch={() => setManuell(null)} />}\n"],   // l.676
  ["          <button type=\"button\" className=\"pj-knopf\" data-anker=\"projektierung-manuell-oeffnen\" onClick={() => setManuell({ start: null, datei: null, nr: dossierIdNeu() })}>{tt(\"Kein PDF? Von Hand erfassen\")}</button>\n",
    "          <button type=\"button\" className=\"pj-knopf\" data-anker=\"projektierung-manuell-oeffnen\" onClick={() => setManuell({ start: null })}>{tt(\"Kein PDF? Von Hand erfassen\")}</button>\n"],   // l.712
  ["      {modus === \"sipla\" && aktiv === ANGABEN_REITER && dossier && bearbeitenAn && <ManuellErfassung key={`${dossier.id}#${dossier.version}`} bearbeiten start={m}\n",
    "      {modus === \"sipla\" && aktiv === ANGABEN_REITER && dossier && bearbeitenAn && <ManuellErfassung key={`${dossier.id}#${dossier.version}`} bearbeiten start={dossier.modell}\n"],   // l.781
].map((p) => Object.freeze(p)));

export function ohneProjektierungNeu(quelle) {
  let s = quelle;
  for (const [neu, alt] of PROJEKTIERUNG_NACH_1058C) {
    const n = s.split(neu).length - 1;
    if (n !== 1) throw new Error(`ProjektierungBereich.jsx : ajout trouvé ${n} fois au lieu d'une : ${neu.slice(0, 120)}`);
    s = s.replace(neu, () => alt);
  }
  return s;
}
