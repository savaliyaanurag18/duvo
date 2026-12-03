# Duvo website SEO

The source website is ready for local preview. To prepare it for publishing, run `node website/build-seo.mjs <public-https-url>` from the project root, replacing the argument with Duvo's actual public URL. Upload the contents of `build/duvo-website/` to that URL.

The build generates a sitemap and matching canonical URLs, an absolute social share image URL, and a sitemap reference in `robots.txt`. If the site is hosted in a subdirectory, place the generated sitemap reference in the host's root `/robots.txt` where you control it. You can also submit the sitemap directly in Google Search Console.

Privacy Policy, Terms of Service and Support stay accessible through the footer. Their draft pages carry `noindex` until the developer details and public contact are finalized. After updating the content, remove `noindex` from any pages you want listed in search and rebuild.

After publishing, verify the public URL in [Google Search Console](https://search.google.com/search-console/) and submit the generated `sitemap.xml`.
