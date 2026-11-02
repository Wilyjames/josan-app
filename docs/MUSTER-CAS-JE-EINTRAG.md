# Muster: CAS je Eintrag für einen KV-Blob mit Spiegel

K3-D2, 29.10.2026, Auftrag #20 6492572997 ③. Gebaut für `state:dokumente`, Migration `20261031022000_ext28_d2_cas_je_fiche.sql`. K3-DOMAENEN übernimmt das Muster für Paket E (notifv2, lohnsaetze, praesenz, dossiers).

## Problem

Eine Geste ändert einen Eintrag, die Schreibung prüft aber die Version des **ganzen** Schlüssels (`app_state.version`). Zwei Personen an zwei verschiedenen Einträgen kollidieren deshalb. Die zweite Person liest den ganzen Blob neu und spielt die Geste noch einmal.

## Idee

Der Spiegel (`kvs_<d>`, trg_95) schreibt in **derselben Transaktion** wie der KV. In jede Zeile trägt er `kv_version`, die Schlüsselversion beim letzten **Änderungs**-Zeitpunkt dieses Eintrags (`where daten is distinct from excluded.daten`). Damit ist jeder Eintrag datiert, ohne neue Spalte und ohne dass der Client mehr senden muss.

Die Schreib-RPC je Eintrag (z. B. `dokument_setzen(p_key, p_eintrag, p_version)`) behält ihren Kopf. Nur wenn die Schlüsselversion sich bewegt hat und der Schalter auf „je Eintrag“ steht, darf sie auf die **aktuelle** Version schreiben. Dafür müssen alle Bedingungen gelten:

1. Der Spiegel ist an und gesund: kein Spiegelfehler seit `kv_lese_quellen.quittiert_am`.
2. Der Eintrag existiert schon. Neue Einträge behalten den CAS des Schlüssels, denn Dubletten und Nummernvergabe hängen am Ganzen.
3. Der Eintrag ist seit `p_version` unverändert: `kv_version <= p_version`.
4. Alle **abhängigen** Einträge sind ebenfalls unverändert. Bei dokumente ist das die Versionskette (gleiche Wurzel). Bei einer anderen Domäne ist es das, was ihre Gesten mitlesen: dieselbe Woche, dieselbe Person, dieselbe Gruppe.
5. Die **Strukturfelder** bleiben gleich, also Nummern, Zuordnung und Kette. Wer sie ändert, braucht den CAS des Schlüssels. Verglichen wird **nach der Normalisierung des Clients** (`ext28_dokument_struktur`, wie `normDokument`: fehlend = null, Text getrimmt, `wurzel || id`). Sonst kollidiert jeder alte Eintrag, den der Client normalisiert zurückschreibt, fälschlich (PRÜFER-4 R③).
6. Die Leseberechtigung ist die des KV (`app_state_lesbar`). Nur wer liest, erfährt die Version. Die Teilsicht (MA) behält den CAS des Schlüssels.

Trifft eine Bedingung nicht zu, antwortet die RPC `kollision` wie bisher. Rennen zwischen Prüfung und Schreiben enden beim `UPDATE … where version = aktuell`: 0 Zeilen ergeben `kollision`. Es gibt nie eine `serialization_failure` (wortlaut-532 ⑪).

## Bausteine (dokumente als Vorlage)

| Teil | dokumente | Für eine neue Domäne |
|---|---|---|
| Schalter | `read_from["dokumente:cas"] = "fiche"`. Fehlt er oder ist er unbekannt, gilt der CAS des Schlüssels | `read_from["<d>:cas"] = "eintrag"` |
| Modus | `ext28_dokumente_cas_modus()` (STABLE, DEFINER, nicht für authenticated) | eigene, gleiche Form |
| Kette | Ausdrucksindex `ausgangsdokumente_kette_idx` auf `ext28_dokument_kette_wurzel(id, daten)` (IMMUTABLE); die Kettensuche nutzt nur ihn (PRÜFER-4 R④) | Index auf den Schlüssel der Abhängigkeit |
| Prüfung | `ext28_dokument_cas_basis(p_key, p_ids[], p_eintrag jsonb, p_version) → bigint \| null` (STABLE, DEFINER, `grant execute` an authenticated, weil die RPC INVOKER ist) | gleiche Signatur; Bedingung 4 und die Strukturfelder je Domäne |
| RPC | `dokument_setzen` / `dokumente_entfernen`: Körper wörtlich übernommen, nur der Zweig `if not found then v_basis := …`. Antwort `cas: 'fiche'` | gleich |
| Client | `supabase.js setTeil` reicht `cas` durch. `storage.js` liest den Schlüssel nach `cas: "fiche"` neu (`versionen.delete; memUnsicher.add; nachKollision.add; await sGet`), sowohl in `sSet` als auch beim Rejeu, denn die neue Version enthält Einträge, die die lokale Liste nicht hat. `nachKollision` sorgt dafür, dass nach einem **gescheiterten** Neulesen keine Geste die veraltete Liste schreibt (PRÜFER-4 R②) | gleiche zwei Stellen (zeilenneutral) |

## Warum der Client neu lesen muss

Nach einer Schreibung über den CAS je Eintrag zeigt die Version auf einen Stand mit fremden Änderungen. Die Liste des Tabs (Spiegel offline, Rejeu) enthält sie nicht. Ohne das Neulesen würde ein späterer Offline-Rejeu mit dieser Version die fremde Änderung zurückschreiben. Die Bank `d2-cas-je-fiche-client-pglite` ist rot, wenn die Zeile in `storage.js` fehlt.

## Bänke (Vorlage)

- **Server** (`d2-cas-je-fiche-pglite`): zwei Konten, zwei Einträge → 0 Kollisionen, beide Änderungen bleiben, Parität 0.
- **Kollision bleibt:** derselbe Eintrag, ein abhängiger Eintrag geändert oder neu, Strukturfeld geändert, neuer Eintrag, Spiegel aus oder mit Fehler, `demo:`.
- **Gegenprobe alt:** Standard und unbekannter Wert verhalten sich wie heute.
- **Rechte:** unverändert (Hash über `role_permissions` und Policies), RPC bleibt INVOKER.
- **Client** (`d2-cas-je-fiche-client-pglite`): echtes `supabase.js` und `storage.js` gegen PGlite. Fremder Eintrag → 0 Kollisionen, der Schlüssel wird neu gelesen, die nächste Geste überschreibt nichts. Derselbe Eintrag → Kollision. Standard → Kollision.

## Bekannte Grenze

Ein **gelöschter** abhängiger Eintrag ist im Spiegel nicht mehr zu sehen, die Zeile ist weg. Eine Geste an einem Nachbarn geht dann durch, so wie sie nach dem Neulesen durchginge. Wenn eine Domäne das nicht hinnehmen darf, braucht sie eine Löschspur (z. B. Papierkorb mit `kv_version`) und eine fünfte Bedingung.
