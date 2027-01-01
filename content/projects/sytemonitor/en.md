---
description: "I designed and built the Sytemonitor landing page for Fewzed Ltd."
intro: "I also built the documentation site with Vue.js and VitePress."
coverAlt: "Sytemonitor maps and device alerts on a laptop, tablet and phone"
platform: "Web"
tools: "Figma, Vue.js, VitePress"
screenshots:
  home:
    alt: "Sytemonitor homepage with sign-in and access buttons over an aerial view of a bridge"
    caption: "Homepage"
  mobile:
    alt: "Mobile homepage with the menu in the top corner and two buttons below the headline"
    caption: "Homepage on mobile"
  mobileDocs:
    alt: "Sytemonitor documentation on a phone with links to the web and mobile apps above the first topic"
    caption: "Help centre on mobile"
  docs:
    alt: "Documentation homepage with a search box, web and mobile links and six feature cards"
    caption: "Help centre"
  mapGuide:
    alt: "Live Map guide with a map of device locations between the navigation sidebar and the page outline"
    caption: "Live Map guide"
---

**Sytemonitor** is a dashboard for teams managing equipment across roadworks, construction sites and traffic management projects. They can see where each device is on a live map, check its status and review alerts from several sites in one place.

For example, a site manager can check which signs have fallen over or which devices have moved. If a sensor stops reporting, the team can look up its last check-in and review its alert history.

<!--more-->

### The homepage

I put two buttons over the aerial photo of the bridge. People with an account can sign in straight away. New visitors can request access from the same screen. On a phone, the buttons stack below the headline.

Further down the page, a screenshot of the live map sits beside a close-up of a device. The map shows how equipment is spread across the road network. The device panel shows the details for one item, including its ID and current status.

![Sytemonitor’s homepage showing the live map and a device status panel](/images/projects/sytemonitor/features.webp "Live monitoring and device details"){width="1440" height="870"}

### The web app guide

I built the [help centre](https://sytemonitor.co.uk/help/) with VitePress. The homepage has separate links for the web and mobile apps. In the web guide, I grouped topics by the part of the interface they explain.

The [Live Map guide](https://sytemonitor.co.uk/help/web/live-map/) opens with a screenshot of the map. The sidebar has a separate page for each control, so someone looking for a device can go straight to **Device Menu** and see how to search or filter the list.

To check an earlier notification, readers can open **Alert History** under **Panel** or search for it by name.
