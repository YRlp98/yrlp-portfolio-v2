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

**Lunelio** is a free, open-source Spotify widget for macOS. A glance at your desktop or Notification Center tells you what’s playing and how far along you are in the song. One click skips to the next track while you stay in the app you’re using.

**Lunelio** is designed to respond quickly while keeping battery, CPU, and memory use low. The Chrome connector limits how often it sends updates in the background, and the widget scales album art to fit its size.

**Lunelio** works with Spotify Desktop and the Spotify web player in Google Chrome. You don’t need Spotify Premium or an API key. Spotify’s usual playback rules still apply.

<!--more-->

![Lunelio on the Mac desktop and in Notification Center](/images/projects/lunelio/desktop.webp "Lunelio on macOS"){width="2400" height="1558"}

### Features

- Choose a small, medium, or large widget. Each one shows the album cover, song details, and playback progress.
- Play, pause, or skip to the previous or next track.
- Click the progress bar to move through a song in 10% steps.
- Switch automatically between Spotify Desktop and Chrome based on where the music is playing.
- The widget switches between light and dark mode with your Mac.
- Start Lunelio at login and hide its menu bar icon.
- Check for updates in Settings or open the Chrome connector to see if a new version is available.

macOS decides when to refresh the widget, so the song details may take a moment to catch up.

### Install Lunelio

You’ll need macOS 14 or later. You can install Lunelio without Xcode.

1. Download the DMG from [here](https://github.com/YRlp98/Lunelio/releases) and open it.
2. Drag **Lunelio** into **Applications**, then open the app. Apple hasn’t notarized Lunelio yet. If macOS blocks it, follow the [installation guide](https://github.com/YRlp98/Lunelio/blob/main/Docs/Installing%20Lunelio.md).
3. Right-click your desktop and choose **Edit Widgets**. Search for **Lunelio** and pick a small, medium, or large widget. You can also add it to Notification Center.
4. Click **•••** on the widget and choose **Settings…** to connect Spotify.

### Connect Spotify Desktop

Open [Spotify’s Mac app](https://www.spotify.com/download/mac/), then click **Connect Spotify Desktop** in Lunelio’s settings. When macOS asks, give Lunelio permission to control Spotify. You won’t need a browser extension for the Mac app.

### Connect the Spotify web player in Chrome

1. In Lunelio’s settings, click **Add Chrome connector**. The connector folder opens.
2. Go to `chrome://extensions` in Chrome and turn on **Developer mode**. Click **Load unpacked** and select the connector folder.
3. Open [Spotify’s web player](https://open.spotify.com/) and reload the tab once. Start a song in Spotify. You can now control it from the widget.

This also works if you’ve installed Spotify as a web app through Chrome.

If you use both players, choose **Automatic** in Settings. Start a song in Chrome and the widget controls the web player. If you play music in both at once, Spotify Desktop takes priority.

### Use the widget

Use the buttons to play, pause, or skip to the previous or next song. Click the progress bar to jump forward or back in 10% steps. Click the album cover to open Spotify.

If the widget won’t start playback after you reopen a Spotify tab, click **Play** once in Spotify.

Open **•••** and choose **Settings…** to set Lunelio to start at login. You can also hide the menu bar icon there.

::youtube{id="x3gZU8NNUTI" title="Lunelio demo on macOS"}
::

### Update Lunelio

Click **•••** on the widget, open **Settings…**, and choose **Check for Updates**. You can also open the Chrome connector to check for updates. If there’s a newer stable release, you’ll see **Update available** next to the version number.

To install the update, download the latest DMG from [GitHub Releases](https://github.com/YRlp98/Lunelio/releases). Quit Lunelio, replace the copy in **Applications** with the new one, then reopen it.

If you use Chrome, reload **Lunelio Connector** in `chrome://extensions` first. Then reload your Spotify tabs.
