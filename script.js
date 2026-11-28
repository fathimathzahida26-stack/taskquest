const $ = id => document.getElementById(id);
let gameActive = false, tapCount = 0, tapTimer = null, memoryPattern = [], memoryStep = 0;
// Demo-only login gate: any non-empty username/password opens the app.
$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!$("loginName").value.trim() || !$("loginPassword").value) return;
  document.body.classList.remove("app-locked");
  $("loginScreen").classList.add("hidden");
  toast(`Welcome, ${$("loginName").value.trim()}! Your procrastination awaits.`);
});
let focusInterval = null, focusRemaining = 0, focusTotal = 0, focusPaused = false;
let adInterval = null, adRemaining = 15;
let stats = JSON.parse(localStorage.getItem("taskquest_stats") || '{"quests":0,"wins":0,"minutes":0}');
function updateStats(){ $("questCount").textContent=stats.quests; $("winsCount").textContent=stats.wins; $("minutesCount").textContent=stats.minutes; localStorage.setItem("taskquest_stats",JSON.stringify(stats)); }
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200);}
let mandatoryGames = ["goblin","forbidden","excuses"];
let gameStage = 0;
function beginGame(){
 const task=$("taskName").value.trim();if(!task){$("taskName").focus();toast("Enter a task first to begin your quest.");return;}
 $("unlockedCard").classList.add("hidden");$("focusCard").classList.add("hidden");gameActive=true;gameStage=0;
 mandatoryGames=["goblin","forbidden","excuses"].sort(()=>Math.random()-.5);launchMandatoryGame();
}
function launchMandatoryGame(){
 gameActive=true;const names={goblin:"Catch the Procrastination Goblin",forbidden:"The Forbidden Button",excuses:"Excuse Whack-a-Mole"};const game=mandatoryGames[gameStage];
 $("gameStatus").textContent=`Mandatory game ${gameStage+1} of 3`;$ ("gameTitle").textContent=names[game];
 if(game==="goblin")setupGoblin();else if(game==="forbidden")setupForbidden();else setupExcuses();
}
function setupGoblin(){
 let caught=0;const taunts=["Too slow! Your assignment has grown a beard.","I was hiding in your 47th open tab!","Catch me after one more reel.","Your motivation is buffering.","I have submitted a leave request!"];
 $("gameArea").innerHTML=`<div class="game-content funny-game"><div class="game-emoji">👺</div><h3>Catch the Procrastination Goblin!</h3><p>The goblin stole your motivation. Catch it 7 times before it files a complaint.</p><div class="funny-score" id="goblinScore">Goblin caught: 0 / 7</div><button class="goblin-target" id="goblinTarget">👺<span>CLICK ME</span></button><p id="goblinTaunt">“You can't catch me. I have tenure in the Department of Delay!”</p></div>`;
 $("goblinTarget").onclick=()=>{if(!gameActive)return;caught++;$("goblinScore").textContent=`Goblin caught: ${caught} / 7`;$ ("goblinTarget").textContent=["😵","👺","🙃","👹","🫠"][caught%5];$("goblinTaunt").textContent=taunts[Math.floor(Math.random()*taunts.length)];if(caught>=7){winGame();return;}setTimeout(()=>{if(gameActive)$ ("goblinTarget").textContent="👺";},250);};
}
function setupForbidden(){
 let countdown=3;$("gameArea").innerHTML=`<div class="game-content funny-game"><div class="game-emoji">🚨</div><h3>The Forbidden Button</h3><p>DO NOT PRESS the button. Wait until the app officially gives you permission.</p><div class="funny-score" id="forbiddenStatus">Permission arriving in 3...</div><button class="forbidden-btn" id="forbiddenBtn" disabled>DO NOT PRESS</button><p id="forbiddenTaunt">The button is judging your life choices.</p></div>`;
 const btn=$("forbiddenBtn");const timer=setInterval(()=>{if(!gameActive){clearInterval(timer);return;}countdown--;if(countdown>0){$("forbiddenStatus").textContent=`Permission arriving in ${countdown}...`;}else{clearInterval(timer);$("forbiddenStatus").textContent="PERMISSION GRANTED. Press it. You know you want to.";btn.disabled=false;btn.textContent="PRESS FOR ABSOLUTELY NO REASON";}},800);
 btn.onclick=()=>{if(!gameActive||btn.disabled)return;btn.disabled=true;$("forbiddenTaunt").textContent="You pressed it. Nothing happened. As promised.";setTimeout(()=>{if(gameActive)winGame();},900);};
}
function setupExcuses(){
 let whacked=0;const targets=["📱","🛌","🍪","🎮","🌀","🦥"],labels=["One more reel!","Nap first!","Snack emergency!","Just one game!","Existential spiral!","I'll do it tomorrow!"];
 $("gameArea").innerHTML=`<div class="game-content funny-game"><div class="game-emoji">🔨</div><h3>Excuse Whack-a-Mole</h3><p>Whack 6 excuses before they multiply. Tap any excuse to send it to the Department of Nope.</p><div class="funny-score" id="excuseScore">Excuses eliminated: 0 / 6</div><div class="excuse-grid" id="excuseGrid">${targets.map((e,i)=>`<button class="excuse-target" data-i="${i}"><span>${e}</span><small>${labels[i]}</small></button>`).join("")}</div><p id="excuseTaunt">Your excuses have unionized. Break up the meeting.</p></div>`;
 document.querySelectorAll(".excuse-target").forEach(btn=>btn.onclick=()=>{if(!gameActive||btn.classList.contains("whacked"))return;btn.classList.add("whacked");btn.innerHTML=`<span>💥</span><small>Excuse rejected</small>`;whacked++;$("excuseScore").textContent=`Excuses eliminated: ${whacked} / 6`;$ ("excuseTaunt").textContent=["The excuse has been sent to HR.","Your laziness has left the chat.","One less obstacle between you and the task.","The Department of Nope approves.","Excuse successfully bonked."][Math.floor(Math.random()*5)];if(whacked>=6)winGame();});
}
function winGame(){
 if(!gameActive)return;gameActive=false;stats.wins++;updateStats();gameStage++;
 if(gameStage<3){$("gameStatus").textContent=`Game ${gameStage} cleared — next up!`;$ ("gameArea").innerHTML=`<div class="game-content"><div class="game-emoji">🎟️</div><h3>Game ${gameStage} of 3 completed!</h3><p>One nonsense checkpoint cleared. Your task is still locked.</p><p class="auto-next">Next mandatory game loading…</p></div>`;toast(`Game ${gameStage} complete! Moving to the next mandatory game.`);setTimeout(()=>{if(gameStage<3)launchMandatoryGame();},1200);return;}
 stats.quests++;updateStats();$("gameStatus").textContent="All 3 games conquered!";$ ("gameArea").innerHTML=`<div class="game-content"><div class="game-emoji">🏆🎉</div><h3>All 3 mandatory games completed!</h3><p>The task is finally unlocked. The Nonsense Committee is proud (for no reason).</p></div>`;
 $("unlockedTask").textContent=$("taskName").value.trim();$("unlockedCard").classList.remove("hidden");$("unlockedCard").scrollIntoView({behavior:"smooth",block:"center"});toast("All 3 games cleared! Quest unlocked.");
}
$("startGame").onclick=beginGame;
$("startFocus").onclick=()=>{
  // Every focus session is preceded by a deliberately pointless 15-second fake ad.
  clearInterval(adInterval);clearInterval(focusInterval);adRemaining=15;
  const ads=[
    {emoji:"🧃",title:"Try Procrastination Juice™",copy:"The only drink that gives you energy to avoid the thing you need to do.",foot:"Side effects include opening 47 tabs and forgetting why."},
    {emoji:"🛋️",title:"Introducing Executive Nap Pillow",copy:"For people who need a quick nap before their 1-minute focus session.",foot:"Now with 300% more excuses. Not approved by any pillow authority."},
    {emoji:"📎",title:"Premium Paperclip Plus",copy:"It clips papers together. That's literally the entire product.",foot:"Upgrade to Premium for a second paperclip. Terms are unnecessarily long."}
  ];
  let adIndex=0;
  const renderAd=()=>{$("fakeAdEmoji").textContent=ads[adIndex].emoji;$ ("fakeAdTitle").textContent=ads[adIndex].title;$ ("fakeAdCopy").textContent=ads[adIndex].copy;$ ("fakeAdFoot").textContent=ads[adIndex].foot;};
  renderAd();$("adCountdown").textContent=adRemaining;$ ("fakeAdProgress").style.width="0%";
  $("fakeAdOverlay").classList.remove("hidden");
  adInterval=setInterval(()=>{
    adRemaining--;$ ("adCountdown").textContent=adRemaining;
    // Rotate to another fake ad at 10 seconds remaining.
    if(adRemaining===10){adIndex++;renderAd();}
    $("fakeAdProgress").style.width=`${((15-adRemaining)/15)*100}%`;
    if(adRemaining<=0){clearInterval(adInterval);$("fakeAdOverlay").classList.add("hidden");startFocusTimer();}
  },1000);
};
function startFocusTimer(){
  focusTotal=Number($("duration").value)*60;focusRemaining=focusTotal;focusPaused=false;
  $("focusTask").textContent=$("taskName").value.trim();$("focusCard").classList.remove("hidden");$("focusCard").scrollIntoView({behavior:"smooth",block:"center"});
  renderTimer();clearInterval(focusInterval);focusInterval=setInterval(()=>{if(focusPaused)return;focusRemaining--;renderTimer();if(focusRemaining<=0){clearInterval(focusInterval);stats.minutes+=Number($("duration").value);updateStats();$("focusMessage").textContent="Session complete! You made time for your task. 🎉";showFunnyVideo();toast("Focus session completed! Enjoy your ridiculous reward video.");}},1000);
}
function renderTimer(){const m=Math.floor(focusRemaining/60),s=focusRemaining%60;$("timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;$("progress").style.width=`${((focusTotal-focusRemaining)/focusTotal)*100}%`;}
$("pauseFocus").onclick=()=>{focusPaused=!focusPaused;$("pauseFocus").textContent=focusPaused?"Resume":"Pause";};
function showFunnyVideo(){
  $("postFocusVideo").classList.remove("hidden");
  $("postFocusVideo").scrollIntoView({behavior:"smooth",block:"center"});
}
$("finishFocus").onclick=()=>{clearInterval(focusInterval);focusRemaining=0;renderTimer();$("focusMessage").textContent="Session ended. Every little bit counts.";showFunnyVideo();toast("Focus session ended. Here is your completely unnecessary reward.");};
$("resetStats").onclick=()=>{stats={quests:0,wins:0,minutes:0};updateStats();toast("Stats reset.");};
updateStats();

const excuses={
cosmic:["Mercury is in retrograde and my assignment has entered orbit.","A solar flare briefly scrambled my motivation coordinates.","The moon's gravitational pull has postponed my deadline by 3 business galaxies."],
technical:["My laptop is emotionally updating its operating system.","The Wi-Fi signal reached the internet but not my ambition.","My keyboard has filed a formal complaint against typing."],
academic:["The assignment is awaiting approval from the Department of Unnecessary Delays.","I submitted a request to begin beginning, and it is under review.","My procrastination committee has scheduled a meeting to discuss scheduling."],
dramatic:["I was ready to work, but the soundtrack of my life entered a dramatic intermission.","A plot twist occurred: I opened another tab.","I stared into the deadline abyss, and the abyss asked for an extension."]
};
const delays=["A pigeon has been appointed interim project manager.","Please complete a 7-step captcha to prove you are emotionally ready.","Your motivation is currently buffering at 2%.","The task has requested a formal introduction first.","A tiny committee is debating whether today is a weekday.","Your pencil requires a performance review.","The deadline has been moved to yesterday for dramatic effect."];
$("generateExcuse").onclick=()=>{const list=excuses[$("excuseType").value];$("generatedText").textContent=list[Math.floor(Math.random()*list.length)];$("generatedBox").classList.remove("hidden");};
$("generateEmail").onclick=()=>{const name=$("hodName").value.trim()||"Respected HOD";const task=$("taskName").value.trim()||"my pending task";$("generatedText").textContent=`Subject: Request for an Extremely Unnecessary Extension\n\nDear ${name},\n\nI hope this email finds you well and my assignment finds itself somewhere nearby. I am writing to inform you that “${task}” has been delayed due to a severe shortage of dramatic background music, a pending motivation approval, and a minor meeting with my procrastination committee.\n\nI humbly request an extension of 37 minutes, or until the universe gives me a sign (whichever arrives first).\n\nRegards,\nChief Delay Officer\n\nP.S. This is a joke email generated by TaskQuest. It has not been sent.`;$("generatedBox").classList.remove("hidden");};
$("copyText").onclick=()=>{navigator.clipboard?.writeText($("generatedText").textContent).then(()=>toast("Copied. Please do not actually email your HOD.")).catch(()=>toast("Select and copy the text manually."));};
$("spinWheel").onclick=()=>{const result=delays[Math.floor(Math.random()*delays.length)];const wheel=$("wheelGraphic");const spin=360*2+Math.floor(Math.random()*360);wheel.style.transform=`rotate(${spin}deg)`;$("wheelResult").textContent="The carnival committee is deciding…";setTimeout(()=>{$("wheelResult").textContent=result;$("wheelResult").classList.add("wiggle");setTimeout(()=>$("wheelResult").classList.remove("wiggle"),600);},1250);};

$("anotherQuest").onclick=()=>{
  $("taskName").value="";
  $("unlockedCard").classList.add("hidden");
  $("focusCard").classList.add("hidden");
  $("gameStatus").textContent="Awaiting paperwork";
  $("gameTitle").textContent="Tap Rush";
  $("gameArea").innerHTML=`<div class="game-placeholder"><div class="game-emoji">🎮</div><h3>Your mandatory game appears here</h3><p>Choose a task. Complete all 3 games one by one to unlock it.</p></div>`;
  $("taskName").focus();
  window.scrollTo({top:0,behavior:"smooth"});
  toast("A fresh quest. The nonsense never ends.");
};

// Full reset button at the very end of the site.
$("resetAll").onclick=()=>{
 if(!confirm("Reset the entire TaskQuest circus? All current progress will be cleared."))return;
 clearInterval(focusInterval);clearInterval(adInterval);gameActive=false;gameStage=0;focusRemaining=0;focusTotal=0;focusPaused=false;
 $("taskName").value="";$("courtTask").value="";$("unlockedCard").classList.add("hidden");$("focusCard").classList.add("hidden");$("postFocusVideo").classList.add("hidden");$("certificateCard").classList.add("hidden");$("fakeAdOverlay").classList.add("hidden");
 $("gameStatus").textContent="Awaiting paperwork";$("gameTitle").textContent="Catch the Procrastination Goblin";$("gameArea").innerHTML=`<div class="game-placeholder"><div class="game-emoji">🎮</div><h3>Your mandatory games appear here</h3><p>Choose a task. Complete all 3 games one by one to unlock it.</p></div>`;
 $("bossMonster").textContent="👾";bossHealth=100;$("bossHealth").style.width="100%";$("bossStatus").textContent="Monster health: 100%";$("bossHit").textContent="Do one tiny thing ⚔️";
 approvals.clear();document.querySelectorAll("[data-approval]").forEach(b=>{b.classList.remove("approved");b.querySelector("span").textContent="Pending";});$("approvalStatus").textContent="0 / 3 approvals obtained. Your paperwork is emotionally incomplete.";
 $("courtVerdict").classList.add("hidden");$("generatedBox").classList.add("hidden");$("timer").textContent="00:00";$("progress").style.width="0%";$("focusMessage").textContent="One small step is still progress. You’ve got this.";
 stats={quests:0,wins:0,minutes:0};updateStats();window.scrollTo({top:0,behavior:"smooth"});toast("The circus has been reset. Your excuses have been wiped (temporarily).");
};

// Extra demo features: absurd court, approval stamps, boss battle, printable certificate.
const courtRulings=[
 {title:"GUILTY OF BEING A TASK",text:"The defendant is sentenced to one (1) tiny step, effective immediately. The court recommends opening the document before thinking about opening another tab."},
 {title:"NOT GUILTY — BUT SUSPICIOUS",text:"The court finds your task suspiciously important. You are hereby ordered to work on it for 120 seconds before appealing."},
 {title:"CASE DISMISSED FOR VIBES",text:"No evidence of productivity was found. However, the judge has a good feeling about you. Start with the easiest 2-minute piece."}
];
$("judgeTask").onclick=()=>{const task=$("courtTask").value.trim()||$("taskName").value.trim()||"Your mysterious task";const ruling=courtRulings[Math.floor(Math.random()*courtRulings.length)];$("verdictTitle").textContent=ruling.title;$("verdictText").textContent=`Regarding “${task}”: ${ruling.text}`;$("courtVerdict").classList.remove("hidden");toast("The court has reached a deeply unserious verdict.");};
let approvals=new Set();const approvalMessages={motivation:"Motivation Office: motivation has been located (briefly).",snack:"Snack Compliance: snack status is acceptable. Crumbs are pending.",vibes:"Vibes Committee: vibes approved with unnecessary enthusiasm."};
document.querySelectorAll("[data-approval]").forEach(btn=>btn.onclick=()=>{const key=btn.dataset.approval;if(approvals.has(key))return;approvals.add(key);btn.classList.add("approved");btn.querySelector("span").textContent="APPROVED ✓";$("approvalStatus").textContent=`${approvals.size} / 3 approvals obtained. `+(approvals.size===3?"Paperwork complete! Please proceed to do the actual task.":approvalMessages[key]);if(approvals.size===3){toast("All pointless approvals collected! The monster still awaits.");}});
let bossHealth=100;$("bossHit").onclick=()=>{bossHealth=Math.max(0,bossHealth-20);$("bossHealth").style.width=bossHealth+"%";$("bossStatus").textContent=bossHealth?`Monster health: ${bossHealth}% — tiny progress is working!`:`BOSS DEFEATED! You made actual progress. The monster has filed a complaint.`;$("bossMonster").classList.add("hit");setTimeout(()=>$("bossMonster").classList.remove("hit"),220);if(!bossHealth){$("bossMonster").textContent="💥🏆";$("bossHit").textContent="Victory! Do another tiny thing";$ ("certificateCard").classList.remove("hidden");$("certName").textContent="Chief Procrastination Survivor";$("certTask").textContent=`For courageously beginning: “${$("taskName").value.trim()||"A task of great mystery"}”`;$ ("certificateCard").scrollIntoView({behavior:"smooth",block:"center"});toast("Deadline Monster defeated! Certificate unlocked!");}};
$("printCertificate").onclick=()=>window.print();
