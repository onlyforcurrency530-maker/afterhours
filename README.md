# AFTERHOURS

A static adult-video discovery frontend. The site displays partner catalogue metadata and embeds videos from the provider; it does not download or host video files.

## AdultEmbed integration

- API base: `https://adultembed.com/api/v1`
- Search, categories and performer lists load dynamically.
- Video playback uses the provider's official embed player.
- The content API does **not** require an API key. AdultEmbed documents its optional key as an account feature for per-key statistics, channels and webhook delivery.
- Do not place a private API key in `config.js` or any browser JavaScript. If AFTERHOURS later uses a private account endpoint, call it through a server-side function and store the key as a server environment variable.
- Official docs: https://adultembed.com/api/docs/

The AdultEmbed player may display the provider's own advertising. API access does not itself create an affiliate commission or guarantee revenue. Check current provider terms and any ad-placement restrictions before monetizing the site.

## Adultnext (not connected)

Adultnext integration is intentionally not enabled. It requires an approved affiliate account and the provider's actual feed/API instructions. Do not invent a feed URL or publish unapproved tracking links.

- Registration: https://home.adultnext.com/signup
- Terms: https://adultnext.com/terms

## Deploy

Publish the repository root as a static site. No build command is required; publish directory is `.`. Connect the GitHub repository to Netlify once to enable automatic deployments after commits.

## Before public launch

- The current age gate is a self-declaration only. It is not a substitute for formal age verification where required by law.
- Replace the placeholder contact address in the footer with a monitored email.
- Review privacy, terms, age controls, consent/rights process and takedown process for the laws in the operator's and visitors' locations.
- Confirm provider licensing, permitted embedding, geographic restrictions, performer age/consent records and takedown procedures.
- Activate affiliate tracking only after program approval and written confirmation that the intended site placement, creative and traffic sources are allowed.
- Test the live deployment on desktop and mobile after Netlify publishes the latest commit.
