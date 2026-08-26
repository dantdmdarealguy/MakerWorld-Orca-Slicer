# MakerWorld to Orca Slicer Button

A lightweight userscript that seamlessly integrates Orca Slicer into MakerWorld.com. It adds native-looking buttons to send 3D models directly to Orca Slicer, bypassing the need to download the `.3mf` file manually or use Bambu Studio.

## 🌟 Features

*   **Native UI Integration**: Clones and injects an "Import into Orca Slicer" button directly into the MakerWorld download dialog, matching the site's exact Material UI styling and layout.
*   **Protocol Interception**: Safely intercepts React's hidden programmatic clicks and `window.open` calls, rewriting the `bambustudio://` protocol to `orcaslicer://` on the fly.
*   **Text Refinements**: Updates site text to be slicer-agnostic (e.g., changing "Open in Bambu Studio" to "Open in a slicer").
*   **Direct Download Links**: Adds a quick link to the official Orca Slicer GitHub releases in the error footer if the slicer doesn't respond.

## 📸 Screenshots

**Main Page Trigger**  
![Print files section showing 'Open in a slicer' button](https://github.com/user-attachments/assets/fc5e4d6a-510f-41e1-b9e2-b30f51dd7e92)

**Import Dialog Options**  
![Popup area showing the two slicer options](https://github.com/user-attachments/assets/4bae0799-ad06-43ac-85d9-785515f99dfb)

**Full View**  
![Entire screen with the popup open showing seamless integration](https://github.com/user-attachments/assets/30d467f4-208a-4321-ae8e-0b4a67f08fbc)

## 🛠️ Installation

1. Install a userscript manager extension for your browser:
   * **Chrome/Edge/Brave:** [Tampermonkey](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) or [Violentmonkey](https://chrome.google.com/webstore/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag)
   * **Firefox:** [Tampermonkey](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/) or [Violentmonkey](https://addons.mozilla.org/en-US/firefox/addon/violentmonkey/)
2. Click the link below to install the script:
   * **[Install from GreasyFork](https://greasyfork.org/en/scripts/592998-makerworld-to-orca-slicer-button)**
   * *Alternatively:* [Install directly from GitHub](https://raw.githubusercontent.com/dantdmdarealguy/MakerWorld-Orca-Slicer/main/makerworld-orca-slicer.user.js)

## 💻 How it Works (Under the Hood)

MakerWorld is a dynamic React application. Instead of relying on static HTML elements that might change or break, this script uses a `MutationObserver` approach via `setInterval` to wait for the UI to render. 

Once the UI is visible, it clones the original Bambu Studio button to ensure perfect CSS styling. When clicked, the script temporarily arms a protocol interceptor, clicks the *real* hidden MakerWorld button, and intercepts the `HTMLElement.prototype.click` and `window.open` functions to rewrite the URI scheme before the browser launches the external app.

## 📄 License

This project is licensed under the [MIT License](LICENSE) - see the LICENSE file for details.
