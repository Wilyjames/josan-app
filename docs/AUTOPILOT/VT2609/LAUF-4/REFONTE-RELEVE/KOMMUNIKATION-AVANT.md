# Relevé AVANT — domaine KOMMUNIKATION (révision 40211a70b)

Référence avant la refonte de l'interface (canvas v32) : vérifier qu'aucune ancre du domaine Kommunikation (Chat, Kanal, Schwarzes Brett/Aushänge, Glocke/Benachrichtigungen côté module, Wörterbuch) n'est retirée ni renommée, et que les recettes d'écran rejouent ensuite. Relevé fait uniquement par `git show`/`git archive 40211a70b` ; le JSON compagnon `KOMMUNIKATION-AVANT.json` porte le détail (ligne, élément, garde, attributs, instances).

## Comptes

- Sites d'ancre relevés : **72** (70 noms distincts ; 16 dynamiques à gabarit ; 3 dérivés de ModulKopf/ModulBereiche)
- Par art : data-anker 65, abgeleitet 3, data-testid 2, prop:anker 2
- Recettes d'écran du domaine (`scripts/v10/lauf4/ecran/rezepte/*.json`) : **18**, toutes `alleVorhanden: true` ; dont **5** sans aucune ancre (CSS/texte seuls)
- Lectures du Drehbuch du domaine : **1502** sur 13622 au total (28 ancres distinctes) ; 1434 visent une ancre présente ; 569 une ancre relevée ici (`glocke`, 850 lectures, n'est présente que par la résolution LAUF 3 → `schale-glocke`)
- Ancres citées mais absentes à 40211a70b : **11** (103 citations)

## Périmètre

**module** : src/modules/chat/** (hors __tests__) ; src/modules/anschlaege/** (hors __tests__) ; src/modules/notifications/** (hors __tests__) ; src/modules/mitteilungen/** (Mitteilungen-Zentrale = écran msgs où vivent chat et Brett) ; src/modules/smart/components/WoerterbuchSchirm.jsx + woerterbuchRepository.js + woerterbuch.css.txt ; Kanal : src/modules/ln/kanal.js, kanalRepository.js, components/SakraKanal.jsx + LnManagementView.jsx:1407-1410 (aucun src/modules/kanal à 40211a70b)

**app** : src/legacy/App.jsx 5810-5823 (view msgs : MitteilungenZentrale, DispoPosteingang, MsgsView) ; src/legacy/App.jsx 6007 (view assistent : WoerterbuchSchirm, admin) ; src/legacy/App.jsx MsgsView 13650-13847 (0 data-anker) ; src/legacy/App.jsx MaChat 21385-21466 (0 data-anker ; monte MaAnschlaege + MaChatSchichten) ; src/legacy/App.jsx 18035-18037 KontoView / 21852-21854 MaProfil (Sec BENACHRICHTIGUNGEN autour de PushOptIn)

**schirme** : msgs ; ma-tab:chat (= ma:chat, ma/chat) ; glocke (en-tête Dispo et MA, panneau) ; assistent (Wörterbuch) ; ln › Sakra-Kanal ; konto / ma-tab:profil › Benachrichtigungen ; lage / ma-tab:heute (PushEinladung) ; sakra-mappe (Aushänge)

**Hors périmètre** : src/modules/dispoteam/** (chat d équipe Dispo : relevé DISPO et COQUE) ; src/modules/kraftstoff/components/TransaktionsChat.jsx (relevé FUHRPARK) ; src/components/SakraMappe.jsx sakra-mappe-chat* (fiche MA, monte MappeAushaenge relevé ici) ; App.jsx tabbar MA ma-tab-chat et Glocken-Montage 5560/5580/19833 (COQUE) ; menu KOMMUNIKATION wa/unbest/durchfuehrung/antr/abwesenheiten (autres domaines)

**Chevauchements** : NotificationBell/NotificationCenter : aussi dans COQUE-AVANT (10 ancres) ; relevées ici en entier car module notifications ; SakraKanal / sakra-kanal : aussi dans LN-AVANT (teamleiter-sakra-kanal, lnb-sakra-kanal)

**Règles** — existence : présente à 40211a70b = nom relevé dans le périmètre (y compris abgeleitet ModulKopf/ModulBereiche et instances connues des gabarits), ou nom relevé par scripts/v10/lauf4/code-anker.mjs#codeAnker() exécuté sur un git archive de 40211a70b:src (3345 noms), ou gabarit dynamique (template literal, préfixe ≥4) de src, ou préfixe de concaténation relevé par codeAnker (`…-`/`….`), ou résolution ANKER-RESOLUTION-LAUF3.json ; un nom cité avec ${eingabe…} est présent si son préfixe littéral (≥3) prolonge une ancre/gabarit. Domaine : lecture/recette du domaine = ancre relevée dans le périmètre (nom ou gabarit), OU schirm dont la tête est glocke/Glocke/cloche/msgs/ma:chat/ma-tab:chat/ma/chat, OU nom qui dit glocke|cloche|chat|brett|aushang|anschl|kanal|woerterbuch|push|mitteilungen|msgs|posteingang|postfach. ; recette aussi si son tor est chat/anschlaege/notifications/kanal/woerterbuchRepository. Garde : garde de rendu calculée par AST (@babel/parser) : &&, ||, ?:, if/return anticipé en tête de fonction, case, .map ; heuristique, à relire au fichier:ligne.

### Fichiers

| Fichier | Écran | Ancres |
|---|---|---|
| `src/modules/anschlaege/autorAnzeige.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/anschlaege/components/AushangWarnung.jsx` | plan (PlanEdit, App.jsx:9957) | 0 |
| `src/modules/anschlaege/components/MaAnschlaege.jsx` | ma-tab:chat (MaChat, bandeau Schwarzes Brett) | 1 |
| `src/modules/anschlaege/components/MappeAushaenge.jsx` | ma-tab:heute/profil › sakra-mappe (SakraMappe, Aushänge) | 5 |
| `src/modules/anschlaege/components/SchwarzesBrett.jsx` | msgs (MsgsView › Schwarzes Brett) | 1 |
| `src/modules/anschlaege/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/anschlaege/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/anschlaege/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/anschlaege/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/components/ChatAnhang.jsx` | msgs / ma-tab:chat (pièce jointe d une bulle ; aussi DispoTeamPanel) | 0 |
| `src/modules/chat/components/DispoChatFaeden.jsx` | msgs (DispoFaden, monté par DispoPosteingang et MitteilungenZentrale ; défaut DispoChatFaeden non monté) | 1 |
| `src/modules/chat/components/DispoPosteingang.jsx` | msgs (Posteingang der Mitarbeiter) | 6 |
| `src/modules/chat/components/MaChatSchichten.jsx` | ma-tab:chat (MaChat › MaChatSchichten : fils Schicht/Abteilung) | 12 |
| `src/modules/chat/eigeneVorab.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/fadenNetz.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/faktFaden.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/privatEmpfaenger.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/pultAntwort.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/chat/teamRufnamen.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/mitteilungen/bereichSignal.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/mitteilungen/chatListe.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/mitteilungen/components/MitteilungenChatTeile.jsx` | msgs (MaTon, ChatLeer importés par App.jsx) | 0 |
| `src/modules/mitteilungen/components/MitteilungenZentrale.jsx` | msgs (Mitteilungen-Zentrale) | 10 |
| `src/modules/mitteilungen/warteschlange.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/absender.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/alter.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/ankunft.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/aufraeumen.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/components/NotificationBell.jsx` | glocke (en-tête Dispo App.jsx:5580 et MA App.jsx:19833) | 4 |
| `src/modules/notifications/components/NotificationCenter.jsx` | glocke › panneau (schale-glocke-panel) | 8 |
| `src/modules/notifications/components/NotifyAbweisung.jsx` | glocke (montée dans l en-tête Dispo, App.jsx:5560) | 0 |
| `src/modules/notifications/components/PushEinladung.jsx` | lage / ma-tab:heute (Lage, LageMitarbeiter) | 4 |
| `src/modules/notifications/components/PushOptIn.jsx` | konto (KontoView) / ma-tab:profil (MaProfil) › BENACHRICHTIGUNGEN | 2 |
| `src/modules/notifications/ereignisse.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/glockeZeilen.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/hooks.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/index.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/iosInstallation.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/lesemarkierungOffen.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/logic.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/maMeldung.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/maZiel.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/notfallSakra.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/notifyForm.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/postfach.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/push.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/repository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/stichtag.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/uhrzeitGlocke.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/waechterTor.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/waechterUhr.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/notifications/zielAdresseNotif.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/smart/components/WoerterbuchSchirm.jsx` | assistent (admin, App.jsx:6007) | 12 |
| `src/modules/smart/woerterbuchRepository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/smart/woerterbuch.css.txt` | feuille de style (texte) | 0 |
| `src/modules/ln/kanal.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/ln/kanalRepository.js` | logique (.js, aucun rendu) | 0 |
| `src/modules/ln/components/SakraKanal.jsx` | ln › Sakra-Kanal (LnManagementView seg kanal ; SakraLnBereich) | 0 |
| `src/legacy/App.jsx` | 5810-5823 msgs (Montage Dispo : MitteilungenZentrale, DispoPosteingang, MsgsView) ; 6007-6007 assistent (Montage WoerterbuchSchirm) ; 13650-13847 msgs (MsgsView : chat de chantier + Schwarzes Brett) ; 18035-18037 konto › BENACHRICHTIGUNGEN (PushOptIn) ; 21385-21466 ma-tab:chat (MaChat) ; 21852-21854 ma-tab:profil › BENACHRICHTIGUNGEN (PushOptIn) | 4 |
| `src/modules/ln/components/LnManagementView.jsx` | 1407-1410 ln › Sakra-Kanal (seg kanal) | 2 |

## Ancres par écran

### ma-tab:chat (MaChat, bandeau Schwarzes Brett)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `mitarbeiter-schwarzes-brett` | modules/anschlaege/components/MaAnschlaege.jsx:83 | MaAnschlaege | data-anker | <div className={"ma-an-item" + (gelesen ? "" : " ungelesen")}> <div className="ma-an-titel">{a.titel}</div> <div className="ma-an-text">{a.tex… | !(an.liste.length === 0) ∧ je Element von an.liste | data-id={a.id} |

### ma-tab:heute/profil › sakra-mappe (SakraMappe, Aushänge)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `sakra-mappe-aushaenge` | modules/anschlaege/components/MappeAushaenge.jsx:33 | MappeAushaengeListe | data-anker | <section className="sm-zu card"> <h3 className="sm-zu-t">{tt("Aushänge zu bestätigen")} <span className="sm-chip… | !(!Array.isArray(offen) \|\| !offen.length) |  |
| `sakra-mappe-aushaenge-anzahl` | modules/anschlaege/components/MappeAushaenge.jsx:35 | MappeAushaengeListe | data-anker | <span className="sm-chip"> {offen.length} | !(!Array.isArray(offen) \|\| !offen.length) |  |
| `sakra-mappe-aushaenge-geaendert` | modules/anschlaege/components/MappeAushaenge.jsx:37 | MappeAushaengeListe | data-anker | <p className="sm-leer"> {tt("Eine Anweisung hat sich seit deiner letzten Bestätigung geändert.")} | !(!Array.isArray(offen) \|\| !offen.length) ∧ geaendert |  |
| `sakra-mappe-aushang` | modules/anschlaege/components/MappeAushaenge.jsx:42 | MappeAushaengeListe | data-anker | <li> <span className="sm-zu-kopf"><b>{a.titel \|\| tt("Aushang")}</b></span> <span cla… | !(!Array.isArray(offen) \|\| !offen.length) ∧ je Element von offen | data-aushang={a.id}, data-grund={a.grund} |
| `sakra-mappe-aushaenge-oeffnen` | modules/anschlaege/components/MappeAushaenge.jsx:48 | MappeAushaengeListe | data-anker | <button className="btn-ghost"> {tt("Lesen und bestätigen")} | !(!Array.isArray(offen) \|\| !offen.length) ∧ typeof onGehZu === "function" | type="button", title={tt("Im Schwarzen Brett lesen und bestätigen")} |

### msgs (MsgsView › Schwarzes Brett)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `pm-aushang-veroeffentlichen` | modules/anschlaege/components/SchwarzesBrett.jsx:294 | SchwarzesBrett | data-anker | <button className="btn-prim"> {tt("Veröffentlichen")} | toujours | disabled={busy} |

### msgs (DispoFaden, monté par DispoPosteingang et MitteilungenZentrale ; défaut DispoChatFaeden non monté)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `msgs` | modules/chat/components/DispoChatFaeden.jsx:131 | DispoChatFaeden | data-anker | <div className="jt-tor"> {aktiv ? <DispoFaden key={aktiv.id} faden={aktiv} data={data} me={me} tt={tt} t… | toujours |  |

### msgs (Posteingang der Mitarbeiter)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `postfach.zeige-offen` | modules/chat/components/DispoPosteingang.jsx:142 | DispoPosteingang | data-anker | <button className={"btn-ghost sm" + (zeigeArchiv ? "" : " on")}> 📥 {tt("Posteingang")} | !(offen) ∧ !(!meine.length) |  |
| `postfach.zeige-archiv` | modules/chat/components/DispoPosteingang.jsx:145 | DispoPosteingang | data-anker | <button className={"btn-ghost sm" + (zeigeArchiv ? " on" : "")}> 🗃 {tt("Archiv")}{archivN ? ` (${archivN})` : ""} | !(offen) ∧ !(!meine.length) |  |
| `postfach.ma-wahl` | modules/chat/components/DispoPosteingang.jsx:171 | DispoPosteingang | data-anker | <JosanWahl> <option value="">{tt("Alle Mitarbeiter")}</option> {nachMa.map((g) => ( <option… | !(offen) ∧ !(!meine.length) ∧ nachMa.length > 1 | id="pf-ma-wahl", value={maGewaehlt}, aria-label={tt("Mitarbeiter")} |
| `postfach.fil.${f.konvId}` | modules/chat/components/DispoPosteingang.jsx:190 | DispoPosteingang | data-anker | <div className="chat-post-zeile"> <button className={"chat-schicht-karte" + (f.ungelesen ? " neu" : "") + (f.arch… | !(offen) ∧ !(!meine.length) ∧ !(sichtbar.length === 0) ∧ je Element von sichtbar | `postfach.fil.${f.konvId}` |
| `postfach.fil-reaktivieren.${f.konvId}` | modules/chat/components/DispoPosteingang.jsx:206 | DispoPosteingang | data-anker | <button className="btn-ghost sm"> ↩ {tt("Wieder öffnen")} | !(offen) ∧ !(!meine.length) ∧ !(sichtbar.length === 0) ∧ je Element von sichtbar ∧ !nurLesen ∧ f.archiviert | `postfach.fil-reaktivieren.${f.konvId}` ; title={tt("Wieder in den Posteingang holen")} |
| `postfach.fil-archivieren.${f.konvId}` | modules/chat/components/DispoPosteingang.jsx:208 | DispoPosteingang | data-anker | <button className="btn-ghost sm"> 🗃 {tt("Archivieren")} | !(offen) ∧ !(!meine.length) ∧ !(sichtbar.length === 0) ∧ je Element von sichtbar ∧ !nurLesen ∧ !(f.archiviert) | `postfach.fil-archivieren.${f.konvId}` ; title={tt("Aus dem Posteingang nehmen — die Unterhaltung bleibt lesbar")} |

### ma-tab:chat (MaChat › MaChatSchichten : fils Schicht/Abteilung)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `ma-chat-oeffnen-fehler` | modules/chat/components/MaChatSchichten.jsx:201 | MaChatSchichten | data-anker | <div className="warnrow"> ⚠ {tt("Der Faden konnte nicht geöffnet werden — bitte erneut versuchen.")} | !(aktiv) ∧ !!oeffnenFehler | title={oeffnenFehler} |
| `ma-chat.fil.${f.konvId}` | modules/chat/components/MaChatSchichten.jsx:212 | MaChatSchichten | data-anker | <button className={"chat-abt-karte" + (f.ungelesen ? " neu" : "")}> <span className="cak-ic" aria-hidden="true">{f.abteilung.ikone}</span> <span cl… | !(aktiv) ∧ je Element von abtAktiv | `ma-chat.fil.${f.konvId}` |
| `ma-chat.fil.${f.konvId}` | modules/chat/components/MaChatSchichten.jsx:233 | MaChatSchichten | data-anker | <button className="chat-abt-karte archiv"> <span className="cak-ic" aria-hidden="true">{f.abteilung.ikone}</span> <span cl… | !(aktiv) ∧ abtArchiv.length > 0 ∧ je Element von abtArchiv | `ma-chat.fil.${f.konvId}` |
| `ma-chat.fil.${s.id}` | modules/chat/components/MaChatSchichten.jsx:260 | MaChatSchichten | data-anker | <button className="chat-schicht-karte"> <div className="csk-head"> <span className="csk-bst" title={s.baustelle}>{s.bau… | !(aktiv) ∧ !(schichten.length === 0) ∧ je Element von schichten | `ma-chat.fil.${s.id}` |
| `mitarbeiter-chat-dispo` | modules/chat/components/MaChatSchichten.jsx:464 | ChatFil | data-anker | <div className="chatwrap"> <div className="chat-fil-head"> <button className="linkbtn" onClick={onZurueck}… | art === "abteilung" | data-id={aktiv.konvId} |
| `mitarbeiter-chat-schicht` | modules/chat/components/MaChatSchichten.jsx:464 | ChatFil | data-anker | <div className="chatwrap"> <div className="chat-fil-head"> <button className="linkbtn" onClick={onZurueck}… | !(art === "abteilung") | data-id={aktiv.konvId} |
| `ma-chat.lesung-zuruecknehmen` | modules/chat/components/MaChatSchichten.jsx:481 | ChatFil | data-anker | <button className="linkbtn no-print"> ↩ {tt("gelesen")} | !nurLesen && michId | title={tt("Zurücknehmen")} |
| `ma-chat.nachricht.${m.id}` | modules/chat/components/MaChatSchichten.jsx:532 | ChatFil | data-anker | <div className={"bub" + (mine ? " me" : "")}> {!mine && <div className="bub-n"><Initialen name={m.vonName} size={20} />{m.von… | konv.list.length ∧ je Element von konv.list | `ma-chat.nachricht.${m.id}` |
| `ma-chat.nachricht-bearbeiten.${m.id}` | modules/chat/components/MaChatSchichten.jsx:548 | ChatFil | data-anker | <button className="linkbtn"> ✎ | konv.list.length ∧ je Element von konv.list ∧ korrigierbar && bearbeite !== m.id | `ma-chat.nachricht-bearbeiten.${m.id}` ; title={tt("Bearbeiten")} |
| `ma-chat.nachricht-zurueckziehen.${m.id}` | modules/chat/components/MaChatSchichten.jsx:550 | ChatFil | data-anker | <button className="linkbtn"> 🗑 | konv.list.length ∧ je Element von konv.list ∧ korrigierbar && bearbeite !== m.id | `ma-chat.nachricht-zurueckziehen.${m.id}` ; title={tt("Löschen")} |
| `ma-chat.nachricht-text.${m.id}` | modules/chat/components/MaChatSchichten.jsx:564 | ChatFil | data-anker | <textarea className="inp cell chat-ta-ed"> | konv.list.length ∧ je Element von konv.list ∧ korrigierbar && bearbeite === m.id | `ma-chat.nachricht-text.${m.id}` ; rows={2}, value={entwurf}, autoFocus=true, aria-label={tt("Nachricht bearbeiten")} |
| `ma-chat.nachricht-speichern.${m.id}` | modules/chat/components/MaChatSchichten.jsx:568 | ChatFil | data-anker | <button className="btn-ghost sm"> {tt("Speichern")} | konv.list.length ∧ je Element von konv.list ∧ korrigierbar && bearbeite === m.id | `ma-chat.nachricht-speichern.${m.id}` |

### msgs (Mitteilungen-Zentrale)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `mitteilungen.zeile.${z.id}` | modules/mitteilungen/components/MitteilungenZentrale.jsx:123 | Zeile | data-anker | <li className="mz-zeile"> <span className="mz-avatar" aria-hidden="true">{initialen(z.maName \|\| z.baustel… | toujours | `mitteilungen.zeile.${z.id}` ; data-art={z.art}, data-prio={z.prioritaet}, data-stufe={z.stufe} |
| `mitteilungen.aktion.${a.id}` | modules/mitteilungen/components/MitteilungenZentrale.jsx:144 | Zeile | data-anker | <button className={i === 0 ? "mz-btn mz-btn-prim" : "mz-btn mz-btn-…> {tt(a.label)} | je Element von z.aktionen | `mitteilungen.aktion.${a.id}` ; instances : mitteilungen.aktion.oeffnen, mitteilungen.aktion.antworten, mitteilungen.aktion.archivieren, mitteilungen.aktion.nachrichten (z.aktionen (warteschlange.js:135-263)) ; type="button", disabled={busy} |
| `mitteilungen.zentrale` | modules/mitteilungen/components/MitteilungenZentrale.jsx:208 | MitteilungenZentrale | data-anker | <section className="mz-zentrale"> <ModulKopf anker="mitteilungen" ueber={tt("Kommunikation")} titel="Mitteilungen… | toujours | data-mz-bereich={bereich}, aria-label={tt("Mitteilungen")} |
| `mitteilungen.kopf` | modules/mitteilungen/components/MitteilungenZentrale.jsx:209 | MitteilungenZentrale | abgeleitet | <ModulKopf> | toujours | ModulKopf rend ${anker}.kopf (src/modules/gemeinsam/ModulKopf.jsx:12) ; ueber={tt("Kommunikation")}, titel="Mitteilungen", satz={satz}, kennzahl={{ wert: zahlen.gesamt, label: zahlen.gesamt === 1 ? "wartet" : "warten" }} |
| `mitteilungen.bereiche` | modules/mitteilungen/components/MitteilungenZentrale.jsx:211 | MitteilungenZentrale | abgeleitet | <ModulBereiche> | toujours | ModulBereiche rend ${anker}.bereiche (src/modules/gemeinsam/ModulBereiche.jsx:18/25) ; bereiche={MZ_BEREICHE}, aktiv={bereich}, reiterLabel={REITER_LABEL}, zahlen={{ anfragen: zahlen.gesamt, nachrichten: zahlen.ungeleseneNachrichten }} |
| `mitteilungen.bereich-${b.id}` | modules/mitteilungen/components/MitteilungenZentrale.jsx:211 | MitteilungenZentrale | abgeleitet | <ModulBereiche> | toujours | `mitteilungen.bereich-${b.id}` ; instances : mitteilungen.bereich-anfragen, mitteilungen.bereich-nachrichten (MZ_BEREICHE MitteilungenZentrale.jsx:50) ; ModulBereiche rend ${anker}.bereich-${b.id} (src/modules/gemeinsam/ModulBereiche.jsx:18/25) ; bereiche={MZ_BEREICHE}, aktiv={bereich}, reiterLabel={REITER_LABEL}, zahlen={{ anfragen: zahlen.gesamt, nachrichten: zahlen.ungeleseneNachrichten }} |
| `mitteilungen.faden` | modules/mitteilungen/components/MitteilungenZentrale.jsx:215 | MitteilungenZentrale | data-anker | <div className="mz-faden"> <DispoFaden faden={{ id: offen.konvId, baustelle: `${(offen.abteilung && offen.… | bereich === "anfragen" ∧ offen |  |
| `mitteilungen.schlange` | modules/mitteilungen/components/MitteilungenZentrale.jsx:229 | MitteilungenZentrale | data-anker | <div className="mz-schlange"> <div className="mz-leiste"> <div className="mz-filter" role="tablist" aria-labe… | bereich === "anfragen" ∧ !(offen) |  |
| `mitteilungen.filter.${c.id}` | modules/mitteilungen/components/MitteilungenZentrale.jsx:234 | MitteilungenZentrale | data-anker | <button className={"mz-filter-chip" + (artGueltig === c.id ? " an" …> {c.ic && <span aria-hidden="true">{c.ic}</span>} {tt(c.label)} <span className=… | bereich === "anfragen" ∧ !(offen) ∧ je Element von chips | `mitteilungen.filter.${c.id}` ; instances : mitteilungen.filter.alle, mitteilungen.filter.nachricht, mitteilungen.filter.abwesenheit, mitteilungen.filter.antrag, mitteilungen.filter.kraftstoff, mitteilungen.filter.material, mitteilungen.filter.ln, mitteilungen.filter.unterkunft, mitteilungen.filter.stellungnahme (chips MitteilungenZentrale.jsx:205 = alle + ARTEN présents (warteschlange.js:39)) ; type="button", role="tab", aria-selected={artGueltig === c.id} |
| `mitteilungen.suche` | modules/mitteilungen/components/MitteilungenZentrale.jsx:243 | MitteilungenZentrale | data-anker | <input> | bereich === "anfragen" ∧ !(offen) | type="search", value={suche}, placeholder={tt("Name oder Baustelle …")} |

### glocke (en-tête Dispo App.jsx:5580 et MA App.jsx:19833)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `schale-glocke` | modules/notifications/components/NotificationBell.jsx:235 | NotificationBell | data-anker | <div className="nbell-wrap"> {/* 29.09.2026 · P3, clause 232 — LES ANCRES DE LA CLOCHE. Trois ancres, et pas… | toujours |  |
| `schale-glocke-knopf` | modules/notifications/components/NotificationBell.jsx:246 | NotificationBell | data-anker | <button className={"nbell" + (anzahl > 0 ? " has" : "") + (ruf ? " …> {GLOCKE} {anzahl > 0 && <i className="nbell-badge">{anzahl > 99 ? "99+" : anzah… | toujours | title={tt("Benachrichtigungen")}, aria-label={tt("Benachrichtigungen") + (anzahl ? ` (${anzahl})` : "")}, aria-expanded={open} |
| `schale-glocke-ruf` | modules/notifications/components/NotificationBell.jsx:257 | NotificationBell | data-anker | <div className="nbell-ruf"> {/* Au téléphone (styles.js), la carte se cale sous la cloche mesurée. PERF 03.… | ruf && !open | role="status", aria-live="polite" |
| `schale-glocke-panel` | modules/notifications/components/NotificationBell.jsx:287 | NotificationBell | data-anker | <div className="nbell-panel"> {pf.boxen.length > 1 && <PostfachWahl pf={pf} />} <NotificationCenter list={pf.… | open |  |

### glocke › panneau (schale-glocke-panel)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `glocke.entscheidung-aendern` | modules/notifications/components/NotificationCenter.jsx:80 | Ruecknahme | data-anker | <button className="nc-akt nc-rueck-b"> ↩ {tt("Entscheidung ändern")} | !(!n.gelesen_am && !n.bestaetigt_am) ∧ !(!onKorrigieren) ∧ !offen | data-id={n.id} |
| `glocke.korrektur-grund` | modules/notifications/components/NotificationCenter.jsx:88 | Ruecknahme | data-anker | <input className="inp nc-rueck-g"> | !(!offen) ∧ !(!n.gelesen_am && !n.bestaetigt_am) ∧ !(!onKorrigieren) | data-id={n.id}, placeholder={tt("Grund (Pflicht)")}, value={grund} |
| `glocke.ablehnung-grund-korrigieren` | modules/notifications/components/NotificationCenter.jsx:123 | Ruecknahme | data-anker | <button className="nc-akt nc-rueck-b nc-grund-korr"> ✎ {tt("Grund der Ablehnung korrigieren")} | !(!offen) ∧ !(!n.gelesen_am && !n.bestaetigt_am) ∧ !(!onKorrigieren) ∧ n.ablehnung_grund | data-id={n.id}, disabled={leer}, title={leer ? tt("Grund ist Pflicht") : ""} |
| `glocke.hochgeholt` | modules/notifications/components/NotificationCenter.jsx:213 | Eintrag | data-testid | <div className="nc-x nc-vergangen"> ⚠ {tt(hochHinweis(n, now))} | istHochzuholen(n, now) |  |
| `glocke.aktion-${a.kind}` | modules/notifications/components/NotificationCenter.jsx:256 | Eintrag | data-anker | <button className={"nc-akt nc-akt-" + a.kind + (a.prim ? " prim" : …> {AKT_ICON[a.kind] \|\| ""}{tt(a.label)} | aktionen.length > 0 ∧ je Element von aktionen | `glocke.aktion-${a.kind}` ; instances : glocke.aktion-bestaetigen, glocke.aktion-ablehnen, glocke.aktion-snooze, glocke.aktion-nav, glocke.aktion-antworten (src/modules/notifications/logic.js:265 AKTION_KINDS) ; data-id={n.id}, data-wert={a.stunden} |
| `glocke.aktion-snooze-24` | modules/notifications/components/NotificationCenter.jsx:268 | Eintrag | data-anker | <button className="nc-akt nc-akt-snooze nc-snooze-24"> {tt("⏰ 24 h")} | aktionen.length > 0 ∧ je Element von aktionen.filter((a) => a.kind === "snooze") | data-id={n.id}, data-wert={24}, title={tt("Auf morgen verschieben")} |
| `glocke.infos-mehr` | modules/notifications/components/NotificationCenter.jsx:496 | NotificationCenter | data-anker | <button className="nc-modus nc-mehr"> {tt("Weitere Infos zeigen")} ({infos.length - infosZahl}) | infos.length > infosZahl |  |
| `glocke.archiv` | modules/notifications/components/NotificationCenter.jsx:500 | NotificationCenter | data-testid | <button className="nc-modus"> {archivOffen ? tt("ausblenden") : tt("zeigen")} | archiv.length > 0 |  |

### lage / ma-tab:heute (Lage, LageMitarbeiter)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `start.push-installieren` | modules/notifications/components/PushEinladung.jsx:49 | PushEinladung | data-anker | <aside className="push-einladung"> <span className="push-einladung-zeichen" aria-hidden="true">📲</span> <div clas… | installHinweisZeigen(status, weg, iosOhneInstallation()) | aria-label={tt("Benachrichtigungen")} |
| `start.push-installieren.ja` | modules/notifications/components/PushEinladung.jsx:56 | PushEinladung | data-anker | <a className="push-einladung-ja"> {tt("So geht’s")} | installHinweisZeigen(status, weg, iosOhneInstallation()) | href="/download/" |
| `start.push-einladung` | modules/notifications/components/PushEinladung.jsx:85 | PushEinladung | data-anker | <aside className="push-einladung"> <span className="push-einladung-zeichen" aria-hidden="true">🔔</span> <div clas… | !(!einladungZeigen(status, weg)) ∧ !(installHinweisZeigen(status, weg, iosOhneInstallation())) | aria-label={tt("Benachrichtigungen")} |
| `start.push-einladung.ja` | modules/notifications/components/PushEinladung.jsx:93 | PushEinladung | data-anker | <button className="push-einladung-ja"> {busy ? "…" : tt("Benachrichtigungen aktivieren")} | !(!einladungZeigen(status, weg)) ∧ !(installHinweisZeigen(status, weg, iosOhneInstallation())) | type="button", disabled={busy} |

### konto (KontoView) / ma-tab:profil (MaProfil) › BENACHRICHTIGUNGEN

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `push.aktiv` | modules/notifications/components/PushOptIn.jsx:76 | PushOptIn | data-anker | <span className="st-chip genehmigt"> {tt("aktiv")} | !(status === "laedt") ∧ status === "aktiv" |  |
| `push.aktivieren` | modules/notifications/components/PushOptIn.jsx:98 | PushOptIn | data-anker | <button className="btn-prim"> {busy ? "…" : "🔔 " + tt("Benachrichtigungen aktivieren")} | !(status !== "inaktiv") ∧ !(status === "aktiv") ∧ !(status === "laedt") | disabled={busy} |

### assistent (admin, App.jsx:6007)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `woerterbuch` | modules/smart/components/WoerterbuchSchirm.jsx:34 | WoerterbuchSchirm | data-anker | <section className="wb card"> <h3 className="wb-t">{tt("Wörterbuch der Firma")}</h3> <p className="wb-leer" d… | !lage |  |
| `woerterbuch-ungelesen` | modules/smart/components/WoerterbuchSchirm.jsx:36 | WoerterbuchSchirm | data-anker | <p className="wb-leer"> {tt("Das Wörterbuch wurde nicht gelesen.")} | !lage |  |
| `woerterbuch` | modules/smart/components/WoerterbuchSchirm.jsx:47 | WoerterbuchSchirm | data-anker | <section className="wb card"> <h3 className="wb-t">{tt("Wörterbuch der Firma")}</h3> <p className="wb-hinweis… | !(!lage) |  |
| `woerterbuch-offen` | modules/smart/components/WoerterbuchSchirm.jsx:51 | WoerterbuchSchirm | data-anker | <div className="wb-block"> <h4 className="wb-h">{tt("Vorschläge")} <span className="wb-zahl">{lage.offen.l… | !(!lage) |  |
| `woerterbuch-vorschlag` | modules/smart/components/WoerterbuchSchirm.jsx:56 | WoerterbuchSchirm | data-anker | <li className="wb-zeile"> <span className="wb-wort">« {e.wort} »</span> <span className="wb-bed">→ {bedeu… | !(!lage) ∧ lage.offen.length ∧ je Element von lage.offen | data-id={e.id} |
| `woerterbuch-annehmen` | modules/smart/components/WoerterbuchSchirm.jsx:63 | WoerterbuchSchirm | data-anker | <button className="btn-prim"> {tt("Annehmen")} | !(!lage) ∧ lage.offen.length ∧ je Element von lage.offen ∧ darfAnnehmen \|\| darfAblehnen ∧ darfAnnehmen | type="button" |
| `woerterbuch-grund` | modules/smart/components/WoerterbuchSchirm.jsx:68 | WoerterbuchSchirm | data-anker | <PassendesFeld className="inp wb-grund"> | !(!lage) ∧ lage.offen.length ∧ je Element von lage.offen ∧ darfAnnehmen \|\| darfAblehnen ∧ darfAblehnen | aria-label={tt("Grund der Ablehnung (Pflicht)")}, kurz={tt("Grund (Pflicht)")}, placeholder={tt("Grund der Ablehnung (Pflicht)")}, value={gruende[e.id] \|\| ""} |
| `woerterbuch-ablehnen` | modules/smart/components/WoerterbuchSchirm.jsx:73 | WoerterbuchSchirm | data-anker | <button className="btn-ghost"> {tt("Ablehnen")} | !(!lage) ∧ lage.offen.length ∧ je Element von lage.offen ∧ darfAnnehmen \|\| darfAblehnen ∧ darfAblehnen | type="button", disabled={!String(gruende[e.id] \|\| "").trim()} |
| `woerterbuch-leer` | modules/smart/components/WoerterbuchSchirm.jsx:83 | WoerterbuchSchirm | data-anker | <p className="wb-leer"> {tt("Kein Vorschlag wartet.")} | !(!lage) ∧ !(lage.offen.length) |  |
| `woerterbuch-angenommen` | modules/smart/components/WoerterbuchSchirm.jsx:86 | WoerterbuchSchirm | data-anker | <div className="wb-block"> <h4 className="wb-h">{tt("Angenommene Wörter")} <span className="wb-zahl">{lage… | !(!lage) |  |
| `woerterbuch-suche` | modules/smart/components/WoerterbuchSchirm.jsx:88 | WoerterbuchSchirm | data-anker | <input className="inp wb-suche"> | !(!lage) | type="search", aria-label={tt("Suchen")}, placeholder={tt("Suchen")}, value={suche} |
| `woerterbuch-eintrag` | modules/smart/components/WoerterbuchSchirm.jsx:94 | WoerterbuchSchirm | data-anker | <li className="wb-zeile"> <span className="wb-wort">« {e.wort} »</span> <span className="wb-bed">→ {bedeu… | !(!lage) ∧ angenommen.length ∧ je Element von angenommen | data-id={e.id} |

### msgs (Montage Dispo : MitteilungenZentrale, DispoPosteingang, MsgsView)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `mitteilungen` | legacy/App.jsx:5810 | Dispo | data-anker | <div className="mz-mod"> <MitteilungenZentrale data={data} drole={drole} ansichten={allow} msgs={msgs} t… | view==="msgs" |  |

### assistent (Montage WoerterbuchSchirm)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `woerterbuch.tor` | legacy/App.jsx:6007 | Dispo | data-anker | <div> <WoerterbuchSchirm liste={smartWb.liste} nurLesen={false} onAnnehmen={async(id)… | view==="assistent"&&istAdmin(drole) |  |

### konto › BENACHRICHTIGUNGEN (PushOptIn)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `konto.benachrichtigungen` | legacy/App.jsx:18035 | KontoView | prop:anker | <Sec> <PushOptIn toast={toast}/> | !demoOn | n="🔔", t={tt("BENACHRICHTIGUNGEN")}, sub={tt("Benachrichtigungen auf diesem Gerät, auch wenn die App geschlossen ist.")} |

### ma-tab:profil › BENACHRICHTIGUNGEN (PushOptIn)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `ma-profil.benachrichtigungen` | legacy/App.jsx:21852 | MaProfil | prop:anker | <Sec> <PushOptIn toast={toast}/> | !(!me) ∧ !viewAs | n="🔔", t={tt("BENACHRICHTIGUNGEN")}, sub={tt("Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App… |

### ln › Sakra-Kanal (seg kanal)

| Ancre | Fichier:ligne | Composant | Art | Élément | Garde de rendu | Gabarit / attributs |
|---|---|---|---|---|---|---|
| `teamleiter-sakra-kanal` | modules/ln/components/LnManagementView.jsx:1408 | LnManagementView | data-anker | <div className="jt-tor"> <SakraKanal data={data} mich={mich} toast={toast} /> | !(!week) ∧ seg === "kanal" ∧ (drole \|\| "lnb") === "teamleiter" |  |
| `lnb-sakra-kanal` | modules/ln/components/LnManagementView.jsx:1408 | LnManagementView | data-anker | <div className="jt-tor"> <SakraKanal data={data} mich={mich} toast={toast} /> | !(!week) ∧ seg === "kanal" ∧ !((drole \|\| "lnb") === "teamleiter") |  |

## Recettes d'écran

| Recette | Écran | Ancres visées (présente ?) | Pas CSS seuls | Classes CSS dont dépend la recette | alleVorhanden |
|---|---|---|---|---|---|
| tor-anschlaegeRepository-erstellen | msgs | — aucune — | 5 | `.an-form`, `.inp`, `.jw-knopf`, `.an-form-row` | True |
| tor-anschlaegeRepository-loeschen | msgs | — aucune — | 2 | `.an-item`, `.an-item-titel`, `.edp-del`, `.frage-box`, `.frage-voll` | True |
| tor-chatRepository-abteilungPosteingang | msgs | — aucune — | 1 | `.chat-abt-h` | True |
| tor-chatRepository-alsGelesen | ma/chat | `ma-chat.fil.${eingabe.konvId}` ✓ | 1 | `.chatwrap` | True |
| tor-chatRepository-archivieren | msgs | `postfach.fil-archivieren.${eingabe.konvId}` ✓ | 0 | — | True |
| tor-chatRepository-lesungZuruecknehmen | ma/chat | `ma-chat.fil.${eingabe.konvId}` ✓, `ma-chat.lesung-zuruecknehmen` ✓ | 1 | `.chatwrap` | True |
| tor-chatRepository-nachrichtBearbeiten | ma/chat | `ma-chat.fil.${eingabe.konvId}` ✓, `ma-chat.nachricht-bearbeiten.${eingabe.nachrichtId}` ✓, `ma-chat.nachricht-text.${eingabe.nachrichtId}` ✓, `ma-chat.nachricht-speichern.${eingabe.nachrichtId}` ✓ | 0 | `.chatwrap` | True |
| tor-chatRepository-nachrichtZuruecknehmen | ma/chat | `ma-chat.fil.${eingabe.konvId}` ✓, `ma-chat.nachricht-zurueckziehen.${eingabe.nachrichtId}` ✓ | 1 | `.chatwrap`, `.frage-box`, `.frage-voll` | True |
| tor-chatRepository-reaktivieren | msgs | `postfach.zeige-archiv` ✓, `postfach.fil-reaktivieren.${eingabe.konvId}` ✓ | 0 | — | True |
| tor-chatRepository-senden | ma/chat | `ma-chat.fil.${eingabe.konvId}` ✓ | 2 | `.chatwrap`, `.chat-ta`, `.chat-send-row`, `.sendbtn` | True |
| tor-kanalRepository-alsGelesen | ln | — aucune — | 1 | — | True |
| tor-kanalRepository-senden | ln | — aucune — | 3 | `.kanal` | True |
| tor-notificationsRepository-ablehnungGrundKorrigieren | ma | `schale-glocke-knopf` ✓, `schale-glocke-panel` ✓, `glocke.entscheidung-aendern` ✓, `glocke.korrektur-grund` ✓, `glocke.ablehnung-grund-korrigieren` ✓ | 0 | — | True |
| tor-notificationsRepository-erinnern | ma | `schale-glocke-knopf` ✓, `schale-glocke-panel` ✓ | 1 | `.nc-akt` | True |
| tor-notificationsRepository-letzteLesemarkierungZuruecknehmen | plan | `schale-glocke-knopf` ✓, `schale-glocke-panel` ✓ | 2 | `.nc-alle-zurueck`, `.frage-box`, `.frage-voll` | True |
| tor-notificationsRepository-markAlleGelesen | plan | `schale-glocke-knopf` ✓, `schale-glocke-panel` ✓ | 1 | `.nc-alle`, `.nc-alle-zurueck` | True |
| tor-woerterbuchRepository-ablehnen | assistent | `woerterbuch-vorschlag` ✓, `woerterbuch-grund` ✓, `woerterbuch-vorschlag` ✓, `woerterbuch-ablehnen` ✓ | 0 | — | True |
| tor-woerterbuchRepository-annehmen | assistent | `woerterbuch-vorschlag` ✓, `woerterbuch-annehmen` ✓ | 0 | — | True |

Les recettes `tor-kanalRepository-*` visent aussi le texte « Sakra-Kanal » / « Senden » (`:has-text`), `tor-anschlaegeRepository-erstellen` les libellés « Zielgruppe », « Gültig bis », « Veröffentlichen », `tor-chatRepository-abteilungPosteingang` le titre « Posteingang der Mitarbeiter » : un changement de libellé les casse aussi.

## Lectures du Drehbuch

Source : docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.json (/root/wt-gs), gesten[].lesen[] selon regleDomaine (86 fichiers).

| Ancre | Lectures | Présente | Relevée ici | Comment | Écrans |
|---|---|---|---|---|---|
| `glocke` | 850 | oui | non | ANKER-RESOLUTION-LAUF3 -> schale-glocke | glocke 850 |
| `schale-glocke` | 203 | oui | oui | releve | ma-tab:heute 113, todos 16, gfcockpit 14, postfach 12, material 8, unbest 7, ma:plan 6, fahrgemeinschaft 4, lohnauto 3, wa (Chat) 3, fzliste 2, projekte 2, dokumente 2, ma:heute 2, lage › lage 2, fuel 1, koord 1, unterkunft 1, ln 1, cloche 1, msgs 1, lage 1 |
| `schale-glocke-panel` | 96 | oui | oui | releve | Glocke (en-tête) 19, lage › lage 17, Glocke 7, plan 6, lage 5, ma:plan 5, ma:antr 5, koord 4, gfcockpit 4, postfach 3, unterkunft 3, ma:chat 3, fuel 2, durchfuehrung 2, todos 2, statzuord 2, fzliste 1, lohnauto 1, ln 1, ma:profil 1, fzereignis 1, msgs 1, antr 1 |
| `mitarbeiter-chat-schicht` | 93 | oui | oui | releve | ma-tab:chat 52, ma:chat 41 |
| `msgs` | 54 | oui | oui | releve | msgs 53, telefon-hochformat-474 1 |
| `mitarbeiter-schwarzes-brett` | 32 | oui | oui | releve | ma:chat 23, ma-tab:chat 9 |
| `mitarbeiter-chat-dispo` | 27 | oui | oui | releve | ma:chat 15, ma-tab:chat 9, msgs 3 |
| `pm-aushang-suivi` | 23 | **non** | non |  | msgs 23 |
| `teamleiter-sakra-kanal` | 18 | oui | oui | releve | ln 16, wa 2 |
| `einsatzleiter-msgs-envoyer` | 17 | **non** | non |  | msgs 17 |
| `lnb-sakra-kanal` | 12 | oui | oui | releve | ln 12 |
| `pm-aushang-veroeffentlichen` | 11 | oui | oui | releve | msgs 11 |
| `teamleiter-schwarzes-brett` | 9 | **non** | non |  | msgs 9 |
| `dispoteam.zuruecknehmen.dm-lauf4-01` | 7 | **non** | non |  | msgs 7 |
| `woerterbuch-ablehnen` | 7 | oui | oui | releve | assistent 7 |
| `woerterbuch-annehmen` | 7 | oui | oui | releve | assistent 7 |
| `dispoteam.senden` | 6 | oui | non | code src/modules/dispoteam/components/DispoTeamPanel.jsx:194 | msgs 6 |
| `sakra-mappe-aushaenge` | 6 | oui | oui | releve | ma:profil › sakra-mappe 3, ma:heute 3 |
| `unterkunft-msgs` | 5 | **non** | non |  | msgs 5 |
| `mitarbeiter-cloche` | 4 | **non** | non |  | ma-tab:heute 4 |
| `ma-chat.fil.` | 3 | oui | non | code src/modules/chat/components/MaChatSchichten.jsx:212 | ma:chat 3 |
| `ma-plan.push` | 3 | oui | non | code src/modules/ma/maPlanSchirm.jsx:105 | ma-tab:plan 1, speicher 1, session 1 |
| `chat-post-zeile` | 2 | **non** | non |  | msgs 2 |
| `chefin-bericht-lesen` | 2 | oui | non | code src/modules/koordination/components/GfCockpit.jsx:930 | msgs 2 |
| `mitteilungen` | 2 | oui | oui | releve | msgs 2 |
| `lohn-suche-globale` | 1 | **non** | non |  | msgs 1 |
| `ma-tab-chat` | 1 | oui | non | prefixe ma-tab- (src/legacy/App.jsx:19916) | ma-tab:chat 1 |
| `push.aktiv` | 1 | oui | oui | releve | ma:profil 1 |

Citations par `gesten[].rezept` (anker/schritte) du domaine : `mitarbeiter-chat-schicht` 80, `schale-glocke-panel` 36, `mitarbeiter-schwarzes-brett` 20, `pm-aushang-suivi` 18, `schale-glocke` 14, `schale-glocke-knopf` 14, `teamleiter-sakra-kanal` 12, `lnb-sakra-kanal` 10, `pm-aushang-veroeffentlichen` 9, `einsatzleiter-msgs-envoyer` 8, `woerterbuch-annehmen` 6, `woerterbuch-ablehnen` 6, `dispoteam.senden` 5, `mitarbeiter-chat-dispo` 5, `mitarbeiter-push` 3, `teamleiter-schwarzes-brett` 2, `mitteilungen` 2, `msgs` 1, `material-aushang-publier` 1, `unterkunft-schwarzes-brett` 1, `ma-tab-chat` 1, `mitarbeiter-cloche` 1, `unterkunft-msgs` 1.

## Ancres absentes à 40211a70b

| Ancre | Citée par | Total | Écrans | Note |
|---|---|---|---|---|
| `pm-aushang-suivi` | drehbuch.lesen 23, drehbuch.rezept 18 | 41 | msgs 23 | nom de fiche (src/diagnose/abbildung-seiten.json:441), jamais posé au DOM |
| `einsatzleiter-msgs-envoyer` | drehbuch.lesen 17, drehbuch.rezept 8 | 25 | msgs 17 | nom de fiche (src/diagnose/abbildung-seiten.json:90), jamais posé au DOM |
| `teamleiter-schwarzes-brett` | drehbuch.lesen 9, drehbuch.rezept 2 | 11 | msgs 9 | aucune occurrence dans src (le Brett de la Dispo n a que pm-aushang-veroeffentlichen) |
| `dispoteam.zuruecknehmen.dm-lauf4-01` | drehbuch.lesen 7 | 7 | msgs 7 | aucune occurrence dans src (DispoTeamPanel : domaine DISPO/COQUE) |
| `unterkunft-msgs` | drehbuch.lesen 5, drehbuch.rezept 1 | 6 | msgs 5 | aucune occurrence dans src |
| `mitarbeiter-cloche` | drehbuch.lesen 4, drehbuch.rezept 1 | 5 | ma-tab:heute 4 | nom de fiche (src/diagnose/abbildung-seiten.json:46), jamais posé au DOM |
| `mitarbeiter-push` | drehbuch.rezept 3 | 3 |  | nom de fiche (src/diagnose/abbildung-seiten.json:41), jamais posé au DOM ; ancres réelles push.aktivieren / push.aktiv |
| `chat-post-zeile` | drehbuch.lesen 2 | 2 | msgs 2 | classe CSS (className) de la ligne du Posteingang, DispoPosteingang.jsx:190 — pas une ancre ; l ancre de la ligne est postfach.fil.${f.konvId} |
| `lohn-suche-globale` | drehbuch.lesen 1 | 1 | msgs 1 | aucune occurrence dans src |
| `material-aushang-publier` | drehbuch.rezept 1 | 1 |  | aucune occurrence dans src |
| `unterkunft-schwarzes-brett` | drehbuch.rezept 1 | 1 |  | aucune occurrence dans src |

Aucune recette `rezepte/*.json` du domaine ne cite d'ancre absente : les absences viennent toutes du Drehbuch (lectures et `rezept.anker`), et ce sont des noms de fiche (`src/diagnose/abbildung-seiten.json`) ou des noms jamais posés — à ne pas « recréer » par la refonte sans décision.
