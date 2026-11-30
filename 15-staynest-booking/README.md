# StayNest Booking: Short-Term Property Rental & Listing Platform

**Project Blueprint #79**  
**Strict Reference & Stack:** `github.com/safak/youtube/tree/airbnb-clone`  
**Pipeline:** Location & Date Search ➔ Property Listing Detail ➔ Availability Calendar ➔ Reservation Confirmation

---

## 1. System Overview

StayNest Booking is a short-term vacation rental platform modeled after Airbnb. Users search properties by destination, date range, and guest capacity; explore photo galleries and host amenities; check date-conflict calendars; and confirm reservations with automated nightly pricing calculations.

---

## 2. Architecture & Modules

- **`search_bar/`**: Destination, check-in/check-out date range, and guest count filtering.
- **`property_listings/`**: Property listing catalog with photo galleries, host profiles, amenities, and nightly pricing.
- **`date_calendar/`**: Date-conflict engine preventing overlapping bookings on reserved calendar dates.
- **`booking_engine/`**: Total price calculator ($\text{nights} \times \text{rate} + \text{cleaningFee}$) and trip reservation records.
- **`tests/`**: Automated test suite verifying destination search, date conflict detection, and booking checkout.

---

## 3. Verification & Testing

```bash
npm test
```
