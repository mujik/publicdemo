(function () {
	"use strict";

	var EMBED3_JS = "https://ninchat.com/stage/new/embed3.js";
	var LOADER_ID = "ninchat-migreeni-embed3-js";
	var BASE_CONFIG_KEY = "site/3l8ra95n00qtg/crcb00178q00a.json";
	var IMPL_CONFIG_URL = "https://api.ninchat.com/config/site/b2aceggc000k4/creu00gv1m008.json";
	var CONTAINER_ID = "ninchat-container";
	var ENVIRONMENT = [];
	var esikatselu = window.MigreenitestiEsikatselu || null;

	if (window.MigreenitestiAlustettu) { return; }
	window.MigreenitestiAlustettu = true;

	function virhe(viesti, data) {
		if (window.console) { console.error("Migreenitesti: " + viesti, data || ""); }
		if (esikatselu && typeof esikatselu.onError === "function") {
			esikatselu.onError(data || { error_type: viesti });
		}
	}

	function lataaEmbed3(valmis) {
		if (typeof window.NinchatEmbed === "function") {
			valmis();
			return;
		}
		var skripti = document.getElementById(LOADER_ID);
		if (!skripti) {
			skripti = document.createElement("script");
			skripti.id = LOADER_ID;
			skripti.src = EMBED3_JS;
			skripti.async = true;
			(document.head || document.body).appendChild(skripti);
		}
		skripti.addEventListener("load", valmis);
		skripti.addEventListener("error", function () {
			virhe("embed3.js ei latautunut (" + EMBED3_JS + ")");
		});
	}

	function kaynnista() {
		if (typeof window.NinchatEmbed !== "function") {
			virhe("NinchatEmbed-rajapintaa ei löytynyt ladatusta embed3.js:stä");
			return;
		}
		if (!document.getElementById(CONTAINER_ID)) {
			virhe("säiliö #" + CONTAINER_ID + " puuttuu sivulta");
			return;
		}
		if (!IMPL_CONFIG_URL && !esikatselu) {
			virhe("toteutusconfigia ei ole vielä julkaistu (IMPL_CONFIG_URL puuttuu)");
			return;
		}

		var ninchat = new window.NinchatEmbed();
		if (typeof ninchat.init !== "function") {
			virhe("NinchatEmbed-instanssilta puuttuu init()");
			return;
		}
		if (typeof ninchat.on === "function" && ninchat.Event && ninchat.Event.Error) {
			ninchat.on(ninchat.Event.Error, function (data) {
				virhe("Ninchat-virhe", data);
			});
		}

		var options = {
			configKey: BASE_CONFIG_KEY,
			environment: ENVIRONMENT.slice(),
			containerId: CONTAINER_ID
		};
		if (esikatselu) {
			options.config = JSON.parse(JSON.stringify(esikatselu.config));
		} else {
			options.configUrls = [IMPL_CONFIG_URL];
		}
		ninchat.init(options);
	}

	function aloita() {
		lataaEmbed3(kaynnista);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", aloita);
	} else {
		aloita();
	}
}());
