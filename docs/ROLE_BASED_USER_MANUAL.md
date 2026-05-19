# SteelPlate: Layman's User Guide

Welcome to the **SteelPlate Canteen Management System**! This guide is written in plain English to help you understand exactly how to use the app, whether you are an Employee booking lunch, a Canteen Staff member verifying tokens, or an HR Administrator managing the entire operation.

---

## 1. The Employee (The Everyday User)
If you work at the company, this is your personal portal for food and expenses.

**How to get started:**
*   **Logging In:** Go to the login page, select "Employee", and enter your Employee ID (e.g., TSC1001) and password.
*   **Checking the Menu:** Click **Weekly Menu** to see what’s cooking for Breakfast, Lunch, and Evening Snacks this week.

**Booking & Cancelling:**
*   **Place Order:** Pick a date, choose a meal (like Lunch), and confirm. You will instantly get a digital "Token" (a QR code).
*   **Change of plans?** Go to **Cancel Order**. You can cancel any meal yourself, as long as it is at least **1.5 hours (90 minutes)** before the meal service begins. After that, the kitchen has started cooking, and the order is locked!

**Getting Your Food:**
*   **Scan QR:** When you reach the canteen, go to the **Scan QR** page on your phone and show it to the staff. Once they scan it, you get your food!

**Payment & Feedback:**
*   **How do you pay?** As an employee, you don't pay cash. Your company covers a portion of the cost (subsidy), and the rest is automatically logged for a monthly **salary deduction**.
*   **Your Ledger:** Check the **Ledger** page to see your exact expenses for the month. You can see how much the meal cost and how much the company paid for you.
*   **Giving Feedback:** Loved the food? Hated it? Go to the **Feedback** page. **Note:** You can only submit feedback *after* your meal has been officially scanned and marked as "Served".

---

## 2. The Visitor / Contractor (The External Guest)
If you are visiting for a day or are a temporary contractor, your portal is built for speed.

**Booking & Cancelling:**
*   You log in with a Visitor ID (e.g., VIS2001).
*   Booking and cancelling work exactly like the Employee portal. You get a digital QR token for your meals.

**Getting Your Food & Payment:**
*   **The Big Difference:** Visitors do not have a salary to deduct from.
*   When you show your QR code to the canteen staff, their screen will pop up with a **UPI QR Code**. 
*   You must scan that UPI code with your phone (Google Pay, PhonePe, etc.) and pay on the spot before they hand over your meal.

---

## 3. The Canteen Staff (The Executioner)
If you are working at the food counter, your portal is all about moving the line fast.

**The Token Desk:**
*   **Verifying Meals:** As people walk up, type in their Token Number or scan their QR code on the **Token Verification** page.
*   **Color-Coded Status:** You will instantly see if the token is valid. 
    *   🔵 **Awaiting:** Valid token, hand over the food!
    *   🟢 **Served:** This token was already used. Do not give food twice.
    *   🔴 **Expired (Not Taken):** The mealtime is over. The token is dead.

**Visitor Payments:**
*   If the person is a Visitor, the screen will automatically show a UPI QR code. Make sure they pay before you click "Confirm Served".

**Live Monitor:**
*   Check the dashboard to see how many meals you still need to serve today, and how many people missed their meals ("Not Taken").

---

## 4. The HR Administrator (The Power User)
HR controls the entire system, handles money, and fixes emergencies. 

**The Dual-Mode Dashboard:**
*   At the top right of your screen, you have a **SELF / ADMIN toggle**.
    *   **SELF:** Click this to book your own lunch or view your personal history (just like a normal employee).
    *   **ADMIN:** Click this to access the powerful HR tools. Your name and ID (e.g., *Rahul Verma [TSC1003]*) will always stay visible in the top bar so you know who is logged in.

**Financial Settlement (NEW!):**
*   **Payment Settlement:** At the end of the month, HR goes here to clear dues. You select a month, and the system groups everyone by category (Officer, Vendor, etc.). You can select everyone with a single click, exclude a few specific people if needed, and hit **"Mark Selected as Paid"** to finalize the salary deductions.

**Fixing Problems:**
*   **Search an Employee:** If an employee complains about a bill, search their name. You can see their entire history, exact timestamps (Time column), and whether they ate the food or missed it.
*   **Emergency Edits:** If someone missed the 90-minute cancellation deadline due to a real emergency, HR can go into their ledger and cancel the order for them.
*   **The 48-Hour Audit Lock:** To prevent financial fraud, HR cannot edit or cancel any order that is older than 48 hours. Historical data is locked down!

**Special Orders:**
*   **Hospitality / Guests:** Need to feed 5 VIP guests? Go to **Special Orders**. These orders skip the 90-minute deadline and the company pays 100% of the cost. *(Note: To keep your dashboard clean, the Special Orders history table is hidden until you explicitly select a date/month to view).*

**System Configuration:**
*   You control the **Pricing Matrix** (how much meals cost for different roles), the **Weekly Menu** (what's cooking), and the **Service Timings** (when the canteen opens and closes).
