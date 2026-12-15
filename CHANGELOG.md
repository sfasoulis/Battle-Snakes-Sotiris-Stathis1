# Changelog

All notable changes to **Battle-Snakes-Sotiris-Stathis1** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-12-15

### Added
- Refactored index.js move logic and helper functions to resolve remaining ESLint errors while preserving game behavior.
- ESLint (`eslint.config.js`, `npm run lint`, and `npm run lint:fix` scripts) configured for Node.js with Prettier compatibility.
- EditorConfig (`.editorconfig`) for consistent formatting across contributors and editors.
- Pull request template (`.github/pull_request_template.md`) with Battlesnake behavior and testing checklists.
- Project `CHANGELOG.md` to track ongoing updates.
- Closest-food seeking using Manhattan distance in `index.js`.
- Head-to-head collision avoidance against equal or longer opponents in `index.js`.
- ESLint plugins, Prettier compatibility.
### Fixed
- Wall and out-of-bounds boundary collision checks in `index.js`.
- Self-collision detection in `index.js`, including neck guards, stacked tail segments, and eating states.
