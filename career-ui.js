(function() {
  "use strict";
  const D = window.CAMPUS_DATA, C = window.CampusCore, root = document.getElementById("view");
  const key = "campus-compass-workspace-v1";
  const fresh = () => ({profile:{name:"",qualification:"",college:"",board:"",scheme:"",branch:"",semester:"",performance:"",projects:"",certifications:"",github:"",interests:"",roles:"",industries:"",learning:"",budget:"",time:""}, career:"AI Engineer", roadmapMode:"career", activeCurriculum:"", curricula:[], skills:[], listings:[], ledger:[], applications:[], interviews:[]});
  let state = fresh(), saved = true, view = "dashboard", interview = null, draftText = "", reportIndex = -1;
  try { const raw = localStorage.getItem(key); if (raw) state = Object.assign(fresh(), JSON.parse(raw)); } catch { saved = false; }
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
  function save() { try { localStorage.setItem(key, JSON.stringify(state)); saved = true; } catch { saved = false; } }
  function notify(message) { const el = document.getElementById("message"); if (el) {el.textContent=message;el.hidden=false;} }
  const options = (values, selected) => values.map(v => '<option value="' + esc(v) + '"' + (v===selected?' selected':'') + '>' + esc(v) + '</option>').join("");
  const field = (label, name, value, type, full) => '<label class="' + (full?'full':'') + '">' + esc(label) + '<input type="' + (type||"text") + '" name="' + name + '" value="' + esc(value) + '"></label>';
  const area = (label,name,value) => '<label class="full">' + esc(label) + '<textarea name="' + name + '">' + esc(value) + '</textarea></label>';
  const select = (label,name,values,selected) => '<label>' + esc(label) + '<select name="' + name + '">' + options(values,selected) + '</select></label>';
  const action = (label, name, id, cls) => '<button type="button" class="' + (cls||"secondary") + '" data-action="' + name + '" data-id="' + esc(id||"") + '">' + esc(label) + '</button>';
  const go = (label, target) => '<button type="button" class="secondary" data-go="' + target + '">' + esc(label) + '</button>';
  const title = (tag, heading, desc) => '<div class="eyebrow">' + esc(tag) + '</div><h1>' + esc(heading) + '</h1><p class="muted">' + esc(desc) + '</p>';
  const empty = text => '<div class="empty">' + esc(text) + '</div>';
  const badge = (text, kind) => '<span class="status ' + (kind||"") + '">' + esc(text) + '</span>';
  const sourceLink = (url, label) => C.validLink(url) ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label||"Open source") + ' ↗</a>' : '<span class="muted">No source link</span>';
  const currentCurriculum = () => state.curricula.find(c=>c.id===state.activeCurriculum&&C.sameCurriculum(state.profile,c));
  const plan = () => state.roadmapMode==="curriculum" ? C.curriculumPlan(currentCurriculum(),state.skills) : C.analyze(D,state.career,state.skills);
  function stat(label, value, note) {return '<div class="card stat"><span>'+esc(label)+'</span><b>'+esc(value)+'</b><span>'+esc(note)+'</span></div>';}
  function section(label, button) {return '<div class="section-head"><h2>'+esc(label)+'</h2>'+ (button||"") +'</div>';}
  function roadmapRows(rows) {
    return rows.map((r,i)=>'<div class="item road-item"><div><b>'+ (i+1) +'. '+esc(r.name)+'</b><div class="hint">'+esc(r.curriculum?(r.unit||"Source order"):r.status+' · Target '+C.levels[r.required])+'</div></div><div>'+(r.curriculum?'': '<div class="bar"><i style="width:'+Math.round(r.level/3*100)+'%"></i></div>')+'<div class="hint">'+esc(r.curriculum?'Recorded status · '+r.status:r.gap?'Suggested next step · '+r.hours+' hr planning estimate':'Target level recorded')+'</div></div></div>').join("");
  }
  function dashboard() {
    const rows=plan(), practiced=rows.filter(r=>r.level>=2).length, gaps=rows.filter(r=>r.gap).length;
    const open=state.applications.filter(a=>!["Submitted","Closed"].includes(a.status)).length;
    const next=rows.find(r=>r.gap);
    const upcoming=state.listings.filter(l=>l.deadline&&!C.expired(l.deadline,today())).sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,3);
    return '<div class="hero-panel"><div class="eyebrow">Career intelligence workspace</div><h1>'+esc(state.profile.name?'Welcome, '+state.profile.name:'Your career workspace')+'</h1><p>Connect your academic profile, skill evidence, career goals and opportunities. Each recommendation shows the reasoning behind it.</p><div class="actions">'+go("Edit profile","profile")+go("Explore career roadmap","career")+'</div></div>'+
      '<div class="grid stats">'+stat("Career ambition",state.career,"Selected path")+stat("Skills practiced",practiced+" / "+rows.length,"From your recorded levels")+stat("Skill gaps",gaps,"Below the roadmap target")+stat("Open applications",open,"In your tracker")+'</div>'+
      '<div class="grid two"><section class="card"><h2>Next learning step</h2>'+(next?'<h3>'+esc(next.name)+'</h3><p class="muted">'+esc(next.curriculum?'Review this topic in your syllabus.':next.project)+'</p>'+(next.curriculum?badge("Curriculum topic","neutral"):badge("Planning estimate · "+next.hours+" hr","neutral")): '<p>'+(rows.length?'Your recorded levels meet this roadmap’s targets.':'Choose a matching curriculum to see your topics.')+'</p>')+'<div class="actions">'+go("Open roadmap","career")+'</div></section><section class="card"><h2>Upcoming deadlines</h2>'+(upcoming.length?upcoming.map(l=>'<div class="item"><b>'+esc(l.title)+'</b><div class="hint">'+esc(l.deadline)+'</div></div>').join(""):empty("Add a listing with a deadline to see it here."))+'<div class="actions">'+go("Manage opportunities","opportunities")+'</div></section></div>'+
      section("Career roadmap",go("View details","career"))+'<div class="card">'+roadmapRows(rows.slice(0,5))+'</div>'+
      section("How the workspace works")+'<div class="grid three"><div class="card"><h3>1 · Describe</h3><p class="muted">Record your course, goals and skills. Add evidence when you have it.</p></div><div class="card"><h3>2 · Compare</h3><p class="muted">Review career gaps and compare listings against stated requirements.</p></div><div class="card"><h3>3 · Prepare</h3><p class="muted">Practice interviews and edit application drafts before sharing.</p></div></div>';
  }
  function profile() {
    const p=state.profile;
    return title("Student intelligence","My profile","Keep only the details you want to use in this local workspace.")+
      '<form class="card" id="profileForm"><div class="fields">'+
      field("Full name","name",p.name)+field("Academic qualification","qualification",p.qualification)+field("College","college",p.college)+field("Board or university","board",p.board)+field("Curriculum scheme or year","scheme",p.scheme)+field("Branch or department","branch",p.branch)+field("Semester or year","semester",p.semester)+field("Academic performance (optional)","performance",p.performance)+field("Portfolio URL","github",p.github,"url")+field("Learning budget (optional)","budget",p.budget)+field("Available study time","time",p.time)+field("Preferred learning format","learning",p.learning)+
      area("Projects and your contribution","projects",p.projects)+area("Certifications","certifications",p.certifications)+area("Career interests","interests",p.interests)+area("Preferred roles","roles",p.roles)+area("Preferred industries","industries",p.industries)+
      '</div><div class="actions"><button class="primary" type="submit">Save profile</button>'+go("Manage skills","skills")+'</div></form>';
  }
  function career() {
    const rows=plan(), gaps=rows.filter(r=>r.gap), curriculum=currentCurriculum(), strict=state.roadmapMode==="curriculum";
    return title("Career ambition","Career roadmap","Enter any ambition. Choose a curated career baseline or use the exact topics from your syllabus.")+
      '<form class="card" id="careerForm"><div class="fields"><label>Career ambition<input name="career" list="careerList" value="'+esc(state.career)+'" required><datalist id="careerList">'+Object.keys(D.careers).map(c=>'<option value="'+esc(c)+'"></option>').join("")+'</datalist></label>'+
      '<label>Roadmap basis<select name="mode"><option value="career"'+(!strict?" selected":"")+'>Curated career baseline</option><option value="curriculum"'+(strict?" selected":"")+'>Strict curriculum topics</option></select></label>'+
      '<label>Curriculum source<select name="curriculum"><option value="">Select a source</option>'+state.curricula.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===state.activeCurriculum?" selected":"")+'>'+esc(c.subject+" · "+c.board+" · "+c.scheme)+'</option>').join("")+'</select></label>'+
      '</div><div class="actions"><button class="primary">Update roadmap</button></div></form>'+
      (strict?(curriculum?'<div class="notice">Using '+esc(curriculum.subject)+' · '+esc(curriculum.board)+' · '+esc(curriculum.scheme)+' · '+sourceLink(curriculum.url,"View syllabus source")+'. Topics follow the order you entered.</div>':'<div class="notice">Select a source matching your profile board, scheme, branch and semester, or add one below.</div>'):
        !Object.hasOwn(D.careers,state.career)?'<div class="notice">No curated baseline exists for this ambition yet. Add a syllabus below and select Strict curriculum topics.</div>':'<div class="notice">Career baseline levels and hours are planning estimates. They are not official syllabus requirements.</div>')+
      section("Development sequence",go("Edit skill records","skills"))+
      '<div class="grid two" style="margin-top:13px"><div class="card"><h3>'+esc(strict&&curriculum?curriculum.subject:state.career)+'</h3><p class="muted">'+(strict?rows.length+' source topics · '+gaps.length+' not yet practiced.':gaps.length+' of '+rows.length+' skills are below the suggested target.')+'</p>'+(rows.length?roadmapRows(rows):empty("No roadmap for this selection."))+'</div>'+
      '<div class="card"><h2>'+(strict?"Topics to review":"Suggested projects")+'</h2>'+(gaps.length?gaps.slice(0,5).map(r=>'<div class="item"><b>'+esc(r.name)+'</b><p class="hint">'+esc(r.curriculum?(r.unit||"Source topic"):r.project)+'</p></div>').join(""):empty("No gaps in this selection."))+'<div class="actions">'+go("See related courses","courses")+'</div></div></div>'+
      section("Add a curriculum source")+
      '<form class="card" id="curriculumForm"><p class="muted">Enter only topics listed in the official syllabus, in source order. The source and topics are student-provided and need review.</p><div class="fields">'+
      field("Board or university","board",state.profile.board)+field("Scheme or academic year","scheme",state.profile.scheme)+field("Branch or department","branch",state.profile.branch)+field("Semester or year","semester",state.profile.semester)+field("Subject name","subject","")+field("Official syllabus URL","url","","url")+area("Topics, one per line. Optionally use Unit 1 | Topic name","topics","")+
      '</div><div class="actions"><button class="primary">Save curriculum</button></div></form>'+
      (state.curricula.length?'<div class="card" style="margin-top:13px">'+state.curricula.map(c=>'<div class="item row"><div><b>'+esc(c.subject)+'</b><div class="hint">'+esc([c.board,c.scheme,c.branch,c.semester].join(" · "))+' · '+sourceLink(c.url,"Source")+'</div></div>'+action("Remove","remove-curriculum",c.id,"danger")+'</div>').join("")+'</div>':"");
  }
  function skills() {
    return title("Skill evidence","My skills","Record your current level. A demonstrated level requires evidence you provide and remains self-recorded until independently reviewed.")+
      '<form class="card" id="skillForm"><div class="fields"><label>Skill name<input name="name" list="skillList" required><datalist id="skillList">'+Object.keys(D.skills).map(n=>'<option value="'+esc(n)+'"></option>').join("")+'</datalist></label>'+select("Learning status","status",C.levels,"Learning")+field("Evidence link (optional unless demonstrated)","evidence","","url",true)+'</div><div class="actions"><button class="primary">Save skill</button></div></form>'+
      section("Recorded skills")+(state.skills.length?'<div class="card">'+state.skills.map(s=>'<div class="item row"><div><b>'+esc(s.name)+'</b><div class="hint">'+esc(s.status)+' · '+(s.evidence?sourceLink(s.evidence,"Evidence provided"):"No evidence link")+'</div></div>'+action("Remove","remove-skill",s.name,"danger")+'</div>').join("")+'</div>':empty("No skills recorded yet. Add a skill to personalize the roadmap."));
  }
  function courses() {
    const gaps=plan().filter(r=>r.gap).map(r=>r.name);
    const ranked=D.courses.map(c=>({c,related:c.skills.filter(s=>gaps.some(g=>C.normalized(g)===C.normalized(s)))})).filter(x=>x.related.length).sort((a,b)=>b.related.length-a.related.length);
    return title("Learning resources","Course recommendations","Resources are ordered by overlap with your current skill gaps. Provider terms can change, so check the original page.")+
      '<div class="notice">Course page existence checked '+esc(D.catalogChecked)+'. Cost and credential details are shown only where known. Check the provider before enrolling.</div>'+
      (ranked.length?'<div class="grid two">'+ranked.map(({c,related})=>'<article class="card"><div class="eyebrow">'+esc(c.provider)+'</div><h2>'+esc(c.name)+'</h2><div class="tag-row">'+c.skills.map(s=>'<span class="tag">'+esc(s)+'</span>').join("")+'</div><p class="small"><b>Why this course?</b> '+esc('Addresses your '+related.join(", ")+' gap.')+'</p><p class="hint">'+esc(c.evidence)+'</p><div class="item small"><b>'+esc(c.level)+'</b> · '+esc(c.duration)+'<br>Prerequisites · '+esc(c.prerequisites)+'<br>Cost · '+esc(c.cost)+'<br>Credential · '+esc(c.certificate)+'</div><div class="actions">'+sourceLink(c.url,"Visit provider")+'</div></article>').join("")+'</div>':empty("No catalog course matches the current gaps. Add or select a curriculum, or review your recorded skills."));
  }
  function listingCard(l, mode) {
    const m=C.match(state.profile,state.skills,l), expired=C.expired(l.deadline,today());
    return '<article class="card"><div class="row"><div><div class="eyebrow">'+esc(l.type)+'</div><h2>'+esc(l.title)+'</h2><p class="hint">'+esc(l.organization)+' · '+esc(l.location||"Location unspecified")+'</p></div>'+badge(expired?"Expired":"Needs review",expired?"neutral":"warn")+'</div>'+
      '<p>'+esc(l.description)+'</p><div class="tag-row">'+[l.mode,l.experience,...C.split(l.skills)].filter(Boolean).map(s=>'<span class="tag">'+esc(s)+'</span>').join("")+'</div>'+
      '<div class="item small"><b>Course criteria</b> · '+esc(m.eligibility)+'<br><b>Skills recorded</b> · '+esc(m.matched.join(", ")||"None")+'<br><b>Skills to check</b> · '+esc(m.missing.join(", ")||"None listed missing")+'<br><b>Deadline</b> · '+esc(l.deadline||"Not provided")+'</div>'+
      '<div class="actions">'+sourceLink(l.url)+action(l.bookmark?"Remove bookmark":"Bookmark","bookmark",l.id)+action("Prepare draft","prepare",l.id,"primary")+action("Track","track",l.id)+ (mode==="manage"?action("Remove","remove-listing",l.id,"danger"):"")+'</div></article>';
  }
  function opportunities() {
    return title("Opportunity intelligence","Opportunities","Add a listing from its original source. Records remain unverified until independently checked.")+
      '<form class="card" id="listingForm"><h2>Add a source listing</h2><div class="fields">'+field("Opportunity title","title","","text")+field("Organization","organization","","text")+select("Category","type",["Internship","Job","Scholarship","Apprenticeship","Hackathon","Research","Fellowship"],"Internship")+field("Location","location","")+select("Work mode","mode",["Unspecified","Remote","On-site","Hybrid"],"Unspecified")+select("Experience level","experience",["Unspecified","Student","Entry level","Experienced"],"Unspecified")+field("Deadline","deadline","","date")+field("Original source URL","url","","url")+field("Required qualification (exact profile wording)","qualification","")+field("Required branch (if stated)","branch","")+field("Required skills, comma separated","skills","","text",true)+area("Description and eligibility details","description","")+'</div><div class="actions"><button class="primary">Add listing</button></div></form>'+
      section("Listing library")+'<div class="filterbar"><label>Search<input id="listingSearch" placeholder="Title, organization, skill or location"></label><label>Category<select id="listingFilter">'+options(["All","Internship","Job","Scholarship","Apprenticeship","Hackathon","Research","Fellowship"],"All")+'</select></label><label>Work mode<select id="modeFilter">'+options(["All","Remote","On-site","Hybrid"],"All")+'</select></label><label>Experience<select id="experienceFilter">'+options(["All","Student","Entry level","Experienced"],"All")+'</select></label><label class="checkline"><input type="checkbox" id="bookmarksOnly"> Bookmarks only</label></div><div class="grid two" id="listingResults" style="margin-top:13px"></div>';
  }
  function renderListings() {
    const dest=document.getElementById("listingResults"); if(!dest)return;
    const q=C.normalized(document.getElementById("listingSearch").value), type=document.getElementById("listingFilter").value;
    const mode=document.getElementById("modeFilter").value, experience=document.getElementById("experienceFilter").value, bookmarks=document.getElementById("bookmarksOnly").checked;
    const list=state.listings.filter(l=>(type==="All"||l.type===type)&&(mode==="All"||l.mode===mode)&&(experience==="All"||l.experience===experience)&&(!bookmarks||l.bookmark)&&C.normalized([l.title,l.organization,l.skills,l.location,l.qualification].join(" ")).includes(q)).sort((a,b)=>(a.deadline||"9999").localeCompare(b.deadline||"9999"));
    dest.innerHTML=list.length?list.map(l=>listingCard(l,"manage")).join(""):empty("No listings match. Add an original source to start.");
  }
  function matching() {
    return title("Career matching","Match explanations","Compare each listing’s stated course criteria and skill names with your recorded profile. This is a preliminary comparison.")+
      '<div class="notice">A skill overlap does not confirm academic eligibility. Other requirements in the original listing still need review.</div>'+
      (state.listings.length?'<div class="grid two">'+state.listings.map(l=>listingCard(l)).join("")+'</div>':empty("Add a listing to compare it with your profile."))+'<div class="actions">'+go("Add listings","opportunities")+'</div>';
  }
  function applications() {
    const app=state.applications.find(a=>a.id===draftText);
    return title("Application workspace","Application tracker","Prepare and edit drafts, then record the status of applications you submit yourself.")+
      (app?'<form class="card" id="draftForm"><h2>Review draft · '+esc(app.title)+'</h2><label>Editable draft<textarea name="text" style="min-height:220px">'+esc(app.text)+'</textarea></label><div class="actions"><button class="primary">Save draft</button>'+action("Download text","download-draft",app.id)+'</div></form>':"")+
      (state.applications.length?state.applications.map(a=>'<div class="card item"><div class="row"><div><h3>'+esc(a.title)+'</h3>'+sourceLink(a.url)+'</div>'+badge(a.status,"neutral")+'</div><div class="actions">'+action("Edit draft","edit-draft",a.id)+'<select class="inline-select" data-app-status="'+esc(a.id)+'">'+options(["Draft","Ready for review","Submitted","Closed"],a.status)+'</select>'+action("Remove","remove-app",a.id,"danger")+'</div></div>').join(""):empty("Prepare a draft from a listing to start tracking an application."))+
      '<div class="actions">'+go("Browse listings","opportunities")+'</div>';
  }
  function evidence() {
    return title("Evidence ledger","Source and claim records","Record the original source, excerpt and review notes. A link alone does not independently verify a claim.")+
      '<form class="card" id="evidenceForm"><div class="fields">'+field("Claim or record","claim","","text",true)+field("Original source URL","url","","url")+select("Review state","status",["Needs review","Partially verified","Source checked by student","Unverified"],"Needs review")+area("Supporting excerpt and notes","excerpt","")+'</div><div class="actions"><button class="primary">Add evidence record</button></div></form>'+
      section("Evidence history")+(state.ledger.length?state.ledger.map(e=>'<div class="card item"><div class="row"><h3>'+esc(e.claim)+'</h3>'+badge(e.status,"warn")+'</div><p class="small">'+esc(e.excerpt)+'</p><div class="hint">'+sourceLink(e.url)+' · Added '+esc(e.date)+'</div><div class="actions">'+action("Remove","remove-evidence",e.id,"danger")+'</div></div>').join(""):empty("No evidence records yet. Add a claim and its source."));
  }
  function interviewView() {
    let content=title("Interview practice","Mock interviews","Practice one question at a time. Review your own answer against the visible rubric and record a practice score.");
    if(interview) {
      if(interview.index<interview.questions.length) {
        const q=interview.questions[interview.index];
        content+='<div class="card"><div class="eyebrow">Question '+(interview.index+1)+' of '+interview.questions.length+'</div><h2>'+esc(q.question)+'</h2><p class="hint">Rubric · '+esc(q.concepts.join(" · "))+'</p><form id="answerForm">'+area("Your answer","answer","")+select("Self-assessment (0 = missing, 2 = clear and complete)","score",["0","1","2"],"1")+'<div class="actions"><button class="primary">Save answer and continue</button>'+action("End practice","end-interview")+'</div></form></div>';
      } else {
        content+='<div class="card"><h2>Practice report</h2><p class="muted">Self-assessment only. Scores do not predict hiring outcomes.</p>'+interview.answers.map((a,i)=>'<div class="item"><b>'+esc(interview.questions[i].question)+'</b><div class="pre">'+esc(a.answer)+'</div><div class="hint">Self-assessment '+esc(a.score)+'/2 · Review '+esc(interview.questions[i].concepts.join(", "))+'</div></div>').join("")+'<div class="actions">'+action("Close report","end-interview")+'</div></div>';
      }
    } else {
      content+='<form class="card" id="interviewForm"><div class="fields">'+select("Interview type","type",["Technical","Internship-specific","HR","Project-based","Adaptive"],"Technical")+'<label>Opportunity for role-specific practice<select name="listing"><option value="">Use career roadmap</option>'+state.listings.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.title)+'</option>').join("")+'</select></label></div><p class="hint">Technical questions use your roadmap. Select a listing for role-specific questions. Adaptive practice adjusts the next prompt using your self-assessment.</p><div class="actions"><button class="primary">Start practice</button></div></form>';
    }
    if(state.interviews.length) content+=section("Practice history")+'<div class="card">'+state.interviews.map((i,index)=>'<div class="item row"><div><b>'+esc(i.type)+'</b><div class="hint">'+esc(i.date)+' · '+i.count+' answers · self-assessment '+i.total+'/'+(i.count*2)+'</div></div>'+ (i.questions?action("View report","view-report",String(index)):"")+'</div>').join("")+'</div>';
    const report=state.interviews[reportIndex];
    if(report&&report.questions) content+='<div class="card" style="margin-top:13px"><h2>Saved practice report</h2><p class="hint">Your self-assessment and recorded answers.</p>'+report.questions.map((q,i)=>'<div class="item"><b>'+esc(q.question)+'</b><div class="pre">'+esc(report.answers[i].answer)+'</div><div class="hint">Self-assessment '+esc(report.answers[i].score)+'/2 · '+esc(q.concepts.join(", "))+'</div></div>').join("")+'<div class="actions">'+action("Close report","close-report")+'</div></div>';
    return content;
  }
  function settings() {
    return title("Workspace settings","Local data","This prototype saves your workspace in this browser when local storage is available.")+
      '<div class="card"><h2>Data controls</h2><p class="muted">Use fictional information on shared devices. Export a copy or clear the workspace when you choose.</p><div class="actions">'+action("Export workspace","export")+action("Clear local workspace","clear","","danger")+'</div><div class="hint">Storage status · '+(saved?"Available":"Unavailable, changes may be temporary")+'</div></div>'+
      '<div class="card" style="margin-top:13px"><h2>Prototype scope</h2><p class="muted">Matching and recommendations use explicit local rules. There is no live listing monitor, model connection, automatic application submission or college sign-in in this workspace.</p><a href="build.html">Read the architecture guide ↗</a></div>';
  }
  const views={dashboard,profile,career,skills,courses,opportunities,matching,interview:interviewView,applications,evidence,settings};
  const names={dashboard:"Dashboard",profile:"My profile",career:"Career ambition",skills:"My skills",courses:"Courses",opportunities:"Opportunities",matching:"Career matching",interview:"Mock interviews",applications:"Application tracker",evidence:"Evidence ledger",settings:"Settings"};
  function render() {
    document.getElementById("crumb").textContent=names[view];
    document.querySelectorAll("[data-view]").forEach(b=>{b.classList.toggle("active",b.dataset.view===view);if(b.dataset.view===view)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    root.innerHTML='<div id="message" class="notice" role="status" hidden></div>'+views[view]();
    if(view==="opportunities") {renderListings();document.getElementById("listingSearch").addEventListener("input",renderListings);["listingFilter","modeFilter","experienceFilter","bookmarksOnly"].forEach(id=>document.getElementById(id).addEventListener("change",renderListings));}
  }
  function navigate(v) {if(!views[v])return;view=v;location.hash=v;document.getElementById("nav").classList.remove("open");document.getElementById("menuToggle").setAttribute("aria-expanded","false");render();window.scrollTo(0,0);}
  function download(name,content,type) {const url=URL.createObjectURL(new Blob([content],{type:type||"text/plain"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.view||b.dataset.go){navigate(b.dataset.view||b.dataset.go);return;}
    if(b.id==="menuToggle"){const open=document.getElementById("nav").classList.toggle("open");b.setAttribute("aria-expanded",String(open));return;}
    const id=b.dataset.id, a=b.dataset.action;if(!a)return;
    if(a==="bookmark"){const l=state.listings.find(x=>x.id===id);if(l)l.bookmark=!l.bookmark;}
    if(a==="remove-listing")state.listings=state.listings.filter(x=>x.id!==id);
    if(a==="remove-skill")state.skills=state.skills.filter(x=>x.name!==id);
    if(a==="remove-curriculum"){state.curricula=state.curricula.filter(x=>x.id!==id);if(state.activeCurriculum===id)state.activeCurriculum="";}
    if(a==="remove-evidence")state.ledger=state.ledger.filter(x=>x.id!==id);
    if(a==="remove-app"){state.applications=state.applications.filter(x=>x.id!==id);draftText="";}
    if(a==="prepare"||a==="track"){
      const l=state.listings.find(x=>x.id===id);if(!l)return;
      let app=state.applications.find(x=>x.listingId===id);
      if(!app){app={id:uid(),listingId:id,title:l.title,url:l.url,status:"Draft",text:C.draft(state.profile,state.skills,l)};state.applications.push(app);}
      draftText=a==="prepare"?app.id:"";save();navigate("applications");return;
    }
    if(a==="edit-draft"){draftText=id;render();return;}
    if(a==="download-draft"){const app=state.applications.find(x=>x.id===id);if(app)download("application-draft.txt",app.text);return;}
    if(a==="end-interview"){interview=null;render();return;}
    if(a==="view-report"){reportIndex=Number(id);render();return;}
    if(a==="close-report"){reportIndex=-1;render();return;}
    if(a==="export"){download("campus-compass-workspace.json",JSON.stringify(state,null,2),"application/json");return;}
    if(a==="clear"){if(!confirm("Clear all locally saved workspace data?"))return;state=fresh();interview=null;draftText="";}
    save();render();
  });
  document.addEventListener("change",e=>{if(e.target.dataset.appStatus){const app=state.applications.find(a=>a.id===e.target.dataset.appStatus);if(app){app.status=e.target.value;save();render();}}});
  document.addEventListener("submit",e=>{
    const form=e.target;e.preventDefault();const f=Object.fromEntries(new FormData(form).entries());
    if(form.id==="profileForm"){state.profile=Object.assign(state.profile,f);save();render();notify("Profile saved.");}
    if(form.id==="careerForm"){if(!f.career.trim()){notify("Enter a career ambition.");return;}state.career=f.career.trim();state.roadmapMode=f.mode;state.activeCurriculum=f.curriculum;save();render();notify("Roadmap updated.");}
    if(form.id==="curriculumForm"){
      const topics=C.parseTopics(f.topics);
      if(![f.board,f.scheme,f.branch,f.semester,f.subject].every(x=>x.trim())||!C.validLink(f.url)||!topics.length){notify("Complete the source details and add at least one topic.");return;}
      if(new Set(topics.map(t=>C.normalized(t.name))).size!==topics.length){notify("Use a distinct name for each topic.");return;}
      const record=Object.assign(f,{id:uid(),topics});delete record.topicsText;
      state.curricula.push(record);state.activeCurriculum=record.id;state.roadmapMode="curriculum";save();render();notify("Curriculum saved. The source must match your profile to display its topics.");
    }
    if(form.id==="skillForm"){
      const name=f.name.trim();if(!name)return;
      if(f.status==="Demonstrated"&&!C.validLink(f.evidence)){notify("Add an evidence link before recording a demonstrated skill.");return;}
      if(f.evidence&&!C.validLink(f.evidence)){notify("Use a complete evidence URL.");return;}
      state.skills=state.skills.filter(s=>C.normalized(s.name)!==C.normalized(name));state.skills.push({name,status:f.status,evidence:f.evidence});save();render();notify("Skill saved as self-recorded.");
    }
    if(form.id==="listingForm"){
      if(!f.title.trim()||!f.organization.trim()||!C.validLink(f.url)){notify("Enter a title, organization and original source URL.");return;}
      if(state.listings.some(l=>l.url===f.url&&C.normalized(l.title)===C.normalized(f.title))){notify("This listing is already in your library.");return;}
      state.listings.push(Object.assign(f,{id:uid(),bookmark:false,added:today()}));save();render();notify("Listing added for review.");
    }
    if(form.id==="evidenceForm"){
      if(!f.claim.trim()||!C.validLink(f.url)){notify("Enter a claim and a complete source URL.");return;}
      state.ledger.push(Object.assign(f,{id:uid(),date:today()}));save();render();notify("Evidence record added.");
    }
    if(form.id==="draftForm"){const app=state.applications.find(a=>a.id===draftText);if(app){app.text=f.text;save();render();notify("Draft saved.");}}
    if(form.id==="interviewForm"){const listing=state.listings.find(l=>l.id===f.listing), questions=C.questions(plan(),f.type,listing);if(!questions.length){notify("Choose a roadmap or a listing with required skills first.");return;}interview={type:f.type,index:0,questions,answers:[]};render();}
    if(form.id==="answerForm"&&interview){
      if(!f.answer.trim()){notify("Write an answer before continuing.");return;}
      interview.answers.push({answer:f.answer,score:Number(f.score)});interview.index++;
      if(interview.type==="Adaptive"&&interview.index<interview.questions.length){
        const q=interview.questions[interview.index];q.question=Number(f.score)<2?"Before moving on, explain "+q.skill+" in simpler terms and give a small example.":"For "+q.skill+", describe a trade-off and a situation where you would use it.";
      }
      if(interview.index===interview.questions.length){state.interviews.push({type:interview.type,date:today(),count:interview.answers.length,total:interview.answers.reduce((n,a)=>n+a.score,0),questions:interview.questions,answers:interview.answers});save();}
      render();
    }
  });
  window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(views[v]&&v!==view){view=v;render();}});
  const initial=location.hash.slice(1);if(views[initial])view=initial;render();
})();
