
const eleventySass = require("@11tyrocks/eleventy-plugin-sass-lightningcss");
const Image = require("@11ty/eleventy-img");
const path = require("path");
const markdownItDeflist = require("markdown-it-deflist");
const embedYouTube = require("eleventy-plugin-youtube-embed");
const markdownItCallouts = require("markdown-it-callouts").default;
const markdownItAnchor = require("markdown-it-anchor");
const markdownItToc = require("markdown-it-table-of-contents");
const markdownItMark = require("markdown-it-mark");

const markdownItTocOptions = {
	includeLevel: [2],
	containerHeaderHtml: "<h4>Table of Contents</h4>",
	listType: "ul",
};

module.exports = function (eleventyConfig) {
  // Changes with every build so browsers fetch the new stylesheet straight away
  eleventyConfig.addGlobalData("buildTime", () => Date.now());
  eleventyConfig.addPassthroughCopy("./src/images");
  eleventyConfig.addPassthroughCopy("./src/assets");
  eleventyConfig.addPassthroughCopy("./src/media");
  eleventyConfig.addPassthroughCopy("./src/css/oua-theme.css");
  eleventyConfig.ignores.add("./src/media/h5p/**");
  eleventyConfig.setServerOptions({showAllHosts: true,}); // Add support for serving HTML files without extensions
  eleventyConfig.addPlugin(eleventySass);
  eleventyConfig.addPlugin(embedYouTube);

  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItDeflist));
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItCallouts));
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItAnchor));
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItToc, markdownItTocOptions));
  eleventyConfig.amendLibrary("md", (mdLib) => mdLib.use(markdownItMark));

  eleventyConfig.addPairedShortcode('aside', (children) => `<aside>${children}</aside>`);
  eleventyConfig.addPairedShortcode('article', (children) => `<article>${children}</article>`);


  //Adding find filter for people image matching
  eleventyConfig.addFilter("find", function(array, key, value) {
  return array.find(item => item[key] === value);
  });

  // Split a learning outcome into its action verb (with any leading adverbs) and the rest
  eleventyConfig.addFilter("cloSplit", function(text) {
    const words = String(text || "").trim().split(/\s+/);
    const notAdverbs = ["apply", "supply", "rely", "comply", "reply", "family"];
    const isAdverb = (w) => /ly,?$/i.test(w) && !notAdverbs.includes(w.toLowerCase().replace(/,$/, ""));
    let n = 0;
    while (n < words.length - 1 && (isAdverb(words[n]) || (n > 0 && words[n].toLowerCase() === "and" && isAdverb(words[n + 1])))) n++;
    n = Math.min(n + 1, words.length);
    return [words.slice(0, n).join(" "), words.slice(n).join(" ")];
  });

  // Design review: an in-section vote card for one decision
  eleventyConfig.addShortcode("reviewVote", function(id) {
    const review = require("./src/_data/review.json");
    if (!review.enabled || review.closed) return "";
    /* Voting now lives only on the design review page: no sticky notes on the rest of the site */
    if (!((this.page && this.page.url) || "").includes("design-review")) return "";
    const i = review.decisions.findIndex(x => x.id === id);
    if (i < 0) return "";
    const d = review.decisions[i];
    const total = review.decisions.length;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const isIndependent = !!d.independent;
    const labels = Object.assign({ proposed: "Use the suggested design", original: "Keep the current design", different: "Something different", none: "No preference" }, d.choices || {});
    const order = isIndependent ? ["proposed", "different", "none"] : ["proposed", "original", "different", "none"];
    const buttons = order.map(k => `<button type="button" class="vote-btn${k === "none" ? " vote-btn-quiet" : ""}" data-choice="${k}">${esc(labels[k])}</button>`).join("\n    ");
    const intro = isIndependent
      ? `<p class="vote-compare">This is a suggested new home page. The current site uses this page for the team's working checklist, so it isn't a like-for-like comparison: please vote on this page on its own merits.</p>`
      : `<p class="vote-compare">You're looking at the <strong>suggested design</strong> for this section. Compare it with the current design before you vote:</p>
  <div class="vote-links">
    <a class="vote-link vote-link-original" href="${review.originalSite}${d.page}" target="_blank" rel="noopener">View the current design<span class="visually-hidden"> (opens in a new tab)</span> &#8599;</a>
    <a class="vote-link" href="/uoa-online/design-review/#${d.id}">See both side by side</a>
  </div>`;
    return `<aside class="vote-card${isIndependent ? " is-independent" : ""}" id="vote-${d.id}" data-decision="${d.id}" data-labels='${esc(JSON.stringify(labels)).replace(/'/g, "&#39;")}' aria-labelledby="vote-${d.id}-title">
  <div class="vote-head">
    <span class="vote-step">Design question ${i + 1} of ${total}</span>
    <h4 id="vote-${d.id}-title">What do you think of ${esc(d.short)}?</h4>
    ${intro}
  </div>
  <div class="vote-choices" role="group" aria-label="Your vote">
    ${buttons}
  </div>
  <div class="vote-more" hidden>
    <label class="vote-name-label" hidden>Your name <input type="text" class="vote-name" autocomplete="name" placeholder="So we can follow up on ideas"></label>
    <label>Comments or ideas (optional) <textarea class="vote-comment" rows="2" placeholder="What would you change or keep?"></textarea></label>
    <div class="vote-actions"><button type="button" class="vote-send">Save my vote</button><span class="vote-status" aria-live="polite"></span></div>
  </div>
</aside>`;
  });

  // To identify any image type:
  eleventyConfig.addFilter("isImage", function(value) {
  if (!value) return false;
  const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'];
  return imageExtensions.some(ext => value.toLowerCase().endsWith(ext));
  });

  // To render stuff as markdown
  eleventyConfig.addFilter("markdown", function(value) {
  if (!value) return '';
  const md = require("markdown-it")({
    html: true,
    breaks: true,
    linkify: true
  });
  return md.render(value);
});

  // Portfolio pages: absolute site address for share links and preview cards.
  // Works on any fork: the GitHub Action sets GITHUB_REPOSITORY (owner/repo).
  const siteOwner = (process.env.GITHUB_REPOSITORY || "rbdigitaldesign/uoa-online").split("/")[0];
  eleventyConfig.addGlobalData("siteUrl", `https://${siteOwner}.github.io/uoa-online`);

  // Portfolio pages: the courses a person is named on, with their role on each
  eleventyConfig.addFilter("personCourses", function(courses, name) {
    const programNames = { IB: "International Business", HSM: "Health Services Management" };
    return (courses || [])
      .map(c => {
        const m = (c.data.Team || []).find(t => t.Name === name);
        if (!m) return null;
        const cname = String(c.data.CourseName || "").trim();
        return {
          name: cname,
          slug: cname.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          programCodes: (c.data.Programs || []).map(p => String(p).toLowerCase()),
          url: c.url,
          role: m.Role,
          involvement: m.Involvement,
          cycle: c.data.DevCycle,
          programs: (c.data.Programs || []).map(p => programNames[p] || p),
          resources: (c.data.Media || []).length,
          snapshots: (c.data.Snapshot || []).length
        };
      })
      .filter(Boolean)
      .sort((a, b) => (a.cycle || 0) - (b.cycle || 0) || a.name.localeCompare(b.name));
  });

  // Portfolio pages: a snapshot of a person's contribution, from the course data
  eleventyConfig.addFilter("personSnapshot", function(courses, name) {
    const mine = (courses || []).filter(c => (c.data.Team || []).some(t => t.Name === name));
    const leads = mine.filter(c => (c.data.Team || []).some(t => t.Name === name && t.Involvement === "Lead")).length;
    const cycles = mine.map(c => Number(c.data.DevCycle)).filter(n => !isNaN(n));
    const colleagues = new Set(), authors = new Set(), programs = new Set();
    let videos = 0, interactives = 0, other = 0;
    mine.forEach(c => {
      (c.data.Team || []).forEach(t => {
        if (!t.Name || t.Name === name) return;
        colleagues.add(t.Name);
        if (t.Role === "Course Author") authors.add(t.Name);
      });
      (c.data.Programs || []).forEach(p => programs.add(String(p).toLowerCase()));
      (c.data.Media || []).forEach(m => {
        if (m.Type === "YOUTUBE" || m.Type === "ECHO") videos++;
        else if (m.Type === "H5P" || m.Type === "IFRAME") interactives++;
        else other++;
      });
    });
    return {
      courses: mine.length, leads,
      cycleFrom: cycles.length ? Math.min(...cycles) : null,
      cycleTo: cycles.length ? Math.max(...cycles) : null,
      programs: Array.from(programs),
      colleagues: colleagues.size, authors: authors.size,
      resources: videos + interactives + other, videos, interactives, other
    };
  });

  // Portfolio pages: link each skill to the pieces of work that show it
  eleventyConfig.addFilter("skillEvidence", function(courses, evidence) {
    return (evidence || []).map(e => {
      const c = (courses || []).find(x => String(x.data.CourseName || "").trim() === String(e.course || "").trim());
      if (!c) { console.warn(`[portfolio] Skill evidence: course not found: "${e.course}"`); return null; }
      const pools = [["Media", "learning resource"], ["Planning", "planning"], ["Snapshot", "snapshot"]];
      for (const [key, kind] of pools) {
        const m = (c.data[key] || []).find(x => String(x.Name || "").trim() === e.item);
        if (m) {
          const slug = String(e.course).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          const local = key !== "Media" && m.Link && !/^https?:/.test(m.Link) ? m.Link : "";
          const label = key === "Planning" ? "Planning" : key === "Snapshot" ? "Snapshot" : ({ YOUTUBE: "Video", ECHO: "Video", H5P: "Interactive", IFRAME: "Interactive", IMG: "Image" }[m.Type] || "Resource");
          const firstPara = String(m.Description || "").split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim();
          const note = e.why || (firstPara.length > 120 ? firstPara.slice(0, firstPara.lastIndexOf(" ", 117)) + "…" : firstPara);
          return {
            name: m.Name, kind, label, course: e.course, slug, note,
            url: c.url + (key === "Planning" ? "#planning" : ""),
            youtube: m.Type === "YOUTUBE" ? m.Link : null,
            image: e.thumb ? "/images/portfolio/" + e.thumb : (local ? (key === "Planning" ? "/images/miro/" + local : "/images/archive/" + slug + "/" + local) : ""),
            isSnapshot: key === "Snapshot"
          };
        }
      }
      console.warn(`[portfolio] Skill evidence: "${e.item}" not found in ${e.course} (check it matches the name on the course page)`);
      return null;
    }).filter(Boolean);
  });

  // Portfolio pages: skills and methods built automatically from the person's courses (Course Development only)
  eleventyConfig.addFilter("autoSkills", function(courses, name, role) {
    const mine = (courses || []).filter(c => (c.data.Team || []).some(t => t.Name === name))
      .sort((a, b) => (Number(a.data.DevCycle) || 0) - (Number(b.data.DevCycle) || 0));
    if (!mine.length) return [];
    const ded = /Digital Education Developer/i.test(role || "");
    const txt = m => (String(m.Name || "") + " " + String(m.Description || "")).toLowerCase();
    const isScenario = m => /scenario|case study|branching|simulation|journey|decision|dilemma|role-play|role play/.test(txt(m));
    const isTimeline = m => /timeline|interactive video/.test(String(m.Name || "").toLowerCase());
    const isCustom = m => m.Type === "IFRAME" && /mediaproduction|oua-interactives|uamediaprod/.test(String(m.Link || ""));
    const isInteractive = m => m.Type === "H5P" || (m.Type === "IFRAME" && !/miro\.com|canva\.com/i.test(String(m.Link || "")));
    const defs = ded ? [
      { name: "H5P practice activities", summary: "Low-stakes activities that let students check their understanding as they work through a lesson.", pool: "Media", test: m => m.Type === "H5P" && !isScenario(m) && !isTimeline(m) },
      { name: "Scenarios and case-based interactives", summary: "Interactives that put students in a realistic situation and ask them to make the call.", pool: "Media", test: m => isInteractive(m) && isScenario(m) },
      { name: "Interactive video and timelines", summary: "Turning videos and sequences of events into something students can step through at their own pace.", pool: "Media", test: m => m.Type === "H5P" && isTimeline(m) },
      { name: "Custom web interactives in the course build", summary: "Bringing the media team's custom interactives into lessons so they sit naturally in the learning sequence.", pool: "Media", test: isCustom },
      { name: "Course build in MyUni", summary: "Lesson pages built to the visual style guide, with clear structure, signposts and embedded media.", pool: "Snapshot", test: () => true }
    ] : [
      { name: "Scenario-based learning", summary: "Decision-making practice where students apply ideas to realistic situations and see the consequences.", pool: "Media", test: m => isInteractive(m) && isScenario(m) },
      { name: "Interactive design", summary: "Low-stakes practice, in H5P and custom builds with the media team, that turns abstract ideas into something students can explore.", pool: "Media", test: m => isInteractive(m) && !isScenario(m) },
      { name: "Co-design and planning in Miro", summary: "Course catalogues, maps and alignment frames built with academics to shape the course before development.", pool: "Planning", test: m => /\.(jpe?g|png|gif|webp)$/i.test(String(m.Link || "")) },
      { name: "Video and media design", summary: "Short videos planned with course authors to explain, demonstrate and bring the teacher's voice into the course.", pool: "Media", test: m => m.Type === "YOUTUBE" },
      { name: "Lesson design", summary: "Lesson pages that sequence explanation, examples and activities so students know what to do and why.", pool: "Snapshot", test: () => true }
    ];
    const used = new Set();
    const out = [];
    for (const d of defs) {
      const perCourse = mine.map(c => (c.data[d.pool] || []).filter(m => m && m.Name && d.test(m)).map(m => ({ course: String(c.data.CourseName || "").trim(), item: String(m.Name).trim() })));
      const ev = [];
      for (let round = 0; ev.length < 4 && perCourse.some(l => l.length > round); round++) {
        for (const l of perCourse) {
          const e = l[round];
          if (!e || ev.length >= 4) continue;
          const key = e.course + "|" + e.item;
          if (used.has(key)) continue;
          used.add(key); ev.push(e);
        }
      }
      if (ev.length >= 2) out.push({ name: d.name, summary: d.summary, evidence: ev });
    }
    return out;
  });

  // Portfolio pages: toolkit, one dot per course, filled where the tool or format was used
  eleventyConfig.addFilter("personToolkit", function(courses, name, extras) {
    const mine = (courses || [])
      .filter(c => (c.data.Team || []).some(t => t.Name === name))
      .sort((a, b) => (Number(a.data.DevCycle) || 0) - (Number(b.data.DevCycle) || 0));
    const nameOf = c => String(c.data.CourseName || "").trim();
    const media = c => c.data.Media || [];
    const rows = [
      { name: "Video explainers", test: c => media(c).some(m => m.Type === "YOUTUBE" || m.Type === "ECHO") },
      { name: "H5P interactives", test: c => media(c).some(m => m.Type === "H5P") },
      { name: "Custom web interactives", test: c => media(c).some(m => m.Type === "IFRAME" && !/miro\.com/i.test(String(m.Link || ""))) },
      { name: "Course planning artefacts", test: c => (c.data.Planning || []).length > 0 }
    ].map(r => ({ name: r.name, used: mine.map(c => ({ course: nameOf(c), on: !!r.test(c) })) }));
    (extras || []).forEach(x => {
      const list = (x.courses || []).map(v => String(v).trim());
      rows.push({ name: x.name, used: mine.map(c => ({ course: nameOf(c), on: !!x.allCourses || list.includes(nameOf(c)) })) });
    });
    rows.forEach(r => { r.count = r.used.filter(u => u.on).length; r.total = r.used.length; });
    return rows.filter(r => r.count > 0).sort((a, b) => b.count - a.count);
  });

  // Portfolio pages: look up each featured piece in its course's learning resources
  eleventyConfig.addFilter("portfolioItems", function(courses, featured) {
    return (featured || []).map(f => {
      const c = (courses || []).find(x => String(x.data.CourseName || "").trim() === String(f.course || "").trim());
      if (!c) { console.warn(`[portfolio] Selected work: course not found: "${f.course}"`); return null; }
      const m = (c.data.Media || []).find(x => String(x.Name || "").trim() === String(f.item || "").trim());
      if (!m) { console.warn(`[portfolio] Selected work: "${f.item}" not found in ${f.course} (check it matches the resource name on the course page)`); return null; }
      const typeLabels = { YOUTUBE: "Video", H5P: "Interactive", IFRAME: "Interactive", ECHO: "Video", IMG: "Image" };
      const desc = String(m.Description || "").split(/\n\s*\n/)[0].replace(/\s+/g, " ").trim();
      const cname = String(c.data.CourseName || "").trim();
      return {
        name: m.Name,
        kind: m.Type === "YOUTUBE" || m.Type === "ECHO" ? "video" : (m.Type === "IMG" ? "image" : "interactive"),
        thumb: f.thumb || "",
        slug: cname.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        programCodes: (c.data.Programs || []).map(p => String(p).toLowerCase()),
        type: typeLabels[m.Type] || "Resource",
        youtube: m.Type === "YOUTUBE" ? m.Link : null,
        why: f.why || "",
        description: desc,
        course: f.course,
        courseUrl: c.url
      };
    }).filter(Boolean);
  });

  // Create a filter to limit number of characters
  eleventyConfig.addFilter("limit", function(value, length) {
  if (!value) return '';
  return value.substring(0, length);
  });

   // Create a collection that aggregates all team members
  eleventyConfig.addCollection("teamMembers", function(collectionApi) {
    const courses = collectionApi.getFilteredByTag("courses"); // Adjust tag as needed
    const teamMap = new Map();
    
    courses.forEach(course => {
      const team = course.data.Team || [];
      
      team.forEach(member => {
        const name = member.Name;
        const role = member.Role;
        
        if (!name) return; // Skip if no name
        
        // Create a unique key for each person-role combination
        const key = `${name}|${role}`;
        
        if (teamMap.has(key)) {
          const existing = teamMap.get(key);
          existing.courseCount++;
          existing.courses.push({
            title: course.data.title,
            url: course.url,
            involvement: member.Involvement
          });
        } else {
          teamMap.set(key, {
            name: name,
            role: role,
            courseCount: 1,
            courses: [{
              title: course.data.title,
              url: course.url,
              involvement: member.Involvement
            }]
          });
        }
      });
    });
    
    // Convert Map to array and sort by course count (descending)
    return Array.from(teamMap.values())
      .sort((a, b) => b.courseCount - a.courseCount);
  });
  
  // Optional: Create a filter to get team members by role
  eleventyConfig.addFilter("teamByRole", function(teamMembers, role) {
    return teamMembers.filter(member => member.role === role);
  });
  
  // Optional: Create a filter to get all unique roles
  eleventyConfig.addFilter("uniqueRoles", function(teamMembers) {
    const roles = new Set(teamMembers.map(m => m.role));
    return Array.from(roles).sort();
  });

  // Shortcode for background images
  eleventyConfig.addNunjucksAsyncShortcode("bgImage", async function(src, alt = "") {
    // Construct the full path to the source image
    const fullSrc = path.join("./images/banners/", src);
    
    let metadata = await Image(fullSrc, {
      widths: [500, 800, 1200],
      formats: ["webp", "jpeg"],
      outputDir: "./_site/images/banners/optimized/",
      urlPath: "/images/banners/optimized/",
      filenameFormat: function (id, src, width, format) {
        const extension = path.extname(src);
        const name = path.basename(src, extension);
        return `${name}-${width}w.${format}`;
      }
    });

    // Get the largest JPEG for fallback
    let fallbackImage = metadata.jpeg[metadata.jpeg.length - 1];
    
    // Generate srcset for different sizes
    let webpSrcset = metadata.webp.map(img => `${img.url} ${img.width}w`).join(", ");
    let jpegSrcset = metadata.jpeg.map(img => `${img.url} ${img.width}w`).join(", ");
    
    return JSON.stringify({
      fallback: fallbackImage.url,
      webpSrcset: webpSrcset,
      jpegSrcset: jpegSrcset,
      webp: metadata.webp,
      jpeg: metadata.jpeg
    });
  });

  // Simple shortcode that returns the optimized URL for a specific size
  eleventyConfig.addAsyncShortcode("bgImageUrl", async function(src, width = 1200) {
    const fs = require("fs");
    const fullSrc = path.resolve(__dirname, "./src/images/banners/", src);
    
    // Check if file exists before processing
    if (!fs.existsSync(fullSrc)) {
      console.warn(`Warning: Banner image not found: ${fullSrc}`);
      // Return fallback path
      return `../../images/banners/${src}`;
    }
    
    try {
      let metadata = await Image(fullSrc, {
        widths: [width],
        formats: ["jpeg"],
        outputDir: "./docs/images/banners/optimized/",
        urlPath: "../../images/banners/optimized/",
        filenameFormat: function (id, src, width, format) {
          const extension = path.extname(src);
          const name = path.basename(src, extension);
          return `${name}-${width}w.${format}`;
        }
      });

      return metadata.jpeg[0].url;
    } catch (error) {
      console.error(`Error processing image ${src}:`, error.message);
      // Return fallback path on error
      return `../../images/banners/${src}`;
    }
  });

  // Alternative version with single ../ path
  eleventyConfig.addAsyncShortcode("bgImageUrlShort", async function(src, width = 1200) {
    const fs = require("fs");
    const fullSrc = path.resolve(__dirname, "./src/images/banners/", src);
    
    // Check if file exists before processing
    if (!fs.existsSync(fullSrc)) {
      console.warn(`Warning: Banner image not found: ${fullSrc}`);
      return `../images/banners/${src}`;
    }
    
    try {
      let metadata = await Image(fullSrc, {
        widths: [width],
        formats: ["jpeg"],
        outputDir: "./docs/images/banners/optimized/",
        urlPath: "../images/banners/optimized/",
        filenameFormat: function (id, src, width, format) {
          const extension = path.extname(src);
          const name = path.basename(src, extension);
          return `${name}-${width}w.${format}`;
        }
      });

      return metadata.jpeg[0].url;
    } catch (error) {
      console.error(`Error processing image ${src}:`, error.message);
      return `../images/banners/${src}`;
    }
  });

  ///
  ///Person Image
  ////



  
  return {
    pathPrefix: "/uoa-online/", 
    dir: {
      input: "src",
      output: "docs",
      layouts: '_layouts'
    },
  };
};