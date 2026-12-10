// Get elements
const form = document.getElementById('userForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const cityInput = document.getElementById('city');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const tableBody = document.getElementById('userTableBody');
const emptyMessage = document.getElementById('emptyMessage');
const messageBox = document.getElementById('message');

// Users array - load from LocalStorage or empty
let users = JSON.parse(localStorage.getItem('users')) || [];

function saveToStorage() {
  localStorage.setItem('users', JSON.stringify(users));
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = type;
  setTimeout(() => { messageBox.textContent = ''; messageBox.className = ''; }, 3000);
}

function clearErrors() {
  document.querySelectorAll('.error').forEach(el => el.textContent = '');
}

// Validation - returns true if all valid
function validate(name, email, age, city) {
  let isValid = true;
  clearErrors();

  if (!name || name.length < 3) {
    document.getElementById('nameError').textContent = 'Name must be at least 3 characters.';
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    document.getElementById('emailError').textContent = 'Enter a valid email.';
    isValid = false;
  } else {
    // Check duplicate email, ignore current user when editing
    const isDuplicate = users.some(user =>
      user.email.toLowerCase() === email.toLowerCase() &&
      user.id !== editIdInput.value
    );
    if (isDuplicate) {
      document.getElementById('emailError').textContent = 'Email already exists.';
      isValid = false;
    }
  }

  const ageNum = Number(age);
  if (!age || !Number.isInteger(ageNum) || ageNum < 18 || ageNum > 60) {
    document.getElementById('ageError').textContent = 'Age must be between 18 and 60.';
    isValid = false;
  }

  if (!city || city.length < 2) {
    document.getElementById('cityError').textContent = 'City must be at least 2 characters.';
    isValid = false;
  }

  return isValid;
}

function resetForm() {
  form.reset();
  editIdInput.value = '';
  submitBtn.textContent = 'Add User';
  cancelBtn.classList.add('hidden');
  clearErrors();
}

// Render table
function renderUsers() {
  tableBody.innerHTML = '';

  if (users.length === 0) {
    emptyMessage.style.display = 'block';
    return;
  }
  emptyMessage.style.display = 'none';

  users.forEach(user => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.age}</td>
      <td>${user.city}</td>
      <td>
        <button class="editBtn" data-id="${user.id}">Edit</button>
        <button class="deleteBtn" data-id="${user.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Form submit - Create or Update
form.addEventListener('submit', function(e) {
  e.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const age = ageInput.value.trim();
  const city = cityInput.value.trim();

  if (!validate(name, email, age, city)) return;

  if (editIdInput.value) {
    // UPDATE
    const userToUpdate = users.find(user => user.id === editIdInput.value);
    userToUpdate.name = name;
    userToUpdate.email = email;
    userToUpdate.age = Number(age);
    userToUpdate.city = city;
    showMessage('User updated successfully!', 'success');
  } else {
    // CREATE
    const newUser = {
      id: 'U' + Date.now(), // unique ID
      name: name,
      email: email,
      age: Number(age),
      city: city
    };
    users.push(newUser);
    showMessage('User added successfully!', 'success');
  }

  saveToStorage();
  renderUsers();
  resetForm();
});

// Edit / Delete using event delegation
tableBody.addEventListener('click', function(e) {
  const id = e.target.getAttribute('data-id');
  if (!id) return;

  if (e.target.classList.contains('editBtn')) {
    const user = users.find(user => user.id === id);
    nameInput.value = user.name;
    emailInput.value = user.email;
    ageInput.value = user.age;
    cityInput.value = user.city;
    editIdInput.value = user.id;
    submitBtn.textContent = 'Update User';
    cancelBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (e.target.classList.contains('deleteBtn')) {
    if (confirm('Are you sure you want to delete this user?')) {
      users = users.filter(user => user.id !== id);
      saveToStorage();
      renderUsers();
      showMessage('User deleted successfully!', 'success');
      // If we were editing this user, cancel edit
      if (editIdInput.value === id) resetForm();
    }
  }
});

cancelBtn.addEventListener('click', resetForm);

// First load
renderUsers();