# zwilling:dossier_1225 — un dossier, du problème à la preuve (ordre du Chef, 25.12.2026, 01:48)

**Clé** : `read_from["zwilling:dossier_1225"] = "an"`, commune à toutes les parts du concept (`docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md`, branche du plan). Il faut aussi `zwilling:loest_alles_1224`.

**AUS** : après un appui, la ligne dit ce qui est fait, comme hier. Rien n'est relu.

**Migration** : `20261224017300_gedaechtnis_loesungen_1225.sql` (la mémoire du compte reçoit la liste « loesungen » ; inverse dans `supabase/rollback`). Sans elle, tout marche et les choix restent sur l'appareil. **Droits** : aucun nouveau ; la relecture lit ce que le profil peut déjà lire.

## La preuve après l'appui (ZWILLING-SMART-3 ; `src/lib/zwilling/loesen/beweis*.js`)

1. Après l'appui, l'app relit la source toute seule, avec la même règle que celle qui a montré le problème : le plan et les absences, les Zusagen, les Tankanfragen et Tankbelege, les Anträge, les Leistungsnachweise, le TÜV et les Führerscheine, le Mindestbestand.
2. Le problème est parti : « Gelöst um 14:05 · geprüft ».
3. Quelqu'un doit encore répondre : « Die Zusage von … fehlt noch. » ; « Eingetragen », « Gesendet », « Zusage fehlt », « Geprüft » sont dits chacun pour soi.
4. Le problème est encore là, ou revient dans la demi-heure : « Wieder offen: … », et les boutons de solution reviennent.
5. La lecture tombe : « Noch nicht nachgelesen » avec « Neu lesen ». Jamais un succès.

Pour une cause sans lecteur (Rechnung, Lohn, Unterkunft, Fahrt, Nachweis, Werkstatt …), rien n'est affirmé : la ligne reste comme hier. La liste est dans `beweis-leser.js`.

6. Une ligne « wieder offen » passe en tête de la liste, chez « Mein digitaler Zwilling » et dans Smart (`zwillingNeu/kern/wiederOben.js`). Aucun nombre ne change.

## Il apprend des choix (ZWILLING-SMART-3 ; `src/lib/zwilling/loesen/gelernt*.js`)

1. Une personne prend souvent un autre bouton que le premier : la fois suivante, il est devant, et la feuille dit « Du nimmst hier meist die zweite Lösung. » avec « Vergessen ».
2. La règle : au moins trois fois (le seuil de `josan.lernen`), et plus souvent que tous les autres choix réunis. Reprendre la première solution la ramène.
3. Seul l'ordre change : aucun bouton ne part, aucun n'est appuyé tout seul. « Aufgabe an … » n'est pas compté, ni un « Ja » à Wily, ni un bouton de ligne (les autres solutions ne s'y voient pas), ni une première solution qui n'était pas possible.
4. « Rückgängig » reprend aussi le choix.
5. C'est à la personne et à son profil : gardé dans la mémoire du compte (`josan_gedaechtnis`), des noms de solutions et un nombre, jamais une chose ni un nom.
6. « Das habe ich gelernt » (clé `zwilling:ein_gedaechtnis_1224`) le montre et le compte avec le reste, avec « Vergessen ».
7. La ville : l'ordre appris n'est envoyé qu'à une page qui le demande (`lernt: true`), parce qu'elle doit montrer la raison.

## Empfehlung

**Empfehlung: an** — quand le Chef l'a vue au projet de test.
