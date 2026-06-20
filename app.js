import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    doc, 
    setDoc, 
    collection, 
    addDoc,
    deleteDoc,
    updateDoc,
    onSnapshot,
    query, 
    orderBy,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ==========================================================================
// 🌐 FIREBASE INITIALIZATION & CONFIGURATION
// ==========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyA2dE4_lVAt5T0KVgws7jC7oxTxqyd29YE",
  authDomain: "vibemart-27c11.firebaseapp.com",
  projectId: "vibemart-27c11",
  storageBucket: "vibemart-27c11.firebasestorage.app",
  messagingSenderId: "699839908831",
  appId: "1:699839908831:web:f9f731ab90ba5184ab926a",
  measurementId: "G-LBCZW9QP6M"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const ADMIN_EMAIL = "kf7161892@gmail.com";

// Window references context injection taaki baaki scripts access kar sakein
window.firebaseAuthInstance = auth;
window.firestoreDatabaseInstance = db;

// ==========================================================================
// 🛠️ THIRD-PARTY INTEGRATIONS & DOM CLEANUP (ENHANCED INSTANT PURGE)
// ==========================================================================

if (!document.getElementById('fa-v6-core-link')) {
    const link = document.createElement('link');
    link.id = 'fa-v6-core-link';
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css';
    document.head.appendChild(link);
}

function wipeCatalogMatchesText() {
    const targets = document.querySelectorAll('p, div, span, h5, h4, section');
    targets.forEach(el => {
        if(el.textContent.includes("Showing premium parsed curated catalog matches")) {
            el.remove();
        }
    });
}
// Immediate global execution loop to completely remove unwanted DOM texts from screenshots
wipeCatalogMatchesText();
document.addEventListener("DOMContentLoaded", wipeCatalogMatchesText);
setInterval(wipeCatalogMatchesText, 300);

function bruteForceRemoveTopBanner() {
    const allElements = document.querySelectorAll('div, header, section, p, span');
    allElements.forEach(el => {
        if (el.textContent.includes("FREE DELIVERY ON ORDERS OVER") || el.textContent.includes("VIBE20") || el.classList.contains('promo-ticker-bar')) {
            el.remove();
        }
    });
}
bruteForceRemoveTopBanner();
document.addEventListener("DOMContentLoaded", bruteForceRemoveTopBanner);
setInterval(bruteForceRemoveTopBanner, 300);

// ==========================================================================
// ✨ UI COMPONENTS (CUSTOM TOAST SYSTEM)
// ==========================================================================
function showToast(message, type = "info") {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `custom-toast ${type}`;
    
    let iconHtml = '<i class="fa-solid fa-circle-info"></i>';
    if(type === 'success') iconHtml = '<i class="fa-solid fa-circle-check"></i>';
    if(type === 'error') iconHtml = '<i class="fa-solid fa-circle-exclamation"></i>';

    toast.innerHTML = `${iconHtml} <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => { toast.classList.add('show'); }, 50);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { toast.remove(); }, 400);
    }, 3200);
}

document.addEventListener('click', (e) => {
    const wishlistIcon = e.target.closest('.fa-heart') || e.target.closest('[href="wishlist.html"]');
    if (wishlistIcon && !wishlistIcon.classList.contains('card-heart-element') && !wishlistIcon.closest('.card-wishlist-btn')) {
        e.preventDefault();
        window.location.href = "wishlist.html";
    }
});

// ==========================================================================
// 🔐 AUTHENTICATION CONTROL & ACCOUNT REDIRECTION
// ==========================================================================
async function handleUserRedirect(user, nameInput = null) {
    const roleSelect = document.getElementById('signup-role');
    const storeInput = document.getElementById('signup-store-name');
    
    let targetRole = "customer";
    let storeName = "";

    if (roleSelect && !roleSelect.classList.contains('hidden') && !roleSelect.closest('.hidden')) {
        targetRole = roleSelect.value;
        if (targetRole === 'seller' && storeInput) {
            storeName = storeInput.value || "My Vibemart Shop";
        }
    }

    // Checking real-time database to prevent overriding existing profiles
    let existingRole = null;
    try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
            existingRole = docSnap.data().role;
        }
    } catch (err) { console.log("Silent parsing role execution."); }

    // FIXED ROLE FLOW BYPASS GUARD
    const role = (user.email === ADMIN_EMAIL) ? "admin" : (existingRole ? existingRole : targetRole);
    
    const userProfileData = {
        uid: user.uid,
        name: nameInput || user.displayName || "Vibemart User",
        email: user.email,
        role: role,
        updatedAt: new Date()
    };

    if (role === 'seller') {
        userProfileData.storeName = storeName || "Vibemart Registered Shop";
        userProfileData.isApproved = true; 
        
        try {
            await setDoc(doc(db, "sellers", user.uid), {
                uid: user.uid,
                storeName: userProfileData.storeName,
                email: user.email,
                createdAt: new Date()
            }, { merge: true });
        } catch(se) {
            console.error("Sellers node injection bypass:", se);
        }
    }

    try {
        await setDoc(doc(db, "users", user.uid), userProfileData, { merge: true });
    } catch(e) { 
        console.error("Database sync failure:", e); 
    }

    localStorage.setItem('vibemart_login_toast', 'true');
    
    if (role === "admin") {
        window.location.href = "admin.html";
    } else if (role === "seller") {
        window.location.href = "seller.html";
    } else {
        window.location.href = "index.html";
    }
}

const gLogin = document.getElementById('google-login-btn');
const gSignup = document.getElementById('google-signup-btn');
if(gLogin) gLogin.addEventListener('click', (e) => { e.preventDefault(); signInWithPopup(auth, googleProvider).then(res => handleUserRedirect(res.user)).catch(err => showToast(err.message, "error")); });
if(gSignup) gSignup.addEventListener('click', (e) => { e.preventDefault(); signInWithPopup(auth, googleProvider).then(res => handleUserRedirect(res.user)).catch(err => showToast(err.message, "error")); });

const signUpForm = document.getElementById('signUpForm');
if(signUpForm) {
    signUpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        createUserWithEmailAndPassword(auth, email, password).then((res) => handleUserRedirect(res.user, name)).catch((err) => showToast(err.message, "error"));
    });
}

const signInForm = document.getElementById('signInForm');
if(signInForm) {
    signInForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        signInWithEmailAndPassword(auth, email, password).then((res) => handleUserRedirect(res.user)).catch((err) => showToast(err.message, "error"));
    });
}

// ==========================================================================
// 👑 ADMIN MANAGEMENT & INVENTORY LOGIC
// ==========================================================================
const adminTableBody = document.getElementById('admin-products-table');
const stockTableBody = document.getElementById('admin-stock-table');
const totalProductsStat = document.getElementById('stat-total-products');
const lowStockStat = document.getElementById('stat-low-stock');

if (adminTableBody || stockTableBody) {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snapshot) => {
        let totalCount = 0; let lowStockCount = 0;
        if (adminTableBody) adminTableBody.innerHTML = '';
        if (stockTableBody) stockTableBody.innerHTML = '';

        if (snapshot.empty) {
            if(adminTableBody) adminTableBody.innerHTML = `<tr><td colspan="5" class="no-data">No products found.</td></tr>`;
            if(stockTableBody) stockTableBody.innerHTML = `<tr><td colspan="4" class="no-data">No items logged.</td></tr>`;
            if(totalProductsStat) totalProductsStat.innerText = "0";
            if(lowStockStat) lowStockStat.innerText = "0";
            return;
        }

        snapshot.forEach((docSnap) => {
            const prod = docSnap.data(); const id = docSnap.id; totalCount++;
            const currentStock = Number(prod.stockQty) || 0;
            if (currentStock < 10) lowStockCount++;

            let displayTitle = prod.title.split(' [')[0];
            let subBadgeHtml = prod.title.includes(' [') ? `<br><span class="sub-badge">${prod.title.split(' [')[1].replace(']', '').toUpperCase()}</span>` : "";

            if (adminTableBody) {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><img src="${prod.imageUrl || 'https://via.placeholder.com/150'}"></td>
                    <td><strong>${displayTitle}</strong></td>
                    <td><span class="cat-badge">${prod.category.toUpperCase()}</span>${subBadgeHtml}</td>
                    <td>₹${prod.price}</td>
                    <td class="actions-cell">
                        <button class="action-icon edit-btn" id="edit-${id}"><i class="fas fa-edit"></i></button>
                        <button class="action-icon delete-btn" id="del-${id}"><i class="fas fa-trash"></i></button>
                    </td>
                `;
                adminTableBody.appendChild(tr);
                document.getElementById(`edit-${id}`).onclick = () => window.enterEditMode?.({ id, ...prod });
                document.getElementById(`del-${id}`).onclick = async () => { if(confirm("Delete product?")) { await deleteDoc(doc(db, "products", id)); showToast("Product deleted!", "success"); } };
            }

            if (stockTableBody) {
                const trStock = document.createElement('tr');
                trStock.innerHTML = `<td><img src="${prod.imageUrl}"></td><td><strong>${displayTitle}</strong></td><td>${currentStock} units</td><td><span class="stock-indicator ${currentStock < 10 ? 'stock-warning' : 'stock-safe'}">${currentStock < 10 ? 'Low Stock' : 'Healthy'}</span></td>`;
                stockTableBody.appendChild(trStock);
            }
        });
        if(totalProductsStat) totalProductsStat.innerText = totalCount;
        if(lowStockStat) lowStockStat.innerText = lowStockCount;
    });
}

const addProductForm = document.getElementById('addProductForm');
if (addProductForm) {
    addProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const prodId = document.getElementById('prod-id').value;
        let title = document.getElementById('prod-title').value;
        const price = Number(document.getElementById('prod-price').value);
        const category = document.getElementById('prod-category').value;
        const subCategory = document.getElementById('prod-sub-category')?.value || "";
        const stockQty = Number(document.getElementById('prod-stock-qty')?.value || 50);
        const description = document.getElementById('prod-desc').value;
        const imgFile = document.getElementById('prod-image').files[0];

        if (subCategory && !title.toLowerCase().includes(`[${subCategory}]`)) title = `${title} [${subCategory}]`;

        try {
            let imageUrl = "";
            if (imgFile) {
                showToast("Uploading media asset...", "info");
                const formData = new FormData(); formData.append("image", imgFile);
                const res = await fetch("https://api.imgbb.com/1/upload?key=639aa842e060c291cb227393f895ff9e", { method: "POST", body: formData });
                const imgData = await res.json(); if(imgData.success) imageUrl = imgData.data.url;
            }

            const data = { title, price, category, stockQty, description, updatedAt: new Date() };
            if(prodId) {
                if (imageUrl) data.imageUrl = imageUrl;
                await updateDoc(doc(db, "products", prodId), data); showToast("Inventory updated!", "success");
            } else {
                data.imageUrl = imageUrl || 'https://via.placeholder.com/150';
                data.createdAt = new Date(); 
                data.sellerUid = auth.currentUser ? auth.currentUser.uid : "admin"; 
                data.sellerName = auth.currentUser ? (auth.currentUser.displayName || "Vibemart Verified Seller") : "Vibemart Core";
                await addDoc(collection(db, "products"), data); showToast("Product launched live!", "success");
            }
            window.resetAdminForm?.();
        } catch(err) { showToast(err.message, "error"); }
    });
}

const adminOrdersTable = document.getElementById('admin-orders-table');
if (adminOrdersTable) {
    const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    onSnapshot(ordersQuery, (snapshot) => {
        adminOrdersTable.innerHTML = '';
        if (snapshot.empty) { adminOrdersTable.innerHTML = `<tr><td colspan="5" class="no-data">No sales logged.</td></tr>`; return; }

        snapshot.forEach((docSnap) => {
            const order = docSnap.data(); const orderId = docSnap.id; const tr = document.createElement('tr');
            const status = order.status || "pending";
            let itemsSummary = (order.items || []).map(item => `<div>• ${item.title} <span style="color:#718096;">(x${item.quantity || 1})</span></div>`).join('');

            tr.innerHTML = `
                <td><code>#${orderId.slice(0,8).toUpperCase()}</code></td>
                <td><strong>${order.customerName || 'Guest'}</strong><br><small>${order.shippingAddress || 'No Address'}</small></td>
                <td><div style="max-height:60px; overflow-y:auto; font-size:12px;">${itemsSummary}</div></td>
                <td><strong>₹${(order.totalAmount || 0).toLocaleString('en-IN')}</strong></td>
                <td>
                    <span class="status-pill status-${status}">${status.toUpperCase()}</span>
                    <div style="margin-top:6px;">
                        <select class="order-action-select" data-id="${orderId}">
                            <option value="pending" ${status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="shipped" ${status === 'shipped' ? 'selected' : ''}>Shipped</option>
                            <option value="delivered" ${status === 'delivered' ? 'selected' : ''}>Delivered</option>
                        </select>
                    </div>
                </td>
            `;
            adminOrdersTable.appendChild(tr);
        });

        document.querySelectorAll('.order-action-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                try {
                    await updateDoc(doc(db, "orders", e.target.getAttribute('data-id')), { status: e.target.value });
                    showToast("Order status synchronized!", "success");
                } catch(err) { showToast(err.message, "error"); }
            });
        });
    });
}

// ==========================================================================
// 🛒 PRODUCT COMPONENT LAYOUT RENDERING ENGINE (UNIFIED & INTERACTIVE)
// ==========================================================================
const productsContainer = document.getElementById('products-container');
const globalCartCountElement = document.getElementById('global-cart-count');

const productModal = document.getElementById('productModal');
const modalProductImg = document.getElementById('modalProductImg');
const modalProductTitle = document.getElementById('modalProductTitle');
const modalProductPrice = document.getElementById('modalProductPrice');
const modalProductDesc = document.getElementById('modalProductDesc');
const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
const modalBuyNowBtn = document.getElementById('modalBuyNowBtn');
const closeModalBtn = document.getElementById('closeModalBtn');

let activeProductsList = [];

function updateGlobalCartBadge() {
    let cart = JSON.parse(localStorage.getItem('vibemart_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('vibemart_wishlist')) || [];
    
    if(globalCartCountElement) { globalCartCountElement.innerText = cart.length; }
    const cartTargets = [
        document.querySelector('.fa-shopping-cart + span'),
        document.querySelector('[id*="cart"] .badge'),
        document.querySelector('a[href*="cart"] span')
    ];
    cartTargets.forEach(el => { if(el) el.innerText = cart.length; });

    const wishlistTargets = [
        document.querySelector('.fa-heart + span'),
        document.querySelector('[id*="wishlist"] .badge'),
        document.querySelector('a[href*="wishlist"] span'),
        document.querySelector('.nav-controls .fa-heart + span'),
        document.querySelector('.wishlist-nav-btn span')
    ];
    wishlistTargets.forEach(el => { if(el) el.innerText = wishlist.length; });

    // Background push to Firebase Cloud database if user is logged in
    if(auth.currentUser) {
        try {
            setDoc(doc(db, "user_carts", auth.currentUser.uid), { items: cart, lastUpdated: new Date().getTime() }, { merge: true });
            setDoc(doc(db, "user_wishlists", auth.currentUser.uid), { items: wishlist, lastUpdated: new Date().getTime() }, { merge: true });
        } catch(e) { console.log("Cloud backup iteration pass."); }
    }
}

if(closeModalBtn && productModal) {
    closeModalBtn.onclick = () => { productModal.style.display = 'none'; };
    window.addEventListener('click', (e) => { if (e.target === productModal) productModal.style.display = 'none'; });
}

function renderProductsToDOM(productsArray) {
    if(!productsContainer) return;
    productsContainer.innerHTML = "";
    
    if(productsArray.length === 0) {
        productsContainer.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: #888;">No products listed yet!</div>`;
        return;
    }

    let localWishlist = JSON.parse(localStorage.getItem('vibemart_wishlist')) || [];

    productsArray.forEach((item) => {
        const p = item.data; const id = item.id;
        const card = document.createElement('div');
        card.className = "product-card";
        card.setAttribute('data-cat', p.category.toLowerCase());
        
        let cleanTitle = p.title.includes(' [') ? p.title.split(' [')[0] : p.title;
        const isAlreadyWishlisted = localWishlist.some(wishItem => wishItem.id === id);
        const heartClass = isAlreadyWishlisted ? 'fa-solid' : 'fa-regular';
        const activeClass = isAlreadyWishlisted ? 'active' : '';
        
        card.innerHTML = `
            <button class="card-wishlist-btn ${activeClass}" id="wish-heart-${id}" title="Add to Wishlist" type="button">
                <i class="${heartClass} fa-heart card-heart-element"></i>
            </button>
            <img src="${p.imageUrl}" class="product-img" id="img-click-${id}" style="cursor: pointer;">
            <div class="product-info">
                <h3 class="product-title" id="title-click-${id}" style="cursor: pointer;">${cleanTitle}</h3>
                <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
                <div class="card-buttons-group">
                    <button class="cart-btn-secondary" id="add-cart-${id}" type="button">Add to Cart</button>
                    <button class="buy-btn-primary" id="buy-now-${id}" type="button">Buy Now</button>
                </div>
            </div>
        `;
        productsContainer.appendChild(card);

        const heartBtn = document.getElementById(`wish-heart-${id}`);
        if(heartBtn) {
            heartBtn.onclick = (e) => {
                e.preventDefault(); e.stopPropagation(); 
                let wishlist = JSON.parse(localStorage.getItem('vibemart_wishlist')) || [];
                heartBtn.classList.toggle('active');
                const heartIcon = heartBtn.querySelector('.card-heart-element');
                
                if(heartBtn.classList.contains('active')) {
                    if(heartIcon) { heartIcon.classList.remove('fa-regular'); heartIcon.classList.add('fa-solid'); }
                    if (!wishlist.some(w => w.id === id)) {
                        wishlist.push({ id, ...p, title: cleanTitle });
                        localStorage.setItem('vibemart_wishlist', JSON.stringify(wishlist));
                    }
                    showToast("Added to your wishlist! Saved locally. ✨", "success");
                } else {
                    if(heartIcon) { heartIcon.classList.remove('fa-solid'); heartIcon.classList.add('fa-regular'); }
                    wishlist = wishlist.filter(w => w.id !== id);
                    localStorage.setItem('vibemart_wishlist', JSON.stringify(wishlist));
                    showToast("Removed from temporary wishlist.", "info");
                }
                updateGlobalCartBadge();
            };
        }

        const addCartBtn = document.getElementById(`add-cart-${id}`);
        if(addCartBtn) {
            addCartBtn.onclick = (e) => {
                e.preventDefault(); e.stopPropagation(); 
                let cart = JSON.parse(localStorage.getItem('vibemart_cart')) || [];
                cart.push({ id, ...p, title: cleanTitle }); 
                localStorage.setItem('vibemart_cart', JSON.stringify(cart));
                updateGlobalCartBadge(); 
                showToast("Product successfully added to cart!", "success");
            };
        }

        const buyNowBtn = document.getElementById(`buy-now-${id}`);
        if(buyNowBtn) {
            buyNowBtn.onclick = (e) => {
                e.preventDefault(); e.stopPropagation(); 
                let cart = [{ id, ...p, title: cleanTitle }]; 
                localStorage.setItem('vibemart_cart', JSON.stringify(cart)); 
                window.location.href = "checkout.html";
            };
        }

        const openProductDetails = () => {
            if(modalProductImg) modalProductImg.src = p.imageUrl;
            if(modalProductTitle) modalProductTitle.innerText = cleanTitle;
            if(modalProductPrice) modalProductPrice.innerText = `₹${p.price.toLocaleString('en-IN')}`;
            if(modalProductDesc) modalProductDesc.innerText = p.description || "No description available.";
            
            if(modalAddToCartBtn) {
                modalAddToCartBtn.onclick = () => {
                    let cart = JSON.parse(localStorage.getItem('vibemart_cart')) || [];
                    cart.push({ id, ...p, title: cleanTitle }); localStorage.setItem('vibemart_cart', JSON.stringify(cart));
                    updateGlobalCartBadge(); showToast("Product successfully added to cart!", "success");
                };
            }
            if(modalBuyNowBtn) {
                modalBuyNowBtn.onclick = () => {
                    let cart = [{ id, ...p, title: cleanTitle }]; localStorage.setItem('vibemart_cart', JSON.stringify(cart)); window.location.href = "checkout.html";
                };
            }
            if(productModal) productModal.style.display = 'flex';
        };

        const imgEl = document.getElementById(`img-click-${id}`);
        const titleEl = document.getElementById(`title-click-${id}`);
        if(imgEl) imgEl.onclick = openProductDetails;
        if(titleEl) titleEl.onclick = openProductDetails;
    });
}

// ==========================================================================
// 📊 COLLECTION FILTERING & SORTING ARCHITECTURE
// ==========================================================================
if(productsContainer) {
    updateGlobalCartBadge();
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    onSnapshot(q, (snapshot) => {
        activeProductsList = [];
        snapshot.forEach((docSnap) => { activeProductsList.push({ id: docSnap.id, data: docSnap.data() }); });
        wipeCatalogMatchesText();

        const sortDropdown = document.querySelector('.sort-select-wrapper select') || document.getElementById('product-sort-select');
        if (sortDropdown && sortDropdown.value !== 'featured') { triggerArraySortLogic(sortDropdown.value); } 
        else { renderProductsToDOM(activeProductsList); }
    });
}

function triggerArraySortLogic(criteria) {
    let sortedItems = [...activeProductsList];
    if (criteria === 'low-high') { sortedItems.sort((a, b) => Number(a.data.price) - Number(b.data.price)); } 
    else if (criteria === 'high-low') { sortedItems.sort((a, b) => Number(b.data.price) - Number(a.data.price)); } 
    else if (criteria === 'rating') { sortedItems.sort((a, b) => (b.data.rating || 0) - (a.data.rating || 0)); }
    renderProductsToDOM(sortedItems);
}

document.addEventListener('change', (e) => {
    if (e.target && (e.target.id === 'product-sort-select' || e.target.closest('.sort-select-wrapper select'))) {
        triggerArraySortLogic(e.target.value);
    }
});

// ==========================================================================
// 🌐 GLOBAL STATE HANDLER & VIEW ROUTING CONTROL
// ==========================================================================
onAuthStateChanged(auth, async (user) => {
    const dynamicTarget = document.getElementById('dynamic-target');
    const mainLogoutBtn = document.getElementById('logout-btn');
    const adminLogout = document.getElementById('admin-logout-btn');

    if (adminLogout) { adminLogout.onclick = () => signOut(auth).then(() => window.location.href = "login.html"); }
    if (user) {
        updateGlobalCartBadge();
        if (mainLogoutBtn) mainLogoutBtn.classList.remove('hidden');

        let injectedHtml = `<div class="nav-controls">`; 
        const rawName = user.displayName || user.email.split('@')[0];
        const formattedName = rawName.length > 12 ? rawName.substring(0, 10) + '..' : rawName;

        let userRole = "customer";
        
        if (user.email === ADMIN_EMAIL) { 
            userRole = "admin"; 
        } else {
            try {
                const userDoc = await getDoc(doc(db, "users", user.uid));
                if (userDoc.exists()) {
                    userRole = userDoc.data().role || "customer";
                } else {
                    const adminCheck = await getDoc(doc(db, "admins", user.uid));
                    if (adminCheck.exists()) userRole = "admin";
                }
            } catch (e) { console.warn("Fallback role verification executed."); }
        }

        if (userRole === "admin") {
            injectedHtml += `<a href="admin.html" class="nav-btn admin-panel-btn"><i class="fas fa-user-shield"></i> Admin Panel</a>`;
        } else if (userRole === "seller") {
            injectedHtml += `<a href="seller.html" class="nav-btn seller-panel-btn" style="background:#008767; color:white; border-radius:20px; padding:6px 14px;"><i class="fas fa-store"></i> Seller Panel</a>`;
        }
        
        injectedHtml += `<a href="user-deshboard.html" class="nav-btn my-account-btn"><i class="fas fa-user-circle"></i> My Account (${formattedName})</a></div>`;
        if (dynamicTarget) dynamicTarget.innerHTML = injectedHtml;
        
        if (mainLogoutBtn) { 
            mainLogoutBtn.onclick = () => {
                localStorage.removeItem('vibemart_cart');
                localStorage.removeItem('vibemart_wishlist');
                signOut(auth).then(() => window.location.href = "login.html"); 
            };
        }

        if (localStorage.getItem('vibemart_login_toast') === 'true') {
            showToast(`Welcome back, ${rawName}!`, "success");
            localStorage.removeItem('vibemart_login_toast');
        }
    } else {
        updateGlobalCartBadge();
        if (dynamicTarget) { dynamicTarget.innerHTML = `<a href="login.html" class="login-nav-btn"><i class="fas fa-sign-in-alt"></i> Login</a>`; }
        if (mainLogoutBtn) mainLogoutBtn.hidden = true;
    }
});
