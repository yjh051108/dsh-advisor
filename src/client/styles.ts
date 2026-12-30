/** Theme-adaptive styles for every Advisor surface. All selectors are namespaced. */
export const ADVISOR_CSS = `
.dsh-ma-root, .dsh-ma-root * { box-sizing: border-box; }
.dsh-ma-root { color: var(--dsw-alias-label-primary, #1f2328); font-family: inherit; font-size: 13px; line-height: 1.5; }
/* Matches DSH's own flat composer triggers: borderless ghost text, native radius,
   native label colors and hover wash. No badge, icon or accent fill. */
.dsh-ma-quick-wrap { display: inline-flex; align-items: center; flex: none; }
.dsh-ma-quick-toggle { appearance: none; -webkit-appearance: none; display: inline-flex; align-items: center; gap:2px; height: 28px; padding: 0 8px; border-radius: var(--dsw-radius-sm, 8px); border: none; background: transparent; color: var(--dsw-alias-label-tertiary, #858b94); font: inherit; font-size: 13px; font-weight: 400; line-height: 20px; white-space: nowrap; cursor: pointer; outline: none; transition: background-color .12s ease, color .12s ease; }
.dsh-ma-quick-toggle.is-on { color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-quick-toggle:not(.is-on) { opacity: .62; }
.dsh-ma-quick-toggle:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); color: var(--dsw-alias-label-primary, #1f2328); opacity: 1; }
.dsh-ma-quick-toggle:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #3b6cff); outline-offset: -2px; }
.dsh-ma-quick-toggle:disabled { opacity: .5; cursor: default; }
.dsh-ma-quick-label { line-height: 20px; }
.dsh-ma-quick-toggle[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); color: var(--dsw-alias-label-primary, #1f2328); opacity: 1; }
.dsh-ma-quick-chev { display: inline-flex; flex: none; opacity: .72; }
.dsh-ma-quick-pop { position: fixed; z-index: 1200; display: flex; flex-direction: column; gap: 10px; width: 296px; max-width: calc(100vw - 16px); padding: 12px; overflow-y: auto; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.24)); background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-layer-1, #fff)); color: var(--dsw-alias-label-primary, #1f2328); box-shadow: 0 12px 34px rgba(0,0,0,.18); }
.dsh-ma-quick-head { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-ma-quick-title { font-size: 12px; line-height: 17px; font-weight: 600; }
.dsh-ma-quick-model { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; line-height: 15px; }
.dsh-ma-quick-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.18)); }
.dsh-ma-quick-row-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.dsh-ma-quick-row-title { font-size: 12px; line-height: 17px; color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-quick-row-sub { font-size: 11px; line-height: 15px; color: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-quick-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.18)); }
.dsh-ma-quick-field-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.dsh-ma-quick-scope { flex: none; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 10.5px; line-height: 14px; }
.dsh-ma-quick-seg { display: flex; gap: 2px; padding: 2px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 5%, transparent); }
.dsh-ma-quick-seg-btn { flex: 1; min-width: 0; height: 26px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary, #656b76); font: inherit; font-size: 11.5px; line-height: 17px; white-space: nowrap; cursor: pointer; outline: none; transition: background-color .12s ease, color .12s ease; }
.dsh-ma-quick-seg-btn:hover:not(:disabled) { color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-quick-seg-btn.is-active { background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1f2328); font-weight: 500; box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.dsh-ma-quick-seg-btn:disabled { opacity: .5; cursor: default; }
.dsh-ma-quick-seg-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #3b6cff); outline-offset: -2px; }
.dsh-ma-quick-select-wrap { display: flex; width: 100%; }
.dsh-ma-quick-select { width: 100%; height: 30px; padding: 0 26px 0 9px; border-radius: 8px; font-size: 12px; }
.dsh-ma-quick-stats { display: flex; flex-direction: column; gap: 6px; padding: 9px 10px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 4%, transparent); }
.dsh-ma-quick-stats-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.dsh-ma-quick-stats-title { font-size: 11px; line-height: 15px; font-weight: 600; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-quick-stats-calls { flex: none; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 10.5px; line-height: 14px; font-variant-numeric: tabular-nums; }
.dsh-ma-quick-stat { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.dsh-ma-quick-stat-label { color: var(--dsw-alias-label-secondary, #656b76); font-size: 11.5px; line-height: 16px; }
.dsh-ma-quick-stat-value { color: var(--dsw-alias-label-primary, #1f2328); font-size: 13px; line-height: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dsh-ma-quick-stat-note { color: var(--dsw-alias-label-tertiary, #858b94); font-size: 10.5px; line-height: 14px; text-align: right; font-variant-numeric: tabular-nums; }
.dsh-ma-quick-empty { color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; line-height: 15px; }
.dsh-ma-quick-error { color: var(--dsw-alias-state-error-primary, #cf3c3c); font-size: 11px; line-height: 15px; }
.dsh-ma-quick-update { padding: 6px 8px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b6cff) 10%, transparent); color: var(--dsw-alias-label-primary, #1f2328); font-size: 11.5px; line-height: 16px; }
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
.dsh-ma-select { appearance: none; -webkit-appearance: none; width: 176px; height: 32px; padding: 0 30px 0 12px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 13px; cursor: pointer; outline: none; }
.dsh-ma-select:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); }
.dsh-ma-select-caret { position: absolute; right: 10px; pointer-events: none; color: var(--dsw-alias-label-tertiary, #858b94); display: inline-flex; }
.dsh-ma-select option, .dsh-ma-select optgroup { color: #1f2328 !important; background-color: #ffffff !important; font: inherit; }
.dsh-ma-info-wrap { position: relative; display: inline-flex; align-items: center; }
.dsh-ma-info-btn { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary, #858b94); cursor: pointer; outline: none; }
.dsh-ma-info-btn:hover { color: var(--dsw-alias-label-primary, #1f2328); background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); }
.dsh-ma-info-popover { position: absolute; left: -6px; top: calc(100% + 8px); width: 360px; max-width: calc(100vw - 52px); z-index: 1200; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.24)); background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-layer-1, #fff)); color: var(--dsw-alias-label-primary, #1f2328); box-shadow: 0 12px 34px rgba(0,0,0,.18); }
.dsh-ma-info-popover ul { margin: 0; padding: 0 0 0 17px; display: flex; flex-direction: column; gap: 7px; font-size: 12px; line-height: 1.55; }
.dsh-ma-info-popover li::marker { color: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-steps-control { flex: none; display: flex; align-items: center; gap: 8px; }
.dsh-ma-input { width: 96px; height: 32px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 13px; font-variant-numeric: tabular-nums; outline: none; transition: border-color .14s ease, box-shadow .14s ease; }
.dsh-ma-input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary, #cf3c3c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-error-primary, #cf3c3c) 12%, transparent); }
.dsh-ma-input:focus { border-color: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-unit { color: var(--dsw-alias-label-secondary, #656b76); font-size: 13px; }
.dsh-ma-error { margin: 2px 12px 0; color: var(--dsw-alias-state-error-primary, #cf3c3c); font-size: 12px; line-height: 17px; }
.dsh-ma-context-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-ma-context-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; min-width: 0; }
.dsh-ma-context-row .dsh-ma-select { width: 176px; }
.dsh-ma-context-input { width: 112px; }
.dsh-ma-context-error { margin: 0; text-align: right; }
.dsh-ma-menu-context { margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.2)); }
.dsh-ma-menu-context .dsh-ma-prompt-picker-head { padding-bottom: 4px; }
.dsh-ma-menu-context .dsh-ma-prompt-picker-title { flex: none; white-space: nowrap; }
.dsh-ma-context-menu-body { padding: 2px 6px 6px; }
.dsh-ma-context-menu-body .dsh-ma-context-row { justify-content: flex-start; }
.dsh-ma-context-menu-body .dsh-ma-context-error { text-align: left; }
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
.dsh-ma-badge.is-warning { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b57617) 13%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b57617) 24%, transparent); color: var(--dsw-alias-state-warn-primary, #b57617); }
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
.dsh-ma-skeleton { height: 28px; border-radius: 8px; background: linear-gradient(90deg, var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)) 20%, var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.15)) 40%, var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08)) 60%); background-size: 200% 100%; animation: dsh-ma-shimmer 1.2s linear infinite; }

/* Tool-mode inline row */
.dsh-ma-tool { display: flex; flex-direction: column; align-items: stretch; width: 100%; min-width: 0; padding: 1px 0; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-tool-head { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; max-width: 760px; padding: 4px 6px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #656b76); font: inherit; font-size: 13px; line-height: 19px; text-align: left; cursor: pointer; outline: none; }
.dsh-ma-tool-head:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-tool-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 16px; height: 16px; color: var(--dsw-alias-state-business-primary, #4d6bfe); }
.dsh-ma-tool.is-running .dsh-ma-tool-icon svg { animation: dsh-ma-breathe 1.35s ease-in-out infinite; }
.dsh-ma-tool-title { flex: none; font-weight: 400; }
.dsh-ma-tool-summary { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 12px; font-variant-numeric: tabular-nums; }
.dsh-ma-tool.is-slow .dsh-ma-tool-summary { color: var(--dsw-alias-state-warn-primary, #b57617); }
.dsh-ma-tool.is-error .dsh-ma-tool-icon { color: var(--dsw-alias-state-error-primary, #cf3c3c); }
.dsh-ma-tool-chev { display: inline-flex; flex: none; color: var(--dsw-alias-label-tertiary, #858b94); transition: transform .14s ease; }
.dsh-ma-tool.is-open .dsh-ma-tool-chev { transform: rotate(180deg); }
.dsh-ma-tool-body { max-width: 760px; margin: 3px 0 10px 22px; padding: 10px 12px 11px; border-left: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); border-radius: 0 10px 10px 0; background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.07)); color: var(--dsw-alias-label-primary, #1f2328); font-size: 13px; line-height: 1.58; white-space: pre-wrap; overflow-wrap: anywhere; }
.dsh-ma-tool.is-error .dsh-ma-tool-body { border-left-color: var(--dsw-alias-state-error-primary, #cf3c3c); color: var(--dsw-alias-state-error-primary, #a93232); }
.dsh-ma-tool-label { display: block; margin-bottom: 5px; color: var(--dsw-alias-label-tertiary, #858b94); font-size: 11px; font-weight: 500; letter-spacing: .02em; text-transform: uppercase; }
.dsh-ma-empty { color: var(--dsw-alias-label-tertiary, #858b94); font-style: italic; }

/* Composer activity strip for proactive reviews */
.dsh-ma-dock { display: flex; align-items: center; min-height: 0; pointer-events: none; }
.dsh-ma-status { display: inline-flex; align-items: center; gap: 7px; max-width: min(100%, 720px); margin: 0 0 6px 4px; padding: 5px 10px 5px 8px; border: 1px solid var(--dsw-alias-border-l3, rgba(127,127,127,.32)); border-radius: 999px; background: var(--dsw-alias-bg-layer-3, #ffffff); color: var(--dsw-alias-label-primary, #1f2328); font-size: 12px; line-height: 16px; box-shadow: 0 2px 10px rgba(0,0,0,.18); pointer-events: auto; animation: dsh-ma-fade-in .16s ease both; }
.dsh-ma-status-icon { display: inline-flex; color: var(--dsw-alias-state-business-primary, #4d6bfe); flex: none; }
.dsh-ma-status.is-slow .dsh-ma-status-icon, .dsh-ma-status.is-slow .dsh-ma-status-detail { color: var(--dsw-alias-state-warn-primary, #b57617); }
.dsh-ma-status-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 500; color: var(--dsw-alias-label-primary, #1f2328); }
.dsh-ma-status-detail { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--dsw-alias-label-secondary, #656b76); font-variant-numeric: tabular-nums; }
.dsh-ma-status.is-notice .dsh-ma-status-icon { color: var(--dsw-alias-state-success-primary, #248a5a); }
.dsh-ma-status.is-notice.is-error .dsh-ma-status-icon { color: var(--dsw-alias-state-warn-primary, #b57617); }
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

/* Prompt preset studio */
.dsh-ma-prompt-studio { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.18)); padding-top: 8px; }
.dsh-ma-prompt-editor { margin: 4px 12px 10px; padding: 12px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.2)); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-label-primary, #1f2328) 2.5%, transparent); }
.dsh-ma-prompt-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dsh-ma-prompt-name { width: 240px !important; flex: 0 1 240px; }
.dsh-ma-prompt-note { margin: 8px 2px 6px !important; }
.dsh-ma-prompt-group { margin-top: 8px; border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.18)); border-radius: 10px; overflow: hidden; background: var(--dsw-alias-bg-layer-1, transparent); }
.dsh-ma-prompt-group > summary { cursor: pointer; padding: 8px 12px; font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-secondary, #656b76); user-select: none; }
.dsh-ma-prompt-group[open] > summary { border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.14)); }
.dsh-ma-prompt-field { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px 4px; }
.dsh-ma-prompt-field-label { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-prompt-changed { padding: 0 6px; line-height: 17px; border-radius: 999px; font-size: 10px; font-weight: 600; color: var(--dsw-alias-state-business-primary, #3b6cff); background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b6cff) 11%, transparent); }
.dsh-ma-textarea { width: 100%; resize: vertical; min-height: 84px; padding: 9px 11px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.04)); color: var(--dsw-alias-label-primary, #1f2328); font-family: "Cascadia Mono", Consolas, "Microsoft YaHei UI", monospace; font-size: 12px; line-height: 1.55; outline: none; tab-size: 2; }
.dsh-ma-textarea:focus { border-color: var(--dsw-alias-state-business-primary, #3b6cff); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary, #3b6cff) 14%, transparent); }
.dsh-ma-textarea:disabled { opacity: .6; cursor: default; }
.dsh-ma-prompt-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px 2px 2px; }
.dsh-ma-btn { appearance: none; height: 30px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3)); background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary, #1f2328); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; }
.dsh-ma-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1)); }
.dsh-ma-btn.is-primary { border-color: transparent; background: var(--dsw-alias-state-business-primary, #3b6cff); color: #fff; }
.dsh-ma-btn.is-primary:hover:not(:disabled) { filter: brightness(1.06); background: var(--dsw-alias-state-business-primary, #3b6cff); }
.dsh-ma-btn.is-danger { color: var(--dsw-alias-state-error-primary, #cf3c3c); }
.dsh-ma-btn:disabled { opacity: .5; cursor: default; }
.dsh-ma-prompt-notice { margin-left: 4px; font-size: 12px; color: var(--dsw-alias-state-success-primary, #248a5a); }
.dsh-ma-prompt-picker { margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.2)); }
.dsh-ma-prompt-picker-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 2px 6px 5px; }
.dsh-ma-prompt-picker-title { font-size: 11px; font-weight: 600; letter-spacing: .03em; color: var(--dsw-alias-label-secondary, #656b76); }
.dsh-ma-prompt-picker-sub { font-size: 10.5px; color: var(--dsw-alias-label-tertiary, #858b94); }
.dsh-ma-prompt-picker-empty { padding: 3px 6px 6px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary, #858b94); }
`