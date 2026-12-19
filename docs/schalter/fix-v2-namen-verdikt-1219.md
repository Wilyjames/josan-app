# fix:v2_namen_verdikt_1219 — V2 : der echte Name statt einer Kennung (Wochenplan, Dossier, Krise)

**Clé** : `read_from["fix:v2_namen_verdikt_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (règle des noms du Chef).

**Lue par** : `src/modules/v2/anschluss/namenSicht.js` (`v2NamenAn`). `sicht.js` reste une feuille (garde sicht-1218) : il n'importe rien de neuf, il offre une porte `namenPorteSetzen`, que `namenSicht.js` pose au chargement. `namenSicht.js` est chargé par une ligne existante de `anschluss/echt.js`, complétée. Lignes existantes complétées dans `sicht.js` (nombre de lignes inchangé) :
- la porte, après la ligne `txt` ;
- le lecteur courant `aktuellerLeser` (version de la porte dans le cache) ;
- `textFuer` (`L.namenText`), `planSicht` (`posten[].wer`) et `doppeltSicht` (`faelle[].person`).

**Même chemin** : tout ce qui lit le lecteur de `sicht.js` reçoit les noms (Lage voll, Warum, Tafel, Pilot, Ausführung, Entscheidung, Signale, Assistent, Verlauf, Krise). Steuerung (`reel.js`) n'est pas en prod.

**Contraintes** : clé client seulement. Aucune migration, aucune écriture, aucun réseau, aucune paie. La table des noms vient de l'état que l'app a déjà chargé (`appStand` : Stammdaten et Wochenplan).

**Hotfix** sur la prod 0cfa530676 : Wochenplan, Dossier et Krise sont allumés en prod.

**Défaut** (AUDIT-NOMS N1, `docs/plan-1217/AUDIT-NOMS.md`) :
- `personal/lesen/personenLesen.js` nomme une personne `kuerzel || id`. Or le Kürzel est un champ des Funktionen, pas des Mitarbeiter. En prod, le bureau voyait donc l'**UUID** d'un Mitarbeiter (« 100 · 0b0c…0001 », « 0b0c… · Mo 14.12., 22–6 Uhr »).
- Les raisons et conflits du moteur (`personal/motor.js`) recopiaient cet id. Ils portaient aussi la clé technique d'un Einsatz (« KW51-2026|0|0 »).

**AN** :
- **Règle** : la règle des noms du Planspiel (`planspiel1215/lesen/innen/_innen.js` `namenRegel`), recopiée parce qu'elle vit avec le catalogue (environ 2 Mo). Le banc vérifie qu'elle donne les mêmes réponses :
  - profil du bureau → le vrai nom ;
  - Mitarbeiter → « Du » pour lui seul ;
  - sinon → « eine Person ».
- **Champs couverts** : tout texte que `textFuer` laisse passer (raisons, `fehlend`, `zeile`, Doppelbelegungen, Vergleich, Krise, Josan, Meine Signale), plus la personne d'un Posten (Wochenplan) et la personne doublement planifiée (Dossier, Krise).
- **Kennungen reconnues** : l'id, « name:<nom> » et le Kürzel. Jamais un nombre seul, jamais un morceau de mot.
- **Clé d'Einsatz** : « <KW>|<Kasten>|<Tag> » devient « <Baustelle>, <Wt dd.mm.> », ou « ein Einsatz » si elle est inconnue.

**AUS** : les textes et personnes d'hier, à l'octet. Le lecteur n'a pas de champ `namenText` et rien n'est lu.

**Profil** : jedes Büro-Profil mit Wochenplan/Dossier/Krise (Recht `ansicht.plan`) sieht den echten Namen ; ein Mitarbeiter sieht nur « Du » für sich selbst. **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

**Rückweg** : clé absente ou ≠ « an » → les textes d'hier (UUID compris).

**Banc** : `src/modules/v2/anschluss/__tests__/namen-verdikt-1219.test.jsx`, en UTC et en Berlin :
- ① la règle donne les mêmes réponses que `namenRegel` ;
- ② les remplacements ;
- ③ AUS à l'octet ;
- ④ les verdicts réels de `lauf` ;
- ⑤ Wochenplan, Dossier et Krise pour les 15 profils du bureau : clé AN, 0 UUID et vrais noms ; clé AUS, les UUID d'hier.

**Relevé Chromium** (390 et 1280) : `src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx` (`NAMEN_RELEVE=<fichier>`, `NAMEN_AUS=1` pour comparer). Relevé du 19.12. : clé AN → 0 UUID, 0 clé d'Einsatz ; clé AUS → 112 UUID (hier).
