# FarmMIS — Web-Based Farm Management Information System for Small-Scale Farmers

A centralized web-based platform that helps smallholder farmers replace manual, paper-based record-keeping with a digital system. It allows farmers to record, monitor, and analyze farm data in real time — including farms, crops, livestock, supplies, daily field operations, inventory, and financial ledger records (income/expenses).

---

## 1. Project Description
FarmMIS addresses the operational challenges encountered by small-scale farmers who often rely on disorganized paper notes or memory to track farming seasons. By centralizing farm parcels, crop development stages, veterinary health records, fertilizer inventory, and sales transactions into a single responsive application, FarmMIS boosts productivity, reduces operational oversights, and provides automated financial reports.

---

## 2. Main Features
1. **Farm Management (My Farms):** Register and track parcels with geolocation, size in hectares, and soil profile characteristics.
2. **Crop Lifecycle Management:** Track crops from planting through vegetative, flowering, and harvest stages with yield records in kilograms.
3. **Livestock & Veterinary Health Tracking:** Maintain animal headcounts with ear tag IDs, breed, sex, and health event logs (vaccines, dewormers, vet care).
4. **Daily Activity Logging:** Record daily fieldwork (plowing, planting, weeding, spraying, harvesting) with labor costs that automatically link to farm finances.
5. **Inventory & Farm Inputs:** Monitor seed, fertilizer, and chemical stock levels with automated low-stock warnings and deduct used quantities during field applications.
6. **Financial Records Ledger:** Categorized income and expense records with receipt references and net farm margin calculations.
7. **Automated Analytics & Reports:** Real-time dashboards, yield performance, category expense distribution, and printable summary reports.
8. **Role-Based Access Control:** Dual-role security differentiating Small-Scale Farmers (scoped to own farm records) and System Administrators (system-wide oversight and user management).

---

## 3. Technology Stack
- **Frontend:** React 19, Tailwind CSS, Lucide Icons, Vite
- **Backend:** Node.js, Express.js
- **Database:** Static JSON Files with atomic file persistence
- **Testing:** Integration & unit test suites in `backend/tests/`

---

## 4. Architecture
```
Frontend (React + Tailwind)
       ↓  (HTTP REST / JSON API)
Backend Express Server
       ↓  (Middlewares: Auth, Validation, Error Handling)
Controllers & Services
       ↓  (Atomic fs file read / write operations)
Static JSON Database (backend/src/data/*.json)
```

The frontend never directly accesses the filesystem or modifies JSON files. All reads and mutations flow through Express API endpoints.

---

## 5. Folder Structure
```
FarmMIS/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   │   ├── users.json
│   │   │   ├── farmers.json
│   │   │   ├── farms.json
│   │   │   ├── crops.json
│   │   │   ├── livestock.json
│   │   │   ├── healthRecords.json
│   │   │   ├── inputs.json
│   │   │   ├── cropInputUsage.json
│   │   │   ├── activities.json
│   │   │   ├── categories.json
│   │   │   └── financialRecords.json
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── tests/
│       ├── unit/
│       └── integration/
├── src/
│   ├── api/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── context/
│   ├── pages/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts
├── package.json
└── README.md
```

---

## 6. Static Database Explanation
This system operates on a localized static database pattern using structured JSON files stored in `backend/src/data/`.
- **Read Operations:** `JsonDbService.read()` deserializes JSON files into in-memory collections.
- **Write Operations:** Mutations (`create`, `update`, `delete`) write formatted JSON back to disk using temporary atomic swap files (`.tmp` -> rename) to prevent corruption.
- **Relational Integrity:** Foreign keys (such as `farmerId`, `farmId`, `cropId`, `categoryId`) are maintained in code by service layers.

---

## 7. JSON Data Structure
- `users.json`: Credentials, role (`admin` or `farmer`), linked `farmerId`.
- `farmers.json`: Personal contact details, address, registration date.
- `farms.json`: Name, location, size in hectares, soil classification, status.
- `crops.json`: Crop name, hybrid variety, planting date, expected harvest date, status, yield in kg.
- `livestock.json`: Ear tag number, species, breed, birth date, sex, health status.
- `healthRecords.json`: Vaccination and treatment events, vet cost, next due date.
- `inputs.json`: Supplies catalog, remaining quantity, unit, unit cost, reorder threshold.
- `cropInputUsage.json`: Linked records of applied inputs to crops.
- `activities.json`: Fieldwork description, operation type, date, labor cost, target asset.
- `financialRecords.json`: Income and expense transactions, category ID, amount, reference receipt.
- `categories.json`: Standard accounting categories (Crop Sales, Livestock Sales, Labor, Fertilizer, Seeds, etc.).

---

## 8. API Endpoints
### Authentication
- `POST /api/auth/login` — Login user with username & password
- `GET  /api/auth/me` — Retrieve active profile session
- `POST /api/auth/logout` — End user session

### Farms
- `GET    /api/farms` — Get farms (scoped to authenticated farmer)
- `GET    /api/farms/:id` — Get farm details with assets and balance
- `POST   /api/farms` — Register new farm
- `PUT    /api/farms/:id` — Edit farm
- `DELETE /api/farms/:id` — Delete farm

### Crops & Livestock
- `GET    /api/crops` — List crops (filtered by farm & status)
- `POST   /api/crops` — Register crop planting
- `PUT    /api/crops/:id` — Update crop stage / record harvest yield
- `DELETE /api/crops/:id` — Remove crop
- `GET    /api/livestock` — List livestock
- `POST   /api/livestock` — Register new animal
- `POST   /api/livestock/:id/health` — Add medical/vaccine record

### Field Operations & Inputs
- `GET    /api/activities` — Query daily farm activity logs
- `POST   /api/activities` — Log activity (auto-logs labor cost)
- `GET    /api/inputs` — View inventory supplies & stock alerts
- `POST   /api/inputs` — Create supply item
- `POST   /api/inputs/usage` — Apply input to crop (auto-deducts stock)

### Finances & Reports
- `GET    /api/financial-records` — View ledger transactions
- `POST   /api/financial-records` — Record income or expense
- `GET    /api/financial-records/categories` — List financial categories
- `GET    /api/reports/summary` — Overview dashboard KPIs & profit margin

### Administration
- `GET    /api/users` — List registered users (Admin only)
- `POST   /api/users` — Create farmer or admin account (Admin only)
- `DELETE /api/users/:id` — Remove user account (Admin only)

---

## 9. Installation
```bash
# Clone the repository and navigate into project directory
cd farmmis

# Install all dependencies
npm install
```

---

## 10. Running the Application
The full-stack application runs Express and Vite together on port 3000:
```bash
# Start development server
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 11. Testing
Run tests to verify static database file operations and business calculations:
```bash
# Run tests using tsx runner
npx tsx -e "import('./backend/tests/unit/jsonDbService.test.ts').then(m => m.runUnitTests()); import('./backend/tests/integration/api.test.ts').then(m => m.runIntegrationTests())"
```

---

## 12. Sample Login Credentials
The application includes pre-configured sample credentials on the login screen with one-click demo fill buttons:

| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Smallholder Farmer** | `juanfarmer` | `farmer123` | Juan dela Cruz — Manages Green Valley Farm & Sunrise Pasture |
| **Smallholder Farmer** | `mariasantos` | `farmer123` | Maria Santos — Manages Riverbend Organic Fields |
| **System Admin** | `admin` | `admin123` | System Administrator — Full access & user administration |

---

## 13. Known Limitations
1. **Prototype Authentication:** The login mechanism uses a session token verification layer suitable for capstone academic demonstrations. For production deployments with thousands of concurrent users, standard bcrypt hashing and JWT with HTTPS should be configured.
2. **Concurrency on Large Scales:** JSON flat files are ideal for individual smallholders and prototypes, but should be migrated to PostgreSQL/Cloud SQL if scale exceeds thousands of writes per second.
