// ============================================================
//  QCM PK.2 — INTERNE POST: ZUERST IN DIE TABELLE, GELÖSCHT WIRD NICHTS.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile PK.2
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:145): « Messages de la Dispo :
//  durée de conservation — a) Passer à une table d'abord, sans effacer ».
//  Die Frage war, wie lange die interne Post der Disposition aufbewahrt
//  wird. Die Antwort ist eine REIHENFOLGE: erst der Umzug in die Tabelle,
//  und dabei verschwindet keine Nachricht. Eine Frist nennt sie nicht —
//  also gibt es keine.
//
//  WAS SCHON LIEGT, UND HIER NUR NOCH BENANNT WIRD (nicht neu gebaut):
//   · die Tabelle: `chat_kv_nachrichten`, eine Zeile je Nachricht, samt
//     Spiegel- und Paritätsfunktion (supabase/migrations/
//     20261027010100_kvs_chat.sql:144-171, `kvs_dispomsgs`,
//     `kvs_dispomsgs_paritaet`);
//   · der Spiegel-Eintrag: src/data/kvSpiegelKv4.js:9 ;
//   · die Lesequelle: src/data/kvLeseQuellen.js:59 — `sperre: null`, die
//     Tabellen-Lesung ist also angeboten;
//   · der Schalter: `app_config.read_from["kvs:dispomsgs"]` = kv | dual |
//     tables, gelesen von backendFlag.modusFuer und der Tür
//     kv_tabellen_lesen (src/data/kvTabellenLesen.js:24).
//  Der Schalter selbst wird hier NICHT gestellt: das ist eine Sache der
//  Deploy-Sitzung, nicht eines Bauloses.
//
//  WAS DIESES MODUL IST. Die FRIST in Code, damit sie nachlesbar und
//  prüfbar ist: unbegrenzt, und kein Verfall. `darfPostVerfallen` sagt
//  immer nein und nennt den Grund — wer morgen eine Aufräum-Frist baut,
//  liest hier, dass der Inhaber sie nicht gewollt hat, und die Bank wird
//  rot, wenn irgendwo nach Alter gelöscht wird.
//
//  BLATTMODUL: kein Import. Der Modus wird hereingegeben (der Aufrufer hat
//  ihn von backendFlag), damit dieses Modul nichts lesen muss.
//
//  Bank: src/modules/chat/__tests__/qcm-pk-2-interne-post-aufbewahrung.test.jsx
// ============================================================

/** Der KV-Schlüssel der internen Post (Label „Interne Post", lib/kollisionsText.js:91). */
export const DISPO_POST_KEY = "state:dispomsgs";
/** Die Tabelle, in die sie umzieht — eine Zeile je Nachricht. */
export const DISPO_POST_TABELLE = "chat_kv_nachrichten";
/** Ihr Lese-Domäne-Name (`read_from["kvs:dispomsgs"]`). */
export const DISPO_POST_DOMAENE = "dispomsgs";
/** Die Aufbewahrungsfrist in Tagen. `null` = unbegrenzt (PK.2). */
export const AUFBEWAHRUNG_TAGE = null;
/** Die drei Stände des Umzugs. */
export const POST_MODI = Object.freeze(["kv", "dual", "tables"]);

const STAND = {
  kv: "Stand: noch im alten Speicher.",
  dual: "Stand: Tabelle und alter Speicher werden verglichen.",
  tables: "Stand: die Tabelle trägt die Nachrichten.",
};

/** Der Satz, den der Schirm zeigt. Ohne Modus nennt er nur die Regel. */
export function postAufbewahrungSatz(modus) {
  const satz = "Interne Post wird nicht nach Frist gelöscht. Die Nachrichten ziehen zuerst in eine "
    + "Tabelle um; dabei geht keine verloren.";
  const stand = STAND[String(modus || "")] || "";
  return stand ? satz + " " + stand : satz;
}

/** Die Frist als Befund: was gilt, wo die Post liegt, und ob gelöscht wird. */
export function postAufbewahrung(modus) {
  const m = POST_MODI.includes(String(modus || "")) ? String(modus) : null;
  return {
    schluessel: DISPO_POST_KEY,
    tabelle: DISPO_POST_TABELLE,
    domaene: DISPO_POST_DOMAENE,
    tage: AUFBEWAHRUNG_TAGE,
    unbegrenzt: AUFBEWAHRUNG_TAGE === null,
    modus: m,
    aufTabelle: m === "tables",
    umzugLaeuft: m === "dual",
    loeschenErlaubt: false,
    satz: postAufbewahrungSatz(m),
  };
}

/** Darf interne Post nach Alter verfallen? Nein — und das ist der Grund.
 *  Ein Aufräumen von Hand (eine Baustelle, ein Werksreset) ist etwas
 *  anderes als eine FRIST; diese Tür spricht nur über die Frist. */
export function darfPostVerfallen() {
  return {
    erlaubt: false,
    grund: "Inhaber-Entscheid PK.2: zuerst der Umzug in die Tabelle, und dabei wird nichts gelöscht. "
      + "Eine Aufbewahrungsfrist für interne Post gibt es nicht.",
  };
}
