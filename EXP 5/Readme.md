# EXPERIMENT 05

## Title
Form Validation and Error Handling in React – GearShare Client-Side & API Error Handling

## Aim
To implement comprehensive client-side form validation, inline field error feedback, loading/disabled submission states, and structured API/network error handling across Registration, Login, Add/Edit Tool, and Rental Booking forms in **GearShare**.

## Algorithm
1. Define centralized validation functions in `validation.js`:
   - `validateRegistration(form)` – Checks required fields, Full Name (`>= 3` chars), valid email format, 10-digit mobile number, address, Password (`>= 8` chars), Confirm Password match, and Buyer/Seller role selection.
   - `validateLogin(form)` – Checks required valid email and password.
   - `validateToolForm(form)` – Validates Tool Name, Description, Category, positive Rental Price (`> 0`), Location, valid HTTP/HTTPS Image URL (when provided), and Availability selection for both Add and Edit Tool flows.
   - `validateBookingForm(form, selectedTool)` – Checks tool selection, prevents unavailable tool bookings, requires Start/End Dates, disallows past start dates, and enforces `End Date > Start Date`.
2. Implement `getFriendlyErrorMessage(error)` in `errorHandler.js` to normalize network failures (`TypeError`), HTTP status errors, and backend validation arrays.
3. Build reusable `FieldError.jsx` and `FormAlert.jsx` UI components.
4. Integrate validation into `Register.jsx`, `Login.jsx`, `SellerDashboard.jsx` (Add/Edit Tool), and `RentalBookingForm.jsx` using `useState`, `onChange`, `onSubmit`, `noValidate`, `try/catch/finally`, disabled submit buttons during submission, and inline error highlights (`.input-invalid`).

## Software Required
- **Frontend:** React (`^19.3.1`), React Router DOM (`^7.18.7`), Vite (`^8.4.3`)
- **Backend & Database:** Integrated GearShare Express + MongoDB backend (`EXP 1/backend/`, port `5000`)

## Program

### Key Source Files

**Experiment 05 Source Files (`EXP 5/`):**
- `EXP 5/src/utils/validation.js` – Validation functions for Registration, Login, Add/Edit Tool, and Rental Booking
- `EXP 5/src/utils/errorHandler.js` – Network and API error normalization utility
- `EXP 5/src/components/FieldError.jsx` & `FormAlert.jsx` – Reusable inline error and banner components
- `EXP 5/test-validation.js` – Automated validation & error-handling verification suite

**Shared Integrated Frontend (`EXP 1/frontend/src/`):**
- `EXP 1/frontend/src/utils/validation.js`, `utils/errorHandler.js`, `components/FieldError.jsx`, `components/FormAlert.jsx`
- Integrated into `pages/Register.jsx`, `pages/Login.jsx`, `pages/SellerDashboard.jsx`, and `pages/RentalBookingForm.jsx`

### Local Execution & Testing Commands (Windows PowerShell)
```powershell
# Run automated EXP 5 validation & error-handler checks
cd "VaishnaviK-24CS409\24CS409- Web Programming IV\EXP 5"
node test-validation.js
```

## Output
- **Automated Validation & Error-Handling Test Transcript (8 verified suites):** [images/validation-test-results.txt](images/validation-test-results.txt)
  - Empty registration form (all 7 required field errors caught)
  - Short name (`< 3`), invalid email, invalid mobile, short password (`< 8`), and password mismatch
  - Invalid login inputs
  - Invalid Add/Edit tool payload (negative price, invalid image URL, missing fields)
  - Invalid booking dates (`End <= Start`) and unavailable tool booking prevention
  - Friendly network failure message verification
- **Registration form validation errors:**
  ![Registration validation errors](images/registration-validation-errors.png)
- **Successful validation and registration submission:**
  ![Successful registration validation](images/registration-validation-success.png)

## Result
Client-side validation and structured error handling across all GearShare Registration, Login, Add/Edit Tool, and Rental Booking forms were implemented, integrated into the React frontend, and verified through automated test suites and production Vite builds.
