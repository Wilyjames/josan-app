# planspiel:fassung_projekt_1223 — Planspiel : préparer un projet depuis « Was wäre wenn? » (compte 2, C2-SIM-FREI, L6, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_projekt_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/projekt/schalter.js` (`fassungProjektAn`), appelée par `src/modules/planspiel1215/host/plan1222/hand/fenster.js`.

**AUS** : rien n'est chargé, l'app n'écoute aucun message de projet. La page ne trouve pas la marque de l'app (`josan-planspiel-projekt-an` dans
sessionStorage) : le bouton n'existe pas.

**Migration** : aucune. **Droits** : aucun nouveau ; `ansicht.projekte` et `schreiben.projekte` sont relus au moment du geste.

## Ce que fait la clé AN

1. Dans « Was wäre wenn? », une nouvelle Baustelle porte « Als Projekt vorbereiten ». La page envoie le lieu, les jours, les heures et l'équipe
   par fonction : jamais un nom de personne, jamais un prix.
2. L'app vérifie l'origine, le cadre et chaque champ, relit le droit, puis ouvre « Projekte » sur « Neues Projekt » : titre proposé, période et
   besoin déjà là.
3. **Rien n'est écrit.** Le projet n'existe que si la personne appuie sur « Anlegen », avec les vérifications d'aujourd'hui.
4. Sans le droit, l'app répond « Dein Profil legt keine Projekte an … » : la phrase apparaît dans la page, rien ne s'ouvre.

**Dépend de** : `zwilling:q6_konzept_1213` (le formulaire prérempli) ; sans elle, pas de bouton. La page `/planspiel-fassung/` ouverte dans
« Mein Zwilling » (même origine). Page ouverte seule : le choix revient dans l'app par sessionStorage, une fois, dix minutes au plus.

## Empfehlung

**Empfehlung: an** — le formulaire de tous les jours, prérempli ; rien n'est écrit sans « Anlegen ».
