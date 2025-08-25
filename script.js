/* ---------------- USERS DATA ---------------- */
let users = {};   // { username: { password:"", addresses: [] } }
let loggedInUser = null;

/* ---------------- CART DATA ---------------- */
let cart = [];
let total = 0;
let discountApplied = false;
let orders = [];

/* ---------------- CART FUNCTIONS ---------------- */
function addToCart(name, price) {
  let item = cart.find(i => i.name === name);
  if(item){
    item.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  updateCart();
}

function updateCart() {
  let cartItems = document.getElementById("cart-items");
  cartItems.innerHTML = "";
  total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    let li = document.createElement("li");
    li.innerHTML = `
      ${item.name} - $${item.price} x ${item.qty}
      <div>
        <button onclick="changeQty(${index}, -1)">-</button>
        <button onclick="changeQty(${index}, 1)">+</button>
        <button onclick="removeItem(${index})">Remove</button>
      </div>
    `;
    cartItems.appendChild(li);
  });

  document.getElementById("cart-count").innerText = cart.length;
  document.getElementById("cart-total").innerText = total.toFixed(2);

  if(discountApplied){
    applyCoupon(true);
  }

  refreshAddressDropdown(); // 👈 ensure addresses show in cart
}

function changeQty(index, change) {
  cart[index].qty += change;
  if(cart[index].qty <= 0) cart.splice(index, 1);
  updateCart();
}

function removeItem(index){
  cart.splice(index,1);
  updateCart();
}

function toggleCart() {
  let overlay = document.getElementById("cart-overlay");
  overlay.style.display = overlay.style.display === "flex" ? "none" : "flex";
}

/* ---------------- COUPON ---------------- */
function applyCoupon(reapply = false) {
  let coupon = document.getElementById("coupon").value.trim();
  let discountText = document.getElementById("discount-text");
  
  if(coupon === "Gautam@20" || reapply){
    let discount = total * 0.20;
    let newTotal = total - discount;
    discountApplied = true;
    discountText.innerText = `Coupon Applied: -$${discount.toFixed(2)}`;
    document.getElementById("cart-total").innerText = newTotal.toFixed(2);
  } else if(!reapply) {
    discountApplied = false;
    discountText.innerText = "Invalid Coupon!";
  }
}

/* ---------------- CHECKOUT ---------------- */
function checkout(){
  let select = document.getElementById("delivery-select");
  let chosenIndex = select ? select.value : "";

  if(!chosenIndex){
    showMessage("#cart-overlay .cart-container","Please select a delivery address!","error");
    return;
  }
  let deliveryAddr = users[loggedInUser].addresses[chosenIndex];

  if(cart.length === 0){
    showMessage("#cart-overlay .cart-container","Your cart is empty!","error");
    return;
  }

  orders.push({ 
    items: [...cart], 
    total: total, 
    date: new Date().toLocaleString(),
    address: deliveryAddr
  });

  showMessage("#cart-overlay .cart-container","✅ Order placed successfully!","success");

  // clear cart
  cart = [];
  total = 0;
  discountApplied = false;
  document.getElementById("cart-items").innerHTML = "";
  document.getElementById("cart-total").innerText = "0.00";
  document.getElementById("cart-count").innerText = "0";
  document.getElementById("coupon").value = "";
  document.getElementById("discount-text").innerText = "";
  refreshAddressDropdown();
}

/* ---------------- ORDER HISTORY ---------------- */
function openOrders(){
  let overlay = document.getElementById("order-overlay");
  overlay.style.display = "flex";

  if(loggedInUser){
    document.getElementById("login-section").style.display = "none";
    document.getElementById("orders-section").style.display = "block";
    showOrders();
  } else {
    document.getElementById("login-section").style.display = "block";
    document.getElementById("orders-section").style.display = "none";
  }
}

function toggleOrders(){
  let overlay = document.getElementById("order-overlay");
  overlay.style.display = "none";
}

function showOrders(){
  let list = document.getElementById("order-list");
  list.innerHTML = "";

  if(orders.length === 0){
    list.innerHTML = "<li>No orders yet.</li>";
    return;
  }

  orders.forEach(order => {
    let li = document.createElement("li");
    li.innerHTML = `
      <strong>${order.date}</strong><br>
      ${order.items.map(i => `${i.name} x${i.qty}`).join(", ")} <br>
      <em>Total: $${order.total.toFixed(2)}</em><br>
      <small>Delivery: ${order.address}</small>
    `;
    list.appendChild(li);
  });
}

/* ---------------- LOGIN / SIGNUP ---------------- */
function login(){
  let user = document.getElementById("username").value.trim();
  let pass = document.getElementById("password").value.trim();

  if(user && pass){
    if(!users[user]) users[user] = { password: pass, addresses: [] };
    loggedInUser = user;
    document.getElementById("login-section").style.display = "none";
    document.getElementById("orders-section").style.display = "block";
    showOrders();
  }
}

function showSignup(){
  document.getElementById("login-section").style.display = "none";
  document.getElementById("signup-section").style.display = "block";
  document.getElementById("orders-section").style.display = "none";
}

function showLogin(){
  document.getElementById("login-section").style.display = "block";
  document.getElementById("signup-section").style.display = "none";
  document.getElementById("orders-section").style.display = "none";
}

function sendOTP(){
  let mobile = document.getElementById("mobile").value.trim();
  if(mobile.length < 10){
    showMessage("#signup-section","Enter a valid mobile number!","error");
    return;
  }
  document.getElementById("otp-box").style.display = "block";
  showMessage("#signup-section","OTP sent! (Use 123456)","success");
}

function verifyOTP(){
  let otp = document.getElementById("otp").value.trim();
  if(otp === "123456"){
    loggedInUser = document.getElementById("mobile").value.trim();
    if(!users[loggedInUser]) users[loggedInUser] = { password:"", addresses: [] };
    document.getElementById("signup-section").style.display = "none";
    document.getElementById("orders-section").style.display = "block";
    showOrders();
    showMessage("#orders-section","Account created & logged in successfully!","success");
  } else {
    showMessage("#signup-section","Invalid OTP!","error");
  }
}

/* ---------------- ADDRESS ---------------- */
function openAddress(){
  let overlay = document.getElementById("address-overlay");
  overlay.style.display = "flex";

  let current = document.getElementById("current-address");
  if(loggedInUser && users[loggedInUser].addresses.length > 0){
    current.innerText = "Saved Addresses:\n" + users[loggedInUser].addresses.join("\n\n");
  } else {
    current.innerText = "No address added.";
  }
}

function toggleAddress(){
  document.getElementById("address-overlay").style.display = "none";
}

function saveAddress(){
  let name = document.getElementById("addr-name").value.trim();
  let mobile = document.getElementById("addr-mobile").value.trim();
  let pincode = document.getElementById("addr-pincode").value.trim();
  let city = document.getElementById("addr-city").value.trim();
  let state = document.getElementById("addr-state").value.trim();
  let full = document.getElementById("addr-full").value.trim();

  if(!name || !mobile || !pincode || !city || !state || !full){
    showMessage("#address-section","Please fill all fields!","error");
    return;
  }

  let newAddr = `${name}, ${mobile}, ${full}, ${city}, ${state} - ${pincode}`;

  if(loggedInUser){
    users[loggedInUser].addresses.push(newAddr);
    showMessage("#address-section","Address saved successfully!","success");
    document.getElementById("address-form").reset();
    refreshAddressDropdown();
  } else {
    showMessage("#address-section","Login required to save address!","error");
  }
}

function refreshAddressDropdown(){
  let select = document.getElementById("delivery-select");
  if(!select) return;

  select.innerHTML = '<option value="">-- Select Delivery Address --</option>';

  if(loggedInUser && users[loggedInUser] && users[loggedInUser].addresses.length > 0){
    users[loggedInUser].addresses.forEach((addr, i) => {
      let opt = document.createElement("option");
      opt.value = i;
      opt.textContent = addr;
      select.appendChild(opt);
    });
  }
}

async function useCurrentAddress(){
  if(!loggedInUser){
    showMessage("#cart-overlay .cart-container","Login first to save address!","error");
    return;
  }

  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(async (pos) => {
      let lat = pos.coords.latitude;
      let lon = pos.coords.longitude;

      let url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

      try {
        let res = await fetch(url, { headers: { 'User-Agent': 'EcomApp/1.0' } });
        let data = await res.json();
        
        if(data && data.display_name){
          let autoAddr = data.display_name;
          users[loggedInUser].addresses.push(autoAddr);
          refreshAddressDropdown();
          document.getElementById("delivery-select").value = users[loggedInUser].addresses.length-1;
          showMessage("#cart-overlay .cart-container","📍 Current location added!","success");
        }
      } catch (e){
        showMessage("#cart-overlay .cart-container","Location fetch failed.","error");
      }
    }, () => {
      showMessage("#cart-overlay .cart-container","⚠️ Location permission denied!","error");
    });
  } else {
    showMessage("#cart-overlay .cart-container","Geolocation not supported!","error");
  }
}

/* ---------------- MESSAGES ---------------- */
function showMessage(sectionId, text, type="success"){
  let section = document.querySelector(sectionId);
  let msg = section.querySelector(".message");
  if(!msg){
    msg = document.createElement("div");
    msg.classList.add("message");
    section.appendChild(msg);
  }
  msg.innerText = text;
  msg.className = "message " + type;
  msg.style.display = "block";

  setTimeout(() => { msg.style.display = "none"; }, 3000);
}

function openAddress(){
  let overlay = document.getElementById("address-overlay");
  overlay.style.display = "flex";

  // List visible, form hidden
  document.getElementById("saved-addresses").style.display = "block";
  document.getElementById("address-form").style.display = "none";

  refreshSavedAddressList();
}

function showAddressForm(){
  document.getElementById("saved-addresses").style.display = "none";
  document.getElementById("address-form").style.display = "block";
}

function cancelAddressForm(){
  document.getElementById("saved-addresses").style.display = "block";
  document.getElementById("address-form").style.display = "none";
}

function refreshSavedAddressList(){
  let list = document.getElementById("address-list");
  list.innerHTML = "";

  if(loggedInUser && users[loggedInUser].addresses.length > 0){
    users[loggedInUser].addresses.forEach((addr, i) => {
      let li = document.createElement("li");
      li.textContent = addr;
      list.appendChild(li);
    });
  } else {
    list.innerHTML = "<li>No address added.</li>";
  }
}

function saveAddress(){
  let name = document.getElementById("addr-name").value.trim();
  let mobile = document.getElementById("addr-mobile").value.trim();
  let pincode = document.getElementById("addr-pincode").value.trim();
  let city = document.getElementById("addr-city").value.trim();
  let state = document.getElementById("addr-state").value.trim();
  let full = document.getElementById("addr-full").value.trim();

  if(!name || !mobile || !pincode || !city || !state || !full){
    showMessage("#address-section","Please fill all fields!","error");
    return;
  }

  let newAddr = `${name}, ${mobile}, ${full}, ${city}, ${state} - ${pincode}`;

  if(loggedInUser){
    users[loggedInUser].addresses.push(newAddr);

    showMessage("#address-section","✅ Address saved successfully!","success");

    // reset form
    document.getElementById("address-form").reset();

    // 👉 force close form + show list
    document.getElementById("address-form").style.display = "none";
    document.getElementById("saved-addresses").style.display = "block";

    // refresh list + dropdown
    refreshSavedAddressList();
    refreshAddressDropdown();

  } else {
    showMessage("#address-section","⚠️ Login required to save address!","error");
  }
}



function refreshSavedAddressList(){
  let list = document.getElementById("address-list");
  list.innerHTML = "";

  if(loggedInUser && users[loggedInUser].addresses.length > 0){
    users[loggedInUser].addresses.forEach((addr) => {
      let li = document.createElement("li");
      li.textContent = addr;
      list.appendChild(li);
    });
  } else {
    list.innerHTML = "<li>No address added.</li>";
  }
}


function getCurrentLocation(){
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(async (position) => {
      let lat = position.coords.latitude;
      let lon = position.coords.longitude;

      let url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

      try {
        let res = await fetch(url, { headers: { 'User-Agent': 'EcomApp/1.0' } });
        let data = await res.json();

        if(data && data.address){
          document.getElementById("addr-city").value = data.address.city || data.address.town || data.address.village || "";
          document.getElementById("addr-state").value = data.address.state || "";
          document.getElementById("addr-pincode").value = data.address.postcode || "";
          document.getElementById("addr-full").value = data.display_name || "";
          showMessage("#address-section","📍 Location auto-filled!","success");
        } else {
          showMessage("#address-section","Location data not available!","error");
        }
      } catch (err) {
        showMessage("#address-section","Unable to fetch location.","error");
      }
    }, () => {
      showMessage("#address-section","⚠️ Location access denied!","error");
    });
  } else {
    showMessage("#address-section","Geolocation not supported!","error");
  }
}

function saveAddress(){
  let name = document.getElementById("addr-name").value.trim();
  let mobile = document.getElementById("addr-mobile").value.trim();
  let pincode = document.getElementById("addr-pincode").value.trim();
  let city = document.getElementById("addr-city").value.trim();
  let state = document.getElementById("addr-state").value.trim();
  let full = document.getElementById("addr-full").value.trim();

  if(!name || !mobile || !pincode || !city || !state || !full){
    showMessage("#address-section","Please fill all fields!","error");
    return;
  }

  let newAddr = `${name}, ${mobile}, ${full}, ${city}, ${state} - ${pincode}`;

  if(loggedInUser){
    users[loggedInUser].addresses.push(newAddr);
    showMessage("#address-section","Address saved successfully!","success");
    document.getElementById("address-form").reset();
    refreshSavedAddressList();
    refreshAddressDropdown();
  } else {
    showMessage("#address-section","Login required to save address!","error");
  }
}


