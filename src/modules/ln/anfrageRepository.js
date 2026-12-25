// ============================================================
//  RÉCLAMATION DE LN — Wortlaut 24.07 (14a/16) :
//    « quand il ya un chantier entre il doit pouvoir reclamer le Ln au sakra
//      ou a toute l equipe » / « relie cela avec egalement le cote mitarbeiter
//      et les anfrage »
//
//  Jusqu'ici « Sakra anschreiben » envoyait un simple MESSAGE de chat : aucun
//  statut, pas de relance, et rien ne se refermait quand le LN arrivait. Une
//  réclamation devient donc une ANFRAGE à part entière :
//    · adressée aux VRAIS responsables (les Sakras, ou TOUTE l'équipe s'il n'y
//      en a aucun — même règle que istLnZustaendig / ln_zustaendig en base) ;
//    · visible côté Mitarbeiter à côté de ses autres Anträge ;
//    · refermée AUTOMATIQUEMENT dès que le LN est déposé ;
//    · relançable, avec trace de chaque relance.
//
//  Sidecar KV dédié (state:lnanfragen) — aucune clé v1 touchée.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { clean, uid, gleicherName } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js"; import { lnAnfrageErfuellt, lnAnfrageMaErfuelltAn } from "./anfrageErfuellt.js"; import { lnAnfrageGlockenAus, lnAnfrageAlteEmpfaengerAus } from "./anfrageGlocke.js"; export { lnAnfrageErfuellt }; export { lnAnfrageGlockeNachUpload } from "./anfrageGlocke.js"; import { lnAnfragenVorAnfordern } from "./anfrageErinnern.js";   // NUIT 1121 (M8.lnw) : la demande servie et sa cloche — règles dans ces deux fichiers, aucune ligne déplacée ici

export const LNANFRAGE_KEY = "state:lnanfragen";
export const LNANFRAGE_QK = ["ln", "anfragen"];

const melde = (n) => notificationsRepository.sende(n)
  .catch((e) => console.warn("[ln-anfrage] notification", e));

// 11.09.2026 — « TOUT doit être documentable ». Réclamer un Leistungsnachweis
// et refermer la réclamation étaient deux écritures MUETTES (relevé du
// `gate-sweep`, contrôle AUDIT) : la cloche partait au Sakra, la relance
// s'empilait (`mahnungen`), et rien n'en restait au journal universel — donc
// rien dans le Verlauf du LN-Management, ni dans sa documentation. Import
// DYNAMIQUE, comme chez `notifications` : ce sidecar est tiré par plusieurs
// écrans, on ne lui ajoute pas d'arête statique vers lib/.
/** Trace best-effort : un journal muet ne fait jamais échouer la réclamation. */
async function spure(e) {
  try {
    const { logEreignis, ohneWarten } = await import("../../lib/verlauf.js");
    const lauf = logEreignis({ domaene: "ln", ...e }); await ohneWarten(lauf);
  } catch (err) { console.warn("[ln-anfrage] Verlauf", err); }
}

const invalidate = () => {
  try { queryClient.invalidateQueries({ queryKey: LNANFRAGE_QK }); } catch { /* hors React */ }
};

const _lnAnfrageRepositoryRoh = {
  async list() { return (await sGet(LNANFRAGE_KEY, [])) || []; },

  /** Réclamer le LN d'une Baustellenbox. `empfaenger` = [{id, name}] : les
   *  Sakras, ou toute l'équipe s'il n'y en a pas (calculé par l'appelant à
   *  partir de la règle métier). Une réclamation OUVERTE sur la même box est
   *  RELANCÉE plutôt que dupliquée — sinon le MA reçoit dix fois la même. */
  /** @rueckweg erledigen — une réclamation se clôt quand le Nachweis arrive. */
  async anfordern({ key, tag, bi, titel, anr, von, bis, empfaenger = [], wer, ganzesTeam = false, clientRequestId = null, ohneGlocke = false, glocke = !ohneGlocke }) {
    if (!key) throw new Error("Baustellenbox fehlt");
    const liste = await lnAnfragenVorAnfordern(await this.list(), key);   // NUIT 1121 : la demande déjà SERVIE est soldée d'abord (anfrageErinnern.js, sous sa clé)
    const jetzt = new Date().toISOString();
    const offen = liste.find((a) => a.key === key && a.status === "offen");
    // 17.09.2026 (Gate Sweep ⑦) — DEUX CLICS NE FONT PAS DEUX RELANCES. Le
    // compteur `mahnungen` commande le ton du message et l'escalade : sans
    // cette garde, un doigt qui glisse envoyait « 2e Mahnung » à un homme qui
    // n'en avait reçu qu'une.
    if (offen && offen.letzteMahnung
      && Date.now() - Date.parse(offen.letzteMahnung) < 60000) return offen;
    // 18.10.2026 · train 4 — ET LE MÊME ENVOI N'EST PAS UNE RELANCE DU TOUT.
    // La borne couvrait la relance, pas la CRÉATION : le rejeu d'un
    // « anfordern » frais (double clic, F5) fabriquait une « Erinnerung » une
    // seconde après la demande (mesuré : mahnungen 0 → 1). Le temps ne peut
    // pas trancher ici — le banc be-2409 ⑤ dit qu'une re-demande DÉLIBÉRÉE
    // immédiate EST une Mahnung, et le banc gagne. C'est la CLEF DU
    // FORMULAIRE qui tranche (l'idiome de la maison) : la même clef est le
    // même geste ; un appelant sans clef garde le comportement d'hier.
    const ruf = clean(clientRequestId) || null;
    if (offen && ruf && offen.letzterRuf === ruf) return offen;

    const eintrag = offen
      ? { ...offen, mahnungen: (offen.mahnungen || 0) + 1, letzteMahnung: jetzt,
        empfaenger, ganzesTeam, letzterRuf: ruf }
      : { id: uid(), key, tag, bi: bi == null ? null : +bi,
        titel: clean(titel), anr: clean(anr) || null,
        von: von || null, bis: bis || null,
        empfaenger, ganzesTeam, status: "offen",
        mahnungen: 0, wer: clean(wer) || null, createdAt: jetzt, letzterRuf: ruf };

    await sSet(LNANFRAGE_KEY, offen
      ? liste.map((a) => (a.id === eintrag.id ? eintrag : a))
      : [...liste, eintrag]);
    invalidate(); lnAnfrageAlteEmpfaengerAus(offen, empfaenger);   // M10-B2 (04.12) : une relance vers d'autres destinataires retire les cloches des anciens (anfrageGlocke.js)
    // Une RELANCE n'est pas une première demande : l'entrée dit laquelle des
    // deux, et le rang de la relance. C'est ce qui se relit six mois plus tard
    // quand on demande pourquoi un Nachweis a mis trois semaines à arriver.
    await spure({
      aktion: offen ? "ln_anfrage_erinnert" : "ln_angefordert",
      akteur: clean(wer) || null, ref: eintrag.id,
      vorher: offen ? `Mahnung ${offen.mahnungen || 0}` : null,
      nachher: offen ? `Mahnung ${eintrag.mahnungen}` : "offen",
      details: { key, baustelle: eintrag.titel, anr: eintrag.anr,
        von: eintrag.von, bis: eintrag.bis, ganzesTeam,
        empfaenger: (empfaenger || []).map((e) => (e && e.name) || (e && e.id)).filter(Boolean).join(", ") },
    });

    // R3.3 : la cloche est lue par des gens — date allemande, pas l'ISO du magasin.
    const de = (x) => { const m = String(x || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]}` : clean(x); };
    const zeit = von && bis && von !== bis ? ` (${de(von)} → ${de(bis)})` : von ? ` (${de(von)})` : "";
    for (const e of empfaenger) {
      if (!e || !e.id || !glocke) continue;   // glocke false : eine gemeinsame Glocke je Person geht nebenan hinaus (lib/zwilling/loesen/erinnern.js)
      melde({
        an: "ma:" + e.id, typ: "ln_angefordert",
        prioritaet: eintrag.mahnungen ? "kritisch" : "wichtig",
        // id déterministe : une relance REMPLACE l'ancienne dans la cloche.
        id: "ln-anfrage:" + eintrag.id + ":" + e.id,   // 26.10 : le destinataire DANS l'id — un id commun gardait la cloche chez le dernier Sakra seulement
        titel: eintrag.mahnungen ? "Leistungsnachweis — Erinnerung" : "Leistungsnachweis angefordert",
        text: `${eintrag.titel}${zeit} — bitte den Leistungsnachweis hochladen.`
          + (ganzesTeam ? " (kein Sakra: das ganze Team ist zuständig)" : ""),
        ziel: { tab: "antr", bereich: "ln" },
      });
    }
    return eintrag;
  },

  /** Refermer la réclamation d'une box (dépôt du LN, ou clôture manuelle). */
  async erledigen({ key, grund = "eingereicht" }) {
    const liste = await this.list();
    const jetzt = new Date().toISOString();
    let geaendert = false;
    const neu = liste.map((a) => {
      if (a.key !== key || a.status !== "offen") return a;
      geaendert = true;
      return { ...a, status: "erledigt", erledigtAm: jetzt, erledigtGrund: grund };
    });
    if (!geaendert) return { geaendert: 0 };
    await sSet(LNANFRAGE_KEY, neu); lnAnfrageGlockenAus(liste, key);   // NUIT 1121 : close — la cloche de chaque destinataire tombe (tâche de fond)
    invalidate();
    await spure({
      aktion: "ln_anfrage_erledigt", ref: key,
      vorher: "offen", nachher: "erledigt", grund: clean(grund) || null,
      details: { key, erledigtAm: jetzt },
    });
    return { geaendert: 1 };
  },

  /** Réclamations ouvertes qui concernent CE Mitarbeiter (côté Anträge). */
  async fuerMitarbeiter(maId, name) {
    // n°321 : une réclamation qu'on ne rattache pas est une réclamation que
    // son destinataire ne voit jamais.
    const meine = (await this.list()).filter((a) => a.status === "offen"
      && (a.empfaenger || []).some((e) => (e && e.id && maId ? e.id === maId : !!(e && e.name && gleicherName(e.name, name)))));   // M3 AUDIT C16 (08.12) : un destinataire qui porte une id se reconnaît à son id — son homonyme (autre id) ne voit plus la demande ; le nom ne décide que sans id
    if (!meine.length) return meine;   // K7 25.12.2026 : rien d'ouvert pour cette personne → state:ln, que l'ouverture vient de lire, n'est pas relu
    let ln = null; if (lnAnfrageMaErfuelltAn()) { try { ln = await sGet("state:ln", {}); } catch { ln = null; } }   // NUIT 1121, sous ln:anfrage_ma_erfuellt_1121 (AUS : aucune lecture de plus) : state:ln (= LN_KEY, toujours écrit au dépôt) ; sans lecture, rien n'est caché
    return meine.filter((a) => !lnAnfrageErfuellt(a, ln));   // NUIT 1121 : il a livré APRÈS la demande — sa carte n'est plus « offen » (anfrageErfuellt.js)
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lnAnfrageRepository = seriellesRepository(LNANFRAGE_KEY, _lnAnfrageRepositoryRoh, { nurLesen: ["list", "fuerMitarbeiter"],
  // 17.09.2026 — domaine `ln`. Le Mitarbeiter qui reclame son Nachweis n'a
  // pas de profil Dispo : la garde se tait pour lui.
  // 24.09.2026 (bloc BE, decision de Proprietaire : « droit etroit ») — LES DEUX
  // PORTES DE LA RECLAMATION prennent `ln_anforderung` (roles.js) : `ln` plus
  // le Teamleiter. `anfordern` est celle des boutons « LN anfordern » /
  // « Erneut erinnern » ; `erledigen` est SON RETOUR (`@rueckweg`, l.56) — la
  // meme piece du meme magasin (`state:lnanfragen`), refermee quand le
  // Nachweis arrive.
  //
  // UN GESTE OUVERT SANS SON RETOUR N EN EST PAS UN. `erledigen` n a que deux
  // appelants dans tout le depot (ln/hooks.js, `lnSelbstHochladen` et
  // `lnAusDatencenter`), tous deux APRES `lnManagementRepository.lnHochladen`
  // — porte du domaine `dateien`, ou le Teamleiter est depuis le 03.09. Le
  // laisser sous `ln` faisait donc ECRIRE le LN puis REFUSER la cloture : la
  // reclamation restait « offen » avec sa cloche « kritisch » chez l homme, et
  // la propagation aux Baustellen de meme nom et meme A-Nummer
  // (`gleicheBaustellenLnRec`, Wortlaut 24.07) etait sautee.
  //
  // PERSONNE NE PERD RIEN, ET LE TEAMLEITER NE GAGNE QUE SON PROPRE GESTE : la
  // liste de `ln_anforderung` est celle de `ln` plus le seul profil que la
  // decision nomme, aucune porte ne ferme une reclamation autrement qu a
  // l arrivee d un LN, et fermer n est ni accepter, ni refuser, ni recevoir un
  // Nachweis — tout cela reste sous `ln`. Meme symetrie que
  // `tankbeleg_zuordnung` le matin meme : qui pose, defait.
  wache: torWache("ln", { je: { anfordern: "ln_anforderung", erledigen: "ln_anforderung" } }),
});
