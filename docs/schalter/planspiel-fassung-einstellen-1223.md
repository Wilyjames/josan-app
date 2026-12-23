# planspiel:fassung_einstellen_1223 — Planspiel : régler pour de vrai (compte 2, C2-PLAN-EINSTELLEN, L1, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_einstellen_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/regeln/schalter.js` (`fassungEinstellenAn`), appelée par `src/modules/planspiel1215/host/plan1222/hand/fenster.js`.

**AUS** : rien n'est chargé, l'app n'écoute aucun message de réglage. La page du Planspiel ne trouve pas la marque de l'app
(`josan-planspiel-einstellen-an` dans sessionStorage) : le bouton n'existe pas, la probe reste la probe.

**Migration** : aucune. **Droits** : aucun nouveau ; relus au serveur à chaque ouverture, puis vérifiés encore par la fonction qui écrit.

## Ce que fait la clé AN

1. Dans « Alle Einstellungen » et dans les réglages d'un profil, « In der App übernehmen » envoie la clé, la valeur et la raison (40 au plus).
   La page n'écrit rien.
2. L'app vérifie l'origine, le cadre et chaque champ, relit le catalogue et les droits, puis ouvre une feuille : l'ancienne valeur, la nouvelle, l'effet.
3. « Übernehmen » enregistre par les fonctions d'« Einstellen » d'aujourd'hui, avec la même trace au Verlauf ; « Rückgängig » remet la valeur d'avant.
4. L'app répond à la page ; la nouvelle valeur revient par le passage suivant du direct.

**Dit, jamais deviné** : réglage disparu, pas lu, déjà en vigueur, hors bornes, fixe, ou sans droit → il reste tel quel, avec la raison.
Si la valeur a changé dans l'app depuis la page, c'est écrit. La paie n'entre jamais (la clé d'un réglage de paie est refusée).

**Dépend de** : la page `/planspiel-fassung/` ouverte dans « Mein Zwilling » (même origine). Page ouverte seule : le choix revient dans l'app par
sessionStorage, une fois, dix minutes au plus.

## Empfehlung

**Empfehlung: an** — rien n'est écrit sans le Ja d'une personne, par les chemins et les droits existants.
