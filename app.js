
const DEFAULTS = {
  Colin: {emoji:"🦊", xp:0, streak:0, lastPractice:null, sessions:0, minutes:0, level:1},
  Charlie:{emoji:"🐯", xp:0, streak:0, lastPractice:null, sessions:0, minutes:0, level:1},
  Casey:{emoji:"🐸", xp:0, streak:0, lastPractice:null, sessions:0, minutes:0, level:1}
};
const SKILLS = ["reading","rhythm","ear","technique","coordination","creativity"];
const SKILL_LABELS = {reading:"Note Reading",rhythm:"Rhythm",ear:"Ear",technique:"Technique",coordination:"Two Hands",creativity:"Creativity"};
const EXERCISES = [
  {id:"find-c", skill:"reading", icon:"🔎", title:"Find the C", desc:"Find and play middle C three times.", target:["C4","C4","C4"], min:0, max:45},
  {id:"steps-up", skill:"reading", icon:"🪜", title:"Step Up", desc:"Play C D E F G slowly and evenly.", target:["C4","D4","E4","F4","G4"], min:10, max:60},
  {id:"steps-down", skill:"reading", icon:"🪜", title:"Step Down", desc:"Play G F E D C slowly and evenly.", target:["G4","F4","E4","D4","C4"], min:20, max:70},
  {id:"steady-c", skill:"rhythm", icon:"🥁", title:"Steady Beat", desc:"Play C four times like a marching beat.", target:["C4","C4","C4","C4"], min:0, max:55},
  {id:"copy-3", skill:"ear", icon:"👂", title:"Copy the Pattern", desc:"Listen to the pattern, then copy C E G.", target:["C4","E4","G4"], min:15, max:70},
  {id:"five-fingers", skill:"technique", icon:"✋", title:"Five-Finger Walk", desc:"Right hand: C D E F G and back.", target:["C4","D4","E4","F4","G4","F4","E4","D4","C4"], min:20, max:75},
  {id:"left-walk", skill:"technique", icon:"🤚", title:"Left-Hand Walk", desc:"Left hand: C D E F G and back.", target:["C3","D3","E3","F3","G3","F3","E3","D3","C3"], min:25, max:80},
  {id:"skip", skill:"reading", icon:"🦘", title:"Skip Notes", desc:"Play C E G E C.", target:["C4","E4","G4","E4","C4"], min:30, max:80},
  {id:"chord-c", skill:"coordination", icon:"🏰", title:"C Chord Power", desc:"Play C E G together, then separately.", target:["C4","E4","G4"], min:35, max:85},
  {id:"improv", skill:"creativity", icon:"✨", title:"Make Your Own Ending", desc:"Use any five white keys to invent a tiny ending.", target:null, min:0, max:100}
];
function db(){
  let d = JSON.parse(localStorage.getItem("pianoQuest")||"null");
  if(!d){
    d={profiles:{}};
    Object.entries(DEFAULTS).forEach(([name,p])=>{
      d.profiles[name]={...p,skills:Object.fromEntries(SKILLS.map(s=>[s,10])),history:[],mastery:{},rewards:{stars:0,badges:[]}};
    });
    save(d);
  }
  return d;
}
function save(d){localStorage.setItem("pianoQuest",JSON.stringify(d))}
function today(){return new Date().toISOString().slice(0,10)}
function dayDiff(a,b){return Math.round((new Date(b)-new Date(a))/86400000)}
function levelFromXp(xp){return Math.floor(xp/500)+1}
function selectQuest(p){
  const weak=[...SKILLS].sort((a,b)=>p.skills[a]-p.skills[b]);
  const history = p.history.slice(-12);
  const seen = new Set(history.map(h=>h.id));
  let pool=EXERCISES.filter(e=>p.skills[e.skill]>=e.min && p.skills[e.skill]<=e.max);
  const chosen=[];
  for(const skill of weak.slice(0,2)){
    const c=pool.find(e=>e.skill===skill && !chosen.includes(e) && (!seen.has(e.id)||Math.random()>.45));
    if(c) chosen.push(c);
  }
  const review=EXERCISES.filter(e=>p.mastery[e.id] && (Date.now()-p.mastery[e.id].last)>86400000*2);
  if(review.length) chosen.push(review[Math.floor(Math.random()*review.length)]);
  const stretch=EXERCISES.filter(e=>p.skills[e.skill]+12>=e.min && p.skills[e.skill]<e.max && !chosen.includes(e));
  if(stretch.length) chosen.push(stretch[Math.floor(Math.random()*stretch.length)]);
  if(!chosen.find(e=>e.skill==="creativity")) chosen.push(EXERCISES.find(e=>e.id==="improv"));
  return chosen.slice(0,5);
}
let current=null, quests=[], modal=null;
function renderHome(){
  const d=db();
  app.innerHTML=`
    <div class="topbar"><div><div class="brand">🎹 Piano Quest</div><div class="sub">Choose your player</div></div><button class="btn ghost small" onclick="parentView()">Parent Zone</button></div>
    <div class="grid">${Object.entries(d.profiles).map(([n,p])=>`
      <div class="card profile" onclick="openProfile('${n}')">
        <div><div class="avatar">${p.emoji}</div><div class="name">${n}</div></div>
        <div class="stats"><span class="pill">Level ${levelFromXp(p.xp)}</span><span class="pill">${p.xp} XP</span><span class="pill">🔥 ${p.streak}</span><span class="pill">⭐ ${p.rewards.stars}</span></div>
      </div>`).join("")}</div>`;
}
function openProfile(name){
  current=name; const d=db(), p=d.profiles[name]; quests=selectQuest(p);
  renderProfile();
}
function renderProfile(){
  const p=db().profiles[current];
  const next=500-(p.xp%500);
  app.innerHTML=`
   <div class="topbar"><button class="btn ghost small" onclick="renderHome()">← Players</button><div class="smallcap">🔥 ${p.streak} day streak</div></div>
   <div class="card hero"><h1>${p.emoji} ${current}'s Piano Quest</h1><p>Level ${levelFromXp(p.xp)} · ${p.xp} XP · ${next} XP to next level</p><div class="progress"><div style="width:${(p.xp%500)/5}%"></div></div></div>
   <div class="two">
    <div>
      <div class="smallcap" style="margin:4px 0 10px">Today's quest · about 10–15 min</div>
      <div class="quest-list">${quests.map((q,i)=>`
       <div class="card quest"><div class="icon">${q.icon}</div><div><h3>${q.title}</h3><p>${q.desc}</p></div><button class="btn small" onclick="startExercise(${i})">Play</button></div>`).join("")}</div>
    </div>
    <div class="card">
      <div class="smallcap">Skill powers</div><div class="skills" style="margin-top:16px">
      ${SKILLS.map(s=>`<div class="skillrow"><span>${SKILL_LABELS[s]}</span><div class="skillbar"><div style="width:${p.skills[s]}%"></div></div><b>${p.skills[s]}</b></div>`).join("")}
      </div>
      <div class="notice" style="margin-top:18px">Quests adapt automatically toward weaker skills, review older skills, and add stretch challenges as ${current} improves.</div>
    </div>
   </div>
   <div class="footer-actions"><button class="btn secondary" onclick="freePlay()">✨ Free Play</button><button class="btn secondary" onclick="finishSession()">🏁 Finish Session</button></div>`;
}
function startExercise(i){
  const q=quests[i]; modal={q,i};
  const target=q.target ? q.target.join(" · ") : "Anything you invent";
  document.body.insertAdjacentHTML("beforeend",`<div class="modal" id="exerciseModal"><div class="card">
    <button class="btn ghost small close" onclick="closeModal()">✕</button>
    <div class="smallcap">${SKILL_LABELS[q.skill]}</div><h2>${q.icon} ${q.title}</h2><p>${q.desc}</p>
    <div class="listenbox"><div class="smallcap">Target</div><div style="font-size:24px;font-weight:900;margin-top:8px">${target}</div></div>
    <div class="kbd">${["C","D","E","F","G","A","B","C"].map(x=>`<div class="white">${x}</div>`).join("")}</div>
    ${q.target?`<button class="btn" style="width:100%" onclick="listenAttempt()">🎙️ Listen to Me</button>`:`<button class="btn good" style="width:100%" onclick="scoreCreativity()">✨ I Made Something!</button>`}
    <div id="listenResult" style="margin-top:14px"></div>
  </div></div>`);
}
function closeModal(){document.getElementById("exerciseModal")?.remove();modal=null}
async function listenAttempt(){
  const out=document.getElementById("listenResult");
  out.innerHTML=`<div class="notice">Listening… play the notes one at a time. You have about 8 seconds.</div><div class="meter" style="margin-top:10px"><div id="meterfill"></div></div>`;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const src=ctx.createMediaStreamSource(stream);
    const analyser=ctx.createAnalyser(); analyser.fftSize=2048; src.connect(analyser);
    const buf=new Float32Array(analyser.fftSize);
    const heard=[]; let lastNote=null,lastT=0; const start=performance.now();
    function detectPitch(){
      analyser.getFloatTimeDomainData(buf);
      const pitch=autoCorrelate(buf,ctx.sampleRate);
      if(pitch>0){
        const note=freqToNote(pitch);
        const now=performance.now();
        if(note && (note!==lastNote || now-lastT>450)){
          heard.push({note,t:now-start}); lastNote=note; lastT=now;
        }
      }
      const f=document.getElementById("meterfill"); if(f) f.style.width=Math.min(100,(performance.now()-start)/80)+"%";
      if(performance.now()-start<8000) requestAnimationFrame(detectPitch);
      else finishListening(heard,ctx,stream);
    }
    detectPitch();
  }catch(e){
    out.innerHTML=`<div class="notice">Microphone access is needed for listening. On iPad, allow microphone access for this site in Safari settings.</div>`;
  }
}
function autoCorrelate(buf,sr){
  let SIZE=buf.length, rms=0;
  for(let i=0;i<SIZE;i++) rms+=buf[i]*buf[i];
  rms=Math.sqrt(rms/SIZE); if(rms<0.015) return -1;
  let r1=0,r2=SIZE-1,th=.2;
  for(let i=0;i<SIZE/2;i++) if(Math.abs(buf[i])<th){r1=i;break}
  for(let i=1;i<SIZE/2;i++) if(Math.abs(buf[SIZE-i])<th){r2=SIZE-i;break}
  buf=buf.slice(r1,r2); SIZE=buf.length;
  let c=new Array(SIZE).fill(0);
  for(let i=0;i<SIZE;i++) for(let j=0;j<SIZE-i;j++) c[i]+=buf[j]*buf[j+i];
  let d=0; while(c[d]>c[d+1]) d++;
  let max=-1,pos=-1; for(let i=d;i<SIZE;i++) if(c[i]>max){max=c[i];pos=i}
  let T0=pos; return sr/T0;
}
function freqToNote(f){
  const midi=Math.round(69+12*Math.log2(f/440)); if(midi<36||midi>84) return null;
  const names=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  return names[midi%12]+(Math.floor(midi/12)-1);
}
function finishListening(heard,ctx,stream){
  stream.getTracks().forEach(t=>t.stop()); ctx.close();
  const q=modal.q, target=q.target, seq=heard.map(x=>x.note);
  // remove immediate duplicate detector noise
  const cleaned=[]; seq.forEach(n=>{if(cleaned[cleaned.length-1]!==n) cleaned.push(n)});
  let match=0, ti=0;
  for(const n of cleaned){ if(n===target[ti]){match++;ti++; if(ti>=target.length) break;} }
  const noteScore=Math.round(100*match/target.length);
  let rhythmScore=70;
  if(heard.length>=2){
    const times=heard.slice(0,target.length).map(x=>x.t);
    const gaps=times.slice(1).map((t,i)=>t-times[i]);
    if(gaps.length){
      const avg=gaps.reduce((a,b)=>a+b,0)/gaps.length;
      const variance=gaps.reduce((a,b)=>a+Math.abs(b-avg),0)/gaps.length;
      rhythmScore=Math.max(40,Math.round(100-variance/avg*100));
    }
  }
  const score=Math.round(noteScore*.72+rhythmScore*.28);
  updateProgress(q,score);
  const out=document.getElementById("listenResult");
  out.innerHTML=`<div class="card" style="background:#121723"><h3>${score>=85?"⭐⭐⭐ Great playing!":score>=65?"⭐⭐ Almost!":"⭐ Good try!"}</h3>
    <p><b>Notes:</b> ${noteScore}% &nbsp; <b>Steady beat:</b> ${rhythmScore}%</p>
    <p class="sub">${score>=85?"That one is looking strong.":score>=65?"Try it once more, a little slower.":"Slow it down and aim for one correct note at a time."}</p>
    <div class="footer-actions"><button class="btn secondary small" onclick="listenAttempt()">Try Again</button><button class="btn good small" onclick="closeModal();renderProfile()">Done</button></div></div>`;
}
function scoreCreativity(){
  updateProgress(modal.q,85);
  document.getElementById("listenResult").innerHTML=`<div class="card" style="background:#121723"><h3>✨ Creativity XP!</h3><p>You made your own music. That counts.</p><button class="btn good small" onclick="closeModal();renderProfile()">Done</button></div>`;
}
function updateProgress(q,score){
  const d=db(), p=d.profiles[current];
  const old=p.skills[q.skill];
  const delta=score>=90?4:score>=75?3:score>=60?1:0;
  p.skills[q.skill]=Math.min(100,old+delta);
  const earned=score>=90?60:score>=75?45:score>=60?30:15;
  p.xp+=earned; p.rewards.stars+=score>=90?3:score>=70?2:1;
  p.history.push({date:Date.now(),id:q.id,score,skill:q.skill});
  if(score>=85) p.mastery[q.id]={score,last:Date.now()};
  save(d);
}
function freePlay(){
  const q=EXERCISES.find(e=>e.id==="improv");
  modal={q,i:-1}; startExercise(quests.findIndex(e=>e.id==="improv"));
}
function finishSession(){
  const d=db(),p=d.profiles[current], t=today();
  if(p.lastPractice!==t){
    if(p.lastPractice && dayDiff(p.lastPractice,t)===1) p.streak+=1; else p.streak=1;
    p.lastPractice=t;p.sessions+=1;p.minutes+=12;p.xp+=50;
  }
  save(d);
  app.innerHTML=`<div class="card center" style="margin-top:12vh"><div style="font-size:70px">🏆</div><h1>Quest Complete!</h1><p>${current} earned a practice bonus.</p><div style="font-size:36px;font-weight:900;margin:20px">+50 XP</div><button class="btn" onclick="renderHome()">Back to Players</button></div>`;
}
function parentView(){
 const d=db();
 app.innerHTML=`<div class="topbar"><button class="btn ghost small" onclick="renderHome()">← Back</button><div class="brand" style="font-size:30px">Parent Zone</div></div>
 <div class="grid">${Object.entries(d.profiles).map(([n,p])=>`<div class="card"><h2>${p.emoji} ${n}</h2><p>${p.sessions} sessions · ${p.minutes} min · ${p.xp} XP</p>
 ${SKILLS.map(s=>`<div class="skillrow"><span>${SKILL_LABELS[s]}</span><div class="skillbar"><div style="width:${p.skills[s]}%"></div></div><b>${p.skills[s]}</b></div>`).join("")}</div>`).join("")}</div>
 <div class="card" style="margin-top:16px"><h2>Reward Ladder</h2>
 <div class="reward"><span>⭐ 20 stars</span><span>Choose dessert</span></div>
 <div class="reward"><span>⭐ 40 stars</span><span>Choose family movie</span></div>
 <div class="reward"><span>⭐ 75 stars</span><span>Small reward</span></div>
 <div class="reward"><span>⭐ 150 stars</span><span>Big experience</span></div>
 <div class="footer-actions"><button class="btn secondary small" onclick="exportData()">Export Progress</button><button class="btn ghost small" onclick="resetAll()">Reset All</button></div></div>`;
}
function exportData(){
 const blob=new Blob([JSON.stringify(db(),null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="piano-quest-progress.json";a.click();
}
function resetAll(){ if(confirm("Reset all three players and erase progress?")){localStorage.removeItem("pianoQuest");renderHome()} }
renderHome();

if('serviceWorker' in navigator){navigator.serviceWorker.register('./service-worker.js').catch(()=>{});}
