// ============================================================
//  26.10.2026 · Audit W2, S01 — LE REGISTRE DES SOURCES, PAR DOMAINE ET
//  PAR OPÉRATION.
//
//  POURQUOI. `app_config.read_from` (backendFlag.js) dit, par domaine, d'où
//  l'ÉCRAN lit. Il ne dit pas qui fait foi, qui écrit, quelle copie suit ni
//  quel canal prévient les autres navigateurs — et ces quatre réponses
//  diffèrent d'une OPÉRATION à l'autre du même domaine. Mesuré en production
//  le 26.10 (S01-S02-S04-KV-TABELLEN.md) : `planung`, `lohn`, `verwaltung`,
//  `notifications` sont à `tables`, mais `planung` et `verwaltung`/`lohn`
//  rendent encore le KV gagnant à la lecture (`tabellenAbgleichen`,
//  `fichenAbgleichen`, `lohnAbgleichen`), et `lohn/repository.js` ne lit
//  jamais que le KV. « read_from = tables » n'est donc pas « domaine migré ».
//
//  CE QUE CE FICHIER EST. Une DÉCLARATION, lue dans le code tel qu'il est le
//  26.10 — il ne commande aucun chemin, sauf un : `abgleichBeimLesen(domaine)`,
//  l'interrupteur du rapprochement à la lecture (S02). Il vaut `true` partout
//  où un écrivain du KV existe encore : le comportement d'aujourd'hui. Le
//  couper se fait ICI, domaine par domaine (planung d'abord : 0 écart mesuré),
//  le jour où `kvSchreiber` est vide — `registerPruefen` refuse l'inverse.
//
//  CE QU'IL NE FAIT PAS. Il ne bascule aucun drapeau, n'écrit rien, ne lit
//  aucune base. Chaque opération cite le code qui la porte (`code.muster`) :
//  le banc `quellen-register.test.js` relit ces fichiers, un registre en
//  retard sur le code y devient rouge.
//
//  Forme d'une opération :
//    { kv: Quelle, tables: Quelle, code: [{ datei, muster }] }
//  `kv` = ce qui vaut quand le domaine lit le KV, `tables` = quand
//  `read_from.<domaine> = tables`. Une Quelle :
//    autoritativ  ce qui fait foi (`kv:<clé>`, `tabelle:<nom>`, `rpc:<nom>`)
//    version      le témoin de concurrence de cette source
//    schreiber    [{ wer, bedingung }] — bedingung : `immer` |
//                 `read_from=tables` (même interrupteur que la lecture) |
//                 `write_to=tables` (drapeau LOCAL de recette, coupé par défaut)
//    kopie        la copie de compatibilité tenue dans le même geste, ou null
//    topic        les canaux qui préviennent les autres navigateurs
// ============================================================
// Module FEUILLE : aucun import. Planung et Lohnsätze le lisent à chaque
// lecture ; la liste câblée (`VERDRAHTETE_DOMAENEN`, backendFlag.js) se passe
// à `registerPruefen` par qui la vérifie.

/** Les dix-neuf domaines que les migrations posent dans `app_config.read_from`
 *  (20260718990000, 20260912170000, 20260912190000, 20260912210000,
 *  20260912230000). Mesuré en production le 26.10 : les mêmes dix-neuf. */
export const READ_FROM_DOMAENEN = Object.freeze([
  "anschlaege", "antraege", "buero", "chat", "fahrgemeinschaft", "finanzen",
  "kaskade", "kraftstoff", "ln", "lohn", "material", "notation", "notifications",
  "personal", "planung", "sicherung", "unterkunft", "verlauf", "verwaltung",
]);

/** La carte `read_from` de la production, relevée le 26.10.2026 (lecture
 *  seule, `scripts/audit-w2/kv-tabellen-messen.mjs`). Un fait daté, pas une
 *  source : System-Health passe la carte vivante à `registerPruefen`. */
export const READ_FROM_PRODUKTION_2026_10_26 = Object.freeze(Object.fromEntries(
  READ_FROM_DOMAENEN.map((d) => [d, ["planung", "lohn", "verwaltung", "notifications"].includes(d) ? "tables" : "kv"])));

const KV_RT = "app_state_rt";                      // supabase.js, canal du KV
const KV_VERSION = "app_state.version (CAS de sSet)";
// `read_from=dual` : P15, le journal écrit KV ET table (modusFuer).
// `kv_spiegel=an` : Plan KV, la copie SERVEUR (déclencheur sur app_state,
// app_config.kv_spiegel.<domaine>) — coupée par défaut, voir KV_SPIEGEL.
const BEDINGUNGEN = ["immer", "read_from=tables", "write_to=tables", "read_from=dual", "kv_spiegel=an"];

/** Un domaine qui n'a que le KV : même source quel que soit l'interrupteur. */
function nurKv(schluessel, wer, extra = {}) {
  const q = { autoritativ: schluessel.map((k) => "kv:" + k).join(" + "), version: KV_VERSION,
    schreiber: [{ wer, bedingung: "immer" }], kopie: null, topic: [KV_RT, ...(extra.topic || [])] };
  return {
    schalter: null,
    operationen: {
      lesen: { kv: q, tables: q, code: extra.code || [] },
      schreiben: { kv: q, tables: q, code: extra.code || [] },
    },
    abgleichBeimLesen: null,
    notiz: extra.notiz || "Kein Lesezweig zu den Tabellen; read_from bleibt hier ohne Wirkung.",
  };
}

export const QUELLEN_REGISTER = Object.freeze({
  // ---------------------------------------------------------------- planung
  planung: {
    schalter: { art: "eigen", datei: "src/data/repositories/planung.js", muster: "export function planungBackend\\(\\)",
      notiz: "Liest app_config.read_from.planung selbst; im Team-Modus Standard 'tables' (ABW-PLAN-MAGAZIN-STANDARD-01)." },
    operationen: {
      wocheLesen: {
        kv: { autoritativ: "kv:plan:week:<tag>", version: KV_VERSION,
          schreiber: [{ wer: "planungRepository.writeWeek — KV", bedingung: "immer" }], kopie: null, topic: [KV_RT] },   // 26.10.2026 R2 : « — KV », pas « (KV) » : gate-sweep (ruferVon) lisait « X.y (» comme un appel et retirait P5 à writeWeek
        tables: { autoritativ: "rpc:plan_woche_lesen", version: "Empreintes `gelesen` je Kasten (plan_wochen)",
          schreiber: [{ wer: "wocheAblage.ablegen → plan_woche_schreiben", bedingung: "read_from=tables" }],
          kopie: "kv:plan:week:<tag> (kvKopie)", topic: [KV_RT],
          gewinntBeiAbweichung: "kv", abgleich: "tabellenAbgleichen" },
        code: [{ datei: "src/data/repositories/planung.js", muster: "const \\[w, ausKv\\] = await Promise.all\\(\\[tabellenLesen\\(tag\\)" },
          { datei: "src/data/repositories/planung.js", muster: "abgleichBeimLesen\\(\"planung\"\\)" }],
      },
      wocheSchreiben: {
        kv: { autoritativ: "kv:plan:week:<tag>", version: KV_VERSION,
          schreiber: [{ wer: "wocheAblage.ablegen → kv.writeWeek", bedingung: "immer" },
            { wer: "queueTablesWrite (Spiegel 'dual')", bedingung: "write_to=tables" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "rpc:plan_woche_schreiben", version: "Empreintes `gelesen` je Kasten (plan_wochen)",
          schreiber: [{ wer: "wocheAblage.ablegen → tabellenSchreiben", bedingung: "read_from=tables" }],
          kopie: "kv:plan:week:<tag> (kvKopie)", topic: [KV_RT] },
        code: [{ datei: "src/data/repositories/planung.js", muster: "const gespeichert = await tabellenSchreiben\\(tag, week\\);\\s*await kvKopie\\(tag, gespeichert\\);" }],
      },
      wochenListe: {
        kv: { autoritativ: "kv:plan:index", version: KV_VERSION,
          schreiber: [{ wer: "planungRepository.writeIndex", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "tabelle:plan_wochen", version: "keine (Liste)",
          schreiber: [{ wer: "plan_woche_schreiben", bedingung: "read_from=tables" }], kopie: "kv:plan:index", topic: [KV_RT] },
        code: [{ datei: "src/data/repositories/planung.js", muster: "async function listWeeksTables\\(\\)" }],
      },
    },
    // S02 — la lecture rapproche : un KV différent des tables gagne et y
    // retourne. Tant qu'un écrivain du KV existe, couper ce rapprochement
    // perdrait son écriture.
    abgleichBeimLesen: { aktiv: true, funktion: "tabellenAbgleichen",
      kvSchreiber: ["kvKopie (planung.js, Kopie nach jedem Tabellen-Geste)",
        "scripts/dispo/woche-ersetzen.mjs", "Tabs, die read_from vor der Bascule gelesen haben"],
      gemessen: "Produktion 26.10.2026: 0 Abweichungen auf 11 gefüllten Wochen",
      // Kein Server-Spiegel : KASTEN-01 urteilt über die entpackte Form, und
      // plan_woche_schreiben gehört nicht in den Trigger von app_state
      // (20261026231300_kvs_plan_paritaet.sql — nur die Parität).
      serverSpiegel: null },
  },

  // -------------------------------------------------------------- verwaltung
  verwaltung: {
    schalter: { art: "backendFuer", datei: "src/lib/lohnsaetze.js", muster: "return backendFuer\\(\"verwaltung\"\\);" },
    operationen: {
      stammdatenLesen: {
        kv: { autoritativ: "kv:app:stammdaten", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben (Block)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        // L'écran lit le BLOC dans les deux modes ; les lignes ne sont lues
        // que par le rapprochement.
        tables: { autoritativ: "kv:app:stammdaten", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben → fichenZuerst (stammdaten_fiche_schreiben)", bedingung: "read_from=tables" }],
          kopie: "tabelle:mitarbeiter (fichenAbgleichen)", topic: [KV_RT],
          gewinntBeiAbweichung: "kv", abgleich: "fichenAbgleichen" },
        code: [{ datei: "src/lib/lohnsaetze.js", muster: "if \\(sdTab && sd\\) await fichenAbgleichen\\(sd" },
          { datei: "src/lib/lohnsaetze.js", muster: "return verschmelzen\\(sd, ls\\);\\n\\}" }],
      },
      stammdatenSchreiben: {
        kv: { autoritativ: "kv:app:stammdaten", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben (Block)", bedingung: "immer" },
            { wer: "zeilenZuerstSchreiben", bedingung: "write_to=tables" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "rpc:stammdaten_fiche_schreiben", version: "mitarbeiter.fiche_version",
          schreiber: [{ wer: "fichenZuerst", bedingung: "read_from=tables" }],
          kopie: "kv:app:stammdaten (Block, im selben Geste)", topic: [KV_RT] },
        code: [{ datei: "src/lib/lohnsaetze.js", muster: "const fichenWeg = stammdatenBackend\\(\\) === \"tables\";" }],
      },
      dokumente: {
        kv: { autoritativ: "kv:state:verwaltung", version: KV_VERSION,
          schreiber: [{ wer: "verwaltungRepository (KV)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "kv:state:verwaltung", version: KV_VERSION,
          schreiber: [{ wer: "verwaltungRepository (KV)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        code: [{ datei: "src/modules/verwaltung/repository.js", muster: "Dokument tables übersprungen" }],
      },
    },
    abgleichBeimLesen: { aktiv: true, funktion: "fichenAbgleichen",
      kvSchreiber: ["stammdatenSchreiben (Block-Kopie nach den Zeilen)", "Tabs vor der Bascule", "Wiederherstellung/Werksreset (Block)"],
      gemessen: "Produktion 26.10.2026: 1 Fiche mit abweichendem Feld, 14 aktive Zeilen ohne Fiche",
      serverSpiegel: "stammdaten" },
  },

  // -------------------------------------------------------------------- lohn
  lohn: {
    schalter: { art: "backendFuer", datei: "src/lib/lohnsaetze.js", muster: "return backendFuer\\(\"lohn\"\\);" },
    operationen: {
      lohnsaetzeLesen: {
        kv: { autoritativ: "kv:state:lohnsaetze", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben (Lohnteil)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "kv:state:lohnsaetze", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben → lohnZuerst (lohnsatz_schreiben)", bedingung: "read_from=tables" }],
          kopie: "tabelle:lohn_stundensaetze + lohn_funktionszusaetze (lohnAbgleichen)", topic: [KV_RT],
          gewinntBeiAbweichung: "kv", abgleich: "lohnAbgleichen" },
        code: [{ datei: "src/lib/lohnsaetze.js", muster: "if \\(lsTab && ls\\) await lohnAbgleichen\\(ls" }],
      },
      lohnsaetzeSchreiben: {
        kv: { autoritativ: "kv:state:lohnsaetze", version: KV_VERSION,
          schreiber: [{ wer: "stammdatenSchreiben (Lohnteil)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "rpc:lohnsatz_schreiben", version: "gelesener Wert je Satz (`alt`)",
          schreiber: [{ wer: "lohnZuerst", bedingung: "read_from=tables" }],
          kopie: "kv:state:lohnsaetze (im selben Geste)", topic: [KV_RT] },
        code: [{ datei: "src/lib/lohnsaetze.js", muster: "await lohnZuerst\\(letzteLohnsaetze, neu\\);" }],
      },
      // Le module Lohn (konfig, Abrechnung) ne lit QUE le KV, drapeau ou non.
      lohnKonfig: {
        kv: { autoritativ: "kv:state:lohnkonfig", version: KV_VERSION,
          schreiber: [{ wer: "lohnRepository.konfigSetzen", bedingung: "immer" },
            { wer: "tUpsertConfig (Spiegel app_config)", bedingung: "write_to=tables" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "kv:state:lohnkonfig", version: KV_VERSION,
          schreiber: [{ wer: "lohnRepository.konfigSetzen", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        code: [{ datei: "src/modules/lohn/repository.js", muster: "export function lohnBackend\\(\\) \\{[\\s\\S]{0,320}?\\n  return \"kv\";\\n\\}" }],
      },
    },
    abgleichBeimLesen: { aktiv: true, funktion: "lohnAbgleichen",
      kvSchreiber: ["stammdatenSchreiben (Block-Kopie nach den Zeilen)", "Tabs vor der Bascule"],
      gemessen: "Produktion 26.10.2026: 1 abweichender Satz von 1549",
      serverSpiegel: "lohnsaetze" },
  },

  // ----------------------------------------------------------- notifications
  notifications: {
    schalter: { art: "backendFuer", datei: "src/modules/notifications/repository.js", muster: "return backendFuer\\(\"notifications\"\\);" },
    operationen: {
      liste: {
        kv: { autoritativ: "kv:state:notifv2", version: KV_VERSION,
          schreiber: [{ wer: "notificationsRepository.sende — KV", bedingung: "immer" }], kopie: null, topic: [KV_RT, "user:<id>"] },
        tables: { autoritativ: "tabelle:notifications", version: "keine (Zeile je Empfänger)",
          schreiber: [{ wer: "notificationsRepository.sende → tabelleSenden", bedingung: "read_from=tables" }],
          kopie: "kv:state:notifv2 (kv.sende)", topic: [KV_RT, "user:<id>"] },
        code: [{ datei: "src/modules/notifications/repository.js", muster: "await backends\\[notificationsBackend\\(\\)\\]\\.list\\(who\\)" }],
      },
      senden: {
        kv: { autoritativ: "kv:state:notifv2", version: KV_VERSION,
          schreiber: [{ wer: "kv.sende", bedingung: "immer" }, { wer: "spiegleNotifTabelle", bedingung: "write_to=tables" }],
          kopie: null, topic: [KV_RT, "user:<id>"] },
        tables: { autoritativ: "tabelle:notifications", version: "keine (Zeile je Empfänger)",
          schreiber: [{ wer: "tables.tabelleSenden", bedingung: "read_from=tables" }],
          // Plan KV étape 3 : la copie tombe quand read_from["notifications:kv"] = "aus" (kvAus).
          kopie: "kv:state:notifv2 (kv.sende) — entfällt bei kvAus(\"notifications\")", topic: [KV_RT, "user:<id>"] },
        code: [{ datei: "src/modules/notifications/repository.js", muster: "const srv = await tables\\.tabelleSenden\\(\\[n\\]\\);" },
          { datei: "src/modules/notifications/repository.js", muster: "if \\(kvAus\\(\"notifications\"\\)\\) \\{\\n        const m = ohneKvMeldung\\(n\\);" }],
      },
      // Les sentinelles se relisent au magasin (n°266) — sauf sous kvAus, où
      // la copie n'est plus tenue : elles se relisent par rpc:glocke_meldungen.
      meldungenVomTyp: {
        kv: { autoritativ: "kv:state:notifv2", version: KV_VERSION,
          schreiber: [{ wer: "kv.sende", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "kv:state:notifv2", version: KV_VERSION,
          schreiber: [{ wer: "kv.sende (Kopie)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        beiKvAus: { autoritativ: "rpc:glocke_meldungen", version: "keine (Zeile je Empfänger)",
          schreiber: [{ wer: "tables.tabelleSenden", bedingung: "read_from=tables" }], kopie: null, topic: ["notifications (postgres_changes)"] },
        code: [{ datei: "src/modules/notifications/repository.js", muster: "backends\\[be === \"tables\" \\? \"kv\" : be\\]\\.meldungenVomTyp\\(typen\\)" },
          { datei: "src/modules/notifications/repository.js", muster: "if \\(be === \"tables\" && kvAus\\(\"notifications\"\\)\\) return tables\\.tabelleMeldungen\\(typen\\);" }],
      },
    },
    abgleichBeimLesen: null,
  },

  // -------------------------------------------------------------------- chat
  chat: {
    schalter: { art: "backendFuer", datei: "src/modules/chat/repository.js", muster: "return backendFuer\\(\"chat\"\\);" },
    operationen: {
      nachrichten: {
        kv: { autoritativ: "kv:chat:konv:<id>", version: KV_VERSION,
          schreiber: [{ wer: "kv.senden", bedingung: "immer" }], kopie: null, topic: [KV_RT, "chat:<konvId>"] },
        tables: { autoritativ: "tabelle:nachrichten", version: "keine (Zeile je Nachricht)",
          schreiber: [{ wer: "tables.senden", bedingung: "read_from=tables" }], kopie: null, topic: ["chat:<konvId>"] },
        code: [{ datei: "src/modules/chat/repository.js", muster: "async nachrichten\\(konvId\\) \\{ return backends\\[chatBackend\\(\\)\\]\\.nachrichten\\(konvId\\); \\}" }],
      },
      senden: {
        kv: { autoritativ: "kv:chat:konv:<id>", version: KV_VERSION,
          schreiber: [{ wer: "kv.senden", bedingung: "immer" }], kopie: null, topic: [KV_RT, "chat:<konvId>"] },
        tables: { autoritativ: "tabelle:nachrichten", version: "keine (Zeile je Nachricht)",
          schreiber: [{ wer: "tables.senden", bedingung: "read_from=tables" }], kopie: null, topic: ["chat:<konvId>"] },
        code: [{ datei: "src/modules/chat/repository.js", muster: "return backends\\[chatBackend\\(\\)\\]\\.senden\\(konvId, msg\\);" }],
      },
    },
    abgleichBeimLesen: null,
  },

  // -------------------------------------------------------------- kraftstoff
  kraftstoff: {
    schalter: { art: "backendFuer", datei: "src/modules/kraftstoff/repository.js", muster: "return backendFuer\\(\"kraftstoff\"\\);" },
    operationen: {
      // La SEULE lecture qui bascule : les véhicules.
      fahrzeuge: {
        kv: { autoritativ: "kv:state:fuhrpark", version: KV_VERSION,
          schreiber: [{ wer: "fuhrparkRepository (KV)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "tabelle:fahrzeuge", version: "keine",
          schreiber: [{ wer: "fuhrparkRepository → Spiegel fahrzeuge", bedingung: "write_to=tables" }],
          kopie: null, topic: ["tabellen_rt (nur write_to=tables)"] },
        code: [{ datei: "src/modules/kraftstoff/repository.js", muster: "if \\(kraftstoffBackend\\(\\) === \"tables\"\\) \\{\\s*try \\{ return await tablesFahrzeuge\\(\\); \\}" },
          { datei: "src/modules/fuhrpark/repository.js", muster: "if \\(dualSchreiben\\(\\)\\)" }],
      },
      vorgaenge: {
        kv: { autoritativ: "kv:state:fuelreq", version: KV_VERSION,
          schreiber: [{ wer: "kraftstoffRepository (KV)", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "kv:state:fuelreq", version: KV_VERSION,
          schreiber: [{ wer: "kraftstoffRepository (KV)", bedingung: "immer" }], kopie: "RPC best-effort (Leitstand)", topic: [KV_RT] },
        code: [{ datei: "src/modules/kraftstoff/repository.js", muster: "async leitstand\\(\\) \\{ return kv\\.leitstand\\(\\); \\}" }],
      },
    },
    abgleichBeimLesen: null,
  },

  // ---------------------------------------------------------------------- ln
  ln: {
    schalter: { art: "backendFuer", datei: "src/modules/ln/repository.js", muster: "return backendFuer\\(\"ln\"\\);" },
    operationen: {
      liste: {
        kv: { autoritativ: "kv:state:ln", version: KV_VERSION,
          schreiber: [{ wer: "lnRepository.einreichen — KV", bedingung: "immer" }], kopie: null, topic: [KV_RT, "sakra_kanal"] },
        tables: { autoritativ: "tabelle:leistungsnachweise", version: "keine",
          schreiber: [{ wer: "rpcEinreichen (ln_einreichen)", bedingung: "write_to=tables" },
            { wer: "spiegleLnRec", bedingung: "write_to=tables" }], kopie: null, topic: [KV_RT, "sakra_kanal"] },
        code: [{ datei: "src/modules/ln/repository.js", muster: "if \\(lnBackend\\(\\) !== \"tables\"\\) return kv\\.list\\(\\);" },
          { datei: "src/modules/ln/repository.js", muster: "if \\(dualSchreiben\\(\\)\\)\\s*await \\(async \\(\\) => \\{\\s*const lnId" }],
      },
    },
    abgleichBeimLesen: null,
  },

  // ------------------------------------------------ domaines au seul KV
  anschlaege: nurKv(["state:anschlaege", "state:anschlag_lesungen"], "anschlaegeRepository", { topic: ["anschlaege"] }),
  antraege: nurKv(["state:sonstige_antraege"], "antraegeRepository"),
  buero: nurKv(["state:buero", "state:bueroabschluss", "state:buerokonfig"], "Büro (Lohn-Modul)"),
  fahrgemeinschaft: nurKv(["state:fahrgemeinschaft", "state:fahrgemeinschaften"], "fahrgemeinschaftRepository"),
  finanzen: nurKv(["state:finanzen"], "Finanzen"),
  kaskade: nurKv(["state:kaskade_journal"], "Kaskade"),
  material: nurKv(["state:material"], "materialRepository"),
  notation: nurKv(["state:notation"], "notationRepository"),
  personal: nurKv(["state:personalakte"], "verwaltungRepository (Personalakte)"),
  sicherung: nurKv(["backup:*"], "lib/backup.js"),
  unterkunft: nurKv(["state:unterkunft", "state:unterkunft_zuordnungen"], "unterkunftRepository"),
  // ----------------------------------------------------------------- verlauf
  // P15 (20261026200700) : trois modes, par modusFuer("verlauf") — kv, dual, tables.
  verlauf: {
    schalter: { art: "modusFuer", datei: "src/lib/verlaufTabelle.js", muster: "return modusFuer\\(VERLAUF_DOMAENE\\);" },
    operationen: {
      eintragen: {
        kv: { autoritativ: "kv:state:eventlog + kv:state:eventlog_archiv*", version: KV_VERSION,
          schreiber: [{ wer: "logEreignisKv", bedingung: "immer" },
            { wer: "logEreignis → tabelleAnhaengen (Kopie, best effort)", bedingung: "read_from=dual" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "rpc:verlauf_anhaengen (event_log, quelle_key='verlauf')", version: "event_idempotenz (verlauf:<id>)",
          schreiber: [{ wer: "logEreignis → tabelleAnhaengen", bedingung: "read_from=tables" }],
          kopie: "kv:state:eventlog nur wenn die Tabelle ablehnt", topic: [KV_RT] },
        code: [{ datei: "src/lib/verlauf.js", muster: "const zurTabelle = \\(ev\\) => tabelleAnhaengen\\(ev\\);" }],
      },
      lesen: {
        kv: { autoritativ: "kv:state:eventlog + kv:state:eventlog_archiv*", version: KV_VERSION,
          schreiber: [{ wer: "logEreignisKv", bedingung: "immer" }], kopie: null, topic: [KV_RT] },
        tables: { autoritativ: "rpc:verlauf_seite ∪ kv (ancien format, lu encore)", version: "keine (append-only)",
          schreiber: [{ wer: "logEreignis → tabelleAnhaengen", bedingung: "read_from=tables" }], kopie: null, topic: [KV_RT] },
        code: [{ datei: "src/lib/verlaufTabelle.js", muster: "supabase\\.rpc\\(\"verlauf_seite\"" }],
      },
    },
    abgleichBeimLesen: null,
  },
});

/** Plan KV (20261026230000 ff.) — LES COPIES SERVEUR. Un déclencheur sur
 *  app_state recopie la clé dans sa table, une ligne par entité, quand
 *  app_config.kv_spiegel.<miroir> = "an" (coupé par défaut). Aucune lecture
 *  de l'application ne s'y branche encore : la source reste le KV. Chaque
 *  ligne cite la migration qui l'enregistre (banc s01-quellen-register). */
export const KV_SPIEGEL = Object.freeze({
  dokumente: { quelle: "kv:state:dokumente", tabelle: "ausgangsdokumente", migration: "20261026230100_kvs_dokumente.sql" },
  praesenz: { quelle: "kv:plan:praesenz:<tag>", tabelle: "plan_praesenz", migration: "20261026230200_kvs_praesenz.sql" },
  dispoprofile: { quelle: "kv:state:dispoprofiles", tabelle: "dispo_profile", migration: "20261026230300_kvs_dispoprofile.sql" },
  dossiers: { quelle: "kv:state:dossiers", tabelle: "dossiers", migration: "20261026230500_kvs_dossiers.sql" },
  kaskaden: { quelle: "kv:state:kaskade_journal", tabelle: "kaskaden", migration: "20261026230600_kvs_kaskaden.sql", readFrom: "kaskade" },
  sentinelle: { quelle: "kv:state:sentinelle", tabelle: "sentinelle_konstate", migration: "20261026230700_kvs_sentinelle.sql" },
  zeitbefunde: { quelle: "kv:state:zeitbefunde", tabelle: "zeitbefunde", migration: "20261026230800_kvs_zeitbefunde.sql" },
  bestaetigungen: { quelle: "kv:state:conf2 + kv:state:conf", tabelle: "wochen_bestaetigungen + schicht_bestaetigungen",
    migration: "20261026230900_kvs_bestaetigungen.sql" },
  // Étapes 8 et 10 : le rapprochement à la lecture RESTE (abgleichBeimLesen) ;
  // le miroir fait la même chose côté serveur, au moment où le KV s'écrit.
  stammdaten: { quelle: "kv:app:stammdaten", tabelle: "mitarbeiter", migration: "20261026231100_kvs_stammdaten.sql", readFrom: "verwaltung" },
  lohnsaetze: { quelle: "kv:state:lohnsaetze", tabelle: "lohn_stundensaetze + lohn_funktionszusaetze",
    migration: "20261026231200_kvs_lohnsaetze.sql", readFrom: "lohn" },
  verwaltung: { quelle: "kv:state:verwaltung (urlaubKonto)", tabelle: "urlaub_konto",
    migration: "20261026231400_kvs_verwaltung_urlaubkonto.sql" },
  // Lots 4 et 5 (27.10.2026) : une ligne par entité, outil commun kv4_teile
  // (20261027010000). Mêmes règles : coupé par défaut, le KV reste la source.
  chat: { quelle: "kv:chat:konv:<fil>", tabelle: "chat_kv_nachrichten", migration: "20261027010100_kvs_chat.sql" },
  msgs: { quelle: "kv:state:msgs", tabelle: "chat_kv_nachrichten", migration: "20261027010100_kvs_chat.sql" },
  dispomsgs: { quelle: "kv:state:dispomsgs", tabelle: "chat_kv_nachrichten", migration: "20261027010100_kvs_chat.sql" },
  lnanfragen: { quelle: "kv:state:lnanfragen", tabelle: "ln_kv_anfragen", migration: "20261027010300_kvs_lnanfragen.sql" },
  akten: { quelle: "kv:state:akten", tabelle: "akten", migration: "20261027010400_kvs_akten.sql" },
  ln: { quelle: "kv:state:ln", tabelle: "ln_kv_nachweise", migration: "20261027010200_kvs_ln.sql" },
  qualis: { quelle: "kv:state:qualis", tabelle: "ma_kv_qualis", migration: "20261027010500_kvs_qualis.sql" },
  psaq: { quelle: "kv:state:psaq", tabelle: "psa_quittungen", migration: "20261027010600_kvs_psaq.sql" },
  wa: { quelle: "kv:state:wa", tabelle: "wochenplan_versand", migration: "20261027010700_kvs_wa.sql" },
  notifstatus: { quelle: "kv:state:notifstatus", tabelle: "notification_quittungen", migration: "20261027010800_kvs_notifstatus.sql" },
  geo: { quelle: "kv:geo:<empreinte>", tabelle: "geo_cache", migration: "20261027010900_kvs_geo.sql" },
  geoadr: { quelle: "kv:geoadr:<empreinte>", tabelle: "geo_cache", migration: "20261027010900_kvs_geo.sql" },
  route: { quelle: "kv:route:<empreinte>", tabelle: "geo_cache", migration: "20261027010900_kvs_geo.sql" },
  dokumentationen: { quelle: "kv:state:dokumentationen", tabelle: "dokumentationen", migration: "20261027011000_kvs_dokumentationen.sql" },
  lohnkonfig: { quelle: "kv:state:lohnkonfig", tabelle: "lohn_konfig", migration: "20261027011100_kvs_lohn.sql" },
  lohnabschluss: { quelle: "kv:state:lohnabschluss", tabelle: "lohn_abrechnungsstand", migration: "20261027011100_kvs_lohn.sql" },
  lohnklaerung: { quelle: "kv:state:lohnklaerung", tabelle: "lohn_klaerungsfaelle", migration: "20261027011100_kvs_lohn.sql" },
  lohnkosten: { quelle: "kv:state:lohnkosten", tabelle: "lohnkosten_kv_perioden", migration: "20261027011200_kvs_lohnkosten.sql" },
  erinner: { quelle: "kv:state:erinner", tabelle: "bestaetigung_erinnerungen", migration: "20261027011300_kvs_erinner.sql" },
  koordination: { quelle: "kv:state:koordination", tabelle: "koordination_kv_eintraege", migration: "20261027011400_kvs_koordination.sql" },
  notation: { quelle: "kv:state:notation", tabelle: "notation_kv_eintraege", migration: "20261027011500_kvs_notation.sql" },
  rechnreg: { quelle: "kv:state:rechnreg", tabelle: "rechnung_kv_eintraege", migration: "20261027011600_kvs_rechnung.sql" },
  rechnungzuordnung: { quelle: "kv:state:rechnungzuordnung", tabelle: "rechnung_kv_eintraege", migration: "20261027011600_kvs_rechnung.sql" },
  bareme: { quelle: "kv:state:bareme", tabelle: "bareme", migration: "20261027011700_kvs_bareme.sql" },
  dokumentregister: { quelle: "kv:state:dokumentregister", tabelle: "dokumentregister", migration: "20261027011800_kvs_dokumentregister.sql" },
  dokumentregister_zeiger: { quelle: "kv:state:dokumentregister_zeiger", tabelle: "dokumentregister_zeiger", migration: "20261027011800_kvs_dokumentregister.sql" },
  ist: { quelle: "kv:state:ist", tabelle: "ist_zeiten", migration: "20261027020000_kvs_ist.sql" },
  elkontrolle: { quelle: "kv:state:elkontrolle", tabelle: "einsatz_kontrollen", migration: "20261027020100_kvs_elkontrolle.sql" },
  warueck: { quelle: "kv:state:warueck", tabelle: "bestaetigung_kv_rueckmeldungen", migration: "20261027020200_kvs_warueck.sql" },
  hinweise: { quelle: "kv:state:hinweise", tabelle: "baustellen_kv_hinweise", migration: "20261027020300_kvs_hinweise.sql" },
  verf: { quelle: "kv:state:verf", tabelle: "ma_verfuegbarkeit", migration: "20261027020400_kvs_verf.sql" },
  fuelwk: { quelle: "kv:state:fuelwk", tabelle: "kraftstoff_wochen", migration: "20261027020500_kvs_fuelwk.sql" },
  fuelreq: { quelle: "kv:state:fuelreq", tabelle: "kraftstoff_kv_eintraege", migration: "20261027020600_kvs_kraftstoff.sql" },
  tankbelegzuordnung: { quelle: "kv:state:tankbelegzuordnung", tabelle: "kraftstoff_kv_eintraege", migration: "20261027020600_kvs_kraftstoff.sql" },
  antraege: { quelle: "kv:state:antraege", tabelle: "antraege_kv_eintraege", migration: "20261027020700_kvs_antraege.sql" },
  sonstige_antraege: { quelle: "kv:state:sonstige_antraege", tabelle: "antraege_kv_eintraege", migration: "20261027020700_kvs_antraege.sql" },
  personalakte: { quelle: "kv:state:personalakte", tabelle: "personalakte_kv_dokumente + medizinisch_zugriffe", migration: "20261027020800_kvs_personalakte.sql" },
  fuhrpark: { quelle: "kv:state:fuhrpark", tabelle: "fahrzeuge + fuhrpark_kv_eintraege", migration: "20261027020900_kvs_fuhrpark.sql" },
  // ↑ Lot 4 — fin
});

// Interrupteur de banc : il ne se pose QUE dans un test (jamais persisté,
// jamais lu d'un drapeau). Le registre reste la seule décision de l'équipe.
const _bankUeberschreibung = new Map();
export function _abgleichFuerBank(domaene, wert) {
  if (wert === undefined) _bankUeberschreibung.delete(domaene);
  else _bankUeberschreibung.set(domaene, !!wert);
}

/** S02 — le rapprochement « le KV gagne et retourne aux tables » tourne-t-il
 *  encore à la lecture de ce domaine ? `true` tant que le registre le dit
 *  (aujourd'hui : planung, verwaltung, lohn). Un domaine sans rapprochement
 *  déclaré rend `false` — il n'en a pas. */
export function abgleichBeimLesen(domaene) {
  if (_bankUeberschreibung.has(domaene)) return _bankUeberschreibung.get(domaene);
  const e = QUELLEN_REGISTER[domaene];
  return !!(e && e.abgleichBeimLesen && e.abgleichBeimLesen.aktiv);
}

const liestTabellen = (q) => !!q && /^(tabelle|rpc):/.test(String(q.autoritativ || ""));

/** LES INCOHÉRENCES DU REGISTRE, sans rien lire d'autre que lui (et la carte
 *  `read_from` qu'on lui passe). Rend `{ inkonsistenzen, hinweise }`, chaque
 *  entrée `{ art, domaene, operation?, text }` :
 *   · fehlt_im_register        un domaine de read_from sans entrée ;
 *   · verdrahtet_ohne_zweig    câblé (backendFlag) mais aucune opération ne change ;
 *   · schalter_ohne_wirkung    read_from = tables sur un domaine sans branche ;
 *   · tabellen_ohne_schreiber  la lecture `tables` lit une table que seul un
 *                              drapeau local de recette (write_to) remplit ;
 *   · quelle_ohne_topic        une source sans canal pour les autres navigateurs ;
 *   · unbekannte_bedingung     un écrivain sans condition connue ;
 *   · abgleich_aus_trotz_kv_schreiber  le rapprochement coupé alors qu'un
 *                              écrivain du KV existe (son écriture se perdrait).
 *  `hinweise` : kv_gewinnt_beim_lesen — read_from = tables, mais la lecture
 *  rend encore le KV gagnant (S01 : « tables » n'est pas « migré »). */
export function registerPruefen(register = QUELLEN_REGISTER, { readFrom = READ_FROM_PRODUKTION_2026_10_26,
  domaenen = READ_FROM_DOMAENEN, verdrahtet = [] } = {}) {
  const inkonsistenzen = [];
  const hinweise = [];
  for (const d of domaenen) if (!register[d])
    inkonsistenzen.push({ art: "fehlt_im_register", domaene: d, text: `Domäne ${d} steht in read_from, nicht im Register.` });
  for (const [d, e] of Object.entries(register)) {
    const ops = Object.entries((e && e.operationen) || {});
    const mitZweig = ops.filter(([, o]) => JSON.stringify(o.kv) !== JSON.stringify(o.tables));
    if (verdrahtet.includes(d) && !mitZweig.length)
      inkonsistenzen.push({ art: "verdrahtet_ohne_zweig", domaene: d, text: `${d} gilt als verdrahtet, keine Operation wechselt die Quelle.` });
    if (readFrom[d] === "tables" && !mitZweig.length)
      inkonsistenzen.push({ art: "schalter_ohne_wirkung", domaene: d, text: `read_from.${d} = tables, aber keine Operation liest die Tabellen.` });
    for (const [name, o] of ops) {
      for (const seite of ["kv", "tables"]) {
        const q = o[seite];
        if (!q) continue;
        if (!Array.isArray(q.topic) || !q.topic.length)
          inkonsistenzen.push({ art: "quelle_ohne_topic", domaene: d, operation: name, text: `${d}.${name} (${seite}) hat keinen Echtzeit-Kanal.` });
        for (const s of q.schreiber || []) if (!BEDINGUNGEN.includes(s.bedingung))
          inkonsistenzen.push({ art: "unbekannte_bedingung", domaene: d, operation: name, text: `${d}.${name}: Schreiber »${s.wer}« ohne bekannte Bedingung.` });
      }
      const t = o.tables;
      if (liestTabellen(t) && !(t.schreiber || []).some((s) => s.bedingung === "immer" || s.bedingung === "read_from=tables"))
        inkonsistenzen.push({ art: "tabellen_ohne_schreiber", domaene: d, operation: name,
          text: `${d}.${name}: read_from=tables liest ${t.autoritativ}, das nur unter write_to=tables geschrieben wird.` });
      if (readFrom[d] === "tables" && t && t.gewinntBeiAbweichung === "kv")
        hinweise.push({ art: "kv_gewinnt_beim_lesen", domaene: d, operation: name,
          text: `${d}.${name}: bei Abweichung gewinnt das KV (${t.abgleich}).` });
    }
    const a = e && e.abgleichBeimLesen;
    if (a && !a.aktiv && (a.kvSchreiber || []).length)
      inkonsistenzen.push({ art: "abgleich_aus_trotz_kv_schreiber", domaene: d,
        text: `${d}: Abgleich beim Lesen aus, obwohl noch KV-Schreiber existieren (${a.kvSchreiber.join(", ")}).` });
  }
  return { inkonsistenzen, hinweise };
}
