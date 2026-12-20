# Runbook · Schalter `ma:nur_ansicht_ohne_tuer` (P104 · Nur-Ansicht ohne Schreib-Tür, 14.11.2026)

Client: `src/modules/audit/components/MaAbweichungMelden.jsx` (`NUR_ANSICHT_OHNE_TUER`, gelesen über `data/backendFlag.js#schalterAn`).
Server: **keine Migration, keine RPC, kein Recht.** Reine Anzeige: der Schalter entfernt einen Knopf, er erlaubt nichts.
Bänke: `src/modules/audit/__tests__/p104-nur-ansicht-ohne-tuer.test.jsx` (AUS und EIN), und `qm4-die-tuer-des-mitarbeiters.test.jsx` bleibt unverändert — sie beschreibt den Stand AUS.

**Gelesener Wert:** genau `read_from["ma:nur_ansicht_ohne_tuer"] = "an"`. Jeder andere Wert und kein Eintrag = AUS.

Woher die Regel kommt: ORDRES-LOT-16 l.241 (bereits in Prod für die Knöpfe von Heute) — « in der Nur-Ansicht ist eine unmögliche Handlung ABWESEND, nicht ausgegraut mit einem Grund » — und l.242, die dieselbe Regel für `MaAbweichungMelden` verlangt (dort stand noch `disabled={nurLesen}`).

- **AUS** (Standard, kein Eintrag): der Bildschirm von heute. In der Nur-Ansicht steht « Abweichung melden » da, ausgegraut, mit dem Grund « Nur-Lese-Modus: nichts wird geschrieben. ».
- **EIN** (`"an"`): in der Nur-Ansicht ist dieser Knopf nicht mehr da, und der Grund auch nicht. Alles andere bleibt lesbar — die Karte, der Zähler und die Liste der schon gemeldeten Abweichungen. Wer schreiben darf, sieht den Knopf wie immer: der Schalter rührt nur die Nur-Ansicht an.
- Zurück auf AUS: der Knopf ist sofort wieder da. Nichts wird gespeichert, nichts gelöscht, keine Daten betroffen.

```sql
-- EIN (Geste von A, erst Staging, dann Prod)
update public.app_config set value = value || '{"ma:nur_ansicht_ohne_tuer": "an"}'::jsonb where key = 'read_from';
-- AUS (Rückweg)
update public.app_config set value = value - 'ma:nur_ansicht_ohne_tuer' where key = 'read_from';
```

Eintrag in `docs/schalter/ETAT-CIBLE.json`: **noch nicht gesetzt** — diese Datei schreibt M2.t-serveur (T12). Zu tragen: `quelle: "read_from"`, `cle: "ma:nur_ansicht_ohne_tuer"`, `prod: null`, `staging: null`, `valeur_ein: "an"`, `fiche: "docs/schalter/ma-nur-ansicht-ohne-tuer.md"`, `migration: null`.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19991` (`MaAbweichungMelden`).
