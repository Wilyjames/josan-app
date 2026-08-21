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
import { queryClient } from "../../data/queryClient.js";
import { clean, uid, gleicherName } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";

export const LNANFRAGE_KEY = "state:lnanfragen";
export const LNANFRAGE_QK = ["ln", "anfragen"];

const melde = (n) => notificationsRepository.sende(n)
  .catch((e) => console.warn("[ln-anfrage] notification", e));

const invalidate = () => {
  try { queryClient.invalidateQueries({ queryKey: LNANFRAGE_QK }); } catch { /* hors React */ }
};

const _lnAnfrageRepositoryRoh = {
  async list() { return (await sGet(LNANFRAGE_KEY, [])) || []; },

  /** Réclamer le LN d'une Baustellenbox. `empfaenger` = [{id, name}] : les
   *  Sakras, ou toute l'équipe s'il n'y en a pas (calculé par l'appelant à
   *  partir de la règle métier). Une réclamation OUVERTE sur la même box est
   *  RELANCÉE plutôt que dupliquée — sinon le MA reçoit dix fois la même. */
  async anfordern({ key, tag, bi, titel, anr, von, bis, empfaenger = [], wer, ganzesTeam = false }) {
    if (!key) throw new Error("Baustellenbox fehlt");
    const liste = await this.list();
    const jetzt = new Date().toISOString();
    const offen = liste.find((a) => a.key === key && a.status === "offen");

    const eintrag = offen
      ? { ...offen, mahnungen: (offen.mahnungen || 0) + 1, letzteMahnung: jetzt,
        empfaenger, ganzesTeam }
      : { id: uid(), key, tag, bi: bi == null ? null : +bi,
        titel: clean(titel), anr: clean(anr) || null,
        von: von || null, bis: bis || null,
        empfaenger, ganzesTeam, status: "offen",
        mahnungen: 0, wer: clean(wer) || null, createdAt: jetzt };

    await sSet(LNANFRAGE_KEY, offen
      ? liste.map((a) => (a.id === eintrag.id ? eintrag : a))
      : [...liste, eintrag]);
    invalidate();

    const zeit = von && bis && von !== bis ? ` (${von} → ${bis})` : von ? ` (${von})` : "";
    for (const e of empfaenger) {
      if (!e || !e.id) continue;
      melde({
        an: "ma:" + e.id, typ: "ln_angefordert",
        prioritaet: eintrag.mahnungen ? "kritisch" : "wichtig",
        // id déterministe : une relance REMPLACE l'ancienne dans la cloche.
        id: "ln-anfrage:" + eintrag.id,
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
    await sSet(LNANFRAGE_KEY, neu);
    invalidate();
    return { geaendert: 1 };
  },

  /** Réclamations ouvertes qui concernent CE Mitarbeiter (côté Anträge). */
  async fuerMitarbeiter(maId, name) {
    const liste = await this.list();
    return liste.filter((a) => a.status === "offen"
      // n°321 : une réclamation qu'on ne rattache pas est une réclamation que
      // son destinataire ne voit jamais.
      && (a.empfaenger || []).some((e) => (e.id && e.id === maId) || (e.name && gleicherName(e.name, name))));
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const lnAnfrageRepository = seriellesRepository(LNANFRAGE_KEY, _lnAnfrageRepositoryRoh, { nurLesen: ["list", "fuerMitarbeiter"] });
