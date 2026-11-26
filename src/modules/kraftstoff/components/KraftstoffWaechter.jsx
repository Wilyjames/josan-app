// ============================================================
//  KraftstoffWaechter — sentinelle du Tankbeleg manquant.
//
//  LE DÉFAUT (constat du 25.07) : la relance du justificatif manquant existait
//  — `erinnern({belegId})` — mais elle exigeait QU'UN HUMAIN Y PENSE. Le
//  gestionnaire devait ouvrir son écran, repérer la ligne en retard et
//  cliquer. Quand il est occupé — c'est-à-dire toujours — personne n'était
//  relancé, et l'argent avancé restait sans justificatif pendant des semaines.
//
//  Une relance qui dépend d'un clic n'arrive jamais quand tout le monde est
//  occupé. Celle-ci part toute seule, à trois étages : au bout de 3, de 7 et
//  de 14 jours. Le dernier étage prévient AUSSI le gestionnaire — passé deux
//  semaines, ce n'est plus un oubli du Mitarbeiter, c'est un dossier à traiter.
//
//  Ids DÉTERMINISTES `ks-beleg-mahnung:<belegId>:<stufe>` : sende() remplace au
//  lieu d'empiler. Personne ne reçoit dix fois la même chose — et un cache de
//  session évite même de réécrire.
//
//  Ce composant ne rend RIEN : il vit à côté de la cloche, comme ses frères
//  MaterialWaechter et FuhrparkWaechter.
// ============================================================
//  n°266 — et elle sait SORTIR : le Beleg arrivé (ou l'étage supérieur
//  atteint) retire ses propres relances. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef, useState } from "react";
import { useLeitstand } from "../hooks.js";
//  24.09.2026 · n°453 — LA FABRIQUE DES RELANCES A QUITTÉ CE FICHIER.
//  Même patron que le KoordinationWaechter (l.18-21) : « la RÈGLE vit dans le
//  module, la FABRIQUE des cloches […] ; ce fichier ne fait que les rapprocher
//  et écrire ». Elle vit désormais dans `logic.js#tankbelegMahnungen`, avec
//  son horloge en paramètre, pour que le banc joue l'AUTORITÉ de cet écran et
//  non une copie de son gabarit — le dépôt n'a ni jsdom ni testing-library,
//  aucun banc ne peut monter ce composant, et une copie qui dérive rend un
//  PASS qui commente le désastre.
import { tankbelegMahnungen } from "../logic.js"; import { useVorratRuhe, ruheMeldungen, ruheSoll } from "../../tagesbericht/vorratRuhe.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
//  30.10.2026 · QCM Q-143 (W1K.2) — « Cloches automatiques sans navigateur
//  ouvert ». Diese Mahnung soll eines Tages vom Server kommen. An dem Tag
//  muss DIESER Wächter schweigen: beide Seiten bauen dieselbe Kennung
//  `ks-beleg-mahnung:<beleg>:<stufe>`, und `raeumeAuf` der einen Seite
//  entfernte, was die andere gerade gelegt hat. Die Uhr sagt, wer führt.
import { waechterUhrLesen, serverFuehrt, WAECHTER_FAMILIEN } from "../../notifications/waechterUhr.js";


export default function KraftstoffWaechter({ aktiv = true }) {
  const lt = useLeitstand({ enabled: !!aktiv, bearbeiter: "Kraftstoff" }); const ruhe = useVorratRuhe(); const ruheRef = useRef(ruhe);   /* C4 (26.11, tagesbericht:vorrat_ruhe ; AUS : RUHE_LEER, mêmes objets) */
  const gesendet = useRef(new Set());
  // 26.10.2026 · PERF WP3 : un tour par soll NEUF, jamais deux en parallèle
  // (mesuré au repos : `raeumeAuf` relisait `state:notifv2` à chaque relecture).
  // Le soll se juge comme le cache : par identifiant (n°453).
  const [tor] = useState(() => waechterTor());

  useEffect(() => {
    if (!aktiv || !lt.anfragen || !lt.anfragen.length) return;
    // Rassembler puis envoyer EN UN LOT — une lecture pour tout le paquet.
    if (ruheRef.current !== ruhe) { ruheRef.current = ruhe; gesendet.current.clear(); } const mahn = tankbelegMahnungen(lt.anfragen, new Date()); const meldungen = ruheMeldungen(mahn.meldungen, ruhe), soll = ruheSoll(mahn.soll, ruhe);   // C4 : la cloche au gestionnaire (:kf) se tait quand le titulaire actif a beleg_fehlt dans sa réserve
    // Le cache de SESSION : ce que cet onglet a déjà posé ne se repose pas.
    // 24.09.2026 · n°453 — il ne juge plus que l'IDENTIFIANT, seul porteur de
    // l'étage, donc seul fait dont le changement doit réveiller la cloche.
    // BUGS-947 S146-3 — LE CACHE SE REMPLISSAIT AVANT L ENVOI. L id entrait
    // dans `gesendet` au moment du TRI, et le `catch` plus bas ne fait que
    // journaliser : un envoi echoue etait donc marque « deja pose », et cet
    // onglet ne le reposait JAMAIS — la relance du Tankbeleg ne partait plus
    // du tout tant que l onglet vivait. Le cache note ce qui est VRAIMENT
    // parti, apres que la file l a accepte.
    const lot = meldungen.filter((m) => !gesendet.current.has(m.id));
    // n°266 — SORTIE (§11.1) : le Beleg arrivé fait taire sa relance, et
    // l'étage franchi remplace le précédent au lieu de s'y ajouter (Wortlaut
    // §39 : pas de doublons). Le garde plus haut assure que la source existe.
    // Die Frage an die Uhr steht VOR dem Tor: ein Tor, das einen Lauf als
    // „erledigt“ merkt, den es gar nicht gemacht hat, schwiege auch noch,
    // wenn der Server die Familie wieder zurückgibt.
    (async () => {
      if (serverFuehrt(await waechterUhrLesen(), WAECHTER_FAMILIEN.TANKBELEG)) return;
      await tor.lauf(sollSignatur(meldungen.map((m) => m.id), soll), async () => {
        if (lot.length) {
          await notificationsRepository.sendeAlle(lot);
          for (const m of lot) gesendet.current.add(m.id);
        }
        await notificationsRepository.raeumeAuf({ praefix: "ks-beleg-mahnung:",
          typen: ["tankbeleg_mahnung"], sollIds: soll });
      });
    })().catch((e) => console.warn("[kraftstoff] Mahnungen", e));
  }, [aktiv, lt.anfragen, tor, ruhe]);

  return null;
}
