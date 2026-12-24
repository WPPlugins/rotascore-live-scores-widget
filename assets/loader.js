/*! Rotascore widget loader v1 (bundled copy of https://www.rotascore.com/embed/v1.js, origin fixed). No cookies, no tracking, no dependencies.
 *
 * Finds every <div class="rotascore-widget"
 * data-type="standings|scorers|matches|match|team">
 * on the page and fills it with the widget iframe. It reads the host page's
 * look (background, text colour, link colour, font size, system font, language)
 * so the widget matches without configuration, keeps the iframe's height in
 * step with its content, and tells the widget when the host theme changes or
 * when it scrolls out of view (so live polling pauses).
 *
 * Attributes: data-type, data-id (standings/scorers league, team, match),
 * data-leagues (comma ids), data-group (standings: first group tab),
 * data-theme (auto|light|dark), data-locale, data-tz, data-controls (0|1),
 * data-rows, data-highlight, data-logos (0|1), data-accent (#hex),
 * data-font (system|inherit), data-title, data-date (YYYY-MM-DD, fixtures),
 * data-day (yesterday|today|tomorrow: resolved to the visitor's date in the
 * browser, so a cached page never freezes it; data-date wins when both are set),
 * data-live (1: matches in play only, no day chips),
 * data-height (starting height reserved before the widget reports its own).
 *
 * Widgets added after load (single-page apps, popups, AJAX tabs) are picked up
 * automatically; RotascoreWidgets.scan() re-scans on demand.
 */
(function () {
	"use strict";
	if (window.RotascoreWidgets) {
		window.RotascoreWidgets.scan();
		return;
	}

	/* The plugin serves this file from the site itself, so the widget origin is
	   fixed instead of read from the script URL. */
	var ORIGIN = "https://www.rotascore.com";

	var LOCALES =
		"ar az bg bn ca cs da de el en es es-419 fa fi fil fr he hi hr hu id it ja ka kk km kn ko lo ms my nb nl pl pt pt-PT ro ru sk sl sq sr sv sw ta te th tr uk ur vi zh zh-Hant".split(
			" ",
		);
	var BY_LOWER = {};
	LOCALES.forEach(function (tag) {
		BY_LOWER[tag.toLowerCase()] = tag;
	});
	var LATAM =
		/^es-(mx|ar|co|cl|pe|ve|uy|py|bo|ec|cr|pa|do|gt|hn|ni|sv|pr|cu|us|419)$/;
	var TYPES = { standings: 1, scorers: 1, matches: 1, match: 1, team: 1 };
	var MIN_HEIGHT = {
		matches: 400,
		standings: 380,
		scorers: 380,
		match: 420,
		team: 360,
		players: 420,
		compare: 420,
		analysis: 420,
		transfers: 400,
		card: 320,
	};
	/* Types whose options travel as plain query parameters (no id in the path). */
	var XTYPES = { players: 1, compare: 1, analysis: 1, transfers: 1, card: 1 };
	/* Attributes the loader owns or works out itself; never passed on. */
	var OWN = {
		type: 1,
		theme: 1,
		locale: 1,
		tz: 1,
		accent: 1,
		font: 1,
		title: 1,
		height: 1,
		host: 1,
		bg: 1,
		fg: 1,
		fs: 1,
		ff: 1,
		"rotascore-ready": 1,
	};
	var OPTION = /^[a-z][a-z0-9-]{0,23}$/;
	var FONTS = {
		"helvetica neue": "helvetica",
		helvetica: "helvetica",
		arial: "arial",
		"segoe ui": "segoe",
		roboto: "roboto",
		verdana: "verdana",
		"trebuchet ms": "trebuchet",
		georgia: "georgia",
		"times new roman": "times",
		times: "times",
		serif: "times",
	};
	var ID = /^[A-Za-z0-9_-]{1,64}$/;
	var HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
	var DARK_HINT = /(^|[\s_-])(dark|night|black)([\s_-]|$)/i;
	var LIGHT_HINT = /(^|[\s_-])(light|day)([\s_-]|$)/i;
	var widgets = [];
	var reduced =
		window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

	function injectStyle() {
		if (document.getElementById("rotascore-widget-style")) return;
		var style = document.createElement("style");
		style.id = "rotascore-widget-style";
		style.textContent =
			".rotascore-widget{display:block;position:relative;width:100%;min-width:280px;max-width:100%}" +
			".rotascore-widget iframe{display:block;width:100%;border:0;background:transparent;color-scheme:light" +
			(reduced ? "" : ";transition:height .2s ease") +
			"}" +
			".rswl-sk{position:absolute;inset:0;border:1px solid rgba(128,128,128,.28);border-radius:12px;overflow:hidden}" +
			".rswl-sk i{display:block;height:36px;margin:10px 12px;border-radius:6px;background:rgba(128,128,128,.16)}" +
			(reduced
				? ""
				: ".rswl-sk i{animation:rswl 1.5s ease-in-out infinite}@keyframes rswl{50%{opacity:.5}}");
		(document.head || document.documentElement).appendChild(style);
	}

	function localeFor(value) {
		var raw = String(value || "")
			.trim()
			.replace(/_/g, "-")
			.toLowerCase();
		if (!raw) return "en";
		if (BY_LOWER[raw]) return BY_LOWER[raw];
		if (/^zh-(tw|hk|mo|hant)/.test(raw)) return "zh-Hant";
		if (LATAM.test(raw)) return "es-419";
		if (raw === "no" || raw === "nn" || raw === "nb-no") return "nb";
		if (raw === "tl") return "fil";
		if (raw === "iw") return "he";
		var primary = raw.split("-")[0];
		return BY_LOWER[primary] || "en";
	}

	function rgba(value) {
		var m =
			/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.%]+))?\s*\)/.exec(
				value || "",
			);
		if (!m) return null;
		var a =
			m[4] === undefined
				? 1
				: m[4].slice(-1) === "%"
					? parseFloat(m[4]) / 100
					: parseFloat(m[4]);
		return { r: +m[1], g: +m[2], b: +m[3], a: a };
	}

	function lum(c) {
		function f(v) {
			v /= 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
		}
		return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
	}

	function hex(c) {
		function h(v) {
			v = Math.max(0, Math.min(255, Math.round(v)));
			return (v < 16 ? "0" : "") + v.toString(16);
		}
		return h(c.r) + h(c.g) + h(c.b);
	}

	/* Nearest opaque background wins; an image/gradient on the way, or nothing
	   opaque at all, means "unknown" and the text colour decides instead. */
	function hostLook(el) {
		var bg = null;
		var unknown = false;
		var node = el;
		while (node && node.nodeType === 1) {
			var cs = getComputedStyle(node);
			if (cs.backgroundImage && cs.backgroundImage !== "none") {
				unknown = true;
				break;
			}
			var c = rgba(cs.backgroundColor);
			if (c && c.a >= 0.5) {
				bg = c;
				break;
			}
			node = node.parentElement;
		}
		var fg = rgba(getComputedStyle(el).color);
		var dark = null;
		if (bg && !unknown) {
			dark = lum(bg) < 0.2;
		} else {
			var hints = [document.documentElement, document.body];
			for (var i = 0; i < hints.length && dark === null; i++) {
				var h = hints[i];
				if (!h) continue;
				var tag = [
					h.className && h.className.baseVal === undefined ? h.className : "",
					h.getAttribute("data-theme"),
					h.getAttribute("data-bs-theme"),
					h.getAttribute("data-mode"),
					h.getAttribute("data-color-scheme"),
				].join(" ");
				if (DARK_HINT.test(tag)) dark = true;
				else if (LIGHT_HINT.test(tag)) dark = false;
			}
			if (dark === null) {
				var scheme =
					getComputedStyle(document.documentElement).colorScheme || "";
				if (/\bdark\b/.test(scheme) && !/\blight\b/.test(scheme)) dark = true;
			}
			if (dark === null && fg) dark = lum(fg) > 0.5;
			if (dark === null)
				dark = !!(
					window.matchMedia &&
					matchMedia("(prefers-color-scheme: dark)").matches
				);
		}
		return {
			host: dark ? "dark" : "light",
			bg: bg && !unknown ? hex(bg) : "",
			fg: fg ? hex(fg) : "",
		};
	}

	function linkColor(el, fg) {
		var a = document.createElement("a");
		a.href = "#";
		a.setAttribute("aria-hidden", "true");
		a.tabIndex = -1;
		a.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
		el.appendChild(a);
		var c = rgba(getComputedStyle(a).color);
		el.removeChild(a);
		if (!c) return "";
		var h = hex(c);
		return h === fg ? "" : h;
	}

	function fontKey(cs) {
		var first = String(cs.fontFamily || "")
			.split(",")[0]
			.replace(/["']/g, "")
			.trim()
			.toLowerCase();
		return FONTS[first] || "";
	}

	function snapshot(w) {
		var cs = getComputedStyle(w.el);
		var look = hostLook(w.el);
		var size = parseFloat(cs.fontSize);
		return {
			host: look.host,
			bg: look.bg,
			fg: look.fg,
			accent: w.accent || linkColor(w.el, look.fg),
			fs: size > 0 ? Math.round(size * 10) / 10 : 0,
			ff: w.font === "inherit" ? fontKey(cs) : "",
		};
	}

	/* YYYY-MM-DD of an instant in a zone; the browser's own zone when the zone
	   is unknown. */
	function dateKey(at, tz) {
		function parts(zone) {
			var out = {};
			new Intl.DateTimeFormat("en-CA", {
				timeZone: zone || undefined,
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
			})
				.formatToParts(at)
				.forEach(function (p) {
					out[p.type] = p.value;
				});
			return out.year + "-" + out.month + "-" + out.day;
		}
		try {
			return parts(tz);
		} catch (e) {
			return parts("");
		}
	}

	/* data-day: the visitor's yesterday/tomorrow, worked out when the page runs. */
	function dayDate(day, tz) {
		var offset = day === "yesterday" ? -1 : day === "tomorrow" ? 1 : 0;
		if (!offset) return "";
		var d = new Date(dateKey(new Date(), tz) + "T00:00:00Z");
		d.setUTCDate(d.getUTCDate() + offset);
		return d.toISOString().slice(0, 10);
	}

	function attr(el, name) {
		var v = el.getAttribute("data-" + name);
		return v === null ? "" : String(v).trim();
	}

	/* A newer type's own options: its data-* attributes, name and length checked.
	   The widget validates every value again; this only keeps the URL sane. */
	function options(el) {
		var out = [];
		var total = 0;
		for (var i = 0; i < el.attributes.length && out.length < 24; i++) {
			var a = el.attributes[i];
			if (a.name.indexOf("data-") !== 0) continue;
			var name = a.name.slice(5);
			var value = String(a.value).trim();
			if (OWN[name] || !OPTION.test(name)) continue;
			if (!value || value.length > 600) continue;
			total += value.length;
			if (total > 1200) break;
			out.push([name, value]);
		}
		return out;
	}

	function srcFor(w, snap) {
		var q = [];
		function put(k, v) {
			if (v !== "" && v !== null && v !== undefined)
				q.push(k + "=" + encodeURIComponent(v));
		}
		var path = "/" + w.locale + "/embed/" + w.type;
		if (w.x) {
			w.x.forEach(function (pair) {
				put(pair[0], pair[1]);
			});
		} else if (w.type === "matches") put("leagues", w.leagues.join(","));
		else path += "/" + encodeURIComponent(w.id);
		put("theme", w.theme);
		if (w.theme === "auto") {
			put("host", snap.host);
			put("bg", snap.bg);
		}
		put("fg", w.theme === "auto" ? snap.fg : "");
		put("accent", snap.accent);
		put("fs", snap.fs);
		put("ff", snap.ff);
		put("tz", w.tz);
		if (w.x) return ORIGIN + path + "?" + q.join("&");
		put("date", w.date);
		if (w.controls === "0") put("controls", "0");
		put("rows", w.rows);
		put("group", w.group);
		put("highlight", w.highlight);
		if (w.logos === "0") put("logos", "0");
		if (w.live === "1" && w.type === "matches") put("live", "1");
		return ORIGIN + path + (q.length ? "?" + q.join("&") : "");
	}

	function setup(el) {
		if (el.getAttribute("data-rotascore-ready")) return;
		var type = attr(el, "type");
		var x = XTYPES[type] ? options(el) : null;
		if (!TYPES[type] && !(x && x.length)) return;
		var leagues = attr(el, "leagues")
			.split(",")
			.map(function (s) {
				return s.trim();
			})
			.filter(function (s, i, all) {
				return ID.test(s) && all.indexOf(s) === i;
			})
			.slice(0, 10);
		var id = attr(el, "id") || leagues[0] || "";
		if (x) id = "";
		else if (type === "matches" ? !leagues.length && !id : !ID.test(id)) return;
		if (type === "matches" && !leagues.length) leagues = [id];
		el.setAttribute("data-rotascore-ready", "1");
		var accent = attr(el, "accent");
		var tz = attr(el, "tz");
		if (!tz) {
			try {
				tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
			} catch (e) {}
		}
		var theme = attr(el, "theme");
		var w = {
			el: el,
			type: type,
			x: x,
			id: id,
			leagues: leagues,
			locale: localeFor(attr(el, "locale") || document.documentElement.lang),
			theme: theme === "light" || theme === "dark" ? theme : "auto",
			tz: tz,
			date: /^\d{4}-\d{2}-\d{2}$/.test(attr(el, "date"))
				? attr(el, "date")
				: dayDate(attr(el, "day").toLowerCase(), tz),
			controls: attr(el, "controls"),
			rows: /^\d{1,2}$/.test(attr(el, "rows")) ? attr(el, "rows") : "",
			group: ID.test(attr(el, "group")) ? attr(el, "group") : "",
			highlight: ID.test(attr(el, "highlight")) ? attr(el, "highlight") : "",
			logos: attr(el, "logos"),
			live: attr(el, "live"),
			accent: HEX.test(accent) ? accent.replace("#", "").toLowerCase() : "",
			font: attr(el, "font") === "inherit" ? "inherit" : "system",
			title: attr(el, "title"),
			frame: null,
			io: null,
			last: null,
			visible: true,
		};
		if (w.accent && w.accent.length === 3) {
			w.accent = w.accent.replace(/./g, "$&$&");
		}
		widgets.push(w);
		injectStyle();
		var reserve = parseInt(attr(el, "height"), 10) || MIN_HEIGHT[type];
		el.style.minHeight = reserve + "px";
		var sk = document.createElement("div");
		sk.className = "rswl-sk";
		sk.setAttribute("aria-hidden", "true");
		for (var i = 0; i < 6; i++) sk.appendChild(document.createElement("i"));
		el.appendChild(sk);
		w.sk = sk;
		var started = false;
		function start() {
			if (started) return;
			started = true;
			mount(w);
		}
		if ("IntersectionObserver" in window) {
			var io = new IntersectionObserver(
				function (entries) {
					entries.forEach(function (entry) {
						w.visible = entry.isIntersecting;
						if (entry.isIntersecting) start();
						if (w.frame && w.frame.contentWindow) {
							w.frame.contentWindow.postMessage(
								{ type: "rotascore:visibility", visible: w.visible },
								ORIGIN,
							);
						}
					});
				},
				{ rootMargin: "200px 0px" },
			);
			io.observe(el);
			w.io = io;
		} else {
			start();
		}
	}

	function mount(w) {
		var snap = snapshot(w);
		w.last = snap;
		var frame = document.createElement("iframe");
		frame.src = srcFor(w, snap);
		frame.title = w.title || "Rotascore";
		frame.setAttribute("loading", "lazy");
		/* Inline too: a host rule such as `iframe { color-scheme: dark }` must not win. */
		frame.style.colorScheme = "light";
		frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
		frame.style.height =
			(parseInt(w.el.style.minHeight, 10) || MIN_HEIGHT[w.type]) + "px";
		w.frame = frame;
		w.el.appendChild(frame);
	}

	function attached(el) {
		return el.isConnected !== undefined
			? el.isConnected
			: document.documentElement.contains(el);
	}

	/* Widgets whose element left the page (a single-page app changed route):
	   stop observing them and clear the element, so it can be set up again if
	   the host puts it back. */
	function prune() {
		for (var i = widgets.length - 1; i >= 0; i--) {
			var w = widgets[i];
			if (attached(w.el)) continue;
			widgets.splice(i, 1);
			if (w.io) w.io.disconnect();
			if (w.frame && w.frame.parentNode)
				w.frame.parentNode.removeChild(w.frame);
			if (w.sk && w.sk.parentNode) w.sk.parentNode.removeChild(w.sk);
			w.el.style.minHeight = "";
			w.el.removeAttribute("data-rotascore-ready");
		}
	}

	function pushHostLook() {
		prune();
		widgets.forEach(function (w) {
			if (!w.frame || !w.frame.contentWindow) return;
			var snap = snapshot(w);
			var prev = w.last || {};
			w.last = snap;
			var target = w.frame.contentWindow;
			if (w.theme === "auto" && snap.host !== prev.host) {
				target.postMessage(
					{ type: "rotascore:host-theme", theme: snap.host },
					ORIGIN,
				);
			}
			if (
				snap.bg !== prev.bg ||
				snap.fg !== prev.fg ||
				snap.accent !== prev.accent ||
				snap.fs !== prev.fs ||
				snap.ff !== prev.ff
			) {
				target.postMessage(
					{
						type: "rotascore:host-style",
						fs: snap.fs,
						ff: snap.ff,
						bg: w.theme === "auto" ? snap.bg : "",
						fg: w.theme === "auto" ? snap.fg : "",
						accent: snap.accent,
					},
					ORIGIN,
				);
			}
		});
	}

	var pending = 0;
	function schedulePush() {
		clearTimeout(pending);
		pending = setTimeout(pushHostLook, 120);
	}

	var pendingScan = 0;
	function scheduleScan() {
		clearTimeout(pendingScan);
		pendingScan = setTimeout(scan, 100);
	}

	window.addEventListener("message", function (event) {
		if (event.origin !== ORIGIN || !event.data) return;
		for (var i = 0; i < widgets.length; i++) {
			var w = widgets[i];
			if (!w.frame || event.source !== w.frame.contentWindow) continue;
			var data = event.data;
			if (
				data.type === "rotascore:height" &&
				typeof data.height === "number" &&
				isFinite(data.height)
			) {
				var h = Math.max(0, Math.min(5000, Math.round(data.height)));
				w.frame.style.height = h + "px";
				w.el.style.minHeight = "0";
				if (w.sk) {
					w.sk.parentNode && w.sk.parentNode.removeChild(w.sk);
					w.sk = null;
				}
			} else if (
				data.type === "rotascore:title" &&
				typeof data.title === "string" &&
				!w.title
			) {
				w.frame.title = data.title.slice(0, 200);
			}
			return;
		}
	});

	function scan() {
		prune();
		var nodes = document.querySelectorAll(".rotascore-widget");
		for (var i = 0; i < nodes.length; i++) setup(nodes[i]);
	}

	window.RotascoreWidgets = { scan: scan };
	scan();
	if (document.readyState === "loading")
		document.addEventListener("DOMContentLoaded", scan);

	if (window.MutationObserver) {
		var observer = new MutationObserver(schedulePush);
		var attrs = {
			attributes: true,
			attributeFilter: [
				"class",
				"style",
				"data-theme",
				"data-bs-theme",
				"data-mode",
				"data-color-scheme",
			],
		};
		observer.observe(document.documentElement, attrs);
		/* Late-inserted widgets and removed ones: one debounced re-scan. */
		new MutationObserver(scheduleScan).observe(document.documentElement, {
			childList: true,
			subtree: true,
		});
		var watchBody = function () {
			if (document.body) observer.observe(document.body, attrs);
		};
		watchBody();
		document.addEventListener("DOMContentLoaded", watchBody);
	}
	if (window.matchMedia) {
		var mq = matchMedia("(prefers-color-scheme: dark)");
		if (mq.addEventListener) mq.addEventListener("change", schedulePush);
	}
	window.addEventListener("resize", schedulePush);
})();
