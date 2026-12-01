# URL Checker

A static, browser-only educational tool that inspects URL text for a small set of visible indicators. It does **not** visit submitted URLs, contact a reputation service, or determine whether a site is safe or malicious.

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server. There is no build step or dependency install.

## Checks

- IP address used as hostname (IPv4 or IPv6)
- URL longer than 100 characters
- `@` present anywhere in the submitted URL
- Plain HTTP, or an input with no explicit scheme (treated as HTTP for caution)
- A small curated set of common brand spelling variations in the hostname

These are transparent heuristics and may miss suspicious links or flag legitimate ones. HTTPS encrypts a connection in transit; it does not establish the identity or trustworthiness of a site. The checks use the browser's built-in `URL` parser and only inspect the string entered by the user.
