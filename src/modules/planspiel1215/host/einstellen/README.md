# Planspiel 1215 · O5 Einstellen — pour l'hôte H1

L'onglet « Einstellen » d'une fiche. Aspect de la maquette V23 (liste « Hier gestellt », « Heute in der App / Startwert »,
−/+ ou boutons de choix, Probe, puis « Ja », « Eben eingestellt » avec « Zurücknehmen »). Crème et or.

```jsx
import Einstellen from "./einstellen/Einstellen.jsx";
<Einstellen element={element} profil={profil} rechte={rechte} porten={porten} />
```

## Props

| prop | forme | d'où |
|---|---|---|
| `element` | `{ id, name, einstellungen: [ligne…] }` ; une ligne = forme longue de `stadt/einstellungen-*.json` (`key, name, art, einheit, start, min, max, schritt, optionen, regeln, fenster`) ou forme courte de `window.ZS_STELL` (`k, n, art, e, s, min, max, st, opt, reg, fen`). Champ facultatif `heute` = la valeur lue aujourd'hui. | H1 : les lignes du relevé pour cet élément (`stFuer(id)` de la maquette) |
| `profil` | `"master"`, `"chefin"`, `"teamleiter"`, … (drole) | H1 |
| `rechte` | `{ sollRegeln, reglerRegeln, selbstDarf, autonomieDarf, netzLeitung }` — exactement ce que rend `rechteAus(quellen, profil)` (host/quellen.js) | H1 |
| `porten` | voir ci-dessous ; tout est facultatif | H1 |
| `offen` | facultatif : la clé ouverte au départ | H1 |

## `porten`

| clé | rôle |
|---|---|
| `quellen` | les lectures EXISTANTES pour la Probe, par geste : `{ soll: { soll, historie, gemessen }, selbst: { lesen }, fristen: { fristen }, vertretung: { matrix }, netz: { verlauf }, autonomie: <zwilling_autonomie_lesen> }` (voir `gesten/README.md`) |
| `jaOptionen` | facultatif, les ports des écrans par geste, passés tels quels à `geste.ja` : `{ soll: { porten }, selbst: { porten }, fristen: { porten }, vertretung: { setzen }, netz: { repo } }`. Absent : chaque geste prend son port d'aujourd'hui (`leitstandPorten()`, `selbstPorten()`, `reglerPorten()`, `vertretungSetzen`, `steuerungRepository`). |
| `wert(key)` | facultatif : la valeur d'aujourd'hui d'une clé (sinon `ligne.heute`, sinon « nicht gelesen ») |
| `eingabeAus(key, wert, quellen)` | facultatif : la saisie `{ id, eingabe }` de l'hôte (`host/gestenBruecke.js`) ; elle gagne sur la nôtre (`steuerung.js → eingabeAus`) |
| `netzEntwurf` | le brouillon Netz (`{ werte, stufen }`, comme NetzSteuerung.jsx) pour « Simulieren » |
| `nachher(key)` | appelé après un « Ja » ou un « Zurücknehmen » réussi : l'hôte relit tout (`appDatenLaden`) et repeint |

## Ce que fait le composant

- **Paie d'abord** (décision REPRISE/Chefin du 15.12.) : toute clé qui touche la paie (`/lohn|paie|vorschuss|soll\.glied\.6$/`, même motif
  que `host/gestenBruecke.js`) est grise avec « Lohn stellst du im Lohnbereich ein, nicht hier. » : Soll Lohn, Frist vorschuss_2t,
  Vertretung et Träger de la paie, même si l'app laisse la Leitung les régler ailleurs. Le choix « lohn » d'une Vertretung est gris aussi.
- Chaque ligne passe ensuite par `zuordnen` (H2) : un geste existant, gris (Lohn, Glied 6, Machbarkeit, Lexoffice : bouton
  désactivé, jamais cliquable) ou « in der App » (pas de saisie directe ici : on montre où le faire dans l'app).
  Les Fristen du relevé (`frist.<art>.<element>`) vont au geste `fristen` (portée firma).
- **Probe** : `geste.probe(eingabe, quellen)`. Rien n'est écrit, aucun port n'est appelé.
- **Ja** : seulement après une Probe réussie de la même valeur, puis une confirmation (« Ja, in der App einstellen »).
  Appelle `geste.ja(eingabe, { profil, rechte, …jaOptionen })` : la fonction existante, ses droits, son Verlauf.
- **Zurücknehmen** : par le même geste, si l'écran d'aujourd'hui le permet : Soll d'un Glied (« zuruecksetzen »), Frist
  (enlever), Vertretung et Selbstständigkeit (la valeur d'avant), Soll gesamt (la valeur d'avant). Netz : jamais.
- **Netz** : Grund de 3 à 300 signes → « Simulieren » (Probe sans annonce) → « Übernehmen » (annonce puis anwenden).
- **Droits** : `geste.darf(profil, rechte)` — Administrator ou Geschäftsführung ET le droit du geste (Selbstständigkeit :
  Geschäftsführung seule). Sinon tout est gris et la raison est dite : « Das stellen nur die Geschäftsführung und der
  Administrator ein. », « Dafür fehlt dir das Recht in der App. … », « Wie selbstständig der Zwilling arbeitet, stellt nur
  die Geschäftsführung ein. ».

Fichiers : `Einstellen.jsx` (affichage), `steuerung.js` (logique pure), `__tests__/einstellen-1215.test.jsx`.

REPRISE 16.12. (Chefin) : sur la fiche d'un signal (`sig.<regel>`) et d'une ligne du catalogue (`kat.<id>`), l'hôte ajoute la ligne
« Wie selbstständig bei diesem Signal » (clé `autonomie.<katalogId>`, art `stufe`, 1–5 ; Schloss au-dessus de la Grenze lue et
pour Stufe 5 ; valeur = `stufe` lue, relue après « Ja » par `porten.wert`). Geste `autonomie` (Geschäftsführung seule).
