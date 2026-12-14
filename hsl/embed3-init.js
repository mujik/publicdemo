(function () {
	"use strict";

	var RUNTIME_URL = "https://ninchat.com/stage/new/embed3.js";
	var IMPL_CONFIG_KEY = "site/66rckvig00e8/crf300t2t4006.json";
	var CARRIER_CONFIG_KEY = "site/66rckvig00e8/cr9r00op8q004.json";
	var CONTAINER_ID = "ninchat-hsl";
	var initScript = document.currentScript;
	var esikatselu = window.HslEsikatselu || null;

	function kieli() {
		var valinta = (esikatselu && esikatselu.lang) || (initScript && initScript.getAttribute("data-lang"));
		if (valinta === "fi" || valinta === "en" || valinta === "sv") { return valinta; }
		var polku = window.location.pathname;
		if (polku === "/en" || polku.indexOf("/en/") === 0) { return "en"; }
		if (polku === "/sv" || polku.indexOf("/sv/") === 0) { return "sv"; }
		var htmlLang = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
		return htmlLang === "en" || htmlLang === "sv" ? htmlLang : "fi";
	}

	function virhe(tieto) {
		if (esikatselu && typeof esikatselu.onError === "function") { esikatselu.onError(tieto); }
	}

	function loadEmbed3() {
		if (typeof window.NinchatEmbed === "function") { return Promise.resolve(); }
		return new Promise(function (resolve, reject) {
			var script = document.createElement("script");
			script.src = RUNTIME_URL;
			function fail() {
				script.remove();
				reject(new Error("Could not load Ninchat Embed 3."));
			}
			script.onload = function () {
				if (typeof window.NinchatEmbed === "function") { resolve(); } else { fail(); }
			};
			script.onerror = fail;
			document.head.append(script);
		});
	}

	function start() {
		var existing = document.getElementById(CONTAINER_ID);
		if (existing && existing.dataset.ninchatInit) { return; }
		var container = existing || document.createElement("div");
		container.dataset.ninchatInit = "1";
		if (!existing) {
			container.id = CONTAINER_ID;
			document.body.append(container);
		}

		var lang = kieli();
		var environment = lang === "fi" ? [] : [lang];
		var config = { "default": {} };
		var configKey = IMPL_CONFIG_KEY || CARRIER_CONFIG_KEY;
		if (esikatselu && esikatselu.config) {
			config = JSON.parse(JSON.stringify(esikatselu.config));
		}
		config["default"] = config["default"] || {};
		config["default"].audienceMetadata = {
			Sivu: window.location.href,
			Referrer: document.referrer,
			Selain: navigator.userAgent
		};

		loadEmbed3().then(function () {
			var chat = new window.NinchatEmbed();
			if (esikatselu && chat.Event && chat.Event.Error) {
				chat.on(chat.Event.Error, function (event) { virhe(event); });
			}
			chat.init({ configKey: configKey, environment: environment, containerId: CONTAINER_ID, config: config });
			if (esikatselu) { window.ninchatHsl = chat; }
		}).catch(function (err) {
			virhe({ error_type: err.message });
			delete container.dataset.ninchatInit;
			if (!existing) { container.remove(); }
		});
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", start, { once: true });
	} else {
		start();
	}
}());
