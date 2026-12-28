const KEY="moveup_launchpad_v1";
const todayISO=()=>new Date().toISOString().slice(0,10);
const uid=()=>Math.random().toString(36).slice(2,9);
const defaults=()=>({profile:{name:"Your workspace",email:"",theme:"lavender"},projects:[{id:"p1",name:"Personal growth",description:"Small steps, meaningful progress.",color:"#eeeaff",emoji:"🌱",created:todayISO()}],tasks:[{id:"t1",title:"Explore your LaunchPad",projectId:"p1",status:"inprogress",priority:"high",due:todayISO(),created:todayISO()},{id:"t2",title:"Write down this week's goals",projectId:"p1",status:"todo",priority:"medium",due:todayISO(),created:todayISO()},{id:"t3",title:"Celebrate a small win",projectId:"p1",status:"done",priority:"low",due:todayISO(),created:todayISO()}],milestones:[],notes:[],activity:[],settings:{reminders:true}});

let state;
try {
  state=JSON.parse(localStorage.getItem(KEY))||defaults();
} catch {
  state=defaults();
}

// Repair incomplete or older saved data before the interface uses it.
state = (state && typeof state === "object") ? state : defaults();
const base = defaults();
state.profile = { ...base.profile, ...(state.profile || {}) };
state.projects = Array.isArray(state.projects) ? state.projects : base.projects;
state.tasks = Array.isArray(state.tasks) ? state.tasks : base.tasks;
state.milestones = Array.isArray(state.milestones) ? state.milestones : [];
state.notes = Array.isArray(state.notes) ? state.notes : [];
state.activity = Array.isArray(state.activity) ? state.activity : [];
state.settings = { ...base.settings, ...(state.settings || {}) };

let page="dashboard",taskFilter="all",searchTerm="",editing=null,dragId=null;

const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const save=()=>{localStorage.setItem(KEY,JSON.stringify(state));};
const toast=m=>{const el=$("#toast");el.textContent=m;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)};
const dateLabel=d=>d?new Date(d+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}):"No date";
const projectName=id=>state.projects.find(p=>p.id===id)?.name||"Personal";
const addActivity=message=>{state.activity.unshift({id:uid(),message,date:new Date().toISOString()});state.activity=state.activity.slice(0,20)};

function commit(){save();render()}

function heading(title,sub,action=""){
  return `<div class="page-heading"><div><p class="eyebrow">YOUR SPACE TO MAKE PROGRESS</p><h1>${title}</h1><p>${sub}</p></div>${action}</div>`
}

function stat(label,value,foot,icon,bg){
  return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon" style="background:${bg}">${icon}</span></div><div class="stat-number">${value}</div><div class="stat-foot">${foot}</div></div>`
}

function taskRow(t){
  return `<div class="task-row ${t.status==="done"?"done":""}"><input class="task-check" type="checkbox" data-complete="${t.id}" ${t.status==="done"?"checked":""}><div class="task-main"><strong>${esc(t.title)}</strong><small>${esc(projectName(t.projectId))} · ${dateLabel(t.due)}</small></div><span class="tag tag-${t.priority}">${t.priority}</span><button class="action-btn" data-edit-task="${t.id}" title="Edit">···</button></div>`
}

function empty(icon,title,sub){
  return `<div class="empty-state"><div class="empty-icon">${icon}</div><strong>${title}</strong><p>${sub}</p></div>`
}

function dashboard(){
  const total=state.tasks.length;
  const done=state.tasks.filter(t=>t.status==="done").length;
  const open=total-done;
  const projects=state.projects.length;
  const upcoming=state.tasks.filter(t=>t.status!=="done"&&t.due&&t.due>=todayISO()).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);

  return `${heading("A little progress goes a long way ✨","Welcome back. Let's make today count.",`<button class="btn btn-primary" data-create="task">＋ New task</button>`)}
  <div class="grid stats-grid">
    ${stat("Total tasks",total,"Across your workspace","✓","#f0edff")}
    ${stat("Completed",done,`${total?Math.round(done/total*100):0}% of all tasks`,"✦","#e7f7f0")}
    ${stat("In progress",state.tasks.filter(t=>t.status==="inprogress").length,"Keep the momentum","↗","#eaf2ff")}
    ${stat("Active projects",projects,"Ideas becoming action","▦","#fff0e7")}
  </div>
  <div class="grid dashboard-grid">
    <div>
      <section class="panel">
        <div class="panel-head"><div><h3>Up next</h3><p>Your tasks that are ready for attention</p></div><button class="subtle-link" data-page="tasks">View all →</button></div>
        ${upcoming.length?upcoming.map(taskRow).join(""):empty("☀️","Nothing waiting right now","Add a task whenever you're ready.")}
      </section>
      <section class="panel">
        <div class="panel-head"><div><h3>Your projects</h3><p>Keep your bigger goals moving</p></div><button class="subtle-link" data-page="projects">All projects →</button></div>
        <div class="grid project-grid">${state.projects.slice(0,3).map(projectCard).join("")||empty("🌱","Start with a project","Create a space for your next goal.")}</div>
      </section>
    </div>
    <div>
      <section class="panel">
        <div class="panel-head"><div><h3>Overall progress</h3><p>A snapshot of your momentum</p></div></div>
        <div class="ring-wrap">
          <div class="ring" style="--progress:${total?done/total*100:0}%"><div class="ring-inner"><strong>${total?Math.round(done/total*100):0}%</strong><small>completed</small></div></div>
          <div class="legend"><span><i style="background:#7665d8"></i>${done} completed</span><span><i style="background:#eeedf5"></i>${open} remaining</span></div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><div><h3>Recent activity</h3><p>Your latest little wins</p></div></div>
        ${state.activity.slice(0,5).map(a=>`<div class="task-row"><span class="stat-icon" style="background:#f0edff">✦</span><div class="task-main"><strong>${esc(a.message)}</strong><small>${new Date(a.date).toLocaleDateString()}</small></div></div>`).join("")||empty("✧","Your story starts here","Updates will appear as you use MoveUp.")}
      </section>
    </div>
  </div>`
}

function projectCard(p){
  let tasks=state.tasks.filter(t=>t.projectId===p.id);
  let done=tasks.filter(t=>t.status==="done").length;
  let percent=tasks.length?Math.round(done/tasks.length*100):0;

  return `<article class="project-card">
    <div class="project-card-top"><span class="project-emoji" style="background:${p.color}">${p.emoji||"✦"}</span><button class="action-btn" data-edit-project="${p.id}">···</button></div>
    <h3>${esc(p.name)}</h3><p>${esc(p.description||"A space for your next steps.")}</p>
    <div class="project-progress"><div class="project-progress-line"><span>Progress</span><b>${percent}%</b></div><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div></div>
    <div class="project-meta"><span>${tasks.length} tasks</span><span>${dateLabel(p.created)}</span></div>
  </article>`
}
function projectsPage(){
  return `${heading("Projects","Give every goal a home.",`<button class="btn btn-primary" data-create="project">＋ New project</button>`)}
  <div class="grid project-grid">${state.projects.map(projectCard).join("")||empty("▦","No projects yet","Create your first project to get started.")}</div>`
}

function tasksPage(){
  let tasks=state.tasks.filter(t=>(taskFilter==="all"||t.status===taskFilter)&&(!searchTerm||t.title.toLowerCase().includes(searchTerm.toLowerCase())));
  return `${heading("My tasks","All the small steps that move things forward.",`<button class="btn btn-primary" data-create="task">＋ Add task</button>`)}
  <div class="toolbar">
    <input class="search-input" id="taskSearch" placeholder="Search tasks..." value="${esc(searchTerm)}">
    <select class="select-input" id="taskFilter">
      <option value="all">All statuses</option>
      <option value="todo">To do</option>
      <option value="inprogress">In progress</option>
      <option value="done">Completed</option>
    </select>
  </div>
  <section class="panel table-wrap">
    <table class="data-table">
      <thead><tr><th>TASK</th><th>PROJECT</th><th>PRIORITY</th><th>STATUS</th><th>DUE DATE</th><th></th></tr></thead>
      <tbody>
        ${tasks.map(t=>`<tr>
          <td class="table-title"><input type="checkbox" class="task-check" data-complete="${t.id}" ${t.status==="done"?"checked":""}> &nbsp; ${esc(t.title)}</td>
          <td>${esc(projectName(t.projectId))}</td>
          <td><span class="tag tag-${t.priority}">${t.priority}</span></td>
          <td><select class="select-input status-select" data-status="${t.id}">
            <option value="todo" ${t.status==="todo"?"selected":""}>To do</option>
            <option value="inprogress" ${t.status==="inprogress"?"selected":""}>In progress</option>
            <option value="done" ${t.status==="done"?"selected":""}>Done</option>
          </select></td>
          <td>${dateLabel(t.due)}</td>
          <td><button class="action-btn" data-edit-task="${t.id}">Edit</button><button class="action-btn" data-delete-task="${t.id}">×</button></td>
        </tr>`).join("")||`<tr><td colspan="6">${empty("✓","No tasks found","Try another search or add a task.")}</td></tr>`}
      </tbody>
    </table>
  </section>`
}

function boardPage(){
  let cols=[["todo","To do"],["inprogress","In progress"],["done","Completed"]];
  return `${heading("Task board","Move tasks across the board as your work progresses.",`<button class="btn btn-primary" data-create="task">＋ Add task</button>`)}
  <div class="board-columns">
    ${cols.map(([key,label])=>`<section class="board-col" data-drop="${key}">
      <h3>${label}<span>${state.tasks.filter(t=>t.status===key).length}</span></h3>
      ${state.tasks.filter(t=>t.status===key).map(t=>`<article class="board-task" draggable="true" data-drag="${t.id}">
        <strong>${esc(t.title)}</strong><span class="tag tag-${t.priority}">${t.priority}</span>
        <small> · ${esc(projectName(t.projectId))}</small>
        <div style="text-align:right"><button class="action-btn" data-edit-task="${t.id}">Edit</button></div>
      </article>`).join("")}
    </section>`).join("")}
  </div>`
}

function calendarPage(){
  let d=new Date(),y=d.getFullYear(),m=d.getMonth();
  let first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),prev=new Date(y,m,0).getDate(),cells=[];

  for(let i=0;i<42;i++){
    let day=i-first+1,valid=day>0&&day<=days;
    let num=day<=0?prev+day:day>days?day-days:day;
    let dt=new Date(y,m+(day<=0?-1:day>days?1:0),num);
    let iso=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
    let events=state.tasks.filter(t=>t.due===iso);
    cells.push(`<div class="calendar-cell ${valid?"":"muted"} ${iso===todayISO()?"today":""}">
      <span class="day-num">${num}</span>
      ${events.slice(0,2).map(t=>`<div class="calendar-event" title="${esc(t.title)}">${esc(t.title)}</div>`).join("")}
    </div>`);
  }

  return `${heading("Calendar","A clear view of what's coming up.",`<button class="btn btn-primary" data-create="task">＋ Schedule task</button>`)}
  <div class="calendar-layout">
    <section class="panel">
      <div class="panel-head"><h3>${d.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</h3><span class="tag tag-progress">Today · ${dateLabel(todayISO())}</span></div>
      <div class="calendar-grid">
        ${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=>`<div class="calendar-day-name">${x}</div>`).join("")}
        ${cells.join("")}
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Upcoming tasks</h3></div>
      ${state.tasks.filter(t=>t.status!=="done"&&t.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,8).map(t=>`<div class="task-row"><span class="stat-icon" style="background:#f0edff">◷</span><div class="task-main"><strong>${esc(t.title)}</strong><small>${dateLabel(t.due)}</small></div></div>`).join("")||empty("☀️","All clear","No upcoming tasks with due dates.")}
    </section>
  </div>`
}

function milestonesPage(){
  return `${heading("Milestones","Mark the meaningful checkpoints along the way.",`<button class="btn btn-primary" data-create="milestone">＋ New milestone</button>`)}
  <div class="milestone-list">
    ${state.milestones.map(m=>`<article class="milestone-card">
      <span class="milestone-icon">⚑</span>
      <div class="milestone-info"><strong>${esc(m.title)}</strong><small>${esc(projectName(m.projectId))} · Target ${dateLabel(m.due)}</small></div>
      <span class="tag ${m.done?"tag-done":"tag-progress"}">${m.done?"Achieved":"In progress"}</span>
      <button class="action-btn" data-toggle-milestone="${m.id}">${m.done?"↶":"✓"}</button>
      <button class="action-btn" data-delete-milestone="${m.id}">×</button>
    </article>`).join("")||empty("⚑","Your milestones live here","Add a checkpoint to make a big goal feel achievable.")}
  </div>`
}

function notesPage(){
  return `${heading("Notes","Keep ideas, reminders and useful thoughts close.",`<button class="btn btn-primary" data-create="note">＋ New note</button>`)}
  <div class="grid note-grid">
    ${state.notes.map(n=>`<article class="note-card">
      <div style="display:flex;justify-content:space-between"><span class="tag tag-progress">NOTE</span><button class="action-btn" data-delete-note="${n.id}">×</button></div>
      <h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small>Updated ${dateLabel(n.updated)}</small>
      <button class="subtle-link" data-edit-note="${n.id}">Edit note →</button>
    </article>`).join("")||empty("▧","A place for your thoughts","Create a note to capture an idea before it disappears.")}
  </div>`
}
function analyticsPage(){
  let total=state.tasks.length;
  let done=state.tasks.filter(t=>t.status==="done").length;
  let counts=["todo","inprogress","done"].map(s=>state.tasks.filter(t=>t.status===s).length);
  let week=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  let values=week.map((_,i)=>state.tasks.filter(t=>{
    let d=new Date(t.created+"T12:00:00");
    return d.getDay()===(i+1)%7
  }).length);
  let max=Math.max(1,...values);

  return `${heading("Analytics","A little data to help you see your progress.")}
  <div class="grid stats-grid">
    ${stat("Tasks created",total,"All-time workspace total","＋","#f0edff")}
    ${stat("Completion rate",`${total?Math.round(done/total*100):0}%`,"Based on your tasks","◷","#e7f7f0")}
    ${stat("Projects",state.projects.length,"Your active spaces","▦","#eaf2ff")}
    ${stat("Milestones",state.milestones.filter(m=>m.done).length,`of ${state.milestones.length} achieved`,"⚑","#fff0e7")}
  </div>
  <div class="grid analytics-grid">
    <section class="panel">
      <div class="panel-head"><div><h3>Task status</h3><p>Where your tasks stand today</p></div></div>
      <div class="ring-wrap">
        <div class="ring" style="--progress:${total?done/total*100:0}%"><div class="ring-inner"><strong>${total?Math.round(done/total*100):0}%</strong><small>done</small></div></div>
        <div class="legend">
          <span><i style="background:#7665d8"></i>Completed · ${counts[2]}</span>
          <span><i style="background:#9d8fe9"></i>In progress · ${counts[1]}</span>
          <span><i style="background:#eeedf5"></i>To do · ${counts[0]}</span>
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><div><h3>Tasks by creation weekday</h3><p>Based on the saved task dates</p></div></div>
      <div class="chart-bars">
        ${values.map((v,i)=>`<div class="bar-wrap"><div class="bar" style="height:${v/max*100}%"></div><small>${week[i]}</small></div>`).join("")}
      </div>
    </section>
  </div>`
}

function templatesPage(){
  let templates=[
    ["🚀","Personal launch plan","A simple setup for a personal goal.",["Define the goal","Break it into 3 steps","Set a first deadline"]],
    ["📚","Study sprint","Organize a focused study session.",["Choose a topic","Review your notes","Practice questions","Quick recap"]],
    ["💻","Website project","A starter workflow for a website.",["Plan the pages","Build the layout","Add interactions","Test on mobile"]]
  ];

  return `${heading("Templates","Start with a little structure, then make it yours.")}
  <div class="grid template-grid">
    ${templates.map((t,i)=>`<article class="template-card">
      <span class="project-emoji" style="background:#f0edff">${t[0]}</span>
      <h3>${t[1]}</h3><p>${t[2]}</p>
      <button class="btn btn-outline" data-template="${i}">Use template →</button>
    </article>`).join("")}
  </div>`
}

function tutorialPage(){
  return `${heading("Quick guide","Everything you need to get moving with MoveUp.")}
  <div class="guide-steps">
    ${[
      ["01","Create a project","Projects are containers for goals, assignments or personal plans. Give each one a name and a short description."],
      ["02","Break it into tasks","Add small, clear actions. Choose a priority and due date so your next step is easy to spot."],
      ["03","Use the board","Drag a task from To do to In progress, then Completed. You can also change status from My tasks."],
      ["04","Track milestones","Milestones are checkpoints for bigger goals. Mark them achieved when you reach them."],
      ["05","Capture ideas","Use Notes for quick thoughts, plans and reminders. Your notes stay in this browser."],
      ["06","Make it yours","Open Settings to change your display name and choose a visual theme."]
    ].map(x=>`<article class="guide-step"><span class="tag tag-progress">${x[0]}</span><b>${x[1]}</b><p>${x[2]}</p></article>`).join("")}
  </div>`
}

function settingsPage(){
  return `${heading("Settings","Shape your workspace to feel like yours.")}
  <div class="grid settings-layout">
    <section class="panel">
      <div class="panel-head"><h3>Your profile</h3></div>
      <div class="form-field"><label>Display name</label><input class="field-input" id="profileName" value="${esc(state.profile.name)}" placeholder="Your name"></div>
      <div class="form-field"><label>Email (optional)</label><input class="field-input" id="profileEmail" type="email" value="${esc(state.profile.email)}" placeholder="you@example.com"></div>
      <button class="btn btn-primary" id="saveProfile">Save profile</button>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Appearance</h3></div>
      <div class="setting-row"><div><strong>Lavender workspace</strong><small>Playful, calm and focused</small></div><input type="radio" name="theme" value="lavender" ${state.profile.theme==="lavender"?"checked":""}></div>
      <div class="setting-row"><div><strong>Soft pastel</strong><small>Warm and gentle colours</small></div><input type="radio" name="theme" value="soft" ${state.profile.theme==="soft"?"checked":""}></div>
      <div class="setting-row"><div><strong>Minimal</strong><small>Quiet green and neutral tones</small></div><input type="radio" name="theme" value="minimal" ${state.profile.theme==="minimal"?"checked":""}></div>
      <div class="setting-row"><div><strong>Dark mode</strong><small>A darker workspace</small></div><input type="radio" name="theme" value="dark" ${state.profile.theme==="dark"?"checked":""}></div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Preferences</h3></div>
      <div class="setting-row"><div><strong>Task reminders</strong><small>Visual reminders for upcoming tasks</small></div><input class="switch" id="reminders" type="checkbox" ${state.settings.reminders?"checked":""}></div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Your data</h3></div>
      <p style="font-size:10px;color:#89889a;line-height:1.6">Your workspace data is stored in this browser using LocalStorage. Export a backup or import it on another browser. Clearing browser data may remove your workspace.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-outline" id="exportData">Export backup</button>
        <label class="btn btn-outline" for="importData">Import backup</label>
        <input type="file" id="importData" accept="application/json" hidden>
      </div>
      <p style="margin-top:16px"><button class="subtle-link" id="resetData">Reset workspace data</button></p>
    </section>
  </div>`
}

function render(){
  document.body.className=state.profile.theme==="soft"?"theme-soft":state.profile.theme==="minimal"?"theme-minimal":state.profile.theme==="dark"?"theme-dark":"";
  $("#sidebarName").textContent=state.profile.name||"Your workspace";
  $("#sidebarAvatar").textContent=(state.profile.name||"A").trim()[0].toUpperCase();
  $("#topAvatar").textContent=(state.profile.name||"A").trim()[0].toUpperCase();
  $("#todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
  $("#footerYear").textContent=new Date().getFullYear();

  let names={dashboard:"Dashboard",projects:"Projects",tasks:"My tasks",board:"Board",calendar:"Calendar",milestones:"Milestones",notes:"Notes",analytics:"Analytics",templates:"Templates",tutorial:"Quick guide",settings:"Settings"};
  $("#crumb").textContent=names[page]||"Dashboard";

  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));

  let views={dashboard,projects:projectsPage,tasks:tasksPage,board:boardPage,calendar:calendarPage,milestones:milestonesPage,notes:notesPage,analytics:analyticsPage,templates:templatesPage,tutorial:tutorialPage,settings:settingsPage};

  $("#pageContent").innerHTML=(views[page]||dashboard)();
  if($("#taskFilter"))$("#taskFilter").value=taskFilter;
  bindPage();
}

function go(p){
  page=p;
  searchTerm="";
  $("#sidebar").classList.remove("open");
  render();
  window.scrollTo(0,0);
}
function field(label,name,type="text",value="",extra=""){
  return `<div class="form-field"><label>${label}</label><input class="field-input" name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`
}

function selectField(label,name,options,value){
  return `<div class="form-field"><label>${label}</label><select class="select-input" name="${name}">${options.map(o=>`<option value="${o[0]}" ${value===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select></div>`
}

function openModal(kind,id=null){
  editing=id;
  let obj=id?({task:state.tasks,project:state.projects,milestone:state.milestones,note:state.notes}[kind]||[]).find(x=>x.id===id):null;
  $("#modalTitle").textContent=(id?"Edit ":"Add ")+kind;
  $("#modalEyebrow").textContent=id?"UPDATE YOUR WORKSPACE":"QUICK CREATE";

  let projectOpts=state.projects.map(p=>[p.id,p.name]);
  let html="";

  if(kind==="task"){
    html=`<div class="form-grid">
      ${field("Task name","title","text",obj?.title||"","required")}
      <div class="form-field"><label>Project</label><select class="select-input" name="projectId">${projectOpts.map(o=>`<option value="${o[0]}" ${obj?.projectId===o[0]?"selected":""}>${esc(o[1])}</option>`).join("")}</select></div>
      ${selectField("Priority","priority",[["low","Low"],["medium","Medium"],["high","High"]],obj?.priority||"medium")}
      ${selectField("Status","status",[["todo","To do"],["inprogress","In progress"],["done","Completed"]],obj?.status||"todo")}
      ${field("Due date","due","date",obj?.due||todayISO())}
    </div>`;
  }else if(kind==="project"){
    html=`${field("Project name","name","text",obj?.name||"","required")}
      <div class="form-field"><label>Description</label><textarea class="field-area" name="description">${esc(obj?.description||"")}</textarea></div>
      <div class="form-grid">
        ${field("Emoji","emoji","text",obj?.emoji||"🌱","maxlength='4'")}
        ${field("Colour","color","color",obj?.color||"#eeeaff","style='height:40px;padding:4px'")}
      </div>`;
  }else if(kind==="milestone"){
    html=`${field("Milestone title","title","text",obj?.title||"","required")}
      <div class="form-grid">
        <div class="form-field"><label>Project</label><select class="select-input" name="projectId">${projectOpts.map(o=>`<option value="${o[0]}" ${obj?.projectId===o[0]?"selected":""}>${esc(o[1])}</option>`).join("")}</select></div>
        ${field("Target date","due","date",obj?.due||todayISO())}
      </div>`;
  }else{
    html=`${field("Note title","title","text",obj?.title||"","required")}
      <div class="form-field"><label>Your note</label><textarea class="field-area" name="body" required>${esc(obj?.body||"")}</textarea></div>`;
  }

  $("#modalFields").innerHTML=html;
  $("#itemDialog").dataset.kind=kind;
  $("#itemDialog").showModal();
}

function bindPage(){
  document.querySelectorAll("[data-create]").forEach(b=>b.onclick=()=>openModal(b.dataset.create));
  document.querySelectorAll("[data-page]").forEach(b=>b.onclick=e=>{e.preventDefault();go(b.dataset.page)});

  document.querySelectorAll("[data-complete]").forEach(c=>c.onchange=()=>{
    let t=state.tasks.find(t=>t.id===c.dataset.complete);
    if(t){
      t.status=c.checked?"done":"todo";
      addActivity(`${c.checked?"Completed":"Reopened"}: ${t.title}`);
      commit();
    }
  });

  document.querySelectorAll("[data-status]").forEach(s=>s.onchange=()=>{
    let t=state.tasks.find(t=>t.id===s.dataset.status);
    if(t){
      t.status=s.value;
      addActivity(`Updated task: ${t.title}`);
      commit();
    }
  });

  document.querySelectorAll("[data-edit-task]").forEach(b=>b.onclick=()=>openModal("task",b.dataset.editTask));
  document.querySelectorAll("[data-edit-project]").forEach(b=>b.onclick=()=>openModal("project",b.dataset.editProject));
  document.querySelectorAll("[data-edit-note]").forEach(b=>b.onclick=()=>openModal("note",b.dataset.editNote));

  document.querySelectorAll("[data-delete-task]").forEach(b=>b.onclick=()=>removeItem("tasks",b.dataset.deleteTask));
  document.querySelectorAll("[data-delete-note]").forEach(b=>b.onclick=()=>removeItem("notes",b.dataset.deleteNote));
  document.querySelectorAll("[data-delete-milestone]").forEach(b=>b.onclick=()=>removeItem("milestones",b.dataset.deleteMilestone));

  document.querySelectorAll("[data-toggle-milestone]").forEach(b=>b.onclick=()=>{
    let m=state.milestones.find(m=>m.id===b.dataset.toggleMilestone);
    if(m){
      m.done=!m.done;
      commit();
    }
  });

  let search=$("#taskSearch");
  if(search)search.oninput=()=>{
    searchTerm=search.value;
    let pos=search.selectionStart;
    render();
    let el=$("#taskSearch");
    el.focus();
    el.setSelectionRange(pos,pos);
  };

  let filter=$("#taskFilter");
  if(filter)filter.onchange=()=>{
    taskFilter=filter.value;
    render();
  };

  document.querySelectorAll("[data-drag]").forEach(el=>{
    el.ondragstart=()=>{
      dragId=el.dataset.drag;
      el.classList.add("dragging");
    };
    el.ondragend=()=>el.classList.remove("dragging");
  });

  document.querySelectorAll("[data-drop]").forEach(el=>{
    el.ondragover=e=>{
      e.preventDefault();
      el.classList.add("drag-over");
    };
    el.ondragleave=()=>el.classList.remove("drag-over");
    el.ondrop=e=>{
      e.preventDefault();
      el.classList.remove("drag-over");
      let t=state.tasks.find(t=>t.id===dragId);
      if(t){
        t.status=el.dataset.drop;
        addActivity(`Moved task: ${t.title}`);
        commit();
      }
    };
  });

  document.querySelectorAll("[data-template]").forEach(b=>b.onclick=()=>useTemplate(+b.dataset.template));

  if($("#saveProfile"))$("#saveProfile").onclick=()=>{
    state.profile.name=$("#profileName").value.trim()||"Your workspace";
    state.profile.email=$("#profileEmail").value.trim();
    commit();
    toast("Profile saved");
  };

  document.querySelectorAll('input[name="theme"]').forEach(r=>r.onchange=()=>{
    state.profile.theme=r.value;
    commit();
    toast("Theme updated");
  });

  if($("#reminders"))$("#reminders").onchange=()=>{
    state.settings.reminders=$("#reminders").checked;
    commit();
  };

  if($("#exportData"))$("#exportData").onclick=exportData;
  if($("#importData"))$("#importData").onchange=importData;

  if($("#resetData"))$("#resetData").onclick=()=>{
    if(confirm("Reset all MoveUp data in this browser? This cannot be undone.")){
      state=defaults();
      commit();
      toast("Workspace reset");
    }
  };
}

function removeItem(arr,id){
  if(!confirm("Delete this item?"))return;
  state[arr]=state[arr].filter(x=>x.id!==id);
  commit();
  toast("Deleted");
}

function useTemplate(i){
  let defs=[
    ["Personal launch plan",["Define the goal","Break it into 3 steps","Set a first deadline"]],
    ["Study sprint",["Choose a topic","Review your notes","Practice questions","Quick recap"]],
    ["Website project",["Plan the pages","Build the layout","Add interactions","Test on mobile"]]
  ];
  let d=defs[i];
  if(!d)return;

  let p={id:uid(),name:d[0],description:"Created from a MoveUp template.",emoji:["🚀","📚","💻"][i],color:"#eeeaff",created:todayISO()};
  state.projects.push(p);

  d[1].forEach(title=>state.tasks.push({
    id:uid(),title,projectId:p.id,status:"todo",priority:"medium",due:"",created:todayISO()
  }));

  addActivity(`Created project from template: ${p.name}`);
  commit();
  toast("Template added to your projects");
}

function exportData(){
  let blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  let a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="moveup-launchpad-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Backup exported");
}

function importData(e){
  let f=e.target.files[0];
  if(!f)return;
  let r=new FileReader();

  r.onload=()=>{
    try{
      let d=JSON.parse(r.result);
      if(!d.projects||!d.tasks)throw Error();
      state={...defaults(),...d};
      commit();
      toast("Backup imported");
    }catch{
      toast("That file isn't a valid MoveUp backup");
    }
  };

  r.readAsText(f);
}

function bootMoveUp(){
  const requiredIds=["itemForm","itemDialog","quickAdd","menuToggle","pageContent","sidebar","sidebarName","sidebarAvatar","topAvatar","todayLabel","footerYear","crumb"];
  const missing=requiredIds.filter(id=>!document.getElementById(id));

  if(missing.length)throw new Error("Missing page elements: "+missing.join(", "));

  $("#itemForm").addEventListener("submit",e=>{
    if(e.submitter?.value==="cancel")return;
    e.preventDefault();

    let kind=$("#itemDialog").dataset.kind;
    let fd=new FormData(e.currentTarget);
    let data=Object.fromEntries(fd.entries());

    if(kind==="task"){
      let old=state.tasks.find(t=>t.id===editing);
      let item={...data,id:editing||uid(),created:old?.created||todayISO()};
      if(editing)state.tasks=state.tasks.map(t=>t.id===editing?item:t);
      else state.tasks.unshift(item);
      addActivity(`${editing?"Updated":"Added"} task: ${item.title}`);
    }else if(kind==="project"){
      let old=state.projects.find(p=>p.id===editing);
      let item={...data,id:editing||uid(),created:old?.created||todayISO()};
      if(editing)state.projects=state.projects.map(p=>p.id===editing?item:p);
      else state.projects.push(item);
      addActivity(`${editing?"Updated":"Created"} project: ${item.name}`);
    }else if(kind==="milestone"){
      let item={...data,id:editing||uid(),done:false};
      if(editing)state.milestones=state.milestones.map(m=>m.id===editing?item:m);
      else state.milestones.push(item);
      addActivity(`Added milestone: ${item.title}`);
    }else{
      let item={...data,id:editing||uid(),updated:todayISO()};
      if(editing)state.notes=state.notes.map(n=>n.id===editing?item:n);
      else state.notes.unshift(item);
      addActivity(`Saved note: ${item.title}`);
    }

    $("#itemDialog").close();
    editing=null;
    commit();
    toast("Saved successfully");
  });

  $("#quickAdd").onclick=()=>openModal("task");
  $("#menuToggle").onclick=()=>$("#sidebar").classList.toggle("open");

  render();
}

try {
  bootMoveUp();
} catch(error) {
  console.error("MoveUp failed to start:",error);
  const target=document.getElementById("pageContent");

  if(target){
    target.innerHTML=`<section style="max-width:680px;margin:48px auto;padding:28px;border:1px solid #eadff5;border-radius:20px;background:#fff;color:#302747;font-family:Arial,sans-serif">
      <h1>MoveUp needs a quick fix</h1>
      <p>The page loaded, but its dashboard could not start. This diagnostic message can help identify the issue.</p>
      <pre style="white-space:pre-wrap;background:#f7f4fb;padding:14px;border-radius:10px">${String(error&&error.stack||error).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}</pre>
      <p>Refresh after updating the app.js file.</p>
    </section>`;
  }
}
