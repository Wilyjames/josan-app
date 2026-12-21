# hotfix:lv_huelle_gemessen_1215 — LV-Hülle : « nicht gemessen », jamais un faux 0 (REPRISE, 16.12.2026)

**Clé** : `read_from["hotfix:lv_huelle_gemessen_1215"] = "an"` — AUS par défaut. Clé client, **sans migration**.
Module pur : `src/lib/hotfixLvHuelleGemessen1215.js` (`LV_HUELLE_SCHALTER`, `lvHuelleAn`, `lvHuelleBefund1215`, sous `try` :
ne lève jamais, rend l'entrée en cas de doute). Branché dans `src/modules/zwillingRegler/verhalten/projekteZwilling.js`
(lignes existantes complétées, aucune ligne ajoutée).

**Rückweg** : clé absente ou ≠ "an" → `lvHuelleBefund1215` rend son entrée telle quelle : l'écran d'aujourd'hui, à l'octet
(banc ① dans `src/__tests__/lv-huelle-1216/`, relevé écrit sur 8483d8f83e). Pour revenir : retirer la clé de `read_from`.

## Le défaut

« Projekte & Nachträge » › Zwilling · Projekte : la tuile disait « 0 · Hülle reicht nicht · Prognose für 4 Projekte noch
nicht gemessen ». Le 0 était compté sur des projets dont la prévision n'existe pas encore (période entamée de moins de
10 %, ou sans Zeitraum) : un faux 0. Même faute pour « 0 Nachtrag vorbereiten », qui dépend de la même prévision.

## Ce que fait la clé (AN)

Base : les projets actifs **avec LV-Soll**. Un projet est **mesuré** si sa Hülle est déjà dépassée, ou si sa Prognose est
calculée, ou si son Zeitraum est terminé (la même règle que R7 de `hotfix:chiffres_ressourcen_1215`, prise à l'envers).

| Cas | Tuile « Hülle reicht nicht » / « Nachtrag vorbereiten » |
|---|---|
| aucun mesuré | `–` · « … — nicht gemessen (Prognose für N Projekte fehlt) » ou « (kein Projekt mit LV-Soll) » |
| partiel | le nombre des seuls mesurés · « … · X von N gemessen » |
| tous mesurés | le vrai nombre · « … · N von N gemessen » |

« Funktion außerhalb LV » : le nombre = les lignes « geplant » de la liste (une par Projekt et Funktion) ; le texte le dit
(« Funktionen außerhalb LV (je Projekt) · S Schichten geplant »).

Panneau calme : « LV-Hülle bis zum Ende: nicht gemessen (…) » ou « X von N Projekten gemessen, jedes reicht ».

Heures seulement ; aucun montant, aucune paie. Aucune mise en page ne change.
