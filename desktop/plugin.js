// Mailbox — Hermes Desktop Plugin (Built Artifact · Husain Bento UI)
// Built deterministically from desktop-src via esbuild.
// External imports ONLY: @hermes/plugin-sdk, react, react/jsx-runtime.

// src/plugin.tsx
import {
  PALETTE_AREA,
  ROUTES_AREA,
  SIDEBAR_NAV_AREA,
  host
} from "@hermes/plugin-sdk";

// src/state/ui.ts
import { useSyncExternalStore } from "react";
var composeIntent = null;
var listeners = /* @__PURE__ */ new Set();
function emit() {
  for (const listener of Array.from(listeners)) listener();
}
function getComposeIntent() {
  return composeIntent;
}
function subscribeUi(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function openCompose(mode = "new", sourceMessage, draft, initialBody) {
  composeIntent = { mode, sourceMessage, draft, initialBody };
  emit();
}
function closeCompose() {
  if (composeIntent === null) return;
  composeIntent = null;
  emit();
}
function resetUiState() {
  composeIntent = null;
  emit();
}
function useComposeIntent() {
  return useSyncExternalStore(subscribeUi, getComposeIntent, getComposeIntent);
}

// src/views/MailboxView.tsx
import { useEffect as useEffect6, useRef as useRef5, useState as useState5 } from "react";

// src/components/BentoCard.tsx
import { useEffect, useRef } from "react";
import { jsx } from "react/jsx-runtime";
function BentoCard({ children, className = "", sheen = true, ariaLabel }) {
  const ref = useRef(null);
  const frame = useRef(null);
  const pending = useRef(null);
  useEffect(() => {
    return () => {
      if (frame.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(frame.current);
      }
    };
  }, []);
  function handlePointerMove(event) {
    if (!sheen || event.pointerType === "touch") return;
    if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pending.current = {
      x: (event.clientX - rect.left) / rect.width * 100,
      y: (event.clientY - rect.top) / rect.height * 100
    };
    if (frame.current !== null || typeof requestAnimationFrame !== "function") return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const next = pending.current;
      const node = ref.current;
      if (!next || !node) return;
      node.style.setProperty("--mb-pointer-x", `${next.x.toFixed(1)}%`);
      node.style.setProperty("--mb-pointer-y", `${next.y.toFixed(1)}%`);
    });
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      className: `mb-card ${className}`.trim(),
      "aria-label": ariaLabel,
      onPointerMove: handlePointerMove,
      children
    }
  );
}

// src/components/Button.tsx
import { jsxs } from "react/jsx-runtime";
function Button({
  variant = "secondary",
  compact = false,
  icon,
  children,
  className = "",
  type = "button",
  ...rest
}) {
  const classes = [
    "mb-btn",
    `mb-btn--${variant}`,
    compact ? "mb-btn--compact" : "",
    className
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsxs("button", { type, className: classes, ...rest, children: [
    icon,
    children
  ] });
}

// src/components/Icon.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function glyph(name) {
  switch (name) {
    case "search":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "11", cy: "11", r: "6.5" }),
        /* @__PURE__ */ jsx2("path", { d: "m16 16 4.5 4.5" })
      ] });
    case "refresh":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M20 11a8 8 0 0 0-14.5-4.5L4 8" }),
        /* @__PURE__ */ jsx2("path", { d: "M4 4v4h4" }),
        /* @__PURE__ */ jsx2("path", { d: "M4 13a8 8 0 0 0 14.5 4.5L20 16" }),
        /* @__PURE__ */ jsx2("path", { d: "M20 20v-4h-4" })
      ] });
    case "compose":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M12 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7" }),
        /* @__PURE__ */ jsx2("path", { d: "m14 5 5 5-8.5 8.5H7v-3.5L14 5Z" })
      ] });
    case "mail":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("rect", { x: "3", y: "5", width: "18", height: "14", rx: "2.5" }),
        /* @__PURE__ */ jsx2("path", { d: "m4 7 8 6 8-6" })
      ] });
    case "inbox":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M4 5h16l1.5 10.5a2 2 0 0 1-2 2.5h-15a2 2 0 0 1-2-2.5L4 5Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M3 13h5l1.5 2.5h5L16 13h5" })
      ] });
    case "draft":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V3.5Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M14 3.5V8h4" }),
        /* @__PURE__ */ jsx2("path", { d: "M9 12h6M9 15.5h4" })
      ] });
    case "send":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "m21 3-9.5 18-2.5-7.5L3 11 21 3Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M9 13.5 21 3" })
      ] });
    case "archive":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("rect", { x: "3", y: "4", width: "18", height: "4", rx: "1" }),
        /* @__PURE__ */ jsx2("path", { d: "M5 8v10.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V8" }),
        /* @__PURE__ */ jsx2("path", { d: "M9 12h6" })
      ] });
    case "trash":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M4 7h16" }),
        /* @__PURE__ */ jsx2("path", { d: "M9 7V4h6v3" }),
        /* @__PURE__ */ jsx2("path", { d: "M6.5 7 7.5 20h9L17.5 7" }),
        /* @__PURE__ */ jsx2("path", { d: "M10 11v5M14 11v5" })
      ] });
    case "spam":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M12 3 2.5 20h19L12 3Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M12 9v5M12 17h.01" })
      ] });
    case "folder":
      return /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("path", { d: "M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" }) });
    case "reply":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "m9 7-5 5 5 5" }),
        /* @__PURE__ */ jsx2("path", { d: "M4 12h9a6 6 0 0 1 6 6v1" })
      ] });
    case "restore":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M4 11a8 8 0 1 1 2.3 5.7" }),
        /* @__PURE__ */ jsx2("path", { d: "M4 4v7h7" })
      ] });
    case "forward":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "m15 7 5 5-5 5" }),
        /* @__PURE__ */ jsx2("path", { d: "M20 12h-9a6 6 0 0 0-6 6v1" })
      ] });
    case "more":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "5", cy: "12", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx2("circle", { cx: "12", cy: "12", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx2("circle", { cx: "19", cy: "12", r: "1", fill: "currentColor", stroke: "none" })
      ] });
    case "attachment":
      return /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("path", { d: "m20 11.5-7.8 7.8a5 5 0 0 1-7.1-7.1l8.5-8.5a3.4 3.4 0 0 1 4.8 4.8l-8.5 8.5a1.8 1.8 0 0 1-2.5-2.5l7.8-7.8" }) });
    case "sun":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "12", cy: "12", r: "3.5" }),
        /* @__PURE__ */ jsx2("path", { d: "M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" })
      ] });
    case "moon":
      return /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("path", { d: "M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" }) });
    case "chevron":
      return /* @__PURE__ */ jsx2("path", { d: "m8 10 4 4 4-4" });
    case "close":
      return /* @__PURE__ */ jsx2("path", { d: "m6 6 12 12M18 6 6 18" });
    case "check":
      return /* @__PURE__ */ jsx2("path", { d: "m5 12 4.5 4.5L19 7" });
    case "clock":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "12", cy: "12", r: "8.5" }),
        /* @__PURE__ */ jsx2("path", { d: "M12 7v5l3.5 2" })
      ] });
    case "label":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M3 11.5V5a2 2 0 0 1 2-2h6.5l9 9a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0l-9-9Z" }),
        /* @__PURE__ */ jsx2("circle", { cx: "7.5", cy: "7.5", r: "1", fill: "currentColor", stroke: "none" })
      ] });
    case "alert":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "12", cy: "12", r: "8.5" }),
        /* @__PURE__ */ jsx2("path", { d: "M12 7.5v5M12 16.5h.01" })
      ] });
    case "thread":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M7 4.5h10a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5h-5.5L7 20v-4h0a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M8 9h8M8 12h5" })
      ] });
    case "filter":
      return /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("path", { d: "M4 6h16M7 12h10M10 18h4" }) });
    case "bold":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M7 5h6a3.5 3.5 0 0 1 0 7H7V5Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M7 12h7a3.5 3.5 0 0 1 0 7H7v-7Z" })
      ] });
    case "italic":
      return /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("path", { d: "M15 5h-5M14 19H9M14 5l-4 14" }) });
    case "underline":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M7 4v7a5 5 0 0 0 10 0V4" }),
        /* @__PURE__ */ jsx2("path", { d: "M5 20h14" })
      ] });
    case "list":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M9 6h11M9 12h11M9 18h11" }),
        /* @__PURE__ */ jsx2("circle", { cx: "4.5", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx2("circle", { cx: "4.5", cy: "12", r: "1", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ jsx2("circle", { cx: "4.5", cy: "18", r: "1", fill: "currentColor", stroke: "none" })
      ] });
    case "list-ordered":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M10 6h10M10 12h10M10 18h10" }),
        /* @__PURE__ */ jsx2("path", { d: "M4 5.5 5 5v3M3.5 11.5c0-1 2-1 2 0 0 .8-2 1.2-2 2.5h2.2M3.5 17.5c.8-.8 2-.4 2 .5s-1 1-2 1c1 0 2 .2 2 1.2" })
      ] });
    case "quote":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M5 7h5v5H6a1 1 0 0 1-1-1V7ZM14 7h5v5h-4a1 1 0 0 1-1-1V7Z" }),
        /* @__PURE__ */ jsx2("path", { d: "M5 12c0 3-1 5-2 6M14 12c0 3-1 5-2 6" })
      ] });
    case "link":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" }),
        /* @__PURE__ */ jsx2("path", { d: "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" })
      ] });
    case "clear-format":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M5 5l14 14M9 5h9M14 5l-2.5 9" }),
        /* @__PURE__ */ jsx2("path", { d: "M7 19h10" })
      ] });
    case "save":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M12 4v11" }),
        /* @__PURE__ */ jsx2("path", { d: "m8 11 4 4 4-4" }),
        /* @__PURE__ */ jsx2("path", { d: "M5 19h14" })
      ] });
    case "sparkles":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("path", { d: "M11 3.5 12.7 8l4.5 1.7-4.5 1.7L11 15.9 9.3 11.4 4.8 9.7 9.3 8 11 3.5Z" }),
        /* @__PURE__ */ jsx2("path", { d: "m18.5 14.5.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" })
      ] });
    case "keyboard":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("rect", { x: "2.5", y: "6", width: "19", height: "12", rx: "2.5" }),
        /* @__PURE__ */ jsx2("path", { d: "M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13h.01M18 13h.01" }),
        /* @__PURE__ */ jsx2("path", { d: "M8.5 15.5h7" })
      ] });
    case "globe":
      return /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("circle", { cx: "12", cy: "12", r: "8.5" }),
        /* @__PURE__ */ jsx2("path", { d: "M3.5 12h17M12 3.5c2.2 2.3 3.4 5.2 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.2-3.4-8.5S9.8 5.8 12 3.5Z" })
      ] });
  }
}
function Icon({ name, size = 16, className = "" }) {
  return /* @__PURE__ */ jsx2(
    "svg",
    {
      className: `mb-icon ${className}`.trim(),
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.6",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      children: glyph(name)
    }
  );
}

// src/components/SegmentedControl.tsx
import { jsx as jsx3 } from "react/jsx-runtime";
function SegmentedControl({
  ariaLabel,
  options,
  value,
  onChange
}) {
  return /* @__PURE__ */ jsx3("div", { className: "mb-segmented", role: "group", "aria-label": ariaLabel, children: options.map((option) => {
    const active = option.value === value;
    return /* @__PURE__ */ jsx3(
      "button",
      {
        type: "button",
        className: `mb-segment ${active ? "is-active" : ""}`.trim(),
        "aria-pressed": active,
        onClick: () => onChange(option.value),
        children: option.label
      },
      option.value
    );
  }) });
}

// src/components/ThemeSwitch.tsx
import { jsx as jsx4 } from "react/jsx-runtime";
function ThemeSwitch({ theme, onToggle, className = "" }) {
  const isLight = theme === "light";
  return /* @__PURE__ */ jsx4(
    "button",
    {
      type: "button",
      className: `mb-theme-switch ${className}`.trim(),
      "data-theme-toggle": true,
      "aria-pressed": isLight,
      "aria-label": isLight ? "Switch to Obsidian dark mode" : "Switch to Alabaster light mode",
      title: isLight ? "Alabaster Light (click for Obsidian Dark)" : "Obsidian Dark (click for Alabaster Light)",
      onClick: onToggle,
      children: /* @__PURE__ */ jsx4("span", { className: "mb-theme-switch__thumb", children: /* @__PURE__ */ jsx4(Icon, { name: isLight ? "sun" : "moon", size: 14 }) })
    }
  );
}

// src/design/tokens.ts
var OBSIDIAN_DARK_TOKENS = {
  bgCanvas: "#080808",
  bgSurface: "#131314",
  bgSurfaceElevated: "#1C1C1C",
  bgSurfaceBrand: "#1C1C1C",
  bgTile: "#1E1E20",
  bgTileHover: "#28282B",
  bgActive: "#2E2E30",
  bgGlass: "rgba(19, 19, 20, 0.82)",
  borderSubtle: "rgba(237, 234, 225, 0.08)",
  borderDefault: "rgba(237, 234, 225, 0.14)",
  borderStrong: "rgba(237, 234, 225, 0.26)",
  textPrimary: "#F5F4EF",
  textSecondary: "#AEACA4",
  textTertiary: "#918F88",
  accentSolid: "#EDEAE1",
  accentSolidHover: "#FFFFFF",
  accentOnSolid: "#121212",
  brandInk: "#F5F4EF",
  successFg: "#6BBF8E",
  successBg: "rgba(107, 191, 142, 0.12)",
  successBorder: "rgba(107, 191, 142, 0.24)",
  warningFg: "#E0B46A",
  warningBg: "rgba(224, 180, 106, 0.12)",
  warningBorder: "rgba(224, 180, 106, 0.26)",
  dangerFg: "#E58079",
  dangerBg: "rgba(229, 128, 121, 0.12)",
  dangerBorder: "rgba(229, 128, 121, 0.24)",
  infoFg: "#8FA8C8",
  infoBg: "rgba(143, 168, 200, 0.12)",
  infoBorder: "rgba(143, 168, 200, 0.24)",
  shadowCard: "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 28px rgba(0, 0, 0, 0.36)",
  shadowTile: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 2px 6px rgba(0, 0, 0, 0.35)",
  shadowDrawer: "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 24px 64px rgba(0, 0, 0, 0.65)",
  focusRing: "0 0 0 2px #080808, 0 0 0 4px #EDEAE1",
  sheenColor: "rgba(245, 244, 239, 0.055)",
  overlay: "rgba(8, 8, 8, 0.62)"
};
var ALABASTER_LIGHT_TOKENS = {
  bgCanvas: "#ECEAE3",
  bgSurface: "#F7F6F2",
  bgSurfaceElevated: "#FFFFFF",
  bgSurfaceBrand: "#F5F4EF",
  bgTile: "#EFECE5",
  bgTileHover: "#E5E2D9",
  bgActive: "#DDDAD0",
  bgGlass: "rgba(247, 246, 242, 0.84)",
  borderSubtle: "rgba(28, 28, 27, 0.09)",
  borderDefault: "rgba(28, 28, 27, 0.16)",
  borderStrong: "rgba(28, 28, 27, 0.28)",
  textPrimary: "#141413",
  textSecondary: "#52504A",
  textTertiary: "#646159",
  accentSolid: "#1C1C1B",
  accentSolidHover: "#2E2E2C",
  accentOnSolid: "#F7F6F2",
  brandInk: "#141413",
  successFg: "#1D663E",
  successBg: "rgba(29, 102, 62, 0.10)",
  successBorder: "rgba(29, 102, 62, 0.22)",
  warningFg: "#855510",
  warningBg: "rgba(133, 85, 16, 0.10)",
  warningBorder: "rgba(133, 85, 16, 0.24)",
  dangerFg: "#A32E27",
  dangerBg: "rgba(163, 46, 39, 0.10)",
  dangerBorder: "rgba(163, 46, 39, 0.22)",
  infoFg: "#2A4F7A",
  infoBg: "rgba(42, 79, 122, 0.10)",
  infoBorder: "rgba(42, 79, 122, 0.22)",
  shadowCard: "inset 0 1px 0 rgba(255, 255, 255, 0.90), 0 4px 16px rgba(28, 28, 27, 0.05)",
  shadowTile: "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 6px rgba(28, 28, 27, 0.06)",
  shadowDrawer: "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 24px 64px rgba(28, 28, 27, 0.18)",
  focusRing: "0 0 0 2px #F7F6F2, 0 0 0 4px #1C1C1B",
  sheenColor: "rgba(255, 255, 255, 0.55)",
  overlay: "rgba(28, 28, 27, 0.30)"
};
var HUSAIN_TYPOGRAPHY = {
  fontDisplay: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
};
var HUSAIN_RADII = {
  bentoOuter: "24px",
  bentoMobile: "20px",
  card: "16px",
  tile: "14px",
  control: "12px",
  badge: "8px",
  pill: "9999px"
};
var HUSAIN_LAYOUT = {
  bentoGap: "14px",
  bentoGapMobile: "12px",
  bentoPad: "24px",
  durFast: "150ms",
  durNormal: "240ms",
  durSlow: "380ms",
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)"
};
function serializeThemeVars(tokens) {
  return [
    `--mb-bg-canvas: ${tokens.bgCanvas};`,
    `--mb-bg-surface: ${tokens.bgSurface};`,
    `--mb-bg-surface-elevated: ${tokens.bgSurfaceElevated};`,
    `--mb-bg-surface-brand: ${tokens.bgSurfaceBrand};`,
    `--mb-bg-tile: ${tokens.bgTile};`,
    `--mb-bg-tile-hover: ${tokens.bgTileHover};`,
    `--mb-bg-active: ${tokens.bgActive};`,
    `--mb-bg-glass: ${tokens.bgGlass};`,
    `--mb-border-subtle: ${tokens.borderSubtle};`,
    `--mb-border-default: ${tokens.borderDefault};`,
    `--mb-border-strong: ${tokens.borderStrong};`,
    `--mb-text-primary: ${tokens.textPrimary};`,
    `--mb-text-secondary: ${tokens.textSecondary};`,
    `--mb-text-tertiary: ${tokens.textTertiary};`,
    `--mb-accent-solid: ${tokens.accentSolid};`,
    `--mb-accent-solid-hover: ${tokens.accentSolidHover};`,
    `--mb-accent-on-solid: ${tokens.accentOnSolid};`,
    `--mb-brand-ink: ${tokens.brandInk};`,
    `--mb-status-success-fg: ${tokens.successFg};`,
    `--mb-status-success-bg: ${tokens.successBg};`,
    `--mb-status-success-border: ${tokens.successBorder};`,
    `--mb-status-warning-fg: ${tokens.warningFg};`,
    `--mb-status-warning-bg: ${tokens.warningBg};`,
    `--mb-status-warning-border: ${tokens.warningBorder};`,
    `--mb-status-danger-fg: ${tokens.dangerFg};`,
    `--mb-status-danger-bg: ${tokens.dangerBg};`,
    `--mb-status-danger-border: ${tokens.dangerBorder};`,
    `--mb-status-info-fg: ${tokens.infoFg};`,
    `--mb-status-info-bg: ${tokens.infoBg};`,
    `--mb-status-info-border: ${tokens.infoBorder};`,
    `--mb-shadow-card: ${tokens.shadowCard};`,
    `--mb-shadow-tile: ${tokens.shadowTile};`,
    `--mb-shadow-drawer: ${tokens.shadowDrawer};`,
    `--mb-focus-ring: ${tokens.focusRing};`,
    `--mb-sheen-color: ${tokens.sheenColor};`,
    `--mb-overlay: ${tokens.overlay};`
  ].join("\n  ");
}
var MAILBOX_STYLESHEET = `
.mb-root {
  ${serializeThemeVars(OBSIDIAN_DARK_TOKENS)}
  --mb-font-display: ${HUSAIN_TYPOGRAPHY.fontDisplay};
  --mb-font-body: ${HUSAIN_TYPOGRAPHY.fontBody};
  --mb-font-mono: ${HUSAIN_TYPOGRAPHY.fontMono};
  --mb-radius-bento: ${HUSAIN_RADII.bentoOuter};
  --mb-radius-mobile: ${HUSAIN_RADII.bentoMobile};
  --mb-radius-card: ${HUSAIN_RADII.card};
  --mb-radius-tile: ${HUSAIN_RADII.tile};
  --mb-radius-control: ${HUSAIN_RADII.control};
  --mb-radius-badge: ${HUSAIN_RADII.badge};
  --mb-radius-pill: ${HUSAIN_RADII.pill};
  --mb-gap: ${HUSAIN_LAYOUT.bentoGap};
  --mb-gap-mobile: ${HUSAIN_LAYOUT.bentoGapMobile};
  --mb-pad: ${HUSAIN_LAYOUT.bentoPad};
  --mb-dur-fast: ${HUSAIN_LAYOUT.durFast};
  --mb-dur-normal: ${HUSAIN_LAYOUT.durNormal};
  --mb-dur-slow: ${HUSAIN_LAYOUT.durSlow};
  --mb-ease-out: ${HUSAIN_LAYOUT.easeOut};
  color-scheme: dark;
  background: var(--mb-bg-canvas);
  color: var(--mb-text-primary);
  font-family: var(--mb-font-body);
  font-size: 14px;
  line-height: 1.5;
  height: 100%;
  min-height: 640px;
  width: 100%;
  position: relative;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.mb-root[data-theme="light"] {
  ${serializeThemeVars(ALABASTER_LIGHT_TOKENS)}
  color-scheme: light;
}

.mb-root *,
.mb-root *::before,
.mb-root *::after {
  box-sizing: border-box;
}

.mb-root button,
.mb-root input,
.mb-root textarea,
.mb-root select {
  font: inherit;
}

.mb-root button {
  -webkit-tap-highlight-color: transparent;
}

.mb-shell {
  display: grid;
  grid-template-columns: 248px 360px minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  gap: var(--mb-gap);
  padding: var(--mb-gap);
  height: 100%;
  min-height: 0;
}

.mb-mobile-brand {
  display: none;
}

.mb-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--mb-bg-surface);
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-bento);
  box-shadow: var(--mb-shadow-card);
  overflow: hidden;
  transition: border-color var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    420px circle at var(--mb-pointer-x, 50%) var(--mb-pointer-y, 0%),
    var(--mb-sheen-color),
    transparent 65%
  );
  transition: opacity var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-card:hover::before {
  opacity: 1;
}

.mb-card > * {
  position: relative;
  z-index: 1;
}

.mb-topbar {
  grid-column: 1 / -1;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 12px 16px 12px 18px;
  min-height: 66px;
}

.mb-title-block {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 168px;
}

.mb-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 23px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: var(--mb-text-primary);
}

.mb-subtitle {
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.015em;
  color: var(--mb-text-tertiary);
}

.mb-search {
  flex: 1 1 240px;
  max-width: 560px;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-tertiary);
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-search:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
}

.mb-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 13px;
}

.mb-search input::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-search kbd {
  flex: 0 0 auto;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: 6px;
  background: var(--mb-bg-surface);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  line-height: 1.4;
}

.mb-topbar-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-icon-button {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-icon-button:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-strong);
  color: var(--mb-text-primary);
}

.mb-icon-button:focus-visible,
.mb-btn:focus-visible,
.mb-folder-row:focus-visible,
.mb-message-row:focus-visible,
.mb-account-card:focus-visible,
.mb-segment:focus-visible,
.mb-theme-switch:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  font-family: var(--mb-font-body);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.mb-btn--primary {
  background: var(--mb-accent-solid);
  color: var(--mb-accent-on-solid);
}

.mb-btn--primary:hover:not(:disabled) {
  background: var(--mb-accent-solid-hover);
}

.mb-btn--secondary {
  background: var(--mb-bg-tile);
  border-color: var(--mb-border-default);
  color: var(--mb-text-primary);
}

.mb-btn--secondary:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-strong);
}

.mb-btn--ghost {
  background: transparent;
  color: var(--mb-text-secondary);
}

.mb-btn--ghost:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-btn--compact {
  height: 32px;
  padding: 0 10px;
  font-size: 12px;
}

.mb-nav {
  padding: 20px;
  gap: 16px;
  overflow-y: auto;
}

.mb-nav-compose {
  width: 100%;
  height: 40px;
}

.mb-brand-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 2px 0 4px;
}

.mb-brand-tile {
  width: 132px;
  height: 132px;
  padding: 16px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-surface-brand);
  box-shadow: var(--mb-shadow-tile);
  color: var(--mb-brand-ink);
}

.mb-brand-glyph {
  display: block;
  width: 80px;
  height: 80px;
  flex: 0 0 auto;
}

.mb-brand-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}

.mb-brand-name {
  font-family: var(--mb-font-display);
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--mb-text-primary);
}

.mb-brand-meta {
  font-family: var(--mb-font-mono);
  font-size: 10px;
  color: var(--mb-text-tertiary);
}

.mb-account-card {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 11px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-tile);
  background: var(--mb-bg-tile);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-account-card:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  font-weight: 600;
}

.mb-account-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.mb-account-name {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-account-meta {
  overflow: hidden;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-account-chevron {
  margin-left: auto;
  color: var(--mb-text-tertiary);
}

.mb-section-label {
  margin: 2px 4px 0;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mb-folder-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  background: transparent;
  color: var(--mb-text-secondary);
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-folder-row:hover {
  background: var(--mb-bg-tile);
  color: var(--mb-text-primary);
}

.mb-folder-row.is-active {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-subtle);
  color: var(--mb-text-primary);
}

.mb-folder-row.is-active .mb-folder-icon {
  color: var(--mb-text-primary);
}

.mb-folder-icon {
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
}

.mb-folder-count {
  margin-left: auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-folder-row.is-active .mb-folder-count {
  color: var(--mb-text-secondary);
}

.mb-nav-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-info-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 10px;
  border: 1px solid var(--mb-status-info-border);
  border-radius: var(--mb-radius-control);
  background: var(--mb-status-info-bg);
  color: var(--mb-status-info-fg);
  font-size: 11px;
  line-height: 1.4;
}

.mb-status-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
}

.mb-status-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-status-success-fg);
}

.mb-status-dot--warning {
  background: var(--mb-status-warning-fg);
}

.mb-status-dot--danger {
  background: var(--mb-status-danger-fg);
}

.mb-account-select {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.mb-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  line-height: 1.45;
}

.mb-banner--info {
  border-color: var(--mb-status-info-border);
  background: var(--mb-status-info-bg);
  color: var(--mb-status-info-fg);
}

.mb-banner--warning {
  border-color: var(--mb-status-warning-border);
  background: var(--mb-status-warning-bg);
  color: var(--mb-status-warning-fg);
}

.mb-banner--danger {
  border-color: var(--mb-status-danger-border);
  background: var(--mb-status-danger-bg);
  color: var(--mb-status-danger-fg);
}

.mb-banner--center {
  align-items: center;
}

.mb-banner__body {
  flex: 1;
  min-width: 0;
  text-align: left;
}

.mb-banner__action {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.mb-banner__button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 650;
  text-decoration: underline;
  cursor: pointer;
}

.mb-empty-state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 20px;
  text-align: center;
}

.mb-empty-state__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-tile);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
}

.mb-empty-state__title {
  margin: 0;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.mb-empty-state__text {
  max-width: 38ch;
  margin: 0;
  color: var(--mb-text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-skeleton {
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  animation: mb-pulse 1.4s ease-in-out infinite;
}

.mb-skeleton--line {
  height: 12px;
}

.mb-skeleton--short {
  width: 42%;
}

.mb-skeleton--medium {
  width: 68%;
}

.mb-skeleton--row {
  height: 76px;
  margin-bottom: 4px;
  border-radius: var(--mb-radius-tile);
}

.mb-skeleton--title {
  height: 26px;
  width: 62%;
  margin-bottom: 18px;
}

.mb-skeleton--reader {
  height: 320px;
  margin-top: 18px;
  border-radius: var(--mb-radius-tile);
}

.mb-message-html {
  max-width: 70ch;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.mb-message-html p,
.mb-message-html div {
  margin: 0 0 14px;
}

.mb-message-html h1,
.mb-message-html h2,
.mb-message-html h3,
.mb-message-html h4,
.mb-message-html h5,
.mb-message-html h6 {
  margin: 20px 0 10px;
  font-family: var(--mb-font-display);
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.mb-message-html a {
  color: var(--mb-text-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.mb-message-html img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 12px 0;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
}

.mb-message-html blockquote {
  margin: 18px 0;
  padding: 13px 15px;
  border-left: 2px solid var(--mb-border-strong);
  border-radius: 0 var(--mb-radius-tile) var(--mb-radius-tile) 0;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-message-html ul,
.mb-message-html ol {
  margin: 0 0 14px;
  padding-left: 22px;
}

.mb-message-html li {
  margin-bottom: 5px;
}

.mb-message-html pre {
  margin: 0 0 14px;
  padding: 12px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  font-family: var(--mb-font-mono);
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
}

.mb-message-html code {
  font-family: var(--mb-font-mono);
  font-size: 0.92em;
}

.mb-message-html table {
  width: 100%;
  margin: 0 0 14px;
  border-collapse: collapse;
  font-size: 12px;
}

.mb-message-html th,
.mb-message-html td {
  padding: 7px 9px;
  border: 1px solid var(--mb-border-subtle);
  text-align: left;
  vertical-align: top;
}

.mb-message-plain {
  max-width: 70ch;
  margin: 0;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-body);
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

@keyframes mb-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.8;
  }
}

.mb-status-meta {
  margin-left: auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-list {
  overflow: hidden;
}

.mb-list-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 18px 12px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-list-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.mb-list-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
  color: var(--mb-text-primary);
}

.mb-list-meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-segmented {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  width: fit-content;
  padding: 3px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
}

.mb-segment {
  padding: 6px 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-segment:hover {
  color: var(--mb-text-primary);
}

.mb-segment.is-active {
  border-color: var(--mb-border-default);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
}

.mb-message-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-height: 0;
  padding: 8px;
  overflow-y: auto;
}

.mb-message-item {
  min-width: 0;
}

.mb-message-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 11px 11px 10px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-tile);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-message-row:hover {
  background: var(--mb-bg-tile);
}

.mb-message-row.is-selected {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-message-top {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.mb-unread-dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-accent-solid);
  opacity: 0;
}

.mb-message-row.is-unread .mb-unread-dot {
  opacity: 1;
}

.mb-message-sender {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-message-row.is-unread .mb-message-sender {
  font-weight: 700;
}

.mb-message-time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-message-subject {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12.5px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-message-row.is-unread .mb-message-subject {
  font-weight: 650;
}

.mb-message-snippet {
  display: -webkit-box;
  overflow: hidden;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.mb-message-tags {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 1px;
}

.mb-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-badge);
  background: var(--mb-bg-tile);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9px;
  line-height: 1.35;
}

.mb-list-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-reader {
  overflow: hidden;
}

.mb-reader-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-reader-spacer {
  flex: 1;
}

.mb-reader-scroll {
  flex: 1;
  min-height: 0;
  padding: 24px 28px 32px;
  overflow-y: auto;
}

.mb-reader-banner {
  padding-top: 16px;
}

.mb-reader-subject {
  margin: 0 0 16px;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 25px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.mb-reader-meta {
  display: flex;
  align-items: center;
  gap: 11px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-reader-avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-display);
  font-size: 12px;
  font-weight: 650;
}

.mb-reader-from {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.mb-reader-name {
  color: var(--mb-text-primary);
  font-size: 13px;
  font-weight: 650;
}

.mb-reader-address {
  overflow: hidden;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-reader-time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
  text-align: right;
}

.mb-reader-body {
  max-width: 70ch;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-size: 14px;
  line-height: 1.7;
}

.mb-reader-body p {
  margin: 0 0 14px;
}

.mb-reader-body .mb-quote {
  margin: 18px 0;
  padding: 13px 15px;
  border-left: 2px solid var(--mb-border-strong);
  border-radius: 0 var(--mb-radius-tile) var(--mb-radius-tile) 0;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-attachments-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-attachments {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
}

.mb-attachment {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 11.5px;
}

.mb-attachment__copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.mb-attachment strong {
  color: var(--mb-text-primary);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.mb-attachment__meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-reader-footnote {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-theme-switch {
  position: relative;
  width: 64px;
  height: 36px;
  flex: 0 0 auto;
  padding: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-tile);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.18);
  cursor: pointer;
  transition: border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-theme-switch:hover {
  border-color: var(--mb-border-strong);
}

.mb-theme-switch__thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-accent-solid);
  color: var(--mb-accent-on-solid);
  transition: transform var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-theme-switch[aria-pressed="true"] .mb-theme-switch__thumb {
  transform: translateX(28px);
}

.mb-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  justify-content: flex-end;
  background: var(--mb-overlay);
  padding: 14px;
}

.mb-sheet {
  display: flex;
  flex-direction: column;
  width: min(640px, 100%);
  height: 100%;
  min-height: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-bento);
  background: var(--mb-bg-surface);
  box-shadow: var(--mb-shadow-drawer);
  overflow: hidden;
}

.mb-sheet-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-sheet-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.mb-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
  min-height: 0;
  padding: 18px 20px;
  overflow-y: auto;
}

.mb-sheet-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px 18px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-label {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-input,
.mb-textarea {
  width: 100%;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-primary);
  font-size: 13px;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-input {
  height: 40px;
  padding: 0 12px;
}

.mb-textarea {
  min-height: 180px;
  padding: 12px;
  line-height: 1.6;
  resize: vertical;
}

.mb-textarea--mono {
  font-family: var(--mb-font-mono);
  font-size: 11.5px;
  line-height: 1.55;
}

.mb-recipient-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  cursor: text;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-recipient-field:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-recipient-field.is-invalid {
  border-color: var(--mb-status-danger-fg);
}

.mb-recipient-input {
  flex: 1 1 140px;
  min-width: 100px;
  height: 26px;
  padding: 0 4px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 13px;
}

.mb-recipient-wrap {
  position: relative;
}

.mb-recipient-suggestions {
  position: absolute;
  z-index: 12;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface-elevated);
  box-shadow: var(--mb-shadow-tile);
}

.mb-recipient-suggestion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-recipient-suggestion:hover,
.mb-recipient-suggestion.is-active {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-recipient-suggestion:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-recipient-suggestion__name {
  overflow: hidden;
  color: var(--mb-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-recipient-suggestion__email {
  overflow: hidden;
  flex: 0 1 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-recipient-input::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 4px 3px 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
  font-size: 11.5px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.mb-chip button {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--mb-radius-pill);
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
}

.mb-chip button:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-check-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.mb-check-row input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--mb-accent-solid);
}

.mb-compose-options {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 16px;
}

.mb-compose-option {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-compose-checks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding-top: 2px;
}

.mb-confirm-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-confirm-title {
  margin: 0;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.mb-confirm-list {
  display: grid;
  gap: 8px;
  margin: 0;
}

.mb-confirm-list > div {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
}

.mb-confirm-list dt {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-confirm-list dd {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.mb-confirm-body {
  max-height: 180px;
  margin: 0;
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.mb-input:focus,
.mb-textarea:focus {
  outline: none;
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-input::placeholder,
.mb-textarea::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-field-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-status-danger-fg);
  font-size: 11px;
}

.mb-compose-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.mb-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mb-search-go,
.mb-search-advanced-toggle {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-search-go:hover,
.mb-search-advanced-toggle:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-search-advanced-toggle.is-active {
  border-color: var(--mb-border-default);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
}

.mb-search-go:focus-visible,
.mb-search-advanced-toggle:focus-visible,
.mb-rich-tool:focus-visible,
.mb-thread-toggle:focus-visible,
.mb-thread-item:focus-visible,
.mb-chip-remove:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-advanced-search {
  flex: 1 0 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  order: 10;
  padding-top: 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-advanced-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.mb-advanced-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mb-select {
  appearance: auto;
  cursor: pointer;
}

.mb-search-summary {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: var(--mb-text-tertiary);
  font-size: 11px;
  line-height: 1.45;
}

.mb-search-summary span {
  overflow-wrap: anywhere;
}

.mb-thread {
  margin-top: 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
  overflow: hidden;
}

.mb-thread-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-thread-toggle:hover {
  background: var(--mb-bg-tile-hover);
}

.mb-thread-toggle__icon {
  display: inline-grid;
  place-items: center;
  color: var(--mb-text-secondary);
}

.mb-chevron {
  color: var(--mb-text-tertiary);
  transition: transform var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-chevron.is-open {
  transform: rotate(180deg);
}

.mb-thread-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 12px 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-thread-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
}

.mb-thread-summary {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.mb-thread-summary strong {
  color: var(--mb-text-primary);
  font-size: 12.5px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.mb-thread-meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-thread-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.mb-thread-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mb-thread-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-thread-item:hover {
  background: var(--mb-bg-surface-elevated);
}

.mb-thread-item.is-current {
  background: var(--mb-bg-surface-elevated);
  border-color: var(--mb-border-default);
}

.mb-thread-item .mb-unread-dot {
  margin-top: 5px;
}

.mb-thread-item.is-unread .mb-unread-dot {
  opacity: 1;
}

.mb-thread-item__copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.mb-thread-item__top {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.mb-thread-item__sender {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 11.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-thread-item.is-unread .mb-thread-item__sender {
  font-weight: 700;
}

.mb-thread-item__time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9px;
}

.mb-thread-item__subject {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-thread-item__snippet {
  display: -webkit-box;
  overflow: hidden;
  color: var(--mb-text-secondary);
  font-size: 11px;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.mb-thread-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
}

.mb-compose-attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-attachment-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
}

.mb-compose-hint {
  color: var(--mb-text-tertiary);
  font-size: 11px;
}

.mb-chip-remove {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--mb-radius-pill);
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
}

.mb-chip-remove:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-rich {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  overflow: hidden;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-rich:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-rich.is-invalid {
  border-color: var(--mb-status-danger-fg);
}

.mb-rich-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-rich-tool {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--mb-text-secondary);
  cursor: pointer;
}

.mb-rich-tool:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-rich-link-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-rich-link-input {
  height: 32px;
  flex: 1;
  min-width: 0;
}

.mb-rich-editor {
  min-height: 180px;
  max-height: 360px;
  padding: 12px;
  overflow-y: auto;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
  outline: none;
  overflow-wrap: anywhere;
}

.mb-rich-editor:empty::before {
  content: attr(data-placeholder);
  color: var(--mb-text-tertiary);
  pointer-events: none;
}

.mb-rich-editor p {
  margin: 0 0 10px;
}

.mb-rich-editor blockquote {
  margin: 10px 0;
  padding: 8px 12px;
  border-left: 2px solid var(--mb-border-strong);
  background: var(--mb-bg-surface);
  color: var(--mb-text-secondary);
}

.mb-rich-editor ul,
.mb-rich-editor ol {
  margin: 0 0 10px;
  padding-left: 20px;
}

.mb-rich-editor a {
  color: var(--mb-text-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.mb-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 18px;
  padding: 14px 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-summary-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-summary-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-summary-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-thread-summary {
  margin-top: 0;
  background: var(--mb-bg-surface);
}

.mb-summary-pending {
  margin: 0;
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-summary-tldr {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-summary-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-summary-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding-left: 18px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-summary-list li::marker {
  color: var(--mb-text-tertiary);
}

.mb-summary-dates {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mb-summary-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-summary-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-ai-reply {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-ai-reply-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-reply-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-ai-reply-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-ai-reply-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.mb-ai-reply-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-ai-improve {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
}

.mb-ai-improve-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-improve-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.mb-ai-improve-tone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mb-ai-tone-select {
  width: auto;
  min-width: 118px;
  height: 32px;
  padding: 0 8px;
  font-size: 12px;
}

.mb-icon-button.is-active {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-organize {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 46vh;
  padding: 14px 16px;
  overflow-y: auto;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-organize-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-organize-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-organize-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-organize-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.mb-organize-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mb-organize-row .mb-input {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-organize-labels {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-label-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
}

.mb-label-option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.mb-label-option input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--mb-accent-solid);
  cursor: pointer;
}

.mb-shortcuts {
  width: min(480px, 100%);
  height: auto;
  max-height: 100%;
}

.mb-shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}

.mb-shortcut-row {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}

.mb-shortcut-row dt {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.mb-shortcut-row kbd {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-default);
  border-radius: 6px;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-shortcut-row dd {
  margin: 0;
  color: var(--mb-text-secondary);
  font-size: 12px;
}

.mb-ai-search-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-search-row .mb-input {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-list-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mb-digest {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 42vh;
  padding: 12px 14px;
  overflow-y: auto;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-tile);
}

.mb-digest-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.mb-translate,
.mb-quick-replies {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-translate-head,
.mb-quick-replies-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-translate-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-translate-row .mb-select {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-translate-result {
  padding: 10px 12px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
}

.mb-translate-result p {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.mb-quick-reply-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-quick-reply {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-quick-reply:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-quick-reply:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-ai-compose-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-ai-compose-row .mb-input {
  height: 36px;
}

.mb-ai-compose-row input.mb-input {
  flex: 1 1 220px;
  min-width: 0;
}

.mb-ai-compose-row .mb-select {
  width: auto;
}

.mb-subject-field {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.mb-subject-field .mb-field {
  flex: 1;
  min-width: 0;
}

.mb-subject-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mb-subject-suggestions .mb-quick-reply {
  width: auto;
  flex: 0 1 auto;
}

@media (max-width: 1180px) {
  .mb-shell {
    grid-template-columns: 220px 322px minmax(0, 1fr);
  }

  .mb-reader-scroll {
    padding: 20px;
  }
}

@media (max-width: 1024px) {
  .mb-shell {
    grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
  }

  .mb-mobile-brand {
    display: flex;
    grid-column: 1 / -1;
    align-items: center;
    gap: 14px;
    padding: 2px 2px 0;
  }

  .mb-mobile-brand .mb-brand-tile {
    width: 120px;
    height: 120px;
    padding: 16px;
  }

  .mb-mobile-brand .mb-brand-glyph {
    width: 72px;
    height: 72px;
  }

  .mb-mobile-brand .mb-brand-label {
    align-items: flex-start;
    text-align: left;
  }

  .mb-topbar {
    grid-column: 1 / -1;
  }

  .mb-title-block {
    display: none;
  }

  .mb-nav {
    display: none;
  }

  .mb-search {
    max-width: none;
    margin-left: 0;
  }

  .mb-advanced-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .mb-root {
    height: auto;
    min-height: 100%;
    overflow: visible;
  }

  .mb-shell {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto auto;
    height: auto;
    gap: var(--mb-gap-mobile);
    padding: var(--mb-gap-mobile);
  }

  .mb-topbar {
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 14px;
    border-radius: var(--mb-radius-mobile);
  }

  .mb-search {
    order: 3;
    flex-basis: 100%;
    max-width: none;
  }

  .mb-search kbd {
    display: none;
  }

  .mb-advanced-search {
    order: 4;
    flex-basis: 100%;
  }

  .mb-advanced-grid {
    grid-template-columns: 1fr;
  }

  .mb-thread-head {
    flex-direction: column;
  }

  .mb-ai-reply-controls {
    grid-template-columns: 1fr;
  }

  .mb-organize-grid {
    grid-template-columns: 1fr;
  }

  .mb-ai-compose-row {
    flex-direction: column;
    align-items: stretch;
  }

  .mb-ai-compose-row input.mb-input {
    flex: 0 0 auto;
    width: 100%;
    height: 36px;
  }

  .mb-ai-compose-row .mb-select,
  .mb-ai-compose-row .mb-btn {
    width: 100%;
  }

  .mb-subject-field {
    flex-direction: column;
    align-items: stretch;
  }

  .mb-topbar-actions {
    margin-left: auto;
  }

  .mb-card {
    border-radius: var(--mb-radius-mobile);
  }

  .mb-list {
    max-height: none;
  }

  .mb-message-list {
    overflow-y: visible;
  }

  .mb-reader {
    min-height: 480px;
  }

  .mb-reader-scroll {
    padding: 18px;
  }

  .mb-reader-subject {
    font-size: 21px;
  }

  .mb-reader-toolbar {
    padding: 10px 12px;
    overflow-x: auto;
  }

  .mb-reader-toolbar .mb-btn-label {
    display: none;
  }

  .mb-reader-toolbar .mb-btn {
    padding: 0 9px;
  }

  .mb-overlay {
    position: fixed;
    inset: 0;
    padding: 0;
  }

  .mb-sheet {
    width: 100%;
    height: 100%;
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mb-root *,
  .mb-root *::before,
  .mb-root *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

// src/state/theme.ts
import { useSyncExternalStore as useSyncExternalStore2 } from "react";
var THEME_STORAGE_KEY = "husain-theme";
var THEME_CHANGE_EVENT = "husain:themechange";
function safeStorage() {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
  }
  return null;
}
function readStoredTheme() {
  const storage = safeStorage();
  if (storage) {
    try {
      const saved = storage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
    }
  }
  try {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      const attr = root?.getAttribute?.("data-theme");
      if (attr === "dark" || attr === "light") return attr;
      if (root?.classList?.contains("dark")) return "dark";
    }
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    }
  } catch {
  }
  return "dark";
}
var currentTheme = readStoredTheme();
var listeners2 = /* @__PURE__ */ new Set();
function emit2() {
  for (const listener of Array.from(listeners2)) listener();
}
function getTheme() {
  return currentTheme;
}
function subscribeTheme(listener) {
  listeners2.add(listener);
  return () => listeners2.delete(listener);
}
function setTheme(next) {
  currentTheme = next;
  const storage = safeStorage();
  if (storage) {
    try {
      storage.setItem(THEME_STORAGE_KEY, next);
    } catch {
    }
  }
  try {
    const target = typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : null;
    const EventCtor = globalThis.CustomEvent;
    if (target && typeof target.dispatchEvent === "function" && EventCtor) {
      target.dispatchEvent(new EventCtor(THEME_CHANGE_EVENT, { detail: { theme: next } }));
    }
  } catch {
  }
  emit2();
}
function toggleTheme() {
  const next = currentTheme === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}
function useHusainTheme() {
  return useSyncExternalStore2(subscribeTheme, getTheme, getTheme);
}

// src/views/ComposeSheet.tsx
import { useEffect as useEffect3, useId as useId2, useRef as useRef3, useState as useState2 } from "react";

// src/api/client.ts
var MailboxApiError = class extends Error {
  code;
  status;
  constructor(code, message, status) {
    super(message);
    this.name = "MailboxApiError";
    this.code = code;
    this.status = status;
  }
};
function toMailboxError(error) {
  if (error instanceof MailboxApiError) return error;
  const source = error ?? {};
  let code = source.error?.code ?? source.code;
  let message = source.error?.message ?? source.message ?? source.detail ?? "Mailbox request failed";
  const status = typeof source.status === "number" ? source.status : void 0;
  if (typeof message === "string") {
    const trimmed = message.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.error?.message) message = parsed.error.message;
        if (parsed.error?.code) code = parsed.error.code;
      } catch {
      }
    }
  }
  const lower = message.toLowerCase();
  if (!code && (status === 401 || /reauth|oauth|unauthorized|401/.test(lower))) {
    code = "reauth_required";
  }
  if (!code && (status === 503 || /not connected|unavailable/.test(lower))) {
    code = "mcp_unavailable";
  }
  return new MailboxApiError(code ?? "mailbox_error", message || "Mailbox request failed", status);
}
function query(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === void 0 || value === "") continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.length ? `?${parts.join("&")}` : "";
}
function createMailboxApi(ctx) {
  async function request(path, options) {
    let response;
    try {
      response = await ctx.rest(path, options);
    } catch (error) {
      throw toMailboxError(error);
    }
    const envelope = response;
    if (!envelope || envelope.ok === false) {
      throw toMailboxError(envelope ?? {});
    }
    return envelope;
  }
  return {
    async getAccounts() {
      const response = await request("/accounts");
      return Array.isArray(response.accounts) ? response.accounts : [];
    },
    async getFolders(accountId, refresh = false) {
      const response = await request(
        `/folders${query({ accountId, refresh: refresh ? true : void 0 })}`
      );
      return Array.isArray(response.folders) ? response.folders : [];
    },
    async getContacts(accountId) {
      const response = await request(`/contacts${query({ accountId })}`);
      return Array.isArray(response.contacts) ? response.contacts : [];
    },
    async listMessages(options) {
      const response = await request(
        `/messages${query({
          accountId: options.accountId,
          folderId: options.folderId,
          limit: options.limit ?? 20,
          pageToken: options.pageToken,
          status: options.status
        })}`
      );
      return {
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken: typeof response.nextPageToken === "string" && response.nextPageToken ? response.nextPageToken : null
      };
    },
    async getMessage(accountId, messageId, options) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}${query({
          accountId,
          loadImages: options?.loadImages ? true : void 0
        })}`
      );
      if (!response.message) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no message.");
      }
      return response.message;
    },
    async setReadState(accountId, messageIds, read) {
      await request("/messages/read-state", {
        method: "POST",
        body: { accountId, messageIds, read }
      });
    },
    async archiveMessages(accountId, messageIds, archive) {
      await request("/messages/archive", {
        method: "POST",
        body: { accountId, messageIds, archive }
      });
    },
    async moveToTrash(accountId, messageIds) {
      await request("/messages/trash", {
        method: "POST",
        body: { accountId, messageIds }
      });
    },
    async restoreFromTrash(accountId, messageIds) {
      await request("/messages/restore", {
        method: "POST",
        body: { accountId, messageIds }
      });
    },
    async saveDraft(accountId, payload) {
      const response = await request("/drafts", {
        method: "POST",
        body: { accountId, ...payload }
      });
      return { draftId: response.draftId, result: response.result };
    },
    async sendMail(accountId, payload) {
      const response = await request("/messages/send", {
        method: "POST",
        body: { accountId, ...payload }
      });
      return normalizeSendResult(response, payload.idempotencyKey);
    },
    async replyToMessage(accountId, messageId, payload) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/reply`,
        {
          method: "POST",
          body: { accountId, ...payload }
        }
      );
      return normalizeSendResult(response, payload.idempotencyKey);
    },
    async forwardMessage(accountId, messageId, payload) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/forward`,
        {
          method: "POST",
          body: { accountId, ...payload }
        }
      );
      return normalizeSendResult(response, payload.idempotencyKey);
    },
    async searchMessages(options) {
      const { filters } = options;
      const response = await request(
        `/search${query({
          accountId: options.accountId,
          text: filters.text,
          from: filters.from,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          folderId: filters.folderId,
          status: filters.status,
          hasAttachment: filters.hasAttachment ? true : void 0,
          limit: options.limit ?? 20,
          pageToken: options.pageToken,
          userQuery: options.userQuery
        })}`
      );
      return {
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken: typeof response.nextPageToken === "string" && response.nextPageToken ? response.nextPageToken : null
      };
    },
    async getConversation(accountId, threadId) {
      const response = await request(
        `/conversations/${encodeURIComponent(threadId)}${query({ accountId })}`
      );
      if (!response.info) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no conversation.");
      }
      return {
        threadId: response.threadId ?? threadId,
        info: response.info,
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken: typeof response.nextPageToken === "string" && response.nextPageToken ? response.nextPageToken : null
      };
    },
    async setThreadReadState(accountId, threadIds, read) {
      await request("/threads/read-state", {
        method: "POST",
        body: { accountId, threadIds, read }
      });
    },
    async listAttachments(accountId, messageId) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/attachments${query({ accountId })}`
      );
      return Array.isArray(response.attachments) ? response.attachments : [];
    },
    async saveAttachment(accountId, messageId, attachmentId, path) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(
          attachmentId
        )}/save`,
        {
          method: "POST",
          body: { accountId, path }
        }
      );
      return {
        path: response.path ?? path,
        fileName: response.fileName ?? "attachment",
        size: typeof response.size === "number" ? response.size : 0
      };
    },
    async uploadAttachment(accountId, path) {
      const response = await request("/attachments/upload", {
        method: "POST",
        body: { accountId, path }
      });
      if (!response.attachment) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no uploaded attachment.");
      }
      return response.attachment;
    },
    async summarizeMessage(accountId, messageId) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/summarize`,
        {
          method: "POST",
          body: { accountId }
        }
      );
      if (!response.summary) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no AI summary.");
      }
      return {
        messageId: response.messageId ?? messageId,
        summary: response.summary
      };
    },
    async draftReply(accountId, messageId, options) {
      const body = {
        accountId,
        intent: options.intent,
        tone: options.tone,
        length: options.length
      };
      if (options.instruction) body.instruction = options.instruction;
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/reply-draft`,
        { method: "POST", body }
      );
      if (!response.draft) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no reply draft.");
      }
      return {
        messageId: response.messageId ?? messageId,
        draft: response.draft
      };
    },
    async improveDraft(options) {
      const body = {
        text: options.text,
        action: options.action
      };
      if (options.action === "change_tone" && options.tone) body.tone = options.tone;
      const response = await request("/ai/improve-draft", {
        method: "POST",
        body
      });
      if (typeof response.text !== "string") {
        throw new MailboxApiError("invalid_response", "Mailbox returned no improved draft.");
      }
      return {
        text: response.text,
        action: response.action ?? options.action,
        tone: response.tone ?? options.tone ?? "",
        provider: response.provider,
        model: response.model
      };
    },
    async summarizeThread(accountId, threadId) {
      const response = await request(
        `/conversations/${encodeURIComponent(threadId)}/summarize`,
        {
          method: "POST",
          body: { accountId }
        }
      );
      if (!response.summary) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no thread summary.");
      }
      return {
        threadId: response.threadId ?? threadId,
        summary: response.summary
      };
    },
    async getLabels(accountId) {
      const response = await request(`/labels${query({ accountId })}`);
      return Array.isArray(response.labels) ? response.labels : [];
    },
    async createLabel(accountId, name, color) {
      const body = { accountId, name };
      if (color) body.color = color;
      const response = await request("/labels", { method: "POST", body });
      if (!response.label) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no label.");
      }
      return response.label;
    },
    async applyLabels(accountId, messageIds, labelIds, action) {
      await request("/messages/labels", {
        method: "POST",
        body: { accountId, messageIds, labelIds, action }
      });
    },
    async applyFlag(accountId, messageIds, flagId) {
      await request("/messages/flag", {
        method: "POST",
        body: { accountId, messageIds, flagId }
      });
    },
    async moveMessages(accountId, messageIds, folderId) {
      await request("/messages/move", {
        method: "POST",
        body: { accountId, messageIds, folderId }
      });
    },
    async getDraft(accountId, messageId) {
      const response = await request(
        `/drafts/${encodeURIComponent(messageId)}${query({ accountId })}`
      );
      if (!response.draft) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no draft.");
      }
      return response.draft;
    },
    async smartCompose(options) {
      const response = await request("/ai/compose", {
        method: "POST",
        body: { prompt: options.prompt, tone: options.tone, length: options.length }
      });
      if (typeof response.body !== "string" || !response.body.trim()) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no AI draft.");
      }
      return {
        subject: response.subject ?? "",
        body: response.body,
        tone: response.tone ?? options.tone,
        length: response.length ?? options.length,
        provider: response.provider,
        model: response.model
      };
    },
    async suggestSearchFilters(accountId, prompt) {
      const response = await request("/ai/search-filters", {
        method: "POST",
        body: { accountId, prompt }
      });
      if (!response.filters) {
        throw new MailboxApiError("invalid_response", "Mailbox returned no search filters.");
      }
      return {
        filters: response.filters,
        explanation: response.explanation ?? "",
        provider: response.provider,
        model: response.model
      };
    },
    async summarizeInbox(accountId, folderId) {
      const body = { accountId };
      if (folderId) body.folderId = folderId;
      const response = await request("/ai/digest", {
        method: "POST",
        body
      });
      return {
        tldr: response.tldr ?? "",
        highlights: Array.isArray(response.highlights) ? response.highlights : [],
        actionItems: Array.isArray(response.actionItems) ? response.actionItems : [],
        dates: Array.isArray(response.dates) ? response.dates : [],
        provider: response.provider,
        model: response.model
      };
    },
    async translateMessage(accountId, messageId, targetLanguage) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/translate`,
        {
          method: "POST",
          body: { accountId, targetLanguage }
        }
      );
      if (typeof response.text !== "string") {
        throw new MailboxApiError("invalid_response", "Mailbox returned no translation.");
      }
      return {
        messageId: response.messageId ?? messageId,
        text: response.text,
        targetLanguage: response.targetLanguage ?? targetLanguage,
        provider: response.provider,
        model: response.model
      };
    },
    async quickReplies(accountId, messageId) {
      const response = await request(
        `/messages/${encodeURIComponent(messageId)}/quick-replies`,
        {
          method: "POST",
          body: { accountId }
        }
      );
      return {
        messageId: response.messageId ?? messageId,
        replies: Array.isArray(response.replies) ? response.replies : [],
        provider: response.provider,
        model: response.model
      };
    },
    async suggestSubjectLines(text) {
      const response = await request("/ai/subject-lines", {
        method: "POST",
        body: { text }
      });
      return {
        subjects: Array.isArray(response.subjects) ? response.subjects : [],
        provider: response.provider,
        model: response.model
      };
    }
  };
}
function normalizeSendResult(response, fallbackKey) {
  return {
    idempotencyKey: typeof response.idempotencyKey === "string" && response.idempotencyKey ? response.idempotencyKey : fallbackKey ?? "",
    replayed: response.replayed === true,
    result: response.result
  };
}

// src/components/Input.tsx
import { useId } from "react";
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
function FieldShell({ label, htmlFor, error, children }) {
  return /* @__PURE__ */ jsxs3("div", { className: "mb-field", children: [
    /* @__PURE__ */ jsx5("label", { className: "mb-label", htmlFor, children: label }),
    children,
    error ? /* @__PURE__ */ jsxs3("span", { className: "mb-field-error", role: "alert", children: [
      /* @__PURE__ */ jsx5(Icon, { name: "alert", size: 13 }),
      error
    ] }) : null
  ] });
}
function TextInput({ label, error, id, ...rest }) {
  const generated = useId();
  const inputId = id ?? generated;
  return /* @__PURE__ */ jsx5(FieldShell, { label, htmlFor: inputId, error, children: /* @__PURE__ */ jsx5("input", { id: inputId, className: "mb-input", "aria-invalid": Boolean(error), ...rest }) });
}
function TextArea({ label, error, id, ...rest }) {
  const generated = useId();
  const inputId = id ?? generated;
  return /* @__PURE__ */ jsx5(FieldShell, { label, htmlFor: inputId, error, children: /* @__PURE__ */ jsx5("textarea", { id: inputId, className: "mb-textarea", "aria-invalid": Boolean(error), ...rest }) });
}

// src/components/RichTextEditor.tsx
import { useEffect as useEffect2, useRef as useRef2, useState } from "react";
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var ESCAPE_MAP = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] ?? char);
}
function textToHtml(text) {
  const normalized = text.replace(/\r\n?/g, "\n");
  if (!normalized.trim()) return "";
  return normalized.split(/\n{2,}/).map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`).join("");
}
function decodeEntities(text) {
  return text.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&#(\d+);/g, (_match, code) => {
    const value = Number.parseInt(code, 10);
    return Number.isFinite(value) ? String.fromCodePoint(value) : "";
  }).replace(/&#x([0-9a-f]+);/gi, (_match, code) => {
    const value = Number.parseInt(code, 16);
    return Number.isFinite(value) ? String.fromCodePoint(value) : "";
  });
}
function htmlToText(html) {
  if (!html) return "";
  return decodeEntities(
    html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|blockquote|h[1-6])>/gi, "\n").replace(/<li[^>]*>/gi, "\u2022 ").replace(/<[^>]+>/g, "")
  ).replace(/\n{3,}/g, "\n\n").trim();
}
function normalizeUrl(raw) {
  const text = raw.trim();
  if (!text) return "";
  if (/^(https?:|mailto:)/i.test(text)) return text;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return "";
  return `https://${text}`;
}
function RichTextEditor({
  value,
  onChange,
  label = "Message",
  placeholder = "Write your message\u2026",
  error
}) {
  const editorRef = useRef2(null);
  const mountHtmlRef = useRef2(value);
  const lastEmittedRef = useRef2(value);
  const savedRangeRef = useRef2(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  useEffect2(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (value !== lastEmittedRef.current) {
      editor.innerHTML = value;
      lastEmittedRef.current = value;
    }
  }, [value]);
  function saveSelection() {
    if (typeof window === "undefined") return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current?.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }
  function restoreSelection() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    if (typeof window === "undefined") return;
    const selection = window.getSelection();
    if (!selection) return;
    const range = savedRangeRef.current;
    if (range && editor.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
  function emitChange() {
    const html = editorRef.current?.innerHTML ?? "";
    lastEmittedRef.current = html;
    onChange(html);
  }
  function runCommand(command, argument) {
    restoreSelection();
    if (typeof document === "undefined" || typeof document.execCommand !== "function") return;
    document.execCommand(command, false, argument);
    emitChange();
    saveSelection();
  }
  function toggleQuote() {
    restoreSelection();
    if (typeof document === "undefined" || typeof document.execCommand !== "function") return;
    const current = String(document.queryCommandValue("formatBlock") || "").toLowerCase();
    document.execCommand("formatBlock", false, current === "blockquote" ? "p" : "blockquote");
    emitChange();
    saveSelection();
  }
  function clearFormatting() {
    restoreSelection();
    if (typeof document === "undefined" || typeof document.execCommand !== "function") return;
    document.execCommand("removeFormat", false);
    document.execCommand("formatBlock", false, "p");
    emitChange();
    saveSelection();
  }
  function openLink() {
    saveSelection();
    setLinkOpen(true);
  }
  function applyLink() {
    const url = normalizeUrl(linkUrl);
    if (!url) {
      setLinkOpen(false);
      setLinkUrl("");
      return;
    }
    restoreSelection();
    if (typeof document !== "undefined" && typeof document.execCommand === "function") {
      const selection = typeof window !== "undefined" ? window.getSelection() : null;
      const collapsed = !selection || selection.isCollapsed;
      if (collapsed) {
        document.execCommand(
          "insertHTML",
          false,
          `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`
        );
      } else {
        document.execCommand("createLink", false, url);
      }
    }
    emitChange();
    saveSelection();
    setLinkOpen(false);
    setLinkUrl("");
  }
  function handlePaste(event) {
    if (typeof document === "undefined") return;
    const text = event.clipboardData?.getData("text/plain");
    if (typeof text !== "string") return;
    event.preventDefault();
    if (typeof document.execCommand === "function") {
      document.execCommand("insertText", false, text);
      emitChange();
    }
  }
  const tools = [
    { label: "Bold", icon: "bold", run: () => runCommand("bold") },
    { label: "Italic", icon: "italic", run: () => runCommand("italic") },
    { label: "Underline", icon: "underline", run: () => runCommand("underline") },
    { label: "Bulleted list", icon: "list", run: () => runCommand("insertUnorderedList") },
    { label: "Numbered list", icon: "list-ordered", run: () => runCommand("insertOrderedList") },
    { label: "Quote", icon: "quote", run: toggleQuote },
    { label: "Link", icon: "link", run: openLink },
    { label: "Clear formatting", icon: "clear-format", run: clearFormatting }
  ];
  return /* @__PURE__ */ jsxs4("div", { className: "mb-field", children: [
    /* @__PURE__ */ jsx6("span", { className: "mb-label", children: label }),
    /* @__PURE__ */ jsxs4("div", { className: `mb-rich ${error ? "is-invalid" : ""}`.trim(), children: [
      /* @__PURE__ */ jsx6("div", { className: "mb-rich-toolbar", role: "toolbar", "aria-label": "Text formatting", children: tools.map((tool) => /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          className: "mb-rich-tool",
          "aria-label": tool.label,
          title: tool.label,
          onMouseDown: (event) => event.preventDefault(),
          onClick: tool.run,
          children: /* @__PURE__ */ jsx6(Icon, { name: tool.icon, size: 14 })
        },
        tool.label
      )) }),
      linkOpen ? /* @__PURE__ */ jsxs4("div", { className: "mb-rich-link-row", children: [
        /* @__PURE__ */ jsx6(
          "input",
          {
            className: "mb-input mb-rich-link-input",
            type: "url",
            "aria-label": "Link URL",
            placeholder: "https://example.com",
            value: linkUrl,
            autoFocus: true,
            onChange: (event) => setLinkUrl(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") {
                event.preventDefault();
                setLinkOpen(false);
                setLinkUrl("");
              }
            }
          }
        ),
        /* @__PURE__ */ jsx6("button", { type: "button", className: "mb-btn mb-btn--secondary mb-btn--compact", onClick: applyLink, children: "Apply link" }),
        /* @__PURE__ */ jsx6(
          "button",
          {
            type: "button",
            className: "mb-btn mb-btn--ghost mb-btn--compact",
            onClick: () => {
              setLinkOpen(false);
              setLinkUrl("");
            },
            children: "Cancel"
          }
        )
      ] }) : null,
      /* @__PURE__ */ jsx6(
        "div",
        {
          ref: editorRef,
          className: "mb-rich-editor",
          contentEditable: true,
          suppressContentEditableWarning: true,
          role: "textbox",
          "aria-multiline": "true",
          "aria-label": label,
          "aria-invalid": Boolean(error),
          "data-placeholder": placeholder,
          dangerouslySetInnerHTML: { __html: mountHtmlRef.current },
          onInput: () => {
            emitChange();
            saveSelection();
          },
          onKeyUp: saveSelection,
          onMouseUp: saveSelection,
          onPaste: handlePaste
        }
      )
    ] }),
    error ? /* @__PURE__ */ jsxs4("span", { className: "mb-field-error", role: "alert", children: [
      /* @__PURE__ */ jsx6(Icon, { name: "alert", size: 13 }),
      error
    ] }) : null
  ] });
}

// src/views/ComposeSheet.tsx
import { Fragment as Fragment2, jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function normalizeEmail(raw) {
  const text = raw.trim();
  const match = text.match(/<([^<>@\s]+@[^<>@\s]+)>/);
  return (match ? match[1] : text).trim();
}
function isValidEmail(value) {
  return EMAIL_RE.test(value);
}
function generateIdempotencyKey() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `mailbox-${crypto.randomUUID()}`;
    }
  } catch {
  }
  return `mailbox-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "Z";
}
function formatBytes(size) {
  if (!size || size < 0) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
function initialSubject(mode, source) {
  if (!source) return "";
  const base = source.subject || "";
  if (!base) return "";
  if (mode === "reply") return /^re:/i.test(base) ? base : `Re: ${base}`;
  if (mode === "forward") return /^(fwd|fw):/i.test(base) ? base : `Fwd: ${base}`;
  return "";
}
function parseDraft(raw) {
  const items = raw.split(/[,;]/).map((item) => item.trim()).filter(Boolean);
  const emails = [];
  for (const item of items) {
    const email = normalizeEmail(item);
    if (!isValidEmail(email)) return { emails: [], invalid: item };
    emails.push(email);
  }
  return { emails };
}
function filterContactSuggestions(contacts, query2, exclude) {
  const needle = query2.trim().toLowerCase();
  if (!needle) return [];
  const excluded = new Set(exclude.map((email) => email.trim().toLowerCase()));
  const seen = /* @__PURE__ */ new Set();
  const matches = [];
  for (const contact of contacts) {
    const email = String(contact.email || "").trim();
    const lowered = email.toLowerCase();
    if (!email || !lowered.includes("@") || excluded.has(lowered) || seen.has(lowered)) {
      continue;
    }
    const name = String(contact.name || "").trim();
    if (!name.toLowerCase().includes(needle) && !lowered.includes(needle)) continue;
    seen.add(lowered);
    matches.push({ name: name || email, email });
    if (matches.length >= 6) break;
  }
  return matches;
}
function RecipientField({
  label,
  recipients,
  draft,
  onDraftChange,
  onCommit,
  onRemove,
  error,
  placeholder,
  autoFocus,
  action,
  suggestions = [],
  onPick
}) {
  const inputRef = useRef3(null);
  const inputId = useId2();
  const listId = useId2();
  const [focused, setFocused] = useState2(false);
  const [activeIndex, setActiveIndex] = useState2(-1);
  const matches = filterContactSuggestions(suggestions, draft, recipients);
  const showSuggestions = focused && matches.length > 0;
  const activeContact = activeIndex >= 0 && activeIndex < matches.length ? matches[activeIndex] : null;
  useEffect3(() => {
    setActiveIndex(-1);
  }, [draft]);
  function handleKeyDown(event) {
    if (event.key === "Escape" && showSuggestions) {
      event.preventDefault();
      event.stopPropagation();
      setFocused(false);
      setActiveIndex(-1);
      return;
    }
    if (showSuggestions && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setActiveIndex((current) => {
        if (event.key === "ArrowDown") return current < matches.length - 1 ? current + 1 : 0;
        return current > 0 ? current - 1 : matches.length - 1;
      });
      return;
    }
    if (event.key === "Enter" || event.key === "," || event.key === ";") {
      if (event.key === "Enter" && showSuggestions && activeContact && onPick) {
        event.preventDefault();
        onPick(activeContact.email);
        setActiveIndex(-1);
        return;
      }
      if (draft.trim()) {
        event.preventDefault();
        onCommit();
      } else if (event.key === "Enter") {
        event.preventDefault();
      }
      return;
    }
    if (event.key === "Backspace" && !draft && recipients.length) {
      onRemove(recipients[recipients.length - 1]);
    }
  }
  return /* @__PURE__ */ jsxs5("div", { className: "mb-field", children: [
    /* @__PURE__ */ jsxs5("div", { className: "mb-compose-row", children: [
      /* @__PURE__ */ jsx7("label", { className: "mb-label", htmlFor: inputId, children: label }),
      /* @__PURE__ */ jsx7("div", { className: "mb-reader-spacer" }),
      action
    ] }),
    /* @__PURE__ */ jsxs5("div", { className: "mb-recipient-wrap", children: [
      /* @__PURE__ */ jsxs5(
        "div",
        {
          className: `mb-recipient-field ${error ? "is-invalid" : ""}`.trim(),
          onClick: () => inputRef.current?.focus(),
          children: [
            recipients.map((email) => /* @__PURE__ */ jsxs5("span", { className: "mb-chip", children: [
              email,
              /* @__PURE__ */ jsx7(
                "button",
                {
                  type: "button",
                  "aria-label": `Remove ${email}`,
                  onClick: (event) => {
                    event.stopPropagation();
                    onRemove(email);
                  },
                  children: /* @__PURE__ */ jsx7(Icon, { name: "close", size: 10 })
                }
              )
            ] }, email)),
            /* @__PURE__ */ jsx7(
              "input",
              {
                ref: inputRef,
                id: inputId,
                className: "mb-recipient-input",
                "aria-label": label,
                value: draft,
                placeholder: recipients.length ? "" : placeholder,
                autoFocus,
                role: "combobox",
                "aria-haspopup": "listbox",
                "aria-autocomplete": "list",
                "aria-expanded": showSuggestions,
                "aria-controls": showSuggestions ? listId : void 0,
                "aria-activedescendant": showSuggestions && activeContact ? `${listId}-${activeIndex}` : void 0,
                onChange: (event) => onDraftChange(event.target.value),
                onKeyDown: handleKeyDown,
                onFocus: () => setFocused(true),
                onBlur: () => {
                  setFocused(false);
                  setActiveIndex(-1);
                  if (draft.trim()) onCommit();
                }
              }
            )
          ]
        }
      ),
      showSuggestions ? /* @__PURE__ */ jsx7(
        "div",
        {
          className: "mb-recipient-suggestions",
          id: listId,
          role: "listbox",
          "aria-label": `${label} suggestions`,
          children: matches.map((contact, index) => /* @__PURE__ */ jsxs5(
            "button",
            {
              type: "button",
              role: "option",
              "aria-selected": index === activeIndex,
              id: `${listId}-${index}`,
              className: `mb-recipient-suggestion ${index === activeIndex ? "is-active" : ""}`.trim(),
              onMouseDown: (event) => event.preventDefault(),
              onMouseEnter: () => setActiveIndex(index),
              onClick: () => {
                onPick?.(contact.email);
                setActiveIndex(-1);
              },
              children: [
                /* @__PURE__ */ jsx7("span", { className: "mb-recipient-suggestion__name", children: contact.name }),
                /* @__PURE__ */ jsx7("span", { className: "mb-recipient-suggestion__email", children: contact.email })
              ]
            },
            contact.email.toLowerCase()
          ))
        }
      ) : null
    ] }),
    error ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
      /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
      error
    ] }) : null
  ] });
}
function ComposeSheet({
  account,
  contacts,
  mode = "new",
  sourceMessage = null,
  draft = null,
  initialBody = null,
  onClose,
  onSaveDraft,
  onSend,
  onReply,
  onForward,
  onUploadAttachment,
  onDraftReply,
  onImproveDraft,
  onSmartCompose,
  onSuggestSubjects
}) {
  const [to, setTo] = useState2(() => {
    if (mode === "reply" && sourceMessage?.senderEmail) return [sourceMessage.senderEmail];
    if (mode === "draft" && draft) return [...draft.to];
    return [];
  });
  const [cc, setCc] = useState2(() => mode === "draft" && draft ? [...draft.cc] : []);
  const [bcc, setBcc] = useState2(() => mode === "draft" && draft ? [...draft.bcc] : []);
  const [drafts, setDrafts] = useState2({ to: "", cc: "", bcc: "" });
  const [showCc, setShowCc] = useState2(
    () => Boolean(mode === "draft" && draft && (draft.cc.length || draft.bcc.length))
  );
  const [subject, setSubject] = useState2(
    () => mode === "draft" && draft ? draft.subject : initialSubject(mode, sourceMessage)
  );
  const [body, setBody] = useState2(() => mode === "draft" && draft ? draft.content : initialBody ?? "");
  const [contentType, setContentType] = useState2(
    () => mode === "draft" && draft ? draft.contentType : "plaintext"
  );
  const [attachments, setAttachments] = useState2([]);
  const [draftAttachments, setDraftAttachments] = useState2(
    () => mode === "draft" && draft ? [...draft.attachments] : []
  );
  const [uploading, setUploading] = useState2(false);
  const [uploadError, setUploadError] = useState2(null);
  const [aiIntent, setAiIntent] = useState2("agree");
  const [aiTone, setAiTone] = useState2("professional");
  const [aiLength, setAiLength] = useState2("standard");
  const [aiInstruction, setAiInstruction] = useState2("");
  const [aiBusy, setAiBusy] = useState2(false);
  const [aiError, setAiError] = useState2(null);
  const [aiModel, setAiModel] = useState2(null);
  const [improveTone, setImproveTone] = useState2("professional");
  const [improveBusy, setImproveBusy] = useState2(false);
  const [improveError, setImproveError] = useState2(null);
  const [improveModel, setImproveModel] = useState2(null);
  const [composePrompt, setComposePrompt] = useState2("");
  const [composeTone, setComposeTone] = useState2("professional");
  const [composeLength, setComposeLength] = useState2("standard");
  const [composeBusy, setComposeBusy] = useState2(false);
  const [composeError, setComposeError] = useState2(null);
  const [composeModel, setComposeModel] = useState2(null);
  const [subjectSuggestions, setSubjectSuggestions] = useState2(null);
  const [subjectBusy, setSubjectBusy] = useState2(false);
  const [subjectError, setSubjectError] = useState2(null);
  const [includeSignature, setIncludeSignature] = useState2(() => mode !== "draft");
  const [includeOriginalContent, setIncludeOriginalContent] = useState2(true);
  const [draftId, setDraftId] = useState2(
    () => mode === "draft" && draft ? draft.draftId : void 0
  );
  const [idempotencyKey, setIdempotencyKey] = useState2(() => generateIdempotencyKey());
  const [errors, setErrors] = useState2({});
  const [error, setError] = useState2(null);
  const [status, setStatus] = useState2(null);
  const [confirming, setConfirming] = useState2(false);
  const [confirmedRecipients, setConfirmedRecipients] = useState2(null);
  const [busy, setBusy] = useState2(null);
  const dialogRef = useRef3(null);
  useEffect3(() => {
    if (typeof document === "undefined") return;
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    if (dialog) {
      const preferred = mode === "reply" ? dialog.querySelector("textarea.mb-textarea") : dialog.querySelector(".mb-recipient-input");
      const fallback = dialog.querySelector(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      (preferred ?? fallback)?.focus();
    }
    return () => {
      if (previous && typeof previous.focus === "function") {
        if (!("isConnected" in previous) || previous.isConnected) previous.focus();
      }
    };
  }, [mode]);
  useEffect3(() => {
    if (!confirming || typeof document === "undefined") return;
    const back = dialogRef.current?.querySelector("[data-confirm-back]");
    back?.focus();
  }, [confirming]);
  function handleDialogKeyDown(event) {
    if (event.key !== "Tab" || typeof document === "undefined") return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null || element === document.activeElement);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  const contentSignature = JSON.stringify([
    to,
    cc,
    bcc,
    subject,
    body,
    contentType,
    includeSignature,
    includeOriginalContent,
    attachments.map((attachment) => attachment.reference),
    draftAttachments.map((attachment) => attachment.id)
  ]);
  useEffect3(() => {
    setIdempotencyKey(generateIdempotencyKey());
    setStatus(null);
  }, [contentSignature]);
  useEffect3(() => {
    if (typeof window === "undefined") return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && busy !== "send") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);
  function updateRecipients(key, value) {
    if (key === "to") setTo(value);
    else if (key === "cc") setCc(value);
    else setBcc(value);
  }
  function addRecipients(key, raw) {
    const parsed = parseDraft(raw);
    if (parsed.invalid) {
      setErrors((current2) => ({
        ...current2,
        [key]: `Invalid email address: ${parsed.invalid}`
      }));
      return false;
    }
    const current = key === "to" ? to : key === "cc" ? cc : bcc;
    const seen = new Set(current.map((email) => email.toLowerCase()));
    const next = [...current];
    for (const email of parsed.emails) {
      const lowered = email.toLowerCase();
      if (seen.has(lowered)) continue;
      seen.add(lowered);
      next.push(email);
    }
    updateRecipients(key, next);
    setDrafts((currentDrafts) => ({ ...currentDrafts, [key]: "" }));
    setErrors((currentErrors) => ({ ...currentErrors, [key]: void 0 }));
    return true;
  }
  function removeRecipient(key, email) {
    const current = key === "to" ? to : key === "cc" ? cc : bcc;
    updateRecipients(
      key,
      current.filter((item) => item !== email)
    );
  }
  function prepareRecipients() {
    const next = {
      to: [...to],
      cc: [...cc],
      bcc: [...bcc]
    };
    const nextErrors = {};
    for (const key of ["to", "cc", "bcc"]) {
      const parsed = parseDraft(drafts[key]);
      if (parsed.invalid) {
        nextErrors[key] = `Invalid email address: ${parsed.invalid}`;
        continue;
      }
      const seen = new Set(next[key].map((email) => email.toLowerCase()));
      for (const email of parsed.emails) {
        const lowered = email.toLowerCase();
        if (seen.has(lowered)) continue;
        seen.add(lowered);
        next[key].push(email);
      }
    }
    if (Object.keys(nextErrors).length) {
      setErrors((current) => ({ ...current, ...nextErrors }));
      return { ok: false, recipients: next };
    }
    setTo(next.to);
    setCc(next.cc);
    setBcc(next.bcc);
    setDrafts({ to: "", cc: "", bcc: "" });
    setErrors((current) => ({ ...current, to: void 0, cc: void 0, bcc: void 0 }));
    return { ok: true, recipients: next };
  }
  function plainBody() {
    return contentType === "html" ? htmlToText(body) : body;
  }
  function validate(recipients) {
    const next = {};
    if (!account?.accountId) next.general = "No Zoho account connected.";
    if (mode === "new" || mode === "draft") {
      if (!recipients.to.length && !recipients.cc.length && !recipients.bcc.length) {
        next.to = "Add at least one recipient.";
      }
      if (!subject.trim()) next.subject = "Add a subject.";
      if (!plainBody().trim()) next.body = "Write a message.";
    } else if (mode === "reply") {
      if (!sourceMessage) next.general = "The source message is no longer available.";
      if (!plainBody().trim()) next.body = "Write a reply.";
    } else if (mode === "forward") {
      if (!sourceMessage) next.general = "The source message is no longer available.";
      if (!recipients.to.length && !recipients.cc.length && !recipients.bcc.length) {
        next.to = "Add at least one recipient.";
      }
    }
    return next;
  }
  function buildPayload(recipients, includeKey) {
    const payload = {
      fromAddress: account?.email ?? "",
      toAddress: recipients.to.join(", "),
      ccAddress: recipients.cc.join(", "),
      bccAddress: recipients.bcc.join(", "),
      subject: subject.trim(),
      content: body,
      contentType,
      includeSignature,
      includeOriginalContent,
      draftId
    };
    if (attachments.length) {
      payload.attachments = attachments.map((attachment) => attachment.reference);
    }
    if (draftAttachments.length && draft?.messageId) {
      payload.attachmentsCopy = draftAttachments.map((attachment) => ({
        messageId: draft.messageId,
        attachmentId: attachment.id
      }));
    }
    if (includeKey) payload.idempotencyKey = idempotencyKey;
    return payload;
  }
  function handleContentTypeChange(next) {
    if (next === contentType) return;
    setBody((current) => next === "html" ? textToHtml(current) : htmlToText(current));
    setContentType(next);
    setErrors((current) => ({ ...current, body: void 0 }));
  }
  async function handleAddAttachment() {
    if (uploading) return;
    setUploadError(null);
    setUploading(true);
    try {
      const uploaded = await onUploadAttachment();
      if (uploaded) {
        setAttachments((current) => [...current, uploaded]);
      }
    } catch (caught) {
      setUploadError(toMailboxError(caught).message);
    } finally {
      setUploading(false);
    }
  }
  function removeAttachment(index) {
    setAttachments((current) => current.filter((_, position) => position !== index));
  }
  async function handleImproveDraft(action) {
    if (improveBusy) return;
    const current = plainBody().trim();
    if (!current) {
      setImproveError("Write a message before using AI improve.");
      return;
    }
    setImproveBusy(true);
    setImproveError(null);
    try {
      const result = await onImproveDraft({
        text: current,
        action,
        tone: action === "change_tone" ? improveTone : void 0
      });
      const text = result.text.trim();
      setBody(contentType === "html" ? textToHtml(text) : text);
      setImproveModel(result.model || null);
      setErrors((currentErrors) => ({ ...currentErrors, body: void 0 }));
    } catch (caught) {
      setImproveError(toMailboxError(caught).message);
    } finally {
      setImproveBusy(false);
    }
  }
  async function handleSmartCompose() {
    const prompt = composePrompt.trim();
    if (!prompt || composeBusy) return;
    setComposeBusy(true);
    setComposeError(null);
    try {
      const result = await onSmartCompose({ prompt, tone: composeTone, length: composeLength });
      const text = result.body.trim();
      if (!subject.trim() && result.subject.trim()) setSubject(result.subject.trim());
      setBody(contentType === "html" ? textToHtml(text) : text);
      setComposeModel(result.model || null);
      setErrors((current) => ({ ...current, subject: void 0, body: void 0 }));
    } catch (caught) {
      setComposeError(toMailboxError(caught).message);
    } finally {
      setComposeBusy(false);
    }
  }
  async function handleSuggestSubjects() {
    const text = plainBody().trim();
    if (!text) {
      setSubjectError("Write a message before suggesting subject lines.");
      return;
    }
    if (subjectBusy) return;
    setSubjectBusy(true);
    setSubjectError(null);
    setSubjectSuggestions(null);
    try {
      const result = await onSuggestSubjects(text);
      setSubjectSuggestions(result.subjects);
    } catch (caught) {
      setSubjectError(toMailboxError(caught).message);
    } finally {
      setSubjectBusy(false);
    }
  }
  async function handleGenerateReply() {
    if (!sourceMessage || aiBusy) return;
    if (aiIntent === "custom" && !aiInstruction.trim()) {
      setAiError("Add an instruction for the custom reply.");
      return;
    }
    setAiBusy(true);
    setAiError(null);
    try {
      const result = await onDraftReply(sourceMessage.id, {
        intent: aiIntent,
        tone: aiTone,
        length: aiLength,
        instruction: aiIntent === "custom" ? aiInstruction.trim() : void 0
      });
      const text = result.draft.text.trim();
      setBody(contentType === "html" ? textToHtml(text) : text);
      setAiModel(result.draft.model || null);
      setErrors((current) => ({ ...current, body: void 0 }));
    } catch (caught) {
      setAiError(toMailboxError(caught).message);
    } finally {
      setAiBusy(false);
    }
  }
  function handleReview() {
    setError(null);
    setStatus(null);
    const prepared = prepareRecipients();
    if (!prepared.ok) return;
    const validationErrors = validate(prepared.recipients);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setConfirmedRecipients(prepared.recipients);
    setConfirming(true);
  }
  async function handleConfirmSend() {
    if (!confirmedRecipients || busy) return;
    setBusy("send");
    setError(null);
    const payload = buildPayload(confirmedRecipients, true);
    try {
      if (mode === "reply" && sourceMessage) {
        await onReply(sourceMessage.id, payload);
      } else if (mode === "forward" && sourceMessage) {
        await onForward(sourceMessage.id, payload);
      } else {
        await onSend(payload);
      }
      onClose();
    } catch (caught) {
      setError(toMailboxError(caught));
      setConfirming(false);
    } finally {
      setBusy(null);
    }
  }
  async function handleSaveDraft() {
    if (busy) return;
    setError(null);
    setStatus(null);
    const prepared = prepareRecipients();
    if (!prepared.ok) return;
    setBusy("draft");
    try {
      const result = await onSaveDraft(buildPayload(prepared.recipients, false));
      if (result.draftId) setDraftId(result.draftId);
      setStatus("Draft saved to Zoho Mail.");
    } catch (caught) {
      setError(toMailboxError(caught));
    } finally {
      setBusy(null);
    }
  }
  const title = mode === "reply" ? "Reply" : mode === "forward" ? "Forward" : mode === "draft" ? "Edit draft" : "New message";
  const badge = mode === "reply" ? "Reply" : mode === "forward" ? "Forward" : mode === "draft" ? "Draft" : "New";
  const canCompose = Boolean(account?.accountId && account?.email);
  const fromName = account?.displayName || "No Zoho account connected";
  const fromEmail = account?.email || "Connect Zoho Mail in Hermes MCP settings";
  return /* @__PURE__ */ jsx7(
    "div",
    {
      className: "mb-overlay",
      role: "presentation",
      onClick: () => {
        if (busy !== "send") onClose();
      },
      children: /* @__PURE__ */ jsxs5(
        "section",
        {
          ref: dialogRef,
          className: "mb-sheet",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "mb-compose-title",
          "aria-describedby": "mb-compose-subtitle",
          onClick: (event) => event.stopPropagation(),
          onKeyDown: handleDialogKeyDown,
          children: [
            /* @__PURE__ */ jsxs5("header", { className: "mb-sheet-header", children: [
              /* @__PURE__ */ jsxs5("div", { children: [
                /* @__PURE__ */ jsx7("h2", { className: "mb-sheet-title", id: "mb-compose-title", children: title }),
                /* @__PURE__ */ jsx7("span", { className: "mb-brand-meta", id: "mb-compose-subtitle", children: "Husain \xB7 Zoho Mail" })
              ] }),
              /* @__PURE__ */ jsx7("span", { className: "mb-tag", children: badge }),
              /* @__PURE__ */ jsx7("div", { className: "mb-reader-spacer" }),
              /* @__PURE__ */ jsx7(
                "button",
                {
                  type: "button",
                  className: "mb-icon-button",
                  "aria-label": "Close compose",
                  title: "Close compose",
                  disabled: busy === "send",
                  onClick: onClose,
                  children: /* @__PURE__ */ jsx7(Icon, { name: "close", size: 16 })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs5("div", { className: "mb-sheet-body", children: [
              error ? /* @__PURE__ */ jsxs5("div", { className: "mb-banner mb-banner--danger", role: "alert", children: [
                /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 14 }),
                /* @__PURE__ */ jsx7("div", { className: "mb-banner__body", children: error.message })
              ] }) : null,
              status ? /* @__PURE__ */ jsxs5("div", { className: "mb-banner mb-banner--info", role: "status", children: [
                /* @__PURE__ */ jsx7(Icon, { name: "check", size: 14 }),
                /* @__PURE__ */ jsx7("div", { className: "mb-banner__body", children: status })
              ] }) : null,
              errors.general ? /* @__PURE__ */ jsxs5("div", { className: "mb-banner mb-banner--warning", role: "alert", children: [
                /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 14 }),
                /* @__PURE__ */ jsx7("div", { className: "mb-banner__body", children: errors.general })
              ] }) : null,
              !canCompose ? /* @__PURE__ */ jsxs5("div", { className: "mb-banner mb-banner--warning", role: "alert", children: [
                /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 14 }),
                /* @__PURE__ */ jsx7("div", { className: "mb-banner__body", children: "No Zoho account is connected. Reconnect Zoho Mail before composing." })
              ] }) : null,
              /* @__PURE__ */ jsxs5("div", { className: "mb-account-card", "aria-label": "Sending account", children: [
                /* @__PURE__ */ jsx7("span", { className: "mb-avatar", children: initials(fromName) }),
                /* @__PURE__ */ jsxs5("span", { className: "mb-account-copy", children: [
                  /* @__PURE__ */ jsx7("span", { className: "mb-account-name", children: fromName }),
                  /* @__PURE__ */ jsxs5("span", { className: "mb-account-meta", children: [
                    "From \xB7 ",
                    fromEmail
                  ] })
                ] })
              ] }),
              mode !== "new" && sourceMessage ? /* @__PURE__ */ jsxs5("div", { className: "mb-info-banner", role: "status", children: [
                /* @__PURE__ */ jsx7(Icon, { name: mode === "reply" ? "reply" : "forward", size: 14 }),
                /* @__PURE__ */ jsx7("span", { children: mode === "reply" ? `Replying to ${sourceMessage.senderName}` : `Forwarding \u201C${sourceMessage.subject}\u201D` })
              ] }) : null,
              confirming && confirmedRecipients ? /* @__PURE__ */ jsxs5("div", { className: "mb-confirm-card", children: [
                /* @__PURE__ */ jsx7("h3", { className: "mb-confirm-title", children: "Review before sending" }),
                /* @__PURE__ */ jsxs5("div", { className: "mb-banner mb-banner--warning", role: "status", children: [
                  /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 14 }),
                  /* @__PURE__ */ jsx7("div", { className: "mb-banner__body", children: "Check the recipients and content. Confirming sends this message through Zoho Mail." })
                ] }),
                /* @__PURE__ */ jsxs5("dl", { className: "mb-confirm-list", children: [
                  /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "From" }),
                    /* @__PURE__ */ jsx7("dd", { children: account?.email || "\u2014" })
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "To" }),
                    /* @__PURE__ */ jsx7("dd", { children: confirmedRecipients.to.join(", ") || "\u2014" })
                  ] }),
                  confirmedRecipients.cc.length ? /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Cc" }),
                    /* @__PURE__ */ jsx7("dd", { children: confirmedRecipients.cc.join(", ") })
                  ] }) : null,
                  confirmedRecipients.bcc.length ? /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Bcc" }),
                    /* @__PURE__ */ jsx7("dd", { children: confirmedRecipients.bcc.join(", ") })
                  ] }) : null,
                  /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Subject" }),
                    /* @__PURE__ */ jsx7("dd", { children: subject || "(No subject)" })
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Format" }),
                    /* @__PURE__ */ jsx7("dd", { children: contentType === "html" ? "HTML" : "Plain text" })
                  ] }),
                  attachments.length || draftAttachments.length ? /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Attachments" }),
                    /* @__PURE__ */ jsx7("dd", { children: [
                      ...draftAttachments.map(
                        (attachment) => `${attachment.name} (${formatBytes(attachment.size)}) \xB7 from draft`
                      ),
                      ...attachments.map(
                        (attachment) => `${attachment.fileName} (${formatBytes(attachment.size)})`
                      )
                    ].join(", ") })
                  ] }) : null,
                  /* @__PURE__ */ jsxs5("div", { children: [
                    /* @__PURE__ */ jsx7("dt", { children: "Signature" }),
                    /* @__PURE__ */ jsx7("dd", { children: includeSignature ? "On" : "Off" })
                  ] })
                ] }),
                /* @__PURE__ */ jsx7("pre", { className: "mb-confirm-body", children: (() => {
                  const preview = plainBody();
                  return preview.length > 600 ? `${preview.slice(0, 600)}
\u2026` : preview;
                })() })
              ] }) : /* @__PURE__ */ jsxs5(Fragment2, { children: [
                /* @__PURE__ */ jsx7(
                  RecipientField,
                  {
                    label: "To",
                    recipients: to,
                    draft: drafts.to,
                    onDraftChange: (value) => setDrafts((current) => ({ ...current, to: value })),
                    onCommit: () => addRecipients("to", drafts.to),
                    onRemove: (email) => removeRecipient("to", email),
                    error: errors.to,
                    placeholder: "name@example.com",
                    suggestions: contacts,
                    onPick: (email) => addRecipients("to", email),
                    autoFocus: mode !== "reply",
                    action: /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "ghost",
                        compact: true,
                        "aria-expanded": showCc,
                        onClick: () => setShowCc((value) => !value),
                        children: "Cc / Bcc"
                      }
                    )
                  }
                ),
                showCc ? /* @__PURE__ */ jsxs5(Fragment2, { children: [
                  /* @__PURE__ */ jsx7(
                    RecipientField,
                    {
                      label: "Cc",
                      recipients: cc,
                      draft: drafts.cc,
                      onDraftChange: (value) => setDrafts((current) => ({ ...current, cc: value })),
                      onCommit: () => addRecipients("cc", drafts.cc),
                      onRemove: (email) => removeRecipient("cc", email),
                      error: errors.cc,
                      placeholder: "cc@example.com",
                      suggestions: contacts,
                      onPick: (email) => addRecipients("cc", email)
                    }
                  ),
                  /* @__PURE__ */ jsx7(
                    RecipientField,
                    {
                      label: "Bcc",
                      recipients: bcc,
                      draft: drafts.bcc,
                      onDraftChange: (value) => setDrafts((current) => ({ ...current, bcc: value })),
                      onCommit: () => addRecipients("bcc", drafts.bcc),
                      onRemove: (email) => removeRecipient("bcc", email),
                      error: errors.bcc,
                      placeholder: "bcc@example.com",
                      suggestions: contacts,
                      onPick: (email) => addRecipients("bcc", email)
                    }
                  )
                ] }) : null,
                /* @__PURE__ */ jsxs5("div", { className: "mb-subject-field", children: [
                  /* @__PURE__ */ jsx7(
                    TextInput,
                    {
                      label: "Subject",
                      placeholder: "Subject",
                      value: subject,
                      error: errors.subject,
                      onChange: (event) => {
                        setSubject(event.target.value);
                        setSubjectSuggestions(null);
                      }
                    }
                  ),
                  /* @__PURE__ */ jsx7(
                    Button,
                    {
                      variant: "secondary",
                      compact: true,
                      icon: /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                      disabled: subjectBusy || !plainBody().trim(),
                      onClick: () => void handleSuggestSubjects(),
                      children: subjectBusy ? "Suggesting\u2026" : "Suggest"
                    }
                  )
                ] }),
                subjectError ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
                  /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
                  subjectError
                ] }) : null,
                subjectSuggestions?.length ? /* @__PURE__ */ jsx7(
                  "div",
                  {
                    className: "mb-subject-suggestions",
                    role: "group",
                    "aria-label": "Suggested subject lines",
                    children: subjectSuggestions.map((suggestion, index) => /* @__PURE__ */ jsx7(
                      "button",
                      {
                        type: "button",
                        className: "mb-quick-reply",
                        onClick: () => {
                          setSubject(suggestion);
                          setSubjectSuggestions(null);
                        },
                        children: suggestion
                      },
                      index
                    ))
                  }
                ) : null,
                /* @__PURE__ */ jsxs5("div", { className: "mb-compose-options", children: [
                  /* @__PURE__ */ jsxs5("div", { className: "mb-compose-option", children: [
                    /* @__PURE__ */ jsx7("span", { className: "mb-label", children: "Body format" }),
                    /* @__PURE__ */ jsx7(
                      SegmentedControl,
                      {
                        ariaLabel: "Body format",
                        options: [
                          { label: "Plain text", value: "plaintext" },
                          { label: "HTML", value: "html" }
                        ],
                        value: contentType,
                        onChange: handleContentTypeChange
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { className: "mb-compose-checks", children: [
                    /* @__PURE__ */ jsxs5("label", { className: "mb-check-row", children: [
                      /* @__PURE__ */ jsx7(
                        "input",
                        {
                          type: "checkbox",
                          checked: includeSignature,
                          onChange: (event) => setIncludeSignature(event.target.checked)
                        }
                      ),
                      "Append Zoho signature"
                    ] }),
                    mode !== "new" ? /* @__PURE__ */ jsxs5("label", { className: "mb-check-row", children: [
                      /* @__PURE__ */ jsx7(
                        "input",
                        {
                          type: "checkbox",
                          checked: includeOriginalContent,
                          onChange: (event) => setIncludeOriginalContent(event.target.checked)
                        }
                      ),
                      "Include original message"
                    ] }) : null
                  ] })
                ] }),
                mode === "new" ? /* @__PURE__ */ jsxs5("section", { className: "mb-ai-reply mb-ai-compose", "aria-label": "AI smart compose", children: [
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-reply-head", children: [
                    /* @__PURE__ */ jsxs5("span", { className: "mb-ai-reply-title", children: [
                      /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                      "AI smart compose"
                    ] }),
                    composeModel ? /* @__PURE__ */ jsx7("span", { className: "mb-tag", children: composeModel }) : null,
                    /* @__PURE__ */ jsx7("span", { className: "mb-reader-spacer" })
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-compose-row", children: [
                    /* @__PURE__ */ jsx7(
                      "input",
                      {
                        className: "mb-input",
                        type: "text",
                        "aria-label": "Describe the email",
                        placeholder: 'Describe the email, e.g. "Ask Avery to confirm the handoff by Friday"',
                        value: composePrompt,
                        onChange: (event) => setComposePrompt(event.target.value),
                        onKeyDown: (event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            void handleSmartCompose();
                          }
                        }
                      }
                    ),
                    /* @__PURE__ */ jsxs5(
                      "select",
                      {
                        className: "mb-input mb-select",
                        "aria-label": "Smart compose tone",
                        value: composeTone,
                        onChange: (event) => setComposeTone(event.target.value),
                        children: [
                          /* @__PURE__ */ jsx7("option", { value: "professional", children: "Professional" }),
                          /* @__PURE__ */ jsx7("option", { value: "friendly", children: "Friendly" }),
                          /* @__PURE__ */ jsx7("option", { value: "direct", children: "Direct" })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxs5(
                      "select",
                      {
                        className: "mb-input mb-select",
                        "aria-label": "Smart compose length",
                        value: composeLength,
                        onChange: (event) => setComposeLength(event.target.value),
                        children: [
                          /* @__PURE__ */ jsx7("option", { value: "short", children: "Short" }),
                          /* @__PURE__ */ jsx7("option", { value: "standard", children: "Standard" }),
                          /* @__PURE__ */ jsx7("option", { value: "detailed", children: "Detailed" })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        icon: /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                        disabled: composeBusy || !composePrompt.trim(),
                        onClick: () => void handleSmartCompose(),
                        children: composeBusy ? "Writing\u2026" : "Generate"
                      }
                    )
                  ] }),
                  composeError ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
                    composeError
                  ] }) : null,
                  /* @__PURE__ */ jsx7("span", { className: "mb-compose-hint", children: "Writes a subject and message you can edit before sending." })
                ] }) : null,
                mode === "reply" && sourceMessage ? /* @__PURE__ */ jsxs5("section", { className: "mb-ai-reply", "aria-label": "AI reply draft", children: [
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-reply-head", children: [
                    /* @__PURE__ */ jsxs5("span", { className: "mb-ai-reply-title", children: [
                      /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                      "AI reply draft"
                    ] }),
                    aiModel ? /* @__PURE__ */ jsx7("span", { className: "mb-tag", children: aiModel }) : null,
                    /* @__PURE__ */ jsx7("span", { className: "mb-reader-spacer" })
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-reply-controls", children: [
                    /* @__PURE__ */ jsxs5("label", { className: "mb-field", children: [
                      /* @__PURE__ */ jsx7("span", { className: "mb-label", children: "Intent" }),
                      /* @__PURE__ */ jsxs5(
                        "select",
                        {
                          className: "mb-input mb-select",
                          "aria-label": "Reply intent",
                          value: aiIntent,
                          onChange: (event) => setAiIntent(event.target.value),
                          children: [
                            /* @__PURE__ */ jsx7("option", { value: "agree", children: "Agree / accept" }),
                            /* @__PURE__ */ jsx7("option", { value: "decline", children: "Decline politely" }),
                            /* @__PURE__ */ jsx7("option", { value: "ask_info", children: "Ask for information" }),
                            /* @__PURE__ */ jsx7("option", { value: "custom", children: "Custom instruction" })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs5("label", { className: "mb-field", children: [
                      /* @__PURE__ */ jsx7("span", { className: "mb-label", children: "Tone" }),
                      /* @__PURE__ */ jsxs5(
                        "select",
                        {
                          className: "mb-input mb-select",
                          "aria-label": "Reply tone",
                          value: aiTone,
                          onChange: (event) => setAiTone(event.target.value),
                          children: [
                            /* @__PURE__ */ jsx7("option", { value: "professional", children: "Professional" }),
                            /* @__PURE__ */ jsx7("option", { value: "friendly", children: "Friendly" }),
                            /* @__PURE__ */ jsx7("option", { value: "direct", children: "Direct" })
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs5("label", { className: "mb-field", children: [
                      /* @__PURE__ */ jsx7("span", { className: "mb-label", children: "Length" }),
                      /* @__PURE__ */ jsxs5(
                        "select",
                        {
                          className: "mb-input mb-select",
                          "aria-label": "Reply length",
                          value: aiLength,
                          onChange: (event) => setAiLength(event.target.value),
                          children: [
                            /* @__PURE__ */ jsx7("option", { value: "short", children: "Short" }),
                            /* @__PURE__ */ jsx7("option", { value: "standard", children: "Standard" }),
                            /* @__PURE__ */ jsx7("option", { value: "detailed", children: "Detailed" })
                          ]
                        }
                      )
                    ] })
                  ] }),
                  aiIntent === "custom" ? /* @__PURE__ */ jsx7(
                    TextInput,
                    {
                      label: "Instruction",
                      placeholder: "e.g. Ask for the invoice by Monday",
                      value: aiInstruction,
                      onChange: (event) => setAiInstruction(event.target.value)
                    }
                  ) : null,
                  aiError ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
                    aiError
                  ] }) : null,
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-reply-actions", children: [
                    /* @__PURE__ */ jsx7("span", { className: "mb-compose-hint", children: plainBody().trim() ? "Generating replaces the current message body." : "Drafts a reply you can edit before sending." }),
                    /* @__PURE__ */ jsx7("div", { className: "mb-reader-spacer" }),
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        icon: /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                        disabled: aiBusy || busy === "send",
                        onClick: () => void handleGenerateReply(),
                        children: aiBusy ? "Drafting\u2026" : "Generate draft"
                      }
                    )
                  ] })
                ] }) : null,
                contentType === "html" ? /* @__PURE__ */ jsx7(
                  RichTextEditor,
                  {
                    value: body,
                    onChange: setBody,
                    placeholder: "Write your message\u2026",
                    error: errors.body
                  }
                ) : /* @__PURE__ */ jsx7(
                  TextArea,
                  {
                    label: "Message",
                    placeholder: "Write your message\u2026",
                    value: body,
                    error: errors.body,
                    className: "mb-textarea",
                    onChange: (event) => setBody(event.target.value)
                  }
                ),
                /* @__PURE__ */ jsxs5("section", { className: "mb-ai-improve", "aria-label": "AI improve draft", children: [
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-improve-head", children: [
                    /* @__PURE__ */ jsxs5("span", { className: "mb-ai-reply-title", children: [
                      /* @__PURE__ */ jsx7(Icon, { name: "sparkles", size: 14 }),
                      "AI improve draft"
                    ] }),
                    improveModel ? /* @__PURE__ */ jsx7("span", { className: "mb-tag", children: improveModel }) : null,
                    /* @__PURE__ */ jsx7("span", { className: "mb-reader-spacer" })
                  ] }),
                  /* @__PURE__ */ jsxs5("div", { className: "mb-ai-improve-actions", children: [
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        disabled: improveBusy || busy === "send" || !plainBody().trim(),
                        onClick: () => void handleImproveDraft("rewrite"),
                        children: "Rewrite"
                      }
                    ),
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        disabled: improveBusy || busy === "send" || !plainBody().trim(),
                        onClick: () => void handleImproveDraft("shorten"),
                        children: "Shorten"
                      }
                    ),
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        disabled: improveBusy || busy === "send" || !plainBody().trim(),
                        onClick: () => void handleImproveDraft("expand"),
                        children: "Expand"
                      }
                    ),
                    /* @__PURE__ */ jsxs5("span", { className: "mb-ai-improve-tone", children: [
                      /* @__PURE__ */ jsxs5(
                        "select",
                        {
                          className: "mb-input mb-select mb-ai-tone-select",
                          "aria-label": "Tone for change tone",
                          value: improveTone,
                          onChange: (event) => setImproveTone(event.target.value),
                          children: [
                            /* @__PURE__ */ jsx7("option", { value: "professional", children: "Professional" }),
                            /* @__PURE__ */ jsx7("option", { value: "friendly", children: "Friendly" }),
                            /* @__PURE__ */ jsx7("option", { value: "direct", children: "Direct" })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsx7(
                        Button,
                        {
                          variant: "secondary",
                          compact: true,
                          disabled: improveBusy || busy === "send" || !plainBody().trim(),
                          onClick: () => void handleImproveDraft("change_tone"),
                          children: "Change tone"
                        }
                      )
                    ] }),
                    improveBusy ? /* @__PURE__ */ jsx7("span", { className: "mb-compose-hint", children: "Improving\u2026" }) : null
                  ] }),
                  improveError ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
                    improveError
                  ] }) : null,
                  /* @__PURE__ */ jsx7("span", { className: "mb-compose-hint", children: "Rewrites the current message body. You can edit it afterwards." })
                ] }),
                /* @__PURE__ */ jsxs5("div", { className: "mb-compose-attachments", children: [
                  /* @__PURE__ */ jsxs5("div", { className: "mb-compose-row", children: [
                    /* @__PURE__ */ jsx7("span", { className: "mb-label", children: "Attachments" }),
                    /* @__PURE__ */ jsx7("div", { className: "mb-reader-spacer" }),
                    /* @__PURE__ */ jsx7(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        icon: /* @__PURE__ */ jsx7(Icon, { name: "attachment", size: 14 }),
                        disabled: uploading || attachments.length >= 10,
                        onClick: () => void handleAddAttachment(),
                        children: uploading ? "Uploading\u2026" : "Attach file"
                      }
                    )
                  ] }),
                  draftAttachments.length ? /* @__PURE__ */ jsx7("ul", { className: "mb-attachment-list", "aria-label": "Attachments from draft", children: draftAttachments.map((attachment, index) => /* @__PURE__ */ jsxs5("li", { className: "mb-attachment", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "attachment", size: 14 }),
                    /* @__PURE__ */ jsxs5("span", { className: "mb-attachment__copy", children: [
                      /* @__PURE__ */ jsx7("strong", { children: attachment.name }),
                      /* @__PURE__ */ jsxs5("span", { className: "mb-attachment__meta", children: [
                        formatBytes(attachment.size),
                        " \xB7 From draft"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsx7(
                      "button",
                      {
                        type: "button",
                        className: "mb-chip-remove",
                        "aria-label": `Remove draft attachment ${attachment.name}`,
                        title: "Remove attachment",
                        disabled: uploading,
                        onClick: () => setDraftAttachments(
                          (current) => current.filter((_, position) => position !== index)
                        ),
                        children: /* @__PURE__ */ jsx7(Icon, { name: "close", size: 11 })
                      }
                    )
                  ] }, `draft-${attachment.id}`)) }) : null,
                  attachments.length ? /* @__PURE__ */ jsx7("ul", { className: "mb-attachment-list", children: attachments.map((attachment, index) => /* @__PURE__ */ jsxs5("li", { className: "mb-attachment", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "attachment", size: 14 }),
                    /* @__PURE__ */ jsxs5("span", { className: "mb-attachment__copy", children: [
                      /* @__PURE__ */ jsx7("strong", { children: attachment.fileName }),
                      /* @__PURE__ */ jsx7("span", { className: "mb-attachment__meta", children: formatBytes(attachment.size) })
                    ] }),
                    /* @__PURE__ */ jsx7(
                      "button",
                      {
                        type: "button",
                        className: "mb-chip-remove",
                        "aria-label": `Remove attachment ${attachment.fileName}`,
                        title: "Remove attachment",
                        disabled: uploading,
                        onClick: () => removeAttachment(index),
                        children: /* @__PURE__ */ jsx7(Icon, { name: "close", size: 11 })
                      }
                    )
                  ] }, `${attachment.fileName}-${index}`)) }) : draftAttachments.length ? null : /* @__PURE__ */ jsx7("span", { className: "mb-compose-hint", children: "Up to 10 MB per file. Executable and script files are blocked." }),
                  uploadError ? /* @__PURE__ */ jsxs5("span", { className: "mb-field-error", role: "alert", children: [
                    /* @__PURE__ */ jsx7(Icon, { name: "alert", size: 13 }),
                    uploadError
                  ] }) : null
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx7("footer", { className: "mb-sheet-footer", children: confirming ? /* @__PURE__ */ jsxs5(Fragment2, { children: [
              /* @__PURE__ */ jsx7(
                Button,
                {
                  variant: "secondary",
                  "data-confirm-back": "true",
                  disabled: busy === "send",
                  onClick: () => {
                    setConfirming(false);
                    setConfirmedRecipients(null);
                  },
                  children: "Back"
                }
              ),
              /* @__PURE__ */ jsx7(
                Button,
                {
                  variant: "primary",
                  icon: /* @__PURE__ */ jsx7(Icon, { name: "send", size: 15 }),
                  disabled: busy === "send" || !canCompose,
                  onClick: () => void handleConfirmSend(),
                  children: busy === "send" ? "Sending\u2026" : "Confirm send"
                }
              )
            ] }) : /* @__PURE__ */ jsxs5(Fragment2, { children: [
              /* @__PURE__ */ jsx7(
                Button,
                {
                  variant: "secondary",
                  icon: /* @__PURE__ */ jsx7(Icon, { name: "draft", size: 15 }),
                  disabled: busy !== null || uploading || aiBusy || improveBusy || composeBusy || !canCompose,
                  onClick: () => void handleSaveDraft(),
                  children: busy === "draft" ? "Saving\u2026" : "Save draft"
                }
              ),
              /* @__PURE__ */ jsx7(
                Button,
                {
                  variant: "primary",
                  icon: /* @__PURE__ */ jsx7(Icon, { name: "send", size: 15 }),
                  disabled: busy !== null || uploading || aiBusy || improveBusy || composeBusy || !canCompose,
                  onClick: handleReview,
                  children: "Review & send"
                }
              )
            ] }) })
          ]
        }
      )
    }
  );
}

// src/views/OrganizePanel.tsx
import { useEffect as useEffect4, useState as useState3 } from "react";
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
function sameMembers(a, b) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((item) => set.has(item));
}
function OrganizePanel({
  messageIds,
  selectedMessage,
  folders,
  currentFolderId,
  labels,
  labelsLoading,
  labelsError,
  actionBusy,
  onClose,
  onMove,
  onApplyFlag,
  onApplyLabels,
  onCreateLabel
}) {
  const singleTarget = messageIds.length === 1 && selectedMessage?.id === messageIds[0];
  const messageIdsKey = messageIds.join(",");
  const labelsKey = (singleTarget ? selectedMessage?.labelIds ?? [] : []).join(",");
  const [folderId, setFolderId] = useState3("");
  const [flagId, setFlagId] = useState3("0");
  const [initialLabels, setInitialLabels] = useState3([]);
  const [selectedLabels, setSelectedLabels] = useState3([]);
  const [newLabelName, setNewLabelName] = useState3("");
  const [creating, setCreating] = useState3(false);
  const [createError, setCreateError] = useState3(null);
  useEffect4(() => {
    const starting = singleTarget ? selectedMessage?.labelIds ?? [] : [];
    setFolderId("");
    setFlagId(singleTarget ? selectedMessage?.flagId || "0" : "0");
    setInitialLabels(starting);
    setSelectedLabels(starting);
    setCreateError(null);
  }, [messageIdsKey, labelsKey, singleTarget, selectedMessage?.id, selectedMessage?.flagId]);
  function toggleLabel(labelId) {
    setSelectedLabels(
      (current) => current.includes(labelId) ? current.filter((id) => id !== labelId) : [...current, labelId]
    );
  }
  async function handleCreateLabel() {
    const name = newLabelName.trim();
    if (!name || creating) return;
    setCreating(true);
    setCreateError(null);
    try {
      const created = await onCreateLabel(name);
      if (created.id) {
        setSelectedLabels(
          (current) => current.includes(created.id) ? current : [...current, created.id]
        );
      }
      setNewLabelName("");
    } catch (caught) {
      setCreateError(toMailboxError(caught).message);
    } finally {
      setCreating(false);
    }
  }
  function handleApplyLabels() {
    const add = selectedLabels.filter((id) => !initialLabels.includes(id));
    const remove = initialLabels.filter((id) => !selectedLabels.includes(id));
    if (!add.length && !remove.length) return;
    onApplyLabels(add, remove);
  }
  const hasLabelChanges = singleTarget ? !sameMembers(selectedLabels, initialLabels) : selectedLabels.length > 0;
  const folderOptions = folders.filter((folder) => folder.id !== currentFolderId);
  return /* @__PURE__ */ jsxs6("section", { className: "mb-organize", "aria-label": "Organize messages", children: [
    /* @__PURE__ */ jsxs6("div", { className: "mb-organize-head", children: [
      /* @__PURE__ */ jsxs6("span", { className: "mb-organize-title", children: [
        /* @__PURE__ */ jsx8(Icon, { name: "label", size: 14 }),
        "Organize"
      ] }),
      /* @__PURE__ */ jsx8("span", { className: "mb-tag", children: messageIds.length === 1 ? "1 message" : `${messageIds.length} messages` }),
      /* @__PURE__ */ jsx8("span", { className: "mb-reader-spacer" }),
      /* @__PURE__ */ jsx8(
        "button",
        {
          type: "button",
          className: "mb-chip-remove",
          "aria-label": "Close organize panel",
          title: "Close",
          onClick: onClose,
          children: /* @__PURE__ */ jsx8(Icon, { name: "close", size: 11 })
        }
      )
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "mb-organize-grid", children: [
      /* @__PURE__ */ jsxs6("div", { className: "mb-field", children: [
        /* @__PURE__ */ jsx8("span", { className: "mb-label", children: "Move to folder" }),
        /* @__PURE__ */ jsxs6("div", { className: "mb-organize-row", children: [
          /* @__PURE__ */ jsxs6(
            "select",
            {
              className: "mb-input mb-select",
              "aria-label": "Move to folder",
              value: folderId,
              onChange: (event) => setFolderId(event.target.value),
              children: [
                /* @__PURE__ */ jsx8("option", { value: "", children: "Choose folder\u2026" }),
                folderOptions.map((folder) => /* @__PURE__ */ jsx8("option", { value: folder.id, children: folder.name }, folder.id))
              ]
            }
          ),
          /* @__PURE__ */ jsx8(
            Button,
            {
              variant: "secondary",
              compact: true,
              disabled: !folderId || Boolean(actionBusy),
              onClick: () => onMove(folderId),
              children: "Move"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs6("div", { className: "mb-field", children: [
        /* @__PURE__ */ jsx8("span", { className: "mb-label", children: "Flag" }),
        /* @__PURE__ */ jsxs6("div", { className: "mb-organize-row", children: [
          /* @__PURE__ */ jsxs6(
            "select",
            {
              className: "mb-input mb-select",
              "aria-label": "Flag",
              value: flagId,
              onChange: (event) => setFlagId(event.target.value),
              children: [
                /* @__PURE__ */ jsx8("option", { value: "0", children: "No flag" }),
                /* @__PURE__ */ jsx8("option", { value: "1", children: "Info" }),
                /* @__PURE__ */ jsx8("option", { value: "2", children: "Important" }),
                /* @__PURE__ */ jsx8("option", { value: "3", children: "Follow-up" })
              ]
            }
          ),
          /* @__PURE__ */ jsx8(
            Button,
            {
              variant: "secondary",
              compact: true,
              disabled: Boolean(actionBusy),
              onClick: () => onApplyFlag(flagId),
              children: "Apply flag"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs6("div", { className: "mb-organize-labels", children: [
      /* @__PURE__ */ jsx8("span", { className: "mb-label", children: "Labels" }),
      labelsLoading ? /* @__PURE__ */ jsx8(
        "div",
        {
          className: "mb-skeleton mb-skeleton--line mb-skeleton--medium",
          "aria-label": "Loading labels",
          "aria-busy": "true"
        }
      ) : labelsError ? /* @__PURE__ */ jsxs6("span", { className: "mb-field-error", role: "alert", children: [
        /* @__PURE__ */ jsx8(Icon, { name: "alert", size: 13 }),
        labelsError.message
      ] }) : labels.length ? /* @__PURE__ */ jsx8("div", { className: "mb-label-list", role: "group", "aria-label": "Labels", children: labels.map((label) => /* @__PURE__ */ jsxs6("label", { className: "mb-label-option", children: [
        /* @__PURE__ */ jsx8(
          "input",
          {
            type: "checkbox",
            checked: selectedLabels.includes(label.id),
            onChange: () => toggleLabel(label.id)
          }
        ),
        /* @__PURE__ */ jsx8("span", { children: label.name })
      ] }, label.id)) }) : /* @__PURE__ */ jsx8("span", { className: "mb-compose-hint", children: "No labels yet. Create one below." }),
      /* @__PURE__ */ jsxs6("div", { className: "mb-organize-row", children: [
        /* @__PURE__ */ jsx8(
          "input",
          {
            className: "mb-input",
            type: "text",
            "aria-label": "New label name",
            placeholder: "New label name",
            value: newLabelName,
            onChange: (event) => setNewLabelName(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleCreateLabel();
              }
            }
          }
        ),
        /* @__PURE__ */ jsx8(
          Button,
          {
            variant: "secondary",
            compact: true,
            disabled: creating || !newLabelName.trim(),
            onClick: () => void handleCreateLabel(),
            children: creating ? "Creating\u2026" : "Create"
          }
        ),
        /* @__PURE__ */ jsx8(
          Button,
          {
            variant: "primary",
            compact: true,
            disabled: Boolean(actionBusy) || !hasLabelChanges,
            onClick: handleApplyLabels,
            children: "Apply labels"
          }
        )
      ] }),
      createError ? /* @__PURE__ */ jsxs6("span", { className: "mb-field-error", role: "alert", children: [
        /* @__PURE__ */ jsx8(Icon, { name: "alert", size: 13 }),
        createError
      ] }) : null
    ] })
  ] });
}

// src/views/useMailbox.ts
import { useCallback, useEffect as useEffect5, useMemo, useRef as useRef4, useState as useState4 } from "react";
var CURRENT_FOLDER_SCOPE = "__current__";
function emptySearchFilters() {
  return {
    text: "",
    from: "",
    dateFrom: "",
    dateTo: "",
    folderId: "",
    status: "",
    hasAttachment: false
  };
}
function buildZohoMessageUrl(account, message) {
  if (!message?.id || !message.folderId) return null;
  const base = (account?.webmailBase || "https://mail.zoho.com").replace(/\/+$/, "");
  return `${base}/zm/#mail/folder/${encodeURIComponent(
    message.folderId
  )}/p/${encodeURIComponent(message.id)}`;
}
function hasActiveSearchFilters(filters) {
  return Boolean(
    filters.text.trim() || filters.from.trim() || filters.dateFrom || filters.dateTo || filters.folderId || filters.status || filters.hasAttachment
  );
}
function toErrorInfo(error) {
  const normalized = toMailboxError(error);
  return { code: normalized.code, message: normalized.message, status: normalized.status };
}
function updateLabelIds(current, add, remove) {
  const next = new Set(current ?? []);
  for (const id of remove) next.delete(id);
  for (const id of add) next.add(id);
  return Array.from(next);
}
function mergeMessages(current, incoming) {
  const seen = new Set(current.map((message) => message.id));
  const merged = [...current];
  for (const message of incoming) {
    if (seen.has(message.id)) continue;
    seen.add(message.id);
    merged.push(message);
  }
  return merged;
}
function useMailbox(ctx) {
  const api = useMemo(() => createMailboxApi(ctx), [ctx]);
  const [accounts, setAccounts] = useState4([]);
  const [selectedAccountId, setSelectedAccountId] = useState4("");
  const [folders, setFolders] = useState4([]);
  const [selectedFolderId, setSelectedFolderId] = useState4("");
  const [messages, setMessages] = useState4([]);
  const [nextPageToken, setNextPageToken] = useState4(null);
  const [selectedMessageId, setSelectedMessageId] = useState4(null);
  const [selectedMessage, setSelectedMessage] = useState4(null);
  const [filter, setFilterState] = useState4("all");
  const [searchFilters, setSearchFiltersState] = useState4(emptySearchFilters);
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState4(false);
  const [searchActive, setSearchActive] = useState4(false);
  const [searchLoading, setSearchLoading] = useState4(false);
  const [searchError, setSearchError] = useState4(null);
  const [conversationOpen, setConversationOpen] = useState4(false);
  const [conversationLoading, setConversationLoading] = useState4(false);
  const [conversationError, setConversationError] = useState4(null);
  const [conversation, setConversation] = useState4(null);
  const [attachments, setAttachments] = useState4([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState4(false);
  const [attachmentsError, setAttachmentsError] = useState4(null);
  const [attachmentBusy, setAttachmentBusy] = useState4(null);
  const [attachmentNotice, setAttachmentNotice] = useState4(null);
  const [summary, setSummary] = useState4(null);
  const [summaryLoading, setSummaryLoading] = useState4(false);
  const [summaryError, setSummaryError] = useState4(null);
  const [threadSummary, setThreadSummary] = useState4(null);
  const [threadSummaryLoading, setThreadSummaryLoading] = useState4(false);
  const [threadSummaryError, setThreadSummaryError] = useState4(null);
  const [bootLoading, setBootLoading] = useState4(true);
  const [messagesLoading, setMessagesLoading] = useState4(false);
  const [loadingMore, setLoadingMore] = useState4(false);
  const [loadingDetail, setLoadingDetail] = useState4(false);
  const [error, setError] = useState4(null);
  const [detailError, setDetailError] = useState4(null);
  const [actionError, setActionError] = useState4(null);
  const [actionBusy, setActionBusy] = useState4(null);
  const [refreshNonce, setRefreshNonce] = useState4(0);
  const [contacts, setContacts] = useState4([]);
  const [labels, setLabels] = useState4([]);
  const [labelsLoading, setLabelsLoading] = useState4(false);
  const [labelsError, setLabelsError] = useState4(null);
  const [organizeOpen, setOrganizeOpen] = useState4(false);
  const [aiSearchLoading, setAiSearchLoading] = useState4(false);
  const [aiSearchError, setAiSearchError] = useState4(null);
  const [searchExplanation, setSearchExplanation] = useState4(null);
  const [digest, setDigest] = useState4(null);
  const [digestLoading, setDigestLoading] = useState4(false);
  const [digestError, setDigestError] = useState4(null);
  const [translateOpen, setTranslateOpen] = useState4(false);
  const [translateLanguage, setTranslateLanguageState] = useState4("English");
  const [translation, setTranslation] = useState4(null);
  const [translationLoading, setTranslationLoading] = useState4(false);
  const [translationError, setTranslationError] = useState4(null);
  const [quickReplies, setQuickReplies] = useState4(null);
  const [quickRepliesLoading, setQuickRepliesLoading] = useState4(false);
  const [quickRepliesError, setQuickRepliesError] = useState4(null);
  const conversationThreadRef = useRef4(null);
  const searchRequestRef = useRef4(0);
  const summaryRequestRef = useRef4(0);
  const threadSummaryRequestRef = useRef4(0);
  const autoReadAttemptedRef = useRef4(/* @__PURE__ */ new Set());
  const statusFilter = filter === "unread" ? "unread" : null;
  useEffect5(() => {
    let cancelled = false;
    setBootLoading(true);
    setError(null);
    setDetailError(null);
    setActionError(null);
    (async () => {
      try {
        const loadedAccounts = await api.getAccounts();
        if (cancelled) return;
        setAccounts(loadedAccounts);
        const primary = loadedAccounts.find((account) => account.isPrimary) ?? loadedAccounts[0];
        const accountId = primary?.accountId ?? "";
        setSelectedAccountId(accountId);
        if (!accountId) {
          setFolders([]);
          setSelectedFolderId("");
          setLabels([]);
          setContacts([]);
          setLabelsLoading(false);
          setBootLoading(false);
          return;
        }
        const loadedFolders = await api.getFolders(accountId);
        if (cancelled) return;
        setFolders(loadedFolders);
        const inbox = loadedFolders.find((folder) => folder.type.toLowerCase() === "inbox") ?? loadedFolders.find((folder) => folder.name.toLowerCase() === "inbox") ?? loadedFolders[0];
        setSelectedFolderId(inbox?.id ?? "");
        setBootLoading(false);
        setLabelsLoading(true);
        setLabelsError(null);
        try {
          const loadedLabels = await api.getLabels(accountId);
          if (cancelled) return;
          setLabels(loadedLabels);
        } catch (caught) {
          if (!cancelled) setLabelsError(toErrorInfo(caught));
        } finally {
          if (!cancelled) setLabelsLoading(false);
        }
        if (cancelled) return;
        try {
          const loadedContacts = await api.getContacts(accountId);
          if (!cancelled) setContacts(loadedContacts);
        } catch {
          if (!cancelled) setContacts([]);
        }
      } catch (caught) {
        if (cancelled) return;
        setError(toErrorInfo(caught));
        setBootLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, refreshNonce]);
  useEffect5(() => {
    if (searchActive) return;
    if (!selectedAccountId || !selectedFolderId) {
      setMessages([]);
      setNextPageToken(null);
      setSelectedMessageId(null);
      setSelectedMessage(null);
      return;
    }
    let cancelled = false;
    setMessagesLoading(true);
    setError(null);
    setDetailError(null);
    setSelectedMessage(null);
    setSelectedMessageId(null);
    (async () => {
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          status: statusFilter
        });
        if (cancelled) return;
        setMessages(page.messages);
        setNextPageToken(page.nextPageToken);
        setMessagesLoading(false);
        if (page.messages[0]) setSelectedMessageId(page.messages[0].id);
      } catch (caught) {
        if (cancelled) return;
        setError(toErrorInfo(caught));
        setMessagesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, selectedAccountId, selectedFolderId, statusFilter, refreshNonce, searchActive]);
  useEffect5(() => {
    if (!selectedAccountId || !selectedMessageId) {
      setSelectedMessage(null);
      setLoadingDetail(false);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    setDetailError(null);
    (async () => {
      try {
        const detail = await api.getMessage(selectedAccountId, selectedMessageId);
        if (cancelled) return;
        const alreadyAutoRead = autoReadAttemptedRef.current.has(selectedMessageId);
        setSelectedMessage(alreadyAutoRead && detail.unread ? { ...detail, unread: false } : detail);
        setLoadingDetail(false);
      } catch (caught) {
        if (cancelled) return;
        setDetailError(toErrorInfo(caught));
        setLoadingDetail(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, selectedAccountId, selectedMessageId]);
  useEffect5(() => {
    summaryRequestRef.current += 1;
    setSummary(null);
    setSummaryError(null);
    setSummaryLoading(false);
    setTranslation(null);
    setTranslationError(null);
    setTranslationLoading(false);
    setTranslateOpen(false);
    setQuickReplies(null);
    setQuickRepliesError(null);
    setQuickRepliesLoading(false);
  }, [selectedMessageId]);
  useEffect5(() => {
    const messageId = selectedMessage?.id ?? selectedMessageId;
    const hasAttachment = Boolean(selectedMessage?.hasAttachment);
    if (!selectedAccountId || !messageId || !hasAttachment) {
      setAttachments([]);
      setAttachmentsLoading(false);
      setAttachmentsError(null);
      return;
    }
    let cancelled = false;
    setAttachmentsLoading(true);
    setAttachmentsError(null);
    setAttachmentNotice(null);
    (async () => {
      try {
        const loaded = await api.listAttachments(selectedAccountId, messageId);
        if (cancelled) return;
        setAttachments(loaded);
        setAttachmentsLoading(false);
      } catch (caught) {
        if (cancelled) return;
        setAttachmentsError(toErrorInfo(caught));
        setAttachments([]);
        setAttachmentsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, selectedAccountId, selectedMessage?.id, selectedMessage?.hasAttachment, selectedMessageId]);
  useEffect5(() => {
    if (!selectedAccountId || !selectedMessageId) return;
    const id = selectedMessageId;
    const summary2 = messages.find((message) => message.id === id);
    const detail = selectedMessage && selectedMessage.id === id ? selectedMessage : null;
    const isUnread = detail ? detail.unread : summary2?.unread ?? false;
    if (!isUnread) return;
    if (autoReadAttemptedRef.current.has(id)) return;
    autoReadAttemptedRef.current.add(id);
    api.setReadState(selectedAccountId, [id], true).then(() => {
      setMessages(
        (current) => current.map((message) => message.id === id ? { ...message, unread: false } : message)
      );
      setSelectedMessage(
        (current) => current && current.id === id ? { ...current, unread: false } : current
      );
    }).catch(() => {
      autoReadAttemptedRef.current.delete(id);
    });
  }, [selectedAccountId, selectedMessageId, selectedMessage, messages, api]);
  useEffect5(() => {
    if (!selectedAccountId || !selectedFolderId || searchActive) return;
    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      api.listMessages({
        accountId: selectedAccountId,
        folderId: selectedFolderId,
        limit: 20,
        status: statusFilter
      }).then((page) => {
        setMessages(page.messages);
        setNextPageToken(page.nextPageToken);
      }).catch(() => {
      });
    };
    const scopedSetInterval = ctx.setInterval;
    if (typeof scopedSetInterval === "function") {
      return scopedSetInterval(tick, 3e4);
    }
    if (typeof window !== "undefined") {
      const handle = window.setInterval(tick, 3e4);
      return () => window.clearInterval(handle);
    }
    return void 0;
  }, [api, ctx, selectedAccountId, selectedFolderId, statusFilter, searchActive]);
  const resetConversation = useCallback(() => {
    setConversationOpen(false);
    setConversation(null);
    setConversationError(null);
    setConversationLoading(false);
    conversationThreadRef.current = null;
  }, []);
  const effectiveFolderId = useCallback(
    (filters) => {
      if (filters.folderId === CURRENT_FOLDER_SCOPE) return selectedFolderId;
      return filters.folderId;
    },
    [selectedFolderId]
  );
  const executeSearch = useCallback(
    async (filters, pageToken, append) => {
      if (!selectedAccountId) return;
      const requestId = ++searchRequestRef.current;
      setSearchLoading(true);
      setSearchError(null);
      try {
        const page = await api.searchMessages({
          accountId: selectedAccountId,
          filters: { ...filters, folderId: effectiveFolderId(filters) },
          limit: 20,
          pageToken,
          userQuery: filters.text.trim() || null
        });
        if (requestId !== searchRequestRef.current) return;
        setMessages((current) => append ? mergeMessages(current, page.messages) : page.messages);
        setNextPageToken(page.nextPageToken);
        setSearchLoading(false);
        if (!append) {
          setSelectedMessageId(page.messages[0]?.id ?? null);
          if (!page.messages.length) setSelectedMessage(null);
        }
      } catch (caught) {
        if (requestId !== searchRequestRef.current) return;
        setSearchError(toErrorInfo(caught));
        setSearchLoading(false);
      }
    },
    [api, selectedAccountId, effectiveFolderId]
  );
  const runSearch = useCallback(() => {
    if (!selectedAccountId) return;
    if (!hasActiveSearchFilters(searchFilters)) {
      setSearchError({
        code: "empty_search",
        message: "Add a search term or filter to search."
      });
      return;
    }
    resetConversation();
    setSelectedMessage(null);
    setSelectedMessageId(null);
    setDetailError(null);
    setOrganizeOpen(false);
    setSearchExplanation(null);
    setAiSearchError(null);
    setDigest(null);
    setDigestError(null);
    setSearchActive(true);
    void executeSearch(searchFilters, null, false);
  }, [selectedAccountId, searchFilters, executeSearch, resetConversation]);
  const clearSearch = useCallback(() => {
    searchRequestRef.current += 1;
    setSearchLoading(false);
    setSearchError(null);
    setSearchFiltersState(emptySearchFilters());
    setSearchExplanation(null);
    setAiSearchError(null);
    if (!searchActive) return;
    setSearchActive(false);
    setNextPageToken(null);
    setOrganizeOpen(false);
    resetConversation();
    setSelectedMessage(null);
    setSelectedMessageId(null);
  }, [searchActive, resetConversation]);
  const reloadMessages = useCallback(
    async (preferredId) => {
      if (!selectedAccountId || !selectedFolderId) return;
      if (searchActive) {
        await executeSearch(searchFilters, null, false);
        return;
      }
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          status: statusFilter
        });
        setMessages(page.messages);
        setNextPageToken(page.nextPageToken);
        const nextSelected = page.messages.find((message) => message.id === preferredId) ?? page.messages[0];
        setSelectedMessageId(nextSelected?.id ?? null);
        if (!nextSelected) setSelectedMessage(null);
      } catch (caught) {
        setError(toErrorInfo(caught));
      }
    },
    [api, selectedAccountId, selectedFolderId, statusFilter, searchActive, searchFilters, executeSearch]
  );
  const selectAccount = useCallback(
    (accountId) => {
      if (!accountId || accountId === selectedAccountId) return;
      setSelectedAccountId(accountId);
      setSelectedFolderId("");
      setContacts([]);
      setBootLoading(true);
      setError(null);
      setSearchActive(false);
      setSearchFiltersState(emptySearchFilters());
      setSearchError(null);
      setSearchExplanation(null);
      setAiSearchError(null);
      setDigest(null);
      setDigestError(null);
      setOrganizeOpen(false);
      resetConversation();
      setSelectedMessageId(null);
      setSelectedMessage(null);
      (async () => {
        try {
          const loadedFolders = await api.getFolders(accountId);
          setFolders(loadedFolders);
          const inbox = loadedFolders.find((folder) => folder.type.toLowerCase() === "inbox") ?? loadedFolders.find((folder) => folder.name.toLowerCase() === "inbox") ?? loadedFolders[0];
          setSelectedFolderId(inbox?.id ?? "");
          setBootLoading(false);
          try {
            setLabelsLoading(true);
            const loadedLabels = await api.getLabels(accountId);
            setLabels(loadedLabels);
            setLabelsError(null);
          } catch (caught) {
            setLabels([]);
            setLabelsError(toErrorInfo(caught));
          } finally {
            setLabelsLoading(false);
          }
          try {
            setContacts(await api.getContacts(accountId));
          } catch {
            setContacts([]);
          }
        } catch (caught) {
          setError(toErrorInfo(caught));
          setBootLoading(false);
        }
      })();
    },
    [api, selectedAccountId, resetConversation]
  );
  const selectFolder = useCallback(
    (folderId) => {
      if (folderId === selectedFolderId && !searchActive) return;
      searchRequestRef.current += 1;
      setSelectedFolderId(folderId);
      setSelectedMessageId(null);
      setSelectedMessage(null);
      setSearchActive(false);
      setSearchLoading(false);
      setSearchError(null);
      setSearchFiltersState(emptySearchFilters());
      setSearchExplanation(null);
      setAiSearchError(null);
      setDigest(null);
      setDigestError(null);
      setOrganizeOpen(false);
      resetConversation();
    },
    [selectedFolderId, searchActive, resetConversation]
  );
  const selectMessage = useCallback(
    (messageId) => {
      setSelectedMessageId(messageId);
      setSelectedMessage(null);
      setAttachmentNotice(null);
      setOrganizeOpen(false);
      const withinConversation = Boolean(
        conversation && conversation.messages.some((message) => message.id === messageId)
      );
      if (!withinConversation) resetConversation();
    },
    [conversation, resetConversation]
  );
  const setFilter = useCallback(
    (next) => {
      if (next === filter) return;
      setFilterState(next);
      setSelectedMessageId(null);
      setSelectedMessage(null);
      setOrganizeOpen(false);
      resetConversation();
    },
    [filter, resetConversation]
  );
  const setSearchText = useCallback((value) => {
    setSearchFiltersState((current) => ({ ...current, text: value }));
  }, []);
  const setSearchFilter = useCallback(
    (key, value) => {
      setSearchFiltersState((current) => ({ ...current, [key]: value }));
    },
    []
  );
  const toggleAdvancedSearch = useCallback(() => {
    setAdvancedSearchOpen((open) => !open);
  }, []);
  const loadMore = useCallback(() => {
    if (!nextPageToken || loadingMore || !selectedAccountId) return;
    if (searchActive) {
      setLoadingMore(true);
      (async () => {
        try {
          const requestId = ++searchRequestRef.current;
          const page = await api.searchMessages({
            accountId: selectedAccountId,
            filters: { ...searchFilters, folderId: effectiveFolderId(searchFilters) },
            limit: 20,
            pageToken: nextPageToken,
            userQuery: searchFilters.text.trim() || null
          });
          if (requestId !== searchRequestRef.current) return;
          setMessages((current) => mergeMessages(current, page.messages));
          setNextPageToken(page.nextPageToken);
        } catch (caught) {
          setSearchError(toErrorInfo(caught));
        } finally {
          setLoadingMore(false);
        }
      })();
      return;
    }
    if (!selectedFolderId) return;
    setLoadingMore(true);
    (async () => {
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          pageToken: nextPageToken,
          status: statusFilter
        });
        setMessages((current) => mergeMessages(current, page.messages));
        setNextPageToken(page.nextPageToken);
      } catch (caught) {
        setError(toErrorInfo(caught));
      } finally {
        setLoadingMore(false);
      }
    })();
  }, [
    api,
    selectedAccountId,
    selectedFolderId,
    statusFilter,
    nextPageToken,
    loadingMore,
    searchActive,
    searchFilters,
    effectiveFolderId
  ]);
  const runAction = useCallback(
    async (key, action, after) => {
      if (actionBusy) return;
      setActionBusy(key);
      setActionError(null);
      try {
        await action();
        after?.();
      } catch (caught) {
        setActionError(toErrorInfo(caught));
      } finally {
        setActionBusy(null);
      }
    },
    [actionBusy]
  );
  const selectedSummary = useMemo(
    () => messages.find((message) => message.id === selectedMessageId) ?? null,
    [messages, selectedMessageId]
  );
  const activeThreadId = selectedMessage?.threadId || selectedSummary?.threadId || "";
  const threadContextId = conversation?.threadId || activeThreadId;
  useEffect5(() => {
    threadSummaryRequestRef.current += 1;
    setThreadSummary(null);
    setThreadSummaryError(null);
    setThreadSummaryLoading(false);
  }, [threadContextId]);
  const loadConversation = useCallback(
    async (threadId) => {
      if (!selectedAccountId || !threadId) return;
      setConversationLoading(true);
      setConversationError(null);
      try {
        const loaded = await api.getConversation(selectedAccountId, threadId);
        setConversation(loaded);
        conversationThreadRef.current = threadId;
      } catch (caught) {
        setConversationError(toErrorInfo(caught));
      } finally {
        setConversationLoading(false);
      }
    },
    [api, selectedAccountId]
  );
  const toggleConversation = useCallback(() => {
    if (conversationOpen) {
      setConversationOpen(false);
      return;
    }
    setConversationOpen(true);
    if (activeThreadId && conversationThreadRef.current !== activeThreadId) {
      void loadConversation(activeThreadId);
    }
  }, [conversationOpen, activeThreadId, loadConversation]);
  const reloadConversation = useCallback(() => {
    if (activeThreadId) void loadConversation(activeThreadId);
  }, [activeThreadId, loadConversation]);
  const markThreadRead = useCallback(
    (read) => {
      if (!selectedAccountId || !activeThreadId) return;
      const threadId = activeThreadId;
      void runAction(
        read ? "thread-read" : "thread-unread",
        () => api.setThreadReadState(selectedAccountId, [threadId], read),
        () => {
          setMessages(
            (current) => current.map(
              (message) => message.threadId === threadId ? { ...message, unread: !read } : message
            )
          );
          setSelectedMessage(
            (current) => current && current.threadId === threadId ? { ...current, unread: !read } : current
          );
          setConversation(
            (current) => current && current.threadId === threadId ? {
              ...current,
              info: {
                ...current.info,
                unread: !read,
                unreadCount: read ? 0 : current.info.count
              },
              messages: current.messages.map((message) => ({
                ...message,
                unread: !read
              }))
            } : current
          );
          if (conversationOpen) void loadConversation(threadId);
        }
      );
    },
    [api, selectedAccountId, activeThreadId, runAction, conversationOpen, loadConversation]
  );
  const downloadAttachment = useCallback(
    (attachment) => {
      const messageId = selectedMessage?.id ?? selectedMessageId;
      if (!selectedAccountId || !messageId) return;
      const os = ctx.os;
      if (!os || typeof os.pickSavePath !== "function") {
        setAttachmentsError({
          code: "save_dialog_unavailable",
          message: "The save dialog is unavailable in this Hermes build."
        });
        return;
      }
      void (async () => {
        setAttachmentNotice(null);
        setAttachmentsError(null);
        try {
          const destination = await os.pickSavePath?.({
            title: "Save attachment",
            defaultPath: attachment.name
          });
          if (!destination) return;
          setAttachmentBusy(attachment.id);
          const saved = await api.saveAttachment(
            selectedAccountId,
            messageId,
            attachment.id,
            destination
          );
          setAttachmentNotice(`Saved ${saved.fileName} to ${saved.path}`);
        } catch (caught) {
          setAttachmentsError(toErrorInfo(caught));
        } finally {
          setAttachmentBusy(null);
        }
      })();
    },
    [api, ctx, selectedAccountId, selectedMessage?.id, selectedMessageId]
  );
  const dismissAttachmentNotice = useCallback(() => {
    setAttachmentNotice(null);
    setAttachmentsError(null);
  }, []);
  const uploadAttachment = useCallback(async () => {
    if (!selectedAccountId) {
      throw new MailboxApiError("no_account", "No Zoho account connected.");
    }
    const os = ctx.os;
    if (!os || typeof os.pickOpenPath !== "function") {
      throw new MailboxApiError(
        "pick_dialog_unavailable",
        "The file picker is unavailable in this Hermes build."
      );
    }
    const path = await os.pickOpenPath({ title: "Attach file" });
    if (!path) return null;
    return api.uploadAttachment(selectedAccountId, path);
  }, [api, ctx, selectedAccountId]);
  const summarize = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || summaryLoading) return;
    const messageId = selectedMessageId;
    const requestId = ++summaryRequestRef.current;
    setSummaryLoading(true);
    setSummaryError(null);
    setSummary(null);
    api.summarizeMessage(selectedAccountId, messageId).then((result) => {
      if (requestId !== summaryRequestRef.current) return;
      setSummary(result.summary);
      setSummaryLoading(false);
    }).catch((caught) => {
      if (requestId !== summaryRequestRef.current) return;
      setSummaryError(toErrorInfo(caught));
      setSummaryLoading(false);
    });
  }, [api, selectedAccountId, selectedMessageId, summaryLoading]);
  const dismissSummary = useCallback(() => {
    summaryRequestRef.current += 1;
    setSummary(null);
    setSummaryError(null);
    setSummaryLoading(false);
  }, []);
  const draftReply = useCallback(
    async (messageId, options) => {
      if (!selectedAccountId) {
        throw new MailboxApiError("no_account", "No Zoho account connected.");
      }
      return api.draftReply(selectedAccountId, messageId, options);
    },
    [api, selectedAccountId]
  );
  const improveDraft = useCallback(
    async (options) => api.improveDraft(options),
    [api]
  );
  const summarizeThread = useCallback(() => {
    if (!selectedAccountId || !activeThreadId || threadSummaryLoading) return;
    const threadId = activeThreadId;
    const requestId = ++threadSummaryRequestRef.current;
    setThreadSummaryLoading(true);
    setThreadSummaryError(null);
    setThreadSummary(null);
    api.summarizeThread(selectedAccountId, threadId).then((result) => {
      if (requestId !== threadSummaryRequestRef.current) return;
      setThreadSummary(result.summary);
      setThreadSummaryLoading(false);
    }).catch((caught) => {
      if (requestId !== threadSummaryRequestRef.current) return;
      setThreadSummaryError(toErrorInfo(caught));
      setThreadSummaryLoading(false);
    });
  }, [api, selectedAccountId, activeThreadId, threadSummaryLoading]);
  const dismissThreadSummary = useCallback(() => {
    threadSummaryRequestRef.current += 1;
    setThreadSummary(null);
    setThreadSummaryError(null);
    setThreadSummaryLoading(false);
  }, []);
  const loadImages = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || actionBusy) return;
    const messageId = selectedMessageId;
    void runAction("load-images", async () => {
      const detail = await api.getMessage(selectedAccountId, messageId, { loadImages: true });
      setSelectedMessage(detail);
    });
  }, [api, selectedAccountId, selectedMessageId, actionBusy, runAction]);
  const openInZoho = useCallback(() => {
    const account = accounts.find((item) => item.accountId === selectedAccountId);
    const url = buildZohoMessageUrl(account, selectedMessage);
    if (!url) return;
    const os = ctx.os;
    if (!os || typeof os.openExternal !== "function") {
      setActionError({
        code: "external_browser_unavailable",
        message: "Opening Zoho Mail in a browser is unavailable in this Hermes build."
      });
      return;
    }
    setActionError(null);
    void os.openExternal(url).then((opened) => {
      if (!opened) {
        setActionError({
          code: "external_browser_unavailable",
          message: "Hermes could not open Zoho Mail in your browser."
        });
      }
    }).catch((caught) => setActionError(toErrorInfo(caught)));
  }, [accounts, ctx, selectedAccountId, selectedMessage]);
  const markRead = useCallback(
    (read) => {
      if (!selectedAccountId || !selectedMessageId) return;
      const messageId = selectedMessageId;
      void runAction(
        read ? "read" : "unread",
        () => api.setReadState(selectedAccountId, [messageId], read),
        () => {
          if (read) autoReadAttemptedRef.current.add(messageId);
          else autoReadAttemptedRef.current.delete(messageId);
          setMessages(
            (current) => current.map(
              (message) => message.id === messageId ? { ...message, unread: !read } : message
            )
          );
          setSelectedMessage(
            (current) => current && current.id === messageId ? { ...current, unread: !read } : current
          );
        }
      );
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  );
  const archive = useCallback(
    (archiveFlag) => {
      if (!selectedAccountId || !selectedMessageId) return;
      const messageId = selectedMessageId;
      void runAction(
        archiveFlag ? "archive" : "unarchive",
        () => api.archiveMessages(selectedAccountId, [messageId], archiveFlag),
        () => {
          setSelectedMessageId(null);
          setSelectedMessage(null);
          resetConversation();
          void reloadMessages(null);
        }
      );
    },
    [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]
  );
  const trash = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId) return;
    const messageId = selectedMessageId;
    void runAction(
      "trash",
      () => api.moveToTrash(selectedAccountId, [messageId]),
      () => {
        setSelectedMessageId(null);
        setSelectedMessage(null);
        resetConversation();
        void reloadMessages(null);
      }
    );
  }, [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]);
  const restore = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId) return;
    const messageId = selectedMessageId;
    void runAction(
      "restore",
      () => api.restoreFromTrash(selectedAccountId, [messageId]),
      () => {
        setSelectedMessageId(null);
        setSelectedMessage(null);
        resetConversation();
        void reloadMessages(null);
      }
    );
  }, [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]);
  const refresh = useCallback(() => {
    setActionError(null);
    setDetailError(null);
    setOrganizeOpen(false);
    setRefreshNonce((value) => value + 1);
    if (searchActive) void executeSearch(searchFilters, null, false);
  }, [searchActive, executeSearch, searchFilters]);
  const dismissActionError = useCallback(() => setActionError(null), []);
  const refreshAfterCompose = useCallback(
    async (preferredId) => {
      if (!selectedAccountId) return;
      try {
        await api.getFolders(selectedAccountId, true);
      } catch {
      }
      await reloadMessages(preferredId ?? selectedMessageId);
    },
    [api, selectedAccountId, reloadMessages, selectedMessageId]
  );
  const saveDraft = useCallback(
    async (payload) => {
      if (!selectedAccountId) throw new Error("No Zoho account connected.");
      const result = await api.saveDraft(selectedAccountId, payload);
      await refreshAfterCompose(selectedMessageId);
      return result;
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  );
  const sendMail = useCallback(
    async (payload) => {
      if (!selectedAccountId) throw new Error("No Zoho account connected.");
      const result = await api.sendMail(selectedAccountId, payload);
      await refreshAfterCompose(selectedMessageId);
      return result;
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  );
  const replyMail = useCallback(
    async (messageId, payload) => {
      if (!selectedAccountId) throw new Error("No Zoho account connected.");
      const result = await api.replyToMessage(selectedAccountId, messageId, payload);
      await refreshAfterCompose(selectedMessageId);
      return result;
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  );
  const forwardMail = useCallback(
    async (messageId, payload) => {
      if (!selectedAccountId) throw new Error("No Zoho account connected.");
      const result = await api.forwardMessage(selectedAccountId, messageId, payload);
      await refreshAfterCompose(selectedMessageId);
      return result;
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  );
  const toggleOrganize = useCallback(() => setOrganizeOpen((open) => !open), []);
  const closeOrganize = useCallback(() => setOrganizeOpen(false), []);
  const moveSelected = useCallback(
    (folderId) => {
      if (!selectedAccountId || !selectedMessageId || !folderId) return;
      const ids = [selectedMessageId];
      void runAction(
        "move",
        () => api.moveMessages(selectedAccountId, ids, folderId),
        () => {
          setSelectedMessageId(null);
          setSelectedMessage(null);
          setOrganizeOpen(false);
          resetConversation();
          void reloadMessages(null);
        }
      );
    },
    [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]
  );
  const applyFlagToSelected = useCallback(
    (flagId) => {
      if (!selectedAccountId || !selectedMessageId) return;
      const ids = [selectedMessageId];
      void runAction(
        "flag",
        () => api.applyFlag(selectedAccountId, ids, flagId),
        () => {
          setMessages(
            (current) => current.map(
              (message) => message.id === selectedMessageId ? { ...message, flagId } : message
            )
          );
          setSelectedMessage(
            (current) => current && current.id === selectedMessageId ? { ...current, flagId } : current
          );
        }
      );
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  );
  const applyLabelsToSelected = useCallback(
    (add, remove) => {
      if (!selectedAccountId || !selectedMessageId || !add.length && !remove.length) {
        return;
      }
      const ids = [selectedMessageId];
      void runAction(
        "labels",
        async () => {
          if (add.length) await api.applyLabels(selectedAccountId, ids, add, "apply");
          if (remove.length) await api.applyLabels(selectedAccountId, ids, remove, "remove");
        },
        () => {
          setMessages(
            (current) => current.map(
              (message) => message.id === selectedMessageId ? { ...message, labelIds: updateLabelIds(message.labelIds, add, remove) } : message
            )
          );
          setSelectedMessage(
            (current) => current && current.id === selectedMessageId ? { ...current, labelIds: updateLabelIds(current.labelIds, add, remove) } : current
          );
        }
      );
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  );
  const createLabel = useCallback(
    async (name) => {
      if (!selectedAccountId) {
        throw new MailboxApiError("no_account", "No Zoho account connected.");
      }
      const created = await api.createLabel(selectedAccountId, name);
      try {
        const fresh = await api.getLabels(selectedAccountId);
        setLabels(fresh);
      } catch {
        setLabels(
          (current) => current.some((label) => label.id === created.id) ? current : [...current, created]
        );
      }
      return created;
    },
    [api, selectedAccountId]
  );
  const editDraft = useCallback(
    (messageId) => {
      if (!selectedAccountId || actionBusy) return;
      void runAction("edit-draft", async () => {
        const draft = await api.getDraft(selectedAccountId, messageId);
        openCompose("draft", void 0, draft);
      });
    },
    [api, selectedAccountId, actionBusy, runAction]
  );
  const aiSearch = useCallback(
    (prompt) => {
      if (!selectedAccountId || aiSearchLoading) return;
      const text = prompt.trim();
      if (!text) {
        setAiSearchError({
          code: "empty_prompt",
          message: "Describe the emails you want to find."
        });
        return;
      }
      setAiSearchLoading(true);
      setAiSearchError(null);
      api.suggestSearchFilters(selectedAccountId, text).then((suggestion) => {
        setSearchFiltersState(suggestion.filters);
        setSearchExplanation(suggestion.explanation || null);
        resetConversation();
        setSelectedMessage(null);
        setSelectedMessageId(null);
        setDetailError(null);
        setOrganizeOpen(false);
        setDigest(null);
        setDigestError(null);
        setSearchActive(true);
        void executeSearch(suggestion.filters, null, false);
        setAiSearchLoading(false);
      }).catch((caught) => {
        setAiSearchError(toErrorInfo(caught));
        setAiSearchLoading(false);
      });
    },
    [api, selectedAccountId, aiSearchLoading, executeSearch, resetConversation]
  );
  const summarizeInbox = useCallback(() => {
    if (!selectedAccountId || digestLoading) return;
    const folderId = selectedFolderId || void 0;
    setDigestLoading(true);
    setDigestError(null);
    setDigest(null);
    api.summarizeInbox(selectedAccountId, folderId).then((result) => {
      setDigest(result);
      setDigestLoading(false);
    }).catch((caught) => {
      setDigestError(toErrorInfo(caught));
      setDigestLoading(false);
    });
  }, [api, selectedAccountId, selectedFolderId, digestLoading]);
  const dismissDigest = useCallback(() => {
    setDigest(null);
    setDigestError(null);
    setDigestLoading(false);
  }, []);
  const toggleTranslate = useCallback(() => {
    if (translateOpen) {
      setTranslateOpen(false);
      setTranslation(null);
      setTranslationError(null);
    } else {
      setTranslateOpen(true);
    }
  }, [translateOpen]);
  const setTranslateLanguage = useCallback((language) => {
    setTranslateLanguageState(language);
  }, []);
  const translateSelected = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || translationLoading) return;
    const messageId = selectedMessageId;
    setTranslationLoading(true);
    setTranslationError(null);
    api.translateMessage(selectedAccountId, messageId, translateLanguage).then((result) => {
      setTranslation(result);
      setTranslationLoading(false);
    }).catch((caught) => {
      setTranslationError(toErrorInfo(caught));
      setTranslationLoading(false);
    });
  }, [api, selectedAccountId, selectedMessageId, translateLanguage, translationLoading]);
  const dismissTranslation = useCallback(() => {
    setTranslation(null);
    setTranslationError(null);
    setTranslationLoading(false);
  }, []);
  const suggestQuickReplies = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || quickRepliesLoading) return;
    const messageId = selectedMessageId;
    setQuickRepliesLoading(true);
    setQuickRepliesError(null);
    setQuickReplies(null);
    api.quickReplies(selectedAccountId, messageId).then((result) => {
      setQuickReplies(result.replies);
      setQuickRepliesLoading(false);
    }).catch((caught) => {
      setQuickRepliesError(toErrorInfo(caught));
      setQuickRepliesLoading(false);
    });
  }, [api, selectedAccountId, selectedMessageId, quickRepliesLoading]);
  const dismissQuickReplies = useCallback(() => {
    setQuickReplies(null);
    setQuickRepliesError(null);
    setQuickRepliesLoading(false);
  }, []);
  const smartCompose = useCallback(
    async (options) => api.smartCompose(options),
    [api]
  );
  const suggestSubjects = useCallback(
    async (text) => api.suggestSubjectLines(text),
    [api]
  );
  return {
    state: {
      accounts,
      selectedAccountId,
      folders,
      selectedFolderId,
      messages,
      nextPageToken,
      selectedMessageId,
      selectedMessage,
      filter,
      searchFilters,
      advancedSearchOpen,
      searchActive,
      searchLoading,
      searchError,
      conversationOpen,
      conversationLoading,
      conversationError,
      conversation,
      attachments,
      attachmentsLoading,
      attachmentsError,
      attachmentBusy,
      attachmentNotice,
      summary,
      summaryLoading,
      summaryError,
      threadSummary,
      threadSummaryLoading,
      threadSummaryError,
      bootLoading,
      messagesLoading,
      loadingMore,
      loadingDetail,
      error,
      detailError,
      actionError,
      actionBusy,
      contacts,
      labels,
      labelsLoading,
      labelsError,
      organizeOpen,
      aiSearchLoading,
      aiSearchError,
      searchExplanation,
      digest,
      digestLoading,
      digestError,
      translateOpen,
      translateLanguage,
      translation,
      translationLoading,
      translationError,
      quickReplies,
      quickRepliesLoading,
      quickRepliesError
    },
    actions: {
      refresh,
      loadMore,
      selectAccount,
      selectFolder,
      selectMessage,
      setFilter,
      setSearchText,
      setSearchFilter,
      toggleAdvancedSearch,
      runSearch,
      clearSearch,
      toggleConversation,
      reloadConversation,
      markThreadRead,
      downloadAttachment,
      dismissAttachmentNotice,
      uploadAttachment,
      summarize,
      dismissSummary,
      draftReply,
      improveDraft,
      summarizeThread,
      dismissThreadSummary,
      loadImages,
      openInZoho,
      markRead,
      archive,
      trash,
      restore,
      dismissActionError,
      saveDraft,
      sendMail,
      replyMail,
      forwardMail,
      toggleOrganize,
      closeOrganize,
      moveSelected,
      applyFlagToSelected,
      applyLabelsToSelected,
      createLabel,
      editDraft,
      aiSearch,
      summarizeInbox,
      dismissDigest,
      toggleTranslate,
      setTranslateLanguage,
      translateSelected,
      dismissTranslation,
      suggestQuickReplies,
      dismissQuickReplies,
      smartCompose,
      suggestSubjects
    }
  };
}

// src/views/MailboxView.tsx
import { Fragment as Fragment3, jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
var FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" }
];
var SEARCH_STATUS_OPTIONS = [
  { label: "Any", value: "" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" }
];
var SHORTCUTS = [
  { keys: ["j", "\u2193"], label: "Next message" },
  { keys: ["k", "\u2191"], label: "Previous message" },
  { keys: ["r"], label: "Reply to selected message" },
  { keys: ["f"], label: "Forward selected message" },
  { keys: ["u"], label: "Toggle read / unread" },
  { keys: ["e"], label: "Archive / unarchive" },
  { keys: ["#"], label: "Move to Trash / restore" },
  { keys: ["/"], label: "Focus search" },
  { keys: ["?"], label: "Show keyboard shortcuts" },
  { keys: ["Esc"], label: "Close dialogs or advanced search" }
];
var TRANSLATE_LANGUAGES = [
  "English",
  "Arabic",
  "Urdu",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Italian",
  "Chinese",
  "Japanese",
  "Russian"
];
function initials2(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const value = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return value || "?";
}
function formatBytes2(size) {
  if (!size || size < 0) return "0 B";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
function formatMessageTime(epochMs) {
  if (!epochMs) return "";
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) return "";
  const now = /* @__PURE__ */ new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  if (now.getTime() - date.getTime() < 7 * 24 * 60 * 60 * 1e3) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}
function messageTimeLabel(message) {
  return formatMessageTime(message.receivedAt) || message.receivedLabel || "";
}
function formatDetailTime(epochMs) {
  if (!epochMs) return "";
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}
function describeSearchFilters(filters, folders, selectedFolder) {
  const parts = [];
  if (filters.text.trim()) parts.push(`\u201C${filters.text.trim()}\u201D`);
  if (filters.from.trim()) parts.push(`from ${filters.from.trim()}`);
  if (filters.dateFrom || filters.dateTo) {
    parts.push(`${filters.dateFrom || "start"} \u2192 ${filters.dateTo || "today"}`);
  }
  if (filters.status) parts.push(filters.status);
  if (filters.hasAttachment) parts.push("with attachments");
  if (filters.folderId === CURRENT_FOLDER_SCOPE) {
    parts.push(`in ${selectedFolder?.name ?? "current folder"}`);
  } else if (filters.folderId) {
    parts.push(`in ${folders.find((folder) => folder.id === filters.folderId)?.name ?? "folder"}`);
  } else {
    parts.push("all folders");
  }
  return parts.join(" \xB7 ");
}
function Banner({
  tone,
  children,
  action,
  icon = "alert",
  center = false
}) {
  return /* @__PURE__ */ jsxs7(
    "div",
    {
      className: `mb-banner mb-banner--${tone} ${center ? "mb-banner--center" : ""}`.replace(/\s+/g, " ").trim(),
      role: tone === "danger" ? "alert" : "status",
      children: [
        /* @__PURE__ */ jsx9(Icon, { name: icon, size: 14 }),
        /* @__PURE__ */ jsx9("div", { className: "mb-banner__body", children }),
        action ? /* @__PURE__ */ jsx9("div", { className: "mb-banner__action", children: action }) : null
      ]
    }
  );
}
function EmptyState({
  icon,
  title,
  text,
  action
}) {
  return /* @__PURE__ */ jsxs7("div", { className: "mb-empty-state", children: [
    /* @__PURE__ */ jsx9("span", { className: "mb-empty-state__icon", children: /* @__PURE__ */ jsx9(Icon, { name: icon, size: 20 }) }),
    /* @__PURE__ */ jsx9("h3", { className: "mb-empty-state__title", children: title }),
    /* @__PURE__ */ jsx9("p", { className: "mb-empty-state__text", children: text }),
    action
  ] });
}
function ListSkeleton() {
  return /* @__PURE__ */ jsx9("div", { "aria-label": "Loading messages", "aria-busy": "true", children: Array.from({ length: 6 }).map((_, index) => /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--row" }, index)) });
}
function ReaderSkeleton() {
  return /* @__PURE__ */ jsxs7("div", { "aria-label": "Loading message", "aria-busy": "true", children: [
    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--title" }),
    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" }),
    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--short" }),
    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--reader" })
  ] });
}
function errorTitle(error) {
  if (error.code === "reauth_required") return "Reconnect Zoho Mail";
  if (error.code === "oauth_scope_missing") return "Update Zoho Mail permissions";
  if (error.code === "mcp_unavailable") return "Zoho Mail MCP is unavailable";
  if (error.code === "empty_search") return "Add a search term";
  return "Mailbox could not load";
}
function MailboxView({ state, actions }) {
  const theme = useHusainTheme();
  const composeIntent2 = useComposeIntent();
  const selectedAccount = state.accounts.find((account) => account.accountId === state.selectedAccountId) ?? state.accounts[0];
  const selectedFolder = state.folders.find((folder) => folder.id === state.selectedFolderId) ?? state.folders[0];
  const selectedMessage = state.selectedMessage;
  const loading = state.bootLoading || state.messagesLoading || state.searchLoading;
  const isTrashFolder = Boolean(
    selectedFolder && (selectedFolder.type.toLowerCase() === "trash" || selectedFolder.name.toLowerCase() === "trash")
  );
  const isArchiveFolder = Boolean(
    selectedFolder && (selectedFolder.type.toLowerCase() === "archive" || selectedFolder.name.toLowerCase() === "archive")
  );
  const visibleMessages = state.messages;
  const unreadCount = state.messages.filter((message) => message.unread).length;
  const listError = state.searchActive ? state.searchError : state.error;
  const hasError = Boolean(listError || state.detailError || state.actionError);
  const isReauth = [listError, state.detailError, state.actionError].some(
    (error) => error?.code === "reauth_required" || error?.code === "oauth_scope_missing"
  );
  const statusTone = hasError ? isReauth ? "danger" : "warning" : "success";
  const statusLabel = loading ? "Syncing" : hasError ? isReauth ? "Reconnect" : "Attention" : "Connected";
  const accountCount = state.accounts.length;
  const selectedSummary = state.messages.find((message) => message.id === state.selectedMessageId) ?? null;
  const activeThreadId = selectedMessage?.threadId || selectedSummary?.threadId || "";
  const isDraftsFolder = Boolean(
    selectedFolder && (selectedFolder.type.toLowerCase() === "drafts" || selectedFolder.name.toLowerCase() === "drafts")
  );
  const organizeTargetIds = state.selectedMessageId ? [state.selectedMessageId] : [];
  const [shortcutsOpen, setShortcutsOpen] = useState5(false);
  const [aiSearchPrompt, setAiSearchPrompt] = useState5("");
  const searchInputRef = useRef5(null);
  useEffect6(() => {
    if (typeof window === "undefined") return;
    const handler = (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      const isTyping = tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable === true;
      if (isTyping) return;
      if (composeIntent2) return;
      if (shortcutsOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          setShortcutsOpen(false);
        }
        return;
      }
      const messages = state.messages;
      const currentIndex = messages.findIndex((message) => message.id === state.selectedMessageId);
      const moveSelection = (delta) => {
        if (!messages.length) return;
        const nextIndex = currentIndex < 0 ? 0 : Math.min(messages.length - 1, Math.max(0, currentIndex + delta));
        const next = messages[nextIndex];
        if (next) actions.selectMessage(next.id);
      };
      switch (event.key) {
        case "j":
        case "ArrowDown":
          event.preventDefault();
          moveSelection(1);
          break;
        case "k":
        case "ArrowUp":
          event.preventDefault();
          moveSelection(-1);
          break;
        case "r":
          if (selectedMessage) {
            event.preventDefault();
            openCompose("reply", selectedMessage);
          }
          break;
        case "f":
          if (selectedMessage) {
            event.preventDefault();
            openCompose("forward", selectedMessage);
          }
          break;
        case "u":
          if (selectedMessage) {
            event.preventDefault();
            actions.markRead(selectedMessage.unread);
          }
          break;
        case "e":
          if (selectedMessage) {
            event.preventDefault();
            actions.archive(!isArchiveFolder);
          }
          break;
        case "#":
          if (selectedMessage) {
            event.preventDefault();
            if (isTrashFolder) actions.restore();
            else actions.trash();
          }
          break;
        case "/":
          event.preventDefault();
          searchInputRef.current?.focus();
          break;
        case "?":
          event.preventDefault();
          setShortcutsOpen(true);
          break;
        case "Escape":
          if (state.advancedSearchOpen) actions.toggleAdvancedSearch();
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    actions,
    composeIntent2,
    isArchiveFolder,
    isTrashFolder,
    selectedMessage,
    shortcutsOpen,
    state.advancedSearchOpen,
    state.messages,
    state.selectedMessageId
  ]);
  const listEmptyTitle = state.searchActive ? "No matching messages" : state.filter === "unread" ? "No unread messages" : "This folder is empty";
  const listEmptyText = state.searchActive ? "Try a different term or widen the search filters." : state.filter === "unread" ? "You are caught up in this folder." : "There is nothing to show in this folder right now.";
  return /* @__PURE__ */ jsxs7("div", { className: "mb-root", "data-theme": theme, children: [
    /* @__PURE__ */ jsx9("style", { "data-mailbox-design-system": "husain-bento", children: MAILBOX_STYLESHEET }),
    /* @__PURE__ */ jsxs7("div", { className: "mb-shell", children: [
      /* @__PURE__ */ jsxs7("div", { className: "mb-mobile-brand", "aria-label": "Mailbox", children: [
        /* @__PURE__ */ jsx9("div", { className: "mb-brand-tile", children: /* @__PURE__ */ jsx9(Icon, { name: "mail", size: 80, className: "mb-brand-glyph" }) }),
        /* @__PURE__ */ jsxs7("div", { className: "mb-brand-label", children: [
          /* @__PURE__ */ jsx9("span", { className: "mb-brand-name", children: "Mailbox" }),
          /* @__PURE__ */ jsx9("span", { className: "mb-brand-meta", children: "Husain \xB7 Zoho Mail" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs7(BentoCard, { className: "mb-topbar", children: [
        /* @__PURE__ */ jsxs7("div", { className: "mb-title-block", children: [
          /* @__PURE__ */ jsx9("h1", { className: "mb-title", children: "Mailbox" }),
          /* @__PURE__ */ jsx9("span", { className: "mb-subtitle", children: "Husain \xB7 Zoho Mail" })
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "mb-search", children: [
          /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: "mb-search-go",
              "aria-label": "Search mail",
              title: "Search mail",
              onClick: actions.runSearch,
              children: /* @__PURE__ */ jsx9(Icon, { name: "search", size: 16 })
            }
          ),
          /* @__PURE__ */ jsx9(
            "input",
            {
              ref: searchInputRef,
              type: "search",
              "aria-label": "Search subject or body",
              placeholder: "Search subject or body",
              value: state.searchFilters.text,
              onChange: (event) => actions.setSearchText(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  actions.runSearch();
                }
              }
            }
          ),
          /* @__PURE__ */ jsx9("kbd", { children: "\u21B5" }),
          /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: `mb-search-advanced-toggle ${state.advancedSearchOpen ? "is-active" : ""}`.trim(),
              "aria-label": "Advanced search filters",
              "aria-expanded": state.advancedSearchOpen,
              title: "Advanced search filters",
              onClick: actions.toggleAdvancedSearch,
              children: /* @__PURE__ */ jsx9(Icon, { name: "filter", size: 15 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "mb-topbar-actions", children: [
          /* @__PURE__ */ jsx9(ThemeSwitch, { theme, onToggle: () => toggleTheme() }),
          /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: "mb-icon-button",
              "aria-label": "Keyboard shortcuts",
              title: "Keyboard shortcuts (?)",
              onClick: () => setShortcutsOpen(true),
              children: /* @__PURE__ */ jsx9(Icon, { name: "keyboard", size: 16 })
            }
          ),
          /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: "mb-icon-button",
              "aria-label": "Refresh mailbox",
              title: "Refresh mailbox",
              "aria-busy": loading,
              onClick: actions.refresh,
              children: /* @__PURE__ */ jsx9(Icon, { name: "refresh", size: 16 })
            }
          )
        ] }),
        state.advancedSearchOpen ? /* @__PURE__ */ jsxs7("div", { className: "mb-advanced-search", role: "group", "aria-label": "Advanced search filters", children: [
          /* @__PURE__ */ jsxs7("div", { className: "mb-ai-search-row", children: [
            /* @__PURE__ */ jsx9(
              "input",
              {
                className: "mb-input",
                type: "text",
                "aria-label": "Describe your search",
                placeholder: 'Describe your search, e.g. "unread invoices from Jordan last month"',
                value: aiSearchPrompt,
                onChange: (event) => setAiSearchPrompt(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    actions.aiSearch(aiSearchPrompt);
                  }
                }
              }
            ),
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "secondary",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                disabled: state.aiSearchLoading || !aiSearchPrompt.trim(),
                onClick: () => actions.aiSearch(aiSearchPrompt),
                children: state.aiSearchLoading ? "Thinking\u2026" : "AI search"
              }
            )
          ] }),
          state.aiSearchError ? /* @__PURE__ */ jsxs7("span", { className: "mb-field-error", role: "alert", children: [
            /* @__PURE__ */ jsx9(Icon, { name: "alert", size: 13 }),
            state.aiSearchError.message
          ] }) : null,
          /* @__PURE__ */ jsxs7("div", { className: "mb-advanced-grid", children: [
            /* @__PURE__ */ jsxs7("label", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "From" }),
              /* @__PURE__ */ jsx9(
                "input",
                {
                  className: "mb-input",
                  type: "text",
                  placeholder: "name or address",
                  value: state.searchFilters.from,
                  onChange: (event) => actions.setSearchFilter("from", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs7("label", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "Subject or body" }),
              /* @__PURE__ */ jsx9(
                "input",
                {
                  className: "mb-input",
                  type: "text",
                  placeholder: "words in the subject or body",
                  value: state.searchFilters.text,
                  onChange: (event) => actions.setSearchText(event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs7("label", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "Date from" }),
              /* @__PURE__ */ jsx9(
                "input",
                {
                  className: "mb-input",
                  type: "date",
                  value: state.searchFilters.dateFrom,
                  onChange: (event) => actions.setSearchFilter("dateFrom", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs7("label", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "Date to" }),
              /* @__PURE__ */ jsx9(
                "input",
                {
                  className: "mb-input",
                  type: "date",
                  value: state.searchFilters.dateTo,
                  onChange: (event) => actions.setSearchFilter("dateTo", event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsxs7("label", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "Folder" }),
              /* @__PURE__ */ jsxs7(
                "select",
                {
                  className: "mb-input mb-select",
                  "aria-label": "Search folder",
                  value: state.searchFilters.folderId,
                  onChange: (event) => actions.setSearchFilter("folderId", event.target.value),
                  children: [
                    /* @__PURE__ */ jsx9("option", { value: "", children: "All folders" }),
                    /* @__PURE__ */ jsxs7("option", { value: CURRENT_FOLDER_SCOPE, children: [
                      "Current folder (",
                      selectedFolder?.name ?? "\u2014",
                      ")"
                    ] }),
                    state.folders.map((folder) => /* @__PURE__ */ jsx9("option", { value: folder.id, children: folder.name }, folder.id))
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs7("div", { className: "mb-field", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-label", children: "Status" }),
              /* @__PURE__ */ jsx9(
                SegmentedControl,
                {
                  ariaLabel: "Search read status",
                  options: SEARCH_STATUS_OPTIONS,
                  value: state.searchFilters.status,
                  onChange: (value) => actions.setSearchFilter("status", value)
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "mb-advanced-actions", children: [
            /* @__PURE__ */ jsxs7("label", { className: "mb-check-row", children: [
              /* @__PURE__ */ jsx9(
                "input",
                {
                  type: "checkbox",
                  checked: state.searchFilters.hasAttachment,
                  onChange: (event) => actions.setSearchFilter("hasAttachment", event.target.checked)
                }
              ),
              "Has attachment"
            ] }),
            /* @__PURE__ */ jsx9("div", { className: "mb-reader-spacer" }),
            /* @__PURE__ */ jsx9(Button, { variant: "ghost", compact: true, onClick: actions.clearSearch, children: "Clear filters" }),
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "primary",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "search", size: 14 }),
                onClick: actions.runSearch,
                children: "Search"
              }
            )
          ] })
        ] }) : null
      ] }),
      /* @__PURE__ */ jsxs7(BentoCard, { className: "mb-nav", ariaLabel: "Mailbox navigation", children: [
        /* @__PURE__ */ jsxs7("div", { className: "mb-brand-block", children: [
          /* @__PURE__ */ jsx9("div", { className: "mb-brand-tile", children: /* @__PURE__ */ jsx9(Icon, { name: "mail", size: 80, className: "mb-brand-glyph" }) }),
          /* @__PURE__ */ jsxs7("div", { className: "mb-brand-label", children: [
            /* @__PURE__ */ jsx9("span", { className: "mb-brand-name", children: "Mailbox" }),
            /* @__PURE__ */ jsx9("span", { className: "mb-brand-meta", children: "Zoho Mail" })
          ] })
        ] }),
        state.accounts.length > 1 ? /* @__PURE__ */ jsxs7("div", { className: "mb-account-card", children: [
          /* @__PURE__ */ jsx9("span", { className: "mb-avatar", children: initials2(selectedAccount?.displayName ?? "Z") }),
          /* @__PURE__ */ jsx9(
            "select",
            {
              className: "mb-account-select",
              "aria-label": "Switch Zoho account",
              value: state.selectedAccountId,
              onChange: (event) => actions.selectAccount(event.target.value),
              children: state.accounts.map((account) => /* @__PURE__ */ jsx9("option", { value: account.accountId, children: account.displayName }, account.accountId))
            }
          )
        ] }) : /* @__PURE__ */ jsxs7("div", { className: "mb-account-card", "aria-label": "Zoho account", children: [
          /* @__PURE__ */ jsx9("span", { className: "mb-avatar", children: initials2(selectedAccount?.displayName ?? "Z") }),
          /* @__PURE__ */ jsxs7("span", { className: "mb-account-copy", children: [
            /* @__PURE__ */ jsx9("span", { className: "mb-account-name", children: selectedAccount?.displayName || "No account connected" }),
            /* @__PURE__ */ jsx9("span", { className: "mb-account-meta", children: selectedAccount?.email || "Zoho Mail \xB7 MCP" })
          ] })
        ] }),
        /* @__PURE__ */ jsx9(
          Button,
          {
            className: "mb-nav-compose",
            variant: "primary",
            icon: /* @__PURE__ */ jsx9(Icon, { name: "compose", size: 15 }),
            onClick: () => openCompose("new"),
            children: "Compose"
          }
        ),
        /* @__PURE__ */ jsxs7("div", { children: [
          /* @__PURE__ */ jsx9("div", { className: "mb-section-label", children: "Folders" }),
          /* @__PURE__ */ jsx9("div", { className: "mb-nav-list", role: "navigation", "aria-label": "Folders", children: state.folders.length === 0 && !loading ? /* @__PURE__ */ jsx9("span", { className: "mb-empty-state__text", children: "No folders loaded." }) : state.folders.map((folder) => {
            const active = folder.id === state.selectedFolderId && !state.searchActive;
            return /* @__PURE__ */ jsxs7(
              "button",
              {
                type: "button",
                className: `mb-folder-row ${active ? "is-active" : ""}`.trim(),
                "aria-current": active ? "page" : void 0,
                onClick: () => actions.selectFolder(folder.id),
                children: [
                  /* @__PURE__ */ jsx9("span", { className: "mb-folder-icon", children: /* @__PURE__ */ jsx9(Icon, { name: folder.icon, size: 15 }) }),
                  /* @__PURE__ */ jsx9("span", { children: folder.name })
                ]
              },
              folder.id
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs7("div", { className: "mb-nav-footer", children: [
          /* @__PURE__ */ jsxs7("div", { className: "mb-status-row", children: [
            /* @__PURE__ */ jsx9("span", { className: `mb-status-dot mb-status-dot--${statusTone}`, "aria-hidden": "true" }),
            /* @__PURE__ */ jsx9("span", { children: "Zoho MCP" }),
            /* @__PURE__ */ jsx9("span", { className: "mb-status-meta", children: statusLabel })
          ] }),
          /* @__PURE__ */ jsx9("span", { className: "mb-brand-meta", children: accountCount === 1 ? "1 account" : `${accountCount} accounts` })
        ] })
      ] }),
      /* @__PURE__ */ jsxs7(BentoCard, { className: "mb-list", ariaLabel: "Message list", children: [
        /* @__PURE__ */ jsxs7("div", { className: "mb-list-header", children: [
          /* @__PURE__ */ jsxs7("div", { className: "mb-list-title-row", children: [
            /* @__PURE__ */ jsx9("h2", { className: "mb-list-title", children: state.searchActive ? "Search results" : selectedFolder?.name ?? "Mailbox" }),
            state.searchActive ? /* @__PURE__ */ jsx9(Button, { variant: "ghost", compact: true, onClick: actions.clearSearch, children: "Clear search" }) : /* @__PURE__ */ jsxs7("span", { className: "mb-list-meta", children: [
              unreadCount,
              " UNREAD"
            ] })
          ] }),
          state.searchActive ? /* @__PURE__ */ jsxs7("div", { className: "mb-search-summary", role: "status", children: [
            /* @__PURE__ */ jsx9(Icon, { name: "search", size: 13 }),
            /* @__PURE__ */ jsxs7("span", { children: [
              state.messages.length,
              " found \xB7",
              " ",
              describeSearchFilters(state.searchFilters, state.folders, selectedFolder),
              state.searchExplanation ? ` \xB7 AI: ${state.searchExplanation}` : ""
            ] })
          ] }) : /* @__PURE__ */ jsxs7("div", { className: "mb-list-controls", children: [
            /* @__PURE__ */ jsx9(
              SegmentedControl,
              {
                ariaLabel: "Filter messages",
                options: FILTER_OPTIONS,
                value: state.filter,
                onChange: actions.setFilter
              }
            ),
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "secondary",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                disabled: state.digestLoading || unreadCount === 0,
                onClick: actions.summarizeInbox,
                children: state.digestLoading ? "Summarizing\u2026" : "Digest"
              }
            )
          ] })
        ] }),
        state.digestLoading || state.digest || state.digestError ? /* @__PURE__ */ jsxs7("section", { className: "mb-digest", "aria-label": "AI inbox digest", children: [
          /* @__PURE__ */ jsxs7("div", { className: "mb-digest-head", children: [
            /* @__PURE__ */ jsxs7("span", { className: "mb-summary-title", children: [
              /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
              "AI inbox digest"
            ] }),
            state.digest?.model ? /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: state.digest.model }) : null,
            /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
            /* @__PURE__ */ jsx9(
              "button",
              {
                type: "button",
                className: "mb-chip-remove",
                "aria-label": "Dismiss AI inbox digest",
                title: "Dismiss digest",
                onClick: actions.dismissDigest,
                children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 11 })
              }
            )
          ] }),
          state.digestLoading ? /* @__PURE__ */ jsxs7(
            "div",
            {
              className: "mb-summary-loading",
              "aria-label": "Summarizing unread mail",
              "aria-busy": "true",
              children: [
                /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" }),
                /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line" }),
                /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--short" })
              ]
            }
          ) : state.digestError ? /* @__PURE__ */ jsx9(
            Banner,
            {
              tone: "danger",
              action: /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  className: "mb-banner__button",
                  onClick: actions.summarizeInbox,
                  children: "Retry"
                }
              ),
              children: state.digestError.message
            }
          ) : state.digest ? /* @__PURE__ */ jsxs7(Fragment3, { children: [
            /* @__PURE__ */ jsx9("p", { className: "mb-summary-tldr", children: state.digest.tldr }),
            state.digest.highlights.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
              /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Highlights" }),
              /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.digest.highlights.map((highlight, index) => /* @__PURE__ */ jsx9("li", { children: highlight }, index)) })
            ] }) : null,
            state.digest.actionItems.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
              /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Action items" }),
              /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.digest.actionItems.map((item, index) => /* @__PURE__ */ jsx9("li", { children: item }, index)) })
            ] }) : null,
            state.digest.dates.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
              /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Dates" }),
              /* @__PURE__ */ jsx9("div", { className: "mb-summary-dates", children: state.digest.dates.map((date, index) => /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                /* @__PURE__ */ jsx9(Icon, { name: "clock", size: 10 }),
                date
              ] }, index)) })
            ] }) : null,
            /* @__PURE__ */ jsxs7("div", { className: "mb-summary-foot", children: [
              /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 12 }),
              /* @__PURE__ */ jsx9("span", { children: "Generated by Hermes AI. Review before acting on it." })
            ] })
          ] }) : null
        ] }) : null,
        /* @__PURE__ */ jsx9("div", { className: "mb-message-list", role: "list", "aria-busy": loading, children: loading ? /* @__PURE__ */ jsx9(ListSkeleton, {}) : listError ? /* @__PURE__ */ jsx9(
          EmptyState,
          {
            icon: isReauth ? "alert" : state.searchActive ? "search" : "mail",
            title: errorTitle(listError),
            text: listError.message,
            action: /* @__PURE__ */ jsxs7("div", { className: "mb-empty-state__actions", children: [
              /* @__PURE__ */ jsx9(
                Button,
                {
                  variant: "secondary",
                  compact: true,
                  icon: /* @__PURE__ */ jsx9(Icon, { name: "refresh", size: 14 }),
                  onClick: state.searchActive ? actions.runSearch : actions.refresh,
                  children: "Retry"
                }
              ),
              state.searchActive ? /* @__PURE__ */ jsx9(Button, { variant: "ghost", compact: true, onClick: actions.clearSearch, children: "Clear search" }) : null
            ] })
          }
        ) : state.accounts.length === 0 ? /* @__PURE__ */ jsx9(
          EmptyState,
          {
            icon: "mail",
            title: "No Zoho account connected",
            text: "Reconnect Zoho Mail in Hermes MCP settings, then refresh.",
            action: /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "secondary",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "refresh", size: 14 }),
                onClick: actions.refresh,
                children: "Refresh"
              }
            )
          }
        ) : state.folders.length === 0 ? /* @__PURE__ */ jsx9(
          EmptyState,
          {
            icon: "folder",
            title: "No folders found",
            text: "The Zoho account returned no mail folders.",
            action: /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "secondary",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "refresh", size: 14 }),
                onClick: actions.refresh,
                children: "Refresh"
              }
            )
          }
        ) : visibleMessages.length === 0 ? /* @__PURE__ */ jsx9(EmptyState, { icon: "inbox", title: listEmptyTitle, text: listEmptyText }) : visibleMessages.map((message) => {
          const selected = message.id === state.selectedMessageId;
          return /* @__PURE__ */ jsx9("div", { className: "mb-message-item", role: "listitem", children: /* @__PURE__ */ jsxs7(
            "button",
            {
              type: "button",
              className: `mb-message-row ${selected ? "is-selected" : ""} ${message.unread ? "is-unread" : ""}`.replace(/\s+/g, " ").trim(),
              "aria-current": selected ? "true" : void 0,
              onClick: () => actions.selectMessage(message.id),
              children: [
                /* @__PURE__ */ jsxs7("span", { className: "mb-message-top", children: [
                  /* @__PURE__ */ jsx9("span", { className: "mb-unread-dot", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsx9("span", { className: "mb-message-sender", children: message.senderName }),
                  /* @__PURE__ */ jsx9("span", { className: "mb-message-time", children: messageTimeLabel(message) })
                ] }),
                /* @__PURE__ */ jsx9("span", { className: "mb-message-subject", children: message.subject }),
                /* @__PURE__ */ jsx9("span", { className: "mb-message-snippet", children: message.snippet || "No preview available." }),
                message.hasAttachment || state.searchActive && message.folderName ? /* @__PURE__ */ jsxs7("span", { className: "mb-message-tags", children: [
                  message.hasAttachment ? /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                    /* @__PURE__ */ jsx9(Icon, { name: "attachment", size: 10 }),
                    "Attachment"
                  ] }) : null,
                  state.searchActive && message.folderName ? /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                    /* @__PURE__ */ jsx9(Icon, { name: "folder", size: 10 }),
                    message.folderName
                  ] }) : null
                ] }) : null
              ]
            }
          ) }, message.id);
        }) }),
        /* @__PURE__ */ jsxs7("div", { className: "mb-list-footer", children: [
          /* @__PURE__ */ jsxs7("span", { children: [
            "Showing ",
            visibleMessages.length,
            " of ",
            state.messages.length,
            " loaded"
          ] }),
          state.nextPageToken ? /* @__PURE__ */ jsx9(
            Button,
            {
              variant: "ghost",
              compact: true,
              disabled: state.loadingMore,
              onClick: actions.loadMore,
              children: state.loadingMore ? "Loading\u2026" : "Load more"
            }
          ) : /* @__PURE__ */ jsx9("span", { children: state.messages.length ? "Up to date" : "No messages" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs7(BentoCard, { className: "mb-reader", sheen: false, ariaLabel: "Message reader", children: [
        /* @__PURE__ */ jsxs7("div", { className: "mb-reader-toolbar", children: [
          /* @__PURE__ */ jsx9(
            Button,
            {
              variant: "secondary",
              compact: true,
              icon: /* @__PURE__ */ jsx9(Icon, { name: "reply", size: 15 }),
              title: "Reply",
              "aria-label": "Reply",
              disabled: !selectedMessage,
              onClick: () => {
                if (selectedMessage) openCompose("reply", selectedMessage);
              },
              children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: "Reply" })
            }
          ),
          /* @__PURE__ */ jsx9(
            Button,
            {
              variant: "secondary",
              compact: true,
              icon: /* @__PURE__ */ jsx9(Icon, { name: "forward", size: 15 }),
              title: "Forward",
              "aria-label": "Forward",
              disabled: !selectedMessage,
              onClick: () => {
                if (selectedMessage) openCompose("forward", selectedMessage);
              },
              children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: "Forward" })
            }
          ),
          isDraftsFolder && selectedMessage ? /* @__PURE__ */ jsx9(
            Button,
            {
              variant: "primary",
              compact: true,
              icon: /* @__PURE__ */ jsx9(Icon, { name: "draft", size: 15 }),
              disabled: state.actionBusy === "edit-draft",
              onClick: () => actions.editDraft(selectedMessage.id),
              children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: state.actionBusy === "edit-draft" ? "Opening\u2026" : "Edit draft" })
            }
          ) : null,
          /* @__PURE__ */ jsx9(
            Button,
            {
              variant: "secondary",
              compact: true,
              icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 15 }),
              title: "Summarize with AI",
              "aria-label": "Summarize with AI",
              disabled: !selectedMessage || state.summaryLoading,
              onClick: actions.summarize,
              children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: state.summaryLoading ? "Summarizing\u2026" : "Summarize" })
            }
          ),
          selectedMessage ? /* @__PURE__ */ jsxs7(Fragment3, { children: [
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "ghost",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "mail", size: 15 }),
                title: selectedMessage.unread ? "Mark as read" : "Mark as unread",
                "aria-label": selectedMessage.unread ? "Mark as read" : "Mark as unread",
                disabled: Boolean(state.actionBusy),
                onClick: () => actions.markRead(selectedMessage.unread),
                children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: selectedMessage.unread ? "Mark read" : "Mark unread" })
              }
            ),
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "ghost",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: "archive", size: 15 }),
                title: isArchiveFolder ? "Unarchive" : "Archive",
                "aria-label": isArchiveFolder ? "Unarchive" : "Archive",
                disabled: Boolean(state.actionBusy),
                onClick: () => actions.archive(!isArchiveFolder),
                children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: isArchiveFolder ? "Unarchive" : "Archive" })
              }
            ),
            /* @__PURE__ */ jsx9(
              Button,
              {
                variant: "ghost",
                compact: true,
                icon: /* @__PURE__ */ jsx9(Icon, { name: isTrashFolder ? "restore" : "trash", size: 15 }),
                title: isTrashFolder ? "Restore from Trash" : "Move to Trash",
                "aria-label": isTrashFolder ? "Restore from Trash" : "Move to Trash",
                disabled: Boolean(state.actionBusy),
                onClick: isTrashFolder ? actions.restore : actions.trash,
                children: /* @__PURE__ */ jsx9("span", { className: "mb-btn-label", children: isTrashFolder ? "Restore" : "Trash" })
              }
            )
          ] }) : null,
          /* @__PURE__ */ jsx9("div", { className: "mb-reader-spacer" }),
          /* @__PURE__ */ jsx9(
            "button",
            {
              type: "button",
              className: `mb-icon-button ${state.organizeOpen ? "is-active" : ""}`.trim(),
              "aria-label": "Organize message",
              "aria-expanded": state.organizeOpen,
              title: "Organize message",
              onClick: actions.toggleOrganize,
              children: /* @__PURE__ */ jsx9(Icon, { name: "more", size: 16 })
            }
          )
        ] }),
        state.organizeOpen && organizeTargetIds.length ? /* @__PURE__ */ jsx9(
          OrganizePanel,
          {
            messageIds: organizeTargetIds,
            selectedMessage,
            folders: state.folders,
            currentFolderId: state.selectedFolderId,
            labels: state.labels,
            labelsLoading: state.labelsLoading,
            labelsError: state.labelsError,
            actionBusy: state.actionBusy,
            onClose: actions.closeOrganize,
            onMove: actions.moveSelected,
            onApplyFlag: actions.applyFlagToSelected,
            onApplyLabels: actions.applyLabelsToSelected,
            onCreateLabel: actions.createLabel
          }
        ) : null,
        /* @__PURE__ */ jsxs7("div", { className: "mb-reader-scroll", "aria-busy": state.loadingDetail, children: [
          state.actionError ? /* @__PURE__ */ jsx9(
            Banner,
            {
              tone: "danger",
              action: /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  className: "mb-banner__button",
                  onClick: actions.dismissActionError,
                  children: "Dismiss"
                }
              ),
              children: state.actionError.message
            }
          ) : null,
          state.detailError ? /* @__PURE__ */ jsx9(
            Banner,
            {
              tone: "danger",
              action: /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  className: "mb-banner__button",
                  onClick: actions.refresh,
                  children: "Retry"
                }
              ),
              children: state.detailError.message
            }
          ) : null,
          state.loadingDetail && !selectedMessage ? /* @__PURE__ */ jsx9(ReaderSkeleton, {}) : !selectedMessage ? /* @__PURE__ */ jsx9(
            EmptyState,
            {
              icon: "mail",
              title: "Select a message",
              text: "Choose a message from the list to read it here."
            }
          ) : /* @__PURE__ */ jsxs7(Fragment3, { children: [
            /* @__PURE__ */ jsx9("h2", { className: "mb-reader-subject", children: selectedMessage.subject }),
            /* @__PURE__ */ jsxs7("div", { className: "mb-reader-meta", children: [
              /* @__PURE__ */ jsx9("span", { className: "mb-reader-avatar", "aria-hidden": "true", children: initials2(selectedMessage.senderName) }),
              /* @__PURE__ */ jsxs7("span", { className: "mb-reader-from", children: [
                /* @__PURE__ */ jsx9("span", { className: "mb-reader-name", children: selectedMessage.senderName }),
                /* @__PURE__ */ jsx9("span", { className: "mb-reader-address", children: selectedMessage.senderEmail })
              ] }),
              /* @__PURE__ */ jsxs7("span", { className: "mb-reader-time", children: [
                formatDetailTime(selectedMessage.receivedAt),
                /* @__PURE__ */ jsx9("br", {}),
                "to me"
              ] })
            ] }),
            /* @__PURE__ */ jsxs7("div", { className: "mb-ai-tools", role: "group", "aria-label": "AI tools", children: [
              /* @__PURE__ */ jsx9(
                Button,
                {
                  variant: "ghost",
                  compact: true,
                  icon: /* @__PURE__ */ jsx9(Icon, { name: "globe", size: 14 }),
                  "aria-expanded": state.translateOpen,
                  onClick: actions.toggleTranslate,
                  children: state.translateOpen ? "Close translate" : "Translate"
                }
              ),
              /* @__PURE__ */ jsx9(
                Button,
                {
                  variant: "ghost",
                  compact: true,
                  icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                  disabled: state.quickRepliesLoading,
                  onClick: actions.suggestQuickReplies,
                  children: state.quickRepliesLoading ? "Suggesting\u2026" : "Quick replies"
                }
              )
            ] }),
            state.translateOpen ? /* @__PURE__ */ jsxs7("section", { className: "mb-translate", "aria-label": "AI translate", children: [
              /* @__PURE__ */ jsxs7("div", { className: "mb-translate-head", children: [
                /* @__PURE__ */ jsxs7("span", { className: "mb-summary-title", children: [
                  /* @__PURE__ */ jsx9(Icon, { name: "globe", size: 14 }),
                  "Translate email"
                ] }),
                state.translation?.model ? /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: state.translation.model }) : null,
                /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
                /* @__PURE__ */ jsx9(
                  "button",
                  {
                    type: "button",
                    className: "mb-chip-remove",
                    "aria-label": "Close translate",
                    title: "Close translate",
                    onClick: actions.toggleTranslate,
                    children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 11 })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs7("div", { className: "mb-translate-row", children: [
                /* @__PURE__ */ jsx9(
                  "select",
                  {
                    className: "mb-input mb-select",
                    "aria-label": "Target language",
                    value: state.translateLanguage,
                    onChange: (event) => actions.setTranslateLanguage(event.target.value),
                    children: TRANSLATE_LANGUAGES.map((language) => /* @__PURE__ */ jsx9("option", { value: language, children: language }, language))
                  }
                ),
                /* @__PURE__ */ jsx9(
                  Button,
                  {
                    variant: "secondary",
                    compact: true,
                    icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                    disabled: state.translationLoading,
                    onClick: actions.translateSelected,
                    children: state.translationLoading ? "Translating\u2026" : "Translate"
                  }
                )
              ] }),
              state.translationError ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "danger",
                  action: /* @__PURE__ */ jsx9(
                    "button",
                    {
                      type: "button",
                      className: "mb-banner__button",
                      onClick: actions.translateSelected,
                      children: "Retry"
                    }
                  ),
                  children: state.translationError.message
                }
              ) : null,
              state.translation ? /* @__PURE__ */ jsx9("div", { className: "mb-translate-result", children: /* @__PURE__ */ jsx9("p", { children: state.translation.text }) }) : null
            ] }) : null,
            state.quickRepliesLoading || state.quickReplies || state.quickRepliesError ? /* @__PURE__ */ jsxs7("section", { className: "mb-quick-replies", "aria-label": "AI quick replies", children: [
              /* @__PURE__ */ jsxs7("div", { className: "mb-quick-replies-head", children: [
                /* @__PURE__ */ jsxs7("span", { className: "mb-summary-title", children: [
                  /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                  "Quick replies"
                ] }),
                /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
                /* @__PURE__ */ jsx9(
                  "button",
                  {
                    type: "button",
                    className: "mb-chip-remove",
                    "aria-label": "Dismiss quick replies",
                    title: "Dismiss quick replies",
                    onClick: actions.dismissQuickReplies,
                    children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 11 })
                  }
                )
              ] }),
              state.quickRepliesLoading ? /* @__PURE__ */ jsxs7(
                "div",
                {
                  className: "mb-summary-loading",
                  "aria-label": "Suggesting quick replies",
                  "aria-busy": "true",
                  children: [
                    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line" }),
                    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" })
                  ]
                }
              ) : state.quickRepliesError ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "danger",
                  action: /* @__PURE__ */ jsx9(
                    "button",
                    {
                      type: "button",
                      className: "mb-banner__button",
                      onClick: actions.suggestQuickReplies,
                      children: "Retry"
                    }
                  ),
                  children: state.quickRepliesError.message
                }
              ) : state.quickReplies ? /* @__PURE__ */ jsx9("div", { className: "mb-quick-reply-list", children: state.quickReplies.map((reply, index) => /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  className: "mb-quick-reply",
                  onClick: () => {
                    openCompose("reply", selectedMessage, void 0, reply);
                    actions.dismissQuickReplies();
                  },
                  children: reply
                },
                index
              )) }) : null
            ] }) : null,
            state.summaryLoading || state.summary || state.summaryError ? /* @__PURE__ */ jsxs7("section", { className: "mb-summary", "aria-label": "AI summary", children: [
              /* @__PURE__ */ jsxs7("div", { className: "mb-summary-head", children: [
                /* @__PURE__ */ jsxs7("span", { className: "mb-summary-title", children: [
                  /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                  "AI summary"
                ] }),
                state.summary?.model ? /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: state.summary.model }) : null,
                /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
                /* @__PURE__ */ jsx9(
                  "button",
                  {
                    type: "button",
                    className: "mb-chip-remove",
                    "aria-label": "Dismiss AI summary",
                    title: "Dismiss summary",
                    onClick: actions.dismissSummary,
                    children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 11 })
                  }
                )
              ] }),
              state.summaryLoading ? /* @__PURE__ */ jsxs7(
                "div",
                {
                  className: "mb-summary-loading",
                  "aria-label": "Summarizing email",
                  "aria-busy": "true",
                  children: [
                    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" }),
                    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line" }),
                    /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--short" })
                  ]
                }
              ) : state.summaryError ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "danger",
                  action: /* @__PURE__ */ jsx9(
                    "button",
                    {
                      type: "button",
                      className: "mb-banner__button",
                      onClick: actions.summarize,
                      children: "Retry"
                    }
                  ),
                  children: state.summaryError.message
                }
              ) : state.summary ? /* @__PURE__ */ jsxs7(Fragment3, { children: [
                /* @__PURE__ */ jsx9("p", { className: "mb-summary-tldr", children: state.summary.tldr }),
                state.summary.keyPoints.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                  /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Key points" }),
                  /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.summary.keyPoints.map((point, index) => /* @__PURE__ */ jsx9("li", { children: point }, index)) })
                ] }) : null,
                state.summary.actionItems.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                  /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Action items" }),
                  /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.summary.actionItems.map((item, index) => /* @__PURE__ */ jsx9("li", { children: item }, index)) })
                ] }) : null,
                state.summary.dates.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                  /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Dates" }),
                  /* @__PURE__ */ jsx9("div", { className: "mb-summary-dates", children: state.summary.dates.map((date, index) => /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                    /* @__PURE__ */ jsx9(Icon, { name: "clock", size: 10 }),
                    date
                  ] }, index)) })
                ] }) : null,
                /* @__PURE__ */ jsxs7("div", { className: "mb-summary-foot", children: [
                  /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 12 }),
                  /* @__PURE__ */ jsx9("span", { children: "Generated by Hermes AI. Review before acting on it." })
                ] })
              ] }) : null
            ] }) : null,
            activeThreadId ? /* @__PURE__ */ jsxs7("section", { className: "mb-thread", "aria-label": "Conversation", children: [
              /* @__PURE__ */ jsxs7(
                "button",
                {
                  type: "button",
                  className: "mb-thread-toggle",
                  "aria-expanded": state.conversationOpen,
                  onClick: actions.toggleConversation,
                  children: [
                    /* @__PURE__ */ jsx9("span", { className: "mb-thread-toggle__icon", children: /* @__PURE__ */ jsx9(Icon, { name: "thread", size: 15 }) }),
                    /* @__PURE__ */ jsx9("span", { className: "mb-thread-toggle__label", children: "Conversation" }),
                    state.conversation?.info ? /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                      state.conversation.info.count,
                      " ",
                      state.conversation.info.count === 1 ? "message" : "messages"
                    ] }) : /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: "Thread" }),
                    state.conversation?.info?.unread ? /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: "Unread" }) : null,
                    /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
                    /* @__PURE__ */ jsx9(
                      Icon,
                      {
                        name: "chevron",
                        size: 16,
                        className: `mb-chevron ${state.conversationOpen ? "is-open" : ""}`.trim()
                      }
                    )
                  ]
                }
              ),
              state.conversationOpen ? /* @__PURE__ */ jsx9("div", { className: "mb-thread-body", children: state.conversationLoading && !state.conversation ? /* @__PURE__ */ jsxs7("div", { className: "mb-thread-loading", "aria-busy": "true", children: [
                /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" }),
                /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--short" })
              ] }) : state.conversationError ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "danger",
                  action: /* @__PURE__ */ jsx9(
                    "button",
                    {
                      type: "button",
                      className: "mb-banner__button",
                      onClick: actions.reloadConversation,
                      children: "Retry"
                    }
                  ),
                  children: state.conversationError.message
                }
              ) : state.conversation ? /* @__PURE__ */ jsxs7(Fragment3, { children: [
                /* @__PURE__ */ jsxs7("div", { className: "mb-thread-head", children: [
                  /* @__PURE__ */ jsxs7("div", { className: "mb-thread-summary", children: [
                    /* @__PURE__ */ jsx9("strong", { children: state.conversation.info.subject || selectedMessage.subject }),
                    /* @__PURE__ */ jsxs7("span", { className: "mb-thread-meta", children: [
                      state.conversation.info.count,
                      " messages \xB7",
                      " ",
                      state.conversation.info.unreadCount,
                      " unread"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs7("div", { className: "mb-thread-actions", children: [
                    /* @__PURE__ */ jsx9(
                      Button,
                      {
                        variant: "secondary",
                        compact: true,
                        icon: /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                        disabled: state.threadSummaryLoading,
                        onClick: actions.summarizeThread,
                        children: state.threadSummaryLoading ? "Summarizing\u2026" : "Summarize thread"
                      }
                    ),
                    /* @__PURE__ */ jsx9(
                      Button,
                      {
                        variant: "ghost",
                        compact: true,
                        icon: /* @__PURE__ */ jsx9(Icon, { name: "mail", size: 14 }),
                        disabled: Boolean(state.actionBusy) || !state.conversation.info.unread,
                        onClick: () => actions.markThreadRead(true),
                        children: "Mark thread read"
                      }
                    ),
                    /* @__PURE__ */ jsx9(
                      Button,
                      {
                        variant: "ghost",
                        compact: true,
                        icon: /* @__PURE__ */ jsx9(Icon, { name: "mail", size: 14 }),
                        disabled: Boolean(state.actionBusy) || state.conversation.info.unread,
                        onClick: () => actions.markThreadRead(false),
                        children: "Mark thread unread"
                      }
                    )
                  ] })
                ] }),
                state.threadSummaryLoading || state.threadSummary || state.threadSummaryError ? /* @__PURE__ */ jsxs7(
                  "section",
                  {
                    className: "mb-summary mb-thread-summary",
                    "aria-label": "AI thread summary",
                    children: [
                      /* @__PURE__ */ jsxs7("div", { className: "mb-summary-head", children: [
                        /* @__PURE__ */ jsxs7("span", { className: "mb-summary-title", children: [
                          /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 14 }),
                          "AI thread summary"
                        ] }),
                        state.threadSummary?.model ? /* @__PURE__ */ jsx9("span", { className: "mb-tag", children: state.threadSummary.model }) : null,
                        /* @__PURE__ */ jsx9("span", { className: "mb-reader-spacer" }),
                        /* @__PURE__ */ jsx9(
                          "button",
                          {
                            type: "button",
                            className: "mb-chip-remove",
                            "aria-label": "Dismiss AI thread summary",
                            title: "Dismiss thread summary",
                            onClick: actions.dismissThreadSummary,
                            children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 11 })
                          }
                        )
                      ] }),
                      state.threadSummaryLoading ? /* @__PURE__ */ jsxs7(
                        "div",
                        {
                          className: "mb-summary-loading",
                          "aria-label": "Summarizing thread",
                          "aria-busy": "true",
                          children: [
                            /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--medium" }),
                            /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line" }),
                            /* @__PURE__ */ jsx9("div", { className: "mb-skeleton mb-skeleton--line mb-skeleton--short" })
                          ]
                        }
                      ) : state.threadSummaryError ? /* @__PURE__ */ jsx9(
                        Banner,
                        {
                          tone: "danger",
                          action: /* @__PURE__ */ jsx9(
                            "button",
                            {
                              type: "button",
                              className: "mb-banner__button",
                              onClick: actions.summarizeThread,
                              children: "Retry"
                            }
                          ),
                          children: state.threadSummaryError.message
                        }
                      ) : state.threadSummary ? /* @__PURE__ */ jsxs7(Fragment3, { children: [
                        /* @__PURE__ */ jsx9("p", { className: "mb-summary-tldr", children: state.threadSummary.tldr }),
                        state.threadSummary.keyPoints.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                          /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Key points" }),
                          /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.threadSummary.keyPoints.map((point, index) => /* @__PURE__ */ jsx9("li", { children: point }, index)) })
                        ] }) : null,
                        state.threadSummary.actionItems.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                          /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Action items" }),
                          /* @__PURE__ */ jsx9("ul", { className: "mb-summary-list", children: state.threadSummary.actionItems.map((item, index) => /* @__PURE__ */ jsx9("li", { children: item }, index)) })
                        ] }) : null,
                        state.threadSummary.pending ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                          /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Pending" }),
                          /* @__PURE__ */ jsx9("p", { className: "mb-summary-pending", children: state.threadSummary.pending })
                        ] }) : null,
                        state.threadSummary.dates.length ? /* @__PURE__ */ jsxs7("div", { className: "mb-summary-block", children: [
                          /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Dates" }),
                          /* @__PURE__ */ jsx9("div", { className: "mb-summary-dates", children: state.threadSummary.dates.map((date, index) => /* @__PURE__ */ jsxs7("span", { className: "mb-tag", children: [
                            /* @__PURE__ */ jsx9(Icon, { name: "clock", size: 10 }),
                            date
                          ] }, index)) })
                        ] }) : null,
                        /* @__PURE__ */ jsxs7("div", { className: "mb-summary-foot", children: [
                          /* @__PURE__ */ jsx9(Icon, { name: "sparkles", size: 12 }),
                          /* @__PURE__ */ jsx9("span", { children: "Generated by Hermes AI. Review before acting on it." })
                        ] })
                      ] }) : null
                    ]
                  }
                ) : null,
                /* @__PURE__ */ jsx9("ol", { className: "mb-thread-list", children: state.conversation.messages.map((threadMessage) => {
                  const current = threadMessage.id === state.selectedMessageId;
                  return /* @__PURE__ */ jsx9("li", { children: /* @__PURE__ */ jsxs7(
                    "button",
                    {
                      type: "button",
                      className: `mb-thread-item ${current ? "is-current" : ""} ${threadMessage.unread ? "is-unread" : ""}`.replace(/\s+/g, " ").trim(),
                      "aria-current": current ? "true" : void 0,
                      onClick: () => actions.selectMessage(threadMessage.id),
                      children: [
                        /* @__PURE__ */ jsx9("span", { className: "mb-unread-dot", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxs7("span", { className: "mb-thread-item__copy", children: [
                          /* @__PURE__ */ jsxs7("span", { className: "mb-thread-item__top", children: [
                            /* @__PURE__ */ jsx9("span", { className: "mb-thread-item__sender", children: threadMessage.senderName }),
                            /* @__PURE__ */ jsx9("span", { className: "mb-thread-item__time", children: messageTimeLabel(threadMessage) })
                          ] }),
                          /* @__PURE__ */ jsx9("span", { className: "mb-thread-item__subject", children: threadMessage.subject }),
                          /* @__PURE__ */ jsx9("span", { className: "mb-thread-item__snippet", children: threadMessage.snippet || "No preview available." })
                        ] })
                      ]
                    }
                  ) }, threadMessage.id);
                }) })
              ] }) : /* @__PURE__ */ jsx9("span", { className: "mb-empty-state__text", children: "No conversation details available." }) }) : null
            ] }) : null,
            selectedMessage.bodyTruncated ? /* @__PURE__ */ jsx9("div", { className: "mb-reader-banner", children: /* @__PURE__ */ jsx9(
              Banner,
              {
                tone: "warning",
                icon: "alert",
                action: /* @__PURE__ */ jsx9(
                  "button",
                  {
                    type: "button",
                    className: "mb-banner__button",
                    onClick: actions.openInZoho,
                    children: "Open in Zoho"
                  }
                ),
                children: "Message content was truncated by the MCP size limit. Showing the plain-text fallback where available."
              }
            ) }) : null,
            selectedMessage.blockedImageCount > 0 && !selectedMessage.imagesLoaded ? /* @__PURE__ */ jsx9("div", { className: "mb-reader-banner", children: /* @__PURE__ */ jsxs7(
              Banner,
              {
                tone: "info",
                icon: "alert",
                center: true,
                action: /* @__PURE__ */ jsx9(
                  Button,
                  {
                    variant: "secondary",
                    compact: true,
                    disabled: state.actionBusy === "load-images",
                    onClick: actions.loadImages,
                    children: state.actionBusy === "load-images" ? "Loading\u2026" : "Load images"
                  }
                ),
                children: [
                  "Remote images are blocked by default (",
                  selectedMessage.blockedImageCount,
                  ")."
                ]
              }
            ) }) : selectedMessage.imagesLoaded && selectedMessage.blockedImageCount > 0 ? /* @__PURE__ */ jsx9("div", { className: "mb-reader-banner", children: /* @__PURE__ */ jsxs7(Banner, { tone: "info", icon: "alert", center: true, children: [
              "Some remote images were blocked for safety (",
              selectedMessage.blockedImageCount,
              ")."
            ] }) }) : null,
            selectedMessage.bodyMode === "html" && selectedMessage.bodyHtml ? /* @__PURE__ */ jsx9(
              "div",
              {
                className: "mb-message-html",
                dangerouslySetInnerHTML: { __html: selectedMessage.bodyHtml }
              }
            ) : /* @__PURE__ */ jsx9("pre", { className: "mb-message-plain", children: selectedMessage.bodyText || "No message content." }),
            selectedMessage.hasAttachment ? /* @__PURE__ */ jsxs7("section", { className: "mb-attachments-section", "aria-label": "Attachments", children: [
              /* @__PURE__ */ jsx9("h3", { className: "mb-section-label", children: "Attachments" }),
              state.attachmentsLoading ? /* @__PURE__ */ jsx9(
                "div",
                {
                  className: "mb-skeleton mb-skeleton--line mb-skeleton--medium",
                  "aria-label": "Loading attachments",
                  "aria-busy": "true"
                }
              ) : state.attachmentsError ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "danger",
                  action: /* @__PURE__ */ jsxs7(Fragment3, { children: [
                    /* @__PURE__ */ jsx9(
                      "button",
                      {
                        type: "button",
                        className: "mb-banner__button",
                        onClick: actions.openInZoho,
                        children: "Open in Zoho"
                      }
                    ),
                    /* @__PURE__ */ jsx9(
                      "button",
                      {
                        type: "button",
                        className: "mb-banner__button",
                        onClick: actions.dismissAttachmentNotice,
                        children: "Dismiss"
                      }
                    )
                  ] }),
                  children: state.attachmentsError.message
                }
              ) : state.attachments.length ? /* @__PURE__ */ jsx9("ul", { className: "mb-attachments", children: state.attachments.map((attachment) => /* @__PURE__ */ jsxs7("li", { className: "mb-attachment", children: [
                /* @__PURE__ */ jsx9(Icon, { name: "attachment", size: 14 }),
                /* @__PURE__ */ jsxs7("span", { className: "mb-attachment__copy", children: [
                  /* @__PURE__ */ jsx9("strong", { children: attachment.name }),
                  /* @__PURE__ */ jsx9("span", { className: "mb-attachment__meta", children: formatBytes2(attachment.size) })
                ] }),
                /* @__PURE__ */ jsx9(
                  Button,
                  {
                    variant: "ghost",
                    compact: true,
                    icon: /* @__PURE__ */ jsx9(Icon, { name: "save", size: 14 }),
                    disabled: state.attachmentBusy === attachment.id,
                    onClick: () => actions.downloadAttachment(attachment),
                    children: state.attachmentBusy === attachment.id ? "Saving\u2026" : "Save"
                  }
                )
              ] }, attachment.id)) }) : /* @__PURE__ */ jsx9("span", { className: "mb-empty-state__text", children: "No downloadable attachments." }),
              state.attachmentNotice ? /* @__PURE__ */ jsx9(
                Banner,
                {
                  tone: "info",
                  icon: "check",
                  action: /* @__PURE__ */ jsx9(
                    "button",
                    {
                      type: "button",
                      className: "mb-banner__button",
                      onClick: actions.dismissAttachmentNotice,
                      children: "Dismiss"
                    }
                  ),
                  children: state.attachmentNotice
                }
              ) : null
            ] }) : null,
            /* @__PURE__ */ jsxs7("div", { className: "mb-reader-footnote", children: [
              /* @__PURE__ */ jsx9(Icon, { name: "clock", size: 13 }),
              /* @__PURE__ */ jsxs7("span", { children: [
                "Live Zoho Mail via MCP",
                selectedMessage.hasAttachment ? " \xB7 Attachment present" : ""
              ] }),
              /* @__PURE__ */ jsx9("div", { className: "mb-reader-spacer" }),
              /* @__PURE__ */ jsx9(
                "button",
                {
                  type: "button",
                  className: "mb-banner__button",
                  onClick: actions.openInZoho,
                  children: "Open in Zoho"
                }
              )
            ] })
          ] })
        ] })
      ] })
    ] }),
    composeIntent2 ? /* @__PURE__ */ jsx9(
      ComposeSheet,
      {
        account: selectedAccount ?? null,
        contacts: state.contacts,
        mode: composeIntent2.mode,
        sourceMessage: composeIntent2.sourceMessage ?? null,
        draft: composeIntent2.draft ?? null,
        initialBody: composeIntent2.initialBody ?? null,
        onClose: closeCompose,
        onSaveDraft: actions.saveDraft,
        onSend: actions.sendMail,
        onReply: actions.replyMail,
        onForward: actions.forwardMail,
        onUploadAttachment: actions.uploadAttachment,
        onDraftReply: actions.draftReply,
        onImproveDraft: actions.improveDraft,
        onSmartCompose: actions.smartCompose,
        onSuggestSubjects: actions.suggestSubjects
      },
      `${composeIntent2.mode}:${composeIntent2.sourceMessage?.id ?? composeIntent2.draft?.messageId ?? "new"}:${composeIntent2.initialBody ? "prefill" : ""}`
    ) : null,
    shortcutsOpen ? /* @__PURE__ */ jsx9(
      "div",
      {
        className: "mb-overlay",
        role: "presentation",
        onClick: () => setShortcutsOpen(false),
        children: /* @__PURE__ */ jsxs7(
          "section",
          {
            className: "mb-sheet mb-shortcuts",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Keyboard shortcuts",
            onClick: (event) => event.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxs7("header", { className: "mb-sheet-header", children: [
                /* @__PURE__ */ jsxs7("div", { children: [
                  /* @__PURE__ */ jsx9("h2", { className: "mb-sheet-title", children: "Keyboard shortcuts" }),
                  /* @__PURE__ */ jsx9("span", { className: "mb-brand-meta", children: "Husain \xB7 Mailbox" })
                ] }),
                /* @__PURE__ */ jsx9("div", { className: "mb-reader-spacer" }),
                /* @__PURE__ */ jsx9(
                  "button",
                  {
                    type: "button",
                    className: "mb-icon-button",
                    "aria-label": "Close keyboard shortcuts",
                    onClick: () => setShortcutsOpen(false),
                    children: /* @__PURE__ */ jsx9(Icon, { name: "close", size: 16 })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx9("div", { className: "mb-sheet-body", children: /* @__PURE__ */ jsx9("dl", { className: "mb-shortcut-list", children: SHORTCUTS.map((shortcut) => /* @__PURE__ */ jsxs7("div", { className: "mb-shortcut-row", children: [
                /* @__PURE__ */ jsx9("dt", { children: shortcut.keys.map((key) => /* @__PURE__ */ jsx9("kbd", { children: key }, key)) }),
                /* @__PURE__ */ jsx9("dd", { children: shortcut.label })
              ] }, shortcut.label)) }) })
            ]
          }
        )
      }
    ) : null
  ] });
}

// src/views/MailboxShell.tsx
import { jsx as jsx10 } from "react/jsx-runtime";
function MailboxShell({ ctx }) {
  const { state, actions } = useMailbox(ctx);
  return /* @__PURE__ */ jsx10(MailboxView, { state, actions });
}

// src/plugin.tsx
import { jsx as jsx11 } from "react/jsx-runtime";
var PLUGIN_ID = "mailbox";
var ROUTE_PATH = "/mailbox";
var plugin_default = {
  id: PLUGIN_ID,
  name: "Mailbox",
  register(ctx) {
    ctx.registerMany([
      {
        id: "page",
        area: ROUTES_AREA,
        data: { path: ROUTE_PATH },
        render: () => /* @__PURE__ */ jsx11(MailboxShell, { ctx })
      },
      {
        id: "nav",
        area: SIDEBAR_NAV_AREA,
        order: 55,
        data: {
          path: ROUTE_PATH,
          label: "Mailbox",
          codicon: "mail"
        }
      },
      {
        id: "open",
        area: PALETTE_AREA,
        data: {
          id: "mailbox.open",
          label: "Open Mailbox",
          keywords: ["mail", "email", "zoho", "inbox"],
          run: () => host.navigate(ROUTE_PATH)
        }
      },
      {
        id: "compose",
        area: PALETTE_AREA,
        data: {
          id: "mailbox.compose",
          label: "Compose email",
          keywords: ["mail", "email", "compose", "new", "zoho"],
          run: () => {
            openCompose("new");
            host.navigate(ROUTE_PATH);
          }
        }
      }
    ]);
    ctx.onDispose(() => {
      resetUiState();
    });
  }
};
export {
  plugin_default as default
};
