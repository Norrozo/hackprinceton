# Phase 6: Polish

## Goal
Add progressive hint system, reset board refinement, auto-select on drag-drop, Context Thermometer shake animation, welcome/tutorial overlay, keyboard shortcuts reference, and responsive minimum viewport warning. Final QA pass.

---

## Step 6.1: Progressive Hint System

Displayed in a collapsible section in the HUD:

- Hints are defined per-scenario as an ordered array
- **Hint 1** is always visible
- **Hint 2** unlocks after 1 failed attempt
- **Hint 3** unlocks after 2 failed attempts
- Additional hints unlock progressively
- Each hint has a "reveal" button (collapsed by default, except Hint 1)
- Visual: light bulb icon, hint text in a subtle card
- Collapsed state: "Hint 2 (locked — fail 1 more time to unlock)"

---

## Step 6.2: Auto-Select on Drag-Drop

When a node is dropped onto the canvas from the palette:
1. The new node is created at the drop position
2. The node is automatically selected (`selectNode(newNode.id)`)
3. The right sidebar switches to the Inspector tab
4. The Inspector shows the new node's configuration
5. Focus goes to the first editable field (e.g., Label input)

This is critical for UX — the user should immediately be able to configure the node they just placed.

---

## Step 6.3: Context Thermometer Shake Animation

The Context Thermometer in the HUD shows how many tools are attached to the most-loaded Executor:

- **Green zone (0-5)**: Normal display
- **Yellow zone (6-9)**: Amber color, slight pulse
- **Red zone (10+)**: Red color, shake animation

CSS animation for shake:
```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
  20%, 40%, 60%, 80% { transform: translateX(2px); }
}

.thermometer-shake {
  animation: shake 0.5s ease-in-out;
}
```

Trigger shake animation whenever the value enters or increases within the red zone.

---

## Step 6.4: Welcome / Tutorial Overlay

First-time user experience (shown once, tracked in localStorage):

1. **Welcome screen**: Full-screen overlay with:
   - App title and tagline
   - Brief explanation (1-2 sentences)
   - "Get Started" button → dismisses overlay
   - "Don't show again" checkbox

2. **Optional quick tour** (stretch goal):
   - Highlight key areas: palette, canvas, inspector, HUD
   - 4-step tooltip tour
   - Skip button always visible

Store `hasSeenWelcome` in localStorage.

---

## Step 6.5: Keyboard Shortcuts

### Implemented Shortcuts:
| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Shift+Z` / `Cmd+Shift+Z` | Redo |
| `Delete` / `Backspace` | Delete selected node (if not locked) |
| `Escape` | Deselect all / close modals |
| `Ctrl+Enter` / `Cmd+Enter` | Run grading |
| `?` | Toggle keyboard shortcuts reference |

### Keyboard Shortcuts Reference Panel:
- Triggered by `?` key
- Small modal/popover listing all shortcuts
- Dismiss by pressing `?` again or `Escape`

---

## Step 6.6: Responsive Minimum Viewport Warning

The simulator requires a minimum viewport of ~1024px width:

- If viewport width < 1024px: show a full-screen overlay
- Message: "This simulator is designed for desktop screens. Please use a device with at least 1024px width."
- Icon: monitor/desktop icon from lucide-react
- The overlay prevents interaction with the simulator
- On the Scenario Select page: show a simplified mobile-friendly layout (cards still work)

---

## Step 6.7: Final QA & Edge Cases

### Edge Cases to Handle:
- Empty canvas (no nodes except Input/Output): Run should show instant results with 0 reliability
- Deleting a node that has edges: edges should be auto-removed
- Changing Router routes: handles on the node update, existing edges to removed handles are cleaned up
- Undo after Run: results should be marked stale
- Rapid clicking Run: debounce, only one evaluation at a time
- Very large graphs (20+ nodes): ensure performance is acceptable
- Browser back button: navigate back to scenario select without losing progress

### Accessibility:
- All interactive elements have appropriate ARIA labels
- Focus management for modals (trap focus, return focus on close)
- Color is not the only indicator (icons/text accompany color badges)

---

## Master Verification Checklist

### Canvas & Nodes
- [ ] All 10 node types drag from palette to canvas
- [ ] Newly dropped node is auto-selected (Inspector shows config immediately)
- [ ] Node palette filters to show only `availableNodeTypes` per scenario
- [ ] Input/Output pre-placed and locked in all scenarios
- [ ] Locked nodes show lock icon; delete attempt shows toast
- [ ] Disconnected nodes show yellow warning badge
- [ ] Edge validation rejects invalid connections with descriptive toast messages
- [ ] Router: route manager in Inspector — add/remove/rename routes, handles appear on node
- [ ] Fallback Router: success (green) and failure (red) labeled handles
- [ ] Context Gate: "Select a mode" default, orange badge if unconfigured
- [ ] JSON Schema editor: template button loads starter schema

### Live Metrics
- [ ] HUD metrics update on every graph change
- [ ] Loop detection runs live
- [ ] Score breakdown popover shows per-bonus/penalty itemization
- [ ] Context Thermometer updates and shakes in red zone

### Grading & Simulation
- [ ] Deterministic results appear instantly on Run
- [ ] Canvas locks during evaluation
- [ ] Canvas unlocks when LLM feedback arrives
- [ ] LLM failure: graceful fallback
- [ ] Graduated penalties for tool overload
- [ ] Evaluator stacking diminishing returns
- [ ] Generalized cycle detection
- [ ] Parallel branches: latency = max(branches)
- [ ] Score breakdown shows all bonuses and penalties

### Right Sidebar
- [ ] Inspector tab: shows config for selected node
- [ ] Results tab: activates after Run
- [ ] Clicking node switches to Inspector tab
- [ ] Stale results dimmed with "previous run" label

### Trace & Animation
- [ ] Trace Viewer shows step-by-step log
- [ ] Click trace step → highlights node on canvas
- [ ] Loop iterations as indented sub-steps
- [ ] Edge animation in trace order
- [ ] Parallel branches animate simultaneously

### Scenarios
- [ ] All 7 scenarios playable
- [ ] Fixer: broken architecture loads
- [ ] Architect: blank canvas with Input + Output
- [ ] Progressive hints
- [ ] Attempt counter and editorial unlock
- [ ] Editorial modal with all sections
- [ ] "Show on Canvas" — read-only optimal overlay
- [ ] Reset Board with confirmation

### Polish
- [ ] Auto-select on drag-drop
- [ ] Context Thermometer shake
- [ ] Welcome overlay (first time)
- [ ] Keyboard shortcuts work
- [ ] Keyboard shortcuts reference
- [ ] Responsive warning below 1024px
- [ ] localStorage progress persists

### Deferred to Post-MVP
- Managed Agent, Playwright MCP, BMD Spec, Rate Limiter nodes
- Code View live transpilation
- Scenarios: Echo Chamber, Telephone Game, Fact Machine, Visual Dispatcher, Editorial Board
