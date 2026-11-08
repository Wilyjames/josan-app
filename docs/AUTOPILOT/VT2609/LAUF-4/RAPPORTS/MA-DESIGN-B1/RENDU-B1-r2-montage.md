# RENDU B1-r2 · ligne de montage (jeton A L663/L20012, sur tête ACCEPTÉE seulement)

Compte de lignes d'App.jsx inchangé (deux lignes modifiées, aucune ajoutée).

**L663** — ajouter en fin de ligne :

```js
 const TeamMaB1=faul(()=>import("../modules/maTeamB1/TeamMaB1.jsx")); import { teamAlt } from "../modules/maTeamB1/teamSchalter.js";
```

**L20012** — avant :

```jsx
      {tab==="chat"&&<MaChat data={data} name={name} me={me} msgs={msgsSicht} setMsgs={setMsgsSicht} toast={toast} einreichen={(z)=>{if(!z)return;if(z.tab)return setTab(z.tab);if(nurLesen)return;if(z.modal)return setModal(z.modal);if(z.bereich){setTab("antr");setAntrOeffne({bereich:z.bereich,t:Date.now()});}}} viewAs={viewAs} nurLesen={nurLesen}/>}
```

après (repli MaChat obligatoire : localStorage `ma.team` = `alt`) :

```jsx
      {tab==="chat"&&(teamAlt()?<MaChat data={data} name={name} me={me} msgs={msgsSicht} setMsgs={setMsgsSicht} toast={toast} einreichen={(z)=>{if(!z)return;if(z.tab)return setTab(z.tab);if(nurLesen)return;if(z.modal)return setModal(z.modal);if(z.bereich){setTab("antr");setAntrOeffne({bereich:z.bereich,t:Date.now()});}}} viewAs={viewAs} nurLesen={nurLesen}/>:<TeamMaB1 data={data} name={name} me={me} msgs={msgsSicht} setMsgs={setMsgsSicht} toast={toast} einreichen={(z)=>{if(!z)return;if(z.tab)return setTab(z.tab);if(nurLesen)return;if(z.modal)return setModal(z.modal);if(z.bereich){setTab("antr");setAntrOeffne({bereich:z.bereich,t:Date.now()});}}} viewAs={viewAs} nurLesen={nurLesen} tt={tt}/>)}
```

TeamMaB1 reçoit les MÊMES props que MaChat (data, name, me, msgs, setMsgs, toast, einreichen, viewAs, nurLesen) + tt.
Les props `onMitteilungen` (ouvrir la cloche) restent facultatives : sans elle, le segment « Mitteilungen » ne fait rien.
