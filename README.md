# Mani S | Portfolio

## Run locally

Extract the ZIP and open Portfolio/index.html in a modern browser. No build or dependencies are required. To preview direct submission over HTTP, run `python -m http.server 8000 --bind 127.0.0.1` inside Portfolio if Python is installed, then visit http://127.0.0.1:8000/. To publish, upload the contents of Portfolio together to a static web host and preserve capitalization. Use HTTPS.

## Activate the Send Message button for delivery

On the hosted site, Send Message posts to FormSubmit for delivery to mani.pvt.sr@gmail.com. No Gmail password or private key is needed. The visitor's email is included as the reply address. Before relying on direct submission, confirm activation and inbox delivery.

When the HTML file is opened directly from disk, Send Message prepares a draft. Choose Open Gmail or Use email app, review the draft, then press Send in that app. A long message may need to be copied into the draft. The same options appear if the hosted submission fails or cannot be confirmed. Choosing Gmail passes the draft to Gmail in a compose link.

1. Publish the portfolio at its intended HTTPS address. Keep the contact section's form action and email links set to the same address.
2. Submit a test message from the deployed page using an email address you control.
3. Open the activation email at mani.pvt.sr@gmail.com and confirm the form. Check spam if it does not arrive. Repeat activation if requested after a change to the recipient or site.
4. After activation, verify that a test from the published website arrives and that Reply addresses the visitor. The initial local test during development timed out without confirmation. Do not assume that direct email delivery is active yet.
5. If no activation email arrives, check the spelling of the recipient, Spam and the provider's help page. The direct email link and draft options remain available.

FormSubmit processes the sender's name, email, subject, message and the page URL without query parameters. Its documentation describes a 30-day submission archive. Review the service's terms and privacy policy before publishing. The form validates required fields and the email address, includes a hidden _honey field and prevents concurrent sends. Visitors can stop waiting after 10 seconds. The request times out after 75 seconds. Stopping the wait cannot recall a message already accepted by the provider. There are no automatic retries. The page only reports acceptance after a successful response with a positive success flag. Acceptance does not guarantee inbox delivery.

See [FormSubmit documentation](https://formsubmit.co/documentation) and [activation help](https://formsubmit.co/help).

## Files and maintenance

- index.html contains the content, navigation, inline icons and form. It replaces mani_s_portfolio (5).html. Update old bookmarks or hosting redirects if needed.
- style.css controls layout, color variables, responsive navigation and motion preferences.
- script.js controls navigation, wave artwork, animation and form submission.
- images/pastel-wave.webp is the homepage background, exported from Pastel Glassy Wave Gradient.png. The images folder also contains the previous blue background and the original and optimized monogram.
- desktop.js builds the monitor, stand, keyboard and mouse in WebGL 2. It includes the geometry, materials, shaders, input handling and landing animation. No 3D library or online model service is required.
- images/desktop-texture.js contains the supplied Isometric Silver Desktop Setup image in WebP format. Embedding the image as a data URL lets WebGL load the display texture when opening index.html directly. It also supplies a fallback picture if WebGL 2 is unavailable.
- fonts/ contains Poppins from Fontsource in four weights and the SIL Open Font License.
- images/Spensa/ contains the original spensa-logo.png.png and cropped spensa.webp.
- images/voice-agent/ contains the four supplied images for the MS Bike Care case study. The original booking screenshot includes names and phone numbers, as approved for this portfolio.
- images/skills/ contains eight locally stored SVG icons from [Font Awesome Free 6.7.2](https://fontawesome.com/), © 2024 Fonticons, Inc., recolored for the skill cards. The icons use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the bundled LICENSE.txt and embedded credits.
- README.md contains these instructions.

## What changed

The portfolio uses a pastel wave background on the homepage, a white and blue palette, Poppins typography and the standalone monogram. Both internships, education, all eight skills, Spensa and the AI Voice Appointment Agent are included.

Select Explore project under AI Voice Appointment Agent or append #voice-agent to the portfolio URL to open the case study. Select any diagram or booking screenshot to zoom. Press Escape to close the viewer. Back to projects returns to both cards. The instructions describe the agent workflow. No live agent URL was supplied.

The silver desktop drops into place on page load. Move the mouse from left to right across the scene for a full rotation. Move it vertically to tilt the view. Moving away returns the original angle. You can also drag or swipe, or focus the model and use the arrow keys. Double-click or press Home to reset. Reduced motion skips the drop and passive hover rotation while keeping deliberate drag and keyboard controls. Devices without WebGL 2 display the supplied picture without rotation.

The skill cards lift and enlarge their icons on hover. Scrolling moves blue highlights across the curves and a light along the header. Reduced motion disables these effects.

Removed the nested footer, hidden scrollbar, duplicate navigation and runtime CDN dependencies. Added keyboard focus styles, a skip link, mobile menu dismissal, active navigation, sticky header offsets, a phone link, reduced motion, local WebP images, a subject field and real submission handling.

## Verification scope

Chrome viewport checks from 320 to 1920 pixels covered desktop and mobile layouts. Checks included the WebGL entrance, cursor rotation, emulated swipes, keyboard controls, reduced motion, fallback image, navigation, mobile Escape dismissal, scrolling, validation, skill card hover and intercepted form responses including pending activation. Live email delivery still requires confirmation. External destination availability and physical Android and iOS devices were not verified.

