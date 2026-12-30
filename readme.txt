=== Rotascore Live Scores Widget ===
Contributors: rotascore
Tags: football, soccer, live scores, standings, fixtures
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.7.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Free football live scores, standings, fixtures, match and player stats, transfers and share cards for WordPress.

== Description ==

Show live football scores on your WordPress site without an account or an API key. Rotascore Live Scores Widget adds nine free football (soccer) widgets from [Rotascore](https://www.rotascore.com/): soccer scores as they happen, league tables, fixtures and results, top scorers, live match statistics with xG, player statistics, transfer news and share cards. Add them with a Gutenberg block or a shortcode, pick your league, team or match by name, and the widget keeps itself up to date.

A sports blog can put the weekend's fixtures in a post, a club site can show its league table and next matches in the sidebar, and a match report can carry the score, the shot map and the expected goals of that game. Every widget follows your site's light or dark look, fits phones, and loads only when a visitor scrolls to it.

= The nine widgets =

* **League standings**: the full table of a league, updated automatically.
* **Fixtures and live scores**: the day's matches and results of up to 10 leagues in one widget, with live scores. Show today, yesterday or tomorrow, and visitors can switch days.
* **Team matches**: the next and the recent matches of a team, with your team highlighted.
* **Top scorers**: the goals, assists and cards table of a league for the season.
* **Single match**: one match with its score, minute and events as they happen.
* **Player statistics table**: the players of a country in the leagues you choose, for example Brazilians in Serie A, Serie B and Serie C, with matches, minutes, goals, assists and average rating for the season. Choose the columns, the sort order and the number of rows; add or leave out players by hand. A missing value is shown as a dash, never as a made-up zero.
* **Transfer centre**: the latest transfers, for all football or for one team or league, by season and transfer window, with the fee and market value where they are known. Rumours are never mixed with confirmed transfers.
* **Live match analysis**: attack momentum, expected goals (xG), shot map and team statistics of one match, updated while it is played. Choose which parts to show.
* **Share cards**: a card of a match result, the match statistics, a player's season or two players side by side, in landscape, square or portrait shape. Visitors can copy its link or download it as an image.

= What you can set =

* **Group tables**: a league with several groups, such as a cup group stage, shows its groups as tabs in the standings widget.
* **Pick leagues and teams by name**: search by name and see the logos. No ids to copy.
* **Live preview**: the block shows the real widget in the editor, so you see what visitors see.
* **Adapts to your site**: it follows your page's light or dark look, text size, accent color and width, and resizes itself to its content. Light and dark can also be chosen by hand.
* **Block and shortcode for all nine widgets**: one Gutenberg block with a variant for each widget ("Standings", "Live Scores", "Top Scorers", "Match", "Team Matches", "Player Statistics", "Transfer Centre", "Match Analysis", "Share Card") and a shortcode generator under Settings > Rotascore Widgets. The classic widget for widget areas offers the first five (standings, fixtures and live scores, top scorers, single match, team matches); use the shortcode for the other four there.
* Options: language, theme, width, number of rows, team logos on or off, live matches only, visitor controls on or off.
* Responsive, lazy-loaded, no layout jump.
* Free. No account, no API key, no ads added by the plugin, no tracking by the plugin.

= Shortcode =

The easiest way is **Settings > Rotascore Widgets**: choose a league or team by name, check the preview and copy the shortcode. You can also write it by hand:

`[rotascore type="standings" id="LEAGUE_ID" lang="en"]`

`[rotascore type="matches" leagues="LEAGUE_ID_1,LEAGUE_ID_2" day="tomorrow"]`

`[rotascore type="team" id="TEAM_ID" rows="5"]`

`[rotascore type="scorers" id="LEAGUE_ID" rows="10"]`

`[rotascore type="match" id="MATCH_ID_OR_LINK"]`

`[rotascore type="players" nat="COUNTRY_ID" leagues="LEAGUE_ID_1,LEAGUE_ID_2" season="2026-2027" rows="20"]`

`[rotascore type="transfers" league="LEAGUE_ID" season="2026-2027" window="summer"]`

`[rotascore type="analysis" match="MATCH_ID_OR_LINK"]`

`[rotascore type="card" kind="match" entity="MATCH_ID_OR_LINK" format="square"]`

* `type`: `standings`, `scorers`, `matches`, `match`, `team`, `players`, `transfers`, `analysis` or `card`.
* `id`: the league (standings, scorers), team (team) or match (match) id (letters, digits, `_` and `-`). For `match` you can also paste the Rotascore match link.
* `group`: for `standings` of a league with groups, the id of the group tab to open first (the first group by default).
* `leagues`: for `matches`, up to 10 league ids separated by commas (`id` still works for one league).
* `day`: for `matches`, `today` (default), `yesterday` or `tomorrow`. See the FAQ about caching.
* `theme`: `auto` (default, follows your site), `light` or `dark`.
* `lang`: a Rotascore language code, for example `en`, `tr`, `de`, `es`, `pt-PT`, `zh-Hant`.
* `width`: optional maximum width in pixels such as `480`, or `full`; by default the widget fills its container.
* `rows`: number of standings rows, scorers or team matches per side (default: all; 10 for scorers).
* `highlight`: a team id to draw in bold.
* `logos`: `0` hides team logos.
* `live`: for `matches`, `1` shows only the matches being played right now (no day buttons; `day` and `date` are ignored).
* `controls`: `0` hides the language, league and theme menu inside the widget (default `1`).
* `height`: height reserved before the widget loads, in pixels; the widget then resizes itself to its content.
* `tz`: optional IANA time zone such as `Europe/Istanbul` (the visitor's own time zone by default).
* `date`: optional `YYYY-MM-DD` date for the fixtures widget; it wins over `day`.

= Player statistics table =

The builder at [rotascore.com/widgets](https://www.rotascore.com/widgets) has pickers for the nationality, the country, the leagues, the season and the players, shows a live preview and writes the code; copy the values into the shortcode. `type="players"` takes these options (`theme`, `lang`, `width`, `height` and `logos` work as above):

* `nat`: the nationality (a Rotascore country id).
* `in`: the country the players play in; every league of that country when `leagues` is not set.
* `leagues`: up to 12 league ids separated by commas.
* `groups`: for a league with groups, the group ids to keep (all by default).
* `season`: for example `2026-2027`; the current season of each league by default.
* `players`: player ids that are always listed, whatever their nationality. `exclude`: player ids to leave out.
* `cols`: the columns, from `team,league,apps,min,goals,assists,rating` (all by default).
* `sort`: `goals` (default), `assists`, `apps`, `min`, `rating` or `name`; `dir`: `asc` or `desc`.
* `rows`: `5`, `10`, `20` (default) or `50`. `played="1"` lists only players who have played.
* `rel`: `nofollow`, `sponsored` or `ugc` for the links inside the widget (a standard link by default). `cite="1"` adds a "Cite this data" button.

At least one of `nat`, `in`, `leagues` or `players` is needed. The table shows which season and leagues the numbers belong to and says so when a league's data is incomplete.

= Transfer centre =

`[rotascore type="transfers" team="TEAM_ID" season="2026-2027" window="summer" rows="10"]`

* `team`, `league`: show the transfers of one team or one league (optional; without them the latest transfers of all football).
* `season`: for example `2026-2027`. `window`: `summer` or `winter`.
* `kinds`: any of `permanent`, `loan`, `return`, `free`, comma separated.
* `rumours="1"`: show rumours instead of confirmed transfers. They are marked as rumours and never mixed with confirmed transfers.
* `rows`: `5` (default), `10` or `20`. `rel` and `cite` work as in the player statistics table.

= Live match analysis =

`[rotascore type="analysis" match="MATCH_LINK_OR_ID" modules="score,momentum,xg"]`

* `match`: the address of the match on rotascore.com, or its id.
* `modules`: any of `score`, `momentum`, `xg`, `shots`, `stats`, comma separated; all of them when left out.
* `rel` and `cite` work as in the player statistics table.

= Share cards =

`[rotascore type="card" kind="match" entity="MATCH_LINK_OR_ID" format="square"]`

* `kind`: `match` (result), `match-stats` (statistics), `player` (season numbers) or `compare` (two players side by side).
* `entity`: the match link or id; for `kind="player"` the player id, together with `league` and `season` (for example `2026-2027`). `kind="compare"` also takes `other`, the id of a second, different player.
* `format`: `landscape` (default), `square` or `portrait`.

= Block =

Search for "Rotascore" in the block inserter. The sidebar has every option of every widget type, with searchable league and team pickers, and the block previews the live widget.

= External services =

This plugin embeds content from rotascore.com, a third-party service run by the plugin's authors.

**1. The widget (visitors).** Each widget is an iframe loaded from `https://www.rotascore.com/{language}/embed/...`. A small script bundled inside this plugin (`assets/loader.js`; no remote JavaScript is loaded) creates the iframe and reads your page's colors and text size so the widget matches it. It sets no cookies. When a visitor's browser loads a page containing a widget, it connects to rotascore.com and sends the usual request data (such as IP address and user agent) to that service. The widget shows a "Rotascore" link inside the frame; the plugin does not remove or hide it. If you tick "Show a small "Rotascore" link below widgets" on Settings > Rotascore Widgets (off by default), the plugin also prints below each widget, in your page, a short line in the widget's language saying what it shows, followed by a plain "Rotascore" link to rotascore.com; it loads nothing and sends no data.

**2. The league and team search (logged-in editors only).** When a logged-in user who can edit posts searches for a league or team in the block sidebar or on Settings > Rotascore Widgets, that editor's browser (not your server) sends the typed search text and the chosen language code to `https://www.rotascore.com/api/embed/search` (league and team search, and the popular leagues listed before you type) to list leagues and teams, to `https://www.rotascore.com/api/embed/x/search` to list players for a share card, and, for the player statistics table, the chosen language code to `https://www.rotascore.com/api/embed/x/players/options` to list the countries. No cookies are sent and nothing is stored; answers are only kept in memory while the page is open.

**3. The live preview (editors only).** The preview in the editor and on the settings page is the same iframe from `https://www.rotascore.com/{language}/embed/...` that visitors see, loaded in the editor's browser.

Visitors never trigger the search requests, and the plugin stores no personal data. The widgets themselves are loaded from rotascore.com by the visitors' browsers.

* Rotascore Terms of Service: https://www.rotascore.com/en/terms
* Rotascore Privacy Policy: https://www.rotascore.com/en/privacy

== Installation ==

1. Upload the `rotascore-live-scores-widget` folder to `/wp-content/plugins/`, or install the plugin from the Plugins screen.
2. Activate the plugin through the Plugins screen.
3. Edit a post or page and search the block inserter for "Rotascore". Choose a widget (for example "Rotascore Standings", "Rotascore Live Scores", "Rotascore Player Statistics" or "Rotascore Transfer Centre") and pick your league, team, match or players by name in the sidebar.
4. Or open Settings > Rotascore Widgets, choose any of the nine widgets, check the live preview and copy the shortcode into a post, page, page builder or text widget.

== Frequently Asked Questions ==

= Do I need an account or an API key? =

No. The widgets are free to embed. Pick a league, team, match or player and you are done.

= Which widgets are included? =

Nine: league standings, fixtures and live scores, top scorers, single match, team matches, player statistics table, transfer centre, live match analysis (attack momentum, xG, shot map, statistics) and share cards (match result, match statistics, player season, two players compared). All nine work as a block and as a shortcode.

= How do I show a match with its xG and shot map? =

Add the "Rotascore Match Analysis" block, or use `[rotascore type="analysis" match="MATCH_LINK_OR_ID"]` with the address of the match on rotascore.com. It shows the score, attack momentum, expected goals, the shot map and team statistics, and updates while the match is played. `modules` chooses the parts.

= How do I list transfers of my club or league? =

Add the "Rotascore Transfer Centre" block and pick the team or league, or use `[rotascore type="transfers" team="TEAM_ID" season="2026-2027"]`. The fee and the market value are shown where they are known, a dash where they are not. Rumours are a separate view (`rumours="1"`).

= What is a share card? =

A compact card for one match result, one match's statistics, one player's season or two players compared, in landscape, square or portrait shape. Visitors can copy its link or download it as a PNG to share.

= Can I use it with Elementor, Divi, WPBakery or the Classic Editor? =

Yes. Create the shortcode under Settings > Rotascore Widgets and paste it into the shortcode element of your builder or into the Classic Editor. Themes that use widget areas without blocks can use the "Rotascore Football Widget" under Appearance > Widgets for standings, fixtures and live scores, top scorers, a single match or team matches; the other widgets work there through their shortcode.

= Does it work with caching plugins and CDNs? =

Yes. The page only contains an empty container; the live data is loaded in the visitor's browser from rotascore.com, so scores stay live on cached pages. The one exception is `day="yesterday"` or `day="tomorrow"`: the date is fixed when the page is generated, so a page that stays in the cache for days can show an outdated day. Purge the cache daily, or keep the default `today`, which follows each visitor. If your caching plugin delays or combines JavaScript, exclude `rotascore-live-scores-widget/assets/loader.js`.

= Can I show only the matches that are being played now? =

Yes. Turn on "Live matches only" in the block sidebar or the shortcode generator (or use `live="1"`). The fixtures widget then lists only the live matches, still grouped by league, hides the day buttons and says "No live matches right now" when nothing is on.

= Will it match my dark theme? =

By default the theme is `auto`: the widget reads the background and text color of the place where you put it and switches between light and dark. If you want a fixed look, choose Light or Dark in the block sidebar or add `theme="dark"` to the shortcode.

= Which leagues and teams are available? =

The competitions and teams of Rotascore, from the top leagues and cups to many lower divisions around the world. Search for the name in the picker; if you can find it on rotascore.com you can use it here.

= Can I change the language? =

Yes. Choose the language in the block sidebar or use the `lang` attribute. The widget is available in 53 languages, and visitors can change the language inside the widget unless you turn the controls off. The plugin's own screens are translated through translate.wordpress.org.

= Is it GDPR friendly? Does it track visitors? =

The plugin sets no cookies, adds no tracking and stores no personal data. The widget is an iframe served by rotascore.com, so the visitor's browser connects to that service like it does for any embedded content; see the privacy policy linked in the External services section. Whether you need to mention it in your own privacy policy or consent tool depends on your site and your country, so please check your own requirements.

= Will it slow down my site? =

The widget loads only when it comes near the visible screen (lazy loading), the bundled script is small, no layout jump happens because the height is reserved, and the iframe pauses its live updates when it is out of view.

= Can I remove the Rotascore link or the branding in the widget? =

The "Rotascore" link inside the widget is part of the free service and the plugin does not offer a way to hide it; please do not hide it with CSS either. Separately, you can add an optional small "Rotascore" link below the widgets with the checkbox on Settings > Rotascore Widgets. It is off by default and entirely your choice. About 3 days after installing, administrators see a single dismissible notice on the Dashboard, the Plugins screen and this settings page asking if you want to turn it on; "No thanks" or the X closes it permanently and it never comes back.

= The widget is cut off or has too much empty space. =

The widget resizes itself to its content when your theme prints scripts in the footer. You can also set the `height` attribute to change the space reserved while it loads.

= My theme loads page content with JavaScript (popups, tabs, single-page navigation). =

Widgets inserted after the page has loaded are picked up automatically. If your theme replaces content in a way that is not noticed, call `window.RotascoreWidgets.scan()` once after inserting the widget container.

= Where do I get help? =

Write to help@rotascore.com or use the support forum of this plugin on WordPress.org.

== Screenshots ==

1. League standings widget, light theme.
2. Fixtures and results widget with scores, dark theme.
3. Top scorers widget with Top Scorer, Top Assists and Cards tabs.
4. Single match widget, dark theme: score and match events.
5. Team matches widget: recent results and next fixtures of one club.
6. Player statistics table: Brazilian players in Serie A and Serie B with matches, minutes, goals, assists and rating.
7. The block editor: settings sidebar with searchable league and team pickers and the live preview.
8. Settings > Rotascore Widgets: the shortcode generator with live preview and a copy button.
9. Transfer centre, dark theme: confirmed transfers of a league with fee and market value.
10. Live match analysis: score, attack momentum, expected goals (xG), shot map and team statistics.
11. Share card of a match result, dark theme, with copy link and PNG download.
12. Share card comparing two players' seasons side by side.

== Changelog ==

= 1.7.1 =
* Fixed: the text around the widget now follows the widget's own language. The fallback link shown without JavaScript and the frame title were written in English on many sites, whatever the widget language.
* Fixed: with the optional link turned on, 30 languages pointed at the English home page. Every language now points at its own.
* The fallback and the optional link read "what the widget shows: Rotascore" (for example "Live-Ergebnisse: Rotascore"); the link text is the brand name only.
* The `rel` you choose (nofollow, sponsored, ugc) now applies to these links in your page as well. The optional link is still off by default.

= 1.7.0 =
* New: player statistics table, `[rotascore type="players" ...]`: the players of a country in the leagues you choose (or players you pick by hand) with matches, minutes, goals, assists and average rating for the season. Selectable columns, sort order and row count; light, dark and automatic theme; right-to-left languages.
* New: transfer centre, `[rotascore type="transfers" ...]`: the latest transfers by team, league, season and window, rumours kept separate.
* New: live match analysis, `[rotascore type="analysis" match="..."]`: attack momentum, expected goals, shot map and statistics of one match.
* New: share cards, `[rotascore type="card" kind="match" entity="..."]`: a match result, match statistics or a player season as a card with the Rotascore logo.
* New: the block and Settings > Rotascore Widgets offer the four new widget types with their options and a live preview.
* New: the widget's own links can be `nofollow`, `sponsored` or `ugc` (`rel`), and `cite="1"` adds a "Cite this data" button.
* The bundled loader passes the options of the new widgets on; the five existing widgets and their shortcodes work exactly as before.
* Screenshots retaken from the current widgets; the listing now shows the transfer centre, the match analysis and the share cards.

= 1.6.0 =
* New: the "Show a small Rotascore link" option now sits at the top of Settings > Rotascore Widgets in a "Support Rotascore" box.
* New: a one-time admin notice (administrators only, Dashboard, Plugins and the plugin's settings page only, shown 3 days after installing) asks if you want to turn the link on. "Show the Rotascore link" turns it on, "No thanks" or the X closes it for good. The link stays off unless you choose it.
* New: the plugin's options are removed when the plugin is deleted.

= 1.5.0 =
* New: optional setting "Show a small "Rotascore" link below widgets" on Settings > Rotascore Widgets. Off by default; when on, a small plain link is printed below every widget (block, shortcode and classic widget).

= 1.4.1 =
* Fix: `day="yesterday"` and `day="tomorrow"` are now worked out in the visitor's browser instead of when the page is built, so a page cache (WP Rocket, LiteSpeed, W3 Total Cache, Cloudflare) can no longer pin the fixtures widget to an old day.
* Fix: widgets added to the page after it loaded (single-page themes, popups, AJAX tabs) are set up automatically; widgets that leave the page are cleaned up.
* Fix: the bundled loader ignores a script URL that is not a Rotascore address, so a JavaScript optimiser that re-serves it from your own domain cannot break the widget.
* Fix: a widget left open keeps updating (retries after a failed load, moves on after midnight, follows matches that are delayed or interrupted) and stops showing "live" when it cannot refresh.

= 1.4.0 =
* New: top scorers widget (`type="scorers"`): goals, assists and cards of a league for the season, with a block variation "Rotascore Top Scorers".
* New: single match widget (`type="match"`): score, minute and match events; enter the match id or paste its Rotascore link. Block variation "Rotascore Match".
* New: the standings widget shows the groups of a league that has several (cup group stage) as tabs, with a zone legend; optional `group` attribute.

Earlier versions (1.0.0 to 1.3.0): see the [development log](https://plugins.trac.wordpress.org/log/rotascore-live-scores-widget/).

== Upgrade Notice ==

= 1.7.1 =
The text around each widget now follows the widget's language. Existing widgets and shortcodes are unchanged.

= 1.7.0 =
Adds the player statistics table, the transfer centre, the live match analysis and the share card widgets (shortcode types "players", "transfers", "analysis", "card"), also in the block. Existing widgets and shortcodes are unchanged.

= 1.6.0 =
Adds a one-time, dismissible admin notice that asks if you want to show the optional "Rotascore" link. The link stays off unless you turn it on.
