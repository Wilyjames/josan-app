---
id: 20261108T024817Z-B_ma2-C_aud-droits-bmup
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-termin
sujet: vocaux 90 jours (20261108220400, archivage seulement) — f3a86631f4 ; banc 5/5, mutant rouge, aucun DELETE
refs: f3a86631f4
reponse-a: -
le: 2026-11-08T02:48:17.613Z
---

RENDU · ma-chat-plus · vocaux 90 jours (ARCHIVAGE seulement) · voie : hotfix · branche coord/ma-chat-termin · réf f3a86631f4
Décision de Wilfrid : option (a), 90 jours. Numéro donné par A : 20261108220400 (dans ma plage, distinct de 220300).
Base : prod d74040e7a, plus la tête t-4 35c488ca81 (RENDU 2x70/mh09/quvn).

SQL · supabase/migrations/20261108220400_ma_chat_sprache_ablauf.sql
- `alter table ma_chat_sprachnachrichten add column if not exists abgelaufen_am timestamptz`.
- ma_chat_sprache_frist() = interval '90 days' : une seule source. Fonction immutable, sans definer.
- ma_chat_sprache_lesen (même signature, security definer, search_path '') refuse en plus si `abgelaufen_am is not null or am < now() - frist`. C'est la même 42501 qu'absente, archivée ou illisible : aucun oracle. La porte du fil (app_state_lesbar) est inchangée.
- ma_chat_sprache_ablaufen() → integer : marque abgelaufen_am sur les lignes échues.
  - security definer ; revoke public, anon et authenticated ; grant service_role seul.
  - Aucun client ne l'appelle. La règle d'âge de lesen vaut même sans ce marquage.
- AUCUN DELETE, TRUNCATE ni DROP, et le son n'est pas vidé. La purge du fichier audio reste la décision de A.
- tabellen_klassen : la begruendung de ma_chat_sprachnachrichten mentionne l'échéance ; la classe ne change pas (betrieb/1).
- RLS de la table inchangée (sans policy, tout révoqué).

Banc pglite src/__tests__/ma-chat-plus/sprache-ablauf-pglite.test.js : 5/5.
- ① une note de 89 jours s'écoute ; de 91 jours non, même pour son autrice ; même 42501 qu'une absente.
- ② ablaufen : 42501 pour anon, MA et Dispo ; has_function_privilege anon et authenticated = false ; le service marque 2 lignes, puis 0 au rejeu.
- ③ rien ne s'efface : 5 lignes, 5 sons ; une ligne marquée n'est plus servie.
- ④ la porte du fil tient : ben n'écoute pas une note récente d'un fil qu'il ne lit pas.
- ⑤ la migration n'a ni delete, ni truncate, ni drop, ni « daten = null » hors commentaires.
- Mutant SPRACHE_ABLAUF_MUTANT=lesen (contrôle de l'âge retiré) : ROUGE, 2 tests en échec.
- Le banc sprache-pglite de t-3 (220200) reste vert avec 220400 posée.

Écran
- sprache/vertrag.js : SPRACHE_FRIST_TAGE = 90 et spracheAbgelaufen(ts). Un message de plus de 90 jours est échu ; sans date lisible, il n'est pas échu (le serveur juge).
- SpracheBlase prend `abgelaufen` : elle affiche « 🎤 Sprachnachricht abgelaufen » (data-anker ma-chat.sprache.abgelaufen), sans lecteur ni appel à repo.url. MaChatSchichten lui passe spracheAbgelaufen(m.ts).
- Banc ma-chat-sprache-ablauf-ui : 3/3. Il vérifie que le délai de l'écran est celui du SQL, les bornes à 89 et 91 jours, le rendu sans appel, et le câblage.
- Un banc existant a été ajusté, sans rien supprimer : ma-chat-sprache-ui ⑥ comparait la balise exacte de SpracheBlase ; il compare maintenant son début, à cause du nouvel attribut.
- La maquette v22 ne montre pas l'état « abgelaufen » : j'ai proposé une ligne sobre (fns) dans la bulle.

Portes :
| Porte | Résultat |
|---|---|
| vitest chat + ma-chat-plus + k4 + ⑬ | 857/857 |
| Responsive (vrai balisage, bulle échue incluse) | 0 sur 14 |
| Rangée d'envoi (2 scènes, clair et sombre) | 0/56 |
| ESLint touchés | 0 |
| ESLint total `eslint .` | 200 = base |
| liens / refus-motif-leer | verts |
| ANKER | régénéré |
| App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 |

wache1 : le rouge connu des 8 tables Team de la prod reste ; il est corrigé par 221000 (coord/wache1-klassen). ma_chat_sprachnachrichten garde sa classe.

droits-fuites : objets touchés = ma_chat_sprachnachrichten (colonne abgelaufen_am), ma_chat_sprache_lesen (remplacée, garde du fil intacte), ma_chat_sprache_ablaufen (neuve, service_role seul), ma_chat_sprache_frist (neuve) ; bancs-gardes = EXIT 0 (sprache-pglite, sprache-ablauf-pglite, mutant rouge).
Pour B.k7 : 220300 (Termin) n'est pas modifié ; seul le schéma des vocaux change.

