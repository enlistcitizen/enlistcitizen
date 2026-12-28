# enlistcitizen.com

GitHub Pages builds the site from these files with Jekyll. There is nothing to run or install.

Every part that shows on more than one page is written once. Change it there and all pages follow.

## Where to change what

| What | File |
| --- | --- |
| Menu | `_includes/header.html` |
| Footer | `_includes/footer.html` |
| Notice at the foot of the page | first line of `js/site.js` |
| Referral code, enlist link, org links, contact link, background film | `_config.yml` |
| Fleet numbers and pledge total | `_data/fleet.yml` |
| Referral lists: names and numbers | `_data/referrals.yml` |
| Latest posts | `_data/latest.yml` |
| News pages: choices under Keyword | `_data/keywords.yml` |
| Names, dates and lengths of the videos | `_data/films.yml` |
| Contact, Discord and TEST Squadron | `_includes/contact.html`, `_includes/contact-columns.html`, `_includes/organizations.html`, `_includes/test-squadron.html` |
| Team | `_includes/team.html` |
| Reviews | `_includes/reviews.html` |
| Picture behind the headings of the Terms of Service and the Privacy Policy | `_includes/still-view.html` |
| Last words of the timeline | `more` in `star-citizen-ship-sales-timeline/index.html` |
| Warning above the title of the timeline | the line with `tape` in `star-citizen-ship-sales-timeline/index.html`; delete the line when the page is finished |
| Titles, link previews, search data | `_includes/head.html`, `_includes/preview.html`, `_includes/structured-data.html` |
| Google and Facebook tracking | `_includes/tracking.html`, `js/site.js` |
| Addresses whose scripts may run on the site | the line `Content-Security-Policy` in `_includes/head.html` |
| Colors, type, layout | `css/site.css`; the German page has `css/german.css` |
| Colors of the light and the dark version | `css/site.css`, near the top: `--night` and `--day` are the grounds, the two long lines below them hold all other colors |

The referral code also stands in the titles and descriptions of the home page, the referral code page, the news, the legal pages and the German page. If it ever changes, search all files for the old one.

The text of a page is in the folder with the address of the page. `star-citizen-ships/anvil-carrack/index.html` is `enlistcitizen.com/star-citizen-ships/anvil-carrack/`.

## Light and dark

The site follows the setting of the visitor's device. Parts that stand on a picture are dark in both versions; the line that names them is near the top of `css/site.css`. A new part on a picture is added there. Write colors as `var(--text)`, `var(--strong)`, `var(--ground)` and so on, so they fit both versions.

## Without scripts and styles

All text, numbers and links are in the pages themselves. A script may only hide or change something after it has started, so nothing is missing where it does not run.

## Scripts of others

Browsers run only scripts from this site and from the addresses named in the line `Content-Security-Policy` in `_includes/head.html`: Google Tag Manager, Facebook, the YouTube subscribe button and the YouTube player that Google Analytics uses to count film views. A new tag in Google Tag Manager, or a service switched on at Cloudflare, that brings a script from another address does nothing until that address is added there.

The tracking for visitors without scripts is written only into a production build, where `jekyll.environment` is `production`. The build that GitHub makes is one.

## The next page

When a visitor points at a link to another page of the site, browsers that can do so fetch that page ahead. The rule for it is `setUpNextPage` in `js/site.js`.

## A new ship

1. Add its pictures to `images/` and one line for each to `_data/pictures.yml`.
2. Add its share picture, 1200 by 630, to `images/share/`.
3. Copy the folder of another ship in `star-citizen-ships/`, rename it and change the lines at the top of its `index.html`: title, description, picture, date of the first sale, keywords. Write the text below them.
4. Add its videos to `_data/films.yml`: name, day and time of the upload, length; for a video at Vimeo also `vimeo: true` and the address of its still picture. Search engines are told about them by itself, from `_includes/structured-data.html`.

The news, the timeline, the feed and the site map take it from there by themselves. A news page holds ten posts: for the 61st, copy the folder `star-citizen-news/6/`, name it `7` and change the number in its lines. From the second page on, the text for search engines names the posts of the page by itself, from `_includes/news-names.html`.

## The lines at the top of a ship page

| Line | What it is |
| --- | --- |
| `title` | Name of the page, also in the news and on the timeline. Search engines and link previews get "Star Citizen Ship" after it, or "Star Citizen Vehicle" with the keyword Ground Vehicles |
| `heading` | Only if the large heading is not the title |
| `accent` | The part of the heading in the second color |
| `description` | For search engines and the timeline |
| `preview_text` | For link previews, only if it is not the description; the referral code is added to it |
| `picture` | The large picture |
| `second_picture` | Only if the news and the timeline show another picture |
| `store_search` | The word that finds the ship in the store |
| `share_card` | Name of the file in `images/share/` |
| `first_published` | Date of the first concept sale, for other posts the day they went online; it sets the place in the news and on the timeline |
| `show_first_sale` | `true` shows "First offered on" and the date of the first sale under the heading, in line with its first letter (`_data/letter_edges.yml`) |
| `keywords` | Manufacturer and vehicle type, spelled as in `_data/keywords.yml`; for other posts News and what else fits |
| `news_size` | `large` for a ship that takes two thirds of a row in the news |
| `last_changed` | Change it with the page |
