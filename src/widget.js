(function () {
  "use strict";

  if (window.__axeInspectorBooted) return;
  window.__axeInspectorBooted = true;

  var IMPACT_ORDER = ["critical", "serious", "moderate", "minor"];
  var IMPACT_COLORS = {
    critical: "#dc2626",
    serious:  "#ea580c",
    moderate: "#ca8a04",
    minor:    "#2563eb",
    none:     "#16a34a"
  };
  var STORAGE_KEY = "axe-inspector:open";

  var STYLES = "" +
    ":host { all: initial; }" +
    ".host { position: fixed; z-index: 2147483647; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; font-size: 13px; color: #0f172a; }" +
    ".host.bottom_right { right: 16px; bottom: 16px; }" +
    ".host.bottom_left  { left: 16px;  bottom: 16px; }" +
    ".host.top_right    { right: 16px; top: 16px; }" +
    ".host.top_left     { left: 16px;  top: 16px; }" +
    ".pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 999px; background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,.15), 0 0 0 1px rgba(0,0,0,.06); cursor: pointer; user-select: none; transition: transform .12s ease; }" +
    ".pill:hover { transform: translateY(-1px); }" +
    ".dot { width: 10px; height: 10px; border-radius: 50%; background: #16a34a; display: inline-block; }" +
    ".count { font-weight: 600; }" +
    ".label { color: #475569; }" +
    ".panel { display: none; margin-top: 8px; width: 380px; max-height: 60vh; overflow: auto; background: #fff; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,.18), 0 0 0 1px rgba(0,0,0,.06); }" +
    ".panel.open { display: block; }" +
    ".panel-header { padding: 12px 16px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }" +
    ".panel-title { font-weight: 600; }" +
    ".panel-empty { padding: 24px 16px; color: #16a34a; text-align: center; }" +
    ".rule { border-bottom: 1px solid #f1f5f9; }" +
    ".rule:last-child { border-bottom: none; }" +
    ".rule-summary { padding: 10px 16px; cursor: pointer; display: flex; gap: 8px; align-items: flex-start; }" +
    ".rule-summary:hover { background: #f8fafc; }" +
    ".rule-impact { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }" +
    ".rule-text { flex: 1; min-width: 0; }" +
    ".rule-id { font-family: ui-monospace, monospace; font-size: 11px; color: #64748b; }" +
    ".rule-help { font-weight: 500; }" +
    ".rule-count { color: #64748b; font-size: 11px; margin-left: 4px; }" +
    ".nodes { display: none; padding: 0 16px 10px 32px; }" +
    ".rule.expanded .nodes { display: block; }" +
    ".node { padding: 6px 0; display: flex; gap: 8px; align-items: flex-start; border-top: 1px dashed #e2e8f0; }" +
    ".node:first-child { border-top: none; }" +
    ".node-target { flex: 1; font-family: ui-monospace, monospace; font-size: 11px; color: #334155; word-break: break-all; }" +
    ".locate { padding: 2px 8px; font-size: 11px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; cursor: pointer; color: #0f172a; }" +
    ".locate:hover { background: #e2e8f0; }" +
    ".docs { color: #2563eb; text-decoration: none; font-size: 11px; padding: 4px 0 8px 0; display: inline-block; }" +
    ".docs:hover { text-decoration: underline; }" +
    ".panel-footer { padding: 8px 16px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; }";

  var OUTLINE_STYLE = "outline: 3px solid #dc2626 !important; outline-offset: 2px !important; transition: outline .2s ease;";

  function el(tag, opts) {
    var node = document.createElement(tag);
    if (!opts) return node;
    if (opts.cls) node.className = opts.cls;
    if (opts.text != null) node.textContent = String(opts.text);
    if (opts.style) node.setAttribute("style", opts.style);
    if (opts.attrs) Object.keys(opts.attrs).forEach(function (k) { node.setAttribute(k, opts.attrs[k]); });
    if (opts.on) Object.keys(opts.on).forEach(function (ev) { node.addEventListener(ev, opts.on[ev]); });
    return node;
  }

  function worstImpact(violations) {
    for (var i = 0; i < IMPACT_ORDER.length; i++) {
      if (violations.some(function (v) { return v.impact === IMPACT_ORDER[i]; })) return IMPACT_ORDER[i];
    }
    return "none";
  }

  function debounce(fn, ms) {
    var t = null;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function locate(selector) {
    if (!selector) return;
    var target;
    try { target = document.querySelector(selector); } catch (_) { return; }
    if (!target) return;
    if (target.scrollIntoView) target.scrollIntoView({ block: "center", behavior: "smooth" });
    var prev = target.getAttribute("style") || "";
    target.setAttribute("style", prev + ";" + OUTLINE_STYLE);
    setTimeout(function () {
      if (prev) target.setAttribute("style", prev); else target.removeAttribute("style");
    }, 1800);
  }

  function renderRule(v) {
    var rule = el("div", { cls: "rule" });

    var summary = el("div", { cls: "rule-summary", on: {
      click: function () { rule.classList.toggle("expanded"); }
    }});

    summary.appendChild(el("span", {
      cls: "rule-impact",
      style: "background:" + (IMPACT_COLORS[v.impact] || "#64748b") + ";"
    }));

    var text = el("div", { cls: "rule-text" });
    var help = el("div", { cls: "rule-help", text: v.help || "" });
    help.appendChild(el("span", { cls: "rule-count", text: " (" + v.nodes.length + ")" }));
    text.appendChild(help);
    text.appendChild(el("div", { cls: "rule-id", text: (v.id || "") + " · " + (v.impact || "") }));
    summary.appendChild(text);

    rule.appendChild(summary);

    var nodes = el("div", { cls: "nodes" });
    v.nodes.forEach(function (n) {
      var target = (n.target || []).join(" ");
      var nodeEl = el("div", { cls: "node" });
      nodeEl.appendChild(el("span", { cls: "node-target", text: target }));
      nodeEl.appendChild(el("button", {
        cls: "locate",
        text: "Locate",
        on: { click: function (e) { e.stopPropagation(); locate(target); } }
      }));
      nodes.appendChild(nodeEl);
    });

    if (v.helpUrl) {
      nodes.appendChild(el("a", {
        cls: "docs",
        text: "Learn more →",
        attrs: { href: v.helpUrl, target: "_blank", rel: "noopener" }
      }));
    }

    rule.appendChild(nodes);
    return rule;
  }

  function renderPanel(panel, violations) {
    while (panel.firstChild) panel.removeChild(panel.firstChild);

    var header = el("div", { cls: "panel-header" });
    header.appendChild(el("span", { cls: "panel-title", text: "Accessibility" }));
    header.appendChild(el("span", {
      cls: "label",
      text: violations.length + " violation" + (violations.length === 1 ? "" : "s")
    }));
    panel.appendChild(header);

    if (violations.length === 0) {
      panel.appendChild(el("div", { cls: "panel-empty", text: "No violations 🎉" }));
      return;
    }

    var sorted = violations.slice().sort(function (a, b) {
      return IMPACT_ORDER.indexOf(a.impact) - IMPACT_ORDER.indexOf(b.impact);
    });
    sorted.forEach(function (v) { panel.appendChild(renderRule(v)); });

    panel.appendChild(el("div", {
      cls: "panel-footer",
      text: "axe_inspector · runs after each navigation"
    }));
  }

  function boot() {
    var root = document.getElementById("axe-inspector-root");
    if (!root) return;
    if (!window.axe) { console.warn("[axe_inspector] axe-core not loaded"); return; }

    var config;
    try { config = JSON.parse(root.getAttribute("data-config") || "{}"); } catch (_) { config = {}; }

    var shadow = root.attachShadow({ mode: "open" });
    var style = el("style"); style.textContent = STYLES;
    shadow.appendChild(style);

    var host = el("div", { cls: "host " + (config.position || "bottom_right") });

    var pill = el("div", { cls: "pill", attrs: { role: "button", "aria-label": "Toggle accessibility report" } });
    var dot   = el("span", { cls: "dot" });
    var count = el("span", { cls: "count", text: "…" });
    pill.appendChild(dot);
    pill.appendChild(count);
    pill.appendChild(el("span", { cls: "label", text: "a11y" }));
    host.appendChild(pill);

    var panel = el("div", { cls: "panel", attrs: { role: "dialog", "aria-label": "Accessibility violations" } });
    host.appendChild(panel);
    shadow.appendChild(host);

    if (localStorage.getItem(STORAGE_KEY) === "1") panel.classList.add("open");

    pill.addEventListener("click", function () {
      panel.classList.toggle("open");
      localStorage.setItem(STORAGE_KEY, panel.classList.contains("open") ? "1" : "0");
    });

    var disabledRulesObj = {};
    (config.disabledRules || []).forEach(function (r) { disabledRulesObj[r] = { enabled: false }; });

    function run() {
      var opts = {
        runOnly: { type: "tag", values: config.tags || ["wcag2a", "wcag2aa"] },
        resultTypes: ["violations"]
      };
      if (Object.keys(disabledRulesObj).length) opts.rules = disabledRulesObj;

      var context = { exclude: [["#axe-inspector-root"]] };
      window.axe.run(context, opts).then(function (results) {
        var violations = results.violations || [];
        count.textContent = String(violations.length);
        dot.style.background = IMPACT_COLORS[worstImpact(violations)];
        renderPanel(panel, violations);
      }).catch(function (err) {
        console.error("[axe_inspector] run failed", err);
        count.textContent = "?";
        dot.style.background = "#94a3b8";
      });
    }

    var scheduledRun = debounce(function () {
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 });
      else setTimeout(run, 50);
    }, 250);

    scheduledRun();
    document.addEventListener("turbo:load", scheduledRun);
    document.addEventListener("turbo:frame-load", scheduledRun);
    document.addEventListener("turbo:render", scheduledRun);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
