# Asterbloom

A painted 2D anime RPG for the browser. Kaia, a lantern-warden of Hearthmere, walks gardens, marshes, a ruined sky archive, and crystal caverns to restore the valley’s light before the Long Night closes.

The game is self-contained HTML, CSS, and JavaScript. It needs no backend and no login.

## Run locally

From the repository root:

```bash
cd rpg
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080) in a browser. Use a local server; opening `index.html` as a file will block the game scripts.

## Play on iPhone 15 Pro Max

1. Serve the `rpg` folder, or open the published link in **Safari**.
2. Rotate to **portrait**. The layout respects the Dynamic Island and home indicator safe areas.
3. Optional: tap the Share button, then **Add to Home Screen**. Launch Asterbloom from the icon for a full-screen lantern with no browser chrome.

Progress saves in Safari’s local storage on that phone. Use **Continue** on the title screen, or **Save Journey** in the Lantern Book.

## Controls

- **Move:** drag the lantern-stick at the lower left, or tap the ground to walk there. On a computer, arrow keys or WASD also move.
- **Talk / open / travel:** tap a person, chest, or glowing path, or stand near one and tap the action button. The button reads Talk, Open, or Go.
- **Menu:** **Menu** opens status, gear, items, arts, journal, and save.
- **Combat:** Strike, Arts, Items, Guard, and Flee (Flee is unavailable in boss fights).
- Desktop: same touch controls; a mouse works as a tap.

## Campaign

Wake the Lantern Walk, free the Reedmarsh bloom, read the Sky Archive, descend the Veil Below, and face the Eclipse Warden. Returning to Hearthmere restores Kaia’s lantern. The story ends at dawn over the valley.
