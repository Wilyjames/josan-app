// ============================================================
//  fzteam (hm72/bju8, option A) — le montage de TeamFahrzeuge pour la vue
//  « fzteam » du Teamleiter : lit le Fuhrpark (même requête que le module,
//  aucune écriture), retrouve la fiche du Teamleiter (mitarbeiter_id du
//  compte, sinon e-mail) et son équipe de la semaine (teamDerWoche).
//  La vue n'existe que sous read_from["fuhrpark:team_sicht"]="ein" (lib/roles.js).
// ============================================================
import { useFuhrpark } from "../hooks.js";
import { eigeneAkte } from "../../../lib/profil-laden.js";
import { teamDerWoche } from "../teamDerWoche.js";
import TeamFahrzeuge from "./TeamFahrzeuge.jsx";

export default function TeamFahrzeugeAnsicht({ data, account = null, now = new Date() }) {
  const fp = useFuhrpark();
  const ich = eigeneAkte({ mitarbeiterId: account?.mitarbeiter_id ?? null, email: account?.email || "", mitarbeiter: data?.stammdaten?.mitarbeiter || [] });
  const team = teamDerWoche({ weeks: data?.weeks || [], ich, jetzt: now });
  return <TeamFahrzeuge fp={fp} team={team} now={now} />;
}
