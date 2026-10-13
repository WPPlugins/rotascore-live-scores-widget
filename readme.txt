=== Rotascore Live Scores Widget ===
Contributors: rotascore
Tags: football, soccer, live scores, standings, widget
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add free live football scores, league standings, fixtures and results to your site with a shortcode or a block. No account, no API key.

== Description ==

Rotascore Live Scores Widget embeds free football widgets from [Rotascore](https://www.rotascore.com/): live football scores, league standings, fixtures, results and team pages, ready to drop into any post or page.

* **League standings**: the full table of a league, updated automatically.
* **Fixtures and live scores**: the day's matches and results, with live scores. Combine up to 10 leagues in one widget; visitors can switch between yesterday, today and tomorrow.
* **Team widget**: the next and recent matches of a team.
* **Adapts to your site automatically**: it follows your page's light or dark look, text size, accent color and width, and resizes itself to its content. Light and dark can also be chosen by hand.
* Visitors can change the language, league and theme inside the widget (you can turn this off).
* Available in 53 languages.
* Responsive, lazy-loaded, no layout jump, automatically resized to its content.
* Gutenberg block (no build step) and a simple shortcode.
* Free. No account, no API key, no ads added by the plugin, no tracking by the plugin.

Pick a league or team, copy its id from the [Rotascore widget builder](https://www.rotascore.com/en/widgets) and paste it into the block or the shortcode.

= Shortcode =

`[rotascore type="standings" id="LEAGUE_ID" lang="en"]`

`[rotascore type="matches" leagues="LEAGUE_ID_1,LEAGUE_ID_2" lang="en" theme="auto" controls="1"]`

* `type`: `standings`, `matches` or `team`.
* `id`: the league or team id (letters, digits, `_` and `-`).
* `leagues`: for `matches`, up to 10 league ids separated by commas (`id` still works for one league).
* `theme`: `auto` (default, follows your site), `light` or `dark`.
* `controls`: `0` hides the language, league and theme menu inside the widget (default `1`).
* `rows`: number of standings rows or team matches per side (default: all).
* `highlight`: a team id to draw in bold.
* `logos`: `0` hides team logos.
* `lang`: one of the 53 Rotascore languages, for example `en`, `tr`, `de`, `es`, `pt-PT`, `zh-Hant`.
* `width`: optional maximum width in pixels such as `480`; by default the widget fills its container.
* `height`: height reserved before the widget loads, in pixels; the widget then resizes itself to its content.
* `tz`: optional IANA time zone such as `Europe/Istanbul` (the visitor's own time zone by default).
* `date`: optional `YYYY-MM-DD` date for the fixtures widget.

= Block =

Search for "Rotascore Widget" in the block inserter, then set the type, id or league ids, theme, language and the other options in the sidebar.

= External service disclosure =

This plugin embeds content from rotascore.com (third-party service). Each widget is an iframe loaded from `https://www.rotascore.com/{language}/embed/...`. A small script bundled inside this plugin (`assets/loader.js`, no remote JavaScript is loaded) creates the iframe and reads your page's colors and text size so the widget matches it; it sets no cookies and sends nothing anywhere itself. When a visitor's browser loads a page containing a widget, it connects to rotascore.com and sends the usual request data (such as IP address and user agent) to that service. The plugin itself makes no external calls from your server, stores no data and adds no tracking. The widget shows a "Rotascore" link inside the frame; the plugin does not remove or hide it.

* Rotascore Terms of Service: https://www.rotascore.com/en/terms
* Rotascore Privacy Policy: https://www.rotascore.com/en/privacy

== Installation ==

1. Upload the `rotascore-live-scores-widget` folder to `/wp-content/plugins/`, or install the plugin from the Plugins screen.
2. Activate the plugin through the Plugins screen.
3. Find a league or team id on [rotascore.com/widgets](https://www.rotascore.com/en/widgets).
4. Add the "Rotascore Widget" block, or write the `[rotascore]` shortcode with your id.

== Frequently Asked Questions ==

= Where do I find the league or team id? =

Open the [widget builder](https://www.rotascore.com/en/widgets) on rotascore.com, or take it from a league or team page URL on rotascore.com.

= Is it really free? =

Yes. The widgets are free to embed. No account or API key is needed.

= Does the plugin track visitors or show ads? =

The plugin does not track visitors and adds no ads. The embedded widget is served by rotascore.com; see the privacy policy linked above.

= Can I change the language? =

Yes. Use the `lang` attribute or the Language setting of the block. 53 languages are available.

= The widget is cut off or has too much empty space. =

The widget resizes itself to its content when your theme allows scripts in the footer. You can also set the `height` attribute to change the space reserved while it loads.

= Does the plugin store anything in my database? =

No. It has no settings page and stores no options, so uninstalling leaves nothing behind.

== Screenshots ==

1. League standings widget in the light theme.
2. Fixtures and live scores widget in the dark theme.

== Changelog ==

= 1.1.0 =
* The widget now adapts to your site: automatic light/dark theme, accent color, text size, fluid width and automatic height, with no layout jump.
* New `leagues` attribute: combine up to 10 leagues in one fixtures widget, with yesterday/today/tomorrow switching.
* Visitors can change language, league and theme inside the widget (`controls="0"` turns this off).
* New attributes: `controls`, `rows`, `highlight`, `logos`. `theme` now defaults to `auto`.
* The bundled script `assets/loader.js` replaces `assets/resize.js`.

= 1.0.0 =
* First release: shortcode, Gutenberg block, standings, fixtures and team widgets, light and dark themes, 53 languages.

== Upgrade Notice ==

= 1.1.0 =
Widgets now follow your site's light or dark look by default (`theme="auto"`). Set `theme="light"` to keep the old fixed appearance.

= 1.0.0 =
First release.
