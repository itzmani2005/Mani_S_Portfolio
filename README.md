# Mani S | Portfolio

## Open or publish

Extract the ZIP and open `Portfolio/index.html` in a modern browser. The site runs offline without installing packages or running a build. To publish it, upload the contents of `Portfolio` to your static host. Keep the folder structure and letter casing intact.

## Contact

The header and home page both link to **Get in touch**. The email address and the footer Email link offer Gmail, Outlook.com and the visitor’s default email app. The selected app opens a draft addressed to **mani.pvt.sr@gmail.com**. Webmail requires internet access and may ask visitors to sign in. Clicking **+91 7904044828** opens the dialer on devices that support calls. Visitors can also copy either detail. The website collects no messages and requires no email service setup.

To change these details, edit the visible text and the `mailto:` and `tel:` links in `index.html`. There is also an email link in the footer.

## What changed in version 12

- Replaced the four input fields and submission button with two direct contact links. Removed the submission code and the third-party contact service.
- Prioritized the homepage background and reduced the size of the background, the desktop texture and the project images. Skills and project images load on demand.
- Delayed 3D setup until the model is near the viewport. Limited the rendering resolution on high-density screens and reduced repeated work during scrolling and resizing.
- Preserved the pastel waves, desktop animation, eight skill cards, work history and both projects.

## Features

Move the pointer across the desktop model to rotate it. Swipe, drag, or use the arrow keys while the model is focused. Press Home or double-click to reset. Reduced motion disables the entrance and passive rotation. A static picture appears when WebGL 2 is unavailable.

Select **Explore project** on the AI Voice Appointment Agent card or open `index.html#voice-agent`. Select the architecture, workflow or booking screenshot to zoom. Press Escape to close the image viewer. The case study explains the agent workflow. It has no live agent URL. The booking screenshot includes the names and phone numbers approved for display.

## Files and credits

- `index.html` contains the page content, navigation, contact links and project details.
- `style.css` defines the layout, typography, breakpoints, colors and motion preferences.
- `script.js` handles navigation, scrolling, the project view and the image viewer.
- `desktop.js` contains the WebGL 2 scene, animation and input controls.
- `images/desktop-texture.js` embeds the supplied desktop picture as WebP for offline WebGL use. Other images in this folder include the logo, background, skill icons and project images.
- `fonts/` contains Poppins from Fontsource in four weights with the SIL Open Font License.
- `images/skills/` contains eight recolored SVGs from [Font Awesome Free 6.7.2](https://fontawesome.com/), © 2024 Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the bundled license and embedded credits.

