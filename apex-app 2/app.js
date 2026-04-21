import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  addDoc,
  collection,
  getDocs,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===============================
// FIREBASE CONFIG
// ===============================
const firebaseConfig = {
  apiKey: "AIzaSyBWqWbiFWPfgY_vNcGQvvREQXY8HN5uCCA",
  authDomain: "apex-techno-5c380.firebaseapp.com",
  projectId: "apex-techno-5c380",
  storageBucket: "apex-techno-5c380.appspot.com",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ===============================
// AUTO AMOUNT CALCULATION
// ===============================
window.calc = function () {
  let price = document.getElementById("price");
  let qty = document.getElementById("qty");
  let amount = document.getElementById("amount");

  if (price && qty && amount) {
    amount.value = (price.value || 0) * (qty.value || 0);
  }
};

if (document.getElementById("price")) {
  document.getElementById("price").oninput = window.calc;
}
if (document.getElementById("qty")) {
  document.getElementById("qty").oninput = window.calc;
}

// ===============================
// IMAGE UPLOAD (BASE64)
// ===============================
let selectedImage = "";

document.getElementById("photo")?.addEventListener("change", function (e) {
  let file = e.target.files[0];

  if (file) {
    let reader = new FileReader();

    reader.onload = function (evt) {
      selectedImage = evt.target.result;

      let img = document.getElementById("preview");
      if (img) {
        img.src = selectedImage;
        img.style.display = "block";
      }
    };

    reader.readAsDataURL(file);
  }
});

// ===============================
// SAVE ORDER
// ===============================
window.saveOrder = async function () {
  console.log("Save clicked");

  try {
    let docRef = await addDoc(collection(db, "orders"), {
      name: document.getElementById("name")?.value || "",
      mobile: document.getElementById("mobile")?.value || "",
      orderNo: document.getElementById("orderNo")?.value || "",
      advance: document.getElementById("advance")?.value || "",
      price: document.getElementById("price")?.value || "",
      qty: document.getElementById("qty")?.value || "",
      amount: document.getElementById("amount")?.value || "",
      delivery: document.getElementById("delivery")?.value || "",
      status: document.getElementById("status")?.value || "In Progress",
      photo: selectedImage || ""
    });

    let id = docRef.id;

    let link = window.location.origin + "/view.html?id=" + id;

    let phone = document.getElementById("mobile")?.value || "";

    let msg = `Hello, your order is ready. Check details here: ${link}`;

    // WhatsApp send
    window.open(
      `https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );

    // Reset form
    document.getElementById("name").value = "";
    document.getElementById("mobile").value = "";
    document.getElementById("orderNo").value = "";
    document.getElementById("price").value = "";
    document.getElementById("qty").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("delivery").value = "";
    document.getElementById("advance").value = "";
    document.getElementById("status").value = "In Progress";

    document.getElementById("photo").value = "";
    document.getElementById("preview").style.display = "none";
    selectedImage = "";

  } catch (e) {
    console.log(e);
    alert("Error: " + e.message);
  }
};

// ===============================
// DASHBOARD LOAD
// ===============================
async function loadDashboard() {
  let dash = document.getElementById("dashboard");
  if (!dash) return;

  let keyword = document.getElementById("search")?.value?.toLowerCase() || "";

  let snap = await getDocs(collection(db, "orders"));

  let html = "";

  snap.forEach((docSnap) => {
    let d = docSnap.data();

    if (
      (d.name || "").toLowerCase().includes(keyword) ||
      (d.orderNo || "").toLowerCase().includes(keyword) ||
      (d.status || "").toLowerCase().includes(keyword) ||
      (d.mobile || "").includes(keyword)
    ) {
      html += `
      <div style="border:1px solid #000; margin:10px; padding:10px;">
        <b>${d.name}</b><br>
        Order: ${d.orderNo}<br>

        Status:
        <select onchange="updateStatus('${docSnap.id}', this.value)">
          <option ${d.status == "In Progress" ? "selected" : ""}>In Progress</option>
          <option ${d.status == "Ready" ? "selected" : ""}>Ready</option>
          <option ${d.status == "Delivered" ? "selected" : ""}>Delivered</option>
        </select><br>

        Amount: ₹${d.amount}<br>
        Mobile: ${d.mobile}<br>
      </div>
      `;
    }
  });

  dash.innerHTML = html || "No orders found";
}

// ===============================
// UPDATE STATUS
// ===============================
window.updateStatus = async function (id, status) {
  await updateDoc(doc(db, "orders", id), {
    status: status
  });

  loadDashboard();
};

// ===============================
// CUSTOMER PAGE
// ===============================
async function loadCustomer() {
  const dataDiv = document.getElementById("data");
  if (!dataDiv) return;

  let id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    dataDiv.innerHTML = "No ID found";
    return;
  }

  let snap = await getDocs(collection(db, "orders"));

  let found = false;

  snap.forEach((docSnap) => {
    let d = docSnap.data();

    if (docSnap.id === id) {
      found = true;

      dataDiv.innerHTML = `
        <div style="padding:15px;border:1px solid #000;">
          <h2>${d.name}</h2>
          <p><b>Order No:</b> ${d.orderNo}</p>
          <p><b>Status:</b> ${d.status}</p>
          <p><b>Total:</b> ₹${d.amount}</p>
          <p><b>Advance:</b> ₹${d.advance || 0}</p>

          <hr>

          ${d.photo ? `<img src="${d.photo}" width="200">` : ""}
        </div>
      `;
    }
  });

  if (!found) {
    dataDiv.innerHTML = "No data found";
  }
}

// ===============================
// RUN
// ===============================
loadDashboard();
loadCustomer();