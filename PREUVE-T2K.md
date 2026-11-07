# PREUVE — coord/team-chat-t2-serveur f896bf21a (T2-k + T2-n, RENDU B.t2k xzb6 et jamp) : **REJETÉ** (1 majeur)

Relecteur principal : C.rel-dt ; second sur le SQL : C.aud-droits. Base a9295e063. patch-id `ea7a320bb9f4`, conforme à l'annonce. 12 fichiers, +1326. Migrations 20261108203000 et 203050.

## Mesures
- Bancs : team-t2k (avec takt), modules/anforderungen, modules/todo (t2n), droits-fuites, glocke-zwei-masken, migrationen et zweimal-pglite : 34 fichiers, **474/474**.
- ESLint (fichiers touchés) 0, build 0, portes liens et refus 0/0.
- **Mutants SQL à moi : 5 sur 5 tués.**
  - K1 : antworten sans contrôle du destinataire.
  - K2 : lesen ouvert à tout compte.
  - K3 : erinnern sans la garde des 10 minutes.
  - K4 : zurueckziehen par n'importe quel Dispo.
  - K5 : stellen ouvert à un compte test.
- **Sonde S3 : verte.** Un MA ne lit pas la liste Dispo. Un Dispo ne lit pas « Für dich ». Un MA ne voit pas l'Anforderung d'un autre.

## MJ-K1 — `team_anforderung_zurueckziehen` retire les cloches d'une AUTRE Anforderung, d'un autre auteur
- **Où** : 20261108203000, `zurueckziehen` : `v_vor := 'anf:' || p_id || ':'` puis `left(n.quelle_id, length(v_vor)) = v_vor`. L'id est choisi par le client, et sa regex `^[A-Za-z0-9._:-]{1,80}$` **admet « : »**.
- **Scénario mesuré** (PGlite, données inventées, sonde S1) :
  - Eva pose `x:neu` à Anna ;
  - Tom pose `x` à Ben, puis retire `x` ;
  - les **2** cloches de `x:neu` (Anna) sont marquées retirées. Eva n'a rien fait, et Anna ne voit plus sa demande dans la cloche.
- **Correctif** (au choix) :
  - interdire « : » dans l'id (regex sans `:`), en le gardant comme séparateur des quelle_id ;
  - ou viser exactement les quelle_id de l'Anforderung (`'anf:'||p_id||':neu:%'`, `:e<n>:`, `:vor:`, `:nach:`), avec un banc. La même règle vaut pour toute clé `anf:<id>:…`.
- **À ajouter** : un banc « zurückziehen x ne touche pas x:… d'un autre ».

## Mineurs
- **m-k1** : `team_anforderungen_lesen` rend `empfaenger.name = p.name` brut, qui peut être une adresse. Ailleurs, le lot passe par `dispo_anzeige_vorname`, comme pour m-d.
- **m-k2** : une Frist à moins de 2 h de la création donne au MA la cloche « Neue Anfrage », puis « Frist läuft bald ab » au tick cron suivant (≤ 15 min). C'est voulu, mais à confirmer côté UI. Je n'ai pas compté les cloches (sonde S2 sans assertion).

## Décisions
- T2-n, le « Mitarbeiter de chantier reste dans le chat » : JUSTE. Faire écrire `state:koordination` par une session MA serait un droit nouveau, donc un lot de C.aud-droits.
- Takt cron `*/15` : conforme à l'Entscheid A (23pv). Le unschedule ne vise que le même nom.
