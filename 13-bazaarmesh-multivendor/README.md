# BazaarMesh: Federated Multi-Seller Commerce Hub

**Project Blueprint #67**  
**Strict Reference & Stack:** `github.com/6pm-tech/multi-vendor-ecommerce`  
**Pipeline:** Seller Onboarding ➔ Product Catalog & Inventory ➔ Multi-Vendor Cart ➔ Order Split & Checkout

---

## 1. System Overview

BazaarMesh is an enterprise federated multi-seller commerce hub where multiple vendors operate isolated digital storefronts within a single aggregated marketplace. Buyers can seamlessly browse products from multiple vendors, add them to a unified cart, and perform a single checkout. The backend automatically partitions the order into individual vendor sub-orders, applies platform commission structures, routes vendor-specific fulfillment states, and manages transparent payout ledger entries.

---

## 2. Architecture & Modules

The platform is designed following the strict blueprint folder architecture:

- **`auth_roles/`**: Role-based access control (RBAC) handling `Admin`, `Vendor`, and `Buyer` authentication, session verification, and privilege scoping.
- **`vendor_storefront/`**: Vendor onboarding lifecycle, merchant profile configuration, storefront customization, and commission/payout performance dashboards.
- **`catalog_api/`**: Isolated product catalog CRUD, category taxonomy, inventory stock control, tiered pricing rules, and search filters.
- **`split_checkout/`**: Unified multi-vendor cart aggregation, automated split-order partitioning per vendor upon checkout, tax/commission deductions, and order status fulfillment state machines.
- **`tests/`**: Automated end-to-end integration and unit test suite verifying the complete checkout, split, and role permission pipelines.

---

## 3. Core Functional Workflows

### 3.1 Role-Based Access Control (RBAC)
- **Admin**: Platform oversight, vendor approvals, global commission rate management (e.g. 10% marketplace fee), payout release approvals, dispute resolution.
- **Vendor**: Storefront settings, inventory and catalog management, viewing vendor-specific partitioned orders, fulfillment tracking, payout requests.
- **Buyer**: Registration, browsing products across all vendors, unified multi-vendor shopping cart, split checkout execution, order tracking.

### 3.2 Product Catalog & Inventory
- Multi-attribute catalog (SKU, title, description, price, inventory count, vendor attribution).
- Inventory locking and reservation during checkout to prevent race-condition overselling.
- Dynamic pricing and vendor-level discounts.

### 3.3 Multi-Vendor Cart & Split Checkout
1. **Aggregated Cart**: Buyer adds Item A (Vendor 1) and Item B (Vendor 2).
2. **Order Partitioning**: During checkout payment confirmation:
   - Primary Order `#ORD-xxxx` is created for Buyer.
   - Sub-Order `#ORD-xxxx-V1` assigned to Vendor 1 with item subtotal, platform commission deducted, and vendor net payout calculated.
   - Sub-Order `#ORD-xxxx-V2` assigned to Vendor 2.
3. **Fulfillment State Machine**: Each vendor independently transitions their sub-order through `PENDING` ➔ `PROCESSING` ➔ `SHIPPED` ➔ `DELIVERED`.

---

## 4. API Endpoints

### Auth & Roles (`/api/auth`)
- `POST /register`: Register user with role (`buyer`, `vendor`, `admin`).
- `POST /login`: Authenticate and receive JWT session token.
- `GET /me`: Fetch authenticated user profile and active permissions.

### Vendor Storefront (`/api/vendors`)
- `GET /`: List all active vendor storefronts.
- `GET /:id`: Retrieve public storefront metadata and product list.
- `POST /profile`: Update vendor storefront banner, bio, and business info.
- `GET /dashboard/metrics`: Vendor sales, total revenue, commission withheld, net balance.

### Catalog & Inventory (`/api/catalog`)
- `GET /products`: Filterable product search (category, vendor, price range).
- `GET /products/:id`: Detailed product item view.
- `POST /products`: Vendor creates new product in their catalog.
- `PUT /products/:id`: Update product pricing and stock inventory.
- `DELETE /products/:id`: Deactivate or remove product.

### Multi-Vendor Cart & Split Checkout (`/api/checkout`)
- `POST /cart/add`: Add product to unified session cart.
- `GET /cart`: Fetch cart items grouped and categorized by vendor.
- `POST /checkout`: Execute unified payment and generate vendor-split sub-orders.
- `GET /orders/buyer`: Fetch buyer's comprehensive order history.
- `GET /orders/vendor`: Fetch vendor's assigned split orders.
- `PATCH /orders/sub-order/:subOrderId/status`: Vendor updates fulfillment status.

---

## 5. Verification & Testing

Run the automated test suite:
```bash
npm test
```
The suite confirms:
1. Registration & token authorization across Buyer, Vendor, Admin.
2. Storefront isolation (Vendor A cannot modify Vendor B's inventory).
3. Cart aggregation of items from multiple independent vendors.
4. Correct mathematical order splitting and commission calculation.
5. Independent fulfillment progression on split sub-orders.
