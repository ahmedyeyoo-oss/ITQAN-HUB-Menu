# ITQAN HUB Training F&B Menu Application

A comprehensive, instructor-friendly web application designed for **ITQAN HUB** training sessions with **Live Attendee QR Self-Service Ordering**, **Admin Dashboard**, and **Automated Excel (.xlsx) & PDF Reports**.

---

## 🌟 How the QR Code & Live Ordering System Works

### 1. Instructor Screen (Projector / Smartboard):
- The instructor clicks the **"كود الـ QR للمتدربين"** button (top navbar or restaurant header).
- A projector-sized **QR Code Modal** appears on the screen with the session's training details (`Course`, `Room`, `Batch`, and `Restaurant`).
- A live **Attendee Submissions Ribbon** on the instructor's screen shows real-time chips of attendees who have placed their orders (e.g., `أحمد محمد (مكرونة سي فود صوص أبيض)`).

### 2. Attendee Experience (Mobile / Laptop):
- Attendees open their mobile camera and scan the QR code displayed on the projector.
- The **Attendee Self-Service Order Screen** opens instantly on their phone:
  1. They enter their **Full Name** (`اسم المتدرب بالكامل`).
  2. They pick their favorite meal from the day's selected restaurant.
  3. They add any dietary note (e.g. *No spicy, extra sauce*).
  4. They tap **"تأكيد وإرسال طلبي (Submit My Order)"**.
- An instant confirmation ticket appears on their phone, and their order is **automatically added to the instructor's live count**!

### 3. Order Cut-Off Countdown Timer (Projector Display):
- A prominent countdown clock on the instructor screen and projector QR modal displays the remaining ordering window (presets: `10m`, `15m`, `25m`, `45m`).
- Counts down in real time and synchronizes across all attendee mobile screens.
- When time expires, attendee order submissions are safely disabled with an automated cut-off notice.

### 4. Admin Dashboard, Live Session Control & Excel Storage:
- **Access Button:** Click **"لوحة الإدارة" / "Admin Portal"** in the top navigation.
- **Login Credentials:**
  - **Username:** `admin`
  - **Password:** `ITqanDMenu1`
- **Live Active Session Management:** View, individual deletion, and 1-click batch finalization into persistent records.
- **Excel Export:** Click **"تحميل شيت إكسيل شامل (.xlsx)"** or **"تحميل إكسيل طلبات اليوم"** to download structured Excel sheets.

### 5. 80mm POS Thermal Receipt Printing:
- Dedicated **"بون استلام (80mm)"** print layout for POS thermal receipt printers.
- Includes meal items with verification checkboxes `[ ]` for ITQAN reception staff to check off incoming delivery boxes, delivery notes, and supervisor sign-off lines.

---

## 📁 File Structure

- [index.html](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/index.html) — Main application, QR modal, Attendee ordering view, and Admin Portal.
- [style.css](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/style.css) — ITQAN branding, QR projector card, and responsive mobile layouts.
- [app.js](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/app.js) — Real-time QR generator, Attendee order handler, Admin authentication, and SheetJS Excel exporter.
- [restaurants-data.js](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/restaurants-data.js) — Complete dataset of restaurants, meals, and descriptions.
- [assets/itqan-mark.svg](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/assets/itqan-mark.svg) — Official ITQAN vector emblem.

---

## 🚀 How to Run & Host

- Simply double-click [index.html](file:///c:/Users/Admin/OneDrive/Documents/ITQAN%20HUB/F&B%20Menu%20APP/index.html) in your browser.
- All files are completely self-contained in this single folder and can be deployed directly to any web hosting (CPanel, Netlify, Vercel, Firebase Hosting, or GitHub Pages) without any configuration changes!
