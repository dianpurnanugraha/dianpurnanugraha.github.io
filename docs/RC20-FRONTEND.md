# RC20 Stable — frontend and Native License integration

Status recorded 2026-12-28. Checkout and license authorization are independent.

| Component | Scope |
| --- | --- |
| Public checkout Gateway @11 | Existing direct production checkout; exact endpoint in `assets/js/rc20-checkout-config.js`; unchanged |
| Portofolio Management Admin @14 | Existing private operations, manual payment verification and Native license administration |
| Native License Gateway PRODUCTION @1 | Separate Apps Script customer login for Saham Risk Studio Full Edition |
| Legacy Cloudflare access | Separate historical access path; not disabled or migrated automatically |

- The existing catalog, JSONP, filters, media and bilingual checkout are retained. Direct checkout is enabled in the committed production configuration; server-side authorization and release controls remain authoritative.
- Checkout validates the quoted selection and total, accepts the server order reference, prevents parallel submission, retries immutable payloads after uncertain responses, and preserves recovery references across refresh. Proof upload has a 90-second deadline and abort/late-response protection. No payment is automatically verified.
- Risk Studio sale hold remains explicit; dynamic release requires strict approved boolean values from the existing catalog controls. Native licensing does not authorize sale or change price, file availability, legal gates, product flags, checkout endpoint, or other products.
- Eligible verified orders are handled in Admin. The owner provides the Native login link and code privately; there is no automatic license email or public download. The hosted login uses Apps Script HTML Service rather than a Worker/Cloudflare Access dependency. Existing entitlements are not automatically migrated. Up to two browser profiles; access can be revoked but downloaded/offline HTML is not DRM-protected. Users move local data with JSON backup/import.
- No Native license secret, private Apps Script ID, database ID, admin URL, customer data, or paid source belongs in this public repository. The public frontend neither creates licenses nor calls the Native license admin API. Keep the production login link out of the public catalog until the owner approves a public-facing release; only distribute it to intended licensees.
- Retain the previous legacy access until separately authorized; do not change DNS or Cloudflare. A Native rollback involves only the private Admin / license Gateway configuration and backups. Do not touch checkout Gateway @11 or transaction records.

## Regression

`node --test tests/rc20_frontend.test.cjs` checks the exact production checkout endpoint, sale gates, consent, recovery, idempotency, proof deadline and countdown. `python tests/rc20_frontend_browser.py` uses Chromium/Playwright and intercepts external requests so no real orders or payments occur. These are local frontend tests, not live order fulfillment or proof of legal approval.

Separate Native staging validation and production connection checks do not establish first-customer delivery, cross-browser portability or full service availability. Keep the Risk Studio release gate in place until the owner approves technical and legal release.
