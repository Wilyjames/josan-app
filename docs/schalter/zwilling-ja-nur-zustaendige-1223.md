# `zwilling:ja_nur_zustaendige_1223`

Livrée éteinte. C2-ROLLEN16, 23.12.2026. Migration `20261223662000` (après `661200`), inverse à côté.

**Défaut.** Chaque profil du bureau pouvait dire Ja ou Nein à n'importe quel ordre du Zwilling (preuve : `scripts/c2-rollen16/auftrag-ja-bank.mjs`).

**Allumée.** Ja, Nein, Einspruch et « Vorschlag übernehmen » : le métier responsable de l'Ablauf, son remplaçant, l'Einsatzleitung, la Geschäftsführung, l'Administrator. Ce qui touche la paie d'une personne : Lohn, Geschäftsführung, Administrator. Un Ablauf inconnu : Einsatzleitung, Geschäftsführung, Administrator. Les autres lisent, avec « Das entscheidet: … » à la place des boutons.

**Un seul endroit.** Le serveur, dans `vernetzung_auftrag_schritt`. L'app et la page du Planspiel y passent toutes. Les écrans lisent `darf_entscheiden` et `entscheidet` sur chaque ordre ouvert ; clé éteinte, ces deux champs n'existent pas.

**Pas touché.** Exécuter, « Rückgängig », la fin d'un délai (le serveur seul), et le dossier qui retire l'ordre qu'il vient de créer.

**Avant d'allumer.** Poser la migration, puis lancer `scripts/c2-rollen16/ja-zaehlen-produktion.sql` (lecture seule). Aucun refus légitime dans `ja_abgelehnt` et `nein_abgelehnt` : on allume.

**La pause du réseau** suit `planspiel:rechte_1223`, pas cette clé : seul l'Administrator met en pause et reprend. Arrêter un Bereich reste ouvert à la Geschäftsführung.

**Éteinte.** Les réponses d'hier.
