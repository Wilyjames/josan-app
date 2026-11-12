---
name: captures-masquage
description: Toute capture d'écran destinée à un document doit masquer « Gemeldet als », « Abgerechnet als » et le titre de séjour
metadata:
  type: feedback
---

le propriétaire, 10.09.2026, pendant la campagne de captures des Unterweisungen : « on ne doit pas
voir abgerechnet als / gemeldet als, masque cela ; masque également la colonne des
Aufenthaltserlaubnis. » Vaut pour toute capture qui sort de l'app (notices, Unterweisungen,
dossiers DB, courriers), pas seulement pour celle de ce jour-là.

**Why:** ces trois colonnes nomment sous quel nom un homme a travaillé, sous quel nom c'est
facturé, et son droit de séjour. Un document circule et se photocopie ; ce que la Disposition
a le droit de voir à l'écran n'a pas à survivre dans un PDF qui traîne.

**How to apply:** `scripts/handbuch/maskieren.mjs` (fonction `maskieren`, à rappeler AVANT
chaque cliché, car l'app re-rend ses tableaux à chaque écran). Le masquage se fait par le
TEXTE de l'en-tête, jamais par un numéro de colonne : l'ordre change avec les droits du
profil. Même filet pour la bannière d'anniversaire, les toasts et la barre de démo, qui sont
vrais dans l'instant et faux dans un document qui vivra un an. Voir [[unterweisungen-quatorze]].
