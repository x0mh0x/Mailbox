# Phase 4 — Polish, Accessibility, Verification, Install

**Status:** Polish and verification complete; desktop half is installed in the Hermes Desktop plugin mirror. The in-session Electron launch attempt was blocked by the environment's GPU process crash, so the final Capabilities → Plugins toggle must be confirmed in the user's normal desktop session.

## Accessibility and interaction polish

- Compose dialog now has a real focus trap:
  - initial focus goes to To for new/forward and to the message body for reply
  - Tab / Shift+Tab cycle within the dialog
  - focus returns to the previously focused control when the dialog closes
  - entering the send confirmation focuses Back, not the destructive action
- Added `aria-describedby` on the compose dialog and an id on its subtitle.
- Added `aria-expanded` to the Cc/Bcc toggle.
- Added explicit `aria-label`s to icon-only reader actions: Reply, Forward, Mark read/unread, Archive/Unarchive, Trash/Restore.
- Message list rows now use proper `role="listitem"` wrappers around buttons instead of overriding button semantics.
- Existing reduced-motion rules verified: transitions, skeleton animation, and scroll behavior are minimized under `prefers-reduced-motion: reduce`.
- Mobile compose overlay now uses fixed viewport positioning so the Save draft / Review & send footer stays visible.

## Verification

- Python backend tests: **33 pass**.
- Desktop UI tests: **18 pass** (7 suites), including:
  - focus/dialog ARIA and compose layout assertions
  - exact Husain brand spelling and no `Hussain`/`Husein`/`Hussein`
  - no visible `حسين` text node (mark remains the inline SVG logo)
  - listitem semantics and reader aria labels
  - reduced-motion and mobile breakpoint rules
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; `desktop/plugin.js` is 135,207 bytes with only the allowed externals.
- `node --check desktop/plugin.js` — passed.
- `hermes plugins validate .` — passed, including desktop surface lint.
- `hermes plugins doctor . --ci` — passed: 5 read-only agent tools, 0 hooks.
- Screenshots reviewed:
  - desktop dark/light
  - mobile dark/light
  - compose dark/light
  - compose mobile dark/light
- WCAG AA contrast and banned-styling tests remain green.

## Real-app stylesheet fix

The first real Hermes Desktop render exposed a gap: the Husain stylesheet was present in the source and injected by the preview harness, but was not actually mounted by the plugin runtime. The Mailbox page therefore rendered without its Bento styles.

Fixed by rendering the stylesheet through a plugin-scoped React `<style data-mailbox-design-system="husain-bento">` element inside `MailboxView`, matching the Hermes plugin convention and avoiding host DOM mutation. A regression test now asserts that the rendered Mailbox markup includes the design-system style tag and token values.

## Desktop install state

The unified plugin's desktop half was reconciled into the app-level plugin folder:

```text
~/.hermes/desktop-plugins/mailbox/plugin.js
```

It matches the workspace bundle byte-for-byte:

```text
96b7d9555b4f40740ac437105c868891  <repo-root>/desktop/plugin.js
96b7d9555b4f40740ac437105c868891  $HERMES_HOME/desktop-plugins/mailbox/plugin.js
```

### Real-app launch note

An attempt to launch the packaged Hermes Desktop app in this session reached the Electron app but failed in the environment with:

- `GPU process isn't usable. Goodbye.`
- `hermes gateway ensure produced no result` from inside Electron

The gateway itself is healthy (`hermes gateway ensure --json` reports `state: ready`). This appears to be an environment/display/GPU launch limitation rather than a Mailbox bundle error.

### Final user step

In the normal Hermes Desktop session:

1. Launch Hermes Desktop.
2. Open **Capabilities → Plugins**.
3. Enable **Mailbox** (the desktop half is opt-in per machine).
4. Open **Mailbox** from the sidebar or with the palette command **Open Mailbox**.

The agent half is already enabled, and the desktop mirror is current.
