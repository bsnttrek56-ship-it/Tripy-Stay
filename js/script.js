// TRIPY STAY — Front-end reservation demo.
// Bookings are saved in this browser only (localStorage), not in a shared database.

const prices = { Economy: 8500, Regular: 12500, VIP: 20000 }; // Illustrative five-star room rates in EGP per night.
const capacities = { Regular: 2, VIP: 3, Economy: 2 };
const rooms = {
  Regular: [101, 102, 103, 104],
  VIP: [201, 202, 203],
  Economy: [301, 302, 303, 304]
};
const USD_RATE = 50; // Fixed demo conversion rate: 1 USD = 50 EGP.
const STORAGE_KEY = "tripyStayBookings";
const $ = (id) => document.getElementById(id);
const today = new Date();
today.setHours(0, 0, 0, 0);

function readBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.warn("Bookings could not be read from this browser.", error);
    return [];
  }
}
let bookings = readBookings();

function saveBookings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    return true;
  } catch (error) {
    console.error("Bookings could not be saved.", error);
    return false;
  }
}
function dateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function money(amount, currency = "EGP") {
  const value = currency === "USD" ? Number(amount) / USD_RATE : Number(amount);
  return `${currency} ${value.toLocaleString("en-US", { minimumFractionDigits: currency === "USD" ? 2 : 0, maximumFractionDigits: 2 })}`;
}
function amountInEGP(amount, currency) {
  return currency === "USD" ? Number(amount) * USD_RATE : Number(amount);
}
function setupDates() {
  const todayText = dateString(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  ["qIn", "checkin"].forEach((id) => {
    $(id).min = todayText;
    if (!$(id).value) $(id).value = todayText;
  });
  ["qOut", "checkout"].forEach((id) => {
    $(id).min = dateString(tomorrow);
    if (!$(id).value) $(id).value = dateString(tomorrow);
  });
}
function numberOfNights() {
  const start = $("checkin").value;
  const end = $("checkout").value;
  if (!start || !end) return 0;
  return Math.round((new Date(end + "T00:00:00") - new Date(start + "T00:00:00")) / 86400000);
}
function updateTotal() {
  const roomType = $("room").value;
  const nights = Math.max(1, numberOfNights());
  const totalEGP = (prices[roomType] || 0) * nights;
  $("total").textContent = money(totalEGP, $("currency").value);
}
function openBooking(roomType) {
  $("bookingForm").reset();
  $("formPanel").hidden = false;
  $("success").hidden = true;
  $("alert").classList.remove("show");
  setupDates();
  if (roomType && prices[roomType]) $("room").value = roomType;
  updateTotal();
  $("overlay").classList.add("show");
  document.body.classList.add("modal-open");
}
function closeBooking() {
  $("overlay").classList.remove("show");
  document.body.classList.remove("modal-open");
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}
function findAvailableRoom(roomType, start, end) {
  const occupiedRooms = bookings
    .filter((booking) => booking.roomType === roomType && booking.status === "Confirmed" && start < booking.checkout && end > booking.checkin)
    .map((booking) => booking.roomNo);
  return rooms[roomType].find((roomNumber) => !occupiedRooms.includes(roomNumber));
}
function showError(message) {
  $("alert").textContent = message;
  $("alert").classList.add("show");
}
function submitBooking(event) {
  event.preventDefault();
  $("alert").classList.remove("show");

  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const phone = $("phone").value.trim();
  const start = $("checkin").value;
  const end = $("checkout").value;
  const roomType = $("room").value;
  const guestCount = Number($("guests").value);
  const currency = $("currency").value;
  const paymentMethod = $("payment").value;
  const nights = numberOfNights();

  if (!name || !email || !phone || !start || !end) {
    showError("Please complete all required fields.");
    return;
  }
  if (nights <= 0 || new Date(start + "T00:00:00") < today) {
    showError("Please select valid dates. Check-out must be after check-in.");
    return;
  }
  if (guestCount > capacities[roomType]) {
    showError(`${roomType} accommodates up to ${capacities[roomType]} guests.`);
    return;
  }

  const roomNumber = findAvailableRoom(roomType, start, end);
  if (!roomNumber) {
    showError(`No ${roomType} rooms are available for these dates. Please choose other dates or a different room.`);
    return;
  }

  const totalEGP = prices[roomType] * nights;
  const booking = {
    id: "TS-" + Date.now().toString().slice(-8),
    name, email, phone,
    category: $("category").value,
    checkin: start,
    checkout: end,
    nights,
    guests: guestCount,
    roomType,
    roomNo: roomNumber,
    paymentMethod,
    currency,
    totalEGP,
    total: currency === "USD" ? totalEGP / USD_RATE : totalEGP,
    requests: $("requests").value.trim(),
    status: "Confirmed"
  };

  bookings.push(booking);
  if (!saveBookings()) {
    bookings.pop();
    showError("Your browser could not save this booking. Please check browser storage settings and try again.");
    return;
  }

  $("formPanel").hidden = true;
  $("success").hidden = false;
  $("receipt").innerHTML =
    `Booking ID: <b>${booking.id}</b><br>` +
    `Guest: <b>${escapeHTML(booking.name)}</b><br>` +
    `Room: <b>${escapeHTML(roomType)} — ${roomNumber}</b><br>` +
    `Stay: <b>${start} to ${end} (${nights} nights)</b><br>` +
    `Guests: <b>${guestCount}</b><br>` +
    `Payment: <b>${escapeHTML(paymentMethod)}</b><br>` +
    `Additional notes: <b>${escapeHTML(booking.requests || "None")}</b><br>` +
    `Total: <b>${money(booking.total, currency)}</b>`;
}
function showReception() {
  $("public").hidden = true;
  $("admin").hidden = false;
  $("nav").classList.remove("open");
  renderBookings();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function showWebsite() {
  $("admin").hidden = true;
  $("public").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderBookings() {
  const searchText = $("filter").value.toLowerCase().trim();
  const visibleBookings = bookings.filter((booking) =>
    booking.name.toLowerCase().includes(searchText) || booking.id.toLowerCase().includes(searchText)
  );
  $("sBookings").textContent = bookings.length;
  $("sGuests").textContent = bookings.reduce((sum, booking) => sum + Number(booking.guests || 0), 0);
  const totalRevenueEGP = bookings.reduce((sum, booking) => sum + Number(booking.totalEGP ?? amountInEGP(booking.total || 0, booking.currency || "EGP")), 0);
  $("sRevenue").textContent = money(totalRevenueEGP, "EGP");
  $("rows").innerHTML = visibleBookings.map((booking) => {
    const currency = booking.currency || "EGP";
    const total = booking.total ?? booking.totalEGP ?? 0;
    return `<tr><td><b>${escapeHTML(booking.id)}</b></td>` +
      `<td>${escapeHTML(booking.name)}<br><small>${escapeHTML(booking.email)}</small></td>` +
      `<td>${escapeHTML(booking.roomType)}<br><small>Room ${escapeHTML(booking.roomNo)}</small></td>` +
      `<td>${escapeHTML(booking.checkin)}<br><small>to ${escapeHTML(booking.checkout)}</small></td>` +
      `<td>${Number(booking.guests || 0)}</td><td>${escapeHTML(booking.paymentMethod || "—")}</td>` +
      `<td>${money(total, currency)}</td><td><span class="pill">${escapeHTML(booking.status || "Confirmed")}</span></td></tr>`;
  }).join("");
  $("empty").hidden = visibleBookings.length > 0;
}

// Navigation: scroll to the selected section and close the mobile menu.
document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href").slice(1);
    const target = $(targetId);
    if (!target) return;
    event.preventDefault();
    $("nav").classList.remove("open");
    history.replaceState(null, "", "#" + targetId);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
document.querySelectorAll("[data-book]").forEach((button) => button.addEventListener("click", () => openBooking()));
document.querySelectorAll("[data-room]").forEach((button) => button.addEventListener("click", () => openBooking(button.dataset.room)));

$("close").addEventListener("click", closeBooking);
$("overlay").addEventListener("click", (event) => { if (event.target === $("overlay")) closeBooking(); });
$("bookingForm").addEventListener("submit", submitBooking);
["room", "currency"].forEach((id) => $(id).addEventListener("change", updateTotal));
["checkin", "checkout"].forEach((id) => {
  $(id).addEventListener("change", () => {
    if (id === "checkin" && $("checkin").value) {
      const nextDay = new Date($("checkin").value + "T00:00:00");
      nextDay.setDate(nextDay.getDate() + 1);
      $("checkout").min = dateString(nextDay);
      if ($("checkout").value <= $("checkin").value) $("checkout").value = dateString(nextDay);
    }
    updateTotal();
  });
});
$("quick").addEventListener("submit", (event) => {
  event.preventDefault();
  const checkIn = $("qIn").value;
  const checkOut = $("qOut").value;
  if (!checkIn || !checkOut || checkOut <= checkIn) {
    alert("Please choose a check-out date after the check-in date.");
    return;
  }
  openBooking($("qRoom").value);
  $("checkin").value = checkIn;
  $("checkout").value = checkOut;
  $("guests").value = $("qGuests").value;
  updateTotal();
});

$("adminBtn").addEventListener("click", showReception);
$("footerAdmin").addEventListener("click", (event) => { event.preventDefault(); showReception(); });
$("homeBtn").addEventListener("click", showWebsite);
$("back").addEventListener("click", (event) => { event.preventDefault(); showWebsite(); });
$("filter").addEventListener("input", renderBookings);
$("done").addEventListener("click", () => { closeBooking(); showWebsite(); });
$("hamb").addEventListener("click", () => {
  const isOpen = $("nav").classList.toggle("open");
  $("hamb").setAttribute("aria-expanded", String(isOpen));
});
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeBooking(); });
setupDates();
