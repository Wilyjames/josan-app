# fix:plan_kopie_ursprung_1222 — Wochenplan · eine Kopie merkt sich ihren Ursprung (concept §5.4, C2-KONZEPT-RESTE P6c)

**Clé** : `read_from["fix:plan_kopie_ursprung_1222"] = "an"` — AUS par défaut.

**Profil** : Einsatzleitung und alle, die den Wochenplan schreiben. Nichts ändert sich am Bildschirm.

**Rückweg** : clé ≠ "an" → les copies s'écrivent comme hier, à l'identique. Ce qui reste en base : les marques `marken.ursprungSid` déjà posées restent sur leurs jours, sans effet.

**Empfehlung: an** — nur eine zusätzliche Marke, kein Verhalten hängt daran.

## Was der Schlüssel tut
« Baustelle duplizieren » et « Woche kopieren » donnaient déjà à chaque copie un identifiant neuf, mais l'origine était perdue. AN : chaque jour planifié copié garde l'identifiant de la Schicht d'origine (`ursprungSid`). Un jour vide ne reçoit rien. « Tag duplizieren » gardait déjà son origine (`kopiertVon`) et ne change pas.

- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

Banc : `src/lib/__tests__/plan-kopie-ursprung-1222.test.js`.
