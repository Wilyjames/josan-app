// C2-EINSTELLEN 8 (23.12.2026, einstellungen:was_fehlt_1223, AUS : rien monté ni lu) — les trois ajouts de StammdatenSchirm.jsx, mot pour mot, ôtés avant une empreinte.
export const WAS_FEHLT_1223_STAMM_TEXT = Object.freeze([
  { neu: " import { faul } from \"../../components/FaulerBildschirm.jsx\"; import { wasFehltAn } from \"../standardwerte/wasFehltRein.js\";", alt: "", anzahl: 1 },
  { neu: " const WasFehlt=faul(()=>import(\"../standardwerte/WasFehlt.jsx\"));   // C2-EINSTELLEN 8", alt: "", anzahl: 1 },
  { neu: "{/* C2-EINSTELLEN 8 (einstellungen:was_fehlt_1223 ; AUS : rien) */wasFehltAn()&&<Sec n=\"🧩\" t=\"EINSTELLUNGEN: WAS FEHLT\" anker=\"stammdaten.was_fehlt_abschnitt\" sub=\"Was leer ist oder weit vom Standard liegt, was das bewirkt, und der Knopf dafür.\"><WasFehlt sd={sd} setStammdaten={setStammdaten} weeks={data.weeks} darf={stammDarf} drole={drole} onZiel={onZiel} toast={toast}/></Sec>}", alt: "", anzahl: 1 },
]);
