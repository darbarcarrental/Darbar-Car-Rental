// ================== CONFIG ==================
const WHATSAPP_NUMBER = "919680370991";

// ================== FIREBASE ==================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-8yqJW44EKBcqyQ81Jp7uk2oE7OcR3OE",
  authDomain: "darbar-car-rental.firebaseapp.com",
  projectId: "darbar-car-rental",
  storageBucket: "darbar-car-rental.firebasestorage.app",
  messagingSenderId: "651317434364",
  appId: "1:651317434364:web:bbd70665a151ee37cb0479"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ================== UI ==================
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
}

document.getElementById("year").textContent = new Date().getFullYear();

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".car-card").forEach(card => {
      card.style.display = filter === "all" || card.dataset.type === filter ? "" : "none";
    });
  });
});

document.querySelectorAll(".book-car").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById("carSelect").value = button.dataset.car;
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  });
});

// ================== DATE VALIDATION ==================
const today = new Date().toISOString().split("T")[0];
const pickupEl = document.getElementById("pickup");
const returnEl = document.getElementById("return");
pickupEl.min = today;
returnEl.min = today;
pickupEl.addEventListener("change", e => {
  returnEl.min = e.target.value;
  if (returnEl.value && returnEl.value < e.target.value) {
    returnEl.value = e.target.value;
  }
});

// ================== BOOKING FORM ==================
const form = document.getElementById("bookingForm");
if (form) {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const f = new FormData(form);
    const booking = {
      name: f.get("name"),
      phone: f.get("phone"),
      carType: f.get("carType"),
      car: f.get("car"),
      pickup: f.get("pickup"),
      return: f.get("return"),
      location: f.get("location"),
      details: f.get("details") || "Not specified",
      status: "new",
      createdAt: serverTimestamp()
    };

    if (new Date(booking.return) <= new Date(booking.pickup)) {
      alert("❌ Return date, Pickup date ke baad honi chahiye!");
      return;
    }

    const btn = form.querySelector(".submit-btn");
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = "Sending...";

    try {
      await addDoc(collection(db, "bookings"), booking);
    } catch (err) {
      console.error("Firestore error:", err);
      alert("❌ Booking save nahi hui. Internet check karo aur phir try karo.");
      btn.disabled = false;
      btn.innerHTML = original;
      return;
    }

    const msg = [
      "🚗 *DARBAR CAR RENTAL - BOOKING ENQUIRY*",
      "",
      "👤 Name: " + booking.name,
      "📞 Phone: " + booking.phone,
      "🎫 Type: " + booking.carType,
      "🚘 Car: " + booking.car,
      "📅 Pickup: " + booking.pickup,
      "📅 Return: " + booking.return,
      "📍 Location: " + booking.location,
      "📝 Details: " + booking.details,
      "",
      "Please confirm availability and final fare."
    ].join("\n");

    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg), "_blank");

    try {
      await fetch("notify.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking)
      });
    } catch (err) {
      console.warn("Telegram notify skip:", err);
    }

    form.reset();
    btn.disabled = false;
    btn.innerHTML = original;
    alert("✅ Enquiry bhej di gayi! WhatsApp me message send karo.");
  });
}
