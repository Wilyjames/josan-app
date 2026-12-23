# fix:ueberholt_neu_lesen_1223 — déjà changé par quelqu'un d'autre : l'écran se relit seul (MA-TELEFON, 23.12.2026)

**Clé** : `read_from["fix:ueberholt_neu_lesen_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
Module : `src/lib/ueberholtNeuLesen.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → les messages d'hier.

## Le défaut

Deux personnes ouvrent le même Leistungsnachweis. L'une l'accepte, l'autre le refuse. La première décision tient, et c'est voulu. Mais la seconde personne lit « bitte die Ansicht neu laden », sans bouton, devant un écran qui montre toujours l'ancien état. Une cinquantaine de messages de l'app finissent ainsi.

## Clé AN

Quand un tel message s'affiche, l'app relit tout, comme elle le fait déjà toutes les 30 minutes. C'est rare : seulement après un refus de ce genre. Le message dit « Die Ansicht wird aktualisiert. »

## Ce que la clé ne change pas

Aucun refus n'est levé et aucune décision ne change. Les messages affichés dans l'écran lui-même (Tagesbericht) gardent leur bouton « Neu laden ».
