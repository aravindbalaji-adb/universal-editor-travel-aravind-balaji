# Travel Website Capstone: Simple Build Guide

## What you are building

Create one travel page at `/destinations` using:

- **AEM** to store the page content.
- **Universal Editor (UE)** to edit the content.
- **Edge Delivery Services (EDS)** to show the page to visitors.

Build the page in this order:

1. Header
2. Navigation
3. Hero
4. Intro / Columns
5. Destination Cards
6. Planning Callout
7. Footer

For every part, follow the same steps:

1. Decide what the visitor should see.
2. Decide what the author should edit in UE.
3. Create the UE model and fields.
4. Build the HTML and styling.
5. Edit it in UE, save, reload, and check it.

## Before building

- Open the project in VS Code and create a feature branch.
- Install project packages: `npm install`.
- Start the local site: `npx -y @adobe/aem-cli up --no-open --forward-browser-logs`.
- Confirm the local site opens and changes appear after refresh.
- Prepare your page copy and images. Use original copy, useful image alt text, and working links.
- Keep this capstone simple: no APIs, search, filters, forms, or personalization.

## 1. Header

**Purpose:** Show the travel brand at the top of the page.

**What to add:**

- Logo or brand name.
- Link from the logo to the home page.
- Optional small action, such as “Plan your trip”.

**UE fields:**

- Logo image or brand text.
- Logo link.
- Optional action label and link.

**Build and check:**

- Create the header block and add the fields to its UE model.
- Make the logo and action links work.
- In UE, change the brand text or logo and save.
- Reload the page and confirm the change remains.

## 2. Navigation

**Purpose:** Help visitors move around the site.

**What to add:**

- Destinations
- Stories
- Planning
- A main action, such as “Start exploring”

**UE fields:**

- Link labels and link URLs.
- Main action label and URL.

**Build and check:**

- Create navigation links from the authored labels and URLs.
- Make the menu usable on both desktop and mobile.
- Make sure keyboard users can reach and see focus on every link.
- Change a label or URL in UE, save, and test the link.

## 3. Hero

**Purpose:** Introduce the travel page and encourage visitors to explore.

**What to add:**

- Short eyebrow text, such as “Find your next journey”.
- One main page heading (H1).
- Short description.
- Large background or banner image.
- Main button, such as “Explore destinations”.

**UE fields:**

- Eyebrow.
- Heading.
- Description.
- Image and image description (alt text).
- Button label and link.

**Build and check:**

- Put the heading and description over or beside the image.
- Make text easy to read against the image.
- Use only one H1 on the page.
- Change the heading and image in UE, save, reload, and check the preview.

## 4. Intro / Columns

**Purpose:** Explain what makes the travel experience special.

**What to add:**

- One image.
- Heading.
- A short paragraph.
- Optional link or button.

**UE fields:**

- Image and alt text.
- Heading and paragraph.
- Optional button label and link.
- Optional image position: left or right.

**Build and check:**

- Show the image and text side by side on larger screens.
- Stack them neatly on mobile.
- Test both image positions if that option is included.
- Edit the paragraph or image in UE and confirm it persists.

## 5. Destination Cards

**Purpose:** Show places visitors can explore.

**What to add:**

- An Americas heading and at least three destination cards.
- A Europe heading and at least three destination cards.
- Each card has an image, place name, short description, and link.

**UE fields for each card:**
    
- Image and alt text.
- Optional small label, such as a country or travel style.
- Destination title.
- Short description.
- Link label and URL.

**Build and check:**

- Create a responsive card grid.
- Keep card images a consistent size and crop.
- Use a unique model field name for every different field. For example, use `title` and `description`, not the same name for both.
- In UE, edit one card's title, description, image, and link. Save and reload to check each change.

## 6. Planning Callout

**Purpose:** Give visitors a clear next step after browsing destinations.

**What to add:**

- Short heading, such as “Ready to plan your trip?”
- One sentence of supporting text.
- Button linking to the planning page.

**UE fields:**

- Heading.
- Description.
- Button label and link.

**Build and check:**

- Make the callout stand out from the cards without making it hard to read.
- Test the button link.
- Change its text in UE, save, and reload.

## 7. Footer

**Purpose:** Provide helpful links and close the page.

**What to add:**

- Brand name or short statement.
- Useful links, such as About, Contact, and Planning.
- Social links if available.
- Copyright text.

**UE fields:**

- Brand statement.
- Link labels and URLs.
- Social labels and URLs, if used.
- Copyright text.

**Build and check:**

- Group related links and make them easy to scan.
- Make every link keyboard accessible.
- Edit a footer link in UE, save, reload, and confirm it works.

## How to create each part in Universal Editor

1. **Create the model:** Define the fields an author needs, such as heading, description, image, and link.
2. **Register the block:** Add the component definition and allow it in the page filter.
3. **Connect the fields:** Make the displayed content selectable and editable in UE.
4. **Build the block:** Add its HTML structure and block-specific CSS/JavaScript.
5. **Author content:** Add the block to `/destinations` and fill in its fields.
6. **Test saving:** Change a field, save, reload, and confirm the change remains.

When editing a block model, regenerate the combined model files with `npm run build:json`.

## Final checks

- Check the page on mobile and desktop.
- Confirm the page has one H1 and headings are in a sensible order.
- Add useful alt text to meaningful images.
- Test all buttons and links.
- Use the keyboard to move through the page and check visible focus.
- Check the browser console for errors.
- Run `npm run lint` and record the result.
- Preview the page, then publish it using the team's AEM/EDS process.

## Simple flow diagram

```mermaid
flowchart TD
    A[Start project] --> B[Plan page content]
    B --> C[Create UE model fields]
    C --> D[Build Header and Navigation]
    D --> E[Build Hero]
    E --> F[Build Columns and Cards]
    F --> G[Build Callout and Footer]
    G --> H[Add content in UE]
    H --> I[Save and reload]
    I --> J{Does the content show correctly?}
    J -- No --> K[Fix model or block]
    K --> H
    J -- Yes --> L[Check mobile, desktop, links, and accessibility]
    L --> M{Checks pass?}
    M -- No --> K
    M -- Yes --> N[Preview and publish]
```
