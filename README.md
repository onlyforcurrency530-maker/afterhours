# AFTERHOURS

A static adult video discovery frontend.

## Live provider integration: AdultEmbed
- Uses the documented AdultEmbed API v1 for video search, categories and performer listings.
- Opens videos in the provider's official embedded player.
- Does not download, store or rehost video files.
- API docs: https://adultembed.com/api/docs/
- AdultEmbed terms: https://adultembed.com/terms/

AdultEmbed's free player displays AdultEmbed's own ads. This is not an affiliate commission program and does not automatically pay AFTERHOURS a share of player advertising. The provider terms allow site owners to place their own banners and display ads around the player.

## Second provider: Adultnext (pending approval)
Adultnext offers affiliate video API/RSS feeds and permits embedding only content supplied through its affiliate program. The website code intentionally does not fabricate an Adultnext feed. An approved account and feed/API details are required before it can be connected.

1. Register: https://home.adultnext.com/signup
2. Enter the AFTERHOURS site URL and accurate contact details.
3. Wait for account review and request the API/RSS video feed access.
4. Read the affiliate terms: https://adultnext.com/terms
5. Provide the feed URL/schema and tracking requirements for a secure integration. Never place private credentials in public JavaScript.

Adultnext's terms prohibit downloading/extracting its videos, require legal content and prohibit infringing or deceptive material. Payment rates and terms can change; check the affiliate dashboard and current rates.

## Deploy
Publish the repository root as a static site. No build command is required. Netlify settings: publish directory `.`, build command blank. Link this GitHub repository once to enable automatic deploys after each commit.

## Launch checklist
- The age gate is a self-declaration only. It is not legally sufficient where formal age verification is required.
- Replace placeholder contact information with a monitored address.
- Have the privacy notice, terms, age controls, consent/rights process and takedown process reviewed for the laws in the operator's and visitors' locations.
- Confirm provider licensing, permitted embedding, geo restrictions, performer age/consent records and takedown procedures.
- Configure affiliate tracking only after program approval.
