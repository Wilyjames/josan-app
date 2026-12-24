// A1 SMART (24.12.2026, V5 §7.4.7) — « Merke dir für Hanau: … » : la leçon d'une Baustelle, écrite depuis le Wochenplan.
// La carte et la porte sont celles de la maison (modules/erfahrung, lib/erfahrung/repository.js) : le texte se relit, le Kunde et la source se cochent, puis un clic
// l'enregistre. Elle revient d'elle-même sous « Zu tun » (LehrenDerWoche.jsx) dès qu'une Baustelle de ce Kunde est au plan.
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben as darfBereich, schreibRechteAktuell, istProfil } from "../../../lib/roles.js";
import { LEHREN_BEREICH } from "../../../lib/erfahrung/lehren.js"; import { lehrenEigeneAn, nurEigeneLehren } from "../../../lib/erfahrung/lehrenEigen1224.js";
import { baustellenDerWoche } from "../../erfahrung/lageQuellen.js";
import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx";

export function LehreAntwort({ befehl, week, stammdaten }) {
  const [stand, setStand] = useState(null), drole = (verlaufAkteur() || {}).drole || "";
  const kontext = useMemo(() => { const b = baustellenDerWoche(week).find((x) => x.name === befehl.baustelle); return { baustelle: befehl.baustelle, kunde: (b && b.kunde) || null }; }, [week, befehl.baustelle]);
  const wochen = useMemo(() => [week], [week]), darf = !!drole && istProfil(drole) && (darfBereich(LEHREN_BEREICH, drole, schreibRechteAktuell()) || nurEigeneLehren(drole));
  return (
    <div className="ps-luecke" data-anker="planung.satz-lehre">
      <b>{befehl.baustelle}{kontext.kunde ? ` · ${kontext.kunde}` : ""}</b>
      {befehl.text && !darf ? <p className="ps-satz ps-offen">{tt(lehrenEigeneAn() ? "Eine Lehre festhalten darf dein Profil nicht. Einsatzleitung, Teamleiter, Geschäftsführung und Administrator dürfen es." : "Eine Lehre festhalten darf dein Profil nicht. Teamleiter, Geschäftsführung und Administrator dürfen es.")}</p> : null}
      {befehl.text && darf && !kontext.kunde ? <p className="ps-satz ps-offen">{tt("Für diese Baustelle ist kein Kunde eingetragen. Eine Lehre gilt immer für einen Kunden.")}</p> : null}
      {stand ? <p className={"ps-satz " + (stand.fehler ? "ps-offen" : "ps-klar")} role="status">{stand.text}</p> : null}
      <ErfahrungAbschnitt bereich="plan" titel="Lehren" kontext={kontext} weeks={wochen} stammdaten={stammdaten} archiv="auf-klick" vorText={befehl.text} toast={(text, art) => setStand({ text, fehler: art === "err" })} />
    </div>
  );
}
