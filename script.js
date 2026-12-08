// =================================
// LIFESAVER BLOOD DONOR MANAGEMENT
// =================================

// Get saved donor records
let donors = [];

try {
    donors = JSON.parse(localStorage.getItem("donors")) || [];
} catch (error) {
    donors = [];
}

// Get HTML elements
const form = document.getElementById("donorForm");
const donorList = document.getElementById("donorList");
const searchGroup = document.getElementById("searchGroup");
const searchCity = document.getElementById("searchCity");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEdit");

// Track which donor is being edited
let editingId = null;

// Save donor data
function saveDonors() {
    localStorage.setItem("donors", JSON.stringify(donors));
}

// Dashboard statistics
function updateDashboard() {
    document.getElementById("dashboardTotal").textContent = donors.length;

    const groups = new Set(donors.map(donor => donor.bloodGroup));
    document.getElementById("dashboardGroups").textContent = groups.size;

    const cities = new Set(
        donors.map(donor => donor.city.trim().toLowerCase())
    );
    document.getElementById("dashboardCities").textContent = cities.size;

    const now = new Date();
    const monthlyDonors = donors.filter(donor => {
        const registrationDate = donor.createdAt
            ? new Date(donor.createdAt)
            : new Date(Number(donor.id));

        return !isNaN(registrationDate.getTime()) &&
            registrationDate.getMonth() === now.getMonth() &&
            registrationDate.getFullYear() === now.getFullYear();
    });

    document.getElementById("dashboardMonthly").textContent = monthlyDonors.length;
}

function resetDonorForm() {
    form.reset();
    editingId = null;
    submitButton.textContent = "Register Donor";
    cancelEditButton.hidden = true;
}

// Register or update donor
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const donor = {
        id: editingId !== null ? editingId : Date.now(),
        name: document.getElementById("name").value.trim(),
        age: Number(document.getElementById("age").value),
        gender: document.getElementById("gender").value,
        bloodGroup: document.getElementById("bloodGroup").value,
        phone: document.getElementById("phone").value.trim(),
        city: document.getElementById("city").value.trim(),
        createdAt: editingId !== null
            ? donors.find(d => d.id === editingId).createdAt
            : new Date().toISOString()
    };

    if (donor.age < 18 || donor.age > 65) {
        alert("Age must be between 18 and 65.");
        return;
    }

    const duplicate = donors.some(d =>
        d.phone === donor.phone && d.id !== editingId
    );
    if (duplicate) {
        alert("This phone number is already registered!");
        return;
    }

    if (editingId !== null) {
        donors = donors.map(d => d.id === editingId ? donor : d);
        alert("Donor details updated successfully!");
    } else {
        donors.push(donor);
        alert("Donor registered successfully!");
    }

    saveDonors();
    resetDonorForm();
    displayDonors();
});

function displayDonors() {
    donorList.innerHTML = "";

    const group = searchGroup.value;
    const city = searchCity.value.trim().toLowerCase();

    const filteredDonors = donors.filter(donor => {
        const matchGroup = group === "" || donor.bloodGroup === group;
        const matchCity = city === "" ||
            donor.city.toLowerCase().includes(city);
        return matchGroup && matchCity;
    });

    updateDashboard();
    document.getElementById("totalDonors").textContent =
        "Total Registered Donors: " + donors.length;

    if (filteredDonors.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No donors found.";
        donorList.appendChild(message);
        return;
    }

    filteredDonors.forEach(donor => {
        const card = document.createElement("div");
        card.className = "donor-card";

        const heading = document.createElement("h3");
        heading.textContent = donor.name;

        const badge = document.createElement("span");
        badge.className = "blood-badge";
        badge.textContent = donor.bloodGroup;

        const details = document.createElement("p");
        details.textContent =
            "Age: " + donor.age +
            "\nGender: " + donor.gender +
            "\nCity: " + donor.city +
            "\nPhone: " + donor.phone;
        details.style.whiteSpace = "pre-line";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit Donor";
        editButton.addEventListener("click", function() {
            editDonor(donor.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Donor";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", function() {
            deleteDonor(donor.id);
        });

        card.appendChild(heading);
        card.appendChild(badge);
        card.appendChild(details);
        card.appendChild(editButton);
        card.appendChild(deleteButton);
        donorList.appendChild(card);
    });
}

function editDonor(id) {
    const donor = donors.find(d => d.id === id);
    if (!donor) return;

    editingId = id;

    document.getElementById("name").value = donor.name;
    document.getElementById("age").value = donor.age;
    document.getElementById("gender").value = donor.gender;
    document.getElementById("bloodGroup").value = donor.bloodGroup;
    document.getElementById("phone").value = donor.phone;
    document.getElementById("city").value = donor.city;

    submitButton.textContent = "Update Donor";
    cancelEditButton.hidden = false;
    document.getElementById("register").scrollIntoView({
        behavior: "smooth"
    });
}

cancelEditButton.addEventListener("click", function() {
    resetDonorForm();
});

function deleteDonor(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this donor?"
    );
    if (!confirmDelete) return;

    donors = donors.filter(donor => donor.id !== id);
    if (editingId === id) {
        resetDonorForm();
    }

    saveDonors();
    displayDonors();
}

document.getElementById("searchButton").addEventListener("click", displayDonors);

document.getElementById("clearSearch").addEventListener("click", function() {
    searchGroup.value = "";
    searchCity.value = "";
    displayDonors();
});

displayDonors();
