# SkyGate Reserve: Airline Seat Search & Flight Reservation Engine

**Project Blueprint #80**  
**Strict Reference & Stack:** `github.com/coding-dojo-sndip/flight-booking-system`  
**Pipeline:** Route & Date Query ➔ Flight Schedule Matching ➔ Passenger & Seat Selection ➔ Ticket Issuance

---

## 1. System Overview

SkyGate Reserve is an airline reservation engine supporting airport/airline route matching, cabin class availability filtering (`Economy`, `Business`, `First`), atomic seat reservation preventing double-booking, and PNR ticket issuance with cancellation support.

---

## 2. Architecture & Modules

- **`flight_schedules/`**: Relational models for airports, airlines, flight schedules, and seat maps.
- **`route_search/`**: Origin, destination, departure date, and cabin class filtering.
- **`seat_allocation/`**: Atomic seat reservation locking preventing concurrent double-booking of identical seat numbers.
- **`ticket_bookings/`**: PNR confirmation code generator, itinerary summaries, and ticket cancellation with seat release.
- **`tests/`**: Automated test suite verifying route matching, atomic seat locking, double-book prevention, and PNR issuance/cancellation.

---

## 3. Verification & Testing

```bash
npm test
```
