const API_URL = 'http://localhost:5001/api/students';

// Elements
const form = document.getElementById('student-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const courseInput = document.getElementById('course');
const allowanceInput = document.getElementById('allowance'); // Corrected reference
const tbody = document.getElementById('students-tbody');
const noStudentsMsg = document.getElementById('no-students');

let isEditing = false;

// Initialize
document.addEventListener('DOMContentLoaded', fetchStudents);
form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', resetForm);

// FETCH ALL STUDENTS
async function fetchStudents() {
    try {
        const response = await fetch(API_URL);
        const students = await response.json();
        renderStudents(students);
        fetchStats(); // Update the Financial Summary too
    } catch (error) {
        console.error('Error fetching students:', error);
    }
}

// FETCH COMPUTED STATS
async function fetchStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const data = await response.json();
        
        document.getElementById('stat-count').innerText = data.studentCount || 0;
        document.getElementById('stat-total').innerText = (data.totalAllowance || 0).toLocaleString();
        document.getElementById('stat-avg').innerText = (data.averageAllowance || 0).toLocaleString(undefined, {minimumFractionDigits: 2});
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
}

// RENDER TABLE
function renderStudents(students) {
    tbody.innerHTML = '';
    if (students.length === 0) {
        noStudentsMsg.classList.remove('hidden');
        return;
    }
    noStudentsMsg.classList.add('hidden');

    students.forEach(student => {
        const monthly = student.allowance || 0;
        const yearly = monthly * 12;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td>₱${monthly.toLocaleString()}</td>
            <td>₱${yearly.toLocaleString()}</td>
            <td>
                <button class="btn-edit" onclick="editStudent('${student._id}')">Edit</button>
                <button class="btn-delete" onclick="deleteStudent('${student._id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// HANDLE FORM SUBMISSION (CREATE/UPDATE)
async function handleSubmit(e) {
    e.preventDefault();

    const studentData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        course: courseInput.value.trim(),
        allowance: Number(allowanceInput.value) // Ensure numeric format
    };

    try {
        const url = isEditing ? `${API_URL}/${studentIdInput.value}` : API_URL;
        const method = isEditing ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });

        if (response.ok) {
            resetForm();
            await fetchStudents(); // Refresh list and stats
        } else {
            const err = await response.json();
            alert(`Server Error: ${err.message}`);
        }
    } catch (error) {
        console.error('Submission Error:', error);
        alert('Failed to connect to the server.');
    }
}

// EDIT STUDENT
async function editStudent(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const student = await response.json();

        studentIdInput.value = student._id;
        nameInput.value = student.name;
        emailInput.value = student.email;
        courseInput.value = student.course;
        allowanceInput.value = student.allowance;

        isEditing = true;
        formTitle.textContent = 'Edit Student';
        submitBtn.textContent = 'Update Student';
        cancelBtn.classList.remove('hidden');
        window.scrollTo(0, 0); // Scroll up to the form
    } catch (error) {
        console.error('Error fetching student details:', error);
    }
}

// DELETE STUDENT
async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
    }
}

function resetForm() {
    form.reset();
    studentIdInput.value = '';
    isEditing = false;
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = 'Add Student';
    cancelBtn.classList.add('hidden');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}