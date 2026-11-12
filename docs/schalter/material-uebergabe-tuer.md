# Runbook · Material: Antwort auf eine Übergabe über die enge Tür · Schalter `material:uebergabe_tuer`

> M2.ouv-p001-025, 11.11.2026, Zweig `m2/zero-p004-02-1111`. Migration `20261111428700_m2_material_uebergabe_beantworten.sql`.
> Faute **P004-02 (MAJEUR)**, Parcours 004.
> **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent (A), und nur mit OK des Inhabers.
> Refs stehen hier nur als `<Staging-Ref>` / `<Prod-Ref>`. Token und Konten kommen aus der Umgebung und werden nie ausgegeben.

## 1. Worum es geht

Zwei offene Fenster auf dieselbe Übergabe (Material, MA-App): im ersten « ✓ Alles annehmen », im zweiten (veraltet)
« ✗ Ablehnen » mit Grund. Heute sagt das zweite Fenster « Ablehnung dokumentiert — Material geht zurück », die
Schreibung des ganzen Werts `state:material` wird aber am Server abgelehnt (409) und erst danach von der
Warteschlange geregelt: **die Ablehnung steht nirgends**, keine Warnung. Ursache: die Vorbedingung « Übergabe noch
offen » wird im Client auf dem alten Lesestand geprüft (`repository.js`, `uebergabeBestaetigen`).

Mit dem Schalter geht die Antwort über die Tür `public.material_uebergabe_beantworten(p_id, p_neu, p_dazu, p_audit)`:
unter `for update` von `state:material` muss die Übergabe noch offen sein, sonst **22023 « Übergabe bereits beantwortet »**
und nichts wird geschrieben; das Fenster sagt dann « Diese Übergabe wurde inzwischen beantwortet — bitte die Ansicht
neu laden. » Sonst setzt die Tür nur die Felder der Antwort, höchstens zwei Bewegungen der Antwort (`annahmeVon` = p_id)
und die Journal-Zeile, in EINER Schreibung. Der MA beantwortet nur eigene Übergaben (42501 sonst).

## 2. Der Schalterwert: genau `"an"`, alles andere ist AUS

| Wert in `app_config.read_from["material:uebergabe_tuer"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS**: Client wie vor dieser Lieferung, byte-gleich; die Tür wird von niemandem aufgerufen |
| `"an"` | **AN** |
| jeder andere Wert (`"ein"`, `true`, `"AN"` …) | **AUS** |

- Client: `uebergabeTuerAn()` (`src/modules/material/uebergabeTuer.js`, über `schalterAn` aus `src/data/backendFlag.js`).
  Der Browser liest `read_from` höchstens alle 5 Minuten neu.
- Server: die Tür ist immer da (Migration), wird aber nur bei AN gerufen. Kein Recht, keine Tabelle, kein Trigger,
  keine Daten ändern sich.
- AN ohne Tür am Server (Migration nicht gesetzt: 42883 / PGRST202 / 404): der heutige Weg. AN ohne Netz: die Tür wird
  wiederholt (bis 3 Versuche), danach « Keine Verbindung — die Antwort ist NICHT gesendet » — nie der ganze Wert
  (er würde die Bewegungen doppelt anlegen, falls die Tür schon geschrieben hatte).
- Bekannt, unverändert: unter einer MA-Sitzung lehnt der MA-Trigger von state:material die Gegen-Ausgabe eines
  strittigen Transfers ab (42501) — heute genauso; gemeldet an M2.chef-serveur-2.

## 3. Reihenfolge der Inbetriebnahme

1. Migration `20261111428700` in Staging setzen, relesen (`select has_function_privilege('authenticated', 'public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb)', 'execute')` → true; für `anon` → false).
2. Client-Wagen `m2/zero-p004-02-1111` im Train.
3. Staging: `read_from["material:uebergabe_tuer"] = "an"`; Banc `p004-ma-material-browser` (Parcours 004) und die beiden Bänke unten.
4. Prod: Migration, dann Schalter — nur mit OK des Inhabers.

## 4. Zurück

- Schalter AUS (Schlüssel entfernen): sofort der heutige Weg (höchstens 5 Minuten Cache im Browser).
- Tür entfernen: `drop function public.material_uebergabe_beantworten(text, jsonb, jsonb, jsonb);` — der Client fällt auf den heutigen Weg zurück (PGRST202).

## 5. Bänke

- `src/__tests__/preuves-1111/p004-02-uebergabe-tuer-pglite.test.js` — die Tür unter RLS (EIN): ① Antwort ; ② veraltetes Fenster → 22023, nichts geschrieben ; ③ zwei gleichzeitige → genau eine ; ④ fremde Übergabe → 42501 ; ⑤ Lager mit Rest + Journal ; ⑥ nur Antwortfelder ; ⑦ fremde Bewegung → 22023 ; ⑧ anon ohne Recht ; ⑨ Rest über der Übergabe → 22023 ; ⑩ mengeErhalten außerhalb / gegen die Annahme → 22023 ; ⑪ Bewegung: nur erlaubte Felder, Artikel/Baustelle/einheitNr vom Server ; ⑫ Gegen-Ausgabe ohne Transfer → 22023 ; ⑬ Gegen-Ausgabe auf die Quell-Baustelle des Servers ; ⑭ MA: Zugehörigkeit vor dem Typ (42501).
- `src/__tests__/preuves-1111/p004-02-uebergabe-tuer-client.test.js` — Client: ① AUS byte-gleich, Tür nie gerufen ; ② EIN über die Tür ; ③ EIN bereits beantwortet → wirft, nichts geschrieben ; ④ Tür fehlt → heutiger Weg ; ⑤ nur `"an"` ist AN ; ⑥ Antwort verloren, beim Wiederholen « bereits » mit UNSERER Annahme → Erfolg ; ⑦ gar kein Netz → wirft, nie der ganze Wert ; ⑧ verloren, dann « bereits » mit ANDERER Annahme → wirft.
- `src/__tests__/parcours-004-1111/p004-ma-material-browser.rouge.test.js` (a/parcours-004-1111) bleibt bei AUS rot (gewollt: AUS ändert nichts); grün erst mit AN.


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["material:uebergabe_tuer"]`, valeur lue par le code : **`"an"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'material:uebergabe_tuer' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as material_schluessel from public.app_state where public.app_state_grundschluessel(key) = 'state:material';
```
EIN :
```sql
update public.app_config set value = value || '{"material:uebergabe_tuer": "an"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'material:uebergabe_tuer' where key = 'read_from';
```
Contrôle staging : voir § 3 plus haut.

Droit retiré : aucun droit retiré (voir plus haut).
