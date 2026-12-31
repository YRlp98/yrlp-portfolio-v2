---
description: "Lunelio brings Spotify controls to your Mac’s desktop and Notification Center."
intro: "Play, pause, skip, and seek without switching apps."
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

Lunelio is a free, open-source macOS widget for Spotify Desktop and the Spotify web player in Google Chrome. You don’t need Spotify Premium or an API key to use it, though Spotify’s own playback rules still apply.

Small, medium, and large widgets show album artwork, song details, and track progress. They follow your Mac’s light or dark appearance automatically.

<!--more-->

![Lunelio on the Mac desktop and in Notification Center](/images/projects/lunelio/desktop.webp "Lunelio on macOS"){width="2400" height="1558"}

### Install Lunelio

1. On a Mac running macOS 14 or later, download [Lunelio-1.1.1.dmg](https://github.com/YRlp98/Lunelio/releases/download/v1.1.1/Lunelio-1.1.1.dmg).
2. Open the disk image, drag **Lunelio** to **Applications**, then open Lunelio. You don’t need Xcode. The app isn’t notarized yet. If macOS blocks it, see the [installation guide](https://github.com/YRlp98/Lunelio/blob/main/Docs/Installing%20Lunelio.md).
3. Right-click your desktop and choose **Edit Widgets**. Search for **Lunelio** and add a small, medium, or large widget. You can also add it in Notification Center.
4. Click **•••** on the widget and choose **Settings…** to connect your player.

### Connect Spotify Desktop

Open [Spotify’s Mac app](https://www.spotify.com/download/mac/). In Lunelio Settings, click **Connect Spotify Desktop**. Allow Lunelio to control Spotify when macOS asks. The desktop app works without a browser extension.

### Connect the Spotify web player in Chrome

1. In Lunelio Settings, click **Add Chrome connector** to reveal the connector folder.
2. Open `chrome://extensions` in Chrome, enable **Developer mode**, click **Load unpacked**, and select that folder.
3. Open [Spotify’s web player](https://open.spotify.com/) and reload the tab once. Start a song in Spotify, then use the widget to control playback.

If you use both players, choose **Automatic** in Settings. Lunelio follows whichever player is playing. If both are playing, Spotify Desktop takes priority.

### Use the widget

Play or pause a song, go back to the previous track, or skip to the next one. Click the progress bar to seek in 10% steps. Click the album cover to open Spotify.

If playback won’t start from the widget after you reopen a Spotify tab, click **Play** in Spotify once. macOS may delay widget updates.

::youtube{id="x3gZU8NNUTI" title="Lunelio demo on macOS"}
::

### Update Lunelio

Click **•••** on the widget, open **Settings…**, and choose **Check for Updates**. Download the new DMG from [GitHub Releases](https://github.com/YRlp98/Lunelio/releases), quit Lunelio, replace the app in **Applications**, then open it again.

If you use Chrome, reload **Lunelio Connector** in `chrome://extensions`, then reload your Spotify tabs.
