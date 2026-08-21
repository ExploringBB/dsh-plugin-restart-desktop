window.__ModuleLoader__.load({
  id: "dsh-plugin-restart-desktop",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;

    // ---------------------------------------------------------------------
    // Minimal strict codecs (no zod in the browser bundle).
    // ---------------------------------------------------------------------

    function codec(schema) {
      return { mode: "strict", typeSymbol: "dsh-plugin-restart-desktop", schema };
    }

    const str = {
      parse(value) {
        if (typeof value !== "string") throw new TypeError("expected string");
        return value;
      },
    };
    const literal = (expected) => ({
      parse(value) {
        if (value !== expected) throw new TypeError(`expected ${String(expected)}`);
        return value;
      },
    });
    function obj(shape) {
      return {
        parse(value) {
          if (typeof value !== "object" || value === null || Array.isArray(value)) {
            throw new TypeError("expected object");
          }
          const out = {};
          for (const key of Object.keys(shape)) {
            if (!Object.hasOwn(value, key)) throw new TypeError(`missing field ${key}`);
            out[key] = shape[key].parse(value[key]);
          }
          return out;
        },
      };
    }
    function unionOf(...variants) {
      return {
        parse(value) {
          for (const variant of variants) {
            try {
              return variant.parse(value);
            } catch {
              // try the next variant
            }
          }
          throw new TypeError("no union variant matched");
        },
      };
    }

    const restartResult = unionOf(
      obj({ ok: literal(true) }),
      obj({ ok: literal(false), error: str }),
    );

    const TYPERT_REMOTE = {
      package: "dsh-plugin-restart-desktop",
      descriptors: [
        {
          id: "dsh-plugin-restart-desktop#restartDesktop/restart",
          service: "restartDesktop",
          namespace: "restartDesktop",
          method: "restart",
          invocation: { kind: "direct" },
          parameters: [],
          result: codec(restartResult),
        },
      ],
    };

    // ---------------------------------------------------------------------
    // Locale dictionaries, bound to the DSH language system
    // (Settings -> General -> Language; shipped ids: "zh" and "en", lookup
    // falls back to the "zh" dictionary). `locale.bind` returns a translate
    // function that reads the active locale at call time, and `locale.subscribe`
    // notifies us on every switch so visible texts update immediately.
    // ---------------------------------------------------------------------

    const DICTS = {
      zh: {
        label: "重启Desktop",
        tooltip: "重启Desktop",
        confirmTitle: "重启 DSH Desktop？",
        confirmDesc: "将有序重启 DSH Desktop（桌面进程 relaunch）：所有正在运行的会话会暂时中断，重启完成后应用自动恢复。",
        okText: "确认重启",
        cancelText: "取消",
        waiting: "正在重启 DSH Desktop…",
        errorTitle: "重启失败",
        notReady: "重启服务尚未就绪，请稍后重试",
        ok: "知道了",
        timeoutText: "重启似乎未完成，请手动刷新页面。",
        retryText: "刷新页面",
      },
      en: {
        label: "Restart Desktop",
        tooltip: "Restart Desktop",
        confirmTitle: "Restart DSH Desktop?",
        confirmDesc: "This will orderly restart DSH Desktop (desktop process relaunch). Running sessions will be interrupted briefly, and the app will recover automatically after the restart.",
        okText: "Restart",
        cancelText: "Cancel",
        waiting: "Restarting DSH Desktop…",
        errorTitle: "Restart Failed",
        notReady: "Restart service is not ready yet. Please try again later.",
        ok: "OK",
        timeoutText: "The restart did not seem to complete. Please refresh the page manually.",
        retryText: "Refresh Page",
      },
    };

    /** Hardcoded Chinese fallback (used when the locale service is absent). */
    const FALLBACK = DICTS.zh;

    /** Bound translate function; null until the locale service binds. */
    let tFn = null;

    /** Translate a key; falls back to Chinese, then the key itself. */
    function txt(key) {
      if (tFn !== null) {
        const value = tFn(key);
        if (typeof value === "string" && value !== key) return value;
      }
      return FALLBACK[key] !== undefined ? FALLBACK[key] : key;
    }

    // ---------------------------------------------------------------------
    // Styles. The button lives INSIDE the sidebar settings foot row (beside
    // the Settings gear), modeled on dsh-niao-quick-open's "硬性重启" button:
    // a small circular icon button, absolutely positioned at the row's right,
    // tooltip above on hover. `rdt-` prefix avoids clashing with niao's
    // `nio-rst` classes when both plugins are installed.
    // ---------------------------------------------------------------------

    const CSS = `
.rdt-rst-area{position:relative}
.rdt-rst{position:absolute;right:44px;top:50%;transform:translateY(-50%);width:28px;height:28px;color:color-mix(in srgb,var(--dsw-alias-label-secondary) 55%,transparent);background:transparent;border:none;border-radius:50%;padding:0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:color .15s ease,background .15s ease}
.rdt-rst:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-state-error-primary)}
.rdt-rst svg{display:block;width:15px;height:15px}
.rdt-rst-tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--dsw-alias-tooltip-bg);color:#f2f2f2;border:1px solid rgba(255,255,255,0.12);border-radius:6px;padding:4px 8px;font-size:11px;line-height:15px;pointer-events:none;opacity:0;transition:opacity .12s ease;z-index:2147483001;font-family:inherit}
.rdt-rst:hover .rdt-rst-tip{opacity:1}
.rdt-confirm{position:fixed;inset:0;z-index:2147483003;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-mask-1);backdrop-filter:blur(2px)}
.rdt-confirm-dialog{box-sizing:border-box;width:min(420px,calc(100vw - 48px));background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:var(--dsw-shadow-lv3,0 10px 32px rgba(0,0,0,.35));padding:20px;display:flex;flex-direction:column;gap:10px;font-family:inherit}
.rdt-confirm-title{color:var(--dsw-alias-label-primary);font-size:16px;font-weight:600;line-height:24px}
.rdt-confirm-desc{color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.rdt-confirm-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}
.rdt-confirm-btn{box-sizing:border-box;height:32px;padding:0 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;line-height:30px;font-family:inherit;cursor:pointer}
.rdt-confirm-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.rdt-confirm-danger{background:var(--dsw-alias-state-error-primary);border-color:transparent;color:#fff}
.rdt-confirm-danger:hover{background:var(--dsw-alias-state-error-primary);opacity:.9}
.rdt-confirm-primary{background:var(--dsw-alias-state-business-primary);border-color:transparent;color:#fff}
.rdt-confirm-primary:hover{background:var(--dsw-alias-state-business-primary);opacity:.9}
.rdt-reboot{position:fixed;inset:0;z-index:2147483003;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--dsw-alias-bg-mask-1);backdrop-filter:blur(2px);font-family:inherit}
.rdt-reboot-spinner{width:26px;height:26px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-state-business-primary);border-radius:50%;animation:rdt-reboot-spin .8s linear infinite}
@keyframes rdt-reboot-spin{to{transform:rotate(360deg)}}
.rdt-reboot-text{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}
`;

    function installStyles() {
      const tagId = "dsh-plugin-restart-desktop/styles";
      if (typeof document === "undefined") return null;
      let tag = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]");
      if (tag === null) {
        tag = document.createElement("style");
        tag.dataset.plugin = "dsh-plugin-restart-desktop";
        tag.dataset.pluginCss = tagId;
        document.head.appendChild(tag);
      }
      tag.textContent = CSS;
      return tag;
    }

    // ---------------------------------------------------------------------
    // Settings-row injection (modeled on dsh-niao-quick-open src/restart.js).
    // ---------------------------------------------------------------------

    /** Locate the sidebar-foot settings row container. Multi-level fallback. */
    function findSettingsArea() {
      const bySlot = document.querySelector('[data-slot="sidebar.settings"]');
      if (bySlot) return bySlot;
      const byClass = document.querySelector('[class*="settingsArea"]');
      if (byClass) return byClass;
      const trigger = document.querySelector('button[aria-haspopup="dialog"]');
      return trigger && trigger.parentElement ? trigger.parentElement : null;
    }

    /** Refresh the injected button's localized texts (tooltip, aria-label). */
    function updateButtonText() {
      const btn = document.querySelector("[data-rdt-rst]");
      if (!btn) return;
      const tip = btn.querySelector(".rdt-rst-tip");
      const label = txt("tooltip");
      if (tip) tip.textContent = label;
      btn.setAttribute("aria-label", label);
    }

    /** Inject the restart icon button beside the Settings gear. Idempotent. */
    function ensureRestartButton() {
      const existing = document.querySelector("[data-rdt-rst]");
      if (existing) return;
      const area = findSettingsArea();
      if (!area) return;
      // 56px collapsed rail: only room for the gear icon — skip (re-injected
      // by the scanner once the sidebar expands, same as niao-quick-open).
      if (area.closest('[class*="collapsed"]')) return;
      const layout = area.closest('[class*="settingsArea"]') || area;
      if (!layout || layout.getBoundingClientRect().width < 100) return;
      layout.classList.add("rdt-rst-area");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rdt-rst";
      btn.setAttribute("data-rdt-rst", "1");
      const tip = document.createElement("span");
      tip.className = "rdt-rst-tip";
      btn.appendChild(restartSvg());
      btn.appendChild(tip);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        onRestartClick();
      });
      area.appendChild(btn);
      updateButtonText();
    }

    function restartSvg() {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      const d = [
        "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
        "M21 3v5h-5",
        "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
        "M3 21v-5h5",
      ];
      for (const path of d) {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", path);
        svg.appendChild(p);
      }
      return svg;
    }

    // ---------------------------------------------------------------------
    // Overlays: confirmation dialog + reboot waiting layer.
    // ---------------------------------------------------------------------

    let overlay = null;

    function closeOverlay() {
      if (!overlay) return;
      if (typeof overlay._rdtCleanup === "function") overlay._rdtCleanup();
      overlay.remove();
      overlay = null;
    }

    /**
     * Show a modal dialog. Texts are read at open time, so the dialog always
     * appears in the language currently active.
     * @param opts { title, desc, okText, cancelText, danger, onOk }
     */
    function showDialog(opts) {
      closeOverlay();
      const text = opts || {};
      const layer = document.createElement("div");
      layer.className = "rdt-confirm";
      layer.setAttribute("data-rdt-confirm", "1");
      const dialog = document.createElement("div");
      dialog.className = "rdt-confirm-dialog";
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      const title = document.createElement("div");
      title.className = "rdt-confirm-title";
      title.textContent = text.title || "";
      const desc = document.createElement("div");
      desc.className = "rdt-confirm-desc";
      desc.textContent = text.desc || "";
      const actions = document.createElement("div");
      actions.className = "rdt-confirm-actions";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "rdt-confirm-btn";
      cancel.textContent = text.cancelText !== undefined ? text.cancelText : txt("cancelText");
      const ok = document.createElement("button");
      ok.type = "button";
      ok.className = "rdt-confirm-btn " + (text.danger === true ? "rdt-confirm-danger" : "rdt-confirm-primary");
      ok.textContent = text.okText || txt("ok");
      actions.appendChild(cancel);
      actions.appendChild(ok);
      dialog.appendChild(title);
      dialog.appendChild(desc);
      dialog.appendChild(actions);
      layer.appendChild(dialog);

      const onKey = (e) => {
        if (e.key === "Escape") closeOverlay();
      };
      const onDown = (e) => {
        if (e.target === layer) closeOverlay();
      };
      cancel.addEventListener("click", () => closeOverlay());
      ok.addEventListener("click", () => {
        closeOverlay();
        if (typeof text.onOk === "function") text.onOk();
      });
      document.addEventListener("keydown", onKey);
      layer.addEventListener("pointerdown", onDown);
      layer._rdtCleanup = () => {
        document.removeEventListener("keydown", onKey);
        layer.removeEventListener("pointerdown", onDown);
      };
      document.body.appendChild(layer);
      overlay = layer;
      ok.focus();
    }

    /** Show the "restarting" full-screen wait layer; failed=true shows a timeout hint. */
    function showWait(failed) {
      closeOverlay();
      const layer = document.createElement("div");
      layer.className = "rdt-reboot";
      layer.setAttribute("data-rdt-reboot", "1");
      if (!failed) {
        const spinner = document.createElement("div");
        spinner.className = "rdt-reboot-spinner";
        const text = document.createElement("div");
        text.className = "rdt-reboot-text";
        text.textContent = txt("waiting");
        layer.appendChild(spinner);
        layer.appendChild(text);
      } else {
        const text = document.createElement("div");
        text.className = "rdt-reboot-text";
        text.textContent = txt("timeoutText");
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "rdt-confirm-btn rdt-confirm-primary";
        retry.textContent = txt("retryText");
        retry.addEventListener("click", () => window.location.reload());
        layer.appendChild(text);
        layer.appendChild(retry);
      }
      document.body.appendChild(layer);
      overlay = layer;
    }

    // ---------------------------------------------------------------------
    // Restart flow.
    // ---------------------------------------------------------------------

    /** Host Remote handle; undefined until the Typert mount resolves. */
    let remote = undefined;

    function requestRestart() {
      const r = remote;
      if (r === undefined) {
        return Promise.reject(new Error(txt("notReady")));
      }
      return r.restart();
    }

    function onRestartClick() {
      showDialog({
        title: txt("confirmTitle"),
        desc: txt("confirmDesc"),
        okText: txt("okText"),
        cancelText: txt("cancelText"),
        danger: true,
        onOk: () => doRestart(),
      });
    }

    async function doRestart() {
      showWait(false);
      try {
        const envelope = await requestRestart();
        if (!envelope || envelope.ok !== true || envelope.value === undefined) {
          throw new Error((envelope && envelope.error) || txt("errorTitle"));
        }
        if (envelope.value.ok !== true) {
          throw new Error(envelope.value.error || txt("errorTitle"));
        }
        // Accepted: the Electron relaunch tears this page down. Fallback guard
        // in case the teardown never happens.
        const started = Date.now();
        const timer = window.setInterval(() => {
          if (Date.now() - started > 30000) {
            window.clearInterval(timer);
            showWait(true);
          }
        }, 1000);
      } catch (cause) {
        showDialog({
          title: txt("errorTitle"),
          desc: String((cause && cause.message) || cause),
          okText: txt("ok"),
          danger: false,
        });
      }
    }

    // ---------------------------------------------------------------------
    // Scanner: re-inject the button whenever React re-renders the settings
    // row (which removes our injected node). Modeled on niao-quick-open.
    // ---------------------------------------------------------------------

    let scanScheduled = false;

    function scheduleScan() {
      if (scanScheduled) return;
      scanScheduled = true;
      window.requestAnimationFrame(() => {
        scanScheduled = false;
        scan();
      });
    }

    function scan() {
      try {
        ensureRestartButton();
      } catch {
        // settings row not ready yet — the observer/polling retries.
      }
    }

    // ---------------------------------------------------------------------
    // Cordis client plugin.
    // ---------------------------------------------------------------------

    const inject = ["remote"];

    function apply(ctx) {
      remote = undefined;
      ctx.effect(async () => {
        const dispose = await ctx.remote.$mount(TYPERT_REMOTE);
        remote = ctx.get("remote.restartDesktop");
        return async () => {
          remote = undefined;
          await dispose();
        };
      }, "restart-desktop: remote");

      // Locale: register this namespace's zh/en dictionaries, bind the
      // translate function, and refresh visible texts immediately whenever
      // the active locale changes (Settings -> General -> Language).
      ctx.effect(() => {
        const locale = ctx.get("locale");
        if (locale === undefined) return;
        const disposeDicts = locale.register("restartDesktop", DICTS);
        tFn = locale.bind("restartDesktop");
        const unsubscribe = locale.subscribe(() => updateButtonText());
        return () => {
          unsubscribe();
          disposeDicts();
          tFn = null;
        };
      }, "restart-desktop: locale");

      ctx.effect(() => {
        const tag = installStyles();
        scan();
        const observer = new MutationObserver(scheduleScan);
        observer.observe(document.body, { childList: true, subtree: true });
        // Fallback polling: the settings row may render later than the first
        // scan, and MutationObserver can miss a frame; retry until the button
        // exists (max 20s), like niao-quick-open.
        let tries = 0;
        const timer = window.setInterval(() => {
          tries += 1;
          if (tries > 20) {
            window.clearInterval(timer);
            return;
          }
          if (document.querySelector("[data-rdt-rst]")) {
            window.clearInterval(timer);
            return;
          }
          scan();
        }, 1000);
        return () => {
          observer.disconnect();
          window.clearInterval(timer);
          if (tag && tag.parentNode) tag.parentNode.removeChild(tag);
        };
      }, "restart-desktop: settings-row button");
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});
