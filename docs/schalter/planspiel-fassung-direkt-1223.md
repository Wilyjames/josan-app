# `planspiel:fassung_direkt_1223` — das neue Planspiel in der App, mit den Daten von jetzt

**Clé** : `read_from["planspiel:fassung_direkt_1223"] = "an"` — **livrée AUS** (absente). Clé client seulement.
**Empfehlung: an** — ordre du Chef du 23.12.2026 (la maquette corrigée devient le Planspiel de production, données en direct), une fois
la page (h95) et les Teile du direct (h96) dans la même version.

**Profil** : Geschäftsführung und Administrator (droit `sonder.vollzugriff`, sinon la liste `PLANSPIEL_LEITUNG`). Les autres : rien ne change.
**Rückweg** : `update public.app_config set value = value - 'planspiel:fassung_direkt_1223' where key = 'read_from';`

## Ce que fait la clé AN (`src/modules/planspielFassung/host/`)
- L'onglet « Planspiel » de « Mein Zwilling » ouvre `/planspiel-fassung/` en plein cadre, dans l'app (même origine).
- La page démarre avec la dernière lecture si elle va avec cette version de la page, sinon avec le premier passage direct.
- Les tables des Teile sont écoutées ; les changements sont regroupés sur 2 s, puis seuls les Teile touchés sont relus. Une table que la
  publication ne porte pas est relue toutes les 60 s ; canal coupé : tout, toutes les 60 s ; retour du réseau : tout, une fois.
- Ce qui échoue garde sa dernière bonne valeur AVEC son heure, ou se dit « nicht gelesen » ; relu après 30 s. Jamais un 0 à la place.
- Rien n'est écrit. AUS : le même élément qu'hier, aucun module chargé, aucun canal.

**Aussi, sans clé** : `public/_headers` laisse ce seul chemin se faire encadrer par nous (`frame-ancestors 'self'`) ; `public/sw.js` ne touche
plus à ce chemin (sinon la page prenait la place de l'app hors ligne).

**Bancs** : `src/modules/planspielFassung/host/__tests__/`.

## Eintrag im Menü, Telefon und Tablet (C2-CSS-RESSOURCEN, `src/modules/planspielFassung/einstieg/`)
- Mit derselben Clé und demselben Recht: der Eintrag **Planspiel** im Menü (am Ende der ersten Gruppe), Adresse `/planspielfassung`.
  Nach einem Neuladen beginnt die App wie immer auf der Startseite (Regel vom 05.11.).
- Sichere Ränder (Notch, untere Leiste, Seiten im Querformat), die Tastatur verdeckt nichts.
- Zurück-Geste, Zurück-Knopf des Browsers und Esc schließen den Rahmen.
