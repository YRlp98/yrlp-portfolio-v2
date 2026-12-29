---
description: "Lunelio brings Spotify controls to your Mac’s desktop and Notification Center."
intro: "You can see what’s playing and skip a track without switching windows."
coverAlt: "Three sizes of the Lunelio widget showing Breathing Stone by Tenno"
coverCaption: "Lunelio widgets"
platform: "macOS 14 or later"
tools: "Swift, SwiftUI, WidgetKit"
screenshots:
  themes:
    alt: "Small, medium and large Lunelio widgets in light and dark mode"
    caption: "Light and dark modes"
  small:
    alt: "Small widget with the album artwork behind the controls"
    caption: "Small widget"
  settings:
    alt: "Lunelio settings for choosing between Spotify Desktop and Chrome"
    caption: "Playback settings"
  cover:
    alt: "Lunelio release artwork featuring the three widget sizes"
    caption: "Release artwork"
  medium:
    alt: "Album artwork beside the playback controls in the medium widget"
    caption: "Medium widget"
---

I designed Lunelio around a small interruption. You’re working, a song comes on, and you want to know who’s playing. The widget keeps the artist, track title and playback controls together, even in its smallest size.

The smallest widget uses the album cover as a backdrop. In the wider layout, I moved the artwork to the left to give the track title more room. The buttons stay in the same order across all three sizes. You can also click the progress bar to jump through a song in 10% steps.

<!--more-->

### Where the widget lives

On a busy desktop, a small square of album art can be enough to recognise a track. But when a window covers the desktop, the widget disappears behind it. That’s where Notification Center comes in. Click the clock in the menu bar and the same controls slide into view beside your work.

![Lunelio on the Mac desktop and in Notification Center](/images/projects/lunelio/desktop.webp "Lunelio on macOS"){width="2400" height="1558"}

### Set up Lunelio on your Mac

1. **Choose a music source.** Open Lunelio settings and choose Spotify Desktop, Spotify in Chrome or Automatic. If you regularly switch between the two, start with Automatic.
2. **Connect the player.** For the desktop app, open Spotify and approve the macOS permission prompt when you click Connect. For the web player, add the Chrome connector and reload the Spotify tab.
3. **Pick a size and location.** Right-click the desktop and choose Edit Widgets, or open Notification Center and use Edit Widgets there. Search for Lunelio and choose the size that fits the space you have.

Watch the demo to see Lunelio in action.

::youtube{id="x3gZU8NNUTI" title="Lunelio demo on macOS"}
::

### One set of controls, two players

You can start a playlist in the Spotify desktop app and switch to the web player in Chrome. I used AppleScript for the desktop app and a Chrome extension for the browser. In automatic mode, Lunelio switches to the active player. If both are playing, the desktop app takes priority.

Having two possible sources raises a practical question. When you press pause, which player will respond? I put the connection status and the current track together in settings. That gives you a way to check the connection before you go back to the widget.

I built the interface in SwiftUI and used WidgetKit for the three widget sizes. The project is open source. You can browse the implementation and download releases from [Lunelio on GitHub.](https://github.com/YRlp98/Lunelio)
