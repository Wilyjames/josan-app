// ============================================================
//  Kalender — grille mensuelle des tâches (partagé).
//  Utilisé par TodoEcke (Meine Aufgaben — tâches perso) ET par AlleAufgaben
//  (Teamleiter/GF — tâches de TOUS les profils). Reçoit `kal` = todosKalender(...)
//  (todo/logic.js) : { label, wochen:[[{iso,tag,imMonat,heute,offen,ueberfaellig,todos[]}…]] }.
// ============================================================
const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export default function Kalender({ kal, selIso, onNav, onPick }) {
  return (
    <div className="td-cal">
      <div className="td-cal-h no-print">
        <button className="btn-ghost sm" onClick={() => onNav(-1)}>‹</button>
        <b>{kal.label}</b>
        <button className="btn-ghost sm" onClick={() => onNav(1)}>›</button>
      </div>
      <div className="td-cal-grid">
        {WT.map((w) => <div key={w} className="td-cal-wd">{w}</div>)}
        {kal.wochen.flat().map((z) => {
          const kritisch = z.todos.some((t) => t.prioritaet === "kritisch" && (t.status === "offen" || t.status === "in_arbeit"));
          const cls = ["td-cal-d"];
          if (!z.imMonat) cls.push("aus");
          if (z.heute) cls.push("heute");
          if (z.iso === selIso) cls.push("sel");
          if (z.ueberfaellig) cls.push("ueber");
          else if (kritisch) cls.push("krit");
          else if (z.offen) cls.push("hat");
          return (
            <button key={z.iso} className={cls.join(" ")} onClick={() => onPick(z.iso === selIso ? null : z.iso)}>
              <span className="td-cal-n">{z.tag}</span>
              {z.todos.length > 0 && <span className="td-cal-b">{z.todos.length}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
