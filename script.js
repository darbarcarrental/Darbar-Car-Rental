// Set your business WhatsApp number below in international format without + or spaces.
const WHATSAPP_NUMBER = "916375692448"; // DARBAR CAR RENTAL WhatsApp number

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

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
    document.getElementById("booking").scrollIntoView({behavior:"smooth"});
  });
});

const today = new Date().toISOString().split("T")[0];
document.getElementById("pickup").min = today;
document.getElementById("return").min = today;
document.getElementById("pickup").addEventListener("change", e => {
  document.getElementById("return").min = e.target.value;
  if (document.getElementById("return").value && document.getElementById("return").value < e.target.value) {
    document.getElementById("return").value = e.target.value;
  }
});

document.getElementById("bookingForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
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
    details: f.get("details") || "Not specified"
  };

  const msg = [
    "*DARBAR CAR RENTAL - BOOKING ENQUIRY*",
    "",
    "Name: " + booking.name,
    "Phone: " + booking.phone,
    "Booking type: " + booking.carType,
    "Preferred car: " + booking.car,
    "Pickup date: " + booking.pickup,
    "Return date: " + booking.return,
    "Pickup location: " + booking.location,
    "Trip details: " + booking.details,
    "",
    "Please confirm availability and final fare."
  ].join("\n");

  // WhatsApp enquiry opens on the customer's device.
  const whatsappUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  window.open(whatsappUrl, "_blank");

  // Telegram notification is sent by the PHP server; bot token stays server-side.
  try {
    const response = await fetch("notify.php", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(booking)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      console.warn("Telegram notification was not sent:", result.message || "Unknown error");
    }
  } catch (error) {
    console.warn("Telegram notification endpoint unavailable.", error);
  }
});
