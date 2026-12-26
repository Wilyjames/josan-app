# team:wily_aus_chat_1225 — « Wily damit beauftragen » dans un chat (ZWILLING-SMART-4, 25.12.2026)

**Clé** : `read_from["team:wily_aus_chat_1225"] = "an"`, avec `josan:wily_plattform_1224` = "an" (la fenêtre « Wily »). Aucune migration ; avec `20261226010700` (`sakra_kanal_zahl`), le Sakra-Kanal dit aussi à combien de personnes le texte part.
Modules : `src/modules/wilyChat1225/` ; quelques mots dans `KommTeam.jsx`, `Lade.jsx`, `JosanTiroir.jsx`, `wirt1224.js`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'entrée du menu n'existe plus, rien d'autre ne change. Rien n'est gardé, ni sur l'appareil ni au serveur.

## Ce qui change, clé allumée

1. Kommunikation › Team, dans le menu d'un message reçu (collègue, groupe, Ganzes Team, Alle) : « Wily damit beauftragen ». Sous le message d'un Mitarbeiter, le même geste est un bouton à côté de « Antworten ». La fenêtre « Wily » s'ouvre à côté du chat, au téléphone par-dessus.
2. Wily lit le message comme on le lui dirait soi-même : « ich brauche am Montag ein Auto » de Linus devient « Linus Tannreich braucht am Montag ein Auto ». « morgen » compte depuis le jour du message. Un Mitarbeiter qui demande sans « ich » (« Wo ist der Treffpunkt? », « Wann ist morgen Beginn? », « Welches Auto? », « Wo ist das Hotel? ») demande pour lui : Wily lit la question pour cette personne. « ihm » et « dort » viennent des messages d'avant, seulement s'il n'y a qu'un nom possible, et c'est montré.
3. La carte est celle de Wily : mêmes portes, mêmes droits, le même « Ja ».
4. Après le « Ja », ou après une réponse : « In den Chat schreiben? ». Le texte se change ; il part par l'envoi ordinaire de ce chat, sous le nom de la personne, après un deuxième « Ja ».

## Dans l'app Mitarbeiter

Même clé, avec `team:wily_faden_1224` = « an » (le chat « Frag Wily »). Un toucher sur un message reçu montre le bouton : chat de la Disposition, chats de Baustelle et privés, groupes. La question s'ouvre dans « Frag Wily » ; « Zurück » ramène au chat d'où elle vient.
« Wann arbeitest du morgen? » devient « Wann arbeite ich morgen? », et la réponse part sous le nom de la personne avec « ich ». Là où le « du » ne se tourne pas sûrement, aucun texte n'est proposé. Dans « Alle Mitarbeiter » et dans le Sakra-Kanal (là où la personne peut écrire), Wily propose le texte sans nommer personne d'autre ; avant le « Ja », il est écrit à combien de personnes il part, et le bouton le redit (« Ja, an 42 Personen schreiben »). Un nombre inconnu n'est jamais inventé : « alle in diesem Chat ». Là où elle ne fait que lire (groupe créé à la main), Wily répond pour elle seule et dit pourquoi il ne propose rien.
« Ich » dans le message d'une collègue, c'est elle : « Ich komme später » d'Alba ne devient jamais mon retard. « Sag dem Büro, dass ich später komme » part avec le nom d'Alba ; le reste se propose seulement comme un mot transmis au Büro. Krankheit et argent : rien, chacun le dit dans sa propre app.
Le texte dicté (« ja hallo ich wollte mal fragen … », « äh fünf warnwesten ») est lu sans ses mots de remplissage. Une Sprachnachricht enregistrée n'a pas de texte dans l'app : le bouton n'y apparaît pas.

## Phrases de bureau

Un message est un souhait, pas un ordre : « Kann jemand den Urlaub von … genehmigen? », « Wir müssen für … planen », « Bei Auto … ist der Reifen kaputt » deviennent l'ordre que Wily connaît déjà ; la carte montre ce qu'il a compris. Ce qui n'est pas sûr reste tel quel.
Une carte dont le « Ja » n'a fait qu'ouvrir un écran ne propose pas « Erledigt » pour le chat.
Un Ersatz demandé à Wily attend que les confirmations de la semaine soient lues : sinon le plan ne posait pas la question « Bestätigte Schicht ändern? » et ne prévenait personne. Confirmations illisibles : rien n'est inscrit, et la carte le dit. Tant que la question du plan est ouverte, la carte attend la réponse. Cette attente vaut pour tout Ersatz donné à Wily, sans dépendre de cette clé.
Au téléphone, la fenêtre s'écarte devant le plan ; rouverte, « In den Chat schreiben? » est encore là. Un geste repris dans le plan par « ↶ Rückgängig » n'est plus proposé comme « Erledigt ».
La première question venue d'un chat attend que Wily ait fini de lire (au plus six secondes) : posée trop tôt, elle recevait un morceau de manuel.

## Un Mitarbeiter écrit au bureau, à deux (26.12.2026)

« Ich » est lui. « Ich bin krank und kann am Montag nicht kommen » prépare sa Krankmeldung pour ce jour ; « Kann ich vom … bis … Urlaub haben? » la carte Urlaub ; « Ich möchte am Mittwoch mit … tauschen » l'échange des Schichten, plus celui des voitures ; « Uns fehlen noch 2 Warnwesten in … » une tâche à la Materialwirtschaft avec le nombre et le lieu ; « Ich ziehe am … ins Haus … » la réservation.
« Die Adresse für Montag », « mein Ansprechpartner am Montag » : Wily regarde d'abord dans le plan où il est ; deux Baustellen ce jour-là ou semaine non lue : il ne devine pas.
« Ich kann am Mittwoch arbeiten » : rien n'est planifié ; deux boutons, voir les places libres ou l'inscrire, et la carte demande encore.
Un enfant malade n'est pas une Krankmeldung à son nom, et le rendez-vous chez l'Arzt n'est pas répété : « … kann am … nicht arbeiten ».
La réponse proposée lui parle toujours : « Ja, du bist eingeteilt ».

Dans le chat d'une Baustelle et dans le Postfach d'une Abteilung (26.12.), le bouton « Wily damit beauftragen » est sous le message. « Hier » et une question sans lieu veulent dire cette Baustelle : « Wer kommt am Montag alles? », « Hier fehlen noch 4 Warnwesten » (tâche à la Materialwirtschaft), « Die Absperrung ist kaputt » (Abweichung).
Le bureau y voit les Baustellen de la semaine ouverte dans le Wochenplan, comme avant.

## Ce qui ne part jamais tout seul

Rien n'est écrit dans un chat sans ce deuxième « Ja ». D'un ordre, le texte proposé dit seulement qu'il est fait et cite le message ; ce que la carte sait de plus reste chez la personne. Lohn, Gesundheit et Personalsachen : Wily ne propose jamais de les écrire.
Là où un Mitarbeiter lit (son fil, « Alle Mitarbeiter », le Sakra-Kanal, un groupe créé à la main dont un membre n'est pas de la Disposition ; liste des membres pas encore lue : pareil), ce qui nomme une autre personne est retiré du texte proposé ; s'il ne reste rien, Wily le dit et ne propose rien.
Dans le fil d'un Mitarbeiter, la réponse lui parle : « Du bist am Montag in … ». Si un collègue conduit, l'heure et le Treffpunkt sont proposés, « mit jemandem aus dem Team », sans son nom.
Ce que Wily n'a pas pu lire ou comprendre n'est jamais proposé comme réponse.
Sans la fenêtre « Wily » (profil sans Wily), en Nur-Ansicht, sur ses propres messages, un son, un sondage ou un rendez-vous : pas d'entrée.

## Essais

`src/__tests__/wily-chat-1225/` ; dans l’app construite : `scripts/wily-chat-1225/spielen.mjs` (bureau et téléphone), `scripts/wily-chat-1225/telefon.mjs` (app Mitarbeiter), `scripts/wily-chat-1225/gruppe.mjs` (groupes créés à la main, bureau et app), `scripts/wily-chat-1225/sakra.mjs` (Sakra-Kanal, bureau et app), `scripts/wily-chat-1225/dreissig.mjs` (trente phrases de bureau, avec Ja et retour), `scripts/wily-chat-1225/dreissig-app.mjs` (trente phrases dans l'app ; `--saetze dreissig-sakra` : trente autres d'un Sakra ; `--saetze dreissig-direkt` au bureau : trente messages d'un Mitarbeiter à deux ; `--saetze dreissig-kanal` : quinze du Sakra-Kanal, quinze du chat d'une Baustelle).
