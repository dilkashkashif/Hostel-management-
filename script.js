const API_URL = 'http://localhost:3000/api';


const studentsList = document.getElementById('studentsList');
const studentForm = document.getElementById('studentForm');
const searchInput = document.getElementById('searchInput');
const totalStudentsSpan = document.getElementById('totalStudents');
const availableRoomsSpan = document.getElementById('availableRooms');


const modal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const closeBtn = document.querySelector('.close');

let currentStudents = [];


async function fetchStudents() {
    try {
        const response = await fetch(`${API_URL}/students`);
        const students = await response.json();
        currentStudents = students;
        displayStudents(students);
        updateStats(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        showNotification('Error loading students', 'error');
    }
}


function displayStudents(students) {
    studentsList.innerHTML = '';
    
    if (students.length === 0) {
        studentsList.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    <i class="fas fa-user-slash" style="font-size: 3rem; opacity: 0.5;"></i>
                    <p style="margin-top: 10px;">No residents found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><i class="fas fa-user-circle" style="margin-right: 8px;"></i>${student.name}</td>
            <td><i class="fas fa-door-open" style="margin-right: 8px;"></i>${student.roomNo}</td>
            <td><i class="fas fa-phone" style="margin-right: 8px;"></i>${student.phone}</td>
            <td><i class="fas fa-calendar" style="margin-right: 8px;"></i>${student.checkIn}</td>
            <td><span class="status-badge status-${student.feeStatus.toLowerCase()}">${student.feeStatus}</span></td>
            <td>
                <div class="action-btns">
                    <button class="edit-btn" onclick="editStudent(${student.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="deleteStudent(${student.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        studentsList.appendChild(row);
    });
}


function updateStats(students) {
    totalStudentsSpan.textContent = students.length;
    
    
    const occupiedRooms = new Set(students.map(s => s.roomNo)).size;
    const availableRooms = 50 - occupiedRooms;
    availableRoomsSpan.textContent = availableRooms > 0 ? availableRooms : 0;
}


studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const newStudent = {
        name: document.getElementById('name').value,
        roomNo: document.getElementById('roomNo').value,
        phone: document.getElementById('phone').value,
        checkIn: document.getElementById('checkIn').value,
        feeStatus: document.getElementById('feeStatus').value
    };
    
    try {
        const response = await fetch(`${API_URL}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newStudent)
        });
        
        if (response.ok) {
            studentForm.reset();
            
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('checkIn').value = today;
            fetchStudents();
            showNotification('Student added successfully!', 'success');
        }
    } catch (error) {
        console.error('Error adding student:', error);
        showNotification('Error adding student', 'error');
    }
});


async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this resident?')) {
        try {
            const response = await fetch(`${API_URL}/students/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                fetchStudents();
                showNotification('Student deleted successfully!', 'success');
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            showNotification('Error deleting student', 'error');
        }
    }
}


function editStudent(id) {
    const student = currentStudents.find(s => s.id === id);
    if (student) {
        document.getElementById('editId').value = student.id;
        document.getElementById('editName').value = student.name;
        document.getElementById('editRoomNo').value = student.roomNo;
        document.getElementById('editPhone').value = student.phone;
        document.getElementById('editCheckIn').value = student.checkIn;
        document.getElementById('editFeeStatus').value = student.feeStatus;
        
        modal.style.display = 'flex';
    }
}


editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const updatedStudent = {
        name: document.getElementById('editName').value,
        roomNo: document.getElementById('editRoomNo').value,
        phone: document.getElementById('editPhone').value,
        checkIn: document.getElementById('editCheckIn').value,
        feeStatus: document.getElementById('editFeeStatus').value
    };
    
    try {
        const response = await fetch(`${API_URL}/students/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedStudent)
        });
        
        if (response.ok) {
            modal.style.display = 'none';
            fetchStudents();
            showNotification('Student updated successfully!', 'success');
        }
    } catch (error) {
        console.error('Error updating student:', error);
        showNotification('Error updating student', 'error');
    }
});


searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredStudents = currentStudents.filter(student => 
        student.name.toLowerCase().includes(searchTerm) ||
        student.roomNo.toLowerCase().includes(searchTerm) ||
        student.phone.includes(searchTerm)
    );
    displayStudents(filteredStudents);
});


closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});


function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkIn').value = today;
}


function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #48bb78, #38a169)' : 'linear-gradient(135deg, #f56565, #e53e3e)'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1001;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}


const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);


setDefaultDate();
fetchStudents();