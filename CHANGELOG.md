# Changelog

All notable changes to **Battle-Snakes-Sotiris-Stathis1** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
<<<<<<< HEAD
- Prettier code formatter (`.prettierrc.json`, `.prettierignore`, and `npm run format` scripts).
=======
- ESLint (`eslint.config.js`, `npm run lint`, and `npm run lint:fix` scripts) configured for Node.js with Prettier compatibility.
>>>>>>> 5910f3d (Add and configure ESLint)
- EditorConfig (`.editorconfig`) for consistent formatting across contributors and editors.
- Pull request template (`.github/pull_request_template.md`) with Battlesnake behavior and testing checklists.
- Project `CHANGELOG.md` to track ongoing updates.
- Closest-food seeking using Manhattan distance in `index.js`.
- Head-to-head collision avoidance against equal or longer opponents in `index.js`.
### Fixed
- Wall and out-of-bounds boundary collision checks in `index.js`.
- Self-collision detection in `index.js`, including neck guards, stacked tail segments, and eating states.
