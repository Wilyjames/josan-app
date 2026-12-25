// C2-EINSTELLEN 8 (23.12.2026, einstellungen:was_fehlt_1223, AUS : rien monté ni lu) — les trois ajouts de StammdatenSchirm.jsx, mot pour mot, ôtés avant une empreinte.
export const WAS_FEHLT_1223_STAMM_TEXT = Object.freeze([
  { neu: " import StammUnten from \"./StammUnten.jsx\";", alt: "", anzahl: 1 },   // 24.12 : stammdaten:wie_vorher_1224
  { neu: " import { faul } from \"../../components/FaulerBildschirm.jsx\"; import { wasFehltAn } from \"../standardwerte/wasFehltRein.js\";", alt: "", anzahl: 1 },
  { neu: " const WasFehlt=faul(()=>import(\"../standardwerte/WasFehlt.jsx\"));   // C2-EINSTELLEN 8", alt: "", anzahl: 1 },
  { neu: "{/* C2-EINSTELLEN 8 (einstellungen:was_fehlt_1223 ; AUS : rien) */wasFehltAn()&&<StammUnten Sec={Sec} titel=\"Einstellungen: Was fehlt\" innen=\"stammdaten.was_fehlt\" n=\"🧩\" t=\"EINSTELLUNGEN: WAS FEHLT\" ordnung={STAMM_ORDNUNG.neu} anker=\"stammdaten.was_fehlt_abschnitt\" sub=\"Was leer ist oder weit vom Standard liegt, was das bewirkt, und der Knopf dafür.\"><WasFehlt sd={sd} setStammdaten={setStammdaten} weeks={data.weeks} darf={stammDarf} drole={drole} onZiel={onZiel} toast={toast}/></StammUnten>}", alt: "", anzahl: 1 },
  // stammdaten:liste_einlesen_1223 (AUS : rien monté ni lu), trois ajouts
  { neu: " import { darfListe, listeEinlesenAn } from \"./listeEinlesen/schalter.js\";", alt: "", anzahl: 1 },
  { neu: " const ListeEinlesen=faul(()=>import(\"./listeEinlesen/ListeEinlesen.jsx\"));", alt: "", anzahl: 1 },
  { neu: "{/* stammdaten:liste_einlesen_1223 ; AUS : rien */listeEinlesenAn()&&darfListe(drole)&&<StammUnten Sec={Sec} titel=\"Ausgefüllte Liste einlesen\" innen=\"stammdaten.liste_einlesen\" n=\"📥\" t=\"AUSGEFÜLLTE LISTE EINLESEN\" ordnung={STAMM_ORDNUNG.neu} anker=\"stammdaten.liste_einlesen_abschnitt\" sub=\"Die Excel-Liste „Fehlende Daten“ zurück in die App bringen.\"><ListeEinlesen sd={sd} drole={drole} mutiereStammdaten={mutiereStammdaten} onZiel={onZiel} toast={toast}/></StammUnten>}", alt: "", anzahl: 1 },
  // stammdaten:aufbewahrung_1225 (AUS : rien monté ni lu), trois ajouts
  { neu: " import { aufbewahrungZeigenAn } from \"./aufbewahrung1225.js\";", alt: "", anzahl: 1 },
  { neu: " const AufbewahrungLesen=faul(()=>import(\"./AufbewahrungLesen.jsx\"));", alt: "", anzahl: 1 },
  { neu: "{/* stammdaten:aufbewahrung_1225 ; AUS : rien */aufbewahrungZeigenAn()&&<StammUnten Sec={Sec} titel=\"Aufbewahrungsfristen\" innen=\"stammdaten.aufbewahrung\" n=\"🗄\" t=\"AUFBEWAHRUNGSFRISTEN\" ordnung={STAMM_ORDNUNG.neu} anker=\"stammdaten.aufbewahrung_abschnitt\" sub=\"Wie lange die Unterlagen im Datencenter aufbewahrt werden. Nur zum Lesen, nichts wird von selbst gelöscht.\"><AufbewahrungLesen sd={sd}/></StammUnten>}", alt: "", anzahl: 1 },
]);
