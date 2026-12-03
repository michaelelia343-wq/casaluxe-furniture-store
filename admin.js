import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { auth, db, firebaseConfigured } from "./firebase.js";
import { CATEGORIES } from "./site-config.js";

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const adminMessage = document.getElementById("adminMessage");
const loginButton = document.getElementById("loginButton");
const productForm = document.getElementById("productForm");
const productList = document.getElementById("adminProductList");
const imageInput = document.getElementById("productImageUrl");
const imagePreview = document.getElementById("imagePreview");
const uploadImageButton = document.getElementById("uploadImageButton");
let cloudinaryWidget = null;
const saveButton = document.getElementById("saveProductButton");
const cancelEditButton = document.getElementById("cancelEditButton");

let activeAdmin = null;

function showMessage(element, message, type = "info") {
  element.textContent = message;
  element.className = `form-message ${type === "error" ? "message-error" : type === "success" ? "message-success" : ""}`;
  element.hidden = !message;
}

function friendlyError(error) {
  const messages = {
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "permission-denied": "Permission denied. Check the Firebase security rules and administrator access.",
    "storage/unauthorized": "Photo upload was blocked. Check the Firebase Storage rules and administrator UID."
  };
  return messages[error?.code] || error?.message || "Something went wrong. Please try again.";
}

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

function clearForm() {
  productForm.reset();
  document.getElementById("productId").value = "";
  document.getElementById("formTitle").textContent = "Add a product";
  document.getElementById("imageRequirement").textContent = "Required";
  saveButton.innerHTML = 'Save product <span aria-hidden="true">→</span>';
  cancelEditButton.hidden = true;
  imagePreview.hidden = true;
  imagePreview.removeAttribute("src");
}
function openCloudinaryWidget() {
  if (!window.cloudinary) {
    showMessage(adminMessage, "Cloudinary has not loaded. Refresh the page and try again.", "error");
    return;
  }

  if (!cloudinaryWidget) {
    cloudinaryWidget = window.cloudinary.createUploadWidget(
      {
        cloudName: "dch8w37c",
        uploadPreset: "casaluxe_products",
        sources: ["local", "camera"],
        multiple: false,
        resourceType: "image",
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
        maxFileSize: 10000000
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          showMessage(adminMessage, "Image upload failed. Please try again.", "error");
          return;
        }

        if (result && result.event === "success") {
          const imageUrl = result.info.secure_url;

          imageInput.value = imageUrl;
          imagePreview.src = imageUrl;
          imagePreview.hidden = false;

          showMessage(adminMessage, "Image uploaded successfully. You can now save your product.", "success");
        }
      }
    );
  }

  cloudinaryWidget.open();
}

function startEditing(product) {
  document.getElementById("productId").value = product.id;
  document.getElementById("productName").value = product.name || "";
  document.getElementById("productCategory").value = product.category || "tables";
  document.getElementById("productPrice").value = product.price ?? "";
  document.getElementById("productCurrency").value = product.currency || "USD";
  document.getElementById("productDescription").value = product.description || "";
  document.getElementById("formTitle").textContent = "Edit product";
  document.getElementById("imageRequirement").textContent = "Optional — keep current photo or choose a new one";
  saveButton.innerHTML = 'Update product <span aria-hidden="true">→</span>';
  cancelEditButton.hidden = false;
  imageInput.value = product.imageUrl ||"";
  if (product.imageUrl) {
    imagePreview.src = product.imageUrl;
    imagePreview.hidden = false;
  }
  document.querySelector(".admin-form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadAdminProducts() {
  if (!activeAdmin) return;
  productList.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "empty-admin-list";
  loading.textContent = "Loading products…";
  productList.append(loading);

  try {
    const snapshot = await getDocs(collection(db, "products"));
    const products = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

    document.getElementById("adminProductCount").textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;
    productList.replaceChildren();

    if (products.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-admin-list";
      empty.textContent = "No products yet. Use the form to add your first product.";
      productList.append(empty);
      return;
    }

    for (const product of products) {
      const row = document.createElement("article");
      row.className = "admin-product-row";
      const thumb = document.createElement("img");
      thumb.className = "admin-product-thumb";
      thumb.src = product.imageUrl || "";
      thumb.alt = product.name || "Product";
      const info = document.createElement("div");
      info.className = "admin-product-info";
      const name = document.createElement("strong");
      name.textContent = product.name || "Untitled product";
      const meta = document.createElement("span");
      meta.textContent = `${CATEGORIES[product.category] || "Furniture"} · ${formatPrice(product.price, product.currency || "USD")}`;
      info.append(name, meta);
      const actions = document.createElement("div");
      actions.className = "admin-product-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "small-action";
      edit.dataset.action = "edit";
      edit.dataset.id = product.id;
      edit.textContent = "Edit";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "small-action delete-action";
      remove.dataset.action = "delete";
      remove.dataset.id = product.id;
      remove.textContent = "Delete";
      actions.append(edit, remove);
      row.append(thumb, info, actions);
      productList.append(row);
    }
  } catch (error) {
    console.error("Could not load administrator products:", error);
    productList.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-admin-list message-error";
    message.textContent = friendlyError(error);
    productList.append(message);
  }
}

if (!firebaseConfigured || !auth || !db) {
  showMessage(loginMessage, "Firebase is not configured. Follow SETUP.md and add your Firebase web app details in firebase.js.", "error");
  loginButton.disabled = true;
} else {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginButton.disabled = true;
    showMessage(loginMessage, "Signing in…");
    try {
      await signInWithEmailAndPassword(
        auth,
        document.getElementById("adminEmail").value.trim(),
        document.getElementById("adminPassword").value
      );
    } catch (error) {
      showMessage(loginMessage, friendlyError(error), "error");
      loginButton.disabled = false;
    }
  });

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      activeAdmin = null;
      dashboard.hidden = true;
      loginPanel.hidden = false;
      loginButton.disabled = false;
      return;
    }

    try {
      const adminDocument = await getDoc(doc(db, "admins", user.uid));
      if (!adminDocument.exists() || adminDocument.data()?.active !== true) {
        await signOut(auth);
        showMessage(loginMessage, "This account is not approved as a CasaLuxe administrator. Add its user UID to the admins collection in Firestore, then sign in again.", "error");
        return;
      }

      activeAdmin = user;
      loginPanel.hidden = true;
      dashboard.hidden = false;
      showMessage(adminMessage, `Signed in as ${user.email || "administrator"}.`, "success");
      await loadAdminProducts();
    } catch (error) {
      await signOut(auth);
      showMessage(loginMessage, `Administrator access could not be verified. ${friendlyError(error)}`, "error");
    }
  });

  document.getElementById("logoutButton").addEventListener("click", () => signOut(auth));

  uploadImageButton.addEventListener("click", openCloudinaryWidget);
  imageInput.addEventListener("input", () => {
  const url = imageInput.value.trim();

  if (!url) {
    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");
    return;
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      throw new Error("Invalid image URL");
    }

    imagePreview.src = url;
    imagePreview.hidden = false;
  } catch {
    imagePreview.hidden = true;
  }
});
  cancelEditButton.addEventListener("click", clearForm);

  productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!activeAdmin) return;
    saveButton.disabled = true;
    showMessage(adminMessage, "Saving product....");

    const productId = document.getElementById("productId").value;

    try {
      const existingProduct = productId
  ? await getDoc(doc(db, "products", productId))
  : null;

const oldData = existingProduct?.exists()
  ? existingProduct.data()
  : {};

if (productId && !existingProduct?.exists()) {
  throw new Error("This product no longer exists. Refresh and try again.");
}

const imageUrl = imageInput.value.trim();

if (!imageUrl) {
  throw new Error("Please provide a product image URL.");
}

let parsedImageUrl;

try {
  parsedImageUrl = new URL(imageUrl);
} catch {
  throw new Error("Please enter a valid image URL.");
}

if (!["https:", "http:"].includes(parsedImageUrl.protocol)) {
  throw new Error("Image URL must start with HTTPS or HTTP.");
}

const productData = {
  name: document.getElementById("productName").value.trim(),
  category: document.getElementById("productCategory").value,
  price: Number(document.getElementById("productPrice").value),
  currency: document.getElementById("productCurrency").value,
  description: document.getElementById("productDescription").value.trim(),
  imageUrl: imageUrl,
  updatedAt: serverTimestamp()
};

if (productId) {
  await updateDoc(doc(db, "products", productId), productData);

  showMessage(adminMessage, "Product updated successfully.", "success");

} else {
  await addDoc(collection(db, "products"), {
    ...productData,
    createdAt: serverTimestamp()
  });

  showMessage(adminMessage, "Product added successfully. It is now visible in the public catalogue.", "success");
}

clearForm();
await loadAdminProducts();

    } catch (error) {
      console.error("Could not save product:", error);
      showMessage(adminMessage, friendlyError(error), "error");
    } finally {
      saveButton.disabled = false;
    }
  });

  productList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button || !activeAdmin) return;
    const productId = button.dataset.id;
    const action = button.dataset.action;
    try {
      const productRef = doc(db, "products", productId);
      const productSnapshot = await getDoc(productRef);
      if (!productSnapshot.exists()) {
        await loadAdminProducts();
        return;
      }
      const product = { id: productId, ...productSnapshot.data() };
      if (action === "edit") {
        startEditing(product);
      } else if (action === "delete") {
        const confirmed = window.confirm(`Delete “${product.name}”? This will remove it from the website.`);
        if (!confirmed) return;
        await deleteDoc(productRef);
        showMessage(adminMessage, "Product deleted.", "success");
        await loadAdminProducts();
      }
    } catch (error) {
      showMessage(adminMessage, friendlyError(error), "error");
    }
  });
}
