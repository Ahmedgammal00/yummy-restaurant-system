# Yummy · Restaurant management system

[![Verify](https://github.com/Ahmedgammal00/yummy-restaurant-system/actions/workflows/verify.yml/badge.svg)](https://github.com/Ahmedgammal00/yummy-restaurant-system/actions/workflows/verify.yml)

A Spring Boot REST API serves two Angular applications. Diners browse the menu, place orders and reserve tables. Staff manage meals, review reservations and follow orders through delivery.

**Java 21 · Spring Boot 3 · Spring Security · JPA · Angular 17 · Oracle · H2**

[Run locally](#run-locally) · [Integration tests](backend/src/test/java/com/restaurant/RestaurantFlowTest.java) · [Customer homepage](docs/customer-portal.jpg) · [Menu](docs/menu.jpg)

![Staff dashboard showing one order and one reservation in the local demo](docs/admin-dashboard.jpg)

The screenshot shows a test diner’s first order. The order appears in the count immediately. Revenue counts delivered orders.

## How it works

| Flow | Implementation |
| --- | --- |
| Ordering | [OrderService](backend/src/main/java/com/restaurant/service/OrderService.java) fetches each meal, checks availability, stores the unit price and calculates the total with `BigDecimal`. |
| Reservations | [ReservationService](backend/src/main/java/com/restaurant/service/ReservationService.java) checks capacity, availability and existing pending or confirmed bookings within two hours of the requested time. |
| Authentication | [Spring Security](backend/src/main/java/com/restaurant/config/SecurityConfig.java) authenticates API calls. Controllers apply role checks and the order service checks ownership. |
| Demo data | [DemoConfig](backend/src/main/java/com/restaurant/config/DemoConfig.java) starts an in-memory database with three categories and six dishes. The table initializer adds twenty tables. |

## Run locally

Use JDK 21, Maven 3.9, Node.js 20.x and npm 10 for this version. For an API-only walkthrough, complete step 1 and open [Swagger UI](http://127.0.0.1:8080/swagger-ui.html).

### 1. Start the API

Run from the project root in PowerShell. The first line inside the backend directory prompts for a temporary password so you can try the staff dashboard. Choose a unique value of at least 12 characters and at most 72 bytes. Skip the password prompt line for a customer-only demo.

```powershell
cd backend
$env:YUMMY_DEMO_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Demo password' -AsSecureString)).Password
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

On macOS or Linux, use Bash in a new terminal from the project root.

```bash
cd backend
read -rs -p 'Demo password: ' YUMMY_DEMO_ADMIN_PASSWORD
export YUMMY_DEMO_ADMIN_PASSWORD
mvn spring-boot:run -Dspring-boot.run.profiles=demo
```

The demo binds to the loopback interface and uses an in-memory H2 database. Mail delivery is disabled. Restarting the API resets database records and signs users out. Close the terminal when finished to discard the temporary environment variable.

### 2. Start the customer portal

Open a second terminal at the repository root.

```sh
cd frontend
npm ci --ignore-scripts
npm run start:customer
```

Open [the menu](http://127.0.0.1:4202/menu). Register with a fictional address, add a dish to the cart and place a cash order. Reserve a table on a future date.

### 3. Open the staff dashboard

In a third terminal, reuse the dependencies installed in step 2.

```sh
cd frontend
npm run start:admin
```

Open [the dashboard](http://127.0.0.1:4201/) and sign in with `manager@example.invalid` and the password from step 1. Check **Orders** and **Reservations**. No manager is created if the variable is empty.

## Verify changes

```sh
cd backend
mvn -B -ntp test
cd ../frontend
npm run build
```

The tests cover price calculations, unavailable meals, nested validation, capacity, reservation conflicts, guest menu access, protected writes and a customer registration-to-order flow. GitHub Actions runs the tests and builds both web apps.

## Other configurations

The default backend configuration targets Oracle. [The environment template](backend/.env.example) lists the settings to provide through your terminal or IDE. Spring Boot does not automatically load this file. Use an isolated development schema because Hibernate schema updates and table initialization run at startup. Redis caching is optional. The demo profile runs independently of Oracle and Redis.

This is an educational portfolio project. The automated checks exercise H2 and the Angular builds. Review dependency updates, account provisioning, database migrations, file storage and mail configuration before running a public service.

Looking for the standalone front end? See [Yummy Restaurant Website](https://github.com/Ahmedgammal00/yummy-restaurant).
