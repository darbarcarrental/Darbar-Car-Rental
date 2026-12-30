DARBAR CAR RENTAL - WEBSITE PACKAGE

HOW TO PREVIEW
1. Extract this ZIP file.
2. Open the extracted folder.
3. Open index.html in Chrome.

IMPORTANT SETUP BEFORE PUBLISHING
1. Open script.js in a text editor.
2. Find: const WHATSAPP_NUMBER = "91XXXXXXXXXX";
3. Replace XXXXXXXXXX with your business WhatsApp number (10 digits). Keep 91 at the beginning.
   Example format: 919876543210
4. Save the file.

CUSTOMIZE
- Car names and descriptions: index.html (prices are set to quote-on-request until you provide rates)
- Design and colours: style.css
- WhatsApp booking behaviour: script.js

CURRENT FUNCTIONALITY
- Responsive mobile-friendly landing page
- Car category filters
- Car selection auto-fills booking form
- Pickup and return date validation
- WhatsApp booking enquiry (after adding your number)

IMPORTANT
- Displayed car models and prices are demo placeholders, not confirmed inventory or quotations.
- This is a front-end website. It does not yet have a secure admin login, database, live availability, payment gateway or automatic booking confirmation.
- Booking is only an enquiry until you confirm availability and final price directly.
- Car photos load from Unsplash and require an internet connection.
- Before accepting self-drive bookings, publish your rental agreement, driver eligibility, ID/deposit, insurance, fuel, kilometre and cancellation terms.


WHATSAPP + TELEGRAM BOOKING ALERTS
1. WhatsApp destination is already set to DARBAR CAR RENTAL: +91 63756 92448.
2. Telegram notification uses notify.php. The bot token is NOT included in this ZIP.
3. IMPORTANT: Since the previously shared token was exposed, open Telegram and use @BotFather to revoke it and generate a NEW bot token.
4. Upload index.html, style.css, script.js, notify.php and config.php to PHP-enabled hosting.
5. Open config.php on your hosting file manager and replace PASTE_YOUR_NEW_BOT_TOKEN_HERE with the NEW token. Do not share it or put it in script.js.
6. Telegram chat ID is prefilled as 1473513407. Make sure the bot has been started by opening it in Telegram and pressing Start.
7. Test with a booking enquiry. Telegram notification is sent by the server; WhatsApp opens a pre-filled message for the customer to send.

HOSTING REQUIREMENT
Telegram alerts require PHP hosting with cURL enabled. A static-only host (such as plain GitHub Pages) cannot run notify.php. Do not publish the bot token in a public repository.
