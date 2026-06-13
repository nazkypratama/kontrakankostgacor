const state = {
	listings: [],
	query: "",
	type: "all",
	availability: "all",
	sort: "recommended",
	selectedListing: null,
	bookingStatus: "Belum ada booking aktif"
};

const listingGrid = document.getElementById("listingGrid");
const resultInfo = document.getElementById("resultInfo");
const listingCount = document.getElementById("listingCount");
const totalListing = document.getElementById("totalListing");
const highlightCard = document.getElementById("highlightCard");
const statusLine = document.getElementById("statusLine");
const processStage = document.getElementById("processStage");
const processPercent = document.getElementById("processPercent");
const progressBar = document.getElementById("progressBar");
const bookingSummary = document.getElementById("bookingSummary");
const bookingModal = document.getElementById("bookingModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const confirmBookingBtn = document.getElementById("confirmBookingBtn");
const mapsLink = document.getElementById("mapsLink");
const modalTitle = document.getElementById("modalTitle");
const modalType = document.getElementById("modalType");
const modalLocation = document.getElementById("modalLocation");
const modalPrice = document.getElementById("modalPrice");
const modalImage = document.getElementById("modalImage");
const modalGallery = document.getElementById("modalGallery");
const modalRating = document.getElementById("modalRating");
const modalDistance = document.getElementById("modalDistance");
const modalStatus = document.getElementById("modalStatus");
const modalDescription = document.getElementById("modalDescription");
const modalAddress = document.getElementById("modalAddress");
const modalFacilities = document.getElementById("modalFacilities");
const bookerName = document.getElementById("bookerName");
const bookerPhone = document.getElementById("bookerPhone");
const bookerNote = document.getElementById("bookerNote");
const agreeBooking = document.getElementById("agreeBooking");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const availabilityFilter = document.getElementById("availabilityFilter");
const sortFilter = document.getElementById("sortFilter");

function formatRupiah(value) {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0
	}).format(value);
}

function createFetchableDataset() {
	return [
		"https://jsonplaceholder.typicode.com/users",
		"/api/listings"
	];
}

function createAccent(index) {
	return index % 2 === 0
		? "linear-gradient(135deg, #0f766e 0%, #134e4a 100%)"
		: "linear-gradient(135deg, #7c2d12 0%, #9a3412 100%)";
}

function createListingFromUser(user, index) {
	const typeOptions = ["Kost Putri", "Kost Putra", "Kontrakan Keluarga"];
	const statusOptions = ["Tersedia", "Terisi sebagian"];
	const street = user.address?.street || "Jalan utama";
	const suite = user.address?.suite || `No. ${index + 1}`;
	const city = user.address?.city || "Kota Arunika";
	const companyName = user.company?.name || "Hunian nyaman";
	const catchPhrase = user.company?.catchPhrase || "Tempat tinggal praktis dan rapi.";
	const bs = user.company?.bs || "Akses mudah dan lingkungan tenang.";

	return {
		name: `${user.name} Residence`,
		type: typeOptions[index % typeOptions.length],
		area: `Area ${city}`,
		address: `${street} ${suite}, ${city}`,
		mapQuery: `${user.name} ${street} ${city}`,
		price: 650000 + (index * 95000),
		rating: Math.min(5, 4.4 + ((index % 5) * 0.12)),
		status: statusOptions[index % statusOptions.length],
		distance: `${3 + index} menit dari pusat aktivitas`,
		description: `${companyName}. ${catchPhrase} ${bs}`,
		facilities: ["WiFi", "Area parkir", user.phone ? "Kontak aktif" : "Booking fleksibel"],
		accent: createAccent(index)
	};
}

function normalizeListings(listings) {
	if (!Array.isArray(listings)) {
		return [];
	}

	if (listings.length === 0) {
		return [];
	}

	if (typeof listings[0].price === "number" && Array.isArray(listings[0].facilities)) {
		return listings;
	}

	return listings.map((listing, index) => createListingFromUser(listing, index));
}

function createMapsUrl(listing) {
	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.mapQuery || `${listing.name} ${listing.address}`)}`;
}

function createRoomScene(title, palette) {
	const svg = `
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" role="img" aria-label="${title}">
		<defs>
			<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stop-color="${palette[0]}" />
				<stop offset="100%" stop-color="${palette[1]}" />
			</linearGradient>
			<linearGradient id="light" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="rgba(255,255,255,0.82)" />
				<stop offset="100%" stop-color="rgba(255,255,255,0.12)" />
			</linearGradient>
		</defs>
		<rect width="960" height="640" rx="36" fill="url(#bg)" />
		<rect x="60" y="92" width="840" height="430" rx="28" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" />
		<rect x="112" y="150" width="250" height="186" rx="20" fill="rgba(255,255,255,0.16)" />
		<rect x="386" y="146" width="460" height="214" rx="22" fill="rgba(255,255,255,0.12)" />
		<rect x="434" y="184" width="156" height="108" rx="14" fill="url(#light)" />
		<rect x="620" y="184" width="172" height="108" rx="14" fill="rgba(255,255,255,0.14)" />
		<rect x="140" y="380" width="680" height="68" rx="18" fill="rgba(0,0,0,0.22)" />
		<rect x="182" y="428" width="188" height="86" rx="16" fill="rgba(255,255,255,0.18)" />
		<rect x="404" y="418" width="198" height="104" rx="20" fill="rgba(0,0,0,0.2)" />
		<circle cx="792" cy="134" r="42" fill="rgba(255,255,255,0.16)" />
		<text x="80" y="612" fill="rgba(255,255,255,0.92)" font-family="Space Grotesk, Arial, sans-serif" font-size="34" font-weight="700">${title}</text>
	</svg>`;
	return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function enrichListings(listings) {
	return listings.map((listing, index) => {
		const roomImage = createRoomScene(listing.name, index % 2 === 0 ? ["#1f3b73", "#0f172a"] : ["#0f766e", "#052e2b"]);
		const secondImage = createRoomScene(`${listing.type} view`, index % 3 === 0 ? ["#7c2d12", "#431407"] : ["#6d28d9", "#1e1b4b"]);
		const thirdImage = createRoomScene("Interior detail", index % 2 === 0 ? ["#166534", "#052e16"] : ["#be185d", "#500724"]);
		const fourthImage = createRoomScene("Fasad & akses", index % 2 === 0 ? ["#334155", "#111827"] : ["#78350f", "#3f1d0c"]);
		return {
			...listing,
			images: [roomImage, secondImage, thirdImage, fourthImage]
		};
	});
}

function setProcessStage(percent, stage) {
	processPercent.textContent = `${percent}%`;
	processStage.textContent = stage;
	progressBar.style.width = `${percent}%`;
}

function matchesFilters(listing) {
	const haystack = `${listing.name} ${listing.type} ${listing.area} ${listing.description} ${listing.facilities.join(" ")}`.toLowerCase();
	const queryMatch = haystack.includes(state.query.toLowerCase());
	const typeMatch = state.type === "all" || listing.type === state.type;
	const availabilityMatch = state.availability === "all" || listing.status === state.availability;
	return queryMatch && typeMatch && availabilityMatch;
}

function sortListings(items) {
	const sorted = [...items];
	if (state.sort === "lowest") {
		sorted.sort((a, b) => a.price - b.price);
	} else if (state.sort === "highest") {
		sorted.sort((a, b) => b.price - a.price);
	} else {
		sorted.sort((a, b) => b.rating - a.rating || a.price - b.price);
	}
	return sorted;
}

function renderHighlight(items) {
	const best = items[0];
	if (!best) {
		highlightCard.textContent = "Tidak ada data yang cocok dengan filter saat ini.";
		return;
	}

	highlightCard.innerHTML = `
		<div class="type-pill">${best.type}</div>
		<div style="display:grid; gap: 8px;">
			<strong style="font-size: 1.2rem;">${best.name}</strong>
			<span class="location">${best.area} • ${best.distance}</span>
			<span class="price">${formatRupiah(best.price)} / bulan</span>
		</div>
	`;
}

function updateBookingSummary() {
	bookingSummary.innerHTML = `
		<div>
			<strong>${state.bookingStatus}</strong>
			<p>${state.selectedListing ? `${state.selectedListing.name} • ${state.selectedListing.address}` : "Tekan tombol booking pada salah satu listing untuk memulai."}</p>
		</div>
		<div class="badge">${state.selectedListing ? "Siap diteruskan" : "Menunggu aksi pengguna"}</div>
	`;
}

function openBookingModal(listing) {
	state.selectedListing = listing;
	modalTitle.textContent = listing.name;
	modalType.textContent = listing.type;
	modalLocation.textContent = `${listing.area} • ${listing.address}`;
	modalPrice.textContent = `${formatRupiah(listing.price)} / bulan`;
	modalImage.src = listing.images[0];
	modalImage.alt = `Foto kamar ${listing.name}`;
	modalRating.textContent = listing.rating.toFixed(1);
	modalDistance.textContent = listing.distance;
	modalStatus.textContent = listing.status;
	modalDescription.textContent = listing.description;
	modalAddress.textContent = listing.address;
	modalFacilities.innerHTML = listing.facilities.map((item) => `<span>${item}</span>`).join("");
	mapsLink.href = createMapsUrl(listing);
	modalImage.src = listing.images[0];
	modalGallery.innerHTML = listing.images.map((image, index) => `
		<img class="modal-thumb" src="${image}" alt="Foto ${index + 1} ${listing.name}" loading="lazy" />
	`).join("");
	modalGallery.querySelectorAll(".modal-thumb").forEach((thumb) => {
		thumb.addEventListener("click", () => {
			modalImage.src = thumb.src;
		});
	});
	agreeBooking.checked = false;
	bookerName.value = "";
	bookerPhone.value = "";
	bookerNote.value = "";
	bookingModal.classList.add("is-open");
	bookingModal.setAttribute("aria-hidden", "false");
	bookerName.focus();
}

function closeBookingModal() {
	bookingModal.classList.remove("is-open");
	bookingModal.setAttribute("aria-hidden", "true");
}

function setBookingStatus(message) {
	state.bookingStatus = message;
	updateBookingSummary();
}

function renderListings(items) {
	const filtered = sortListings(items.filter(matchesFilters));
	listingGrid.innerHTML = "";

	if (filtered.length === 0) {
		listingGrid.innerHTML = `
			<div class="empty-state">
				Tidak ada listing yang cocok. Coba ubah kata kunci atau filter yang digunakan.
			</div>
		`;
	} else {
		filtered.forEach((listing, index) => {
			const card = document.createElement("article");
			card.className = "listing-card";
			card.style.animationDelay = `${index * 70}ms`;
			card.innerHTML = `
				<div class="thumb" style="--thumb: ${listing.accent};">
					<img class="room-photo" src="${listing.images[0]}" alt="Foto kamar ${listing.name}" loading="lazy" />
					<div style="display:flex; justify-content:space-between; gap: 10px; align-items:end; margin-top: 10px;">
						<span class="type-pill" style="margin-bottom: 0;">${listing.type}</span>
						<span class="price">${formatRupiah(listing.price)} / bulan</span>
					</div>
				</div>
				<div class="card-body">
					<div class="card-head">
						<div>
							<h3>${listing.name}</h3>
							<div class="location">${listing.area}</div>
						</div>
						<div class="rating">★ ${listing.rating.toFixed(1)}</div>
					</div>
					<p class="description">${listing.description}</p>
					<div class="photo-row">
						<img class="photo-mini" src="${listing.images[1]}" alt="Sudut kamar ${listing.name}" loading="lazy" />
						<img class="photo-mini" src="${listing.images[2]}" alt="Detail interior ${listing.name}" loading="lazy" />
					</div>
					<div class="meta">
						${listing.facilities.map((item) => `<span>${item}</span>`).join("")}
					</div>
					<div class="availability">
						<div>
							<small>${listing.distance}</small>
						</div>
						<div class="badge">${listing.status}</div>
					</div>
					<div class="card-actions">
						<button class="button button-ghost action-button" type="button" data-action="address">Lihat alamat</button>
						<button class="button button-primary action-button" type="button" data-action="book">Booking</button>
					</div>
				</div>
			`;
			card.querySelector('[data-action="address"]').addEventListener("click", () => {
				openBookingModal(listing);
			});
			card.querySelector('[data-action="book"]').addEventListener("click", () => {
				openBookingModal(listing);
			});
			listingGrid.appendChild(card);
		});
	}

	resultInfo.textContent = `${filtered.length} listing cocok dengan filter yang dipilih.`;
	listingCount.textContent = `${filtered.length} item`;
	renderHighlight(filtered);
}

function updateStateFromUI() {
	state.query = searchInput.value.trim();
	state.type = typeFilter.value;
	state.availability = availabilityFilter.value;
	state.sort = sortFilter.value;
	renderListings(state.listings);
}

function bindModalEvents() {
	closeModalBtn.addEventListener("click", closeBookingModal);
	bookingModal.addEventListener("click", (event) => {
		if (event.target === bookingModal) {
			closeBookingModal();
		}
	});
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape") {
			closeBookingModal();
		}
	});
	confirmBookingBtn.addEventListener("click", async () => {
		if (!state.selectedListing) {
			return;
		}
		if (!agreeBooking.checked) {
			setBookingStatus("Silakan setujui detail booking dulu.");
			return;
		}
		const customerName = bookerName.value.trim() || "Pengguna";
		const phone = bookerPhone.value.trim() || "-";
		const note = bookerNote.value.trim() || "Tidak ada catatan tambahan.";
		confirmBookingBtn.disabled = true;
		confirmBookingBtn.textContent = "Memproses...";
		setBookingStatus(`Booking diajukan untuk ${state.selectedListing.name}. Menunggu penerimaan.`);
		await new Promise((resolve) => window.setTimeout(resolve, 700));
		setBookingStatus(`Booking diterima: ${customerName} • ${state.selectedListing.name}`);
		bookingSummary.innerHTML = `
			<div>
				<strong>Booking diterima</strong>
				<p>${customerName} • ${state.selectedListing.name}<br />${state.selectedListing.address}<br />WA: ${phone}<br />Catatan: ${note}</p>
			</div>
			<div class="badge">Diterima</div>
		`;
		confirmBookingBtn.disabled = false;
		confirmBookingBtn.textContent = "Booking diterima";
		closeBookingModal();
	});
}

async function loadData() {
	try {
		setProcessStage(12, "Mengambil data listing...");
		statusLine.textContent = "Memproses data kamar...";
		await new Promise((resolve) => window.setTimeout(resolve, 450));
		setProcessStage(38, "Mengecek isi data...");
		await new Promise((resolve) => window.setTimeout(resolve, 350));

		const sources = createFetchableDataset();
		let fetchedListings = null;
		let lastError = null;

		for (const source of sources) {
			try {
				const response = await fetch(source);
				if (!response.ok) {
					throw new Error(`Gagal mengambil data dari ${source}`);
				}
				fetchedListings = await response.json();
				break;
			} catch (error) {
				lastError = error;
			}
		}

		if (!fetchedListings) {
			throw lastError || new Error("Gagal mengambil data listing.");
		}

		setProcessStage(74, "Menyiapkan foto dan kartu...");
		await new Promise((resolve) => window.setTimeout(resolve, 250));
		state.listings = enrichListings(normalizeListings(fetchedListings));
		totalListing.textContent = state.listings.length.toString();
		statusLine.textContent = `Data berhasil dimuat: ${state.listings.length} listing siap dipilih.`;
		setProcessStage(100, "Selesai ditampilkan.");
		renderListings(state.listings);
		updateBookingSummary();
	} catch (error) {
		listingGrid.innerHTML = `
			<div class="empty-state">
				Data belum bisa dimuat. Silakan muat ulang halaman.
			</div>
		`;
		statusLine.textContent = "Gagal memuat data.";
		resultInfo.textContent = "Tidak ada data yang bisa ditampilkan saat ini.";
		listingCount.textContent = "0 item";
		setProcessStage(0, "Terjadi gangguan pemrosesan.");
	}
}

searchInput.addEventListener("input", updateStateFromUI);
typeFilter.addEventListener("change", updateStateFromUI);
availabilityFilter.addEventListener("change", updateStateFromUI);
sortFilter.addEventListener("change", updateStateFromUI);

bindModalEvents();

loadData();