# Styling sandbox

Fork of timklapdor/uoa-online used to try out CSS and layout changes before proposing them to Tim. Content edits stay in Tim's repo via Pages CMS.


## To do

- Home page hero photo (`src/images/hero-campus-placeholder*.jpg`) is a placeholder with no licence. Get a licensed image from Marketing and replace it, with the credit they require, before any of this goes to the live site.

## Easter egg: the Orca Pod
Six small orcas are hidden around the site: on the corner of the Home page video, in the corner of the About page quote, peeking out of a team photo on the People page, drifting across the workflow diagram on the Process page, and surfacing from the bottom of the last card on the Tools page. The hardest one is tiny and faint in the bottom-right corner of the Assessments section on the Systems Thinking for a Complex World course page. The SPOTS list in base.njk sets where each one goes. Clicking one makes it leap across the screen and shows how many of the five you've found (saved in the browser). Finding all five sends the whole pod across. Image: src/images/orca.png (Google Noto Emoji, Apache 2.0). Code: the "Easter egg" script in base.njk and the "Orca Pod" styles in _refresh.scss.

## Portfolio pages (first version, 22 Dec 2026)
- Any profile in src/people/ becomes a shareable portfolio by adding `portfolio: true`, a one-line `headline`, and a `featured` list (course name + learning resource name + optional `why`). Rich's profile is the example.
- Courses, roles, programs and counts come from each course's Team list, so nothing else needs maintaining.
- Share buttons: copy link, LinkedIn share, Save as PDF (print styles hide the navigation).
- LinkedIn preview tags use `siteUrl`, worked out from GITHUB_REPOSITORY in .eleventy.js, so it is correct on Tim's repo after the merge too.
- Profiles without `portfolio: true` keep Tim's original layout.
- 22 Dec: portfolio fields added to the Profiles form in .pages.yml (portfolio switch, headline, approach steps, selected work, skills with evidence). Course is a dropdown; resource names are typed and must match the course page. The build logs a "[portfolio]" warning when one doesn't match.

## Design review round 1 (23 Dec 2026)
Changes made from the first round of team votes and comments are grouped in one block at the end of _refresh.scss ("Design review, round 1"), each labelled with its review question. Template changes: plain CLO list and team-name links (course.njk), resource description above the resource and controls under the heading (course.njk), simplified course pager (course.njk), rubric tables (q-and-a.md), course name search (course-list.njk), update note on the review page. Program colours are now the course cue box colours: HSM #4bcaf0, IB #fb7024 (_colours.scss), with darker ink variants for text.
