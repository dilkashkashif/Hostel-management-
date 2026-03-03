const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;


app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));


let students = [
    {
        id: 1,
        name: 'John Doe',
        roomNo: '101',
        phone: '1234567890',
        checkIn: '2024-01-15',
        feeStatus: 'Paid'
    },
    {
        id: 2,
        name: 'Jane Smith',
        roomNo: '102',
        phone: '0987654321',
        checkIn: '2024-01-10',
        feeStatus: 'Pending'
    }
];


app.get('/api/students', (req, res) => {
    res.json(students);
});


app.get('/api/students/:id', (req, res) => {
    const student = students.find(s => s.id === parseInt(req.params.id));
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
});

app.post('/api/students', (req, res) => {
    const newStudent = {
        id: students.length + 1,
        name: req.body.name,
        roomNo: req.body.roomNo,
        phone: req.body.phone,
        checkIn: req.body.checkIn,
        feeStatus: req.body.feeStatus || 'Pending'
    };
    students.push(newStudent);
    res.status(201).json(newStudent);
});


app.put('/api/students/:id', (req, res) => {
    const student = students.find(s => s.id === parseInt(req.params.id));
    if (!student) return res.status(404).json({ message: 'Student not found' });
    
    student.name = req.body.name || student.name;
    student.roomNo = req.body.roomNo || student.roomNo;
    student.phone = req.body.phone || student.phone;
    student.checkIn = req.body.checkIn || student.checkIn;
    student.feeStatus = req.body.feeStatus || student.feeStatus;
    
    res.json(student);
});


app.delete('/api/students/:id', (req, res) => {
    const index = students.findIndex(s => s.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ message: 'Student not found' });
    
    students.splice(index, 1);
    res.json({ message: 'Student deleted successfully' });
});


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

