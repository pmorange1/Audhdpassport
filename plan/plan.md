# Globetrotter Passport — Visual Restyle

## What it is
A restyle of the existing single-file Globetrotter Passport app (index.html) so it matches the look in the five reference photos.
Only the look changes. All features, logic and saved progress stay exactly as they are.

## Who it's for
The current user of Globetrotter Passport, who wants the app on their phone to look like the dark navy, serif, passport-style design in the photos.

## Core features and experience
- **Dark navy by default**: deep navy background, slightly lighter navy cards with soft borders and rounded corners. Light, paper and dusk themes stay in Settings, adjusted to use the new fonts and shapes.
- **Typography**: elegant serif for titles ("Homebound I", "The journey", "How's your energy?"), a clean modern sans for body text. Small labels use spaced-out capitals: orange for brand labels like "GLOBETROTTER PASSPORT", muted grey for "RANK 1" and "LEG 1 OF 7".
- **Header bar**: rank label, serif rank name and a thin progress bar on the left. Round pill chips on the right for gems and km, plus round sound and settings buttons.
- **Status banner**: a rounded pill message ("Day off…") with a green accent curve on the left edge.
- **World map card**: a leg label and a serif "Near 🇬🇧 London" title, a dark teal world map with the current position dot, and a three-part stats row beneath it (Today · Next stop · To go) split by thin dividers. The Journey screen gets the same map card plus three stat tiles (Travelled · Stops · Next) with large serif numbers.
- **Energy tiles**: three tiles for Green, Amber and Red. Each has a small coloured bar, a serif name and a subtitle (Full charge, Foggy, Empty tank). The chosen tile gets a glowing green outline and the others are dimmed. "Weekend" and "Family" appear as outline pill buttons beside the heading.
- **Cream "Up next" card**: a warm cream card with dark text, a spaced-caps "UP NEXT · ABOUT 10 MIN" label, a serif task title, a gold "Done · +15 km" pill and greyish-cream timer pills (Just 2 min, 10 min, 25 min).
- **Buttons and inputs**: the main buttons are cream with dark text, such as "Stamp my passport". Text inputs are fully rounded dark pills.
- **Welcome screen**: shown as a bottom sheet over a blurred background, with the orange brand label, a large serif headline, an intro paragraph, the name fields and the cream button.
- **Bottom tab bar**: Today, Journey, Passport, Casebook, Hobbies and More, each with an outline icon. The active tab is shown in orange.
- **Fonts**: free web fonts close to the photos, a serif for headings and a geometric sans for body text, loaded the same way the file already loads fonts.

## Phase 1: what gets built now
- A restyled copy of your index.html containing every feature above. No features are added or removed, and your saved progress still loads.
- A live preview of the restyled file at the app link, so you can check it on your phone.
- The finished index.html, ready to download and use in place of your current file.
- If the file has no world map graphic yet, a simple dark teal world map is added inside the file. It needs no outside services.
