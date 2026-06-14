/* =========================================================
   BILI LANDING PAGE APP JS
   Fixed for New Order + OrderItem System
========================================================= */


/* ================================
   API CONFIG
================================ */

const API_BASE_URL = "http://127.0.0.1:7001";

const CATEGORY_API = `${API_BASE_URL}/api/categories/`;
const PRODUCT_API = `${API_BASE_URL}/api/products/`;

// IMPORTANT:
// old API /api/place-order/ old Order model use korto.
// new model e Order + OrderItem structure.
// tai ekhon direct orders app er add_order view hit korbe.
const ORDER_API = `${API_BASE_URL}/orders/add/`;


/* ================================
   APP STATE
================================ */

let allCategories = [];
let allProducts = [];
let filteredProducts = [];

let cart = JSON.parse(localStorage.getItem("bili_cart")) || [];

let activeCategory = "all";
let selectedProduct = null;

let checkoutMode = "cart";
let buyNowItem = null;

let pendingOrderPayload = null;


/* ================================
   DOM ELEMENTS
================================ */

const loader = document.getElementById("loader");

const hamburgerBtn = document.getElementById("hamburgerBtn");
const navLinks = document.getElementById("navLinks");

const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");

const scrollCategoryBtn = document.getElementById("scrollCategoryBtn");

const categoryBar = document.getElementById("categoryBar");
const productsGrid = document.getElementById("productsGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const openCheckoutBtn = document.getElementById("openCheckoutBtn");

const productDetailsModal = document.getElementById("productDetailsModal");
const closeProductDetailsBtn = document.getElementById("closeProductDetailsBtn");

const detailsImage = document.getElementById("detailsImage");
const detailsCategory = document.getElementById("detailsCategory");
const detailsName = document.getElementById("detailsName");
const detailsPrice = document.getElementById("detailsPrice");
const detailsCode = document.getElementById("detailsCode");
const detailsStock = document.getElementById("detailsStock");
const detailsSize = document.getElementById("detailsSize");
const detailsColor = document.getElementById("detailsColor");
const detailsDescription = document.getElementById("detailsDescription");
const detailsAddCartBtn = document.getElementById("detailsAddCartBtn");
const detailsBuyNowBtn = document.getElementById("detailsBuyNowBtn");

const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
const checkoutForm = document.getElementById("checkoutForm");

const customerName = document.getElementById("customerName");
const customerPhone = document.getElementById("customerPhone");

const deliveryArea = document.getElementById("deliveryArea");
const customerDistrict = document.getElementById("customerDistrict");
const customerArea = document.getElementById("customerArea");
const customerRoad = document.getElementById("customerRoad");
const customerHouse = document.getElementById("customerHouse");
const customerAddress = document.getElementById("customerAddress");

const paymentMethod = document.getElementById("paymentMethod");
const orderNote = document.getElementById("orderNote");

const checkoutItemsTotal = document.getElementById("checkoutItemsTotal");
const checkoutDeliveryCharge = document.getElementById("checkoutDeliveryCharge");
const checkoutGrandTotal = document.getElementById("checkoutGrandTotal");

const orderConfirmModal = document.getElementById("orderConfirmModal");
const closeConfirmBtn = document.getElementById("closeConfirmBtn");
const cancelFinalOrderBtn = document.getElementById("cancelFinalOrderBtn");
const confirmFinalOrderBtn = document.getElementById("confirmFinalOrderBtn");

const confirmItems = document.getElementById("confirmItems");
const confirmName = document.getElementById("confirmName");
const confirmPhone = document.getElementById("confirmPhone");
const confirmAddress = document.getElementById("confirmAddress");
const confirmPayment = document.getElementById("confirmPayment");
const confirmItemsTotal = document.getElementById("confirmItemsTotal");
const confirmDeliveryCharge = document.getElementById("confirmDeliveryCharge");
const confirmGrandTotal = document.getElementById("confirmGrandTotal");

const confirmDeliveryArea = document.getElementById("confirmDeliveryArea");
const confirmDistrict = document.getElementById("confirmDistrict");

const thankYouModal = document.getElementById("thankYouModal");
const closeThankYouBtn = document.getElementById("closeThankYouBtn");
const thankYouOrderCode = document.getElementById("thankYouOrderCode");

const toast = document.getElementById("toast");

const customerDistrictSearch = document.getElementById("customerDistrictSearch");
const districtDropdown = document.getElementById("districtDropdown");
const districtClearBtn = document.getElementById("districtClearBtn");
const districtShell = document.querySelector(".searchable-district-shell");


const districtOptions = [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
    "Bagerhat",
    "Chuadanga",
    "Jessore",
    "Jhenaidah",
    "Khulna",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
    "Bogra",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Chapainawabganj",
    "Pabna",
    "Rajshahi",
    "Sirajganj",
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Rangpur",
    "Thakurgaon",
    "Barguna",
    "Barisal",
    "Bhola",
    "Jhalokati",
    "Patuakhali",
    "Pirojpur",
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Chittagong",
    "Comilla",
    "Cox's Bazar",
    "Feni",
    "Khagrachari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
    "Habiganj",
    "Maulvibazar",
    "Sunamganj",
    "Sylhet",
    "Jamalpur",
    "Mymensingh",
    "Netrokona",
    "Sherpur"
];


/* ================================
   INITIAL LOAD
================================ */

document.addEventListener("DOMContentLoaded", async function () {
    initTheme();
    bindEvents();
    initScrollReveal();
    initButtonRipple();
    handleDeliveryAreaChange();

    const loaderTimer = setTimeout(() => {
        hideLoader();
    }, 1000);

    try {
        await Promise.all([
            loadCategories(),
            loadProducts()
        ]);
    } catch (error) {
        console.error("Initial data load failed:", error);
    } finally {
        updateCartUI();
        updateCheckoutSummary();

        clearTimeout(loaderTimer);

        setTimeout(() => {
            hideLoader();
        }, 450);
    }
});


function hideLoader() {
    if (!loader) return;

    loader.classList.add("hide");

    setTimeout(() => {
        loader.style.display = "none";
    }, 350);
}


/* ================================
   EVENT BINDINGS
================================ */

function bindEvents() {
    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener("click", toggleMobileMenu);

        navLinks.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMobileMenu);
        });
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", toggleTheme);
    }

    if (scrollCategoryBtn) {
        scrollCategoryBtn.addEventListener("click", function () {
            const target = document.getElementById("categories");

            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", debounce(applyFilters, 180));
    }

    if (openCartBtn) {
        openCartBtn.addEventListener("click", openCart);
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener("click", closeCart);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener("click", closeCart);
    }

    if (openCheckoutBtn) {
        openCheckoutBtn.addEventListener("click", startCartCheckout);
    }

    if (closeProductDetailsBtn) {
        closeProductDetailsBtn.addEventListener("click", closeProductDetails);
    }

    if (productDetailsModal) {
        productDetailsModal.addEventListener("click", function (e) {
            if (e.target === productDetailsModal) {
                closeProductDetails();
            }
        });
    }

    if (detailsAddCartBtn) {
        detailsAddCartBtn.addEventListener("click", function () {
            if (!selectedProduct) return;

            addToCart(Number(selectedProduct.id));
        });
    }

    if (detailsBuyNowBtn) {
        detailsBuyNowBtn.addEventListener("click", function () {
            if (!selectedProduct) return;

            startBuyNowCheckout(Number(selectedProduct.id));
        });
    }

    if (closeCheckoutBtn) {
        closeCheckoutBtn.addEventListener("click", closeCheckout);
    }

    if (checkoutModal) {
        checkoutModal.addEventListener("click", function (e) {
            if (e.target === checkoutModal) {
                closeCheckout();
            }
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", reviewOrderBeforeSubmit);
    }

    if (deliveryArea) {
        deliveryArea.addEventListener("change", handleDeliveryAreaChange);
    }

    if (customerName) {
        customerName.addEventListener("input", function () {
            validateSingleField("name");
        });
    }

    if (customerPhone) {
        customerPhone.addEventListener("input", function () {
            this.value = this.value.replace(/[^0-9]/g, "").slice(0, 11);
            validateSingleField("phone");
        });
    }

    if (customerDistrict) {
        customerDistrict.addEventListener("change", function () {
            updateGeneratedFullAddress();
            validateSingleField("district");
            validateSingleField("address");
        });
    }

    if (customerArea) {
        customerArea.addEventListener("input", function () {
            updateGeneratedFullAddress();
            validateSingleField("area");
            validateSingleField("address");
        });
    }

    if (customerRoad) {
        customerRoad.addEventListener("input", function () {
            updateGeneratedFullAddress();
            validateSingleField("road");
            validateSingleField("address");
        });
    }

    if (customerHouse) {
        customerHouse.addEventListener("input", function () {
            updateGeneratedFullAddress();
            validateSingleField("house");
            validateSingleField("address");
        });
    }

    if (closeConfirmBtn) {
        closeConfirmBtn.addEventListener("click", closeOrderConfirm);
    }

    if (cancelFinalOrderBtn) {
        cancelFinalOrderBtn.addEventListener("click", function () {
            closeOrderConfirm();
            openCheckout();
        });
    }

    if (confirmFinalOrderBtn) {
        confirmFinalOrderBtn.addEventListener("click", submitFinalOrder);
    }

    if (orderConfirmModal) {
        orderConfirmModal.addEventListener("click", function (e) {
            if (e.target === orderConfirmModal) {
                closeOrderConfirm();
            }
        });
    }

    if (closeThankYouBtn) {
        closeThankYouBtn.addEventListener("click", closeThankYouModal);
    }

    if (thankYouModal) {
        thankYouModal.addEventListener("click", function (e) {
            if (e.target === thankYouModal) {
                closeThankYouModal();
            }
        });
    }

    if (customerDistrictSearch) {
        customerDistrictSearch.addEventListener("click", function () {
            if (customerDistrictSearch.readOnly && customerDistrictSearch.value === "Dhaka") {
                return;
            }

            customerDistrictSearch.readOnly = false;
            openDistrictDropdown();
            renderDistrictDropdown(customerDistrictSearch.value.trim());
        });

        customerDistrictSearch.addEventListener("input", function () {
            customerDistrict.value = "";
            updateDistrictShellState();
            renderDistrictDropdown(this.value.trim());
            validateSingleField("district");
            updateGeneratedFullAddress();
            validateSingleField("address");
        });
    }

    if (districtClearBtn) {
        districtClearBtn.addEventListener("click", function () {
            customerDistrict.value = "";
            customerDistrictSearch.value = "";
            customerDistrictSearch.readOnly = false;

            updateDistrictShellState();
            renderDistrictDropdown("");
            openDistrictDropdown();

            updateGeneratedFullAddress();
            validateSingleField("district");
            validateSingleField("address");
        });
    }

    document.addEventListener("click", function (e) {
        if (!districtShell) return;

        if (!districtShell.contains(e.target)) {
            closeDistrictDropdown();
        }
    });

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            closeProductDetails();
            closeCheckout();
            closeOrderConfirm();
            closeMobileMenu();
        }
    });
}


/* ================================
   DELIVERY AREA LOGIC
================================ */

function handleDeliveryAreaChange() {
    if (!deliveryArea || !customerDistrict || !customerDistrictSearch) {
        updateCheckoutSummary();
        return;
    }

    const deliveryCharge = Number(deliveryArea.value || 0);

    if (deliveryCharge === 70) {
        customerDistrict.value = "Dhaka";
        customerDistrictSearch.value = "Dhaka";
        customerDistrictSearch.readOnly = true;

        setFieldValid(customerDistrict, "customerDistrictError");
        closeDistrictDropdown();
    }

    if (deliveryCharge === 130) {
        customerDistrict.value = "";
        customerDistrictSearch.value = "";
        customerDistrictSearch.readOnly = false;

        clearSingleField(customerDistrict, "customerDistrictError");
        renderDistrictDropdown("");
    }

    updateDistrictShellState();
    updateGeneratedFullAddress();
    validateSingleField("address");
    updateCheckoutSummary();
}


function openDistrictDropdown() {
    if (!districtShell) return;

    districtShell.classList.add("open");
}


function closeDistrictDropdown() {
    if (!districtShell) return;

    districtShell.classList.remove("open");
}


function renderDistrictDropdown(keyword = "") {
    if (!districtDropdown) return;

    const deliveryCharge = Number(deliveryArea ? deliveryArea.value : 0);
    const searchValue = keyword.toLowerCase();

    let districts = [...districtOptions];

    if (deliveryCharge === 130) {
        districts = districts.filter((district) => district !== "Dhaka");
    }

    if (searchValue) {
        districts = districts.filter((district) => {
            return district.toLowerCase().startsWith(searchValue);
        });
    }

    districtDropdown.innerHTML = "";

    if (!districts.length) {
        districtDropdown.innerHTML = `
            <div class="district-empty">
                No district found
            </div>
        `;
        return;
    }

    districts.forEach((district) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "district-option";

        if (customerDistrict && customerDistrict.value === district) {
            button.classList.add("active");
        }

        button.textContent = district;

        button.addEventListener("click", function () {
            selectDistrict(district);
        });

        districtDropdown.appendChild(button);
    });
}


function selectDistrict(district) {
    if (!customerDistrict || !customerDistrictSearch) return;

    const deliveryCharge = Number(deliveryArea ? deliveryArea.value : 0);

    if (deliveryCharge === 130 && district === "Dhaka") {
        customerDistrict.value = "";
        customerDistrictSearch.value = "";
        showToast("Outside Dhaka হলে Dhaka district select করা যাবে না", "error");
        return;
    }

    customerDistrict.value = district;
    customerDistrictSearch.value = district;
    customerDistrictSearch.readOnly = true;

    updateDistrictShellState();
    closeDistrictDropdown();

    updateGeneratedFullAddress();
    validateSingleField("district");
    validateSingleField("address");
}


function updateDistrictShellState() {
    if (!districtShell || !customerDistrict) return;

    if (customerDistrict.value) {
        districtShell.classList.add("has-value");
    } else {
        districtShell.classList.remove("has-value");
    }

    if (
        customerDistrictSearch &&
        customerDistrictSearch.value === "Dhaka" &&
        customerDistrictSearch.readOnly
    ) {
        districtShell.classList.add("locked");
    } else {
        districtShell.classList.remove("locked");
    }
}


/* ================================
   THEME
================================ */

function initTheme() {
    const savedTheme = localStorage.getItem("bili_theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        setThemeIcon("light");
    } else {
        document.body.classList.remove("light-mode");
        setThemeIcon("dark");
    }
}


function toggleTheme() {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        localStorage.setItem("bili_theme", "light");
        setThemeIcon("light");
        showToast("Light mode enabled", "success");
    } else {
        localStorage.setItem("bili_theme", "dark");
        setThemeIcon("dark");
        showToast("Dark mode enabled", "success");
    }
}


function setThemeIcon(mode) {
    if (!themeIcon) return;

    if (mode === "light") {
        themeIcon.classList.remove("fa-moon");
        themeIcon.classList.add("fa-sun");
    } else {
        themeIcon.classList.remove("fa-sun");
        themeIcon.classList.add("fa-moon");
    }
}


/* ================================
   MOBILE MENU
================================ */

function toggleMobileMenu() {
    if (!hamburgerBtn || !navLinks) return;

    hamburgerBtn.classList.toggle("active");
    navLinks.classList.toggle("show");
}


function closeMobileMenu() {
    if (!hamburgerBtn || !navLinks) return;

    hamburgerBtn.classList.remove("active");
    navLinks.classList.remove("show");
}


/* ================================
   LOAD CATEGORIES
================================ */

async function loadCategories() {
    try {
        const response = await fetch(CATEGORY_API);
        const data = await response.json();

        if (data.status === "success") {
            allCategories = data.categories || [];
            renderCategories();
        } else {
            showToast("Category load failed!", "error");
        }
    } catch (error) {
        console.error(error);
        showToast("Cannot connect category API!", "error");
    }
}


function renderCategories() {
    if (!categoryBar) return;

    categoryBar.innerHTML = `
        <button class="category-pill active" data-id="all" type="button">
            <i class="fa-solid fa-border-all"></i>
            All
        </button>
    `;

    allCategories.forEach((category, index) => {
        const button = document.createElement("button");

        button.className = "category-pill";
        button.type = "button";
        button.dataset.id = category.id;
        button.style.animationDelay = `${index * 0.05}s`;

        button.innerHTML = `
            <i class="fa-solid fa-layer-group"></i>
            ${escapeHTML(category.name)}
        `;

        categoryBar.appendChild(button);
    });

    categoryBar.querySelectorAll(".category-pill").forEach((button) => {
        button.addEventListener("click", function () {
            categoryBar.querySelectorAll(".category-pill").forEach((item) => {
                item.classList.remove("active");
            });

            this.classList.add("active");
            activeCategory = this.dataset.id;

            applyFilters();

            const productsSection = document.getElementById("products");

            if (productsSection) {
                productsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });
}


/* ================================
   LOAD PRODUCTS
================================ */

async function loadProducts() {
    if (!productsGrid) return;

    productsGrid.innerHTML = getProductSkeletons();

    try {
        const response = await fetch(PRODUCT_API);
        const data = await response.json();

        if (data.status === "success") {
            allProducts = data.products || [];
            filteredProducts = [...allProducts];
            renderProducts(filteredProducts);
        } else {
            showToast("Product load failed!", "error");
            renderProducts([]);
        }
    } catch (error) {
        console.error(error);
        showToast("Cannot connect product API!", "error");
        renderProducts([]);
    }
}


function applyFilters() {
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";

    filteredProducts = allProducts.filter((product) => {
        const matchCategory =
            activeCategory === "all" ||
            String(product.category_id) === String(activeCategory);

        const searchableText = `
            ${product.product_name || ""}
            ${product.product_code || ""}
            ${product.category_name || ""}
            ${product.description || ""}
            ${product.color || ""}
            ${product.size || ""}
            ${product.stock_status || ""}
        `.toLowerCase();

        const matchSearch = searchableText.includes(keyword);

        return matchCategory && matchSearch;
    });

    renderProducts(filteredProducts);
}


function renderProducts(products) {
    if (!productsGrid) return;

    productsGrid.innerHTML = "";

    if (!products.length) {
        if (emptyState) emptyState.classList.remove("d-none");
        return;
    }

    if (emptyState) emptyState.classList.add("d-none");

    products.forEach((product, index) => {
        const card = document.createElement("article");

        card.className = "product-card reveal";
        card.style.animationDelay = `${index * 0.055}s`;

        const imageUrl = product.image_url || getPlaceholderImage();
        const stockClass = getStockClass(product.stock_status);
        const available = isProductAvailable(product);

        card.innerHTML = `
            <div class="product-click-area" data-id="${product.id}">
                <div class="product-image">
                    <img src="${imageUrl}"
                         alt="${escapeHTML(product.product_name)}"
                         loading="lazy"
                         onerror="this.src='${getPlaceholderImage()}'">

                    <span class="stock-badge ${stockClass}">
                        ${escapeHTML(product.stock_status || "Available")}
                    </span>
                </div>

                <div class="product-body">
                    <div class="product-category">
                        ${escapeHTML(product.category_name || "Product")}
                    </div>

                    <h3 class="product-title">
                        ${escapeHTML(product.product_name || "Unnamed Product")}
                    </h3>

                    <div class="product-meta">
                        ${product.size ? `Size: ${escapeHTML(product.size)} · ` : ""}
                        ${product.color ? `Color: ${escapeHTML(product.color)}` : ""}
                    </div>

                    <div class="product-bottom">
                        <div class="product-price">
                            ৳ ${formatMoney(product.selling_price)}
                        </div>

                        <span class="view-hint">
                            View Details
                        </span>
                    </div>
                </div>
            </div>

            <div class="product-actions">
                <button class="card-cart-btn" type="button" data-id="${product.id}" ${available ? "" : "disabled"}>
                    <i class="fa-solid fa-cart-plus"></i>
                    Cart
                </button>

                <button class="card-buy-btn" type="button" data-id="${product.id}" ${available ? "" : "disabled"}>
                    <i class="fa-solid fa-bolt"></i>
                    Buy Now
                </button>
            </div>
        `;

        productsGrid.appendChild(card);
    });

    bindProductCardEvents();
    observeReveals();
}


function bindProductCardEvents() {
    document.querySelectorAll(".product-click-area").forEach((area) => {
        area.addEventListener("click", function () {
            const productId = Number(this.dataset.id);
            openProductDetails(productId);
        });
    });

    document.querySelectorAll(".card-cart-btn").forEach((button) => {
        button.addEventListener("click", function (e) {
            e.stopPropagation();

            const productId = Number(this.dataset.id);
            addToCart(productId);
        });
    });

    document.querySelectorAll(".card-buy-btn").forEach((button) => {
        button.addEventListener("click", function (e) {
            e.stopPropagation();

            const productId = Number(this.dataset.id);
            startBuyNowCheckout(productId);
        });
    });
}


function getProductSkeletons() {
    let html = "";

    for (let i = 0; i < 8; i++) {
        html += `
            <article class="product-card">
                <div class="product-image"></div>
                <div class="product-body">
                    <div class="product-category">Loading</div>
                    <h3 class="product-title">Product loading...</h3>
                    <div class="product-meta">Please wait</div>
                    <div class="product-bottom">
                        <div class="product-price">৳ 0</div>
                        <span class="view-hint">Loading</span>
                    </div>
                </div>
            </article>
        `;
    }

    return html;
}


/* ================================
   PRODUCT DETAILS MODAL
================================ */

function openProductDetails(productId) {
    const product = allProducts.find((item) => Number(item.id) === Number(productId));

    if (!product) {
        showToast("Product not found!", "error");
        return;
    }

    selectedProduct = product;

    detailsImage.src = product.image_url || getPlaceholderImage();
    detailsImage.onerror = function () {
        this.src = getPlaceholderImage();
    };

    detailsCategory.textContent = product.category_name || "Product";
    detailsName.textContent = product.product_name || "Unnamed Product";
    detailsPrice.textContent = formatMoney(product.selling_price);
    detailsCode.textContent = product.product_code || "-";
    detailsStock.textContent = product.stock_status || "Available";
    detailsSize.textContent = product.size || "-";
    detailsColor.textContent = product.color || "-";
    detailsDescription.textContent =
        product.description ||
        "No additional description available for this product.";

    const available = isProductAvailable(product);

    detailsAddCartBtn.disabled = !available;
    detailsBuyNowBtn.disabled = !available;

    if (!available) {
        showToast("This product is not available now.", "error");
    }

    productDetailsModal.classList.add("show");
    lockBodyScroll();
}


function closeProductDetails() {
    if (!productDetailsModal) return;

    productDetailsModal.classList.remove("show");
    unlockBodyScrollIfNoModal();
}


/* ================================
   CART FUNCTIONS
================================ */

function addToCart(productId) {
    const product = allProducts.find((item) => Number(item.id) === Number(productId));

    if (!product) {
        showToast("Product not found!", "error");
        return;
    }

    if (!isProductAvailable(product)) {
        showToast("This product is not available!", "error");
        return;
    }

    const existingItem = cart.find((item) => Number(item.id) === Number(productId));

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(productToCartItem(product, 1));
    }

    saveCart();
    updateCartUI();
    animateCartButton();

    showToast(`${product.product_name} added to cart!`, "success");
}


function productToCartItem(product, quantity = 1) {
    return {
        id: product.id,
        product_name: product.product_name,
        product_code: product.product_code,
        selling_price: Number(product.selling_price || 0),
        image_url: product.image_url || getPlaceholderImage(),
        category_name: product.category_name || "",
        size: product.size || "",
        color: product.color || "",
        quantity: quantity
    };
}


function removeFromCart(productId) {
    cart = cart.filter((item) => Number(item.id) !== Number(productId));

    saveCart();
    updateCartUI();
    updateCheckoutSummary();
}


function increaseQty(productId) {
    const item = cart.find((cartItem) => Number(cartItem.id) === Number(productId));

    if (!item) return;

    item.quantity += 1;

    saveCart();
    updateCartUI();
    updateCheckoutSummary();
}


function decreaseQty(productId) {
    const item = cart.find((cartItem) => Number(cartItem.id) === Number(productId));

    if (!item) return;

    item.quantity -= 1;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
    updateCartUI();
    updateCheckoutSummary();
}


function saveCart() {
    localStorage.setItem("bili_cart", JSON.stringify(cart));
}


function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}


function updateCartUI() {
    if (!cartItems) return;

    cartItems.innerHTML = "";

    if (!cart.length) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div>
                    <i class="fa-solid fa-cart-shopping"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products first.</p>
                </div>
            </div>
        `;
    } else {
        cart.forEach((item) => {
            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            cartItem.innerHTML = `
                <img src="${item.image_url || getPlaceholderImage()}"
                     alt="${escapeHTML(item.product_name)}"
                     onerror="this.src='${getPlaceholderImage()}'">

                <div>
                    <h4>${escapeHTML(item.product_name)}</h4>
                    <p>৳ ${formatMoney(item.selling_price)} × ${item.quantity}</p>

                    <div class="qty-control">
                        <button type="button" data-action="minus" data-id="${item.id}">
                            -
                        </button>

                        <strong>${item.quantity}</strong>

                        <button type="button" data-action="plus" data-id="${item.id}">
                            +
                        </button>

                        <button type="button" class="remove-item" data-action="remove" data-id="${item.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;

            cartItems.appendChild(cartItem);
        });
    }

    cartItems.querySelectorAll(".qty-control button").forEach((button) => {
        button.addEventListener("click", function () {
            const action = this.dataset.action;
            const productId = Number(this.dataset.id);

            if (action === "plus") increaseQty(productId);
            if (action === "minus") decreaseQty(productId);
            if (action === "remove") removeFromCart(productId);
        });
    });

    const totalQty = cart.reduce((sum, item) => {
        return sum + Number(item.quantity || 0);
    }, 0);

    const subtotal = getItemsTotal(cart);

    if (cartCount) cartCount.textContent = totalQty;
    if (cartTotal) cartTotal.textContent = formatMoney(subtotal);
}


function getItemsTotal(items) {
    return items.reduce((sum, item) => {
        return sum + Number(item.selling_price || 0) * Number(item.quantity || 1);
    }, 0);
}


function animateCartButton() {
    if (!openCartBtn) return;

    openCartBtn.classList.add("cart-pop");

    setTimeout(() => {
        openCartBtn.classList.remove("cart-pop");
    }, 320);
}


function openCart() {
    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.add("show");
    cartOverlay.classList.add("show");
    lockBodyScroll();
}


function closeCart() {
    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.remove("show");
    cartOverlay.classList.remove("show");
    unlockBodyScrollIfNoModal();
}


/* ================================
   CHECKOUT FLOW
================================ */

function startCartCheckout() {
    if (!cart.length) {
        showToast("Cart is empty!", "error");
        return;
    }

    checkoutMode = "cart";
    buyNowItem = null;

    closeCart();
    openCheckout();
}


function startBuyNowCheckout(productId) {
    const product = allProducts.find((item) => Number(item.id) === Number(productId));

    if (!product) {
        showToast("Product not found!", "error");
        return;
    }

    if (!isProductAvailable(product)) {
        showToast("This product is not available!", "error");
        return;
    }

    checkoutMode = "buy_now";
    buyNowItem = productToCartItem(product, 1);

    closeProductDetails();
    closeCart();

    openCheckout();
}


function getCheckoutItems() {
    if (checkoutMode === "buy_now" && buyNowItem) {
        return [buyNowItem];
    }

    return [...cart];
}


function openCheckout() {
    const items = getCheckoutItems();

    if (!items.length) {
        showToast("No product selected!", "error");
        return;
    }

    handleDeliveryAreaChange();
    updateCheckoutSummary();

    checkoutModal.classList.add("show");
    lockBodyScroll();
}


function closeCheckout() {
    if (!checkoutModal) return;

    checkoutModal.classList.remove("show");
    clearFormErrors();
    unlockBodyScrollIfNoModal();
}


function updateCheckoutSummary() {
    const items = getCheckoutItems();

    const itemsTotal = getItemsTotal(items);
    const deliveryCharge = Number(deliveryArea ? deliveryArea.value : 0);
    const grandTotal = itemsTotal + deliveryCharge;

    if (checkoutItemsTotal) checkoutItemsTotal.textContent = formatMoney(itemsTotal);
    if (checkoutDeliveryCharge) checkoutDeliveryCharge.textContent = formatMoney(deliveryCharge);
    if (checkoutGrandTotal) checkoutGrandTotal.textContent = formatMoney(grandTotal);
}


function reviewOrderBeforeSubmit(e) {
    e.preventDefault();

    clearFormErrors();

    const items = getCheckoutItems();

    if (!items.length) {
        showToast("No product selected!", "error");
        return;
    }

    if (!validateCheckoutForm()) {
        showToast("Please check required fields!", "error");
        return;
    }

    pendingOrderPayload = buildOrderPayload(items);

    renderConfirmationModal(items, pendingOrderPayload);

    closeCheckout();
    openOrderConfirm();
}


function buildOrderPayload(items) {
    return {
        customer_name: customerName.value.trim(),
        customer_phone: customerPhone.value.trim(),
        customer_address: buildCustomerFullAddress(),

        delivery_charge: Number(deliveryArea.value || 0),
        status: "Pending",

        // payment_method Order model e nai.
        // tai note er moddhe payment method preserve kora holo.
        note: buildOrderNote(),

        // New OrderItem structure:
        // Django views.py parse_order_items() ei "items" array read korbe.
        items: items.map((item) => ({
            product_id: Number(item.id),
            quantity: Number(item.quantity || 1)
        }))
    };
}


function buildCustomerFullAddress() {
    updateGeneratedFullAddress();

    return customerAddress ? customerAddress.value.trim() : "";
}


function buildOrderNote() {
    const note = orderNote ? orderNote.value.trim() : "";
    const areaType = Number(deliveryArea?.value || 0) === 70 ? "Inside Dhaka" : "Outside Dhaka";
    const payment = paymentMethod ? paymentMethod.value : "-";

    const noteParts = [
        `Delivery Area: ${areaType}`,
        `Payment Method: ${payment}`
    ];

    if (note) {
        noteParts.push(`Customer Note: ${note}`);
    }

    return noteParts.join(". ");
}


/* ================================
   FORM VALIDATION
================================ */

function validateCheckoutForm() {
    let isValid = true;

    clearFormErrors();

    const nameValue = customerName.value.trim();
    const phoneValue = customerPhone.value.trim();
    const districtValue = customerDistrict.value.trim();
    const areaValue = customerArea.value.trim();
    const roadValue = customerRoad.value.trim();
    const houseValue = customerHouse.value.trim();

    updateGeneratedFullAddress();

    const addressValue = customerAddress.value.trim();

    if (!nameValue) {
        setFieldInvalid(customerName, "customerNameError", "আপনার নাম লিখুন");
        isValid = false;
    } else if (nameValue.length < 3) {
        setFieldInvalid(customerName, "customerNameError", "নাম কমপক্ষে ৩ অক্ষরের হতে হবে");
        isValid = false;
    } else if (!/^[A-Za-z\u0980-\u09FF\s.]+$/.test(nameValue)) {
        setFieldInvalid(customerName, "customerNameError", "নামে শুধু অক্ষর ব্যবহার করুন");
        isValid = false;
    } else {
        setFieldValid(customerName, "customerNameError");
    }

    if (!phoneValue) {
        setFieldInvalid(customerPhone, "customerPhoneError", "মোবাইল নাম্বার লিখুন");
        isValid = false;
    } else if (!/^01[3-9][0-9]{8}$/.test(phoneValue)) {
        setFieldInvalid(customerPhone, "customerPhoneError", "সঠিক BD মোবাইল নাম্বার দিন");
        isValid = false;
    } else {
        setFieldValid(customerPhone, "customerPhoneError");
    }

    if (!districtValue) {
        setFieldInvalid(customerDistrict, "customerDistrictError", "District select করুন");
        isValid = false;
    } else {
        setFieldValid(customerDistrict, "customerDistrictError");
    }

    if (!areaValue) {
        setFieldInvalid(customerArea, "customerAreaError", "Area / Thana লিখুন");
        isValid = false;
    } else if (areaValue.length < 3) {
        setFieldInvalid(customerArea, "customerAreaError", "Area আরও পরিষ্কারভাবে লিখুন");
        isValid = false;
    } else {
        setFieldValid(customerArea, "customerAreaError");
    }

    if (!roadValue) {
        setFieldInvalid(customerRoad, "customerRoadError", "Road no লিখুন");
        isValid = false;
    } else {
        setFieldValid(customerRoad, "customerRoadError");
    }

    if (!houseValue) {
        setFieldInvalid(customerHouse, "customerHouseError", "House no লিখুন");
        isValid = false;
    } else {
        setFieldValid(customerHouse, "customerHouseError");
    }

    if (!addressValue) {
        setFieldInvalid(customerAddress, "customerAddressError", "Full address auto generate হয়নি");
        isValid = false;
    } else if (!houseValue || !roadValue || !areaValue || !districtValue) {
        setFieldInvalid(customerAddress, "customerAddressError", "House, Road, Area, District পূরণ করুন");
        isValid = false;
    } else {
        setFieldValid(customerAddress, "customerAddressError");
    }

    return isValid;
}


function validateSingleField(type) {
    if (type === "name") {
        const value = customerName.value.trim();

        if (!value) {
            setFieldInvalid(customerName, "customerNameError", "আপনার নাম লিখুন");
        } else if (value.length < 3) {
            setFieldInvalid(customerName, "customerNameError", "নাম কমপক্ষে ৩ অক্ষরের হতে হবে");
        } else if (!/^[A-Za-z\u0980-\u09FF\s.]+$/.test(value)) {
            setFieldInvalid(customerName, "customerNameError", "নামে শুধু অক্ষর ব্যবহার করুন");
        } else {
            setFieldValid(customerName, "customerNameError");
        }
    }

    if (type === "phone") {
        const value = customerPhone.value.trim();

        if (!value) {
            setFieldInvalid(customerPhone, "customerPhoneError", "মোবাইল নাম্বার লিখুন");
        } else if (!/^01[3-9][0-9]{8}$/.test(value)) {
            setFieldInvalid(customerPhone, "customerPhoneError", "সঠিক BD মোবাইল নাম্বার দিন");
        } else {
            setFieldValid(customerPhone, "customerPhoneError");
        }
    }

    if (type === "district") {
        const value = customerDistrict.value.trim();

        if (!value) {
            setFieldInvalid(customerDistrict, "customerDistrictError", "District select করুন");
        } else {
            setFieldValid(customerDistrict, "customerDistrictError");
        }
    }

    if (type === "area") {
        const value = customerArea.value.trim();

        if (!value) {
            setFieldInvalid(customerArea, "customerAreaError", "Area / Thana লিখুন");
        } else if (value.length < 3) {
            setFieldInvalid(customerArea, "customerAreaError", "Area আরও পরিষ্কারভাবে লিখুন");
        } else {
            setFieldValid(customerArea, "customerAreaError");
        }
    }

    if (type === "road") {
        const value = customerRoad.value.trim();

        if (!value) {
            setFieldInvalid(customerRoad, "customerRoadError", "Road no লিখুন");
        } else {
            setFieldValid(customerRoad, "customerRoadError");
        }
    }

    if (type === "house") {
        const value = customerHouse.value.trim();

        if (!value) {
            setFieldInvalid(customerHouse, "customerHouseError", "House no লিখুন");
        } else {
            setFieldValid(customerHouse, "customerHouseError");
        }
    }

    if (type === "address") {
        updateGeneratedFullAddress();

        const house = customerHouse ? customerHouse.value.trim() : "";
        const road = customerRoad ? customerRoad.value.trim() : "";
        const area = customerArea ? customerArea.value.trim() : "";
        const district = customerDistrict ? customerDistrict.value.trim() : "";
        const value = customerAddress ? customerAddress.value.trim() : "";

        if (!value) {
            setFieldInvalid(customerAddress, "customerAddressError", "Full address auto generate হয়নি");
        } else if (!house || !road || !area || !district) {
            setFieldInvalid(customerAddress, "customerAddressError", "House, Road, Area, District পূরণ করুন");
        } else {
            setFieldValid(customerAddress, "customerAddressError");
        }
    }
}


function setFieldInvalid(inputElement, errorElementId, message) {
    if (!inputElement) return;

    const group = inputElement.closest(".form-group");
    const errorElement = document.getElementById(errorElementId);

    if (group) {
        group.classList.remove("is-valid");
        group.classList.add("is-invalid");
    }

    if (errorElement) {
        errorElement.textContent = message;
    }
}


function setFieldValid(inputElement, errorElementId) {
    if (!inputElement) return;

    const group = inputElement.closest(".form-group");
    const errorElement = document.getElementById(errorElementId);

    if (group) {
        group.classList.remove("is-invalid");
        group.classList.add("is-valid");
    }

    if (errorElement) {
        errorElement.textContent = "";
    }
}


function clearSingleField(inputElement, errorElementId) {
    if (!inputElement) return;

    const group = inputElement.closest(".form-group");
    const errorElement = document.getElementById(errorElementId);

    if (group) {
        group.classList.remove("is-valid", "is-invalid");
    }

    if (errorElement) {
        errorElement.textContent = "";
    }
}


function clearFormErrors() {
    document.querySelectorAll("#checkoutForm .form-group").forEach((group) => {
        group.classList.remove("is-valid", "is-invalid");
    });

    document.querySelectorAll("#checkoutForm .form-group small").forEach((item) => {
        item.textContent = "";
    });
}


function setError(elementId, message) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
    }
}


function updateGeneratedFullAddress() {
    if (!customerAddress) return;

    const house = customerHouse ? customerHouse.value.trim() : "";
    const road = customerRoad ? customerRoad.value.trim() : "";
    const area = customerArea ? customerArea.value.trim() : "";
    const district = customerDistrict ? customerDistrict.value.trim() : "";

    const parts = [];

    if (house) {
        parts.push(`House- ${house}`);
    }

    if (road) {
        parts.push(`Road- ${road}`);
    }

    if (area) {
        parts.push(area);
    }

    if (district) {
        parts.push(district);
    }

    customerAddress.value = parts.join(", ");
}


/* ================================
   ORDER CONFIRMATION
================================ */

function renderConfirmationModal(items, payload) {
    if (!confirmItems) return;

    confirmItems.innerHTML = "";

    items.forEach((item) => {
        const itemTotal = Number(item.selling_price || 0) * Number(item.quantity || 1);

        const div = document.createElement("div");
        div.className = "confirm-item";

        div.innerHTML = `
            <img src="${item.image_url || getPlaceholderImage()}"
                 alt="${escapeHTML(item.product_name)}"
                 onerror="this.src='${getPlaceholderImage()}'">

            <div>
                <h5>${escapeHTML(item.product_name)}</h5>
                <span>
                    ৳ ${formatMoney(item.selling_price)} × ${item.quantity}
                    ${item.size ? ` · Size: ${escapeHTML(item.size)}` : ""}
                    ${item.color ? ` · Color: ${escapeHTML(item.color)}` : ""}
                </span>
            </div>

            <strong>৳ ${formatMoney(itemTotal)}</strong>
        `;

        confirmItems.appendChild(div);
    });

    const itemsTotal = getItemsTotal(items);
    const deliveryCharge = Number(payload.delivery_charge || 0);
    const grandTotal = itemsTotal + deliveryCharge;

    const deliveryAreaText = Number(payload.delivery_charge || 0) === 70
        ? "Inside Dhaka"
        : "Outside Dhaka";

    if (confirmName) confirmName.textContent = payload.customer_name;
    if (confirmPhone) confirmPhone.textContent = payload.customer_phone;
    if (confirmDeliveryArea) confirmDeliveryArea.textContent = deliveryAreaText;
    if (confirmDistrict) confirmDistrict.textContent = customerDistrict ? customerDistrict.value.trim() : "-";
    if (confirmAddress) confirmAddress.textContent = payload.customer_address;
    if (confirmPayment) confirmPayment.textContent = paymentMethod ? paymentMethod.value : "-";

    if (confirmItemsTotal) confirmItemsTotal.textContent = formatMoney(itemsTotal);
    if (confirmDeliveryCharge) confirmDeliveryCharge.textContent = formatMoney(deliveryCharge);
    if (confirmGrandTotal) confirmGrandTotal.textContent = formatMoney(grandTotal);
}


function openOrderConfirm() {
    if (!orderConfirmModal) return;

    orderConfirmModal.classList.add("show");
    lockBodyScroll();
}


function closeOrderConfirm() {
    if (!orderConfirmModal) return;

    orderConfirmModal.classList.remove("show");
    unlockBodyScrollIfNoModal();
}


async function submitFinalOrder() {
    if (!pendingOrderPayload) {
        showToast("Order data missing!", "error");
        return;
    }

    if (!confirmFinalOrderBtn) return;

    confirmFinalOrderBtn.disabled = true;
    confirmFinalOrderBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Submitting...
    `;

    try {
        const response = await fetch(ORDER_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(pendingOrderPayload)
        });

        let data = {};

        try {
            data = await response.json();
        } catch (jsonError) {
            data = {
                status: "error",
                message: "Invalid server response"
            };
        }

        if (response.ok && data.status === "success") {
            showToast(data.message || "Order placed successfully!", "success");

            if (checkoutMode === "cart") {
                clearCart();
            }

            if (checkoutMode === "buy_now") {
                buyNowItem = null;
            }

            if (checkoutForm) {
                checkoutForm.reset();
            }

            const orderCode = data.order_code || data.order_codes?.[0] || "Pending";

            pendingOrderPayload = null;
            checkoutMode = "cart";

            handleDeliveryAreaChange();

            closeOrderConfirm();
            closeCheckout();
            closeCart();

            setTimeout(() => {
                showOrderSuccessMessage([orderCode]);
            }, 450);

        } else if (data.status === "error_fields") {
            closeOrderConfirm();
            openCheckout();
            showApiFieldErrors(data.errors || {});
            showToast("Please check required fields!", "error");

        } else {
            showToast(data.message || "Order failed!", "error");
        }

    } catch (error) {
        console.error(error);
        showToast("Server connection failed!", "error");

    } finally {
        confirmFinalOrderBtn.disabled = false;
        confirmFinalOrderBtn.innerHTML = `
            Yes, Confirm Order
            <i class="fa-solid fa-check"></i>
        `;
    }
}


function showApiFieldErrors(errors) {
    if (errors.customer_name) {
        setError("customerNameError", errors.customer_name);
    }

    if (errors.customer_phone) {
        setError("customerPhoneError", errors.customer_phone);
    }

    if (errors.customer_address) {
        setError("customerAddressError", errors.customer_address);
    }

    if (errors.items) {
        showToast(errors.items, "error");
    }
}


function showOrderSuccessMessage(orderCodes) {
    const codes = orderCodes.length ? orderCodes.join(", ") : "Pending";

    if (thankYouOrderCode) {
        thankYouOrderCode.textContent = codes;
    }

    if (thankYouModal) {
        thankYouModal.classList.add("show");
        lockBodyScroll();
    }

    showToast("Thanks for ordering! Your order has been received.", "success");
}


function closeThankYouModal() {
    if (!thankYouModal) return;

    thankYouModal.classList.remove("show");
    unlockBodyScrollIfNoModal();

    const productsSection = document.getElementById("products");

    if (productsSection) {
        productsSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}


/* ================================
   TOAST
================================ */

function showToast(message, type = "success") {
    if (!toast) return;

    toast.textContent = message;

    toast.classList.remove("success", "error", "show");
    toast.classList.add(type);

    setTimeout(() => {
        toast.classList.add("show");
    }, 20);

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}


/* ================================
   ANIMATIONS
================================ */

function initScrollReveal() {
    document.querySelectorAll(".section, .why-card, .hero-stats div").forEach((item) => {
        item.classList.add("reveal");
    });

    observeReveals();
}


function observeReveals() {
    const reveals = document.querySelectorAll(".reveal:not(.show)");

    if (!reveals.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    reveals.forEach((item) => observer.observe(item));
}


function initButtonRipple() {
    document.addEventListener("click", function (e) {
        const button = e.target.closest("button");

        if (!button) return;

        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);

        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 550);
    });
}


/* ================================
   BODY SCROLL LOCK
================================ */

function lockBodyScroll() {
    document.body.style.overflow = "hidden";
}


function unlockBodyScrollIfNoModal() {
    const anyModalOpen =
        productDetailsModal?.classList.contains("show") ||
        checkoutModal?.classList.contains("show") ||
        orderConfirmModal?.classList.contains("show") ||
        thankYouModal?.classList.contains("show") ||
        cartDrawer?.classList.contains("show");

    if (!anyModalOpen) {
        document.body.style.overflow = "";
    }
}


/* ================================
   HELPERS
================================ */

function isProductAvailable(product) {
    const stock = String(product.stock_status || "Available").toLowerCase();

    if (stock.includes("out")) return false;
    if (stock.includes("unavailable")) return false;

    return true;
}


function getStockClass(stockStatus) {
    const stock = String(stockStatus || "").toLowerCase();

    if (stock.includes("available")) return "available";
    if (stock.includes("low")) return "low-stock";
    if (stock.includes("out")) return "out-stock";

    return "default-stock";
}


function formatMoney(value) {
    const num = Number(value || 0);

    return num.toLocaleString("en-BD", {
        maximumFractionDigits: 0
    });
}


function escapeHTML(value) {
    if (value === null || value === undefined) return "";

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function getPlaceholderImage() {
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=900&auto=format&fit=crop";
}


function debounce(func, delay = 250) {
    let timeout;

    return function (...args) {
        clearTimeout(timeout);

        timeout = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}