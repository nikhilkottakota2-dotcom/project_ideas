(function(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CampusCore = api;
})(typeof window !== "undefined" ? window : globalThis, function() {
  const levels = ["Not started", "Learning", "Practiced", "Demonstrated"];
  const normalized = value => String(value || "").trim().toLowerCase();
  const split = value => [...new Set(String(value || "").split(",").map(x => x.trim()).filter(Boolean))];
  const validLink = value => {
    try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; }
  };
  function analyze(data, career, skillRecords) {
    if (!Object.hasOwn(data.careers, career)) return [];
    const records = new Map(skillRecords.map(s => [normalized(s.name), s]));
    return (data.careers[career] || []).map(([name, required]) => {
      const record = records.get(normalized(name));
      const level = record ? Math.max(0, levels.indexOf(record.status)) : 0;
      return {name, required, level, status: levels[level], gap: level < required,
        hours: data.skills[name].hours, project: data.skills[name].project,
        evidence: record && record.evidence || ""};
    });
  }
  function curriculumPlan(record, skillRecords) {
    if (!record) return [];
    const records = new Map(skillRecords.map(s => [normalized(s.name), s]));
    return record.topics.map(topic => {
      const skill = records.get(normalized(topic.name));
      const level = skill ? Math.max(0, levels.indexOf(skill.status)) : 0;
      return {name:topic.name, unit:topic.unit, level, status:levels[level], gap:level < 2,
        curriculum:true, evidence:skill && skill.evidence || ""};
    });
  }
  function sameCurriculum(profile, record) {
    return Boolean(record && ["board","scheme","branch","semester"].every(
      key => normalized(profile[key]) && normalized(profile[key]) === normalized(record[key])
    ));
  }
  function parseTopics(text) {
    return String(text || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const separator = line.indexOf("|");
      return separator < 0 ? {unit:"",name:line} :
        {unit:line.slice(0,separator).trim(),name:line.slice(separator+1).trim()};
    }).filter(topic => topic.name);
  }
  function match(profile, skillRecords, listing) {
    const qualification = normalized(listing.qualification);
    const branch = normalized(listing.branch);
    const academic = [];
    if (qualification) academic.push(normalized(profile.qualification) === qualification ? "Match" : profile.qualification ? "Does not match" : "Unknown");
    if (branch) academic.push(normalized(profile.branch) === branch ? "Match" : profile.branch ? "Does not match" : "Unknown");
    const eligibility = academic.includes("Does not match") ? "Criteria mismatch" :
      academic.length && academic.every(x => x === "Match") ? "Listed course criteria match" : "Needs review";
    const names = new Set(skillRecords.filter(s => s.status !== "Not started").map(s => normalized(s.name)));
    const required = split(listing.skills);
    const matched = required.filter(x => names.has(normalized(x)));
    const missing = required.filter(x => !names.has(normalized(x)));
    return {eligibility, matched, missing};
  }
  function expired(deadline, today) {
    return Boolean(deadline && deadline < today);
  }
  function draft(profile, skillRecords, listing) {
    const required = new Set(split(listing.skills).map(normalized));
    const skills = skillRecords.filter(s => s.status !== "Not started" && required.has(normalized(s.name))).map(s => s.name + " (" + s.status.toLowerCase() + ")");
    return [
      profile.name || "Name to be added",
      [profile.qualification, profile.branch, profile.college].filter(Boolean).join(" · ") || "Academic details to be added",
      "Skills: " + (skills.join(", ") || "Add relevant skills"),
      "Projects: " + (profile.projects || "Add a project you can describe"),
      "",
      "Application for " + (listing.title || "the opportunity") + (listing.organization ? " at " + listing.organization : ""),
      "I am interested in this opportunity. My relevant background includes " +
        (skills.length ? skills.join(", ") : "[add relevant experience]") + ".",
      "Add a specific example and explain your interest before sending."
    ].join("\n");
  }
  function questions(plan, type, listing) {
    const prompts = {
      "Python":["Explain a Python list and dictionary. When would you choose each?",["List behavior","Dictionary keys","Relevant example"]],
      "SQL":["Explain an INNER JOIN and a LEFT JOIN with a small example.",["Matching rows","Unmatched rows","Relevant example"]],
      "Machine learning":["How would you separate training and evaluation data?",["Training purpose","Held-out data","Reason for separation"]],
      "Model evaluation":["How would you evaluate a model that predicts rare events?",["Metric choice","Class imbalance","Reasoning"]],
      "Statistics":["What does the standard deviation describe?",["Spread","Relationship to mean","Example"]],
      "REST APIs":["Describe a request and response for a reading-list API.",["Resource","Request method","Response example"]],
      "JavaScript":["Explain how an array filter works with an example.",["Input array","Predicate","Result"]],
      "Data structures":["Compare a list and a dictionary for lookup tasks.",["Structure","Lookup behavior","Trade-off"]]
    };
    if (type === "Internship-specific" && listing) {
      const skills = split(listing.skills);
      if (skills.length) return skills.slice(0, 5).map(skill => ({
        question: "How would you use " + skill + " in the context of " + listing.title + "? Give an example.",
        concepts: ["Relevant skill explanation", "Connection to role", "Specific example"], skill
      }));
    }
    const chosen = plan.slice(0, 4).map(x => ({
      question: prompts[x.name] ? prompts[x.name][0] : "Explain " + x.name + " and give a practical example from your work or learning.",
      concepts: prompts[x.name] ? prompts[x.name][1] : ["Accurate definition", "Relevant example", "Clear explanation"],
      skill: x.name
    }));
    if (type === "Project-based") chosen.unshift({question:"Describe a project you worked on, your contribution, and one trade-off.",concepts:["Specific contribution","Trade-off","Outcome"],skill:"Project discussion"});
    if (type === "HR") chosen.unshift({question:"Why are you interested in this role, and what would you like to learn?",concepts:["Relevant motivation","Specific goal","Clear explanation"],skill:"Communication"});
    return chosen.slice(0, 5);
  }
  return {levels, normalized, split, validLink, analyze, curriculumPlan, sameCurriculum, parseTopics, match, expired, draft, questions};
});
