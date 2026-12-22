# Pickup Mtaani API (v0.1.0 / OAS 3.0) — Agent Integration Reference

This document organizes the Pickup Mtaani Public API rules, state machines, payment flows, and operational constraints for automated integration agents.

---

## 1. Authentication, Environments & Scoping

### Core Security & Environment Rules
- **Header:** Send the API key in the `apiKey` HTTP header.
- **Security:** Keep the `apiKey` strictly server-side. Never expose it in query strings or client-side bundles.
- **Environment Matching:** Match the API key to the exact host URL provided in your onboarding/claim email. Sandbox keys are invalid on production hosts.
- **Error Handling on Auth:** Environment mismatch errors do not prove whether a key is active; verify keys only against their assigned environment.
- **Sandbox Behavior:** Do **not** assume payment prompts or webhook destinations are simulated merely because a key is labeled `sandbox`. Follow the specific test instructions provided for that environment.

### Account Modes & Business Scoping
Check `GET /account` to determine your credential's access mode:
- `single_business`: Legacy `apiKey` tied to one business.
- `multi_business`: Credential granted `V1_MULTI_BUSINESS` access. Can manage linked businesses via `/businesses`.

**Scoping Rules:**
- Pass `b_id` or `x-business-id` as documented on each endpoint.
- Only query/operate on businesses the credential owns or has an active selected-business grant for.
- New vendor links do **not** automatically include future businesses created by that vendor.
- API clients **cannot** directly set payment status, package state, ownership, rider assignment, or source channel.

---

## 2. Core Data Principles (State vs. Payment vs. Tracking)

1. **Separation of Concerns:**
   - `state` = physical logistics status.
   - `payment_status` = payment accounting status.
   - `descriptions[]` = historical tracking narrations.
2. **Reading State:**
   - Always use the current package response for the current `state`. Use `descriptions[]` only to explain history.
   - A narration like `"paid"` is a historical event, **not** a logistics state. Never use the last narration string as the package state.
   - If you detect contradictions between state, payment, and tracking, report them using the `receipt_no` and request ID—do not silently rewrite statuses.
3. **Formatting & Resilience:**
   - All state/status values are **case-sensitive**.
   - Preserve exact hyphens, underscores, and historical spellings (e.g., `recieved-warehouse`, `receieverAgentID_id`).
   - These values are read-only response values; do not submit state updates via partner create/edit endpoints.
   - Routes can skip stages (e.g., direct warehouse drop-off, same-agent delivery, shelf fulfillment). Do not enforce a rigid state machine.
   - **Unknown States:** Handle unknown or dynamic states (such as `rejected-<previous-state>`) gracefully without crashing—retain/display the raw string and refresh later.

---

## 3. Package Logistics States

### Typical Paths
- **Agent Delivery:** `request` → `assigned` → `on-transit` → `dropped` → `recieved-warehouse` → `assigned-warehouse` → `warehouse-transit` → `delivered` → `collected`
- **Doorstep Delivery:** Follows the warehouse stages and ends at `collected`.
- **Courier/Errand:** `collected` means handed over to the courier, **not** final customer delivery. *(Note: v1 package creation covers `agent`, `doorstep`, and feature-gated fresh `shelf` packages. Courier price lookup is not a creation endpoint.)*

### Normal Agent & Doorstep States
| State Value | Meaning & Integration Rule |
| :--- | :--- |
| `request` | Created. **Not** evidence of payment or physical drop-off. |
| `assigned` | Accepted at the sending agent, awaiting rider pickup. |
| `on-transit` | Picked up from the sending agent; travelling to the warehouse. |
| `dropped` | Dropped at a warehouse/sorting point (or direct warehouse drop-off; inspect tracking narration). |
| `recieved-warehouse` | Received at the sorting warehouse. *(Note exact API spelling: `recieved`)* |
| `assigned-warehouse` | Assigned for the outbound warehouse delivery leg; not yet proof of departure. |
| `warehouse-transit` | Outbound rider has picked up the package from the warehouse. |
| `delivered` | **Agent delivery:** Received at destination agent, awaiting customer collection. **Do not mark order complete yet.** |
| `collected` | **Agent:** Customer handover recorded.<br>**Doorstep:** Customer delivery recorded.<br>**Courier/Errand:** Handed to courier (**not** proof of final customer delivery). |

### Returns & Exception States
| State Value | Meaning & Integration Rule |
| :--- | :--- |
| `rejected` | Rejection event/state; inspect the reason and tracking history. |
| `rejected-<previous-state>` | Dynamic stored rejection state (e.g., `rejected-assigned`). Preserve the suffix; pattern only. |
| `return_request` | Return requested; awaiting reverse-logistics handling. |
| `return_dropped` | Return dropped at the warehouse. |
| `return_assigned` | Return assigned for the outbound return leg. |
| `return_transit` | Return travelling to the assigned return agent. |
| `return_delivered` | Return delivered to the return agent; awaiting sender/vendor collection. |
| `return_collected` | Returned package collected by the sender/vendor. |
| `return` | Legacy/general return marker. Inspect history to determine the physical stage. |
| `return_received` | Defined return-receipt marker; **not** a required step in current return routes. Do not block/wait for this event. |

### Service-Specific & Compatibility States
| State Value | Meaning & Integration Rule |
| :--- | :--- |
| `cancelled` | Cancellation (including shelf cancellation before receipt); read current package/tracking record. |
| `picked-from-sender` | Courier/errand pickup marker used in operational flow. |
| `pending-shelf-agent` | Shelf-to-agent redelivery awaiting provider approval. |
| `pending-stock-agent` | Stock-to-agent redelivery awaiting provider approval. |
| `pending-shelf-doorstep` | Shelf-to-doorstep redelivery awaiting provider approval. |
| `pending-stock-doorstep` | Stock-to-doorstep redelivery awaiting provider approval. |
| `pending-shelf-errand` | Shelf-to-courier redelivery awaiting provider approval. |
| `pending-stock-errand` | Stock-to-courier redelivery awaiting provider approval. |
| `early_collection` | Early-collection workflow; not normal customer completion. |
| `booked` | Shelf/early-collection booking marker; not customer delivery. |
| `picked-from-seller` | Shelf source package received from the seller. |
| `approved-shelf-agent` | Source shelf package approved for redelivery (legacy paths reuse this for doorstep; inspect linked delivery package). |
| `approved-shelf-errand` | Source shelf package approved for courier/errand redelivery; follow linked courier package for progress. |
| `in_transit_to_external_provider` | Defined cross-county/external-provider transit marker (not a guaranteed v1 event). |
| `with_external_provider` | Defined external-provider handover marker; **not** proof of final customer receipt. |

---

## 4. Payments & M-Pesa Integration

### Payment Rules
- Delivery fees for agent/doorstep are prepaid by the vendor (`paymentOption: "vendor"`).
- Initial `payment_status` on creation is `"Not Paid"` (capitalization and space are significant).
- Accepted STK push requests are **not** payment confirmations. Always re-fetch the parcel after payment verification.
- Currency is **KES**. Always use returned quotes/tax totals—never hardcode prices or recalculate from display-rounded numbers.
- The v1 API does **not** initiate unattended transfers from a business wallet.

| `payment_status` | Meaning |
| :--- | :--- |
| `Not Paid` | Delivery fee has not been recorded as paid. |
| `paid` | Delivery payment recorded (independent of physical package progress). |

### Paying via M-Pesa (Choose One Route)

#### Route A: STK Push
1. Send the payer's phone number in the request body field `phone` (the API does not auto-select a phone number from business/recipient records).
2. Include multiple eligible parcels from the same business in `packages` for a single combined prompt.
3. Wait for user completion on the handset, then re-fetch parcels to verify `payment_status: "paid"`.

#### Route B: Manual Buy Goods (Production Only)
> **Warning:** Till `5684653` receives real funds. Use for **production payments only**.

1. Customer/vendor goes to **Lipa na M-Pesa → Buy Goods and Services**.
2. Enter Till Number **`5684653`** and the exact delivery fee in **KES** (or sum of selected unpaid parcels for the same business). *No account number is required.*
3. Capture the M-Pesa transaction code from the confirmation SMS.
4. Call `PUT /payment/verify-payment?b_id={businessId}` passing the M-Pesa code as `transcode` and the exact parcel IDs and types in `packages`.
5. Re-fetch each parcel to confirm `payment_status: "paid"` before dispatch.
6. **Timeout Recovery:** If verification times out, reconcile using the original M-Pesa receipt and parcel list before initiating a new payment.

---

## 5. Field Mappings & Lookup Reference

| Concept / Field | Allowed Values / Endpoint | Integration Rules |
| :--- | :--- | :--- |
| **Package Type** | `agent`, `doorstep`, `courier` *(payment selectors may use `errand`, `rent`, `sale`)* | `courier` and `errand` refer to the same service in different contracts. Use the exact string required by the specific endpoint. |
| **Payment Option** | Request: `paymentOption: "vendor"`<br>Response: `payment_option` | Only `vendor` is accepted on agent/doorstep creation routes. |
| **Location Purpose** | `origin`, `destination`, or *omitted* | Omit for general directory listing. Passing `origin` or `destination` applies delivery restrictions. There is no `both` filter. |
| **Locations & Agents** | `GET /locations`, `/locations/zones`, `/locations/areas`, `/agents` | Live lookup data, not static enums. Refetch if an ID becomes invalid/unavailable. |
| **Doorstep Destination** | `GET /locations/doorstep-destinations` | Use this specific ID where a doorstep destination is required; do not substitute a general location ID. |
| **Create Agent IDs** | `senderAgentID_id`, `receieverAgentID_id` | Retain exact spelling (`receiever`). Doorstep uses `senderAgentID_id` + `doorstepDestinationId`. |
| **Business Categories** | `GET /business/categories` | Fetch live category IDs dynamically. |
| **Package Identifiers** | Numeric `id`, `receipt_no`, `trackingLink` | IDs are scoped by service/business. Receipt numbers are not numeric IDs. |

---

## 6. Shelf Service & KRA Invoicing

### Shelf Service (`GET /business/shelf-service`)
- Check `canCreatePackage` directly rather than inferring from provider presence.
- Shelf routes manage **fresh API-created shelf packages** only (not stock orders or redeliveries).
- Fresh shelf packages initialize with `state="request"`, `payment_option="vendor"`, and `payment_status="paid"` (an accounting marker, not a new M-Pesa transaction).
- **Pagination:** Shelf listings use **1-based** `page` (default `1`) and `limit` (default `20`, max `100`).

| Shelf `status` | Meaning |
| :--- | :--- |
| `not_requested` | Shelf service has not been requested. |
| `pending` | Awaiting operations approval; cannot create shelf packages yet. |
| `active` | Approved shelf service with eligible provider and active enrollment. |
| `unavailable` | Flag exists, but eligibility/enrollment/pause checks block use; requires operations review. |
| `stock_service` | Business uses stock service, not shelf service (cannot be converted via API). |

### KRA Invoicing (`GET /kra/invoices/{packageType}/{packageId}`)
- **Allowed `packageType` values:** `agent`, `doorstep`, `errand`, `rent_shelf`.
- **KRA Identity Status:** `enabled` or `disabled` (attaching customer identity to future invoices is separate from invoice processing status).
- **Listing & Pagination:** The invoice list endpoint returns **completed** invoices only (use the package-specific lookup for pending/failed). Pagination uses an opaque `next_cursor`—repeat identical filters on subsequent pages.

| Invoice `status` | Meaning |
| :--- | :--- |
| `not_queued` | No invoice job or completed invoice found (not proof of error/payment failure). |
| `queued` | Awaiting processing. |
| `processing` | Worker has claimed the invoice job. |
| `retry` | Awaiting retry; inspect `processing.next_attempt_at`. |
| `succeeded` | Completed local invoice details available. |
| `blocked` | Requires operational attention or local reconciliation; inspect `issue`. |
| `dead` | Automatic attempts exhausted; requires operational attention. |
| `cancelled` | Invoice job cancelled (does **not** mean package cancellation or refund). |

---

## 7. Vendor Linking & Approvals (`V1_VENDOR_APPROVAL_ENABLED`)

When enabled, `/vendor-accounts` allows multi-business accounts to provision or request access to sellers:
- **Grant Statuses:** `pending`, `active`, `declined`, `revoked`.
- **Approval Request Statuses:** `pending`, `approved`, `declined`, `expired`.
- **Delivery Statuses:**
  - `status=approved` + `delivery=already_linked`: Already active.
  - `delivery=queued`: Notification queued (not yet delivered/read).
  - `delivery=cooldown`: Rate-limited; wait for `retry_after`.
- **Access Rules:** Approval on `new.pickupmtaani.com` grants access *only* to seller-selected businesses. Pending/expired requests grant zero access. Re-fetch grants and available businesses after approval.
- **Revocation:** Sellers can revoke access in PUM Vendor. Partners can immediately disconnect without vendor approval via `POST /vendor-accounts/unlink` (with matching email and phone) or `DELETE /vendor-accounts/{userId}`.

---

## 8. Pagination, Timestamps, Print Codes, Webhooks & Error Handling

### Pagination & Dates
- **Agent/Doorstep `/mine` Listings:** Accepts **one** exact `state` string (omit for all; do not pass comma-separated lists). Supply `pageNumber` (**0-based**) and `pageSize` together. Response returns `totalCount`.
- **Timestamps:** ISO strings ending in `Z` are UTC—convert explicitly to `Africa/Nairobi` (`UTC+3`) for local display. Historical tracking timestamps may be epoch milliseconds or legacy strings.

### Print Codes (`POST /business/printcode`)
- Returns an active 6-digit code or issues a new one valid for **24 hours**.
- Calling `POST` repeatedly does **not** extend an active code's expiry. Track `expired_at` rather than using a fixed client timer.
- `GET` responses: `204` (none), `410` (expired), `409` (ambiguous).

### Webhooks
- Do **not** equate receiving a webhook event with confirmed customer delivery or successful payment. Always evaluate the payload against the service-specific state definitions in Section 3.

### HTTP Error Handling & Idempotency
Always inspect both the HTTP status code and the structured error body (not just the English message). Log request/correlation IDs for support while redacting credentials and PII.

| Status | Action |
| :--- | :--- |
| `400` | Validate and correct request inputs. |
| `401` | Check `apiKey` validity and target environment URL. |
| `403` | Check business scope (`b_id`/`x-business-id`), vendor grant consent, or feature entitlement. |
| `404` | Verify resource ID and business scope. |
| `409` | Reconcile current resource state before retrying. |
| `429` | Respect the `Retry-After` header. |
| `5xx` / Timeout | Back off exponentially. **Critical:** Reconcile create/payment requests before retrying—a timeout does not prove failure, and create/payment endpoints do not advertise general idempotency keys (except the shelf creation route, which uses its documented `Idempotency-Key` header). |