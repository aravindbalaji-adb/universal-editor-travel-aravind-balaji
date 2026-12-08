AEM Edge Delivery Services (EDS) – Coding Instructions

1. Project Overview

Follow Adobe Experience Manager Edge Delivery Services (EDS) development standards.

The project must follow:

Block-based architecture.
Modular JavaScript.
Component-specific CSS.
Semantic HTML5.
Accessibility standards (WCAG).
Performance-first development.
Reusable and maintainable code.
Adobe EDS best practices. 2. Project Structure

Follow the standard EDS project structure:

text
project/
├── blocks/
│ ├── header/
│ │ ├── header.js
│ │ └── header.css
│ ├── footer/
│ │ ├── footer.js
│ │ └── footer.css
│ └── cards/
│ ├── cards.js
│ └── cards.css
├── scripts/
│ ├── scripts.js
│ └── delayed.js
├── styles/
│ └── styles.css
├── icons/
├── fonts/
├── models/
├── filters/
├── head.html
├── package.json
└── README.md

3. JavaScript Coding Standards
   Always use ES6+ JavaScript.
   Prefer const over let.
   Never use var.
   Use arrow functions where appropriate.
   Use meaningful variable and function names.
   Use async/await for asynchronous operations.
   Avoid unnecessary global variables.
   Avoid duplicate code.
   Keep functions small and focused.
   Avoid deeply nested conditions.
   Use optional chaining where appropriate.
   Handle null and undefined values.
   Use try/catch around async calls (fetch, dynamic imports) and JSON parsing; handle or log the error and provide a fallback.
   Use ternary operators for simple conditional assignments only; avoid nested ternaries.
   Use nullish coalescing (??) for default values instead of ||, so valid falsy values like 0 and '' are preserved.
   Avoid unnecessary DOM manipulation.
   Avoid console.log statements in production code.
   Do not introduce unnecessary dependencies.
   Block JavaScript Standards
   Every block must have its own JavaScript file.
   Export a default decorate function.
   Use the decorate(block) function as the block entry point.
   Keep block logic inside its respective block.
   Do not modify elements outside the block unnecessarily.
   Handle empty and missing content.
   Use semantic HTML elements.
   Avoid hardcoded authorable content.
   Example
   javascript
   export default function decorate(block) {
   const rows = [...block.children];

rows.forEach((row) => {
row.classList.add('cards-item');
});
}

4. CSS Coding Standards
   Every block must have its own CSS file.
   Use block-specific CSS selectors.
   Avoid generic global selectors.
   Avoid unnecessary !important declarations.
   Use CSS variables for reusable values.
   Follow mobile-first responsive design.
   Use Flexbox and CSS Grid appropriately.
   Avoid duplicate CSS rules.
   Maintain consistent spacing and typography.
   Use rem units where appropriate.
   Avoid inline styles.
   Ensure responsive behavior across mobile, tablet and desktop.
   Good Example
   css
   .cards .cards-item {
   display: flex;
   gap: 1rem;
   padding: 1.25rem;
   }

.cards .cards-item img {
width: 100%;
height: auto;
object-fit: cover;
}

Bad Example
css
div {
margin: 1.25rem;
}

img {
width: 100%;
}

5. HTML Coding Standards
   Use semantic HTML5 elements.
   Maintain proper HTML hierarchy.
   Always provide meaningful alt attributes for images.
   Use button elements for actions.
   Use anchor elements for navigation.
   Avoid unnecessary wrapper elements.
   Avoid invalid HTML nesting.
   Ensure all interactive elements are accessible.
   Do not use div elements for every component.
6. Block Development Guidelines
   Create one folder per block.
   Keep JavaScript and CSS separate.
   Follow the standard EDS block naming convention.
   Keep blocks reusable.
   Support authorable content from the document.
   Avoid hardcoding content.
   Handle empty block configurations.
   Keep DOM manipulation simple.
   Do not create unnecessary nested elements.
   Follow the existing project architecture.
7. Performance Optimization
   Optimize all images.
   Use lazy loading for below-the-fold images.
   Avoid unnecessary JavaScript.
   Minimize third-party dependencies.
   Avoid blocking resources.
   Prevent layout shifts.
   Optimize DOM operations.
   Load only required block resources.
   Avoid unnecessary network requests.
   Follow Core Web Vitals best practices.
   Target a Lighthouse score of 100 for Performance, Accessibility, Best Practices, and SEO on every page.
   Keep LCP content (first section) in the eager phase; load everything else lazily or in delayed.js.
   Set explicit width and height on images, use responsive images (srcset/picture) and modern formats (WebP/AVIF).
   Avoid render-blocking CSS/JS, unused code, and third-party scripts before the LCP.
   Verify with Lighthouse / PageSpeed Insights on the feature branch preview URL before opening a PR.
8. Accessibility Standards
   Follow WCAG 2.1 AA guidelines.
   Provide meaningful image alt text.
   Maintain proper heading hierarchy.
   Support keyboard navigation.
   Provide visible focus states.
   Maintain sufficient color contrast.
   Use ARIA attributes only when necessary.
   Ensure buttons and links have accessible names.
   Do not use color as the only way to communicate information.
9. Error Handling
   Validate DOM elements before accessing them.
   Handle missing author content.
   Handle failed API requests.
   Use try...catch in functions with failure-prone logic, provide meaningful error handling, and prevent individual component failures from affecting the rest of the application.
   Wrap each block's decorate(block) in try...catch so one failing block never breaks the page. Avoid silently swallowing errors.
   Provide meaningful error messages.
   Avoid exposing sensitive information in console logs.
10. Code Quality
    Follow existing ESLint configuration.
    Maintain consistent formatting.
    Remove unused variables and imports.
    Remove dead code.
    Avoid duplicate functions.
    Keep code readable and maintainable.
    Add comments only when logic needs clarification.
    Do not disable lint rules without a valid reason.
    Do not introduce unnecessary abstractions.
11. Git Guidelines
    Create feature branches for new development.
    Use meaningful commit messages.
    Do not commit node_modules.
    Do not commit credentials or secrets.
    Review changes before merging.
    Keep pull requests focused.
    Run linting before committing.

Example commands:

bash
npm install
npm run lint
git checkout -b feature/new-block
git add .
git commit -m "Add cards block"
git push origin feature/new-block

12. Testing Guidelines

Before completing any development:

Verify the block in EDS preview.
Test desktop, tablet and mobile layouts.
Test empty content scenarios.
Test missing image scenarios.
Verify links and buttons.
Check browser console errors.
Run available lint commands.
Verify keyboard accessibility.
Validate responsive behavior.
Check page performance. 

13. AI Coding Assistant Instructions

When generating or modifying code:

First inspect the existing project structure.
Understand existing coding patterns before making changes.
Follow the existing architecture.
Never unnecessarily rewrite existing files.
Do not introduce new dependencies without justification.
Reuse existing utilities and functions.
Follow EDS block development conventions.
Keep CSS scoped to the relevant block.
Ensure JavaScript is modular and reusable.
Maintain backward compatibility.
Do not hardcode authorable content.
Handle edge cases and missing values.
Write clean, production-ready code.
Avoid unnecessary comments.
Do not change unrelated functionality.
Run linting and available tests after modifications.
Explain which files were created or modified.
Mention any assumptions or limitations. 14. Mandatory Rules

The following rules must always be followed:

No unnecessary global CSS.
No unnecessary global JavaScript.
No duplicate code.
No hardcoded authorable content.
No unnecessary external libraries.
No unused imports or variables.
No inline styles unless explicitly justified.
No accessibility violations knowingly introduced.
No breaking existing functionality.
No unnecessary changes to unrelated files. 

15. Definition of Done

A task is considered complete only when:

Code follows EDS architecture.
JavaScript follows project standards.
CSS is properly scoped.
HTML is semantic.
Responsive behavior is verified.
Accessibility is considered.
No new lint errors are introduced.
Existing functionality is preserved.
Changes are tested in preview.
Modified files are clearly documented.

When generating or modifying CSS, strictly follow the existing design system, CSS custom properties, naming conventions, and available design tokens. Prefer existing tokens over new or hardcoded values.
For responsive styling, strictly use @media (width <= 1023px) and @media (width <= 767px). Preserve the existing desktop styles as the default and add only necessary responsive overrides.

Primary Objective: Always produce clean, scalable, reusable, accessible, maintainable and performance-optimized AEM Edge Delivery Services code while following Adobe EDS conventions and the existing project architecture.
