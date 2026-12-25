# perf:ma_start_karte_1225 — la Schicht du jour sur l'image de démarrage

**Clé** : `read_from["perf:ma_start_karte_1225"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Demande `ma:heute_block_1219` et `perf:ma_heute_sofort_1223` (déjà « an »).
**Empfehlung: an.**

**Profil** : Mitarbeiter sans autre rôle. Aucun droit changé, aucun bouton.

**Pourquoi** : à la réouverture, le téléphone montrait le logo pendant 3 s. L'heure et le lieu de la Schicht du jour étaient pourtant déjà gardés sur l'appareil.

**Ce que fait la clé** (`src/ma/startKarte1225.js`) : dès que la session est connue, l'image de démarrage porte « Heute, 07:00 – 15:00, <Baustelle> » et la Schicht d'après. La carte part quand l'app écrit son écran.
- Seulement la carte de ce compte pour aujourd'hui. Sinon le téléphone demande sa part au serveur (la première ouverture du jour). Rien de lu : rien n'est montré.
- Connexion, panne, avis : pas de carte.

**Rückweg** : « aus » ou absente → le logo seul. L'appareil garde la clé en mémoire (`v2:schalter_gemerkt`) : l'extinction vaut à l'ouverture suivante.
