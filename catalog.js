import { collection, getDocs } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { db, firebaseConfigured } from "./firebase.js";
import { CATEGORIES, STORE_NAME, WHATSAPP_NUMBER } from "./site-config.js";

const page = document.querySelector(".catalog-main");
const category = page?.dataset.category;
const grid = document.getElementById("productGrid");
const statusBox = document.getElementById("catalogStatus");
const countBox = document.getElementById("productCount");

function formatPrice(price, currency = "USD") {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return "Price on request";
  try {
    return new Intl.NumberFormat("en-TZ", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "TZS" ? 0 : 2
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function createProductCard(product, id) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";
  const image = document.createElement("img");
  image.src = product.imageUrl;
  image.alt = product.name || "CasaLuxe furniture";
  image.loading = "lazy";
  image.onerror = () => {
    image.remove();
    const fallback = document.createElement("div");
    fallback.className = "image-fallback";
    fallback.textContent = "CasaLuxe";
    imageWrap.append(fallback);
  };
  imageWrap.append(image);

  const details = document.createElement("div");
  details.className = "product-details";
  const categoryLabel = document.createElement("p");
  categoryLabel.className = "product-category";
  categoryLabel.textContent = CATEGORIES[product.category] || "Furniture";
  const name = document.createElement("h3");
  name.textContent = product.name || "Untitled product";
  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description || "Contact us for more details about this piece.";
  const bottom = document.createElement("div");
  bottom.className = "product-bottom";
  const price = document.createElement("strong");
  price.className = "product-price";
  price.textContent = formatPrice(product.price, product.currency || "USD");
  const buy = document.createElement("a");
  buy.className = "buy-button";
  buy.textContent = "Enquire on WhatsApp ↗";

  const message = [
    `Hello ${STORE_NAME}, I am interested in this product:`,
    `Product: ${product.name || "Furniture item"}`,
    `Category: ${CATEGORIES[product.category] || "Furniture"}`,
    `Price: ${formatPrice(product.price, product.currency || "USD")}`,
    `Product code: ${id}`,
    `Product image: ${product.imageUrl}`,
    "Please let me know if it is available and share more details."
  ].join("\n");
  buy.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  buy.target = "_blank";
  buy.rel = "noopener noreferrer";

  bottom.append(price);
  details.append(categoryLabel, name, description, bottom, buy);
  card.append(imageWrap, details);
  return card;
}

async function loadCatalog() {
  if (!firebaseConfigured || !db) {
    statusBox.textContent = "The product catalogue is not connected yet. Add your Firebase configuration in firebase.js, then refresh this page.";
    statusBox.classList.add("status-warning");
    countBox.textContent = "Firebase setup required";
    return;
  }

  try {
    const snapshot = await getDocs(collection(db, "products"));
    const products = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter((item) => item.category === category)
      .sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      });

    grid.replaceChildren();
    countBox.textContent = `${products.length} ${products.length === 1 ? "piece" : "pieces"}`;

    if (products.length === 0) {
      statusBox.textContent = "No products have been added to this category yet. Please check back soon or message us on WhatsApp.";
      statusBox.classList.remove("status-warning");
      return;
    }

    statusBox.hidden = true;
    products.forEach((product) => grid.append(createProductCard(product, product.id)));
  } catch (error) {
    console.error("Could not load CasaLuxe products:", error);
    statusBox.textContent = "We could not load the products. Check your internet connection and Firebase Firestore rules, then refresh the page.";
    statusBox.classList.add("status-warning");
    countBox.textContent = "Catalogue unavailable";
  }
}

loadCatalog();
