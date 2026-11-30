# EstateLedger PMS: Multi-Unit Lease, Tenant & Maintenance Manager

**Project Blueprint #88**  
**Strict Reference & Stack:** `github.com/property-management-system/pms`  
**Pipeline:** Property & Unit Registry ➔ Tenant Lease Assignment ➔ Rent Invoicing ➔ Maintenance Ticketing

---

## 1. System Overview

EstateLedger PMS is a multi-unit residential and commercial property management system. Landlords and property managers track unit occupancy/vacancies, assign tenant lease terms, issue monthly rent invoices (`PAID`, `PENDING`, `OVERDUE`), and process tenant maintenance tickets with priority and resolution states.

---

## 2. Architecture & Modules

- **`property_units/`**: Building and rental unit registry, vacancy tracking dashboards (`OCCUPIED` vs. `AVAILABLE`).
- **`tenant_leases/`**: Lease agreement models linking tenants to units with start/end dates and monthly rent amounts.
- **`rent_billing/`**: Monthly invoice generation, payment status transitions (`PENDING` ➔ `PAID` / `OVERDUE`), and receipts.
- **`maintenance_tickets/`**: Tenant maintenance request portal with priority (`LOW`, `HIGH`, `URGENT`) and resolution tracking.
- **`tests/`**: Automated test suite verifying vacancy calculations, lease assignment, rent invoicing, and ticket resolution.

---

## 3. Verification & Testing

```bash
npm test
```
