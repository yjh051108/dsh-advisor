window.__ModuleLoader__.load({
	id: "dsh-advisor",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		react = __toESM(react, 1);
		//#region src/client/icons.tsx
		/** Tiny local SVGs keep the client bundle free of private UI-package dependencies. */
		function SparkleIcon({ size = 15, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("path", {
				d: "M8.45 1.25c.28 2.62 1.78 4.13 4.4 4.42-2.62.28-4.12 1.78-4.4 4.4-.29-2.62-1.79-4.12-4.41-4.4 2.62-.29 4.12-1.8 4.41-4.42Z",
				fill: "currentColor"
			}), /* @__PURE__ */ react.createElement("path", {
				d: "M11.9 9.05c.14 1.3.88 2.04 2.18 2.19-1.3.14-2.04.88-2.18 2.18-.15-1.3-.89-2.04-2.19-2.18 1.3-.15 2.04-.89 2.19-2.19Z",
				fill: "currentColor",
				opacity: ".72"
			}), /* @__PURE__ */ react.createElement("path", {
				d: "M4.5 10.65c.11.98.64 1.5 1.62 1.61-.98.11-1.51.64-1.62 1.62-.11-.98-.64-1.51-1.62-1.62.98-.11 1.51-.63 1.62-1.61Z",
				fill: "currentColor",
				opacity: ".56"
			}));
		}
		function CheckIcon({ size = 14, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("path", {
				d: "m3.3 8.4 2.8 2.75 6.55-6.55",
				stroke: "currentColor",
				strokeWidth: "1.7",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}));
		}
		function ChevronRightIcon({ size = 14, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("path", {
				d: "m6.1 3.7 4.25 4.3L6.1 12.3",
				stroke: "currentColor",
				strokeWidth: "1.45",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}));
		}
		function ChevronDownIcon({ size = 13, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("path", {
				d: "m3.8 6 4.2 4.2L12.2 6",
				stroke: "currentColor",
				strokeWidth: "1.45",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}));
		}
		function InfoIcon({ size = 14, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("circle", {
				cx: "8",
				cy: "8",
				r: "6.1",
				stroke: "currentColor",
				strokeWidth: "1.25"
			}), /* @__PURE__ */ react.createElement("path", {
				d: "M8 7.1v4",
				stroke: "currentColor",
				strokeWidth: "1.35",
				strokeLinecap: "round"
			}), /* @__PURE__ */ react.createElement("circle", {
				cx: "8",
				cy: "4.95",
				r: ".85",
				fill: "currentColor"
			}));
		}
		function CloseIcon({ size = 11, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 12 12",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("path", {
				d: "m2.5 2.5 7 7m0-7-7 7",
				stroke: "currentColor",
				strokeWidth: "1.4",
				strokeLinecap: "round"
			}));
		}
		function ClockIcon({ size = 12, className }) {
			return /* @__PURE__ */ react.createElement("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				className
			}, /* @__PURE__ */ react.createElement("circle", {
				cx: "8",
				cy: "8",
				r: "6",
				stroke: "currentColor",
				strokeWidth: "1.25"
			}), /* @__PURE__ */ react.createElement("path", {
				d: "M8 4.6V8l2.3 1.45",
				stroke: "currentColor",
				strokeWidth: "1.25",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}));
		}
		//#endregion
		//#region src/client/model.ts
		/** Browser-side data contracts and small pure helpers shared by advisor UI. */
		const ADVISOR_NS = "dsh-advisor";
		const EMPTY_SELECTION = {
			enabled: false,
			provider: "",
			model: "",
			reasoningEffort: ""
		};
		function selectionFollowsMain(selection) {
			return Boolean(selection && selection.enabled && selection.followMain === true);
		}
		function selectionForSession(config, sessionId) {
			if (!config) return { ...EMPTY_SELECTION };
			if (sessionId && Object.prototype.hasOwnProperty.call(config.sessions ?? {}, sessionId)) return config.sessions[sessionId] ?? { ...EMPTY_SELECTION };
			if (config.enabled === true) {
				const d = config.defaultAdvisor;
				if (!d) return {
					enabled: true,
					followMain: true,
					provider: "",
					model: "",
					reasoningEffort: ""
				};
				if (d.enabled !== true) return {
					...d,
					enabled: true,
					...!d.provider && !d.model ? { followMain: true } : {}
				};
				if (!d.provider && !d.model) return {
					...d,
					enabled: true,
					followMain: true
				};
			}
			return config.defaultAdvisor ?? { ...EMPTY_SELECTION };
		}
		function findModel(catalog, selection) {
			if (!catalog || !selection?.provider || !selection.model) return void 0;
			for (const provider of catalog.groups) {
				if (provider.id !== selection.provider) continue;
				const model = provider.models.find((candidate) => candidate.id === selection.model);
				if (model) return {
					provider,
					model
				};
			}
		}
		function selectionModelName(catalog, selection) {
			return findModel(catalog, selection)?.model.name || selection?.model || "";
		}
		/** Elapsed clock used in running rows: 3s, 59s, 1:02. */
		function formatDuration(ms) {
			const seconds = Math.max(0, Math.floor(ms / 1e3));
			if (seconds < 60) return `${seconds}s`;
			return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
		}
		/** The 35-second p90 slow threshold from the advisor workflow's. */
		const ADVISOR_LIMIT_HINT_MS = 35e3;
		/**
		* Subscribes to the Host's same-origin SSE status feed. The EventSource
		* reconnects automatically; each snapshot replaces local running rows, so a
		* reconnect cannot leave a stale progress strip behind.
		*/
		var ActivityFeed = class {
			ctx;
			state = {
				connected: false,
				activities: {},
				notice: null
			};
			listeners = /* @__PURE__ */ new Set();
			source;
			noticeTimer;
			seq = 0;
			disposed = false;
			constructor(ctx) {
				this.ctx = ctx;
			}
			getSnapshot = () => this.state;
			subscribe = (listener) => {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			};
			publish(next) {
				this.state = next;
				for (const listener of [...this.listeners]) try {
					listener();
				} catch {}
			}
			connect() {
				if (this.disposed || this.source !== void 0 || typeof EventSource === "undefined") return;
				try {
					const source = new EventSource("/api/dsh-advisor/events");
					this.source = source;
					source.onopen = () => {
						this.publish({
							...this.state,
							connected: true
						});
					};
					source.onerror = () => {
						this.publish({
							...this.state,
							connected: false
						});
					};
					source.onmessage = (event) => {
						this.onMessage(event.data);
					};
				} catch {
					this.publish({
						...this.state,
						connected: false
					});
				}
			}
			onMessage(raw) {
				let message;
				try {
					message = JSON.parse(raw);
				} catch {
					return;
				}
				if (!message || typeof message !== "object") return;
				if (message.type === "snapshot" && Array.isArray(message.activities)) {
					const activities = {};
					for (const activity of message.activities) if (activity && typeof activity.sessionId === "string") activities[activity.sessionId] = activity;
					this.publish({
						...this.state,
						activities
					});
					return;
				}
				if (message.type === "running" && message.activity?.sessionId) {
					this.publish({
						...this.state,
						activities: {
							...this.state.activities,
							[message.activity.sessionId]: message.activity
						}
					});
					return;
				}
				if (message.type === "settled" && message.settlement?.sessionId) {
					const s = message.settlement;
					const activities = { ...this.state.activities };
					if (activities[s.sessionId]?.id === s.id) delete activities[s.sessionId];
					if (!(s.outcome === "no_concerns" || s.outcome !== "advice" && s.outcome !== "truncated")) {
						this.publish({
							...this.state,
							activities
						});
						return;
					}
					const notice = {
						seq: ++this.seq,
						id: String(s.id ?? ""),
						sessionId: s.sessionId,
						kind: s.kind === "final" ? "final" : "proactive",
						outcome: String(s.outcome ?? "provider_error"),
						summary: String(s.summary ?? ""),
						displayText: String(s.displayText ?? ""),
						durationMs: Number(s.durationMs) || 0,
						receivedAt: Date.now()
					};
					this.publish({
						...this.state,
						activities,
						notice
					});
					if (this.noticeTimer !== void 0) clearTimeout(this.noticeTimer);
					this.noticeTimer = setTimeout(() => {
						this.noticeTimer = void 0;
						if (this.state.notice?.seq === notice.seq) this.publish({
							...this.state,
							notice: null
						});
					}, 5e3);
				}
			}
			clearNotice(seq) {
				if (this.state.notice?.seq !== seq) return;
				if (this.noticeTimer !== void 0) clearTimeout(this.noticeTimer);
				this.noticeTimer = void 0;
				this.publish({
					...this.state,
					notice: null
				});
			}
			dispose() {
				this.disposed = true;
				if (this.noticeTimer !== void 0) clearTimeout(this.noticeTimer);
				this.noticeTimer = void 0;
				try {
					this.source?.close();
				} catch {}
				this.source = void 0;
				this.listeners.clear();
			}
		};
		//#endregion
		//#region src/client/styles.ts
		/** Theme-adaptive styles for every Advisor surface. All selectors are namespaced. */
		const ADVISOR_CSS = `
.dsh-ma-root, .dsh-ma-root * { box-sizing: border-box; }
.dsh-ma-root { color: var(--dsw-alias-label-primary, #1f2328); font-family: inherit; font-size: 13px; line-height: 1.5; }
.dsh-ma-settings { display: flex; flex-direction: column; gap: 2px; width: 100%; max-width: 860px; padding: 2px 0 24px; }
.dsh-ma-row { display: flex; align-items: center; gap: 24px; width: 100%; padding: 10px 12px; border-radius: 12px; transition: background-color .14s ease; }
.dsh-ma-row:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.07)); }
.dsh-ma-row-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.dsh-ma-title-line { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-desc { margin: 0; font-size: 12px; line-height: 17px; font-weight: 400; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-beta { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.32)); color: var(--dsw-alias-label-secondary, #656b76); font-size: 11px; line-height: 16px; font-weight: 500; flex: none; }
.dsh-ma-switch { position: relative; flex: none; width: 36px; height: 20px; padding: 0; border: 0; border-radius: 999px; cursor: pointer; background: var(--dsw-alias-border-l1, rgba(127,127,127,.42)); transition: background-color .16s ease, box-shadow .16s ease; outline: none; }
.dsh-ma-switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.22); transition: transform .16s cubic-bezier(.2,.8,.2,1); }
.dsh-ma-switch[aria-checked="true"] { background: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-switch[aria-checked="true"]::after { transform: translateX(16px); }
.dsh-ma-switch:hover:not(:disabled) { filter: brightness(1.04); }
.dsh-ma-switch:focus-visible, .dsh-ma-select:focus-visible, .dsh-ma-input:focus-visible, .dsh-ma-info-btn:focus-visible, .dsh-ma-option:focus-visible, .dsh-ma-effort:focus-visible, .dsh-ma-menu-entry:focus-visible, .dsh-ma-tool-head:focus-visible, .dsh-ma-retry:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #3b6cff); outline-offset: 2px; }
.dsh-ma-switch:disabled, .dsh-ma-select:disabled, .dsh-ma-input:disabled { opacity: .5; cursor: default; }
.dsh-ma-subsettings { display: flex; flex-direction: column; gap: 0; animation: dsh-ma-fade-in .18s ease both; }
.dsh-ma-mode-control { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-ma-select-wrap { position: relative; display: inline-flex; align-items: center; }
.dsh-ma-select { appearance: none; -webkit-appearance: none; width: 176px; height: 32px; padding: 0 30px 0 12px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-l1, transparent); color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 13px; cursor: pointer; outline: none; }
.dsh-ma-select:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); }
.dsh-ma-select-caret { position: absolute; right: 10px; pointer-events: none; color: var(--dsw-alias-label-tertiary, #858b94); display: inline-flex; }
.dsh-ma-select option, .dsh-ma-select optgroup { color: #1f2328 !important; background-color: #ffffff !important; font: inherit; }
.dsh-ma-info-wrap { position: relative; display: inline-flex; align-items: center; }
.dsh-ma-info-btn { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary, #858b94); cursor: pointer; outline: none; }
.dsh-ma-info-btn:hover { color: var(--dsw-alias-label-primary, #1f2328); background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
.dsh-ma-info-popover { position: absolute; left: -6px; top: calc(100% + 8px); width: 360px; max-width: calc(100vw - 52px); z-index: 1200; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.24)); background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-l1, #fff)); color: var(--dsw-alias-label-primary, #1f2328); box-shadow: 0 12px 34px rgba(0,0,0,.18); }
.dsh-ma-info-popover ul { margin: 0; padding: 0 0 0 17px; display: flex; flex-direction: column; gap: 7px; font-size: 12px; line-height: 1.55; }
.dsh-ma-info-popover li::marker { color: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-steps-control { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-ma-input { width: 96px; height: 32px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-l1, transparent); color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 13px; font-variant-numeric: tabular-nums; outline: none; transition: border-color .14s ease, box-shadow .14s ease; }
.dsh-ma-input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary, #cf3c3c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-error-primary, #cf3c3c) 12%, transparent); }
.dsh-ma-input:focus { border-color: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-unit { color: var(--dsw-alias-label-secondary, #656b76); font-size: 13px; }
.dsh-ma-error { margin: 2px 12px 0; color: var(--dsw-alias-state-error-primary, #cf3c3c); font-size: 12px; line-height: 17px; }
.dsh-ma-muted { color: var(--dsw-alias-label-secondary, #656b76); font-size: 12px; }

/* Model-menu summary + pane */
.dsh-ma-menu-entry { display: flex; align-items: center; gap: 6px; width: 100%; min-height: 30px; padding: 5px 8px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #656b76); font: inherit; font-size: 13px; line-height: 19px; text-align: left; cursor: pointer; outline: none; }
.dsh-ma-menu-entry:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.09)); color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-menu-entry:disabled { opacity: .5; cursor: default; }
.dsh-ma-menu-spark { display: inline-flex; color: var(--dsw-alias-state-business-primary, #4d6bfe); flex: none; }
.dsh-ma-menu-label { flex: none; }
.dsh-ma-menu-state { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 12px; }
.dsh-ma-menu-state.is-set { color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-menu-chev { flex: none; color: var(--dsw-alias-label-tertiary, #858b94); display: inline-flex; }
.dsh-ma-pane { display: flex; flex-direction: column; min-width: 0; width: 100%; color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-pane-head { display: flex; align-items: center; gap: 8px; padding: 2px 4px 8px; }
.dsh-ma-pane-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 27px; height: 27px; border-radius: 8px; color: var(--dsw-alias-state-business-primary, #4d6bfe); background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 13%, transparent); }
.dsh-ma-pane-heading { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.dsh-ma-pane-title { font-size: 13px; line-height: 18px; font-weight: 600; letter-spacing: .01em; }
.dsh-ma-pane-hint { font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary, #858b94); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-ma-pane-scroll { display: flex; flex-direction: column; gap: 1px; max-height: 256px; overflow-y: auto; overscroll-behavior: contain; padding: 2px 3px 4px 1px; scrollbar-gutter: stable; scrollbar-width: thin; scrollbar-color: var(--dsw-alias-border-l1, rgba(127,127,127,.32)) transparent; }
.dsh-ma-pane-scroll::-webkit-scrollbar { width: 5px; }
.dsh-ma-pane-scroll::-webkit-scrollbar-track { background: transparent; }
.dsh-ma-pane-scroll::-webkit-scrollbar-thumb { background: var(--dsw-alias-border-l2, rgba(127,127,127,.3)); border-radius: 999px; }
.dsh-ma-pane-scroll::-webkit-scrollbar-thumb:hover { background: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-pane[aria-busy="true"] .dsh-ma-pane-scroll { opacity: .72; pointer-events: none; }
.dsh-ma-group-label { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 7px 7px 3px; color: var(--dsw-alias-label-secondary, #656b76); font-size: 11px; line-height: 15px; font-weight: 600; letter-spacing: .02em; }
.dsh-ma-provider-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 18px; height: 18px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 7%, transparent); color: var(--dsw-alias-label-secondary, #656b76); font-size: 9px; line-height: 1; font-weight: 700; letter-spacing: 0; }
.dsh-ma-provider-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-ma-provider-count { flex: none; min-width: 18px; padding: 0 5px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 6%, transparent); color: var(--dsw-alias-label-tertiary, #858b94); font-size: 10px; line-height: 16px; font-weight: 500; text-align: center; }
.dsh-ma-option { display: flex; align-items: center; gap: 7px; width: 100%; min-height: 30px; padding: 5px 7px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 13px; line-height: 19px; text-align: left; cursor: pointer; outline: none; transition: background-color .12s ease, color .12s ease; }
.dsh-ma-option:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 6%, transparent); }
.dsh-ma-option.is-selected { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 12%, transparent); font-weight: 500; }
.dsh-ma-option.is-selected:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 16%, transparent); }
.dsh-ma-option:disabled { opacity: .48; cursor: default; }
.dsh-ma-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 15px; height: 15px; color: transparent; transition: color .12s ease; }
.dsh-ma-option.is-selected .dsh-ma-check, .dsh-ma-effort.is-selected .dsh-ma-check { color: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-option-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-ma-option-sub { flex: none; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; font-weight: 400; }
.dsh-ma-badge { flex: none; max-width: 76px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 6px; border: 1px solid transparent; border-radius: 999px; font-size: 10px; line-height: 15px; font-weight: 500; letter-spacing: .01em; }
.dsh-ma-badge.is-neutral { background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 7%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 9%, transparent); color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-badge.is-info { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b6cff) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b6cff) 20%, transparent); color: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-badge.is-success { background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #248a5a) 12%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary, #248a5a) 20%, transparent); color: var(--dsw-alias-state-success-primary, #248a5a); }
.dsh-ma-badge.is-warning { background: color-mix(in srgb, var(--dsw-alias-state-warning-primary, #b57617) 13%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-warning-primary, #b57617) 24%, transparent); color: var(--dsw-alias-state-warning-primary, #b57617); }
.dsh-ma-divider { height: 1px; margin: 5px 4px; background: var(--dsw-alias-border-l2, rgba(127,127,127,.22)); opacity: .72; }
.dsh-ma-efforts { display: flex; flex-direction: column; gap: 6px; margin: 2px 0 7px 29px; padding: 7px 8px 8px; border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 7%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 4%, transparent); animation: dsh-ma-fade-in .14s ease both; }
.dsh-ma-efforts-title { padding: 0 1px; font-size: 10.5px; line-height: 14px; font-weight: 600; letter-spacing: .03em; color: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-effort-options { display: flex; flex-wrap: wrap; gap: 4px; }
.dsh-ma-effort { display: inline-flex; align-items: center; justify-content: center; gap: 3px; width: auto; min-height: 24px; padding: 2px 9px; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--dsw-alias-label-secondary, #656b76); font: inherit; font-size: 11.5px; line-height: 17px; font-weight: 500; white-space: nowrap; text-align: left; cursor: pointer; outline: none; transition: background-color .12s ease, color .12s ease, border-color .12s ease; }
.dsh-ma-effort:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 7%, transparent); color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-effort.is-selected { padding-left: 6px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 14%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 28%, transparent); color: var(--dsw-alias-label-primary, #1f2328); font-weight: 600; }
.dsh-ma-effort:disabled { opacity: .5; cursor: default; }
.dsh-ma-effort:not(.is-selected) .dsh-ma-check { display: none; }
.dsh-ma-effort .dsh-ma-check { width: 12px; height: 12px; }
.dsh-ma-effort .dsh-ma-option-name { flex: none; overflow: visible; text-overflow: clip; }
.dsh-ma-pane-foot { display: flex; align-items: center; gap: 5px; margin-top: 6px; padding: 8px 7px 1px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.18)); color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; line-height: 15px; }
.dsh-ma-pane-foot svg { flex: none; }
.dsh-ma-pane-message { padding: 10px 7px; color: var(--dsw-alias-label-secondary, #656b76); font-size: 12px; line-height: 18px; }
.dsh-ma-pane-message.is-error { color: var(--dsw-alias-state-error-primary, #cf3c3c); }
.dsh-ma-retry { margin-left: 5px; border: 0; padding: 0; background: none; color: var(--dsw-alias-link, #3b6cff); font: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
.dsh-ma-skeleton { height: 28px; border-radius: 8px; background: linear-gradient(90deg, var(--dsw-alias-bg-l2, rgba(127,127,127,.08)) 20%, var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.15)) 40%, var(--dsw-alias-bg-l2, rgba(127,127,127,.08)) 60%); background-size: 200% 100%; animation: dsh-ma-shimmer 1.2s linear infinite; }

/* Tool-mode inline row */
.dsh-ma-tool { display: flex; flex-direction: column; align-items: stretch; width: 100%; min-width: 0; padding: 1px 0; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-tool-head { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; max-width: 760px; padding: 4px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #656b76); font: inherit; font-size: 13px; line-height: 19px; text-align: left; cursor: pointer; outline: none; }
.dsh-ma-tool-head:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-tool-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 16px; height: 16px; color: var(--dsw-alias-state-business-primary, #4d6bfe); }
.dsh-ma-tool.is-running .dsh-ma-tool-icon svg { animation: dsh-ma-breathe 1.35s ease-in-out infinite; }
.dsh-ma-tool-title { flex: none; font-weight: 400; }
.dsh-ma-tool-summary { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 12px; font-variant-numeric: tabular-nums; }
.dsh-ma-tool.is-slow .dsh-ma-tool-summary { color: var(--dsw-alias-state-warning-primary, #b57617); }
.dsh-ma-tool.is-error .dsh-ma-tool-icon { color: var(--dsw-alias-state-error-primary, #cf3c3c); }
.dsh-ma-tool-chev { display: inline-flex; flex: none; color: var(--dsw-alias-label-tertiary, #858b94); transition: transform .14s ease; }
.dsh-ma-tool.is-open .dsh-ma-tool-chev { transform: rotate(180deg); }
.dsh-ma-tool-body { max-width: 760px; margin: 3px 0 10px 22px; padding: 10px 12px 11px; border-left: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); border-radius: 0 10px 10px 0; background: var(--dsw-alias-bg-l2, rgba(127,127,127,.07)); color: var(--dsw-alias-label-primary, #1f2328); font-size: 13px; line-height: 1.58; white-space: pre-wrap; overflow-wrap: anywhere; }
.dsh-ma-tool.is-error .dsh-ma-tool-body { border-left-color: var(--dsw-alias-state-error-primary, #cf3c3c); color: var(--dsw-alias-state-error-primary, #a93232); }
.dsh-ma-tool-label { display: block; margin-bottom: 5px; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; font-weight: 500; letter-spacing: .02em; text-transform: uppercase; }
.dsh-ma-empty { color: var(--dsw-alias-label-tertiary, #858b94); font-style: italic; }

/* Composer activity strip for proactive reviews */
.dsh-ma-dock { display: flex; align-items: center; min-height: 0; pointer-events: none; }
.dsh-ma-status { display: inline-flex; align-items: center; gap: 7px; max-width: min(100%, 720px); margin: 0 0 6px 4px; padding: 5px 10px 5px 8px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.22)); border-radius: 999px; background: var(--dsw-alias-bg-l1, rgba(255,255,255,.86)); color: var(--dsw-alias-label-secondary, #656b76); font-size: 12px; line-height: 16px; box-shadow: 0 2px 10px rgba(0,0,0,.06); pointer-events: auto; animation: dsh-ma-fade-in .16s ease both; }
.dsh-ma-status-icon { display: inline-flex; color: var(--dsw-alias-state-business-primary, #4d6bfe); flex: none; }
.dsh-ma-status.is-slow .dsh-ma-status-icon, .dsh-ma-status.is-slow .dsh-ma-status-detail { color: var(--dsw-alias-state-warning-primary, #b57617); }
.dsh-ma-status-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-status-detail { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--dsw-alias-label-tertiary, #858b94); font-variant-numeric: tabular-nums; }
.dsh-ma-status.is-notice .dsh-ma-status-icon { color: var(--dsw-alias-state-success-primary, #248a5a); }
.dsh-ma-status.is-notice.is-error .dsh-ma-status-icon { color: var(--dsw-alias-state-warning-primary, #b57617); }
.dsh-ma-spinner { width: 12px; height: 12px; border: 1.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: dsh-ma-spin .8s linear infinite; display: inline-block; }
.dsh-ma-dismiss { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; margin-right: -3px; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary, #858b94); cursor: pointer; padding: 0; pointer-events: auto; }
.dsh-ma-dismiss:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #1f2328); }

@keyframes dsh-ma-spin { to { transform: rotate(360deg); } }
@keyframes dsh-ma-shimmer { to { background-position: -200% 0; } }
@keyframes dsh-ma-breathe { 0%, 100% { opacity: .55; transform: scale(.94); } 50% { opacity: 1; transform: scale(1.05); } }
@keyframes dsh-ma-fade-in { from { opacity: 0; transform: translateY(-2px); } to { opacity: 1; transform: translateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-spinner, .dsh-ma-skeleton, .dsh-ma-tool.is-running .dsh-ma-tool-icon svg { animation: none !important; }
  .dsh-ma-subsettings, .dsh-ma-status, .dsh-ma-efforts { animation: none !important; }
}
@media (max-width: 620px) {
  .dsh-ma-row { gap: 12px; padding-left: 6px; padding-right: 6px; }
  .dsh-ma-setting-mode { flex-wrap: wrap; align-items: flex-start; }
  .dsh-ma-mode-control { width: 100%; }
  .dsh-ma-select { width: 100%; min-width: 168px; }
  .dsh-ma-select-wrap { flex: 1; }
  .dsh-ma-input { width: 84px; }
}
`;
		//#endregion
		//#region src/client/AdvisorMenu.tsx
		/** Composer model-menu entry and side pane for choosing the session's Advisor. */
		function useCatalog(loadCatalog, enabled = true) {
			const [state, setState] = (0, react.useState)({ status: "loading" });
			const generation = (0, react.useRef)(0);
			(0, react.useEffect)(() => () => {
				generation.current += 1;
			}, []);
			const refresh = (0, react.useCallback)(() => {
				if (!enabled) return () => {};
				const id = ++generation.current;
				setState({ status: "loading" });
				loadCatalog().then((response) => {
					if (generation.current !== id) return;
					if (response?.ok && response.value && Array.isArray(response.value.groups)) setState({
						status: "ready",
						catalog: response.value
					});
					else setState({
						status: "error",
						error: response?.error?.message ?? "catalog request failed"
					});
				}, (error) => {
					if (generation.current === id) setState({
						status: "error",
						error: error instanceof Error ? error.message : String(error)
					});
				});
				return () => {
					if (generation.current === id) generation.current += 1;
				};
			}, [enabled, loadCatalog]);
			(0, react.useEffect)(() => {
				if (!enabled) return void 0;
				return refresh();
			}, [enabled, refresh]);
			return {
				state,
				refresh
			};
		}
		/** The `Advisor` row appended after the built-in model and reasoning rows. */
		function AdvisorMenuOption(props) {
			const { form, loadCatalog, sessionId, locked, openPane, t } = props;
			const subscribe = (0, react.useCallback)((listener) => form.subscribe(listener), [form]);
			const getSnapshot = (0, react.useCallback)(() => form.getSnapshot(), [form]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
			const config = snapshot.value;
			const { state } = useCatalog(loadCatalog, config?.enabled === true && snapshot.status === "ready");
			if (!config || config.enabled !== true || snapshot.status !== "ready") return null;
			const selection = selectionForSession(config, sessionId);
			const usable = Boolean(selection.enabled && selection.provider && selection.model);
			const followsMain = selectionFollowsMain(selection);
			const found = findModel(state.catalog, selection);
			const detail = followsMain ? t("menu.stateFollowMain") : !usable ? t("menu.stateNone") : state.status === "ready" && !found ? t("menu.stateMissing") : selectionModelName(state.catalog, selection) || selection.model;
			return /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-root" }, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				role: "menuitem",
				className: "dsh-ma-menu-entry",
				"data-model-menu-pane": "dsh-advisor",
				"data-testid": "advisor-menu-entry",
				"aria-label": `${t("menu.label")}: ${detail}`,
				"aria-haspopup": "menu",
				disabled: locked === true,
				onClick: () => {
					openPane({
						key: "dsh-advisor",
						title: t("menu.selectTitle")
					});
				}
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-menu-spark" }, /* @__PURE__ */ react.createElement(SparkleIcon, { size: 14 })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-menu-label" }, t("menu.label")), /* @__PURE__ */ react.createElement("span", { className: `dsh-ma-menu-state${usable || followsMain ? " is-set" : ""}` }, detail), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-menu-chev" }, /* @__PURE__ */ react.createElement(ChevronRightIcon, { size: 14 }))));
		}
		function groupModels(groups) {
			return groups.map((group) => ({
				group,
				models: group.models
			})).filter((item) => item.models.length > 0);
		}
		function providerInitials(name, id) {
			const source = (name || id || "?").trim();
			const words = source.split(/[\s._/-]+/u).filter(Boolean);
			if (words.length >= 2) return (Array.from(words[0])[0] + Array.from(words[1])[0]).toUpperCase();
			return Array.from(source).slice(0, 2).join("").toUpperCase();
		}
		/** DSH badges may carry literal text or locale-keyed translations; the pane gets no resolver prop. */
		function resolveModelBadge(raw) {
			if (typeof raw === "string") return raw.trim() ? {
				text: raw.trim(),
				tone: "neutral"
			} : void 0;
			if (!raw || typeof raw !== "object") return void 0;
			const badge = raw;
			let text = "";
			if (typeof badge.text === "string") text = badge.text;
			else if (badge.text && typeof badge.text === "object") {
				const translations = badge.text;
				const lang = (typeof document !== "undefined" ? document.documentElement.lang || navigator.language || "en" : "en").toLowerCase().replaceAll("_", "-");
				for (const key of [
					lang,
					lang.split("-")[0],
					"en"
				]) {
					const candidate = translations[key];
					if (typeof candidate === "string" && candidate.trim()) {
						text = candidate;
						break;
					}
				}
				if (!text) {
					const fallback = Object.values(translations).find((value) => typeof value === "string" && value.trim());
					if (typeof fallback === "string") text = fallback;
				}
			}
			if (!text.trim()) return void 0;
			const tone = badge.tone === "info" || badge.tone === "success" || badge.tone === "warning" ? badge.tone : "neutral";
			return {
				text: text.trim(),
				tone
			};
		}
		function PaneHead({ title, hint }) {
			return /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-head" }, /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-pane-icon",
				"aria-hidden": "true"
			}, /* @__PURE__ */ react.createElement(SparkleIcon, { size: 14 })), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-heading" }, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-pane-title" }, title), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-pane-hint" }, hint)));
		}
		/** The keyed detail pane opened by the Advisor model-menu row. */
		function AdvisorMenuPane(props) {
			const { form, loadCatalog, sessionId, locked, dismiss, reportFailure, t } = props;
			const subscribe = (0, react.useCallback)((listener) => form.subscribe(listener), [form]);
			const getSnapshot = (0, react.useCallback)(() => form.getSnapshot(), [form]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
			const { state, refresh } = useCatalog(loadCatalog);
			const [busy, setBusy] = (0, react.useState)(false);
			const config = snapshot.value;
			const disabled = locked === true || busy || snapshot.status !== "ready" || !snapshot.writable;
			const selection = selectionForSession(config, sessionId);
			const usable = Boolean(selection.enabled && selection.provider && selection.model);
			const followsMain = selectionFollowsMain(selection);
			const groups = (0, react.useMemo)(() => groupModels(state.catalog?.groups ?? []), [state.catalog]);
			const saveSelection = (0, react.useCallback)(async (next) => {
				if (disabled) return;
				setBusy(true);
				try {
					const ops = sessionId ? [{
						op: "set",
						path: ["sessions", sessionId],
						value: next
					}] : [{
						op: "set",
						path: ["defaultAdvisor"],
						value: next
					}];
					if (!await form.mutate(ops)) reportFailure(t("menu.updateFailed"));
				} catch (error) {
					reportFailure(`${t("menu.updateFailed")}: ${error instanceof Error ? error.message : String(error)}`);
				} finally {
					setBusy(false);
				}
			}, [
				disabled,
				form,
				reportFailure,
				sessionId,
				t
			]);
			if (snapshot.status === "loading" || snapshot.status === "ready" && config === void 0) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-pane",
				"data-testid": "advisor-menu-pane"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement(PaneHead, {
				title: t("menu.selectTitle"),
				hint: t("menu.selectHint")
			}), /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-pane-scroll",
				"aria-busy": "true"
			}, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-skeleton" }), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-skeleton" }), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-skeleton" })));
			if (snapshot.status === "unavailable" || config === void 0) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-pane",
				"data-testid": "advisor-menu-pane"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement(PaneHead, {
				title: t("menu.selectTitle"),
				hint: t("menu.selectHint")
			}), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-message is-error" }, t("menu.loadFailed")));
			if (config.enabled !== true) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-pane",
				"data-testid": "advisor-menu-pane"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement(PaneHead, {
				title: t("menu.selectTitle"),
				hint: t("menu.stateOff")
			}), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-message" }, t("settings.desc")));
			const selectedFound = findModel(state.catalog, selection);
			const selectedEffort = selection.reasoningEffort || selectedFound?.model.reasoning?.defaultEffort || "";
			const choose = (next) => {
				saveSelection(next);
			};
			return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-pane",
				"data-testid": "advisor-menu-pane",
				"aria-busy": busy
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement(PaneHead, {
				title: t("menu.selectTitle"),
				hint: `${t("menu.selectHint")}${busy ? ` · ${t("menu.saving")}` : ""}`
			}), /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-pane-scroll",
				role: "group",
				"aria-label": t("menu.groupAria")
			}, /* @__PURE__ */ react.createElement("button", {
				type: "button",
				role: "menuitemradio",
				"aria-checked": !usable && !followsMain,
				className: `dsh-ma-option${!usable && !followsMain ? " is-selected" : ""}`,
				"data-testid": "advisor-option-none",
				disabled,
				onClick: () => {
					if (usable || followsMain) choose({
						enabled: false,
						followMain: false,
						provider: selection.provider,
						model: selection.model,
						reasoningEffort: selection.reasoningEffort
					});
				}
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-check" }, !usable && !followsMain && /* @__PURE__ */ react.createElement(CheckIcon, { size: 14 })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-option-name" }, t("menu.none"))), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				role: "menuitemradio",
				"aria-checked": followsMain,
				className: `dsh-ma-option${followsMain ? " is-selected" : ""}`,
				"data-testid": "advisor-option-follow-main",
				disabled,
				onClick: () => {
					if (!followsMain) choose({
						enabled: true,
						followMain: true,
						provider: "",
						model: "",
						reasoningEffort: ""
					});
				}
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-check" }, followsMain && /* @__PURE__ */ react.createElement(CheckIcon, { size: 14 })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-option-name" }, t("menu.followMain")), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-option-sub" }, t("menu.followMainHint"))), state.status === "loading" && /* @__PURE__ */ react.createElement(react.Fragment, null, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-divider" }), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-skeleton" }), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-skeleton" })), state.status === "error" && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-pane-message is-error",
				role: "alert",
				title: state.error,
				"data-error": state.error
			}, t("menu.loadFailed"), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				className: "dsh-ma-retry",
				onClick: refresh
			}, t("menu.retry"))), state.status === "ready" && groups.length === 0 && /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-message" }, t("menu.noModels")), state.status === "ready" && groups.map(({ group, models }, groupIndex) => /* @__PURE__ */ react.createElement(react.Fragment, { key: group.id }, groupIndex > 0 && /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-divider" }), /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-group-label",
				role: "presentation"
			}, /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-provider-mark",
				"aria-hidden": "true"
			}, providerInitials(group.name, group.id)), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-provider-name" }, group.name || group.id), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-provider-count" }, models.length)), models.map((model) => {
				const selected = usable && !followsMain && selection.provider === group.id && selection.model === model.id;
				const efforts = model.reasoning?.efforts ?? [];
				const badge = resolveModelBadge(model.badge);
				const selectModel = () => {
					if (disabled) return;
					if (selected) return;
					const previous = selection.provider === group.id && selection.model === model.id;
					choose({
						enabled: true,
						followMain: false,
						provider: group.id,
						model: model.id,
						reasoningEffort: previous ? selection.reasoningEffort || model.reasoning?.defaultEffort || "" : model.reasoning?.defaultEffort ?? ""
					});
				};
				return /* @__PURE__ */ react.createElement(react.Fragment, { key: `${group.id}/${model.id}` }, /* @__PURE__ */ react.createElement("button", {
					type: "button",
					role: "menuitemradio",
					"aria-checked": selected,
					className: `dsh-ma-option${selected ? " is-selected" : ""}${selected && efforts.length > 0 ? " is-active" : ""}`,
					"data-testid": `advisor-option-${group.id}/${model.id}`,
					"data-advisor-model-key": `${group.id}/${model.id}`,
					disabled,
					onClick: selectModel
				}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-check" }, selected && /* @__PURE__ */ react.createElement(CheckIcon, { size: 14 })), /* @__PURE__ */ react.createElement("span", {
					className: "dsh-ma-option-name",
					title: model.description || model.name
				}, model.name), badge && /* @__PURE__ */ react.createElement("span", { className: `dsh-ma-badge is-${badge.tone}` }, badge.text)), selected && efforts.length > 0 && /* @__PURE__ */ react.createElement("div", {
					className: "dsh-ma-efforts",
					role: "group",
					"aria-label": t("menu.effort")
				}, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-efforts-title" }, t("menu.effort")), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-effort-options" }, efforts.map((effort) => {
					const checked = selectedEffort === effort.id;
					return /* @__PURE__ */ react.createElement("button", {
						key: effort.id,
						type: "button",
						role: "menuitemradio",
						"aria-checked": checked,
						className: `dsh-ma-effort${checked ? " is-selected" : ""}`,
						"data-testid": `advisor-effort-${group.id}/${model.id}/${effort.id}`,
						title: effort.description || effort.name,
						disabled,
						onClick: () => {
							if (!checked || !usable) choose({
								enabled: true,
								followMain: false,
								provider: group.id,
								model: model.id,
								reasoningEffort: effort.id
							});
						}
					}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-check" }, checked && /* @__PURE__ */ react.createElement(CheckIcon, { size: 12 })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-option-name" }, effort.name || effort.id));
				}))));
			})))), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-pane-foot" }, /* @__PURE__ */ react.createElement(ClockIcon, { size: 11 }), /* @__PURE__ */ react.createElement("span", null, t("menu.nextTurn"))));
		}
		//#endregion
		//#region src/client/AdvisorStatus.tsx
		/** Composer status strip: a proactive review is running, took long, or quietly settled. */
		function noticeText(notice, t) {
			if (notice.outcome === "no_concerns") return t("status.noConcerns");
			if (notice.outcome === "timed_out") return t("status.timedOut");
			if (notice.outcome === "model_unavailable") return t("status.modelUnavailable");
			if (notice.outcome === "cancelled") return t("status.cancelled");
			return t("status.failed");
		}
		function AdvisorStatus({ sessionId, feed, t }) {
			const subscribe = (0, react.useCallback)((listener) => feed.subscribe(listener), [feed]);
			const getSnapshot = (0, react.useCallback)(() => feed.getSnapshot(), [feed]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
			const activity = snapshot.activities[sessionId];
			const notice = !activity && snapshot.notice?.sessionId === sessionId ? snapshot.notice : void 0;
			const [now, setNow] = (0, react.useState)(() => Date.now());
			(0, react.useEffect)(() => {
				if (!activity) return void 0;
				setNow(Date.now());
				const timer = setInterval(() => setNow(Date.now()), 1e3);
				return () => clearInterval(timer);
			}, [activity?.id]);
			if (!activity && !notice) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-dock",
				"data-testid": "advisor-status-dock"
			});
			if (activity) {
				const elapsed = Math.max(0, now - activity.startedAt);
				const slow = elapsed >= ADVISOR_LIMIT_HINT_MS;
				const detail = slow ? activity.reasoningEffort ? t("status.slowEffort", { effort: activity.reasoningEffort }) : t("status.slow") : t("status.elapsed", { duration: formatDuration(elapsed) });
				return /* @__PURE__ */ react.createElement("div", {
					className: "dsh-ma-root dsh-ma-dock",
					"data-testid": "advisor-status-dock"
				}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("div", {
					className: `dsh-ma-status${slow ? " is-slow" : ""}`,
					role: "status",
					"aria-live": "polite",
					"data-testid": "advisor-status-strip",
					"data-state": "running",
					"data-step-count": activity.steps
				}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-status-icon" }, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-spinner" })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-status-text" }, activity.kind === "final" ? t("tool.review") : t("status.reviewing")), /* @__PURE__ */ react.createElement("span", {
					className: "dsh-ma-status-detail",
					"data-testid": "advisor-status-detail"
				}, detail)));
			}
			const noticeFinal = notice;
			const isError = !["no_concerns"].includes(noticeFinal.outcome);
			return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-dock",
				"data-testid": "advisor-status-dock"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("div", {
				className: `dsh-ma-status is-notice${isError ? " is-error" : ""}`,
				role: "status",
				"aria-live": "polite",
				"data-testid": "advisor-status-strip",
				"data-state": "notice",
				"data-outcome": noticeFinal.outcome
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-status-icon" }, isError ? /* @__PURE__ */ react.createElement(SparkleIcon, { size: 13 }) : /* @__PURE__ */ react.createElement(CheckIcon, { size: 13 })), /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-status-detail",
				style: { color: "inherit" }
			}, noticeText(noticeFinal, t)), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				className: "dsh-ma-dismiss",
				"aria-label": t("menu.close"),
				onClick: () => feed.clearNotice(noticeFinal.seq)
			}, /* @__PURE__ */ react.createElement(CloseIcon, { size: 10 }))));
		}
		//#endregion
		//#region src/client/AdvisorToolRow.tsx
		/** Native chat row for the zero-argument `advisor` tool call. */
		function resultText(block) {
			return (Array.isArray(block?.content) ? block.content : []).filter((item) => item?.type === "text" && typeof item.text === "string").map((item) => item.text).join("").trim();
		}
		function AdvisorToolRow({ sessionId, form, phase, block, t }) {
			const subscribe = (0, react.useCallback)((listener) => form.subscribe(listener), [form]);
			const getSnapshot = (0, react.useCallback)(() => form.getSnapshot(), [form]);
			const selection = selectionForSession((0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot).value, sessionId);
			const [open, setOpen] = (0, react.useState)(false);
			const [now, setNow] = (0, react.useState)(() => Date.now());
			const result = phase === "result";
			const isError = result && block?.isError === true;
			const output = (0, react.useMemo)(() => result ? resultText(block) : "", [block, result]);
			const callStart = result ? typeof block?.callTime === "number" ? block.callTime : Number(block?.time) || now : Number(block?.time) || now;
			const completedAt = result ? Number(block?.time) || now : now;
			const elapsed = Math.max(0, completedAt - callStart);
			const running = !result;
			const slow = running && elapsed >= 35e3;
			const duration = result ? formatDuration(elapsed) : formatDuration(Math.max(0, now - callStart));
			(0, react.useEffect)(() => {
				if (!running) return void 0;
				const timer = setInterval(() => setNow(Date.now()), 1e3);
				return () => clearInterval(timer);
			}, [running, callStart]);
			const waitText = slow ? selection.reasoningEffort ? t("tool.waitSlowEffort", { effort: selection.reasoningEffort }) : t("tool.waitSlow") : t("tool.waitElapsed", { duration });
			const summary = running ? `${t("tool.consultRunning")} · ${waitText}` : isError ? `${t("tool.failed")} · ${duration}` : `${t("tool.consultDone")} · ${duration}`;
			const canExpand = result && output.length > 0;
			const state = running ? "running" : isError ? "error" : "done";
			const bodyText = isError && !output ? block?.error?.reason || block?.error?.message || t("tool.failed") : output;
			return /* @__PURE__ */ react.createElement("div", {
				className: `dsh-ma-root dsh-ma-tool is-${state}${slow ? " is-slow" : ""}${open && canExpand ? " is-open" : ""}`,
				"data-testid": "advisor-tool-row",
				"data-state": state,
				"data-phase": phase
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				className: "dsh-ma-tool-head",
				"data-testid": "advisor-tool-head",
				"aria-expanded": canExpand ? open : void 0,
				"aria-label": `${t("tool.consult")}: ${summary}`,
				disabled: !canExpand,
				onClick: () => {
					if (canExpand) setOpen((value) => !value);
				}
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-tool-icon" }, /* @__PURE__ */ react.createElement(SparkleIcon, { size: 15 })), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-tool-title" }, t("tool.consult")), /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-tool-summary",
				"data-testid": "advisor-tool-summary"
			}, summary), canExpand && /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-tool-chev" }, /* @__PURE__ */ react.createElement(ChevronDownIcon, { size: 13 }))), open && canExpand && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-tool-body",
				"data-testid": "advisor-tool-body",
				role: "region",
				"aria-label": t("tool.adviceLabel")
			}, /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-tool-label" }, t("tool.adviceLabel")), bodyText));
		}
		//#endregion
		//#region src/client/locales.ts
		/** Advisor-mode UI strings, inspired by the advisor functionality of the reference Code, plus DSH-only fallbacks. */
		const NS = "dsh-advisor";
		const dictionaries = {
			zh: {
				"nav": "顾问",
				"settings.title": "顾问",
				"settings.beta": "Beta",
				"settings.desc": "让另一个模型担任顾问，审阅主模型的工作并给出建议。开启后，所有新会话默认启用顾问；可在下方指定默认顾问模型，或在模型菜单里逐会话覆盖。",
				"settings.switchAria": "顾问",
				"settings.enabled": "已启用顾问模式，可在模型菜单中选择顾问模型",
				"settings.disabled": "已关闭顾问模式",
				"settings.saveFailed": "保存顾问设置失败",
				"settings.loading": "正在加载顾问设置…",
				"settings.unavailable": "顾问设置当前不可用",
				"settings.modeTitle": "顾问介入方式",
				"settings.modeDesc": "选择顾问什么时候查看主模型的工作。",
				"settings.modeTool": "主模型按需调用",
				"settings.modeProactive": "定期审阅",
				"settings.modeInfoAria": "顾问介入方式说明",
				"settings.modeInfoTool": "主模型按需调用：主模型觉得需要时，才会请顾问看一下。",
				"settings.modeInfoProactive": "定期审阅：主模型每走一定步数，顾问就自动检查一遍到目前为止的工作；主模型做完准备回复前，也会再检查一遍。发现问题会提醒主模型继续改，没问题就不打扰。这个模式下主模型不会自己调用顾问。",
				"settings.modeInfoStep": "什么算一步：主模型回复一次算一步，一次回复里同时调用多个工具也只算一步。新的用户消息会重新计数。",
				"settings.modeInfoCost": "审阅时主模型会暂停等待，通常十几秒。每次审阅都会把完整对话发给你选的顾问模型，并消耗用量。",
				"settings.stepsTitle": "审阅间隔",
				"settings.stepsDesc": "主模型每走这么多步，顾问审阅一次。数字越小检查越勤，但更慢、更费用量。",
				"settings.stepsUnit": "步",
				"settings.stepsInvalid": "请输入 1–1000 的整数",
				"settings.modeSaving": "正在保存…",
				"settings.defaultTitle": "默认顾问模型",
				"settings.defaultDesc": "新会话默认使用的顾问。选「跟随主模型」即与每个会话当前的主模型一致；也可以指定一个固定模型。",
				"settings.defaultFollowMain": "跟随主模型（与主模型一致）",
				"settings.defaultLoading": "正在加载可选模型…",
				"settings.defaultLoadFailed": "模型列表加载失败，暂时只能使用跟随主模型",
				"menu.label": "顾问",
				"menu.stateNone": "选择顾问",
				"menu.stateOff": "未启用",
				"menu.stateMissing": "模型不可用",
				"menu.stateFollowMain": "跟随主模型",
				"menu.selectTitle": "选择顾问",
				"menu.selectHint": "建议选更强的模型",
				"menu.none": "无",
				"menu.followMain": "跟随主模型",
				"menu.followMainHint": "与主模型一致",
				"menu.updateFailed": "顾问设置失败",
				"menu.loadingModels": "正在加载模型…",
				"menu.loadFailed": "无法加载模型列表",
				"menu.retry": "重试",
				"menu.noModels": "暂无可用模型",
				"menu.nextTurn": "改动从下一轮对话开始生效",
				"menu.effort": "推理强度",
				"menu.currentAdvisor": "当前顾问",
				"menu.saving": "保存中…",
				"menu.search": "搜索模型",
				"menu.groupAria": "顾问模型",
				"menu.close": "返回",
				"tool.consult": "咨询顾问",
				"tool.review": "顾问审阅",
				"tool.consultRunning": "正在咨询顾问",
				"tool.consultDone": "已咨询顾问",
				"tool.reviewRunning": "顾问审阅中",
				"tool.reviewDone": "顾问已审阅",
				"tool.stopped": "顾问调用已中断",
				"tool.failed": "顾问未能返回建议",
				"tool.waitElapsed": "已等 {duration}",
				"tool.waitSlow": "顾问需要更长时间",
				"tool.waitSlowEffort": "推理强度为 {effort}，顾问需要更长时间",
				"tool.noConcerns": "没有发现问题",
				"tool.expand": "展开查看建议",
				"tool.collapse": "收起建议",
				"tool.adviceLabel": "顾问建议",
				"status.reviewing": "顾问审阅中",
				"status.slow": "顾问需要更长时间",
				"status.slowEffort": "推理强度为 {effort}，顾问需要更长时间",
				"status.noConcerns": "顾问审阅完成：没有发现问题",
				"status.failed": "顾问本次未能返回建议，主模型继续自行判断",
				"status.timedOut": "顾问等待超时，主模型继续自行判断",
				"status.cancelled": "顾问审阅已取消",
				"status.modelUnavailable": "所选的顾问模型当前不可用",
				"status.reviewed": "顾问已审阅",
				"status.elapsed": "已等 {duration}"
			},
			en: {
				"nav": "Advisor",
				"settings.title": "Advisor",
				"settings.beta": "Beta",
				"settings.desc": "Another model acts as an advisor: it reviews the main model's work and gives advice. When on, every new session gets an advisor by default; choose the default model below, or override it per session in the model menu.",
				"settings.switchAria": "Advisor",
				"settings.enabled": "Advisor mode on. Pick an advisor model in the model menu.",
				"settings.disabled": "Advisor mode off",
				"settings.saveFailed": "Could not save the advisor setting",
				"settings.loading": "Loading advisor settings…",
				"settings.unavailable": "Advisor settings are unavailable",
				"settings.modeTitle": "When the advisor joins",
				"settings.modeDesc": "Choose when the advisor looks at the main model's work.",
				"settings.modeTool": "When the main model asks",
				"settings.modeProactive": "Regular reviews",
				"settings.modeInfoAria": "About when the advisor joins",
				"settings.modeInfoTool": "When the main model asks: the advisor looks at the work only when the main model decides to consult it.",
				"settings.modeInfoProactive": "Regular reviews: every few steps the advisor checks the work so far on its own, and checks once more before the main model gives its final reply. It points out problems for the main model to fix and stays quiet when there are none. In this mode the main model does not call the advisor itself.",
				"settings.modeInfoStep": "What a step is: each reply of the main model is one step, even when it uses several tools at once. A new user message starts the count over.",
				"settings.modeInfoCost": "The main model pauses while the advisor reviews, usually for 10 to 20 seconds. Each review sends the whole conversation to the advisor model you picked and counts toward your usage.",
				"settings.stepsTitle": "Review interval",
				"settings.stepsDesc": "The advisor reviews once every this many steps of the main model. A smaller number checks more often but is slower and uses more.",
				"settings.stepsUnit": "steps",
				"settings.stepsInvalid": "Enter a whole number from 1 to 1000",
				"settings.modeSaving": "Saving…",
				"settings.defaultTitle": "Default advisor model",
				"settings.defaultDesc": "The advisor new sessions use by default. Pick “Follow the main model” to match each session’s current main model, or choose a fixed model.",
				"settings.defaultFollowMain": "Follow the main model (same as main)",
				"settings.defaultLoading": "Loading models…",
				"settings.defaultLoadFailed": "Could not load models; only “Follow the main model” is available for now",
				"menu.label": "Advisor",
				"menu.stateNone": "Pick an advisor",
				"menu.stateOff": "Off",
				"menu.stateMissing": "Model unavailable",
				"menu.stateFollowMain": "Follows main model",
				"menu.selectTitle": "Select advisor",
				"menu.selectHint": "Pick a stronger model",
				"menu.none": "None",
				"menu.followMain": "Follow the main model",
				"menu.followMainHint": "Same as main",
				"menu.updateFailed": "Couldn't update the advisor",
				"menu.loadingModels": "Loading models…",
				"menu.loadFailed": "Could not load the model list",
				"menu.retry": "Retry",
				"menu.noModels": "No models available",
				"menu.nextTurn": "Changes apply from the next turn",
				"menu.effort": "Reasoning effort",
				"menu.currentAdvisor": "Current advisor",
				"menu.saving": "Saving…",
				"menu.search": "Search models",
				"menu.groupAria": "Advisor models",
				"menu.close": "Back",
				"tool.consult": "Consult advisor",
				"tool.review": "Advisor review",
				"tool.consultRunning": "Consulting advisor",
				"tool.consultDone": "Consulted advisor",
				"tool.reviewRunning": "Advisor reviewing",
				"tool.reviewDone": "Advisor reviewed",
				"tool.stopped": "advisor call stopped",
				"tool.failed": "The advisor returned no advice",
				"tool.waitElapsed": "waited {duration}",
				"tool.waitSlow": "The advisor takes longer",
				"tool.waitSlowEffort": "The advisor takes longer at {effort} effort",
				"tool.noConcerns": "No concerns",
				"tool.expand": "Expand to view advice",
				"tool.collapse": "Collapse advice",
				"tool.adviceLabel": "Advisor advice",
				"status.reviewing": "Advisor reviewing",
				"status.slow": "The advisor takes longer",
				"status.slowEffort": "The advisor takes longer at {effort} effort",
				"status.noConcerns": "Advisor review finished: no concerns",
				"status.failed": "The advisor could not answer this time. The main model continues with its own judgement",
				"status.timedOut": "The advisor did not answer in time. The main model continues with its own judgement",
				"status.cancelled": "Advisor review cancelled",
				"status.modelUnavailable": "The selected advisor model is currently unavailable",
				"status.reviewed": "Advisor reviewed",
				"status.elapsed": "waited {duration}"
			}
		};
		//#endregion
		//#region src/client/SettingsSection.tsx
		/** DSH Settings → Advisor. Mirrors the the reference Advisor settings rows and copy. */
		const MAX_STEPS = 1e3;
		function InfoTip({ t }) {
			const [open, setOpen] = (0, react.useState)(false);
			const id = (0, react.useId)();
			return /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-info-wrap",
				onMouseEnter: () => setOpen(true),
				onMouseLeave: () => setOpen(false)
			}, /* @__PURE__ */ react.createElement("button", {
				type: "button",
				className: "dsh-ma-info-btn",
				"aria-label": t("settings.modeInfoAria"),
				"aria-expanded": open,
				"aria-describedby": open ? id : void 0,
				onFocus: () => setOpen(true),
				onBlur: () => setOpen(false),
				onClick: (event) => {
					event.preventDefault();
					setOpen((value) => !value);
				},
				onKeyDown: (event) => {
					if (event.key === "Escape") {
						setOpen(false);
						event.stopPropagation();
					}
				}
			}, /* @__PURE__ */ react.createElement(InfoIcon, null)), open && /* @__PURE__ */ react.createElement("span", {
				id,
				role: "tooltip",
				className: "dsh-ma-info-popover",
				onMouseLeave: () => setOpen(false)
			}, /* @__PURE__ */ react.createElement("ul", null, /* @__PURE__ */ react.createElement("li", null, t("settings.modeInfoTool")), /* @__PURE__ */ react.createElement("li", null, t("settings.modeInfoProactive")), /* @__PURE__ */ react.createElement("li", null, t("settings.modeInfoStep")), /* @__PURE__ */ react.createElement("li", null, t("settings.modeInfoCost")))));
		}
		function AdvisorSettings({ form, loadCatalog, t }) {
			const subscribe = (0, react.useCallback)((listener) => form.subscribe(listener), [form]);
			const getSnapshot = (0, react.useCallback)(() => form.getSnapshot(), [form]);
			const snapshot = (0, react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
			const value = snapshot.value;
			const [busy, setBusy] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [stepsDraft, setStepsDraft] = (0, react.useState)(String(value?.reviewEverySteps ?? 10));
			const [stepsError, setStepsError] = (0, react.useState)(null);
			const editingSteps = (0, react.useRef)(false);
			const saving = (0, react.useRef)(false);
			const stepsId = (0, react.useId)();
			const defaultId = (0, react.useId)();
			const [catalog, setCatalog] = (0, react.useState)(void 0);
			const [catalogStatus, setCatalogStatus] = (0, react.useState)("idle");
			(0, react.useEffect)(() => {
				if (!editingSteps.current && value?.reviewEverySteps !== void 0) setStepsDraft(String(value.reviewEverySteps));
			}, [value?.reviewEverySteps]);
			const settingsOn = value?.enabled === true;
			(0, react.useEffect)(() => {
				if (!settingsOn || !loadCatalog) return void 0;
				let cancelled = false;
				setCatalogStatus("loading");
				loadCatalog().then((response) => {
					if (cancelled) return;
					if (response?.ok && response.value) {
						setCatalog(response.value);
						setCatalogStatus("ready");
					} else setCatalogStatus("error");
				}, () => {
					if (!cancelled) setCatalogStatus("error");
				});
				return () => {
					cancelled = true;
				};
			}, [settingsOn, loadCatalog]);
			const save = (0, react.useCallback)(async (key, run) => {
				if (!snapshot.writable || saving.current) return false;
				saving.current = true;
				setBusy(key);
				setError(null);
				try {
					const accepted = await run();
					if (!accepted) setError(t("settings.saveFailed"));
					return accepted;
				} catch (_failure) {
					setError(t("settings.saveFailed"));
					return false;
				} finally {
					saving.current = false;
					setBusy(null);
				}
			}, [snapshot.writable, t]);
			const commitSteps = (0, react.useCallback)(async () => {
				const raw = stepsDraft.trim();
				const number = Number(raw);
				if (!/^\d+$/.test(raw) || !Number.isSafeInteger(number) || number < 1 || number > MAX_STEPS) {
					setStepsError(t("settings.stepsInvalid"));
					return;
				}
				if (number === value?.reviewEverySteps) {
					setStepsError(null);
					return;
				}
				setStepsError(null);
				if (await save("steps", () => form.set("reviewEverySteps", number))) editingSteps.current = false;
			}, [
				form,
				save,
				stepsDraft,
				t,
				value?.reviewEverySteps
			]);
			if (snapshot.status === "loading" && value === void 0) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-settings",
				"data-testid": "advisor-settings"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-title-line" }, t("settings.title"), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-beta" }, t("settings.beta"))), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.loading")))));
			if (snapshot.status === "unavailable" || value === void 0) return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-settings",
				"data-testid": "advisor-settings"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-title-line" }, t("settings.title"), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-beta" }, t("settings.beta"))), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.unavailable")))));
			const enabled = value.enabled === true;
			const mode = value.mode === "proactive" ? "proactive" : "tool";
			const disabled = !snapshot.writable || busy !== null;
			const defaultAdvisor = value.defaultAdvisor ?? {
				enabled: false,
				provider: "",
				model: "",
				reasoningEffort: ""
			};
			const followMain = defaultAdvisor.followMain === true;
			const explicitKey = encodeURIComponent(defaultAdvisor.provider) + "/" + encodeURIComponent(defaultAdvisor.model);
			const defaultValue = followMain || !defaultAdvisor.provider || !defaultAdvisor.model ? "__main__" : "m:" + explicitKey;
			const groupsWithModels = (catalog?.groups ?? []).filter((group) => group.models.length > 0);
			const selectedExplicitFound = Boolean(defaultAdvisor.provider && defaultAdvisor.model && groupsWithModels.some((group) => group.id === defaultAdvisor.provider && group.models.some((model) => model.id === defaultAdvisor.model)));
			const toggleEnabled = async () => {
				if (enabled) return form.set("enabled", false);
				const nextDefault = !defaultAdvisor.provider && !defaultAdvisor.model || followMain ? {
					enabled: true,
					followMain: true,
					provider: "",
					model: "",
					reasoningEffort: ""
				} : {
					...defaultAdvisor,
					enabled: true,
					followMain: false
				};
				return form.mutate([{
					op: "set",
					path: ["enabled"],
					value: true
				}, {
					op: "set",
					path: ["defaultAdvisor"],
					value: nextDefault
				}]);
			};
			const chooseDefault = async (raw) => {
				if (raw === defaultValue) return;
				let next;
				if (raw === "__main__") next = {
					enabled: true,
					followMain: true,
					provider: "",
					model: "",
					reasoningEffort: ""
				};
				else {
					const encoded = raw.slice(2);
					const slash = encoded.indexOf("/");
					if (slash < 0) return;
					const provider = decodeURIComponent(encoded.slice(0, slash));
					const model = decodeURIComponent(encoded.slice(slash + 1));
					next = {
						enabled: true,
						followMain: false,
						provider,
						model,
						reasoningEffort: (groupsWithModels.find((group) => group.id === provider)?.models.find((entry) => entry.id === model))?.reasoning?.defaultEffort ?? ""
					};
				}
				save("defaultAdvisor", () => form.set("defaultAdvisor", next));
			};
			return /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-root dsh-ma-settings",
				"data-testid": "advisor-settings"
			}, /* @__PURE__ */ react.createElement("style", null, ADVISOR_CSS), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-title-line" }, /* @__PURE__ */ react.createElement("span", null, t("settings.title")), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-beta" }, t("settings.beta"))), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.desc"))), /* @__PURE__ */ react.createElement("button", {
				type: "button",
				role: "switch",
				"aria-checked": enabled,
				"aria-label": t("settings.switchAria"),
				"aria-busy": busy === "enabled",
				disabled,
				className: "dsh-ma-switch",
				"data-testid": "advisor-enabled-switch",
				onClick: () => {
					save("enabled", toggleEnabled);
				}
			})), enabled && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-subsettings",
				"data-testid": "advisor-mode-settings"
			}, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row dsh-ma-setting-mode" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-title-line" }, /* @__PURE__ */ react.createElement("span", null, t("settings.modeTitle")), /* @__PURE__ */ react.createElement(InfoTip, { t })), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.modeDesc"))), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-mode-control" }, busy === "mode" && /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-muted",
				role: "status"
			}, t("settings.modeSaving")), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-select-wrap" }, /* @__PURE__ */ react.createElement("select", {
				className: "dsh-ma-select",
				"aria-label": t("settings.modeTitle"),
				value: mode,
				disabled,
				"data-testid": "advisor-mode-select",
				onChange: (event) => {
					const next = event.target.value === "proactive" ? "proactive" : "tool";
					if (next !== mode) save("mode", () => form.set("mode", next));
				}
			}, /* @__PURE__ */ react.createElement("option", { value: "tool" }, t("settings.modeTool")), /* @__PURE__ */ react.createElement("option", { value: "proactive" }, t("settings.modeProactive"))), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-select-caret" }, /* @__PURE__ */ react.createElement(ChevronDownIcon, null))))), /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-row",
				"data-testid": "advisor-default-model-setting"
			}, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("label", {
				className: "dsh-ma-title-line",
				htmlFor: defaultId,
				style: { fontWeight: 400 }
			}, t("settings.defaultTitle")), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.defaultDesc"))), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-mode-control" }, busy === "defaultAdvisor" && /* @__PURE__ */ react.createElement("span", {
				className: "dsh-ma-muted",
				role: "status"
			}, t("settings.modeSaving")), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-select-wrap" }, /* @__PURE__ */ react.createElement("select", {
				id: defaultId,
				className: "dsh-ma-select",
				style: { width: "268px" },
				"aria-label": t("settings.defaultTitle"),
				value: defaultValue,
				disabled: disabled || catalogStatus === "loading",
				"data-testid": "advisor-default-model-select",
				onChange: (event) => {
					chooseDefault(event.target.value);
				}
			}, /* @__PURE__ */ react.createElement("option", { value: "__main__" }, t("settings.defaultFollowMain")), groupsWithModels.map((group) => /* @__PURE__ */ react.createElement("optgroup", {
				key: group.id,
				label: group.name || group.id
			}, group.models.map((model) => /* @__PURE__ */ react.createElement("option", {
				key: `${group.id}/${model.id}`,
				value: "m:" + encodeURIComponent(group.id) + "/" + encodeURIComponent(model.id)
			}, model.name || model.id)))), !followMain && defaultAdvisor.provider && defaultAdvisor.model && !selectedExplicitFound && /* @__PURE__ */ react.createElement("option", { value: "m:" + explicitKey }, defaultAdvisor.model)), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-select-caret" }, /* @__PURE__ */ react.createElement(ChevronDownIcon, null))))), catalogStatus === "loading" && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-muted",
				role: "status",
				style: { padding: "0 12px" }
			}, t("settings.defaultLoading")), catalogStatus === "error" && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-muted",
				role: "status",
				style: { padding: "0 12px" }
			}, t("settings.defaultLoadFailed")), mode === "proactive" && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-row",
				"data-testid": "advisor-review-steps-setting"
			}, /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-row-copy" }, /* @__PURE__ */ react.createElement("label", {
				className: "dsh-ma-title-line",
				htmlFor: stepsId,
				style: { fontWeight: 400 }
			}, t("settings.stepsTitle")), /* @__PURE__ */ react.createElement("p", { className: "dsh-ma-desc" }, t("settings.stepsDesc"))), /* @__PURE__ */ react.createElement("div", { className: "dsh-ma-steps-control" }, /* @__PURE__ */ react.createElement("input", {
				id: stepsId,
				className: "dsh-ma-input",
				type: "number",
				inputMode: "numeric",
				min: 1,
				max: MAX_STEPS,
				step: 1,
				value: stepsDraft,
				"aria-label": t("settings.stepsTitle"),
				"aria-invalid": stepsError !== null,
				"aria-describedby": stepsError ? `${stepsId}-error` : void 0,
				disabled,
				"data-testid": "advisor-review-steps-input",
				onFocus: () => {
					editingSteps.current = true;
				},
				onChange: (event) => {
					setStepsDraft(event.target.value);
					if (stepsError) setStepsError(null);
				},
				onBlur: () => {
					editingSteps.current = false;
					commitSteps();
				},
				onKeyDown: (event) => {
					if (event.key === "Enter") {
						event.preventDefault();
						event.currentTarget.blur();
					}
				}
			}), /* @__PURE__ */ react.createElement("span", { className: "dsh-ma-unit" }, t("settings.stepsUnit")))), stepsError && /* @__PURE__ */ react.createElement("div", {
				id: `${stepsId}-error`,
				className: "dsh-ma-error",
				role: "alert"
			}, stepsError)), error && /* @__PURE__ */ react.createElement("div", {
				className: "dsh-ma-error",
				role: "alert",
				"data-testid": "advisor-settings-error"
			}, error));
		}
		//#endregion
		//#region src/client/index.tsx
		const inject = [
			"slots",
			"locale",
			"configForms",
			"remote",
			"remote.models"
		];
		const name = "dsh-advisor-client";
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, dictionaries), "dsh-advisor: dictionaries");
			const t = ctx.locale.bind(NS);
			const form = ctx.configForms.get(ADVISOR_NS);
			const feed = new ActivityFeed(ctx);
			feed.connect();
			ctx.effect(() => () => {
				feed.dispose();
			}, "dsh-advisor: activity feed");
			const loadCatalog = async () => {
				try {
					if (!ctx.remote?.models?.catalog) return {
						ok: false,
						error: { message: "models.catalog is unavailable" }
					};
					return await ctx.remote.models.catalog();
				} catch (error) {
					return {
						ok: false,
						error: { message: error instanceof Error ? error.message : String(error) }
					};
				}
			};
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: ADVISOR_NS,
				order: 780,
				label: () => t("nav"),
				locale: NS,
				inject: () => ({
					form,
					loadCatalog
				})
			}, AdvisorSettings));
			ctx.slots.inject("conversation.input.model.options", () => ctx.slots.register({
				name: "conversation.input.model.options",
				id: "dsh-advisor",
				order: 120,
				locale: NS,
				inject: () => ({
					form,
					loadCatalog
				})
			}, AdvisorMenuOption));
			ctx.slots.inject("conversation.input.model.pane", () => ctx.slots.register({
				name: "conversation.input.model.pane",
				key: "dsh-advisor",
				locale: NS,
				inject: (sessionId) => ({
					form,
					loadCatalog,
					sessionId
				})
			}, AdvisorMenuPane));
			ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({
				name: "tool.call.toolview",
				key: "advisor",
				locale: NS,
				inject: (sessionId) => ({
					form,
					sessionId
				})
			}, AdvisorToolRow));
			ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
				name: "conversation.input.dock",
				id: "dsh-advisor-status",
				order: 350,
				locale: NS,
				inject: (sessionId) => ({
					feed,
					sessionId
				})
			}, AdvisorStatus));
		}
		//#endregion
		exports.AdvisorMenuOption = AdvisorMenuOption;
		exports.AdvisorMenuPane = AdvisorMenuPane;
		exports.AdvisorSettings = AdvisorSettings;
		exports.AdvisorStatus = AdvisorStatus;
		exports.AdvisorToolRow = AdvisorToolRow;
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map