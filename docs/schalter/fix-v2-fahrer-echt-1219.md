# `fix:v2_fahrer_echt_1219` — R09 : le permis lu, et le véhicule gardé quand le conducteur quitte le groupe (I160e, compte 2, 19.12.2026)

**Clé** : `read_from["fix:v2_fahrer_echt_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/anschluss/fahrerEchtSchalter1219.js` (`fahrerEchtAn`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : `lauf` et le relais rendent exactement ce qu'ils rendaient hier (empreinte du banc).
**Empfehlung: an** — lecture seule : aucun permis écrit, aucune Zuordnung changée, aucun envoi.

**Profil** : Einsatzleitung, Fuhrpark, Teamleitung (Wochenplan V2, Verdikt Fahrzeug). Angezeigt wird nur „Zulässiger Fahrer im Team“ /
„Kein zulässiger Fahrer“ / „Führerschein im Team nicht geprüft“ — nie Nummer, Klasse oder Datum, nie eine andere Person mit Namen.
Ein MA sieht die V2-Verdikte nicht (Rechte unverändert, `sicht.js`). **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

**Ce que fait la clé** :
1. `anschluss/zusatz.js` dépose `fuehrerscheine` = `lib/befaehigungen.js fuehrerscheineSicht(state:fuhrpark.fuehrerscheine, state:verwaltung)`
   (le permis au lieu, sinon l'ancienne fiche ; fichier sans import) ; `appStand.js` l'accepte (`TEIL_FELDER`) ;
2. `echt.js` le passe à `anschlussLesen` (source « Führerscheine » lue si l'outil `fuehrerscheinStatus` est là) et à `weltAusLesung` ;
3. `gesamtEcht.js` juge chaque membre de l'équipe gueltig / ungueltig / unbekannt (`fahrerAusApp`), et garde le besoin véhicule quand la
   personne de la Zuordnung n'est plus dans aucune Schicht ce jour-là mais était dans le même Kasten de la semaine lue (`fahrerEcht1219.js`, pur).
   Sans permis déposé : « Führerschein im Team nicht geprüft » + « Quelle nicht gelesen: Führerscheine » — jamais « ok ».

**Standardwerte** : AUS (clé absente = AUS ; source : `fahrerEchtSchalter1219.js`).

**Rückweg** : remettre la clé à « aus » (ou l'enlever ; toute valeur ≠ "an") → aucun permis lu ni déposé, besoin véhicule = Zuordnung
d'un membre ce jour-là : `lauf` et l'écran identiques à l'octet (empreinte du banc `anschluss/__tests__/fahrer-echt-r09-1219.test.js`).
En base : rien n'est écrit, aucune migration, rien à défaire (les permis restent dans `state:fuhrpark` / `state:verwaltung`, intacts).
