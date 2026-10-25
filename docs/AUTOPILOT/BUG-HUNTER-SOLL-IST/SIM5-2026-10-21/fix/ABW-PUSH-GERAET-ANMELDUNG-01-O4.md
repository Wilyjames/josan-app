# ABW-PUSH-GERAET-ANMELDUNG-01 — « accepter doit suffire » : l'essai part à l'instant, et il dit ce qu'il a fait

**O4 · 23.10.2026 · branche `sim5/korrektur-o4` · famille push A19, maillon 4 et dernier**

**Migration : `supabase/migrations/20261022224000_sim5_push_probe_geht_sofort.sql`
— ÉCRITE, JAMAIS APPLIQUÉE.** Aucun droit touché : pas un `grant`, pas un
`revoke`, pas une policy, pas un rôle. La fonction garde sa signature, sa
volatilité, son `security definer` et son `search_path` ; son corps est
**dérivé de sa source**.

---

## 1. Le cahier, point par point — et ce que la mesure a trouvé de chacun

| ce qui est demandé | verdict |
|---|---|
| l'appareil s'enregistre côté serveur sous le compte | **tenu** (§2) |
| un envoi d'essai **part aussitôt** et arrive | ✗ **il ne partait pas** (§3) |
| l'écran le dit en cinq langues | **tenu** pour ce que la carte dit (§2) |
| un refus / blocage Chrome-APK nommé **avec le geste** | ✗ **pas pour les notifications** (§5) |
| un appareil muet marqué sans bloquer les autres | **tenu** (§2) |

Trois des cinq étaient déjà tenus. **Je les compte comme tenus plutôt que de
les refacturer** : un lot qui réclame le mérite de ce qui marchait déjà ne se
relit pas.

## 2. Ce qui était déjà tenu, et comment je l'ai vérifié

**L'inscription.** `push_geraet_eintragen` nomme ses **cinq** issues
(`aktiv`, `eingetragen`, `uebernommen`, `frei`, `abgelehnt`) et ses **quatre**
refus durs portent un code SQL (`28000` non connecté, `42501` profil inactif,
`22023` service push inconnu, `22023` clés invalides). **Et accepter suffit** :
`subscribeToPush` demande la permission, nomme un refus du navigateur
(`grund: "verweigert"`), puis appelle `savePushSubscription`, qui pose
`einwilligung: true`. **Il n'y a pas de second geste à trouver.** Clause ⑦.

**L'appareil muet.** Déjà tenu par le Worker, et bien : `push-dispatch/index.ts`
classe **chaque** abonnement séparément (`ok` / `tot` / `abgelehnt` / `rest`,
l.241), supprime les morts (l.259), marque les refusés (l.264), **lève** la
marque de ceux qui ont reçu (l.268), et `for (const id of servies)
refusees.delete(id)` protège un appareil servi ailleurs. Un mort n'emporte pas
ses voisins. Clause ⑧.

**Les cinq langues.** Les **huit** phrases de `PushOptIn.jsx` sont traduites
dans les cinq langues (`fr`, `en`, `tr`, `pl`, `ro`). Mesuré sur
`i18n.auto.js`, pas supposé. Clause ⑨.

## 3. Le défaut : l'essai ne partait pas — et l'exemption pour le faire partir existait déjà

`push_probe_anfordern` **insérait une ligne et rendait `ok: true`**. La
livraison attendait le prochain tic de pg_cron.

Or la carte **promet un chiffre** à l'écran :

- `PushOptIn.jsx:63` — « Testbenachrichtigung angefordert — **sie kommt in
  spätestens einer Minute.** »
- `PushOptIn.jsx:77` — « du wirst **sofort** informiert »

et le staging mesurait des passes de **6 à 87 s** avec **34 « job startup
timeout »** (commit `ade37d826`). **La promesse était plus précise que la
chaîne.**

Et c'est le bouton dont la carte dit elle-même, dans son en-tête, qu'il est
« **la preuve que la personne peut se donner elle-même** ». Une preuve qui met
une minute et demie n'en est pas une : la personne conclut que le push ne
marche pas, et s'en va. C'est exactement l'inscription qui échoue — sans
qu'aucune ligne ne soit en défaut.

### ⚠ L'exemption était écrite, personne ne l'avait branchée

`push_uhr_ticken(p_probe := true)` saute **trois** gardes :

| garde | ligne | écrite par |
|---|---|---|
| « horloge éteinte » | `20260925090000`:l.40 (`if not u.aktiv and not p_probe`) | la maison |
| la garde des 55 secondes | `20260925090000`:l.79 | la maison |
| le verrou consultatif anti-chevauchement | `20261022221000` (maillon 1) | moi |

Ce paramètre a été écrit **pour exactement ce bouton**. Le bouton ne l'appelait
pas. Clause ①.

## 4. Le correctif

```sql
  begin
    v_tic := public.push_uhr_ticken(true);
  exception when others then
    v_tic := 'fehler: ' || left(coalesce(sqlerrm, 'unbekannt'), 120);
  end;

  return jsonb_build_object('ok', true, 'id', v_id, 'tic', v_tic);
```

Trois choix, et leur raison :

1. **`push_uhr_ticken(true)`** : l'essai sort **dans le même appel**. Mesuré —
   `net.aufrufe` prend une ligne, vers l'adresse de la chaîne, là où il n'en
   prenait **aucune**. Clause ②.
2. **Un bloc à exception** : le tic sort de la base, donc il peut échouer. Un
   bloc `begin … exception` ouvre une sous-transaction : seul l'appel est
   annulé, **l'insert demeure**. Sans cela, un essai raté ferait disparaître
   l'essai lui-même, et le prochain tic du cron n'aurait plus rien à livrer.
   Clause ⑥ le prouve en rendant la passerelle muette.
3. **`tic` dans le retour** : `ok: true` voulait dire « **en file** », pas
   « parti » — la même tromperie que le `geschrieben` du maillon 3. `tic` porte
   le verdict (`gesendet`, `aus`, `url_fehlt`, `laeuft`, …) ou le motif de
   l'échec. `ok` et `id` gardent leur nom et leur sens : un champ s'ajoute,
   **aucun lecteur existant ne change**.

**La cadence reste tenue** par la garde `zu_oft` déjà en place : un essai par
minute et par compte, donc ce chemin **ne peut pas marteler** le répartiteur —
et un refus `zu_oft` ne sort pas du tout. Clause ④.

## 5. `BLANC-O4-PUSH-05` — le geste pour lever un blocage, que je ne peux pas livrer

**La maison sait le faire.** Pour la caméra et le micro, elle a — traduit en
cinq langues et sur **trois plateformes** — le motif avec son chemin
(`src/modules/material/kamera.js:28-31`, `AssistentFrage.jsx:78`) :

- **bureau** : « links in der Adressleiste auf das Symbol vor der Adresse
  klicken … und die Seite neu laden » ;
- **Android/Chrome** : « Chrome öffnen, ⋮ → Einstellungen →
  Website-Einstellungen → … → Zulassen. Hat Chrome selbst keinen Zugriff:
  Android-Einstellungen → Apps → Chrome → Berechtigungen → … » ;
- **iOS** : « iPhone-Einstellungen → Safari → … → Erlauben, dann die App neu
  öffnen ».

**La carte push n'a qu'une ligne, sans plateforme ni chemin** : « Vom Browser
blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben. »
Clause ⑩ fige l'écart.

### Pourquoi je ne le livre pas, et ce n'est pas de la prudence de façade

`tt()` retombe sur la **chaîne allemande** quand une clé n'est pas traduite.
Écrire ces trois phrases sans leurs traductions mettrait donc de l'allemand
sur un écran turc, polonais ou roumain — exactement contre « l'écran le dit en
cinq langues ». Et le générateur de la maison,
`scripts/complete-i18n.cjs`, **appelle `translate.googleapis.com`** : il
enverrait les textes de la maison à un service externe. **Ce n'est pas à moi
d'en décider**, et inventer moi-même du turc ou du roumain serait pire — un
geste mal traduit envoie quelqu'un sur la mauvaise piste.

### Les textes prêts, sur le modèle exact de la caméra

À poser dans `src/modules/notifications/push.js` (mon périmètre), puis à faire
traduire par le générateur de la maison :

```js
/** Une phrase par plateforme, sur le modèle de KAMERA_TEXT (kamera.js).
 *  L'écran les passe par tt(). */
export const PUSH_TEXT = Object.freeze({
  verweigert: "Benachrichtigungen sind für diese Seite blockiert. Freigeben: links in der Adressleiste auf das Symbol vor der Adresse klicken, Benachrichtigungen auf Zulassen stellen und die Seite neu laden.",
  verweigert_android: "Benachrichtigungen sind für josan-cockpit.de blockiert. Freigeben: Chrome öffnen, ⋮ → Einstellungen → Website-Einstellungen → Benachrichtigungen → josan-cockpit.de → Zulassen. Hat Chrome selbst keinen Zugriff: Android-Einstellungen → Apps → Chrome → Benachrichtigungen.",
  verweigert_ios: "Benachrichtigungen sind blockiert. Freigeben: iPhone-Einstellungen → Safari → Benachrichtigungen → Erlauben, dann die App neu öffnen. Die App muss dafür zum Startbildschirm hinzugefügt sein.",
  server_abgelehnt: "Der Push-Dienst hat dieses Gerät abgelehnt. Freigeben: die Seite neu laden und erneut aktivieren; hilft das nicht, in den Browser-Einstellungen die Website-Daten für josan-cockpit.de löschen und die Benachrichtigungen neu erlauben.",
  server_leer: "Der Server hat auf die Anmeldung dieses Geräts nicht geantwortet. Bitte die Seite neu laden und erneut aktivieren.",
});

/** Le motif d'un échec d'activation, en clé de PUSH_TEXT. `plattform` vient
 *  de `plattformVon` ; sans elle, le texte de l'ordinateur. */
export function pushGrund(grund, plattform = null) {
  if (grund === "verweigert")
    return plattform === "android" ? "verweigert_android"
         : plattform === "ios" ? "verweigert_ios" : "verweigert";
  if (grund === "server_abgelehnt" || grund === "server_leer") return grund;
  return null;   // l'écran garde son repli
}
```

`server_abgelehnt` et `server_leer` **sont atteignables aujourd'hui** :
`subscribeToPush` rend `"server_" + zustand`, et `HINWEIS` ne les connaît pas —
la carte affiche donc « Aktivierung fehlgeschlagen », **sans raison ni geste**,
alors que le serveur documente le remède (« l'appareil se réabonne à son
prochain chargement »).

## 6. Le banc

`src/__tests__/sim5-abw-push-geraet-anmeldung-pglite.test.js` — **10 clauses,
10 vertes.**

**Migration écartée : 2 rouges / 8 vertes.** Les deux rouges sont exactement ②
(l'essai sort dans le même appel) et ⑥ (la ligne survit à un tic en échec) —
les deux seules choses que ce correctif change. Les huit autres énoncent ce qui
était déjà vrai, et elles ne doivent donc pas bouger : c'est le résultat
attendu, pas une faiblesse.

Journaux : `evidence/ABW-PUSH-GERAET-ANMELDUNG/{rouge.txt,vert.txt}`.

## 7. Voisinage

Tout joué **avec la serrure du réseau** armée (posée au commit `eb6c34055`) :

- **19 bancs PGlite : tous verts** — dont `push-kette-uhr-pglite` **31/31**, le
  banc maison de la chaîne push, qui exerce la fonction redéfinie ;
- `src/modules/notifications` : **439/439** sur 37 fichiers ;
- sentinelle de la serrure : **5/5** ;
- `npx eslint` : **0** ;
- Gate Sweep : **673 portes / 4206 verts / 0 rouge / 3197 ohne / 69 ohneTor** —
  inchangé.

## 8. Ce qui vaudra preuve

Rien n'est appliqué. Au staging, après application :

1. appuyer sur « Testbenachrichtigung senden » et relever le délai **réel**
   entre l'appui et l'arrivée sur l'appareil — il doit être celui du
   répartiteur, pas celui du cron ;
2. le retour doit porter `tic`, et sa valeur doit être lisible dans le journal
   de l'essai ;
3. couper la passerelle et vérifier que la ligne de l'essai **survit** et que
   `tic` porte `fehler: …` ;
4. et la promesse de l'écran doit être rendue vraie **ou corrigée** :
   « spätestens einer Minute » n'a plus de raison d'être si l'essai part à
   l'instant — mais le changer demande les cinq langues (§5).
