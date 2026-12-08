
// =========================================
// ROBODINE - SMART DIGITAL FOOD MENU
// =========================================


// ========== FOOD DATABASE (DEMO DATA) ==========

const foodItems = [

    {
        id: 1,
        name: "Margherita Pizza",
        category: "Pizza",
        price: 249,
        rating: 4.8,
        type: "VEG",
        image: "images/food/pizza.jpg",
        description: "Classic Italian pizza topped with fresh mozzarella, tomato sauce and aromatic basil."
    },

    {
        id: 2,
        name: "Classic Veg Burger",
        category: "Burgers",
        price: 149,
        rating: 4.7,
        type: "VEG",
        image: "images/food/burger.jpg",
        description: "Crispy vegetable patty with fresh lettuce, cheese and our signature burger sauce."
    },

    {
        id: 3,
        name: "White Sauce Pasta",
        category: "Main Course",
        price: 229,
        rating: 4.9,
        type: "VEG",
        image: "images/food/pasta.jpg",
        description: "Delicious creamy pasta prepared with rich white sauce, herbs and fresh vegetables."
    },

    {
        id: 4,
        name: "Crispy French Fries",
        category: "Starters",
        price: 99,
        rating: 4.6,
        type: "VEG",
        image: "images/food/fries.jpg",
        description: "Golden and crispy potato fries seasoned with our special spice blend."
    },

    {
        id: 5,
        name: "Cold Coffee",
        category: "Beverages",
        price: 119,
        rating: 4.8,
        type: "VEG",
        image: "images/food/coffee.jpg",
        description: "Refreshing chilled coffee blended with creamy milk and chocolate."
    },

    {
        id: 6,
        name: "Chocolate Brownie",
        category: "Desserts",
        price: 149,
        rating: 4.9,
        type: "VEG",
        image: "images/food/brownie.jpg",
        description: "Warm chocolate brownie served with delicious vanilla ice cream."
    }

];


// ========== DOM ELEMENTS ==========

const foodGrid = document.getElementById("foodGrid");

const foodSearch = document.getElementById("foodSearch");

const categoryFilters =
    document.getElementById("categoryFilters");

const foodResultCount =
    document.getElementById("foodResultCount");

const cartCount = document.getElementById("cartCount");

const cartMessage =
    document.getElementById("cartMessage");


// ========== APPLICATION STATE ==========

let selectedCategory = "All";

let cart = loadCart();

let messageTimeout;


// ========== DISPLAY FOOD ITEMS ==========

function displayFood(items) {

    foodResultCount.textContent =
        `${items.length} delicious items available`;

    if (items.length === 0) {

        foodGrid.innerHTML = `
            <div class="empty-menu">

                <h3>No food items found</h3>

                <p>
                    Try searching for another dish
                    or selecting a different category.
                </p>

            </div>
        `;

        return;

    }

    foodGrid.innerHTML = items.map(food => `

        <article class="food-card">

            <div class="food-image">

                <img src="${food.image}"
                    alt="${food.name}"
                    loading="lazy">

                <span class="food-type">
                    ● ${food.type}
                </span>

                <span class="food-rating"
                    title="Sample rating">
                    ★ ${food.rating}
                </span>

            </div>

            <div class="food-content">

                <span class="food-category">
                    ${food.category}
                </span>

                <h3 class="food-name">
                    ${food.name}
                </h3>

                <p class="food-description">
                    ${food.description}
                </p>

                <div class="food-bottom">

                    <span class="food-price">
                        ₹${food.price}
                    </span>

                    <button class="add-cart-btn"
                        data-id="${food.id}"
                        type="button">

                        + Add to Cart

                    </button>

                </div>

            </div>

        </article>

    `).join("");

}


// ========== SEARCH & FILTER FUNCTION ==========

function filterFood() {

    const searchValue =
        foodSearch.value.toLowerCase().trim();

    const filteredItems = foodItems.filter(food => {

        const matchesCategory =
            selectedCategory === "All" ||
            food.category === selectedCategory;

        const matchesSearch =
            food.name.toLowerCase().includes(searchValue) ||
            food.category.toLowerCase().includes(searchValue) ||
            food.description.toLowerCase().includes(searchValue);

        return matchesCategory && matchesSearch;

    });

    displayFood(filteredItems);

}


// ========== LIVE SEARCH ==========

foodSearch.addEventListener("input", filterFood);


// ========== CATEGORY FILTER EVENTS ==========

categoryFilters.addEventListener("click", event => {

    const button = event.target.closest(".filter-btn");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".filter-btn")
        .forEach(item => {

            item.classList.remove("active");

            item.setAttribute("aria-pressed", "false");

        });

    button.classList.add("active");

    button.setAttribute("aria-pressed", "true");

    filterFood();

});



// ========== ADD FOOD TO CART ==========

function addToCart(foodId) {

    const selectedFood = foodItems.find(
        food => food.id === foodId
    );

    if (!selectedFood) return;

    const existingItem = cart.find(
        item => item.id === foodId
    );

    if (existingItem) {

        if (existingItem.quantity >= 99) {

            showCartMessage(
                "Maximum quantity is 99 per item."
            );

            return;
        }

        existingItem.quantity++;

    } else {

        cart.push({
            ...selectedFood,
            quantity: 1
        });

    }

    updateCartCount(foodId);

    showCartMessage(
        `${selectedFood.name} added to cart!`
    );

}


// ========== UPDATE CART COUNT ==========

function updateCartCount(changedFoodId = null) {

    const totalItems = cart.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    cartCount.textContent = totalItems;

    cartItemCount.textContent =
        `${totalItems} items in your cart`;

    updateCartBill();

    if (cartDrawer.classList.contains("active")) {

        const item = cart.find(
            food => food.id === changedFoodId
        );

        const button = cartItems.querySelector(
            `[data-action="increase"][data-id="${changedFoodId}"]`
        );

        if (item && button) {

            const row = button.closest(".cart-item");

            row.querySelector(".quantity-value")
                .textContent = item.quantity;

            row.querySelector(".cart-item-total")
                .textContent = `₹${item.price * item.quantity}`;

        } else {

            renderCart();

        }

    }

    saveCart();
    renderCheckout();

}


// ========== CART SUCCESS MESSAGE ==========

function showCartMessage(message) {

    cartMessage.textContent = message;

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {

        cartMessage.textContent = "";

    }, 2500);

}


// ========== ADD TO CART BUTTON EVENTS ==========

foodGrid.addEventListener("click", event => {

    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const foodId = Number(button.dataset.id);

    addToCart(foodId);

    button.textContent = "✓ Added";

    button.classList.add("added");

    setTimeout(() => {

        button.textContent = "+ Add to Cart";

        button.classList.remove("added");

    }, 1000);

});


// ========== INITIALIZE FOOD MENU ==========

filterFood();


// =========================================
// ROBODINE - SMART SHOPPING CART
// =========================================


// ========== LOCAL STORAGE ==========

function saveCart() {

    try {

        localStorage.setItem(
            "robodineCart",
            JSON.stringify(cart)
        );

    } catch (error) {

        console.warn("Unable to save cart:", error);

    }

}


function loadCart() {

    try {

        const savedCart = JSON.parse(
            localStorage.getItem("robodineCart") || "[]"
        );

        if (!Array.isArray(savedCart)) {

            return [];

        }

        return foodItems.flatMap(food => {

            const savedItem = savedCart.find(
                item => item && item.id === food.id
            );

            const quantity = savedItem?.quantity;

            if (
                Number.isSafeInteger(quantity) &&
                quantity > 0 &&
                quantity <= 99
            ) {

                return [{
                    ...food,
                    quantity
                }];

            }

            return [];

        });

    } catch (error) {

        console.warn("Unable to load cart:", error);

        return [];

    }

}


// ========== CART DOM ELEMENTS ==========

const cartBtn =
    document.getElementById("cartBtn");

const cartDrawer =
    document.getElementById("cartDrawer");

const cartOverlay =
    document.getElementById("cartOverlay");

const closeCart =
    document.getElementById("closeCart");

const cartItems =
    document.getElementById("cartItems");

const cartItemCount =
    document.getElementById("cartItemCount");

const cartSubtotal =
    document.getElementById("cartSubtotal");

const cartTotal =
    document.getElementById("cartTotal");

const checkoutBtn =
    document.getElementById("checkoutBtn");

const clearCartBtn =
    document.getElementById("clearCartBtn");


// ========== OPEN CART DRAWER ==========

function openCartDrawer() {

    renderCart();

    cartDrawer.inert = false;

    cartDrawer.classList.add("active");

    cartOverlay.classList.add("active");

    document.body.classList.add("cart-open");

    closeCart.focus();

}


// ========== CLOSE CART DRAWER ==========

function closeCartDrawer() {

    cartDrawer.classList.remove("active");

    cartOverlay.classList.remove("active");

    document.body.classList.remove("cart-open");

    cartDrawer.inert = true;

    cartBtn.focus();

}


// ========== CART OPEN & CLOSE EVENTS ==========

cartBtn.addEventListener(
    "click",
    openCartDrawer
);

closeCart.addEventListener(
    "click",
    closeCartDrawer
);

cartOverlay.addEventListener(
    "click",
    closeCartDrawer
);


// ========== KEYBOARD ACCESSIBILITY ==========

document.addEventListener("keydown", event => {

    if (!cartDrawer.classList.contains("active")) {

        return;

    }

    if (event.key === "Escape") {

        closeCartDrawer();

    }

    if (event.key === "Tab") {

        const focusable = cartDrawer.querySelectorAll(
            "button:not(:disabled), a[href]"
        );

        const first = focusable[0];

        const last = focusable[focusable.length - 1];

        if (
            event.shiftKey &&
            document.activeElement === first
        ) {

            event.preventDefault();

            last.focus();

        } else if (
            !event.shiftKey &&
            document.activeElement === last
        ) {

            event.preventDefault();

            first.focus();

        }

    }

});


// ========== RENDER SHOPPING CART ==========

function renderCart() {

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    cartItemCount.textContent =
        `${totalQuantity} items in your cart`;


    // Empty Cart Condition

    if (cart.length === 0) {

        cartItems.innerHTML = `

            <div class="empty-cart">

                <div class="empty-cart-icon">
                    🛒
                </div>

                <h3>Your cart is empty</h3>

                <p>
                    Explore our delicious menu
                    and add your favourite dishes.
                </p>

                <button class="primary-btn"
                    data-action="explore">

                    Explore Menu

                </button>

            </div>

        `;

        updateCartBill();

        return;

    }


    // Display Cart Items

    cartItems.innerHTML = cart.map(item => `

        <article class="cart-item">

            <div class="cart-item-image">

                <img src="${item.image}"
                    alt="${item.name}">

            </div>


            <div class="cart-item-details">

                <div class="cart-item-top">

                    <div>

                        <h3 class="cart-item-name">

                            ${item.name}

                        </h3>

                        <p class="cart-item-category">

                            ${item.category}

                        </p>

                    </div>


                    <button class="remove-item-btn"
                        data-action="remove"
                        data-id="${item.id}"
                        aria-label="Remove ${item.name}">

                        &times;

                    </button>

                </div>


                <span class="cart-item-price">

                    ₹${item.price}

                </span>


                <div class="cart-item-bottom">

                    <div class="quantity-control">

                        <button class="quantity-btn"
                            data-action="decrease"
                            data-id="${item.id}"
                            aria-label="Decrease quantity">

                            −

                        </button>


                        <span class="quantity-value">

                            ${item.quantity}

                        </span>


                        <button class="quantity-btn"
                            data-action="increase"
                            data-id="${item.id}"
                            aria-label="Increase quantity">

                            +

                        </button>

                    </div>


                    <span class="cart-item-total">

                        ₹${item.price * item.quantity}

                    </span>

                </div>

            </div>

        </article>

    `).join("");


    updateCartBill();

}


// ========== INCREASE QUANTITY ==========


function increaseQuantity(foodId) {

    const item = cart.find(
        food => food.id === foodId
    );

    if (!item || item.quantity >= 99) return;

    item.quantity++;

    updateCartCount(foodId);

}



// ========== DECREASE QUANTITY ==========



function decreaseQuantity(foodId) {

    const item = cart.find(
        food => food.id === foodId
    );

    if (!item) return;

    if (item.quantity > 1) {

        item.quantity--;

        updateCartCount(foodId);

    } else {

        removeCartItem(foodId);

    }

}




// ========== REMOVE CART ITEM ==========

function removeCartItem(foodId) {

    cart = cart.filter(
        item => item.id !== foodId
    );

    updateCartCount();

}


// ========== CART BUTTON EVENTS ==========

cartItems.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) return;

    const action = button.dataset.action;

    const foodId = Number(button.dataset.id);


    if (action === "explore") {

        closeCartDrawer();

        document.getElementById("menu")
            .scrollIntoView({ behavior: "smooth" });

        return;

    }


    if (action === "increase") {

        increaseQuantity(foodId);

    }


    if (action === "decrease") {

        decreaseQuantity(foodId);

    }


    if (action === "remove") {

        removeCartItem(foodId);

    }


    // Restore keyboard focus after re-rendering

    const replacement = cartItems.querySelector(
        `[data-action="${action}"][data-id="${foodId}"]`
    );

    if (replacement) {

        replacement.focus();

    } else {

        closeCart.focus();

    }

});


// ========== AUTOMATIC BILL CALCULATION ==========

function updateCartBill() {

    const subtotal = cart.reduce(

        (total, item) =>
            total + item.price * item.quantity,

        0

    );

    cartSubtotal.textContent =
        `₹${subtotal.toFixed(2)}`;

    cartTotal.textContent =
        `₹${subtotal.toFixed(2)}`;


    checkoutBtn.disabled = cart.length === 0;

    clearCartBtn.disabled = cart.length === 0;

}


// ========== CLEAR CART ==========

clearCartBtn.addEventListener("click", () => {

    if (cart.length === 0) return;

    const confirmed = confirm(
        "Are you sure you want to clear your cart?"
    );

    if (!confirmed) return;

    cart = [];

    updateCartCount();

    closeCart.focus();

});


// ========== CHECKOUT BUTTON ==========



checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) return;

    closeCartDrawer();

    renderCheckout();

    document.getElementById("checkout")
        .scrollIntoView({
            behavior: "smooth"
        });

});



// ========== INITIALIZE CART ==========

renderCart();

updateCartCount();

console.log("ROBODINE CART SYSTEM ONLINE");



// =========================================
// ROBODINE - SMART TABLE BOOKING
// =========================================


// ========== RESTAURANT TABLE DATA ==========

const restaurantTables = [

    {
        id: 1,
        capacity: 2,
        type: "Window Side",
        booked: false
    },

    {
        id: 2,
        capacity: 2,
        type: "Couple Seating",
        booked: true
    },

    {
        id: 3,
        capacity: 4,
        type: "Family Seating",
        booked: false
    },

    {
        id: 4,
        capacity: 4,
        type: "Window Side",
        booked: false
    },

    {
        id: 5,
        capacity: 4,
        type: "Family Seating",
        booked: true
    },

    {
        id: 6,
        capacity: 6,
        type: "Group Seating",
        booked: false
    },

    {
        id: 7,
        capacity: 6,
        type: "VIP Seating",
        booked: false
    },

    {
        id: 8,
        capacity: 8,
        type: "VIP Seating",
        booked: false
    }

];


// ========== TABLE DOM ELEMENTS ==========

const tablesGrid =
    document.getElementById("tablesGrid");

const selectedTableName =
    document.getElementById("selectedTableName");

const selectedTableCapacity =
    document.getElementById("selectedTableCapacity");

const selectedTableType =
    document.getElementById("selectedTableType");

const selectedTableStatus =
    document.getElementById("selectedTableStatus");

const tableSelectionMessage =
    document.getElementById("tableSelectionMessage");


// ========== TABLE SELECTION STATE ==========

let selectedTableId = null;


// ========== GENERATE INDIVIDUAL CHAIRS ==========

function generateChairs(capacity) {

    let chairs = "";

    for (let i = 0; i < capacity; i++) {

        const angle =
            (i * 360 / capacity - 90) * Math.PI / 180;

        const x = 60 + 42 * Math.cos(angle);

        const y = 60 + 42 * Math.sin(angle);

        chairs += `

            <rect
                class="table-chair"
                x="${x - 7}"
                y="${y - 7}"
                width="14"
                height="14"
                rx="4"
            />

        `;

    }

    return chairs;

}


// ========== DISPLAY RESTAURANT TABLES ==========


// ========== DISPLAY RESTAURANT TABLES ==========

function renderRestaurantTables() {

    tablesGrid.innerHTML = restaurantTables.map(table => {

        const isSelected =
            selectedTableId === table.id;

        const status = table.booked
            ? "Booked"
            : table.unavailable
                ? "Too Small"
                : isSelected
                    ? "Selected"
                    : "Available";

        const isDisabled =
            table.booked || table.unavailable;

        const tableNumber =
            String(table.id).padStart(2, "0");

        return `

            <button type="button"

                class="restaurant-table
                    ${table.booked ? "booked" : ""}
                    ${table.unavailable && !table.booked
                ? "unavailable" : ""}
                    ${isSelected ? "selected" : ""}"

                data-table-id="${table.id}"

                aria-pressed="${isSelected}"

                aria-label="Table ${tableNumber},
                    ${table.capacity} seats, ${status}"

                ${isDisabled ? "disabled" : ""}>

                <div class="table-visual">

                    <svg viewBox="0 0 120 120"
                        aria-hidden="true">

                        ${generateChairs(table.capacity)}

                        <rect
                            class="table-surface"
                            x="32"
                            y="32"
                            width="56"
                            height="56"
                            rx="${table.capacity === 2 ? 28 : 10}"
                        />

                        <text
                            class="table-number"
                            x="60"
                            y="65"
                            text-anchor="middle">

                            T${tableNumber}

                        </text>

                    </svg>

                </div>

                <span class="table-capacity">
                    ${table.capacity} Seats
                </span>

                <span class="table-type">
                    ${table.type}
                </span>

                <span class="table-state">
                    ● ${status.toUpperCase()}
                </span>

            </button>

        `;

    }).join("");

}


// ========== SELECT RESTAURANT TABLE ==========

function selectRestaurantTable(tableId) {

    const table = restaurantTables.find(

        item => item.id === tableId

    );

    if (!table || table.booked || table.unavailable) {
        return;
    }

    selectedTableId = table.id;
    document.getElementById("confirmReservationBtn")
        .disabled = false;

    document.getElementById("reservationMessage")
        .textContent = "";


    // Update selected table information

    selectedTableName.textContent =
        `Table ${String(table.id).padStart(2, "0")}`;

    selectedTableCapacity.textContent =
        `${table.capacity} Guests`;

    selectedTableType.textContent =
        table.type;

    selectedTableStatus.textContent =
        "Available";

    tableSelectionMessage.textContent =
        "Table selected successfully. Reservation is not confirmed yet.";


    // Update table appearance

    renderRestaurantTables();

    const selectedButton = tablesGrid.querySelector(
        `[data-table-id="${tableId}"]`
    );

    selectedButton?.focus({
        preventScroll: true
    });

}


// ========== TABLE CLICK EVENT ==========

tablesGrid.addEventListener("click", event => {

    const tableButton = event.target.closest(
        ".restaurant-table"
    );

    if (!tableButton || tableButton.disabled) {

        return;

    }

    const tableId = Number(
        tableButton.dataset.tableId
    );

    selectRestaurantTable(tableId);

});


// ========== INITIALIZE RESTAURANT LAYOUT ==========

renderRestaurantTables();

console.log("ROBODINE TABLE BOOKING SYSTEM ONLINE");



// =========================================
// ROBODINE - SMART RESERVATION SYSTEM
// =========================================


// ========== RESERVATION DOM ELEMENTS ==========

const reservationForm =
    document.getElementById("reservationForm");

const customerName =
    document.getElementById("customerName");

const customerPhone =
    document.getElementById("customerPhone");

const bookingDate =
    document.getElementById("bookingDate");

const bookingTime =
    document.getElementById("bookingTime");

const guestCount =
    document.getElementById("guestCount");

const occasion =
    document.getElementById("occasion");

const specialRequest =
    document.getElementById("specialRequest");

const confirmReservationBtn =
    document.getElementById("confirmReservationBtn");

const reservationMessage =
    document.getElementById("reservationMessage");


// ========== RESERVATION DATA ==========

let reservations = loadReservations();

let lastReservation = null;


// ========== GET LOCAL DATE ==========

function getLocalDate(date = new Date()) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ========== BOOKING DATE VALIDATION ==========


function initializeBookingDate() {

    const today = getLocalDate();

    bookingDate.min = today;

    const latestBooking = [...loadReservations()]
        .reverse()
        .find(booking =>
            booking &&
            booking.status === "Confirmed" &&
            isFutureSlot(booking.date, booking.time)
        );

    bookingDate.value = latestBooking
        ? latestBooking.date
        : today;

}



// ========== CHECK FUTURE TIME ==========

function isFutureSlot(date, time) {

    if (!date || !time) return false;

    const selectedDateTime = new Date(
        `${date}T${time}:00`
    );

    return selectedDateTime.getTime() > Date.now();

}


// ========== DISPLAY ARRIVAL TIME SLOTS ==========

function generateTimeSlots() {

    const previousTime = bookingTime.value;

    bookingTime.innerHTML = `
        <option value="">Select arrival time</option>
    `;

    for (let hour = 12; hour <= 21; hour++) {

        const time =
            `${String(hour).padStart(2, "0")}:00`;

        const displayHour = hour % 12 || 12;

        const label = `${displayHour}:00 PM`;

        const option = document.createElement("option");

        option.value = time;

        option.textContent = label;

        option.disabled = !isFutureSlot(
            bookingDate.value,
            time
        );

        bookingTime.appendChild(option);

    }

    const previousOption = Array.from(
        bookingTime.options
    ).find(option =>
        option.value === previousTime &&
        !option.disabled
    );

    if (previousOption && previousTime) {

        bookingTime.value = previousTime;

    } else {

        const firstAvailable = Array.from(
            bookingTime.options
        ).find(option =>
            option.value && !option.disabled
        );

        bookingTime.value =
            firstAvailable?.value || "";

    }

}


// ========== RESET TABLE SELECTION ==========

function resetTableSelection() {

    selectedTableId = null;

    selectedTableName.textContent =
        "No Table Selected";

    selectedTableCapacity.textContent = "—";

    selectedTableType.textContent = "—";

    selectedTableStatus.textContent = "—";

    tableSelectionMessage.textContent =
        "Please select an available table.";

    confirmReservationBtn.disabled = true;

}


// ========== LOAD SAVED RESERVATIONS ==========

function loadReservations() {

    try {

        const savedData = JSON.parse(
            localStorage.getItem(
                "robodineReservations"
            ) || "[]"
        );

        return Array.isArray(savedData)
            ? savedData
            : [];

    } catch (error) {

        console.warn(
            "Unable to load reservations.",
            error
        );

        return [];

    }

}


// ========== SAVE RESERVATIONS ==========

function saveReservations() {

    try {

        localStorage.setItem(
            "robodineReservations",
            JSON.stringify(reservations)
        );

        return true;

    } catch (error) {

        console.error(
            "Unable to save reservations.",
            error
        );

        return false;

    }

}


// ========== CHECK TABLE AVAILABILITY ==========

function isTableBooked(tableId, date, time) {

    // Demonstration reservations:
    // T02 and T05 are occupied at 7 PM.

    const demoBooked =
        time === "19:00" &&
        [2, 5].includes(tableId);

    const alreadyReserved = reservations.some(
        booking =>
            booking &&
            booking.tableId === tableId &&
            booking.date === date &&
            booking.time === time
    );

    return demoBooked || alreadyReserved;

}


// ========== UPDATE TABLE AVAILABILITY ==========

function updateTableAvailability() {

    const date = bookingDate.value;

    const time = bookingTime.value;

    const guests = Number(guestCount.value);

    const validSlot = isFutureSlot(date, time);

    restaurantTables.forEach(table => {

        table.booked =
            isTableBooked(table.id, date, time);

        table.unavailable =
            !validSlot ||
            table.capacity < guests;

    });

    const selectedTable = restaurantTables.find(
        table => table.id === selectedTableId
    );

    if (
        !selectedTable ||
        selectedTable.booked ||
        selectedTable.unavailable
    ) {

        resetTableSelection();

    }

    renderRestaurantTables();

    if (!validSlot) {

        tableSelectionMessage.textContent =
            "Please select a valid future arrival time.";

    }

}


// ========== DATE CHANGE EVENT ==========

bookingDate.addEventListener("change", () => {

    reservationMessage.textContent = "";

    resetTableSelection();

    generateTimeSlots();

    updateTableAvailability();

});


// ========== TIME CHANGE EVENT ==========

bookingTime.addEventListener("change", () => {

    reservationMessage.textContent = "";

    resetTableSelection();

    updateTableAvailability();

});


// ========== GUEST COUNT CHANGE EVENT ==========

guestCount.addEventListener("change", () => {

    reservationMessage.textContent = "";

    updateTableAvailability();

});


// ========== SHOW RESERVATION MESSAGE ==========

function showReservationMessage(message, type) {

    reservationMessage.textContent = message;

    reservationMessage.className = type;

}


// ========== CONFIRM RESERVATION ==========

reservationForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = customerName.value.trim();

    const phone = customerPhone.value.trim();

    const date = bookingDate.value;

    const time = bookingTime.value;

    const guests = Number(guestCount.value);


    // Validate customer name

    if (name.length < 2) {

        showReservationMessage(
            "Please enter a valid customer name.",
            "error"
        );

        return;

    }


    // Validate mobile number

    if (!/^[0-9]{10}$/.test(phone)) {

        showReservationMessage(
            "Please enter a valid 10-digit mobile number.",
            "error"
        );

        return;

    }


    // Validate date and time

    if (!isFutureSlot(date, time)) {

        showReservationMessage(
            "Please select a future date and time.",
            "error"
        );

        return;

    }


    // Validate selected table

    const table = restaurantTables.find(
        item => item.id === selectedTableId
    );

    if (!table) {

        showReservationMessage(
            "Please select a restaurant table.",
            "error"
        );

        return;

    }


    // Validate seating capacity

    if (guests < 1 || guests > table.capacity) {

        showReservationMessage(
            "Selected table has insufficient seating capacity.",
            "error"
        );

        return;

    }


    // Check latest saved reservations

    reservations = loadReservations();

    if (isTableBooked(table.id, date, time)) {

        showReservationMessage(
            "This table is already booked for this time slot.",
            "error"
        );

        updateTableAvailability();

        return;

    }


    // Generate unique booking ID

    const bookingId = "RD-" + Date.now();


    // Create reservation object

    const reservation = {

        bookingId: bookingId,

        tableId: table.id,

        date: date,

        time: time,

        guests: guests,

        occasion: occasion.value,

        status: "Confirmed"

    };


    // Save booking

    reservations.push(reservation);

    if (!saveReservations()) {

        reservations.pop();

        showReservationMessage(
            "Unable to save reservation. Please try again.",
            "error"
        );

        return;

    }


    // Keep customer details in current session memory

    lastReservation = {

        ...reservation,

        customerName: name,

        customerPhone: phone,

        tableType: table.type,

        specialRequest: specialRequest.value.trim()

    };


    // Update restaurant floor plan



    // Clear customer input fields

    reservationForm.reset();

    // Retain confirmed booking date and time

    bookingDate.value = date;

    generateTimeSlots();

    bookingTime.value = time;

    // Reset selected table

    resetTableSelection();

    // Update table colours

    updateTableAvailability();

    // Update booking history

    renderBookingHistory();




    // Display booking confirmation

    showReservationMessage(

        `Reservation confirmed successfully!
         Booking ID: ${bookingId}.
         Table ${String(table.id).padStart(2, "0")}
         reserved for ${guests} guest(s)
         on ${date} at ${time}.`,

        "success"

    );

});


// ========== SYNCHRONIZE SAVED BOOKINGS ==========

window.addEventListener("storage", event => {

    if (event.key === "robodineReservations") {

        reservations = loadReservations();

        updateTableAvailability();

    }

});


// ========== INITIALIZE RESERVATION SYSTEM ==========



function initializeBookingDate() {

    const today = getLocalDate();

    bookingDate.min = today;

    const latestBooking = [...loadReservations()]
        .reverse()
        .find(booking =>
            booking &&
            booking.status === "Confirmed" &&
            isFutureSlot(booking.date, booking.time)
        );

    bookingDate.value = latestBooking
        ? latestBooking.date
        : today;

}


generateTimeSlots();

const latestSavedBooking = [...loadReservations()]
    .reverse()
    .find(booking =>
        booking &&
        booking.status === "Confirmed" &&
        isFutureSlot(booking.date, booking.time)
    );

if (latestSavedBooking) {

    bookingDate.value = latestSavedBooking.date;

    bookingTime.value = latestSavedBooking.time;

}

updateTableAvailability();

console.log("ROBODINE RESERVATION SYSTEM ONLINE");




// =========================================
// ROBODINE - BOOKING HISTORY
// =========================================


// ========== FORMAT BOOKING DATE ==========

function formatBookingDate(date) {

    const booking = new Date(
        `${date}T00:00:00`
    );

    return booking.toLocaleDateString("en-IN", {

        day: "2-digit",

        month: "short",

        year: "numeric"

    });

}


// ========== FORMAT BOOKING TIME ==========

function formatBookingTime(time) {

    const [hours, minutes] = time
        .split(":")
        .map(Number);

    const period = hours >= 12 ? "PM" : "AM";

    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;

}


// ========== CREATE BOOKING DETAIL ROW ==========

function createBookingDetail(label, value) {

    const row = document.createElement("div");

    row.className = "booking-detail-row";

    const labelElement =
        document.createElement("span");

    const valueElement =
        document.createElement("span");

    labelElement.textContent = label;

    valueElement.textContent = value;

    row.append(labelElement, valueElement);

    return row;

}


// ========== DISPLAY BOOKING HISTORY ==========

function renderBookingHistory() {

    renderCheckout();
    renderBookedTablesOverview();
    renderOrderHistory();


    const bookingHistoryGrid =
        document.getElementById("bookingHistoryGrid");

    const totalReservations =
        document.getElementById("totalReservations");

    const totalReservedGuests =
        document.getElementById("totalReservedGuests");


    // Get saved reservation data


    // Get all saved food orders

    const diningOrders = loadDiningOrders();


    // Display only active reservations

    const savedReservations = loadReservations()
        .filter(booking =>

            booking &&
            booking.status === "Confirmed" &&
            typeof booking.date === "string" &&
            typeof booking.time === "string"

        )
        .filter(booking => {

            const bookingOrders = diningOrders.filter(
                order => order.bookingId === booking.bookingId
            );

            // Keep bookings that have no food orders yet

            if (bookingOrders.length === 0) {
                return true;
            }

            // Keep bookings with undelivered food orders

            return bookingOrders.some(
                order => order.status !== "Delivered"
            );

        });



    // Update statistics

    totalReservations.textContent =
        savedReservations.length;

    totalReservedGuests.textContent =
        savedReservations.reduce(

            (total, booking) =>
                total + (Number(booking.guests) || 0),

            0

        );


    // Clear previous display

    bookingHistoryGrid.replaceChildren();


    // Empty booking history

    if (savedReservations.length === 0) {

        bookingHistoryGrid.innerHTML = `

            <div class="empty-booking-history">

                <h3>No Reservations Yet</h3>

                <p>
                    Your confirmed table bookings
                    will appear here.
                </p>

            </div>

        `;

        return;

    }


    // Display newest reservations first

    [...savedReservations].reverse()
        .forEach(booking => {

            const card =
                document.createElement("article");

            card.className =
                "booking-history-card";


            // Booking header

            const header =
                document.createElement("div");

            header.className =
                "booking-card-header";

            const title =
                document.createElement("h3");

            title.textContent =
                `Table ${String(booking.tableId).padStart(2, "0")}`;

            const status =
                document.createElement("span");

            status.className = "booking-status";

            status.textContent = "● CONFIRMED";

            header.append(title, status);


            // Booking ID

            const id =
                document.createElement("p");

            id.className = "booking-id";

            id.textContent = booking.bookingId;


            // Booking details

            card.append(

                header,

                id,

                createBookingDetail(
                    "Booking Date",
                    formatBookingDate(booking.date)
                ),

                createBookingDetail(
                    "Arrival Time",
                    formatBookingTime(booking.time)
                ),

                createBookingDetail(
                    "Guests",
                    `${booking.guests} Guest(s)`
                ),

                createBookingDetail(
                    "Occasion",
                    booking.occasion
                )

            );

            bookingHistoryGrid.appendChild(card);

        });

}


// ========== SYNCHRONIZE BOOKING HISTORY ==========

window.addEventListener("storage", event => {

    if (event.key === "robodineReservations") {

        renderBookingHistory();

    }

});


// ========== INITIALIZE BOOKING HISTORY ==========

renderBookingHistory();

console.log("ROBODINE BOOKING HISTORY ONLINE");



// =========================================
// ROBODINE - SMART CHECKOUT SYSTEM
// =========================================


// ========== LOAD SAVED FOOD ORDERS ==========

function loadDiningOrders() {

    try {

        const orders = JSON.parse(
            localStorage.getItem("robodineOrders") || "[]"
        );

        return Array.isArray(orders)
            ? orders
            : [];

    } catch (error) {

        console.warn("Unable to load orders.", error);

        return [];

    }

}


// ========== GET CONFIRMED RESERVATIONS ==========

function getCheckoutReservations() {

    return loadReservations().filter(booking =>

        booking &&
        booking.status === "Confirmed" &&
        isFutureSlot(booking.date, booking.time)

    );

}


// ========== DISPLAY CHECKOUT ==========

function renderCheckout() {

    const bookingSelect =
        document.getElementById("checkoutBooking");

    if (!bookingSelect) return;

    const bookingDetails =
        document.getElementById("checkoutBookingDetails");

    const foodContainer =
        document.getElementById("checkoutFoodItems");

    const amountElement =
        document.getElementById("checkoutAmount");

    const orderButton =
        document.getElementById("confirmOrderBtn");


    // Load confirmed reservations

    const availableBookings =
        getCheckoutReservations();

    const previousSelection =
        bookingSelect.value;


    // Display reservation options

    bookingSelect.replaceChildren(
        new Option("Select a reservation", "")
    );

    [...availableBookings].reverse()
        .forEach(booking => {

            const tableNumber =
                String(booking.tableId).padStart(2, "0");

            const label =
                `T${tableNumber} | ` +
                formatBookingDate(booking.date) +
                ` | ${formatBookingTime(booking.time)}`;

            bookingSelect.add(
                new Option(label, booking.bookingId)
            );

        });


    // Retain selected reservation

    if (availableBookings.some(booking =>
        booking.bookingId === previousSelection
    )) {

        bookingSelect.value = previousSelection;

    } else if (availableBookings.length === 1) {

        bookingSelect.value =
            availableBookings[0].bookingId;

    }


    // Display selected reservation details

    const selectedBooking =
        availableBookings.find(booking =>
            booking.bookingId === bookingSelect.value
        );

    if (selectedBooking) {

        bookingDetails.textContent = [

            `Booking ID: ${selectedBooking.bookingId}`,

            `Table: T${String(selectedBooking.tableId).padStart(2, "0")}`,

            `Date: ${formatBookingDate(selectedBooking.date)}`,

            `Time: ${formatBookingTime(selectedBooking.time)}`,

            `Guests: ${selectedBooking.guests}`

        ].join("\n");

    } else {

        bookingDetails.textContent =
            availableBookings.length === 0
                ? "Please book a restaurant table first."
                : "Please select your confirmed reservation.";

    }


    // Display shopping cart items

    foodContainer.replaceChildren();

    if (cart.length === 0) {

        const emptyMessage =
            document.createElement("p");

        emptyMessage.textContent =
            "Your cart is empty. Add food from our menu.";

        foodContainer.appendChild(emptyMessage);

    }


    cart.forEach(item => {

        const row =
            document.createElement("div");

        row.className = "checkout-food-row";

        const image =
            document.createElement("img");

        image.src = item.image;

        image.alt = item.name;

        const info =
            document.createElement("div");

        info.className = "checkout-food-info";

        const name =
            document.createElement("h4");

        name.textContent = item.name;

        const quantity =
            document.createElement("p");

        quantity.textContent =
            `Quantity: ${item.quantity} × ₹${item.price}`;

        info.append(name, quantity);

        const price =
            document.createElement("span");

        price.className = "checkout-food-price";

        price.textContent =
            `₹${(item.price * item.quantity).toFixed(2)}`;

        row.append(image, info, price);

        foodContainer.appendChild(row);

    });


    // Calculate total amount

    const total = cart.reduce(
        (sum, item) =>
            sum + item.price * item.quantity,
        0
    );

    amountElement.textContent =
        `₹${total.toFixed(2)}`;


    // Enable confirmation button

    orderButton.disabled =
        cart.length === 0 || !selectedBooking;

}


// ========== CREATE DIGITAL TICKET ROW ==========

function createTicketRow(label, value) {

    const row =
        document.createElement("div");

    row.className = "ticket-row";

    const labelElement =
        document.createElement("span");

    const valueElement =
        document.createElement("span");

    labelElement.textContent = label;

    valueElement.textContent = value;

    row.append(labelElement, valueElement);

    return row;

}


// ========== DISPLAY DIGITAL ORDER TICKET ==========

function renderOrderTicket(order) {

    if (!order) return;

    const ticket =
        document.getElementById("digitalOrderTicket");

    const details =
        document.getElementById("digitalTicketDetails");

    const heading =
        document.getElementById("orderTicketHeading");

    ticket.dataset.orderId = order.orderId;

    heading.textContent =
        order.status === "Delivered"
            ? "✓ Order Delivered"
            : "✓ Order Confirmed";


    details.replaceChildren(

        createTicketRow(
            "Order ID",
            order.orderId
        ),

        createTicketRow(
            "Booking ID",
            order.bookingId
        ),

        createTicketRow(
            "Reserved Table",
            `T${String(order.tableId).padStart(2, "0")}`
        ),

        createTicketRow(
            "Booking Date",
            formatBookingDate(order.date)
        ),

        createTicketRow(
            "Arrival Time",
            formatBookingTime(order.time)
        ),

        createTicketRow(
            "Guests",
            order.guests
        ),

        createTicketRow(
            "Total Food Items",
            order.totalQuantity
        ),

        createTicketRow(
            "Total Amount",
            `₹${order.totalAmount.toFixed(2)}`
        ),

        createTicketRow(
            "Payment",
            order.payment?.status === "Paid"
                ? `Paid — ${order.payment.method} (Demo)`
                : "Payment Pending"
        ),

        createTicketRow(
            "Order Status",
            order.status
        )

    );

    ticket.hidden = false;
    renderPaymentPanel(order);
    renderFeedbackPanel(order);
    renderOrderHistory();

}


// ========== RESERVATION SELECTION EVENT ==========

document.getElementById("checkoutBooking")
    .addEventListener("change", renderCheckout);


// ========== CONFIRM FOOD ORDER ==========

document.getElementById("confirmOrderBtn")
    .addEventListener("click", () => {

        const bookingId =
            document.getElementById("checkoutBooking").value;

        const message =
            document.getElementById("checkoutMessage");

        const booking =
            getCheckoutReservations().find(item =>
                item.bookingId === bookingId
            );


        // Validate reservation

        if (!booking) {

            message.textContent =
                "Please select a valid future reservation.";

            renderCheckout();

            return;

        }


        // Validate shopping cart

        if (cart.length === 0) {

            message.textContent =
                "Please add food items to your cart.";

            return;

        }


        // Calculate order totals

        const totalAmount = cart.reduce(
            (sum, item) =>
                sum + item.price * item.quantity,
            0
        );

        const totalQuantity = cart.reduce(
            (sum, item) =>
                sum + item.quantity,
            0
        );


        // Create new order

        const order = {

            orderId:
                "RD-ORD-" + Date.now() +
                "-" + Math.random().toString(36).slice(2, 7),

            bookingId: booking.bookingId,

            tableId: booking.tableId,

            date: booking.date,

            time: booking.time,

            guests: booking.guests,

            items: cart.map(item => ({

                id: item.id,

                name: item.name,

                price: item.price,

                quantity: item.quantity

            })),

            totalAmount: totalAmount,

            totalQuantity: totalQuantity,

            status: "Confirmed",

            createdAt: new Date().toISOString()

        };


        // Save order in LocalStorage

        const orders = loadDiningOrders();

        orders.push(order);

        try {

            localStorage.setItem(
                "robodineOrders",
                JSON.stringify(orders)
            );

        } catch (error) {

            message.textContent =
                "Unable to save order. Please try again.";

            return;

        }


        // Clear cart only after successful order

        cart = [];

        updateCartCount();

        renderCheckout();


        // Display confirmation

        message.textContent =
            "Your food order has been confirmed successfully!";

        renderOrderTicket(order);
        renderTrackingOrders(order.orderId);
        renderBookingHistory();

        document.getElementById("digitalOrderTicket")
            .scrollIntoView({
                behavior: "smooth"
            });

    });


// ========== INITIALIZE CHECKOUT ==========

renderCheckout();


const savedDiningOrders = loadDiningOrders();

const latestActiveOrder = [...savedDiningOrders]
    .reverse()
    .find(order => !isDiningCompleted(order));

if (latestActiveOrder) {

    renderOrderTicket(latestActiveOrder);

} else {

    document.getElementById("digitalOrderTicket")
        .hidden = true;

}


console.log("ROBODINE CHECKOUT SYSTEM ONLINE");


// =========================================
// ROBODINE - VIRTUAL ROBOT DELIVERY
// =========================================


// ========== TRACKING DOM ELEMENTS ==========

const trackingOrder =
    document.getElementById("trackingOrder");

const startDeliveryBtn =
    document.getElementById("startDeliveryBtn");

const deliveryMap =
    document.getElementById("deliveryMap");

const robotStatus =
    document.getElementById("robotStatus");

const robotDestination =
    document.getElementById("robotDestination");

const deliveryPercentage =
    document.getElementById("deliveryPercentage");

const deliveryProgressBar =
    document.getElementById("deliveryProgressBar");

const deliveryMessage =
    document.getElementById("deliveryMessage");

const deliverySteps =
    document.querySelectorAll(".delivery-step");


// ========== ROBOT CONFIGURATION ==========

const preparationDuration = 5000;

const movementDuration = 12000;

const totalDeliveryDuration =
    preparationDuration + movementDuration;

let trackedOrder = null;

let deliveryFrame = null;


// ========== TABLE COORDINATES ==========

const deliveryTablePositions = {

    1: { x: 100, y: 90 },
    2: { x: 250, y: 90 },
    3: { x: 400, y: 90 },
    4: { x: 550, y: 90 },

    5: { x: 100, y: 290 },
    6: { x: 250, y: 290 },
    7: { x: 400, y: 290 },
    8: { x: 550, y: 290 }

};


// ========== GENERATE RESTAURANT MAP ==========

function renderDeliveryMap(tableId = null) {

    const destination =
        deliveryTablePositions[tableId];

    const targetY = destination
        ? destination.y +
        (destination.y < 200 ? 65 : -65)
        : 410;

    const route = destination
        ? `M 550 410 H 630 V 190 H ${destination.x} V ${targetY}`
        : "M 550 410 H 630";


    // Generate restaurant tables

    const tableGraphics = restaurantTables.map(table => {

        const position =
            deliveryTablePositions[table.id];

        const selected = table.id === tableId;

        const color = selected
            ? "#38d9ff"
            : "#65ffb8";

        let chairs = "";

        for (let i = 0; i < table.capacity; i++) {

            const angle =
                i * 2 * Math.PI / table.capacity
                - Math.PI / 2;

            const x =
                position.x + 46 * Math.cos(angle);

            const y =
                position.y + 46 * Math.sin(angle);

            chairs += `
                <rect
                    x="${x - 7}"
                    y="${y - 7}"
                    width="14"
                    height="14"
                    rx="4"
                    fill="${color}"
                    opacity="0.75"
                />
            `;

        }

        return `

            ${chairs}

            <rect
                x="${position.x - 32}"
                y="${position.y - 32}"
                width="64"
                height="64"
                rx="${table.capacity === 2 ? 32 : 10}"
                fill="${selected ? "#17475d" : "#153b35"}"
                stroke="${color}"
                stroke-width="2"
            />

            <text
                x="${position.x}"
                y="${position.y + 5}"
                text-anchor="middle"
                font-size="17"
                font-weight="bold"
                fill="${color}">

                T0${table.id}

            </text>

        `;

    }).join("");


    // Create virtual restaurant and robot

    deliveryMap.innerHTML = `

        <svg viewBox="0 0 680 460"
            role="img"
            aria-label="Virtual robot delivery map">

            <rect x="10" y="10"
                width="660" height="440"
                rx="15"
                fill="#0b1421"
                stroke="#284b65"/>

            <rect x="30" y="170"
                width="620" height="40"
                rx="7"
                fill="#122938"
                stroke="#38d9ff"
                stroke-dasharray="6 5"/>

            <text x="340" y="195"
                text-anchor="middle"
                font-size="11"
                fill="#91a7bd">

                ROBOT SERVICE LANE

            </text>

            ${tableGraphics}

            <rect x="30" y="380"
                width="180" height="55"
                rx="8"
                fill="#18283d"
                stroke="#284b65"/>

            <text x="120" y="412"
                text-anchor="middle"
                font-size="13"
                fill="#91a7bd">

                ENTRANCE

            </text>

            <rect x="450" y="380"
                width="165" height="65"
                rx="8"
                fill="#18283d"
                stroke="#38d9ff"/>

            <text x="532" y="395"
                text-anchor="middle"
                font-size="10"
                fill="#91a7bd">

                SMART KITCHEN

            </text>

            <path id="deliveryRoute"
                d="${route}"/>

            <!-- Virtual Robot -->

            <g id="virtualRobot"
                transform="translate(550,410)">

                <circle r="27"
                    fill="#38d9ff"
                    opacity="0.12"/>

                <rect x="-18" y="-17"
                    width="36" height="32"
                    rx="9"
                    fill="#38d9ff"/>

                <rect x="-13" y="-11"
                    width="26" height="15"
                    rx="5"
                    fill="#080f19"/>

                <circle cx="-6" cy="-4"
                    r="3" fill="#65ffb8"/>

                <circle cx="6" cy="-4"
                    r="3" fill="#65ffb8"/>

                <path d="M 0 -17 V -25"
                    stroke="#38d9ff"
                    stroke-width="3"/>

                <circle cy="-26"
                    r="4"
                    fill="#65ffb8"/>

                <rect x="-15" y="17"
                    width="9" height="6"
                    rx="2"
                    fill="#91a7bd"/>

                <rect x="6" y="17"
                    width="9" height="6"
                    rx="2"
                    fill="#91a7bd"/>

            </g>

        </svg>

    `;

}


// ========== DISPLAY SAVED ORDERS ==========

function renderTrackingOrders(preferredId = null) {

    const orders = loadDiningOrders();

    const previousId =
        preferredId || trackingOrder.value;

    trackingOrder.replaceChildren(
        new Option("Select an order", "")
    );

    [...orders].reverse().forEach(order => {

        const label =
            `T0${order.tableId} | ${order.orderId}`;

        trackingOrder.add(
            new Option(label, order.orderId)
        );

    });

    if (orders.some(order =>
        order.orderId === previousId
    )) {

        trackingOrder.value = previousId;

    } else if (orders.length > 0) {

        trackingOrder.value =
            orders[orders.length - 1].orderId;

    }

    selectTrackingOrder();

}


// ========== SELECT ORDER FOR TRACKING ==========

function selectTrackingOrder() {

    cancelAnimationFrame(deliveryFrame);

    trackedOrder = loadDiningOrders().find(
        order =>
            order.orderId === trackingOrder.value
    ) || null;

    deliveryMessage.textContent = "";

    if (!trackedOrder) {

        robotDestination.textContent = "—";

        robotStatus.textContent =
            "Waiting for an order";

        startDeliveryBtn.disabled = true;

        startDeliveryBtn.textContent =
            "Start Demo Delivery";

        renderDeliveryMap();

        updateDeliveryProgress(0, -1);

        return;

    }

    robotDestination.textContent =
        `Table 0${trackedOrder.tableId}`;

    renderDeliveryMap(trackedOrder.tableId);

    if (trackedOrder.deliveryStartedAt) {

        animateRobotDelivery();

    } else {

        robotStatus.textContent =
            "Order confirmed — Ready for preparation";

        startDeliveryBtn.disabled = false;

        startDeliveryBtn.textContent =
            "Start Demo Delivery";

        updateDeliveryProgress(0, 0);

    }

}


// ========== UPDATE DELIVERY PROGRESS ==========

function updateDeliveryProgress(progress, stage) {

    deliveryPercentage.textContent =
        `${Math.floor(progress)}%`;

    deliveryProgressBar.style.width =
        `${progress}%`;

    deliverySteps.forEach((step, index) => {

        step.classList.toggle(
            "completed",
            index < stage || stage === 3
        );

        step.classList.toggle(
            "active",
            index === stage && stage !== 3
        );

    });

}


// ========== ANIMATE ROBOT MOVEMENT ==========

function animateRobotDelivery() {

    if (!trackedOrder) return;

    const elapsed = Math.max(
        0,
        Date.now() - trackedOrder.deliveryStartedAt
    );

    const progress = Math.min(
        100,
        elapsed / totalDeliveryDuration * 100
    );

    const route =
        document.getElementById("deliveryRoute");

    const robot =
        document.getElementById("virtualRobot");

    startDeliveryBtn.disabled = true;

    startDeliveryBtn.textContent =
        "Delivery In Progress";


    // Stage 1: Preparing food

    if (elapsed < preparationDuration) {

        robotStatus.textContent =
            "Preparing food in smart kitchen";

        updateDeliveryProgress(progress, 1);

    }


    // Stage 2: Robot travelling to the table

    else if (elapsed < totalDeliveryDuration) {

        robotStatus.textContent =
            `Delivering food to Table 0${trackedOrder.tableId}`;

        const movementProgress = Math.min(
            1,
            (elapsed - preparationDuration)
            / movementDuration
        );

        const point = route.getPointAtLength(

            route.getTotalLength() *
            movementProgress

        );

        robot.setAttribute(
            "transform",
            `translate(${point.x},${point.y})`
        );

        updateDeliveryProgress(progress, 2);

    }


    // Stage 3: Delivery completed

    else {

        const endPoint = route.getPointAtLength(
            route.getTotalLength()
        );

        robot.setAttribute(
            "transform",
            `translate(${endPoint.x},${endPoint.y})`
        );

        robotStatus.textContent =
            "Delivered Successfully";

        startDeliveryBtn.textContent =
            "Delivery Completed";

        updateDeliveryProgress(100, 3);

        deliveryMessage.textContent =
            `Food successfully delivered to Table 0${trackedOrder.tableId}. Enjoy your meal!`;


        // ========== SAVE DELIVERED ORDER STATUS ==========

        const orders = loadDiningOrders();

        const completedOrder = orders.find(
            order => order.orderId === trackedOrder.orderId
        );

        if (completedOrder) {

            completedOrder.status = "Delivered";

            if (!completedOrder.deliveredAt) {

                completedOrder.deliveredAt = new Date(
                    completedOrder.deliveryStartedAt +
                    totalDeliveryDuration
                ).toISOString();

            }

            try {

                localStorage.setItem(
                    "robodineOrders",
                    JSON.stringify(orders)
                );

                trackedOrder = completedOrder;
                // Automatically update active bookings
                renderBookingHistory();

                const ticket = document.getElementById(
                    "digitalOrderTicket"
                );

                // Update the ticket belonging to this order

                if (ticket.dataset.orderId === completedOrder.orderId) {

                    renderOrderTicket(completedOrder);

                }

            } catch (error) {

                console.error(
                    "Unable to save delivery status:",
                    error
                );

                deliveryMessage.textContent =
                    "Delivery completed, but status could not be saved.";

            }

        }


        deliveryFrame = null;

        return;

    }

    deliveryFrame =
        requestAnimationFrame(animateRobotDelivery);

}


// ========== START DEMO DELIVERY ==========

startDeliveryBtn.addEventListener("click", () => {

    if (!trackedOrder) return;

    const orders = loadDiningOrders();

    const order = orders.find(
        item => item.orderId === trackedOrder.orderId
    );

    if (!order) return;

    if (order.deliveryStartedAt) {

        selectTrackingOrder();

        return;

    }

    order.deliveryStartedAt = Date.now();

    try {

        localStorage.setItem(
            "robodineOrders",
            JSON.stringify(orders)
        );

    } catch (error) {

        deliveryMessage.textContent =
            "Unable to start delivery. Please try again.";

        return;

    }

    selectTrackingOrder();

});


// ========== ORDER SELECTION EVENT ==========

trackingOrder.addEventListener(
    "change",
    selectTrackingOrder
);


// ========== INITIALIZE ROBOT TRACKING ==========

renderTrackingOrders();

console.log("ROBODINE ROBOT DELIVERY SYSTEM ONLINE");




// =========================================
// ROBODINE - SMART PAYMENT SYSTEM
// =========================================


// ========== DISPLAY PAYMENT PANEL ==========

function renderPaymentPanel(order) {

    const panel =
        document.getElementById("paymentPanel");

    if (!panel || !order) return;

    const amount =
        document.getElementById("paymentAmount");

    const status =
        document.getElementById("paymentStatus");

    const method =
        document.getElementById("paymentMethod");

    const button =
        document.getElementById("confirmPaymentBtn");

    const message =
        document.getElementById("paymentMessage");

    const receipt =
        document.getElementById("paymentReceipt");


    // Display payable amount

    amount.textContent =
        `₹${order.totalAmount.toFixed(2)}`;

    message.className = "";

    message.textContent = "";


    // Check existing payment

    const isPaid =
        order.payment?.status === "Paid";

    status.classList.toggle("paid", isPaid);


    if (isPaid) {

        status.textContent =
            "✓ PAYMENT COMPLETED";

        method.value = order.payment.method;

        method.disabled = true;

        button.disabled = true;

        button.textContent =
            "✓ Payment Completed";

        renderPaymentReceipt(order);

    } else {

        status.textContent =
            "● PAYMENT PENDING";

        method.disabled = false;

        button.disabled = false;

        button.textContent =
            "Simulate Payment →";

        receipt.hidden = true;

        if (panel.dataset.orderId !== order.orderId) {

            method.value = "";

        }

    }

    panel.dataset.orderId = order.orderId;

}


// ========== CONFIRM DEMO PAYMENT ==========

document.getElementById("confirmPaymentBtn")
    .addEventListener("click", () => {

        const ticket =
            document.getElementById("digitalOrderTicket");

        const orderId = ticket.dataset.orderId;

        const method =
            document.getElementById("paymentMethod").value;

        const message =
            document.getElementById("paymentMessage");


        // Validate payment method

        if (!["Cash", "UPI"].includes(method)) {

            message.className = "error";

            message.textContent =
                "Please select a payment method.";

            return;

        }


        // Find current order

        const orders = loadDiningOrders();

        const order = orders.find(
            item => item.orderId === orderId
        );

        if (!order) {

            message.className = "error";

            message.textContent =
                "Order not found.";

            return;

        }


        // Prevent duplicate payment

        if (order.payment?.status === "Paid") {

            renderOrderTicket(order);

            return;

        }


        // Create payment record

        order.payment = {

            paymentId:
                "RD-PAY-" + Date.now(),

            method: method,

            amount: order.totalAmount,

            status: "Paid",

            paidAt: new Date().toISOString(),

            simulated: true

        };


        // Save payment information

        try {

            localStorage.setItem(
                "robodineOrders",
                JSON.stringify(orders)
            );

        } catch (error) {

            message.className = "error";

            message.textContent =
                "Unable to save payment. Please try again.";

            return;

        }


        // Update order ticket and receipt

        renderOrderTicket(order);

        message.textContent =
            "Demo payment completed successfully!";


        if (isDiningCompleted(order)) {

            completeDiningExperience(order);

        } else {

            document.getElementById("paymentReceipt")
                .scrollIntoView({
                    behavior: "smooth"
                });

        }


    });


// ========== GENERATE PAYMENT RECEIPT ==========

function renderPaymentReceipt(order) {

    if (order.payment?.status !== "Paid") return;

    const receipt =
        document.getElementById("paymentReceipt");

    const details =
        document.getElementById("receiptDetails");

    const payment = order.payment;


    // Display receipt information

    details.replaceChildren(

        createTicketRow(
            "Receipt Number",
            payment.paymentId
        ),

        createTicketRow(
            "Order ID",
            order.orderId
        ),

        createTicketRow(
            "Booking ID",
            order.bookingId
        ),

        createTicketRow(
            "Table Number",
            `T${String(order.tableId).padStart(2, "0")}`
        ),

        createTicketRow(
            "Payment Date",
            new Date(payment.paidAt)
                .toLocaleString("en-IN")
        )

    );


    // Display individual food items

    order.items.forEach(item => {

        details.appendChild(

            createTicketRow(

                `${item.name} × ${item.quantity}`,

                `₹${(item.price * item.quantity).toFixed(2)}`

            )

        );

    });


    // Display final payment details

    details.append(

        createTicketRow(
            "Total Food Items",
            order.totalQuantity
        ),

        createTicketRow(
            "Amount Paid",
            `₹${payment.amount.toFixed(2)}`
        ),

        createTicketRow(
            "Payment Method",
            payment.method + " (Demo)"
        ),

        createTicketRow(
            "Payment Status",
            "PAID"
        ),

        createTicketRow(
            "Order Status",
            order.status
        )

    );

    receipt.hidden = false;

}


// ========== PRINT PAYMENT RECEIPT ==========

document.getElementById("printReceiptBtn")
    .addEventListener("click", () => {

        const receipt =
            document.getElementById("paymentReceipt");

        if (!receipt.hidden) {

            window.print();

        }

    });


console.log("ROBODINE PAYMENT SYSTEM ONLINE");


// =========================================
// ROBODINE - SMART CUSTOMER FEEDBACK
// =========================================


// ========== DISPLAY FEEDBACK PANEL ==========

function renderFeedbackPanel(order) {

    const panel =
        document.getElementById("feedbackPanel");

    if (!panel || !order) return;

    updateCustomerRatingSummary();


    // Allow feedback only after delivery

    panel.hidden = order.status !== "Delivered";

    if (panel.hidden) return;


    const categories = [

        {
            key: "food",
            name: "Food Quality",
            description: "Taste, freshness and presentation"
        },

        {
            key: "restaurant",
            name: "Restaurant Experience",
            description: "Ambience, comfort and service"
        },

        {
            key: "robot",
            name: "Robot Delivery",
            description: "Speed and smart delivery experience"
        }

    ];

    const container =
        document.getElementById("feedbackRatings");

    const review =
        document.getElementById("customerReview");

    const submitButton =
        document.getElementById("submitFeedbackBtn");

    const message =
        document.getElementById("feedbackMessage");


    // Check previously submitted feedback

    const submitted = Boolean(order.feedback);

    const sameOrder =
        panel.dataset.orderId === order.orderId;

    if (sameOrder && !submitted &&
        container.children.length > 0) {

        return;

    }

    panel.dataset.orderId = order.orderId;


    // Generate rating cards

    container.innerHTML = categories.map(category => {

        const rating =
            order.feedback?.ratings?.[category.key] || 0;

        return `

            <fieldset
                class="feedback-rating-card"
                data-category="${category.key}"
                data-rating="${rating}">

                <legend>${category.name}</legend>

                <p>${category.description}</p>

                <div class="star-rating">

                    ${[1, 2, 3, 4, 5].map(star => `

                        <button
                            type="button"
                            class="rating-star
                                ${star <= rating ? "active" : ""}"

                            data-value="${star}"

                            aria-label="${category.name}: ${star} stars"

                            aria-pressed="${star === rating}"

                            ${submitted ? "disabled" : ""}>

                            ★

                        </button>

                    `).join("")}

                </div>

                <p class="rating-description">

                    ${getRatingDescription(rating)}

                </p>

            </fieldset>

        `;

    }).join("");


    // Restore submitted review

    review.value = order.feedback?.review || "";

    review.disabled = submitted;

    submitButton.disabled = true;

    submitButton.textContent = submitted
        ? "✓ Feedback Submitted"
        : "Submit Feedback";

    message.textContent = submitted
        ? "Thank you for sharing your experience with ROBODINE!"
        : "";

    updateOverallRating();

}


// ========== RATING DESCRIPTION ==========

function getRatingDescription(rating) {

    const descriptions = [

        "Select your rating",

        "Poor",

        "Fair",

        "Good",

        "Very Good",

        "Excellent"

    ];

    return descriptions[rating] || descriptions[0];

}


// ========== GET SELECTED RATINGS ==========

function getFeedbackRatings() {

    const ratings = {};

    document.querySelectorAll(
        "#feedbackRatings .feedback-rating-card"
    ).forEach(card => {

        ratings[card.dataset.category] =
            Number(card.dataset.rating);

    });

    return ratings;

}


// ========== CALCULATE OVERALL RATING ==========

function updateOverallRating() {

    const ratings = Object.values(
        getFeedbackRatings()
    );

    const total = ratings.reduce(
        (sum, rating) => sum + rating,
        0
    );

    const average = total / 3;

    document.getElementById("overallRating")
        .textContent = `${average.toFixed(1)} / 5`;

    const allRated =
        ratings.length === 3 &&
        ratings.every(rating =>
            rating >= 1 && rating <= 5
        );

    const button =
        document.getElementById("submitFeedbackBtn");

    const alreadySubmitted =
        document.getElementById("customerReview").disabled;

    button.disabled =
        !allRated || alreadySubmitted;

}


// ========== STAR CLICK EVENTS ==========

document.getElementById("feedbackRatings")
    .addEventListener("click", event => {

        const star =
            event.target.closest(".rating-star");

        if (!star || star.disabled) return;

        const card =
            star.closest(".feedback-rating-card");

        const rating =
            Number(star.dataset.value);

        card.dataset.rating = rating;

        card.querySelectorAll(".rating-star")
            .forEach(button => {

                const value =
                    Number(button.dataset.value);

                button.classList.toggle(
                    "active",
                    value <= rating
                );

                button.setAttribute(
                    "aria-pressed",
                    String(value === rating)
                );

            });

        card.querySelector(".rating-description")
            .textContent = getRatingDescription(rating);

        updateOverallRating();

    });


// ========== SUBMIT CUSTOMER FEEDBACK ==========

document.getElementById("feedbackForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const panel =
            document.getElementById("feedbackPanel");

        const message =
            document.getElementById("feedbackMessage");

        const orderId = panel.dataset.orderId;

        const orders = loadDiningOrders();

        const order = orders.find(
            item => item.orderId === orderId
        );


        // Validate delivery status

        if (!order || order.status !== "Delivered") {

            message.textContent =
                "Please complete food delivery first.";

            return;

        }


        // Prevent duplicate feedback

        if (order.feedback) {

            renderFeedbackPanel(order);

            return;

        }


        // Validate all three ratings

        const ratings = getFeedbackRatings();

        const values = [

            ratings.food,

            ratings.restaurant,

            ratings.robot

        ];

        const valid = values.every(rating =>

            Number.isInteger(rating) &&
            rating >= 1 &&
            rating <= 5

        );

        if (!valid) {

            message.textContent =
                "Please rate all three categories.";

            return;

        }


        // Calculate average rating

        const average = values.reduce(
            (sum, rating) => sum + rating,
            0
        ) / 3;


        // Create feedback record

        order.feedback = {

            feedbackId: "RD-FB-" + Date.now(),

            ratings: ratings,

            overallRating: average,

            review: document.getElementById(
                "customerReview"
            ).value.trim().slice(0, 500),

            submittedAt: new Date().toISOString()

        };


        // Save feedback in LocalStorage

        try {

            localStorage.setItem(
                "robodineOrders",
                JSON.stringify(orders)
            );

        } catch (error) {

            message.textContent =
                "Unable to save feedback. Please try again.";

            return;

        }


        // Update feedback display

        renderFeedbackPanel(order);

        updateCustomerRatingSummary();

        renderOrderHistory();

        completeDiningExperience(order);
    });


// ========== CUSTOMER RATING SUMMARY ==========

function updateCustomerRatingSummary() {

    const feedback = loadDiningOrders()

        .map(order => order.feedback)

        .filter(item =>
            item &&
            Number.isFinite(item.overallRating)
        );

    const total = feedback.reduce(
        (sum, item) => sum + item.overallRating,
        0
    );

    const average = feedback.length > 0
        ? total / feedback.length
        : 0;

    document.getElementById("averageCustomerRating")
        .textContent = feedback.length
            ? `${average.toFixed(1)} / 5`
            : "—";

    document.getElementById("totalCustomerReviews")
        .textContent =
        `${feedback.length} Customer Review(s)`;

}


// ========== INITIALIZE FEEDBACK SYSTEM ==========

updateCustomerRatingSummary();

console.log("ROBODINE CUSTOMER FEEDBACK ONLINE");

// =========================================
// ROBODINE - FINAL SYSTEM IMPROVEMENTS
// =========================================


// ========== ALL BOOKED TABLES OVERVIEW ==========

function renderBookedTablesOverview() {

    const grid =
        document.getElementById("bookedOverviewGrid");

    if (!grid) return;

    const upcomingBookings = loadReservations()
        .filter(booking =>

            booking &&
            booking.status === "Confirmed" &&
            isFutureSlot(booking.date, booking.time)

        );

    grid.replaceChildren();

    restaurantTables.forEach(table => {

        const bookings = upcomingBookings.filter(
            booking => booking.tableId === table.id
        );

        const card =
            document.createElement("article");

        card.className = "overview-table";

        if (bookings.length > 0) {

            card.classList.add("has-booking");

        }

        const tableNumber =
            String(table.id).padStart(2, "0");

        card.innerHTML = `

            <svg viewBox="0 0 120 120"
                aria-hidden="true">

                ${generateChairs(table.capacity)}

                <rect class="table-surface"
                    x="32"
                    y="32"
                    width="56"
                    height="56"
                    rx="${table.capacity === 2 ? 28 : 10}"/>

                <text class="table-number"
                    x="60"
                    y="65"
                    text-anchor="middle">

                    T${tableNumber}

                </text>

            </svg>

            <h4>Table ${tableNumber}</h4>

            <p>
                ${bookings.length > 0
                ? bookings.length + " Upcoming Booking(s)"
                : "No Upcoming Bookings"}
            </p>

        `;

        bookings.forEach(booking => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "view-booking-btn";

            button.textContent =
                formatBookingDate(booking.date) +
                " | " +
                formatBookingTime(booking.time);

            button.addEventListener("click", () => {

                viewBookedTable(booking);

            });

            card.appendChild(button);

        });

        grid.appendChild(card);

    });

}


// ========== VIEW RESERVED TABLE ==========

function viewBookedTable(booking) {

    if (!isFutureSlot(booking.date, booking.time)) {

        renderBookedTablesOverview();

        alert("This reservation time has already passed.");

        return;

    }

    resetTableSelection();

    reservations = loadReservations();

    bookingDate.value = booking.date;

    generateTimeSlots();

    bookingTime.value = booking.time;

    guestCount.value = String(booking.guests);

    updateTableAvailability();

    document.getElementById("reservation")
        .scrollIntoView({
            behavior: "smooth"
        });

}


// ========== DISPLAY ORDER HISTORY ==========

function renderOrderHistory() {

    const grid =
        document.getElementById("orderHistoryGrid");

    if (!grid) return;

    const orders = loadDiningOrders();

    document.getElementById("totalOrders")
        .textContent = orders.length;

    document.getElementById("totalDeliveredOrders")
        .textContent = orders.filter(
            order => order.status === "Delivered"
        ).length;

    grid.replaceChildren();

    if (orders.length === 0) {

        grid.innerHTML = `

            <div class="empty-booking-history">

                <h3>No Orders Yet</h3>

                <p>
                    Your confirmed food orders
                    will appear here.
                </p>

            </div>

        `;

        return;

    }

    [...orders].reverse().forEach(order => {

        const card =
            document.createElement("article");

        card.className =
            "booking-history-card order-history-card";

        const header =
            document.createElement("div");

        header.className =
            "booking-card-header";

        const heading =
            document.createElement("h3");

        heading.textContent =
            `Table ${String(order.tableId).padStart(2, "0")}`;

        const status =
            document.createElement("span");

        status.className =
            order.status === "Delivered"
                ? "booking-status order-status-success"
                : "order-status-pending";

        status.textContent =
            order.status === "Delivered"
                ? "✓ DELIVERED"
                : "● CONFIRMED";

        header.append(heading, status);

        const orderId =
            document.createElement("p");

        orderId.className = "booking-id";

        orderId.textContent = order.orderId;

        card.append(

            header,

            orderId,

            createBookingDetail(
                "Booking Date",
                formatBookingDate(order.date)
            ),

            createBookingDetail(
                "Arrival Time",
                formatBookingTime(order.time)
            ),

            createBookingDetail(
                "Food Items",
                order.totalQuantity
            ),

            createBookingDetail(
                "Total Amount",
                `₹${order.totalAmount.toFixed(2)}`
            ),

            createBookingDetail(
                "Payment Status",
                order.payment?.status === "Paid"
                    ? "Paid — " + order.payment.method
                    : "Pending"
            ),

            createBookingDetail(
                "Feedback",
                order.feedback
                    ? order.feedback.overallRating.toFixed(1)
                    + " / 5"
                    : "Not Submitted"
            )

        );

        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "secondary-btn";

        button.textContent = "View Order & Receipt";

        button.addEventListener("click", () => {

            const latestOrder = loadDiningOrders().find(
                item => item.orderId === order.orderId
            );

            if (!latestOrder) return;

            renderOrderTicket(latestOrder);

            renderTrackingOrders(latestOrder.orderId);

            document.getElementById("digitalOrderTicket")
                .scrollIntoView({
                    behavior: "smooth"
                });

        });

        card.appendChild(button);

        grid.appendChild(card);

    });

}


// ========== INITIALIZE FINAL MODULES ==========

renderBookedTablesOverview();

renderOrderHistory();

console.log("ROBODINE FINAL MODULES ONLINE");


// ========== RESPONSIVE NAVIGATION ==========

function initializeResponsiveNavigation() {

    const toggle =
        document.getElementById("menuToggle");

    const links =
        document.querySelector(".nav-links");

    if (!toggle || !links) return;

    toggle.addEventListener("click", () => {

        const isOpen =
            links.classList.toggle("open");

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });

    links.querySelectorAll("a")
        .forEach(link => {

            link.addEventListener("click", () => {

                links.querySelectorAll("a")
                    .forEach(item =>
                        item.classList.remove("active")
                    );

                link.classList.add("active");

                links.classList.remove("open");

                toggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

}

initializeResponsiveNavigation();

// ========== COMPLETE DINING EXPERIENCE ==========

function isDiningCompleted(order) {

    return order.status === "Delivered" &&
        order.payment?.status === "Paid" &&
        Boolean(order.feedback);

}


function completeDiningExperience(order) {

    if (!isDiningCompleted(order)) return;

    const ticket =
        document.getElementById("digitalOrderTicket");

    ticket.hidden = true;

    document.getElementById("checkoutMessage")
        .textContent =
        "Thank you for dining with ROBODINE! Your dining experience is completed.";

    renderOrderHistory();

}
