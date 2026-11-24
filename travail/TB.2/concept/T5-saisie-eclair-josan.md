# T5 · Étape F — saisie éclair, brouillon du jour, Josan

Agent T5 (TB.2). Base lue : worktree `/home/user/tb-wt`, tête `20d67e1975` (branche `claude/nice-brown-3bubyx`). Lecture seule, aucune pose, aucun appel réseau. Exemples : noms de démo du module (`demo.js:43-46`, « Anna Arndt » …) ou « Person A ». Libellés d'écran en allemand.

Thèse en une ligne : **le brouillon n'écrit rien, il propose ; chaque ligne proposée se prend d'un geste, se voit comme proposée, et rien de ce qui touche au statut, aux heures, à la paie ou au rapport d'un autre n'est jamais posé par la machine.**

---

## 1. Ce qui existe dans le code (preuves)

### 1.1 La saisie Stufe A (ce sur quoi F se branche)
| Fait | Preuve |
|---|---|
| Trois champs par tâche, `textarea rows={3}`, compteur jusqu'à 4000 | `tagesbericht/components/ThemaKarte.jsx:152-163`, `konstanten.js:45,50-54` |
| Enregistrement auto après 1,5 s de pause, ou « Speichern » / Ctrl+S ; le jour part ENTIER avec la version lue | `TagEditor.jsx:41`, `:148-184`, `:214-226`, `:260-262` |
| 40001 : « Ein anderes Gerät war schneller » ; plus aucun envoi avant relecture | `TagEditor.jsx:166-171`, `:221`, `:340-345` ; `hooks.js:73` |
| Une heure incomplète (Von sans Bis) ne part pas seule | `TagEditor.jsx:78-82`, `:224` |
| **Précédent exact du « proposé »** : la proposition d'heure s'affiche (« Vorschlag: 09:00–17:30 » + « Übernehmen »), seulement quand un texte existe et Von/Bis sont vides ; « une proposition, jamais une écriture » | `TagEditor.jsx:13-14`, `:243`, `:300-308` ; source `logic.js:157-171` (`person.std_*` › standard › `STANDARDZEIT`) |
| ZeitWahl accepte « 9 », « 930 », « 9.30 » ; une valeur venue d'en haut (proposition reprise) remplace la frappe ; `inputMode="numeric"` | `ZeitWahl.jsx:188-199`, `:213-217`, `:250` |
| Statut = `<select>` de 10 valeurs + vide, aucun « wie gestern » | `TagEditor.jsx:276-286`, `konstanten.js:13-24` |
| Jour futur = lecture seule (« Planung bitte unter „Geplant“ am heutigen Tag ») | `TagEditor.jsx:125-126`, `:311` |
| Hors ligne : `ohneNetz: true`, « Keine Verbindung … » ; **« rien n'est mis en file : un rapport se réécrit, il ne part pas en différé »** | `repository.js:13-14`, `:29`, `:51` ; lecture rejouée 2× seulement (`hooks.js:40`) |
| Serveur : `korrekturen` garde l'ancienne valeur de chaque texte remplacé ; `nachgetragen` > 7 jours ; jamais de DELETE | migration `20261124210000_tagesbericht_basis.sql:130-146` (`:142`), `:401`, `:542`, `:566-575` |
| `tagesbericht_signale` (typ → fonction → tâche) existe, vide, lue par aucune RPC (« Stufe C ») ; `typ ~ '^[a-z0-9_]{2,60}$'` | migration `:162-169`, `:185-186` ; démo `demo.js` (`baustelle_rueckfrage → rueckfragen`) |
| `tagesbericht_eintraege` n'a **aucune colonne de provenance** (ni `quelle`, ni `herkunft`) | migration `:151-160` |

**Constats Stufe A qui touchent la saisie éclair (à passer à T10) :**
- **C1 · Perte au changement d'app.** Seul le démontage du composant vide la frappe en attente (`TagEditor.jsx:208-212`). Au téléphone, l'onglet tué ou mis en arrière-plan avant 1,5 s n'émet pas d'unmount : le dernier texte est perdu. Aucun `pagehide`/`visibilitychange` dans le module (grep vide).
- **C2 · Hors ligne = texte en mémoire seulement.** Un envoi refusé `ohneNetz` laisse « Nicht gespeichert » (`TagEditor.jsx:173-175`), sans réessai au retour du réseau et sans copie sur l'appareil : fermer l'app perd la saisie.
- **C3 · 40001 perd la saisie locale.** Après « Neu laden », la relecture remplace le brouillon même en conflit (`TagEditor.jsx:199-200` : la garde `!z.konflikt` laisse passer) ; ce qui avait été tapé disparaît. La maison a déjà le geste « Meine Version als Datei sichern » (`lib/ausstandDatei.js`, en-tête) : pas repris ici.
- **C4 · Au téléphone, trop de champs.** Personne de démo Anna : Disposition (haupt, 3 tâches) + Abrechnung (vertretung, 3 tâches) = 18 `textarea` (`demo.js` zuordnungen 1-2, `ThemaKarte.jsx:134`).
- **C5 · « Hier » n'est pas toujours chargé.** La vue KW commence le lundi (`MeinTagesbericht.jsx:94`) : le lundi, le vendredi précédent n'est pas dans `bericht.tage`. Un « reprendre hier » demande sa propre lecture.

### 1.2 Ce que l'app journalise déjà des actions d'une personne
| Fait | Preuve |
|---|---|
| Le **Verlauf** est la trace universelle : `{id, ts, domaene, aktion, akteur, rolle, vorher, nachher, grund, dateien, ref, details}` | `lib/verlauf.js:17-24`, `logEreignis` `:427` |
| En base : `public.event_log` (`akteur uuid`, `rolle`, `am`, `payload`), partitionnée par mois | `20260717000003_event_log.sql:22-34` |
| **Le serveur pose lui-même l'auteur et vérifie le profil** : `akteur = auth.uid()` ; `rolle` reprise seulement si elle est un profil du compte, sinon le premier ; `am` = heure de l'appareil bornée (35 j en arrière, quelques minutes en avant), sinon `now()` | `20261031161400_u1_eventlog_v2.sql:69`, `:165-176` ; `20261105030100_audit_e4_verlauf_am_begrenzt.sql:2-22` |
| **Précédent de comptage côté serveur** : `verlauf_nutzung(p_rolle, p_von)` rend `{domaine: n}` (quelques centaines d'octets) | `20261103177500_h2_verlauf_lese_index.sql:254-336`, client `lib/verlaufNutzung.js:14-25` |
| ⚠ Ce comptage suit la règle de lecture de `verlauf_seite` : pour une lectrice « tout » (GF), il compte **les actes de tous dans ce profil**, pas seulement les siens ; pour les autres, l'union domaines/refs/soi. **Inutilisable tel quel pour un brouillon personnel.** | même fichier `:280-300` (`v_alle`, `or l.akteur = auth.uid()` en simple alternative `:297`) |
| Le Verlauf ne porte **aucune navigation**, seulement les actes et les refus | `lib/menue.js:58-61` |
| Montants Lohn masqués à la lecture sans `lohn.betraege_lesen` ; Fixgehalt masqué | `verlauf_seite` (`h2_verlauf_lese_index.sql` ~`:150-190`), `verlauf/lohnMaske.js:12,31,99-115` |
| Le journal peut être éteint entier (`verlauf:ganz`) ; en démo/mode KV il vit dans `app_state`, pas dans la table | `lib/verlauf.js:26-27`, `:431` ; `lib/verlaufTabelle.js:60-63` |
| Le Verlauf est **append-only**, une correction est une entrée de plus | `verlauf/repository.js:1-40` |
| Domaines nommés (dont `lohn: "Lohn"`, `assistent`, `system`, `app`) ; actions traduites (`aktionLabel`) | `verlauf/bereiche.js:13-26`, `verlauf/aktionen.js` |

`src/modules/audit/` **n'est pas** une trace des gestes : c'est le registre des écarts QM (Nichtkonformitäten, Mappe, Nachfassen ; `audit/index.js:1-8`, `nachfassen.js:1-12`). Seul `nachfassen` écrit au Verlauf. Source utile pour F : aucune directe ; un Nachfassen écrit au Verlauf y est compté comme un autre acte.

### 1.3 Josan (assistent, smart)
| Fait | Preuve |
|---|---|
| **Rien ne part sans un oui** ; trois niveaux `zeigen / vorbereiten / ausfuehren` ; aperçu lisible avant le oui | `lib/assistent/auftragKatalog.js` en-tête ①-③ ; `lib/assistent/auftraege.js:38-56` |
| Brouillon « wartet auf Ja », contrôles montrés avant le oui, un refus bloque, « 0 écriture sans oui » | `assistent/handeln.js` en-tête |
| « Ausgeführt » seulement quand le serveur a confirmé | `assistent/planBestaetigt.js` en-tête |
| Chaque chiffre porte sa source (« Woher? ») | `assistent/woher.js` en-tête, `WOHER_REGEL` |
| Livre des ordres (Auftragsbuch) sur le compte ; compte rendu du soir `abendBericht` : « Heute erledigt », ce qui reste, demain ; jour de Berlin, pas 24 h glissantes | `smart/auftragRepository.js` en-tête ; `lib/assistent/abend.js:30`, `:59`, `:109` |
| Carte du soir à partir de 16 h dans la Lage du bureau | `smart/morgenAbend.js:16-18`, `:34` (`ABEND_AB_STUNDE = 16`) |
| Historique Josan : seule la QUESTION monte au compte, la réponse reste sur l'appareil ; 90 jours | `smart/gedaechtnisRepository.js` en-tête |
| **IA (Cloudflare Workers AI)** : seule la phrase non comprise part, pseudonymisée ; « Rien d'autre ne part : ni faits, ni plan, ni Lohn » ; le modèle ne répond pas, ne fait que reformuler ; retrait prêt derrière `smart.kein_modell` | `lib/ki/pseudonym.js` en-tête ; `assistent/ki.js:14-21`, `:50-65` ; `supabase/functions/assistent-ki/index.ts:1-13` |
| **Dictée** = `SpeechRecognition` du navigateur ; « le navigateur peut confier l'audio dicté à son fournisseur (Chrome le fait) » ; accord par appareil `josan:assistent:stimme` ; reconnaissance locale (`processLocally`) tentée **seulement en repli** après une erreur « network » | `assistent/stimme.js:11-17`, `:22`, `:40-48`, `:109-113`, `:160-168`, `:194` |
| Clés Josan : `josan.*` = « ein » ; clés Tagesbericht : `tagesbericht:modul` = « an » | `assistent/josanSchalter.js:15-23` ; `tagesbericht/konstanten.js:10` |
| Filets de brouillon locaux existants : `entwurfWache` (sessionStorage, par document), `ausstandDatei` (« Meine Version als Datei sichern ») | `lib/entwurfWache.js` en-tête ; `lib/ausstandDatei.js` en-tête |

---

## 2. Le concept de l'axe

### 2.1 Les sept règles (refus compris)
1. **Proposer ≠ écrire.** Une proposition vit à l'écran seulement ; elle n'entre dans le brouillon (donc dans l'enregistrement auto) que par un geste nommé (« Übernehmen », « Erledigt », « Noch offen »). Même patron que `TagEditor.jsx:300-308`.
2. **Jamais posés par la machine** : le statut du jour, Von/Bis, Urlaub/Krank/Frei, un jour entier, un jour futur, un jour d'un collègue, un envoi « le soir automatiquement ». Le statut et l'heure restent toujours un geste de la personne (une proposition d'un tap est permise, comme aujourd'hui pour l'heure).
3. **Jamais un champ non vide écrasé.** Sur un champ rempli, « Übernehmen » devient « Anhängen » (nouvelle ligne à la fin).
4. **Le proposé se voit.** À l'écran : fond hachuré + étiquette « Vorschlag – nicht gespeichert ». Après reprise : pastille « aus Vorschlag » sur le champ (provenance enregistrée, §4.3).
5. **Les sources sont les siennes, lues, nommées.** Chaque ligne proposée dit d'où elle vient (« aus deinem Bericht vom Fr 20.11. », « aus dem Cockpit-Verlauf, 24.11. ») ; une source illisible se dit « nicht gelesen », jamais « 0 ».
6. **Ce qui décrit, pas ce qui juge.** Le texte proposé décrit des actes (« 14 Änderungen im Wochenplan KW 48 »), jamais un résultat (« Einsatzplanung abgeschlossen »), jamais une durée, jamais une comparaison.
7. **Rien ne sort de la maison.** Pas d'IA sur les textes du rapport, pas de dictée serveur. Voir 2.4 et 2.6.

### 2.2 Le brouillon du jour (« Vorschlag für heute »)
Panneau repliable au-dessus des tâches, ouvert par « Vorschlag ansehen » (jamais ouvert de lui-même au premier jour ; l'état replié/ouvert se garde par appareil).

**Sources, par ordre, toutes en lecture seule :**

| # | Source | Ce qui est proposé | Où ça va | Lecture |
|---|---|---|---|---|
| S1 | **Son propre dernier jour écrit** (≤ 14 jours en arrière, pas forcément « hier » : lundi → vendredi, retour de congé → dernier jour travaillé) | le texte « Geplant » de chaque tâche encore à soi aujourd'hui | par tâche : « Erledigt » ou « Geplant » selon le geste (2.3) | `tagesbericht_lesen(null, J-14, J-1)` existante — rien de neuf au serveur |
| S2 | **Ses propres actes au Verlauf ce jour-là** (`event_log`, `akteur = auth.uid()`, jour de Berlin) | par (profil, domaine) : un compte et au plus 3 actions nommées par `aktionLabel` (« Wochenplan: 14 Änderungen · 3 Schichten neu ») ; **jamais** `ref`, `details`, `vorher/nachher`, nom de personne | la tâche reliée par la correspondance domaine→tâche (2.2.b), sinon « Ohne Aufgabe » (à placer à la main) | RPC neuve, comptage seulement (§4.1) |
| S2-Lohn | **Ses actes au profil Lohn** (`rolle = 'lohn'`) | **un seul nombre** : « Lohnbuchhaltung: 12 Vorgänge im Cockpit ». Ni action, ni domaine fin, ni montant, ni heure, ni personne | la tâche reliée, sinon « Ohne Aufgabe » | même RPC, branche sous sous-clé · **soumis au OUI M3 écrit** |
| S3 | **Livre des ordres Josan soldé ce jour** (`abendBericht(...).getan`, `abend.js:59`) | le titre de l'ordre soldé, tel que la personne l'a dicté/écrit | « Ohne Aufgabe » (à placer) | lecture client de ce que Josan tient déjà ; seulement si `smart.auftragsbuch_server`/l'appareil le rend ; sinon « nicht gelesen » |
| S4 | Heure standard | « 09:00–17:30 (Standard) » | Von/Bis après un tap | `zeitVorschlag` existant (`logic.js:157-161`) |

**Refusé comme source** : les absences (lien B/C, soumis OUI M3, pas dans F) ; le premier/dernier acte du Verlauf comme heure de début/fin (ce serait une pointeuse déguisée, et un lien de fait avec la Zeiterfassung) ; le Stundenzettel, le Zeitbefund ; les rapports d'un collègue (même pour un remplaçant : la passation est l'affaire de T3) ; le chat, les mitteilungen (contenu de tiers) ; les domaines `system`, `app`, `assistent` et les `zugriff_verweigert`.

**2.2.b Relier un domaine à une tâche.** La GF tient, au référentiel, la correspondance « Verlauf-Bereich → Aufgabe » dans la table existante `tagesbericht_signale` avec un `typ` préfixé `verlauf_<domaene>` (ex. `verlauf_planung → Einsatzplanung der Woche`), regex respectée (migration `:162-166`). Une seule table pour T2 (signaux des modules) et T5 (domaines du Verlauf) : un propriétaire par signal. Un domaine sans correspondance va dans « Ohne Aufgabe ». Une tâche non tenue par la personne ce jour (pas dans `themenAmTag`) n'est jamais cible : la ligne retombe dans « Ohne Aufgabe ».

**Cas limites :**
- Statut du jour `urlaub`/`krank`/`frei` déjà choisi → **aucun panneau** et S2 n'est pas lu. Un acte dans l'app un jour de Krank n'est jamais montré, jamais compté, jamais signalé à quiconque (`STATUS_PRIVAT`, `konstanten.js:31`).
- Jour > 7 jours en arrière (`NACHTRAG_TAGE`, `konstanten.js:41`) → pas de S2 (le brouillon ne reconstruit pas l'histoire ; c'est là que la surveillance commencerait). S1 reste.
- Jour futur → rien (déjà lecture seule, `TagEditor.jsx:125`).
- Journal éteint (`verlauf:ganz`), mode KV (démo, hors équipe), RPC absente, hors ligne → S2 « nicht gelesen » ; jamais « 0 Vorgänge ».
- S2 lu et vide → « Heute keine Vorgänge im Cockpit erfasst » (petit, neutre).
- Weekend : panneau permis si la personne ouvre le jour ; aucune relance.
- Deux appareils : la reprise est une frappe comme une autre → 40001 existant.
- Une tâche archivée depuis le dernier jour : son « Geplant » est montré sous « Nicht mehr in deinen Aufgaben », lisible, non reprenable.
- Un profil `rolle` que le compte n'a plus : compté sous son nom (le serveur l'a vérifié au moment de l'acte).

### 2.3 Saisie en 30 secondes au téléphone (mode « Schnell »)
Le mode « Schnell » est une autre disposition de `TagEditor`, pas un autre écran : mêmes données, même `speichern`, même 40001. Au téléphone (largeur < 640 px), Tag d'aujourd'hui s'ouvre en Schnell ; « Alle Felder » repasse à l'éditeur complet.

**Disposition** : (1) ligne de statut en **puces** (les 4 derniers statuts utilisés par la personne, puis « Mehr … ») ; (2) ligne d'heure « 09:00–17:30 · Standard · Übernehmen » ; (3) bloc « Seit deinem letzten Bericht (Fr 20.11.) » ; (4) bloc « Aus dem Cockpit » ; (5) par tâche, **un seul champ « Erledigt »** d'une ligne qui grandit, « + Geplant » et « + Hindernisse » repliés ; (6) « Gespeichert ✓ » toujours visible en bas (le `role="status"` existant, `TagEditor.jsx:353`).

**Parcours geste par geste (Person A, bureau, 3 tâches, jour ordinaire) :**
| t | Geste | Effet |
|---|---|---|
| 0–3 s | Menü → « Mein Tagesbericht » (ou carte du soir Josan, 2.5) | Tag d'aujourd'hui en Schnell |
| 3–5 s | Tap puce **« Büro »** (entourée « wie zuletzt », non choisie) | `status = buero` → autosave 1,5 s |
| 5–7 s | Tap **« Übernehmen »** sur 09:00–17:30 | Von/Bis posés par la personne |
| 7–15 s | Bloc « Seit deinem letzten Bericht » : pour chaque tâche, la ligne « Geplant: Wochenplan KW 48 fertigstellen » + trois boutons **[Erledigt] [Noch offen] [Entfällt]** → 3 taps | « Erledigt » copie le texte dans *Erledigt* d'aujourd'hui ; « Noch offen » le copie dans *Geplant* d'aujourd'hui ; « Entfällt » ne fait rien et masque la ligne |
| 15–20 s | Bloc « Aus dem Cockpit » : « Einsatzplanung der Woche — Wochenplan: 14 Änderungen » **[Übernehmen] [Weg]** | ajouté (ou anhängt) à *Erledigt* de la tâche reliée |
| 20–30 s | Un mot libre dans un champ, ou rien | texte de la personne |

« **Wie geplant** » = le bouton [Erledigt] du bloc 3 ; un raccourci « Alles wie geplant » (un tap pour toutes les tâches) existe mais demande une confirmation d'une ligne : « 3 geplante Punkte als erledigt übernehmen? » — un tap de plus, parce qu'affirmer d'un geste que tout est fait est exactement ce qu'un rapport ne doit pas devenir.
« **Reprendre hier** » ne copie jamais *Erledigt* d'hier (ce serait mentir) ; il ne reprend que *Geplant* (vers Erledigt ou vers Geplant) et, si la personne le veut, *Zielbezug & Hindernisse* (« Hindernis besteht weiter » → copié). Le statut d'hier n'est qu'une puce entourée.

Règles d'ergonomie : cibles ≥ 44 px (comme `smart.ziele_44`) ; aucun `textarea` de 3 lignes vides ; le clavier numérique pour l'heure existe déjà (`ZeitWahl.jsx:250`) ; Enter dans un champ d'une ligne = passer à la tâche suivante, pas envoyer.

### 2.4 Dictée
- **Où le son est traité.** L'app n'a aucun moteur : elle emploie `SpeechRecognition` du navigateur (`stimme.js:11-17`). Chrome Android envoie l'audio à son fournisseur, sauf reconnaissance locale (`processLocally`) ; Safari iOS de même selon l'appareil. L'app ne peut vérifier qu'une chose : `SpeechRecognition.available({langs:["de-DE"], processLocally:true})` (`stimme.js:160-168`).
- **Règle F pour le Tagesbericht** : le micro n'apparaît **que si la reconnaissance locale est disponible** et l'utilise toujours (`processLocally = true` dès le départ, pas en repli). Sinon, pas de bouton micro dans le rapport (Josan garde le sien, inchangé). Raison : un rapport parle de chantiers, de collègues, de Mitarbeiter (données de tiers) — un envoi à un fournisseur non contracté est un transfert que la maison ne peut pas couvrir (DSGVO art. 28/44).
- **Accord propre**, par appareil, retirable : clé `tagesbericht:diktat` (pas `josan:assistent:stimme` : autre finalité, autre contenu). Texte d'accord : « Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet. »
- Le texte dicté est **le texte de la personne** (pas un « Vorschlag ») : le provisoire s'affiche en gris, le final entre dans le champ, l'autosave part après la pause habituelle. Aucun son conservé, aucune transcription serveur (pas de Whisper en Edge Function) : refus.
- Le clavier de l'OS (micro du clavier) est hors de l'app : ni promu ni bloqué, et non mentionné à l'écran.

### 2.5 Ce que Josan propose — et ce qu'il n'écrit jamais
**Propose (niveau `zeigen`/`vorbereiten`, toujours un oui) :**
- la carte du soir (≥ 16 h, `morgenAbend.js:34`) : « Tagesbericht heute: noch leer · Vorschlag ansehen » → ouvre Tag d'aujourd'hui, panneau ouvert. Un lien, pas une cloche, pas un push, rien vers la GF ;
- la question « Was habe ich heute gemacht? » / « Tagesbericht vorbereiten » : réponse = les mêmes sources (S1-S3) avec « Woher? » (`woher.js`), et un bouton « In den Tagesbericht » qui ouvre l'éditeur avec ces lignes **en état proposé** (aucune écriture depuis Josan : il n'a pas de porte vers `tagesbericht_tag_schreiben`) ;
- « Morgen planen » : propose de copier les ordres ouverts du livre (`abendBericht.bleibt`) dans *Geplant* — proposé, pas écrit.

**N'écrit jamais seul (refus, banc nommé par refus) :** un jour, un champ, un statut, Von/Bis, Urlaub/Krank, un jour passé (« nachtragen » automatique), un jour futur ; un rapport le soir « faute de réponse » ; un rapport d'un collègue ou pour un remplaçant ; une reformulation IA du texte (le rapport n'est jamais envoyé au modèle — ce serait une nouvelle sortie au-delà de `pseudonym.js` : « Rien d'autre ne part ») ; une alerte à la GF (« Person A n'a pas écrit ») ; une comparaison entre personnes ; un compte d'actes visible par un autre que la personne.

**Marquage « vorgeschlagen »** : (a) avant reprise, état visuel + `data-anker="tagesbericht.vorschlag"` ; (b) après reprise, provenance par champ (`herkunft`, §4.3) : `vorschlag` puis `vorschlag_bearbeitet` dès la première frappe sur ce champ, `geplant_uebernommen` pour S1. La pastille se voit chez la personne ; chez la GF, voir Q1.

### 2.6 Hors ligne
- **Copie sur l'appareil** du brouillon de chaque jour non confirmé : `localStorage` (pas `sessionStorage` : le téléphone tue l'onglet), clé `tagesbericht:entwurf@konto:<id>:<datum>` sur le modèle `@konto` de `auftragRepository.js`, avec la **version lue**. Écrite à chaque frappe, et au `pagehide`/`visibilitychange=hidden` (corrige C1). Effacée dès que le serveur a rendu le Tag ; jamais plus de 7 jours ; effacée au changement de compte (`cacheIdentitaet`, `hooks.js:17-18`).
- **Pas de file en arrière-plan** (on garde `repository.js:13-14`). Tant que l'éditeur est ouvert, le retour du réseau (`online`) relance l'enregistrement auto, comme une frappe. App rouverte avec une copie non envoyée : bandeau « Ungespeicherter Entwurf vom 24.11. auf diesem Gerät » **[Jetzt speichern] [Verwerfen] [Als Datei sichern]** — la personne décide.
- **40001 avec copie locale** (corrige C3) : « Auf dem Server steht eine neuere Fassung » → deux colonnes « Diese Fassung (Gerät) » / « Server » par champ différent, **[Meine übernehmen]** (renvoie avec la version neuve, `korrekturen` garde l'autre au serveur) **[Server behalten]** **[Als Datei sichern]** (geste de `ausstandDatei.js`). Jamais de fusion automatique de textes.
- Les propositions hors ligne : S1 depuis le cache TanStack s'il couvre le jour ; S2/S3 « nicht gelesen (offline) ». Rien n'est calculé de mémoire.

---

## 3. Ce que voit chaque rôle

| Rôle | Voit | Ne voit jamais |
|---|---|---|
| **Personne de bureau** (`disposition`, profil principal) | mode Schnell, son panneau Vorschlag (S1-S3 sur SES données), la carte du soir Josan, sa dictée locale, ses copies hors ligne, les pastilles « aus Vorschlag » de ses champs | les actes d'un autre ; un compte Lohn d'un autre ; son propre S2 un jour Krank/Urlaub |
| **Remplaçant** (vertretung ce jour) | pour le bloc de la fonction remplacée : ses PROPRES actes reliés à ces tâches (S2), son propre dernier Geplant sur ces tâches s'il les avait déjà | le Geplant / les textes / le statut du titulaire (« Personne ne lit le rapport d'un collègue ») |
| **GF / Administrator** (`sonder.vollzugriff`) | les rapports tels qu'écrits ; la provenance par champ selon Q1 ; au référentiel, la correspondance « Verlauf-Bereich → Aufgabe » | le panneau Vorschlag d'une personne, ses comptes d'actes, un taux de « propositions reprises », un jour vide signalé par Josan |
| **Mitarbeiter** | rien (la vue n'existe pas pour lui ; `istHauptprofil` faux, `schalter.js:38-45`) | — |

---

## 4. Données et serveur

### 4.1 RPC neuve `tagesbericht_vorschlag_lesen(p_datum date)` (lot F2)
- SECURITY DEFINER, `search_path` fixé, grant `authenticated` ; refus 42501 si `tagesbericht:modul` ≠ « an » **ou** `tagesbericht:vorschlag` ≠ « an » ; 42501 si l'appelant n'est pas « buero » au sens du §8 du concept v6 (compte `disposition` actif) ; 22023 si `p_datum` > aujourd'hui (Berlin) ou < aujourd'hui − 7.
- **Aucun paramètre de profil** : toujours `auth.uid()`. `sonder.vollzugriff` n'ouvre rien ici (la GF ne peut pas lire le brouillon d'un autre).
- Si `tagesbericht_tage` du jour a un statut `urlaub|krank|frei` → rend `{ gesperrt: true }` sans lire `event_log`.
- Lecture : `public.event_log` où `quelle_key = 'verlauf'` et `akteur = auth.uid()` et `not demo` et `am ∈ [p_datum 00:00 Europe/Berlin ; +1 jour)` et domaine ∉ (`system`, `app`, `assistent`) et `aktion <> 'zugriff_verweigert'`. **Pas** la règle de `verlauf_seite` (domaines/refs) : le seul critère est l'auteur.
- Rend des **agrégats seulement** :
  ```
  { datum, gelesen: true,
    gruppen: [{ rolle, domaene, anzahl, aktionen: [{ aktion, anzahl }] (≤ 3, sauf rolle 'lohn'), thema_id|null }],
    lohn: { anzahl } | absent }
  ```
  `thema_id` résolu par `tagesbericht_signale` (`typ = 'verlauf_' || domaene`, `aktiv`) et seulement si la tâche est dans les fonctions de la personne ce jour-là (même règle que `tagesbericht_tag_schreiben`).
- **Branche Lohn** (`rolle = 'lohn'`, et tout domaine `lohn`) : retirée des `gruppen` dans tous les cas ; rendue comme `lohn.anzahl` **seulement** si la sous-clé `tagesbericht:vorschlag_lohn` = « an » (posée après le OUI M3). Pas d'action, pas de domaine, pas de montant, pas d'heure.
- Index : `event_log` a un BRIN sur `am` (`event_log.sql:37`) et l'index de lecture `event_log_verlauf_lese_idx` (h2) — à mesurer au banc ; un jour × une personne reste petit. Si besoin : index partiel `(akteur, am) where quelle_key='verlauf'` (décision du lot, pas de T5).
- **Rien n'est stocké** par la lecture ; l'appel lui-même n'est pas journalisé (lire son propre journal n'est pas un acte).
- Démo : `demo.js` simule la même forme (quelques actes inventés d'Anna).

### 4.2 Correspondance domaine → tâche
Pas de table neuve : `tagesbericht_signale` (migration `:162-169`), `typ = 'verlauf_<domaene>'`. Tenue par `tagesbericht_stamm_schreiben` (une op de plus, `signal_setzen`, à partager avec T2). La première RPC qui LIT cette table : la RPC 4.1 (ou celle de T2 si elle vient d'abord).

### 4.3 Provenance d'un champ
Colonne `tagesbericht_eintraege.herkunft jsonb not null default '{}'`, clés ∈ {`erledigt`,`geplant`,`zielbezug`}, valeurs ∈ {`vorschlag`, `vorschlag_bearbeitet`, `geplant_uebernommen`, `diktat`?} (check SQL). Envoyée par le client dans `p_tag.eintraege[].herkunft` ; le serveur la refuse (22023) hors liste et l'**efface** pour un champ devenu vide. `korrekturen` reste la mémoire des textes remplacés. Lot F2 (migration + inverse). Sans clé : le client n'envoie rien, la colonne reste `{}`.

### 4.4 Ce qui reste côté client
Mode Schnell, blocs S1/S3, copie hors ligne, `pagehide`, dictée locale, carte Josan : client seulement, aucune donnée neuve au serveur.

---

## 5. Clés et découpage en lots

Chaque clé : `read_from[...]`, absente = AUS = l'app d'hier au bit près ; retour par « aus » (UPDATE ||, jamais de retrait) ; fiche `docs/schalter/`.

| Lot | Clé | Contenu | Serveur | Banc (noms de cas) |
|---|---|---|---|---|
| **F1** | `tagesbericht:schnell` | mode Schnell (puces de statut, ligne d'heure, un champ par tâche), bloc S1 « Seit deinem letzten Bericht » [Erledigt/Noch offen/Entfällt], « Alles wie geplant » avec confirmation, copie hors ligne + `pagehide` + bandeau de reprise + 40001 à deux colonnes (C1-C3) | aucun | « jamais d'écrasement d'un champ rempli », « statut jamais posé sans tap », « heure jamais posée sans tap », « Erledigt d'hier jamais copié », « copie locale effacée après confirmation », « pas d'envoi sans écran ouvert », « 40001 garde la frappe » |
| **F2** | `tagesbericht:vorschlag` | RPC 4.1 (sans Lohn), correspondance 4.2, provenance 4.3, panneau « Aus dem Cockpit » | migration + inverse, banc PGlite | refus nommés : « autre profil impossible (pas de paramètre) », « GF ne lit pas le brouillon d'un autre », « jour Krank → gesperrt, event_log non lu », « J−8 → 22023 », « futur → 22023 », « Lohn absent sans sous-clé », « aucun ref/details rendu », « journal éteint → nicht gelesen » ; aller/retour/re-aller |
| **F2b** | `tagesbericht:vorschlag_lohn` | la branche `lohn.anzahl` | lue par la RPC (pas de migration si F2 l'a prévue) | « rien d'autre qu'un nombre », « AUS = clé lohn absente de la réponse » · **après OUI M3 écrit seulement** |
| **F3** | `tagesbericht:josan` (+ `smart.morgen_abend`, `josan.*` existantes) | carte du soir, question « Was habe ich heute gemacht? » avec Woher, « In den Tagesbericht » (ouvre en état proposé), source S3, « Morgen planen » | aucun | « Josan n'a aucune porte d'écriture Tagesbericht » (relevé d'import), « aucune cloche vers la GF » |
| **F4** | `tagesbericht:diktat` | micro par champ, local seulement, accord `tagesbericht:diktat` | aucun | « pas de micro sans processLocally », « pas de micro sans accord », « aucun son conservé » |

Ordre conseillé : F1 (gain immédiat, zéro risque serveur, corrige trois constats de Stufe A) → F2 → F3 → F4 ; F2b quand M3 dit oui. Relecture M3 à chaque lot.

---

## 6. Risques, et ce qui est soumis au OUI de M3

**Risques :**
- **Surveillance déguisée (principal).** Lire le Verlauf pour remplir un rapport change la finalité du journal (traçabilité → compte rendu d'activité). Garde-fous : soi seulement, à la demande, ≤ 7 jours, agrégats, rien stocké, rien vers la GF, jamais d'heures tirées du journal, jours Krank/Urlaub fermés. Reste une **décision humaine** : DSGVO art. 6(4) (compatibilité de finalité), § 26 BDSG, information à la première ouverture ; **Betriebsrat (§ 87 al. 1 n° 6 BetrVG) s'il existe** — dispositif technique apte au contrôle. → T8.
- **Rapport « robot ».** Si « Alles wie geplant » devient le geste quotidien, le rapport perd sa valeur. Contre-mesures : confirmation, jamais de copie d'Erledigt, provenance visible (Q1).
- **Fausse précision** : « 14 Änderungen » peut compter des corrections d'erreurs. Le texte dit « Änderungen im Cockpit », pas « Arbeit erledigt ».
- **Copie locale sur un appareil partagé** : clé par compte, effacée au changement d'identité, ≤ 7 jours ; à confirmer sur le poste de bureau partagé (T8).
- **Heure de l'appareil** (`am` borné mais venu du client, `audit_e4` `:2-22`) : un acte hors ligne peut tomber sur le jour où il a été fait, pas où il a été envoyé — c'est voulu.
- **Dictée** : la promesse « rien ne sort » repose sur `processLocally` du navigateur ; un navigateur qui mentirait sur ce drapeau est hors de portée de l'app → dit dans la fiche.

**Soumis au OUI M3 (écrit, au moment venu) :**
1. la branche **Lohn** (F2b) — un nombre d'actes, jamais un montant ni une heure de paie ;
2. la lecture d'`event_log` par une RPC Tagesbericht (nouvelle lectrice du journal, même si soi-seul) ;
3. la colonne `herkunft` et sa visibilité GF (Q1) ;
4. toute idée future d'IA sur le texte du rapport — **refusée dans F**, à rouvrir seulement par le propriétaire.

---

## 7. Liens avec les autres axes
- **T1 Team Dispo** : une réponse de la GF ne devient jamais un texte proposé dans le rapport ; « braucht GF » reste un geste de la personne.
- **T2 réserve KW** : partage `tagesbericht_signale` (un propriétaire par signal ; préfixe `verlauf_` pour T5) et l'op `signal_setzen` ; un point de la réserve repris dans *Geplant* suit les mêmes règles (proposé, un geste).
- **T3 fonctions vivantes** : le remplaçant ne reçoit jamais le Geplant du titulaire par F ; l'« Übergabe » est le seul canal (T3).
- **T4 objectifs** : *Zielbezug & Hindernisse* n'est jamais proposé à partir de chiffres (pas de « Ziel erreicht » machine) ; au plus « Hindernis besteht weiter » repris de soi.
- **T6 chaînes/apprentissage** : aucun apprentissage sur les textes ; `josan.lernen` reste limité aux familles de questions (`lernenRepository.js`).
- **T7 carte d'intégration** : F lit Verlauf (event_log), Josan (Auftragsbuch, morgenAbend), ne lit pas lohn/abwesenheit/zeitbefund (sauf F2b compte).
- **T8 serveur/DSGVO** : RPC 4.1 (soi seul, agrégats), finalité, Betriebsrat, copies locales, dictée locale, pas d'IA ; mesure d'index sur `event_log`.
- **T9 expérience par rôle** : mode Schnell = vue téléphone de la personne de bureau ; la GF ne voit pas de jauge de « propositions ».
- **T10 relecture Stufe A** : constats C1 (pagehide), C2 (hors ligne sans copie), C3 (40001 perd la frappe), C4 (18 champs au téléphone), C5 (hier hors période en vue KW). C1-C3 peuvent se corriger dès la Stufe A (sans clé F), au choix de M8.

---

## 8. Questions pour le propriétaire (≤ 5)
1. **La GF doit-elle voir qu'un texte vient d'une proposition** (pastille « aus Vorschlag » dans le lecteur), ou seulement la personne qui l'a écrit ?
2. **Le panneau « Aus dem Cockpit » (lecture du Verlauf) : activé par chaque personne elle-même** (« Vorschläge aus meinem Cockpit-Verlauf zeigen », éteint par défaut), ou allumé pour tous quand la clé est « an » ?
3. **Y a-t-il un Betriebsrat** à associer avant F2 (lecture du journal pour le rapport) ?
4. **Dictée : accepter de n'offrir le micro que sur les appareils qui reconnaissent localement** (donc pas partout), plutôt que d'envoyer l'audio au fournisseur du navigateur ?
5. **« Alles wie geplant » en un geste (avec confirmation) : le garder**, ou exiger un tap par tâche ?
