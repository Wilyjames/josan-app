# La carte profonde des interconnexions — Josan Cockpit

> **Ce que dit ce document.** Comment l'application communique avec elle-même :
> chaque module, chaque Abteilung, chaque profil Mitarbeiter — qui déclenche
> quoi, qui l'apprend, ce qui bouge ailleurs, et par quel canal exactement.
>
> **Sur quoi il est bâti.** Sur le CODE de la branche `v2-socle` au 06.08.2026,
> pas sur les documents de juillet (`WORKFLOWS-KOMPLETT.md`, `PROFILE-INTERAKTIONEN.md`)
> qui décrivent une architecture Supabase/RPC qui n'est pas celle en service.
> Chaque arête porte sa preuve `fichier:ligne`.
>
> **Source d'autorité des exigences :** `docs/ANFORDERUNGEN-WORTLAUT.md` +
> `docs/CAHIER-2026-07-25.md`. Les clauses sont citées, jamais reformulées.

---

# MISE À JOUR DU 06.08.2026 (soir) — CE QUI A CHANGÉ DEPUIS LA PREMIÈRE CARTE

La carte ci-dessous a été établie le matin du 06.08. Le code a bougé depuis
(clauses n°107 à n°116). **Relevé refait entièrement sur le code actuel.**

| Grandeur | Première carte | **État actuel** |
|---|---|---|
| Modules (`src/modules/`) | 23 | **26** — + `projekte`, `abwesenheit`, `verlauf` |
| Profils Disposition | 11 | **12** — + `projektmanager` (n°108) |
| Points d'émission de notifications | 62 | **69** |
| Vues dans la matrice | 59 | **60** — + `projekte` |
| Clés `state:` du magasin | — | **+3** : `state:projekte`, `state:nachtraege`, `state:kundenkataloge` |

## Le douzième profil — Projektmanager (n°108)

`roles.js:105` — `projektmanager:["projekte","datencenter",...STATS_BASE,"rentab","msgs","todos","konto","showroom"]`.
Sa vue d'atterrissage est `projekte` (`allow[0]`). C'est le seul profil dont le
module porte **deux** magasins métier (`state:projekte`, `state:nachtraege`) plus
un catalogue de prix (`state:kundenkataloge`).

Ses arêtes, toutes neuves :

| Sens | Arête | Preuve |
|---|---|---|
| ← plan | Le **Ist** vient de `weekEinsaetze` — zéro double saisie | `projekte/logic.js:15` |
| ← Baustellenkasten | Se rattache par **Projekt-Nr / A-Nummer / Share-ID / SAP** (n°107) | `projekte/logic.js` |
| → Geschäftsführung | `nachtrag_eingereicht` — un Nachtrag part en validation | `projekte/repository.js:138` |
| ← Geschäftsführung | `nachtrag_entschieden` — genehmigt ou abgelehnt | `projekte/repository.js:142` |
| → Statistiker | Les Nachträge **genehmigt** entrent dans l'Erlös | n°108 (6) |

C'est une **boucle fermée à deux acteurs** : le Projektmanager soumet, la GF
tranche, la réponse revient. Aucun autre profil n'est dans le circuit.

## Les sept émissions nouvelles

| Émetteur | `typ` | Vers | Ce qu'elle porte | Preuve |
|---|---|---|---|---|
| Anträge | `antrag_neu` | `dispo:lohn` | **n°114** : un Vorschuss sonne AUSSI chez le Lohn | `antraege/repository.js:90` |
| Anträge | `vorschuss_genehmigt` | `dispo:lohn` | « à déduire du Lohn » | `antraege/repository.js:126` |
| Anträge | `vorschuss_abgezogen` | `ma:` | **n°115** : coupé au salaire du 15 | `antraege/repository.js:156` |
| Projekte | `nachtrag_eingereicht` | `dispo:chefin` | Nachtrag soumis | `projekte/repository.js:138` |
| Projekte | `nachtrag_entschieden` | `dispo:projektmanager` | Décision de la GF | `projekte/repository.js:142` |
| Kraftstoff | `tankbeleg_mahnung` | `ma:` | Relance étagée 3/7/14 jours | `KraftstoffWaechter.jsx:50` |
| Kraftstoff | `tankbeleg_mahnung` | `dispo:kraftstoff` | Le double, côté bureau | `KraftstoffWaechter.jsx:60` |

Le circuit du **Vorschuss** est celui qui a le plus changé : il est passé d'un
aller-retour simple (MA → Verwaltung → MA) à une chaîne à trois bureaux, où le
Lohn est prévenu au dépôt, à l'accord, et acte lui-même la coupure du 15.

## Les deux règles transversales ajoutées

**n°116 — storniert = storniert partout.** La règle existait (n°40) ; trois
trous ont été comblés le 06.08 : la Wochenbilanz lisait les données **brutes**
(un Schicht storniert restait visible alors que le compteur l'excluait — la
liste contredisait le chiffre) ; `stornoMaterial()` existait mais n'était
appelée **nulle part** ; et le matériel déjà sorti par QR n'était pas réclamé.
C'est une arête de plus sur le canal 4 : le statut d'un Schicht propage
désormais jusqu'aux **listes**, pas seulement aux totaux.

**n°110 — le gros Warnung.** Une bannière rouge permanente, à trois endroits
distincts, tant que la pièce n'est pas bearbeitet : chez le **Mitarbeiter**
(Sakra ou BÜP) pour ses Schichten sans LN et ses Tankbelege manquants ; chez le
**LN-Manager** ; chez le **Kraftstoff-Manager**. Nouveau type d'arête : ni
notification ni invalidation, mais un **état dérivé affiché en permanence** —
il ne se lit pas dans la cloche, il occupe l'écran jusqu'à résolution.

## Ce que n°113 ajoute au graphe

**Fahrgemeinschaft** cesse d'être un registre pour devenir un **détecteur** :
l'app lit le plan, croise zone d'habitation (PLZ/Ort), proximité des chantiers
et horaires (±60 min), et **propose** les covoiturages possibles — les voitures
privées comprises (drapeau `privatAuto` du Führerschein). Conforme au n°34 :
la machine propose, l'homme crée.

**Unterkunft** gagne son **impakt chiffré** : loyer total, coût des logements
vides, coût par tête, contrats qui expirent. Une nouvelle arête vers le
Statistiker, où ces coûts remontent déjà.

---

# PREMIÈRE PARTIE — LES SIX CANAUX

Rien ne circule « tout seul ». Toute interaction de cette application passe par
l'un de ces six canaux, et par aucun autre. Les connaître, c'est pouvoir dire
d'avance ce qui bougera quand on touche quelque chose.

## Canal 1 — Le magasin partagé (`app_state`)

Toutes les données vivent dans **une seule table Supabase**, `app_state`, en
paires clé→valeur (`src/supabase.js:20-37`). L'app y accède par `sGet`/`sSet`
(`src/lib/storage.js:31,77`). Un module « possède » une clé, mais **rien
n'empêche un autre de la lire** — et c'est précisément ainsi que la plupart des
interconnexions existent réellement.

**Les clés à plusieurs lecteurs — le vrai tissu de l'app :**

| Clé | Propriétaire | Lue aussi par | Ce que cela crée |
|---|---|---|---|
| `state:ln` | `ln/repository.js` | `datencenter/hooks.js`, `dateien/BaustellenPostfach.jsx`, `baustelleCascade` | le haken LN visible au plan, au Postfach et au Datencenter |
| `state:fuelreq` | `kraftstoff/repository.js` | `dateien/repository.js`, `datencenter/hooks.js`, **`ln/managementRepository.js`** | les Tankbelege que le LN-Management reçoit et traite |
| `state:tankbelegzuordnung` | `kraftstoff/repository.js` | **écrit AUSSI par `ln/managementRepository.js`** | deux services rattachent le même Beleg à un chantier |
| `state:verwaltung` | `verwaltung/repository.js` | `lohn/LohnBereich.jsx`, `lohn/NachweisTab.jsx`, `datencenter/hooks.js` | Krank/Urlaub/Schulungen qui remontent dans la paie |
| `state:statistik` | `statistik/repository.js` | **écrit par `verwaltung/repository.js`** | le pont des coûts RH vers le Statistiker |
| `state:conf` · `state:conf2` | `bestaetigung/repository.js` | `lohn/LohnBereich.jsx` | « seules les heures confirmées comptent » |
| `state:durchfuehrung` | `durchfuehrung/` | `kraftstoff/KraftstoffLeitstand.jsx` | un Schicht non exécuté ne justifie plus son carburant |
| `state:unterkunft` | `unterkunft/repository.js` | `statistik/hooks.js` | les loyers dans la rentabilité |
| `state:notation` | `notation/repository.js` | `dateien/BaustellenPostfach.jsx` | la Stellungnahme dans le dossier du chantier |
| `state:antraege` | legacy `App.jsx` | `verwaltung/`, `lohn/` (×2), `datencenter/` | Urlaub/Krank vus par trois bureaux à la fois |
| `state:fuhrpark` | `fuhrpark/repository.js` | `datencenter/hooks.js`, `kraftstoff` (via hooks) | la consommation du bon véhicule dans le calcul carburant |

**Conséquence structurelle à connaître :** l'autorisation n'est pas dans ce
canal. `window.storage` lit et écrit n'importe quelle clé avec la clé publiable,
sans filtre de rôle (`src/supabase.js:22-37`) ; les repositories ne contrôlent
pas le rôle (deux exceptions seulement : `kraftstoff/repository.js:402,429` et
`demo/global.js:25`). Les cloisons entre Abteilungen décrites plus bas sont des
cloisons **d'écran**, pas des cloisons de données.

## Canal 2 — La cloche (notifications)

Le canal des **actions↔réactions entre humains**. Une notification porte une
adresse `an:` :

- `ma:<id>` — un Mitarbeiter précis ; `ma:*` — tous ;
- `dispo:<drole>` — **un seul profil** (Wortlaut : « les notification qui
  concerne exclusivement un profil particulier ( tank , LN , lohn ) ne doivent
  etre recu que par le profil en particulier pas par tout le monde ») ;
- `dispo` — le tronc commun, mais **filtré** : il n'est délivré qu'aux profils
  qui peuvent réellement ouvrir sa cible, pour qu'aucun clic ne tombe dans le
  vide (`notifications/logic.js:59-63`).

Trois fonctions font toute la police du canal :
`passtZuWho` (logic.js:25) décide qui la reçoit · `zielErreichbar` (logic.js:41)
vérifie que la cible du clic est autorisée · `sicheresZiel` (logic.js:68) replie
le clic sur un écran permis plutôt que de ne rien faire.

Et le clic **agit** au lieu de seulement naviguer : registre `typ → Handlungen`
(`logic.js:109-160`), actions `bestaetigen | ablehnen | snooze | nav` exécutées
en place (`NotificationBell.jsx:57`) — Wortlaut : « quand on clicke sur la
notification ca doit proposer un handlung ».

## Canal 3 — L'invalidation croisée (temps réel dans l'écran)

Quand un module écrit, il invalide les caches TanStack des **autres** modules
concernés. C'est ce canal qui réalise « tout doit s'update partout » sans
rechargement. Les arêtes croisées réellement présentes :

| Qui écrit | Invalide | Pourquoi |
|---|---|---|
| `fuhrpark/repository.js`, `fuhrpark/hooks.js` | `["kraftstoff"]`, `["statistik"]` | véhicule changé → autre consommation, autres coûts |
| `kraftstoff/repository.js` | `["ln"]` | Tankbeleg → file du LN-Management |
| `ln/managementRepository.js` | `["kraftstoff"]`, `["eventlog"]` | Zuordnung d'un Beleg → coûts du chantier + Verlauf |
| `durchfuehrung/repository.js` | `["notation"]` | constat « nicht durchgeführt » → note du MA |
| `antraege/hooks.js` | `["notation"]` | réponse à une Stellungnahme |
| `statistik/hooks.js` | `["verwaltung"]`, `["fuhrpark"]` | le Statistiker relit ses sources |
| `lohn/LohnBereich.jsx` | `["verwaltung"]`, `["antraege"]` | Krank/Urlaub dans la paie |
| `dateien/BaustellenPostfach.jsx` | `["ln"]`, `["kraftstoff"]`, `["notation"]` | le dossier chantier touche trois domaines |
| `todo/hooks.js` | `["koordination"]` | une tâche prise change le tableau du Teamleiter |

**Plus un bus universel :** `aufSchreiben` (`storage.js:50`) prévient
**n'importe quel écran** de **n'importe quelle** écriture — le mécanisme qui
rend le Datencenter « dynamique et synchrone avec toute l'application »
(Wortlaut 20) sans câbler chaque module à chaque autre.
Garde-fou associé : `istEigeneSchreibung` (`storage.js:61`) ignore l'écho de nos
propres écritures, sinon les lettres sautent pendant la frappe.

## Canal 4 — La cascade (suppression)

Wortlaut 40 : « quand un schicht est geloscht tout doit se loschen
automatiquement..tout ce qui avait trait a ce baustelle dans tout l app doit se
loschen avec une documentation ». Un seul fichier tient cette promesse :
`lib/baustelleCascade.js` — **~35 magasins** balayés d'un coup
(`baustelleCascade.js:178-186`), écritures parallélisées (`:446`), et **un seul
survivant voulu** : l'audit de suppression (`state:baustelle_delete_audit`).

## Canal 5 — La dérivation (les coûts)

`statistik/sammler.js` ne copie rien : il **recalcule** à chaque lecture des
positions dérivées à identifiant stable (`material:aus:<id>`), en lisant
`material/logic.js`, `kraftstoff/logic.js`, `unterkunft/logic.js`
(`sammler.js:32-35`). Aucune écriture, aucune migration : la source reste
maîtresse, et rien ne peut se dédoubler.

## Canal 6 — Le Verlauf (la mémoire)

`lib/verlauf.js` → `state:eventlog`. Cahier §1 : « chaque opération doit
apparaître dans un Verlauf clair avec date complète ; heure ; utilisateur ;
ancien et nouveau statut ; motif ; documents ». C'est le seul canal qui ne sert
à personne au moment de l'action, et à tout le monde après.

---

# DEUXIÈME PARTIE — LE MITARBEITER EST LE CENTRE

Le Mitarbeiter n'est pas un profil parmi quatorze : c'est **la source et la
cible de presque toute la circulation**. Chaque Abteilung existe pour traiter
ce qu'il produit, ou pour lui envoyer quelque chose.

Sa surface est délibérément étroite — six onglets (`App.jsx:5004`) :
`Plan · Stunden · Chat · Material · Anträge · Profil`, plus le panneau
`Mein Fahrzeug` (`App.jsx:5040`). Les Anträge s'ouvrent sur cinq dossiers :
`kraftstoff · ln · tausch · vorschuss · checkin`, plus Urlaub/Krank par modale.

## 2.1 · Ce qu'il DÉCLENCHE (13 arêtes sortantes)

| # | Son geste | Où ça s'écrit | Qui est prévenu, immédiatement |
|---|---|---|---|
| 1 | **bestätigen / ablehnen / pendeln** | `state:conf`, `state:conf2` | `dispo:einsatzleiter` — `zuweisung_status`. Nom rouge→vert, heures comptées ou non |
| 2 | **Kraftstoff-Anfrage** | `state:fuelreq` | `dispo:kraftstoff` — `kraftstoff_anfrage` (`kraftstoff/repository.js:205`) |
| 3 | **Tankbeleg déposé** | `state:fuelreq` + konto | `dispo:kraftstoff` — `tankbeleg_eingereicht` ; différence → dette |
| 4 | **LN déposé** (Sakra) | `state:ln` | `dispo:lnb` ; pièce classée au Datencenter |
| 5 | **Urlaub / Krank** | `state:antraege` | `dispo:verwaltung` — `antrag_neu` ; Krank = **kritisch** vers l'Einsatzleitung |
| 6 | **Vorschuss / Schichttausch** | `state:sonstige_antraege` | `antrag_neu`, décision réservée GF/Teamleiter |
| 7 | **Absence / indisponibilité** | présence | `dispo:einsatzleiter` — `abwesenheit_konflikt` (`bestaetigung/absenz.js`) |
| 8 | **Matériel : accusé / retour** | `state:material` | `dispo:material` — `material_rueckgabe_pruefung`, `material_uebergabe_bestaetigt` |
| 9 | **Panne signalée** | `state:fuhrpark` | `dispo:fuhrpark` — `fz_panne` (**jamais** au Kraftstoff) |
| 10 | **Demande de véhicule** | `state:fuhrpark` | `dispo:fuhrpark` — `fz_anfrage` |
| 11 | **Protocole signé** (QR) | `state:fuhrpark` | `dispo:fuhrpark` — `fz_protokoll` |
| 12 | **Check-in sur place** | `state:anwesen` | note de ponctualité (`notation`) |
| 13 | **Chat** (Schicht / privé / transaction) | `chat:konv:<id>` | l'autre partie seulement |

## 2.2 · Ce qu'il SUBIT (les 20 notifications qui lui arrivent)

`schicht_zuweisung` · `schicht_aenderung` · `baustelle_storniert` ·
`baustelle_geloescht` · `kraftstoff_anfrage_angenommen` ·
`kraftstoff_anfrage_abgelehnt` · `tankbeleg_differenz` · `tankbeleg_korrektur` ·
`tankbeleg_fehlt` · `kraftstoff_lohnabzug` · `kraftstoff_aufrechnung` ·
`kraftstoff_nachricht` · `ln_angefordert` · `ln_akzeptiert` · `ln_abgelehnt` ·
`antrag_entschieden` · `material_ausgegeben` · `material_rueckgabe_faellig` ·
`fahrzeug_zugeordnet` · `fahrzeug_entzogen` · `stellungnahme_offen` ·
`schicht_nicht_durchgefuehrt` · `lohn_verfuegbar` · `anschlag`.

**Une règle absolue le protège :** aucun montant en euros ne lui parvient
jamais. Wortlaut : « l option Geld doit etre enlever … on ne doit pas parler
argent ni meme de son brutto geld ». Son onglet Stunden ne porte que des heures.
Et sa **note ne lui est jamais montrée** (Wortlaut 32 : « la note c est interne
il ne doit pas la voir »).

## 2.3 · La porte que le Mitarbeiter ne peut pas forcer

Trois verrous s'appliquent **à lui**, dans cet ordre, et se voient dans le code :

1. **Documents** — un Pflicht-Dokument manquant/expiré le rend non planifiable,
   **pour toutes les fonctions** (`verwaltung/logic.js:86-95,127`).
2. **Schulung** — pendant une période de formation, il n'est pas programmable
   (`planungsAssistent.js:195`).
3. **Confirmation** — pas de Tank-Anfrage sur un Schicht non confirmé
   (`KraftstoffAnfrage.jsx:163,193`). *Ce verrou-là n'existe qu'à l'écran :
   `repository.einreichen` ne le revérifie pas (`kraftstoff/repository.js:189`).*

---

# TROISIÈME PARTIE — CHAQUE ABTEILUNG, ENTRÉES ET SORTIES

Pour chaque bureau : **ce qui lui arrive**, **ce qu'il produit**, et **ce que sa
décision déplace ailleurs**. C'est cette troisième colonne qui compte.

## Einsatzleitung (`einsatzleiter`) — le point de départ

- **Reçoit** : `zuweisung_status` (chaque réponse MA), `abwesenheit_konflikt`,
  `antrag_krank` (kritisch), `ln_klaerung` (`ln/klaerung.js:66`),
  `lohn_klaerung` (`lohn/klaerung.js`), `whatsapp_rueckmeldung`.
- **Produit** : la semaine (`plan:`), les statuts de Schicht, la Durchführung,
  le matériel planifié par jour, les Stellungnahmen, la validation des retours
  WhatsApp.
- **Sa décision déplace** : le nom d'un MA saisi → notification immédiate à
  **ce seul** MA · un statut `Storniert` → heures, salaire, carburant et
  matériel suivent · un constat « nicht durchgeführt » → invalide
  `["notation"]` (la note du MA bouge) et retire la Schicht des heures ·
  le matériel saisi → **déclenche** le travail du Materialwirtschaft
  (`material_geplant`).

**Sa dépendance cachée :** il ne peut pas planifier qui la Verwaltung a bloqué,
ni qui le Fuhrpark laisse sans permis valable (`App.jsx:2022-2025`), ni qui est
en Schulung. Trois bureaux limitent son geste sans jamais le lui demander.

## Kraftstoff — le bureau le plus connecté

- **Reçoit** : `kraftstoff_anfrage` (MA), Tankbelege, `kraftstoff_nachricht`.
- **Produit** : acceptation/refus **motivés**, montant `vorschlag` vs
  `freigegeben` (`logic.js:721-729`), Zuordnung des Belege, forfaitisation,
  comptes et Aufrechnung, Bericht jour/semaine/mois.
- **Sa décision déplace** :
  - le **tableau de la semaine** devient dynamique (`wocheDynamisch`,
    `genehmigteJeSchicht` — `logic.js:598-612`) : Wortlaut « le tableau de
    carburant n est plus statique mais se dynamise » ;
  - le **coût du chantier** (`kraftstoffProBaustelle`, `logic.js:761`) ;
  - la **file du LN-Management** — invalidation `["ln"]` ;
  - la **paie** — `lohnabzugVorschlagen` (`repository.js:526`) notifie
    `dispo:lohn` **et** le MA ; si le Lohn confirme, la dette est remise à zéro
    (Wortlaut 24) ;
  - la **rentabilité** — carburant réel, l'estimation se tait alors.
- **Ce qu'il ne peut pas faire** : écrire dans le Fuhrpark. Il le voit
  entièrement, en lecture seule (`roles.js:153` — Wortlaut 23 : « en mode lesen
  uniquement nur »). Sa seule écriture au plan : la colonne « mit Auto ».

## Fuhrpark — le fournisseur silencieux

- **Reçoit** : `fz_panne`, `fz_anfrage`, `fz_protokoll` (tous du MA).
- **Produit** : véhicules, Zuordnung **sur période** (Wortlaut 126 : « les
  conducteurs de voitures changent rapidement »), TÜV étagé (`TUEV_STUFEN`
  = 60/30/7 j — `fuhrpark/logic.js:506`), Ereignisse, Führerscheine, ADAC,
  Kfz-Kosten.
- **Sa décision déplace** :
  - le **calcul carburant** — invalidation `["kraftstoff"]` : changer le
    véhicule d'un MA change sa consommation de référence ;
  - la **planification** — un TÜV expiré interdit d'affecter un conducteur ;
    l'absence de permis se voit dans la mosaïque ;
  - les **coûts** — invalidation `["statistik"]` ;
  - la **Leitung** — une panne chiffrée part en `an_leitung` vers
    `dispo:chefin` (`fuhrpark/repository.js:494`).

## Verwaltung — le bureau qui autorise ou bloque

- **Reçoit** : `antrag_neu` (Urlaub), documents déposés, `dokument_ablauf`.
- **Produit** : dossiers, Dokumenttypen (Pflicht ou non), Schulungen avec
  période, Urlaub (droit 24 j Vollzeit / 12 j Teilzeit — `vertrag.js:41`,
  report jusqu'au **30.03** — `verwaltung/logic.js:325,359`), PSA/Kleidung,
  coûts RH.
- **Sa décision déplace** :
  - la **planification** — `nichtPlanbar` (`logic.js:172`) est lu par
    l'assistant, le Teamleiter et la GF ;
  - la **paie** — `state:verwaltung` est relu par `LohnBereich` et
    `NachweisTab` : Krank (payé **Vollzeit seulement**), Urlaub, Schulung→UP ;
  - le **Statistiker** — la Verwaltung **écrit directement** dans
    `state:statistik` (`verwaltung/repository.js`) : c'est le pont des coûts RH.
- **Sa contrainte** : le médical est cloisonné et **chaque ouverture est
  journalisée** (`medizinischOeffnen`, Art. 9 DSGVO).

## LN-Management (`lnb`) — le bureau de la facturation

- **Reçoit** : LN déposés (Sakra, MA, ou lui-même), Tankbelege
  (`state:fuelreq`), `ln_klaerung` en retour de l'Einsatzleitung.
- **Produit** : Prüfung, refus motivé, réclamation ciblée (au **Sakra**, ou à
  **toute l'équipe** s'il n'y a aucun Sakra — `anfrageRepository.js:40-70`),
  Zuordnung LN et Rechnung par Baustelle / A-Nummer / Leistungszeitraum.
- **Sa décision déplace** : à l'acceptation, le **haken LN** se pose sur
  **tous les jours du Zeitraum** (`ln/hooks.js:270-303`) → le plan, le
  Baustellen-Postfach et le Datencenter changent ensemble ; la recette part
  chez le Statistiker ; un 2ᵉ refus **escalade au Teamleiter**
  (`managementRepository.js:160`, `kritisch`).
- **Sa règle la plus fine** : seul `Storniert` sort du circuit LN — une
  Ausfallschicht, payée ou non, **reste due** (`ln/management.js:256-258`),
  exactement comme Wortlaut 55 : « dans les ausfallschicht l entreprise recoit
  les sous..c est le mitarbeiter qui ne recevra rien ».

## Material — le bureau qui commence après un autre

- **Reçoit** : `material_geplant` (déclenché par l'Einsatzleiter — son travail
  ne commence **qu'après** lui), retours et accusés du MA.
- **Produit** : inventaire du Lager, statuts, sorties/transferts/Umbuchungen,
  radar de stock bas, Verlauf.
- **Sa décision déplace** : le stock, le dossier du chantier, et — par
  `sammler.js` — le **coût** du matériel consommé, cassé ou jamais rendu.
- **Sa frontière** : il n'écrit dans le plan que la colonne matériel
  (`MATERIAL_SCHREIBT`, `roles.js:132`).

## Lohn — le bureau terminal

- **Reçoit** : `kraftstoff_lohnabzug`, `lohn_klaerung`, Urlaub/Krank
  (`state:antraege`, `state:verwaltung`), confirmations (`state:conf/conf2`),
  Durchführung.
- **Produit** : le calcul automatique, le Nachweis mensuel sur la Vorlage
  (`lohn/nachweisVorlage.js`, `nachweisPdf.js`), DATEV, la fiche déposée au
  profil du MA (`lohn_verfuegbar`).
- **Sa décision déplace** : confirmer une coupure carburant **remet la dette du
  MA à zéro** (Wortlaut 24) ; clôturer le mois fige la base du Statistiker.
- **Sa dépendance** : il ne calcule que sur ce qui a été confirmé **et**
  exécuté. Deux bureaux en amont décident donc de ses chiffres.

## Statistiker — le confluent

- **Reçoit, sans que personne ne le lui envoie** : par dérivation
  (`sammler.js`) le matériel, le carburant réel, les Schulungen, les loyers
  Unterkunft, les Kfz-Kosten ; par écriture directe, les coûts de la Verwaltung.
- **Produit** : le modèle de coûts (`KOSTEN_WIRKUNG` — pauschal_tage,
  pauschal_umsatz, direkt, aufteilen, nicht_umlegen — `statistik/logic.js:138`),
  la rentabilité par chantier, l'analyse de déficit.
- **Sa règle cardinale** (Wortlaut 34) : une Zuordnung automatique n'est qu'un
  **Vorschlag** ; tant qu'un humain ne l'a pas libérée, elle est **visible mais
  ne compte dans aucun calcul** (`kraftstoff/logic.js:39-46`,
  `istZuordnungFreigegeben`). Un coût refusé n'est jamais perdu : il part en
  forfaitaire.

## Teamleiter & Geschäftsführung — les deux surveillants

Ils ne produisent presque aucune donnée métier ; ils **lisent tout le monde**.
`TeamleiterBereich.jsx` et `GfCockpit.jsx` importent directement les hooks et la
logique de **six à huit modules** (kraftstoff, verwaltung, bestaetigung, ln,
material, fuhrpark, todo) — c'est le couplage le plus large de l'app, et il est
volontaire : Wortlaut « le geschaffuhrung doit avoir tout les chiffres qui
compte dans tout les abteilungs ».

Leur boucle propre : assigner une Aufgabe → le profil l'**übernimmt** → elle
apparaît dans « Meine Aufgaben » → il propose une **organisation avec Frist** →
`aufgabe_organisation` revient au demandeur → il accepte
(`aufgabe_organisation_ok`) → il **überwacht** jusqu'à erledigt.

## Administrator — hors matrice

Wortlaut 155 : « il es comme le Dieu de l application ». Seul à posséder
`diagnose` (`roles.js:59`) ; seul à ne pouvoir **jamais** être retiré des droits
d'écriture (`roles.js:184` : `gueltig.includes("master") ? gueltig : ["master", …]`) ;
seul à brancher la Démo globale (`demo/global.js:25`).

---

# QUATRIÈME PARTIE — LES CHAÎNES COMPLÈTES

## Chaîne A — Un Schicht, du nom saisi à l'euro compté

```
Einsatzleiter écrit un nom
   └─→ notification à CE MA seul                        [Canal 2]
        └─→ MA bestätigt → conf/conf2                   [Canal 1]
             ├─→ nom vert, heures comptées              (plan)
             ├─→ Einsatzleiter notifié                  [Canal 2]
             └─→ Tank-Anfrage devient possible          (verrou levé)
                  └─→ Kraftstoff accepte, fixe le montant
                       ├─→ tableau semaine dynamisé     [Canal 3]
                       ├─→ coût du chantier             [Canal 5]
                       └─→ MA dépose son Tankbeleg
                            ├─→ différence → sa dette
                            └─→ Beleg visible au LN-Management  [Canal 1]
   Fin de semaine :
   Einsatzleiter constate la Durchführung
        ├─→ note du MA                                   [Canal 3]
        └─→ Lohn calcule sur ce qui reste
             ├─→ coupure carburant confirmée → dette à zéro
             └─→ Nachweis + DATEV → Statistiker : rentabilité
```

**Si l'Einsatzleiter change l'heure après confirmation :** la coche saute, le MA
est re-notifié, ses heures re-décomptent — la promesse était **versionnée**
(`fingerprintVon`, `bestaetigung/logic.js:38`).

## Chaîne B — La suppression, qui remonte tout le graphe à l'envers

Une Baustelle supprimée efface en un geste : confirmations, LN, Zuordnungen de
Tankbelege, matériel, chat, notifications, Durchführung, Ist-Zeiten, Hinweise,
statistiques — **35 magasins** — et ne laisse que l'audit de suppression.
C'est le seul endroit où toutes les arêtes du graphe sont écrites au même
endroit : `lib/baustelleCascade.js`.

## Chaîne C — Le conflit entre deux bureaux : qui gagne ?

Une seule règle, partout : **la dernière décision validée gagne, et son auteur
est écrit** (`bestaetigung/logic.js:6-12`, `quelle: 'app'|'whatsapp'`).
L'Einsatzplaner peut confirmer **à la place** du MA quand celui-ci a répondu par
WhatsApp (Wortlaut 167) ; le MA peut ensuite revenir sur cette décision
(Wortlaut 169). Aucun bureau ne peut annuler un autre en silence.

Cas particulier tranché (Wortlaut 33) : un **congé approuvé ne retire pas** le
MA d'une Schicht déjà planifiée tant que l'**Einsatzleitung** ne l'a pas
libéré — la Verwaltung décide du congé, la planification décide du chantier.

---

# CINQUIÈME PARTIE — LES POINTS DE CONVERGENCE

Quatre écrans où plusieurs modules se rejoignent volontairement :

| Écran | Ce qu'il réunit | Fichier |
|---|---|---|
| **Baustellen-Postfach** | LN + Rechnungen + Tankbelege + conso + matériel + photos + Stellungnahmen + Anschläge + équipe | `dateien/BaustellenPostfach.jsx` (importe 8 modules) |
| **Datencenter** | toutes les pièces de l'app, classées automatiquement, synchrones | `datencenter/hooks.js` (lit 10 clés) |
| **Cloche** | tous les domaines, un seul point, priorités + accusés | `notifications/` |
| **Zahlen-Cockpit GF / Koordination TL** | tous les indicateurs de toutes les Abteilungen | `koordination/GfCockpit.jsx`, `TeamleiterBereich.jsx` |

---

# SIXIÈME PARTIE — OÙ LE TISSU EST MINCE

Constats de l'audit en cours, tels quels, sans les corriger :

1. **L'autorisation n'est pas dans le graphe.** Tous les canaux supposent que
   chacun reste chez soi. Rien côté serveur ne l'impose (Canal 1).
2. **Le verrou de la Tank-Anfrage est à l'écran seulement** — le repository ne
   revérifie pas la confirmation.
3. **Deux propriétaires pour `state:tankbelegzuordnung`** (Kraftstoff et
   LN-Management écrivent la même clé) : c'est voulu par le Wortlaut, mais c'est
   le point où deux services peuvent se contredire.
4. **`state:antraege` est une clé legacy d'`App.jsx`** lue par quatre modules :
   le circuit Urlaub/Krank/Vorschuss traverse l'app sans propriétaire clair.
5. **Le PDF `Lohnabrechnung`** (`App.jsx:3855`) et le téléchargement du
   Mitarbeiterverlauf (`lohn/export.js:22`) n'utilisent pas la Vorlage stricte,
   contrairement au Nachweis (`nachweisPdf.js:174`, livré au Bloc 15b).
   **Ce n'est pas un trou** : le propriétaire a retiré cette demande (n°69 — « c'était
   bien programmé… c'était mon erreur »). À ne pas toucher sans ordre explicite.

---

*Établi le 06.08.2026 sur la branche `v2-socle`, à partir du code seul.
Aucune ligne de code n'a été modifiée pour produire ce document.*
