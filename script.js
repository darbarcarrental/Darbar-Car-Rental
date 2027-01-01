// ================== CONFIG ==================
const WHATSAPP_NUMBER = "916376190720";
const WHATSAPP_NUMBER_2 = "917727893665";

// ================== FIREBASE ==================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy }
  from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBXr7CMeZny2AuSpedOqPCxTP7kkx8dyf4",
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

// ================== HERO CAR SLIDER ANIMATION ==================
const heroCars = document.querySelectorAll(".hero-car");
let currentCar = 0;

if (heroCars.length > 0) {
  heroCars.forEach((c, i) => {
    if (i === 0) c.classList.add("active");
    else c.classList.remove("active");
  });

  setInterval(() => {
    heroCars[currentCar].classList.remove("active");
    currentCar = (currentCar + 1) % heroCars.length;
    heroCars[currentCar].classList.add("active");
  }, 3000); // हर 3 सेकंड में बदले
}

// ================== FILTERS ==================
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

// ================== DATE VALIDATION ==================
const today = new Date().toISOString().split("T")[0];
const pickupEl = document.getElementById("pickup");
const returnEl = document.getElementById("return");
if (pickupEl && returnEl) {
  pickupEl.min = today;
  returnEl.min = today;
  pickupEl.addEventListener("change", e => {
    returnEl.min = e.target.value;
    if (returnEl.value && returnEl.value < e.target.value) {
      returnEl.value = e.target.value;
    }
  });
}

// ================== LOAD CARS FROM FIRESTORE ==================
const carGrid = document.getElementById("carGrid");
const carSelect = document.getElementById("carSelect");

function renderCars(cars) {
  if (!carGrid) return;
  if (!cars.length) {
    carGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888">No cars available right now.</div>';
    return;
  }

  carGrid.innerHTML = cars.map(c => {
    const tag = c.tag ? `<span class="tag">${esc(c.tag)}</span>` : "";
    const typeLabel = (c.type || "").charAt(0).toUpperCase() + (c.type || "").slice(1);
    return `
      <article class="car-card" data-type="${esc(c.type || "")}">
        <div class="car-image">
          <img src="${esc(c.image || "")}" alt="${esc(c.name || "")}" loading="lazy">
          ${tag}
        </div>
        <div class="car-info">
          <div>
            <h3>${esc(c.name || "")}</h3>
            <p>${esc(typeLabel)} · ${esc(c.fuel || "")} · ${esc(c.seats || "")} Seats</p>
          </div>
          <div class="price">₹${c.price12 || "-"}<small>12hr · ₹${c.price24 || "-"} 24hr</small></div>
        </div>
        <button class="book-car" data-car="${esc(c.name || "")}">Enquire about car <span>↗</span></button>
      </article>
    `;
  }).join("");

  carGrid.querySelectorAll(".book-car").forEach(button => {
    button.addEventListener("click", () => {
      if (carSelect) carSelect.value = button.dataset.car;
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });
  });

  if (carSelect) {
    const current = carSelect.value;
    carSelect.innerHTML = '<option>Any available car</option>' +
      cars.map(c => `<option>${esc(c.name || "")}</option>`).join("");
    if (current && [...carSelect.options].some(o => o.value === current)) {
      carSelect.value = current;
    }
  }

  const activeFilter = document.querySelector(".filter.active")?.dataset.filter || "all";
  carGrid.querySelectorAll(".car-card").forEach(card => {
    card.style.display = activeFilter === "all" || card.dataset.type === activeFilter ? "" : "none";
  });
}

const carsQuery = query(collection(db, "cars"), orderBy("name"));
onSnapshot(carsQuery, snap => {
  const cars = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .filter(c => c.active !== false);
  renderCars(cars);
}, err => {
  console.error("Cars load error:", err);
  if (carGrid) carGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888">Could not load cars. Refresh karke try karo.</div>';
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

    const encoded = encodeURIComponent(msg);
    const waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encoded;

    const win = window.open(waUrl, "_blank");

    const oldLink = form.querySelector(".wa-manual-link");
    if (oldLink) oldLink.remove();

    if (!win) {
      const link = document.createElement("a");
      link.href = waUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "👉 Click here to open WhatsApp & send enquiry";
      link.className = "wa-manual-link";
      link.style.cssText = "display:block;margin-top:12px;padding:12px;background:#25D366;color:#fff;text-align:center;font-weight:700;border-radius:4px;text-decoration:none";
      form.appendChild(link);
      alert("Popup block ho gaya. Neeche diye gaye green button par click karke WhatsApp kholo.");
    } else {
      form.reset();
      alert("✅ Enquiry bhej di gayi! WhatsApp me message send karo.");
    }

    btn.disabled = false;
    btn.innerHTML = original;
  });
}

// ================== HELPERS ==================
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
