// A3-PERSONAL (23.12.2026) : les corrections de StammdatenSchirm.jsx (comptes d'accès non lus, délai dépassé, mot de passe sans réponse,
// saisie refusée). Comme _1213-konten-stamm.js : chacune ramenée à sa forme d'avant, exactement une fois, PUIS le reste est jugé
// octet pour octet — la fixture n'est PAS régénérée. À défaire EN PREMIER.
export const A3_1223_STAMM_TEXT = [
  { neu: "passwortUnsicher, kontoFristText, kontenMitStand, ",
    alt: "", anzahl: 1 },
  { neu: ",undefined,kontoFristText(body.action)",
    alt: "", anzahl: 1 },
  { neu: "kontenMitStand(d)",
    alt: "d.profiles||[]", anzahl: 1 },
  { neu: "statusUnbekannt)return{st:\"unbekannt\",wort:tt(\"Stand nicht gelesen\"),titel:tt(\"Der Konten-Server konnte nicht lesen, wer sich schon angemeldet hat. Bitte die Seite neu laden.\"),acc:a};if(a.",
    alt: "", anzahl: 1 },
  { neu: "if(e&&e.frist)loadKonten();",
    alt: "", anzahl: 1 },
  { neu: "if(e&&e.frist)await passwortUnsicher({frage,tt,email:acc.email,temp});else ",
    alt: "", anzahl: 1 },
  { neu: " false;return ",
    alt: ";", anzahl: 1 },
  { neu: "(sd.mitarbeiter||[]).some(m=>einladeStand(m).st===\"unbekannt\")?tt(\"Stand der Konten nicht gelesen — bitte die Seite neu laden.\"):(()=>{const n=(sd.mitarbeiter||[]).filter(m=>[\"ohne_mail\",\"doppelt\"].includes(einladeStand(m).st)).length;return n?`${tt(\"Niemand einladbar\")} · ${n} ${tt(\"ohne eigene E-Mail\")}`:tt(\"Alle eingeladen — niemand offen.\");})(",
    alt: "tt(\"Alle eingeladen — niemand offen.\"", anzahl: 1 },
  { neu: "import { StammLage } from \"../verwaltung/components/PersonalLage.jsx\"; ",   // INFO-STANDARD : personal:lage_zuerst_1223, AUS = rien rendu
    alt: "", anzahl: 1 },
  { neu: "<StammLage sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis} kontaktLesbar={maDarf} drole={drole}/>",
    alt: "", anzahl: 1 },
  { neu: "mit eingeschalteter Sperre sperrt.",   // Ordre du Chef 23.12 : ohne Sperre kein Blockieren
    alt: "sperrt.", anzahl: 2 },
  { neu: "mit eingeschalteter Sperre (Standard)",
    alt: "(Standard)", anzahl: 1 },
  { neu: "onClick={()=>resetPw(a)}>{tt(\"Passwort zurücksetzen\")}</button>",   // 67484970c31 (23.12) : le mot allemand au lieu de « Reset »
    alt: "onClick={()=>resetPw(a)}>Reset</button>", anzahl: 1 },
  { neu: "e.funktion===\"ohne_funktion\"?tt(\"ohne Funktion\"):e.funktion}",   // le nom de code ne se montre pas
    alt: "e.funktion}", anzahl: 1 },
  { neu: "data-testid=\"stamm-konten-fehler\">⚠ {tt(\"Konten nicht gelesen\")}: {kontenFehler} <button type=\"button\" className=\"btn-ghost sm\" data-testid=\"stamm-konten-neu\" disabled={!!busyK} onClick={async()=>{setBusyK(\"konten-neu\");try{await loadKonten();}finally{setBusyK(\"\");}}}>{tt(\"Erneut laden\")}</button></span>:",   // C2-BAUSTELLE-GANZ (23.12) : « Erneut laden » à côté des comptes non lus
    alt: "data-testid=\"stamm-konten-fehler\">⚠ {kontenFehler}</span>:", anzahl: 1 },
  { neu: "import { abwesenheitenNachlesen } from \"./austrittNachlesen1223.js\"; ",   // après un départ, l'écran relit les absences archivées
    alt: "", anzahl: 1 },
  { neu: "setQualis(frisch);abwesenheitenNachlesen();}",
    alt: "setQualis(frisch);}", anzahl: 1 },
  { neu: "Der Eintrag und sein Stundenlohn verschwinden. Seine Dokumente, Nachweise und Abwesenheiten werden archiviert (im Verlauf nachlesbar). Geleistete Schichten, Leistungsnachweise und der Verlauf bleiben.",   // la boîte disait que les Nachweise restent : ils sont archivés
    alt: "Der Eintrag, sein Stundenlohn und seine Dokumente verschwinden (Dokumente werden archiviert, im Verlauf nachlesbar). Geleistete Schichten, Nachweise und der Verlauf bleiben.", anzahl: 1 },
  { neu: " import { falteAnmelden } from \"../../lib/hotfixEntlasten1215.js\";",   // MA-2 (23.12) : « Rechte öffnen » de la Lage ouvre l'endroit des droits
    alt: "", anzahl: 1 },
  { neu: "useEffect(()=>falteAnmelden({enthaelt:(a)=>a===\"stammdaten.alle_rechte\",oeffnen:()=>setRechteOffen(true)}),[]);",
    alt: "", anzahl: 1 },
];
/** L'écran sans ces corrections ; une correction absente ou double = erreur. */
export function vorA3(s) {
  for (const r of A3_1223_STAMM_TEXT) {
    if (s.split(r.neu).length - 1 !== r.anzahl) throw new Error(`NON PROUVÉ : ${r.neu.slice(0, 80)}`);
    s = s.split(r.neu).join(r.alt);
  }
  return s;
}
