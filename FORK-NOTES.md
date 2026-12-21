# Styling sandbox

Fork of timklapdor/uoa-online used to try out CSS and layout changes before proposing them to Tim. Content edits stay in Tim's repo via Pages CMS.


## To do

- Home page hero photo (`src/images/hero-campus-placeholder*.jpg`) is a placeholder with no licence. Get a licensed image from Marketing and replace it, with the credit they require, before any of this goes to the live site.

## Easter egg: the Orca Pod
Six small orcas are hidden around the site: on the corner of the Home page video, in the corner of the About page quote, peeking out of a team photo on the People page, drifting across the workflow diagram on the Process page, and surfacing from the bottom of the last card on the Tools page. The hardest one is tiny and faint in the bottom-right corner of the Assessments section on the Systems Thinking for a Complex World course page. The SPOTS list in base.njk sets where each one goes. Clicking one makes it leap across the screen and shows how many of the five you've found (saved in the browser). Finding all five sends the whole pod across. Image: src/images/orca.png (Google Noto Emoji, Apache 2.0). Code: the "Easter egg" script in base.njk and the "Orca Pod" styles in _refresh.scss.
