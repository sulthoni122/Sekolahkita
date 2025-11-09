// Data storage using localStorage
let students = JSON.parse(localStorage.getItem('students')) || [];
let teacherSchedule = JSON.parse(localStorage.getItem('teacherSchedule')) || [];
let classes = JSON.parse(localStorage.getItem('classes')) || [];
let subjects = JSON.parse(localStorage.getItem('subjects')) || [];
let announcements = JSON.parse(localStorage.getItem('announcements')) || [
    { title: 'Welcome to the new school year!', content: 'All students are expected to attend orientation on Monday.' },
    { title: 'Parent-Teacher Meeting', content: 'Scheduled for next Friday at 2 PM. Please confirm attendance.' }
];
let loggedIn = localStorage.getItem('loggedIn') === 'true';

// Login functionality
document.getElementById('login-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    // Simple login check (in real app, use proper authentication)
    if (username === 'teacher' && password === 'password') {
        loggedIn = true;
        localStorage.setItem('loggedIn', 'true');
        alert('Logged in successfully!');
        window.location.href = 'index.html';
    } else {
        alert('Invalid credentials');
    }
});

// Teacher schedule form
document.getElementById('teacher-schedule-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const date = document.getElementById('schedule-date').value;
    if (!date) {
        alert('Please select a date.');
        return;
    }
    if (teacherSchedule.includes(date)) {
        alert('This date is already added.');
        return;
    }
    teacherSchedule.push(date);
    teacherSchedule.sort(); // Sort dates
    localStorage.setItem('teacherSchedule', JSON.stringify(teacherSchedule));
    document.getElementById('teacher-schedule-form').reset();
    renderTeacherSchedule();
    updateDashboard();
    alert('Date added successfully!');
});

// Add student form
document.getElementById('add-student-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('student-name').value.trim();
    const id = document.getElementById('student-id').value.trim();
    const className = document.getElementById('student-class').value;

    // Validation
    if (!name || !id || !className) {
        alert('Please fill in all fields.');
        return;
    }

    // Check for duplicate ID
    if (students.some(student => student.id === id)) {
        alert('Student ID already exists.');
        return;
    }

    const student = { id, name, class: className, grades: [], attendance: [], photo: null };
    students.push(student);
    localStorage.setItem('students', JSON.stringify(students));
    document.getElementById('add-student-form').reset();
    renderStudents();
    alert('Student added successfully!');
});

// Render students table
function renderStudents() {
    const tbody = document.querySelector('#students-table tbody');
    tbody.innerHTML = '';
    students.forEach((student, index) => {
        const avatar = student.photo ? `<img src="${student.photo}" alt="Profile" style="width: 50px; height: 50px; border-radius: 50%;">` : `<div class="student-avatar">${student.name.charAt(0)}</div>`;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><div class="student-profile">${avatar}</div></td>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.class || 'N/A'}</td>
            <td><button onclick="addGrade(${index})" class="btn-secondary">Add Grade</button> ${student.grades.map(g => `${g.subject}: ${g.grade}`).join(', ')}</td>
            <td><button onclick="markAttendance(${index})" class="btn-secondary">Mark</button> ${calculateAttendance(student.attendance)}%<br><small>${getAttendanceSummary(student.attendance)}</small></td>
            <td>
                <button onclick="editStudent(${index})" class="btn-secondary">Edit</button>
                <button onclick="deleteStudent(${index})" class="btn-danger">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    updateDashboard();
    populateClassSelect();
}

// Calculate attendance percentage based on teacher schedule
function calculateAttendance(attendance) {
    if (teacherSchedule.length === 0) return 0;
    // Only count attendance for dates when teacher was present
    const validAttendance = attendance.filter(att => teacherSchedule.includes(att.date));
    const totalDays = validAttendance.length;
    if (totalDays === 0) return 0;
    const presentDays = validAttendance.filter(day => day.present).length;
    return Math.round((presentDays / totalDays) * 100);
}

// Get attendance summary for a student
function getAttendanceSummary(attendance) {
    if (teacherSchedule.length === 0) return 'No teacher schedule set';
    const validAttendance = attendance.filter(att => teacherSchedule.includes(att.date));
    const totalDays = validAttendance.length;
    const presentDays = validAttendance.filter(day => day.present).length;
    const absentDays = totalDays - presentDays;
    return `${presentDays} present, ${absentDays} absent out of ${totalDays} scheduled days`;
}

// Render teacher schedule
function renderTeacherSchedule() {
    const list = document.getElementById('schedule-list');
    if (list) {
        list.innerHTML = '';
        teacherSchedule.forEach((date, index) => {
            const li = document.createElement('li');
            li.innerHTML = `${new Date(date).toLocaleDateString()} <button onclick="removeDate(${index})" class="btn-danger">Remove</button>`;
            list.appendChild(li);
        });
    }
}

// Remove date from schedule
function removeDate(index) {
    if (confirm('Are you sure you want to remove this date?')) {
        teacherSchedule.splice(index, 1);
        localStorage.setItem('teacherSchedule', JSON.stringify(teacherSchedule));
        renderTeacherSchedule();
        updateDashboard();
    }
}

// Clear all dates
function clearAllDates() {
    if (confirm('Are you sure you want to clear all dates?')) {
        teacherSchedule = [];
        localStorage.setItem('teacherSchedule', JSON.stringify(teacherSchedule));
        renderTeacherSchedule();
        updateDashboard();
    }
}

// Grade management functions
document.getElementById('grade-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const className = document.getElementById('grade-class').value;
    const studentId = document.getElementById('grade-student').value;
    const subject = document.getElementById('grade-subject').value;

    if (!className || !studentId || !subject) {
        alert('Please select class, student and subject.');
        return;
    }

    const attendance = parseFloat(document.getElementById('attendance-grade').value) || 0;
    const activity = parseFloat(document.getElementById('activity-grade').value) || 0;
    const cleanliness = parseFloat(document.getElementById('cleanliness-grade').value) || 0;
    const assignment = parseFloat(document.getElementById('assignment-grade').value) || 0;
    const mid = parseFloat(document.getElementById('mid-grade').value) || 0;
    const final = parseFloat(document.getElementById('final-grade').value) || 0;
    const remedial = parseFloat(document.getElementById('remedial-grade').value) || 0;

    // Validate grades
    const grades = [attendance, activity, cleanliness, assignment, mid, final, remedial];
    if (grades.some(g => g < 0 || g > 100)) {
        alert('All grades must be between 0 and 100.');
        return;
    }

    // Calculate average (weighted: attendance 10%, activity 10%, cleanliness 10%, assignment 20%, mid 20%, final 20%, remedial 10%)
    const average = Math.round(
        (attendance * 0.1) + (activity * 0.1) + (cleanliness * 0.1) +
        (assignment * 0.2) + (mid * 0.2) + (final * 0.2) + (remedial * 0.1)
    );

    const gradeData = {
        subject,
        attendance,
        activity,
        cleanliness,
        assignment,
        mid,
        final,
        remedial,
        average
    };

    // Find student and update grades
    const studentIndex = students.findIndex(s => s.id === studentId);
    if (studentIndex === -1) {
        alert('Student not found.');
        return;
    }

    // Check if grade for this subject already exists
    const existingGradeIndex = students[studentIndex].grades.findIndex(g => g.subject === subject && g.hasOwnProperty('attendance'));
    if (existingGradeIndex !== -1) {
        // Update existing grade
        students[studentIndex].grades[existingGradeIndex] = gradeData;
    } else {
        // Add new grade
        students[studentIndex].grades.push(gradeData);
    }

    localStorage.setItem('students', JSON.stringify(students));
    document.getElementById('grade-form').reset();
    document.getElementById('average-grade').textContent = '0';
    renderGradesTable();
    renderStudents();
    updateDashboard();
    alert('Grades saved successfully!');
});

// Populate grade form dropdowns
function populateGradeForm() {
    const classSelect = document.getElementById('grade-class');
    const studentSelect = document.getElementById('grade-student');
    const subjectSelect = document.getElementById('grade-subject');

    if (classSelect) {
        classSelect.innerHTML = '<option value="">Select Class</option>';
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = `${cls.name} (Grade ${cls.grade})`;
            classSelect.appendChild(option);
        });
    }

    if (studentSelect) {
        studentSelect.innerHTML = '<option value="">Select Student</option>';
        // Students will be populated based on selected class
    }

    if (subjectSelect) {
        subjectSelect.innerHTML = '<option value="">Select Subject</option>';
        subjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.name;
            option.textContent = subject.name;
            subjectSelect.appendChild(option);
        });
    }
}

// Update students dropdown based on selected class
function updateStudentsByClass() {
    const classSelect = document.getElementById('grade-class');
    const studentSelect = document.getElementById('grade-student');
    const selectedClass = classSelect.value;

    if (studentSelect && selectedClass) {
        studentSelect.innerHTML = '<option value="">Select Student</option>';
        students.filter(student => student.class === selectedClass).forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.id})`;
            studentSelect.appendChild(option);
        });
    }
}

// Calculate average grade in real-time
function updateAverageGrade() {
    const attendance = parseFloat(document.getElementById('attendance-grade').value) || 0;
    const activity = parseFloat(document.getElementById('activity-grade').value) || 0;
    const cleanliness = parseFloat(document.getElementById('cleanliness-grade').value) || 0;
    const assignment = parseFloat(document.getElementById('assignment-grade').value) || 0;
    const mid = parseFloat(document.getElementById('mid-grade').value) || 0;
    const final = parseFloat(document.getElementById('final-grade').value) || 0;
    const remedial = parseFloat(document.getElementById('remedial-grade').value) || 0;

    const average = Math.round(
        (attendance * 0.1) + (activity * 0.1) + (cleanliness * 0.1) +
        (assignment * 0.2) + (mid * 0.2) + (final * 0.2) + (remedial * 0.1)
    );

    document.getElementById('average-grade').textContent = average;
}

// Render grades table
function renderGradesTable() {
    const tbody = document.querySelector('#grades-table tbody');
    if (tbody) {
        tbody.innerHTML = '';
        students.forEach(student => {
            student.grades.forEach(grade => {
                if (grade.hasOwnProperty('attendance')) { // Only show detailed grades
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${student.name} (${student.id})</td>
                        <td>${grade.subject}</td>
                        <td>${grade.attendance}</td>
                        <td>${grade.activity}</td>
                        <td>${grade.cleanliness}</td>
                        <td>${grade.assignment}</td>
                        <td>${grade.mid}</td>
                        <td>${grade.final}</td>
                        <td>${grade.remedial}</td>
                        <td><strong>${grade.average}</strong></td>
                        <td>
                            <button onclick="editGrade('${student.id}', '${grade.subject}')" class="btn-secondary">Edit</button>
                            <button onclick="deleteGrade('${student.id}', '${grade.subject}')" class="btn-danger">Delete</button>
                        </td>
                    `;
                    tbody.appendChild(row);
                }
            });
        });
    }
}

// Edit grade
function editGrade(studentId, subject) {
    const student = students.find(s => s.id === studentId);
    const grade = student.grades.find(g => g.subject === subject && g.hasOwnProperty('attendance'));

    if (grade) {
        document.getElementById('grade-class').value = student.class;
        updateStudentsByClass();
        document.getElementById('grade-student').value = studentId;
        document.getElementById('grade-subject').value = subject;
        document.getElementById('attendance-grade').value = grade.attendance;
        document.getElementById('activity-grade').value = grade.activity;
        document.getElementById('cleanliness-grade').value = grade.cleanliness;
        document.getElementById('assignment-grade').value = grade.assignment;
        document.getElementById('mid-grade').value = grade.mid;
        document.getElementById('final-grade').value = grade.final;
        document.getElementById('remedial-grade').value = grade.remedial;
        updateAverageGrade();
        // Scroll to the form
        document.getElementById('grade-management').scrollIntoView({ behavior: 'smooth' });
    }
}

// Delete grade
function deleteGrade(studentId, subject) {
    if (confirm('Are you sure you want to delete this grade record?')) {
        const student = students.find(s => s.id === studentId);
        if (student) {
            student.grades = student.grades.filter(g => !(g.subject === subject && g.hasOwnProperty('attendance')));
            localStorage.setItem('students', JSON.stringify(students));
            renderGradesTable();
            renderStudents();
            updateDashboard();
        }
    }
}

// Attendance management functions
document.getElementById('attendance-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const className = document.getElementById('attendance-class').value;
    const studentId = document.getElementById('attendance-student').value;
    const status = document.getElementById('attendance-status').value;

    if (!className || !studentId || !status) {
        alert('Please select class, student and attendance status.');
        return;
    }

    // Check if today is in teacher schedule
    const today = new Date().toISOString().split('T')[0];
    if (!teacherSchedule.includes(today)) {
        alert('Cannot mark attendance. Today is not in the teacher\'s schedule.');
        return;
    }

    const student = students.find(s => s.id === studentId);
    if (!student) {
        alert('Student not found.');
        return;
    }

    // Check if attendance already marked for today
    const existingAttendance = student.attendance.find(a => a.date === today);
    if (existingAttendance) {
        alert('Attendance already marked for today.');
        return;
    }

    // Add attendance record
    student.attendance.push({
        date: today,
        status: status,
        present: status === 'present'
    });

    localStorage.setItem('students', JSON.stringify(students));
    document.getElementById('attendance-form').reset();
    renderAttendanceTable();
    renderStudents();
    updateDashboard();
    alert('Attendance marked successfully!');
});

// Populate attendance form dropdowns
function populateAttendanceForm() {
    const classSelect = document.getElementById('attendance-class');
    const studentSelect = document.getElementById('attendance-student');
    const overviewClassSelect = document.getElementById('overview-class');

    if (classSelect) {
        classSelect.innerHTML = '<option value="">Select Class</option>';
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = `${cls.name} (Grade ${cls.grade})`;
            classSelect.appendChild(option);
        });
    }

    if (studentSelect) {
        studentSelect.innerHTML = '<option value="">Select Student</option>';
        // Students will be populated based on selected class
    }

    if (overviewClassSelect) {
        overviewClassSelect.innerHTML = '<option value="">All Classes</option>';
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = `${cls.name} (Grade ${cls.grade})`;
            overviewClassSelect.appendChild(option);
        });
    }
}

// Update attendance students dropdown based on selected class
function updateAttendanceStudentsByClass() {
    const classSelect = document.getElementById('attendance-class');
    const studentSelect = document.getElementById('attendance-student');
    const selectedClass = classSelect.value;

    if (studentSelect && selectedClass) {
        studentSelect.innerHTML = '<option value="">Select Student</option>';
        students.filter(student => student.class === selectedClass).forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.name} (${student.id})`;
            studentSelect.appendChild(option);
        });
    }
}

// Render attendance table
function renderAttendanceTable() {
    const tbody = document.querySelector('#attendance-table tbody');
    const filterClass = document.getElementById('overview-class')?.value;

    if (tbody) {
        tbody.innerHTML = '';
        students.forEach(student => {
            if (!filterClass || student.class === filterClass) {
                student.attendance.forEach(attendance => {
                    const row = document.createElement('tr');
                    let statusText = '';
                    let statusClass = '';

                    switch(attendance.status) {
                        case 'present':
                            statusText = 'Hadir';
                            statusClass = 'status-present';
                            break;
                        case 'absent':
                            statusText = 'Absent';
                            statusClass = 'status-absent';
                            break;
                        case 'sick':
                            statusText = 'Sakit';
                            statusClass = 'status-sick';
                            break;
                        default:
                            statusText = attendance.present ? 'Hadir' : 'Tidak Hadir';
                            statusClass = attendance.present ? 'status-present' : 'status-absent';
                    }

                    row.innerHTML = `
                        <td>${student.name} (${student.id})</td>
                        <td>${student.class}</td>
                        <td>${attendance.date}</td>
                        <td class="${statusClass}">${statusText}</td>
                        <td><button onclick="deleteAttendance('${student.id}', '${attendance.date}')" class="btn-danger">Delete</button></td>
                    `;
                    tbody.appendChild(row);
                });
            }
        });
    }
}

// Delete attendance record
function deleteAttendance(studentId, date) {
    if (confirm('Are you sure you want to delete this attendance record?')) {
        const student = students.find(s => s.id === studentId);
        if (student) {
            student.attendance = student.attendance.filter(a => a.date !== date);
            localStorage.setItem('students', JSON.stringify(students));
            renderAttendanceTable();
            renderStudents();
            updateDashboard();
        }
    }
}

// Class reports functions
document.getElementById('class-report-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const selectedClass = document.getElementById('report-class').value;
    if (selectedClass) {
        generateClassReport(selectedClass);
    }
});

// Populate class report dropdown
function populateClassReportForm() {
    const classSelect = document.getElementById('report-class');
    if (classSelect) {
        classSelect.innerHTML = '<option value="">Select Class</option>';
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = `${cls.name} (Grade ${cls.grade})`;
            classSelect.appendChild(option);
        });
    }
}

// Generate class report
function generateClassReport(className) {
    const classStudents = students.filter(student => student.class === className);
    const reportSection = document.getElementById('class-report');
    const reportClassName = document.getElementById('report-class-name');
    const studentsReports = document.getElementById('students-reports');

    if (reportClassName) {
        reportClassName.textContent = className;
    }

    if (studentsReports) {
        studentsReports.innerHTML = '';

        classStudents.forEach(student => {
            const studentCard = document.createElement('div');
            studentCard.className = 'student-report-card';

            // Calculate attendance summary
            const attendanceSummary = getAttendanceSummary(student.attendance);

            // Get grades summary
            const gradesSummary = getGradesSummary(student.grades);

            studentCard.innerHTML = `
                <h3>${student.name} (${student.id})</h3>
                <div class="report-section">
                    <h4>Attendance Summary</h4>
                    <p>Total Days: ${attendanceSummary.total}</p>
                    <p>Hadir: ${attendanceSummary.present} (${attendanceSummary.presentPercentage}%)</p>
                    <p>Absent: ${attendanceSummary.absent} (${attendanceSummary.absentPercentage}%)</p>
                    <p>Sakit: ${attendanceSummary.sick} (${attendanceSummary.sickPercentage}%)</p>
                </div>
                <div class="report-section">
                    <h4>Grades Summary</h4>
                    <div id="grades-summary-${student.id}">
                        ${gradesSummary}
                    </div>
                </div>
                <div class="report-section">
                    <h4>Recent Attendance</h4>
                    <ul>
                        ${student.attendance.slice(-5).reverse().map(att => {
                            let statusText = '';
                            switch(att.status) {
                                case 'present': statusText = 'Hadir'; break;
                                case 'absent': statusText = 'Absent'; break;
                                case 'sick': statusText = 'Sakit'; break;
                                default: statusText = att.present ? 'Hadir' : 'Tidak Hadir';
                            }
                            return `<li>${att.date}: ${statusText}</li>`;
                        }).join('')}
                    </ul>
                </div>
            `;

            studentsReports.appendChild(studentCard);
        });
    }

    if (reportSection) {
        reportSection.style.display = 'block';
    }
}

// Get attendance summary
function getAttendanceSummary(attendance) {
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'present' || a.present).length;
    const absent = attendance.filter(a => a.status === 'absent' || (!a.present && a.status !== 'sick')).length;
    const sick = attendance.filter(a => a.status === 'sick').length;

    return {
        total,
        present,
        absent,
        sick,
        presentPercentage: total > 0 ? Math.round((present / total) * 100) : 0,
        absentPercentage: total > 0 ? Math.round((absent / total) * 100) : 0,
        sickPercentage: total > 0 ? Math.round((sick / total) * 100) : 0
    };
}

// Get grades summary
function getGradesSummary(grades) {
    if (grades.length === 0) {
        return '<p>No grades recorded yet.</p>';
    }

    const subjectGrades = {};

    grades.forEach(grade => {
        if (!subjectGrades[grade.subject]) {
            subjectGrades[grade.subject] = [];
        }
        subjectGrades[grade.subject].push(grade.average || 0);
    });

    let summary = '<ul>';
    for (const [subject, averages] of Object.entries(subjectGrades)) {
        const avg = averages.reduce((sum, val) => sum + val, 0) / averages.length;
        summary += `<li>${subject}: ${avg.toFixed(2)}</li>`;
    }
    summary += '</ul>';

    return summary;
}

// Add grade (old method - kept for compatibility)
function addGrade(index) {
    const subjectsList = subjects.map(sub => sub.name).join(', ');
    const subject = prompt(`Enter subject (${subjectsList}):`);
    if (!subject || !subjects.some(sub => sub.name === subject)) {
        alert('Invalid subject. Please choose from available subjects.');
        return;
    }
    const grade = prompt('Enter grade (0-100):');
    const numericGrade = parseFloat(grade);
    if (isNaN(numericGrade) || numericGrade < 0 || numericGrade > 100) {
        alert('Invalid grade. Please enter a number between 0 and 100.');
        return;
    }
    students[index].grades.push({ subject, grade: numericGrade });
    localStorage.setItem('students', JSON.stringify(students));
    renderStudents();
    updateDashboard(); // Update dashboard stats after grade change
}

// Mark attendance
function markAttendance(index) {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Check if teacher schedule is set
    if (teacherSchedule.length === 0) {
        alert('Please set teacher attendance dates first in the Schedule page.');
        return;
    }

    // Check if today is in teacher schedule
    if (!teacherSchedule.includes(today)) {
        alert(`Today (${new Date(today).toLocaleDateString()}) is not in the teacher schedule. Cannot mark attendance.`);
        return;
    }

    // Check if attendance for today already exists
    const existingAttendance = students[index].attendance.find(att => att.date === today);
    if (existingAttendance) {
        alert('Attendance for today has already been marked.');
        return;
    }

    const present = confirm(`Was ${students[index].name} present today?`);
    students[index].attendance.push({ date: today, present });
    localStorage.setItem('students', JSON.stringify(students));
    renderStudents();
    updateDashboard(); // Update dashboard stats after attendance change
}

// Delete student
function deleteStudent(index) {
    if (confirm('Are you sure you want to delete this student?')) {
        students.splice(index, 1);
        localStorage.setItem('students', JSON.stringify(students));
        renderStudents();
        updateDashboard(); // Update dashboard stats after student deletion
    }
}

// Update dashboard stats
function updateDashboard() {
    document.getElementById('total-students').textContent = students.length;
    const totalAttendance = students.reduce((sum, student) => sum + calculateAttendance(student.attendance), 0);
    const avgAttendance = students.length > 0 ? Math.round(totalAttendance / students.length) : 0;
    document.getElementById('attendance-rate').textContent = `${avgAttendance}%`;
    document.getElementById('total-classes').textContent = classes.length;
    document.getElementById('total-subjects').textContent = subjects.length;
}

// Populate class select dropdown
function populateClassSelect() {
    const select = document.getElementById('student-class');
    if (select) {
        select.innerHTML = '<option value="">Select Class</option>';
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.name;
            option.textContent = cls.name;
            select.appendChild(option);
        });
    }
}

// Initialize class select on page load
document.addEventListener('DOMContentLoaded', function() {
    populateClassSelect();
});

// Edit student
function editStudent(index) {
    const student = students[index];
    const newName = prompt('Enter new name:', student.name);
    if (newName) {
        students[index].name = newName;
        localStorage.setItem('students', JSON.stringify(students));
        renderStudents();
        updateDashboard(); // Update dashboard stats after student edit
    }
}

// Check login status on page load (except login page)
if (!window.location.href.includes('login.html') && !loggedIn) {
    window.location.href = 'login.html';
}

// Logout function
function logout() {
    loggedIn = false;
    localStorage.removeItem('loggedIn');
    window.location.href = 'login.html';
}

// Backup and Restore Functions
function createBackup(format) {
    const data = {
        students: students,
        classes: classes,
        subjects: subjects,
        announcements: announcements,
        teacherSchedule: teacherSchedule,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };

    let content = '';
    let filename = `school-data-backup-${new Date().toISOString().split('T')[0]}`;
    let mimeType = '';

    switch(format) {
        case 'json':
            content = JSON.stringify(data, null, 2);
            filename += '.json';
            mimeType = 'application/json';
            break;
        case 'csv':
            content = convertToCSV(data);
            filename += '.csv';
            mimeType = 'text/csv';
            break;
        case 'excel':
            // For Excel, we'll create a simplified CSV format that Excel can open
            content = convertToCSV(data);
            filename += '.xlsx';
            mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
            break;
    }

    downloadFile(content, filename, mimeType);
    updateLastBackup();
    alert(`Backup created successfully as ${filename}`);
}

function convertToCSV(data) {
    let csv = 'Type,ID,Name,Class,Details\n';

    // Students
    data.students.forEach(student => {
        csv += `Student,${student.id},"${student.name}",${student.class},"Grades: ${student.grades.length}, Attendance: ${student.attendance.length}"\n`;
    });

    // Classes
    data.classes.forEach(cls => {
        csv += `Class,${cls.name},"${cls.grade}",,"Students: ${cls.studentsCount}"\n`;
    });

    // Subjects
    data.subjects.forEach(subject => {
        csv += `Subject,${subject.name},"${subject.description}",,\n`;
    });

    // Announcements
    data.announcements.forEach(announcement => {
        csv += `Announcement,${announcement.title},"${announcement.content}",${announcement.priority},"Date: ${announcement.date}"\n`;
    });

    return csv;
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function restoreData() {
    const fileInput = document.getElementById('restore-file');
    const file = fileInput.files[0];

    if (!file) {
        alert('Please select a file to restore.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            let data;
            if (file.name.endsWith('.json')) {
                data = JSON.parse(e.target.result);
            } else if (file.name.endsWith('.csv')) {
                data = parseCSV(e.target.result);
            } else {
                alert('Unsupported file format. Please use JSON or CSV files.');
                return;
            }

            // Validate data structure
            if (!confirm('This will overwrite all current data. Are you sure you want to proceed?')) {
                return;
            }

            // Restore data
            if (data.students) students = data.students;
            if (data.classes) classes = data.classes;
            if (data.subjects) subjects = data.subjects;
            if (data.announcements) announcements = data.announcements;
            if (data.teacherSchedule) teacherSchedule = data.teacherSchedule;

            // Save to localStorage
            localStorage.setItem('students', JSON.stringify(students));
            localStorage.setItem('classes', JSON.stringify(classes));
            localStorage.setItem('subjects', JSON.stringify(subjects));
            localStorage.setItem('announcements', JSON.stringify(announcements));
            localStorage.setItem('teacherSchedule', JSON.stringify(teacherSchedule));

            // Refresh all displays
            renderStudents();
            renderClasses();
            renderSubjects();
            renderAnnouncements();
            renderTeacherSchedule();
            updateDashboard();

            alert('Data restored successfully!');
            fileInput.value = '';
            document.getElementById('selected-file').textContent = 'No file selected';
            document.getElementById('restore-btn').disabled = true;

        } catch (error) {
            alert('Error restoring data: ' + error.message);
        }
    };
    reader.readAsText(file);
}

function parseCSV(csvText) {
    // Simple CSV parser for our backup format
    const lines = csvText.split('\n');
    const data = {
        students: [],
        classes: [],
        subjects: [],
        announcements: []
    };

    lines.forEach(line => {
        if (line.trim() === '' || line.startsWith('Type,')) return;

        const [type, id, name, className, details] = line.split(',');

        switch(type) {
            case 'Student':
                data.students.push({
                    id: id,
                    name: name.replace(/"/g, ''),
                    class: className,
                    grades: [],
                    attendance: []
                });
                break;
            case 'Class':
                data.classes.push({
                    name: id,
                    grade: name.replace(/"/g, ''),
                    studentsCount: parseInt(details.split(': ')[1]) || 0
                });
                break;
            case 'Subject':
                data.subjects.push({
                    name: id,
                    description: name.replace(/"/g, '')
                });
                break;
            case 'Announcement':
                data.announcements.push({
                    title: id,
                    content: name.replace(/"/g, ''),
                    priority: className,
                    date: details.split(': ')[1] || new Date().toISOString().split('T')[0]
                });
                break;
        }
    });

    return data;
}

function toggleAutoBackup() {
    const enabled = document.getElementById('auto-backup-enabled').checked;
    localStorage.setItem('autoBackupEnabled', enabled);

    if (enabled) {
        // Set up daily backup (in a real app, this would use a service worker or server-side scheduling)
        localStorage.setItem('nextBackupTime', Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
        alert('Auto backup enabled. Backups will be created daily.');
    } else {
        localStorage.removeItem('nextBackupTime');
        alert('Auto backup disabled.');
    }
}

function updateLastBackup() {
    const now = new Date().toLocaleString();
    localStorage.setItem('lastBackup', now);
    const lastBackupEl = document.getElementById('last-backup');
    if (lastBackupEl) {
        lastBackupEl.textContent = `Last backup: ${now}`;
    }
}

function checkAutoBackup() {
    const enabled = localStorage.getItem('autoBackupEnabled') === 'true';
    const nextBackup = localStorage.getItem('nextBackupTime');

    if (enabled && nextBackup && Date.now() > parseInt(nextBackup)) {
        createBackup('json');
        localStorage.setItem('nextBackupTime', Date.now() + 24 * 60 * 60 * 1000);
    }
}

// Initialize
if (document.getElementById('students-table')) {
    renderStudents();
}
if (document.getElementById('schedule-list')) {
    renderTeacherSchedule();
}
if (document.getElementById('subjects-table')) {
    renderSubjects();
}
if (document.getElementById('classes-table')) {
    renderClasses();
}
if (document.getElementById('announcements-container') || document.getElementById('dashboard-announcements')) {
    renderAnnouncements();
}
if (document.getElementById('grades-table')) {
    renderGradesTable();
    populateGradeForm();
}
if (document.getElementById('attendance-table')) {
    renderAttendanceTable();
    populateAttendanceForm();
}
if (document.getElementById('class-report-form')) {
    populateClassReportForm();
}
if (document.getElementById('dashboard')) {
    updateDashboard();
}
if (document.getElementById('backup-section')) {
    // Initialize backup page
    const autoBackupEnabled = localStorage.getItem('autoBackupEnabled') === 'true';
    document.getElementById('auto-backup-enabled').checked = autoBackupEnabled;

    const lastBackup = localStorage.getItem('lastBackup') || 'Never';
    document.getElementById('last-backup').textContent = `Last backup: ${lastBackup}`;

    // File input handler
    document.getElementById('restore-file').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('selected-file').textContent = file.name;
            document.getElementById('restore-btn').disabled = false;
        } else {
            document.getElementById('selected-file').textContent = 'No file selected';
            document.getElementById('restore-btn').disabled = true;
        }
    });

    // Check for auto backup on page load
    checkAutoBackup();
}

// Add event listeners for real-time average calculation
document.getElementById('attendance-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('activity-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('cleanliness-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('assignment-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('mid-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('final-grade')?.addEventListener('input', updateAverageGrade);
document.getElementById('remedial-grade')?.addEventListener('input', updateAverageGrade);

// Add event listener for class selection to update students
document.getElementById('grade-class')?.addEventListener('change', updateStudentsByClass);
document.getElementById('attendance-class')?.addEventListener('change', updateAttendanceStudentsByClass);
document.getElementById('overview-class')?.addEventListener('change', renderAttendanceTable);

// Add subject form
document.getElementById('add-subject-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('subject-name').value.trim();
    const description = document.getElementById('subject-description').value.trim();

    if (!name) {
        alert('Please enter subject name.');
        return;
    }

    // Check for duplicate subject name
    if (subjects.some(sub => sub.name === name)) {
        alert('Subject name already exists.');
        return;
    }

    const newSubject = { name, description };
    subjects.push(newSubject);
    localStorage.setItem('subjects', JSON.stringify(subjects));
    document.getElementById('add-subject-form').reset();
    renderSubjects();
    alert('Subject added successfully!');
});

// Render subjects table
function renderSubjects() {
    const tbody = document.querySelector('#subjects-table tbody');
    if (tbody) {
        tbody.innerHTML = '';
        subjects.forEach((sub, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${sub.name}</td>
                <td>${sub.description || 'No description'}</td>
                <td>
                    <button onclick="editSubject(${index})" class="btn-secondary">Edit</button>
                    <button onclick="deleteSubject(${index})" class="btn-danger">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
}

// Edit subject
function editSubject(index) {
    const sub = subjects[index];
    const newName = prompt('Enter new subject name:', sub.name);
    const newDescription = prompt('Enter new description:', sub.description);

    if (newName) {
        subjects[index] = { name: newName, description: newDescription || '' };
        localStorage.setItem('subjects', JSON.stringify(subjects));
        renderSubjects();
    }
}

// Delete subject
function deleteSubject(index) {
    if (confirm('Are you sure you want to delete this subject?')) {
        subjects.splice(index, 1);
        localStorage.setItem('subjects', JSON.stringify(subjects));
        renderSubjects();
    }
}

// Add announcement form
document.getElementById('add-announcement-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const title = document.getElementById('announcement-title').value.trim();
    const content = document.getElementById('announcement-content').value.trim();
    const priority = document.getElementById('announcement-priority').value;

    if (!title || !content) {
        alert('Please fill in title and content.');
        return;
    }

    const newAnnouncement = {
        title,
        content,
        priority,
        date: new Date().toLocaleDateString()
    };
    announcements.push(newAnnouncement);
    localStorage.setItem('announcements', JSON.stringify(announcements));
    document.getElementById('add-announcement-form').reset();
    renderAnnouncements();
    alert('Announcement added successfully!');
});

// Render announcements
function renderAnnouncements() {
    const container = document.getElementById('announcements-container');
    if (container) {
        container.innerHTML = '';
        announcements.slice(-5).reverse().forEach(ann => {
            const card = document.createElement('div');
            card.className = `announcement-card ${ann.priority}`;
            card.innerHTML = `
                <h3>${ann.title}</h3>
                <p>${ann.content}</p>
                <small>Posted on ${ann.date}</small>
            `;
            container.appendChild(card);
        });
    }

    // Also render in dashboard
    const dashboardAnnouncements = document.getElementById('dashboard-announcements');
    if (dashboardAnnouncements) {
        dashboardAnnouncements.innerHTML = '';
        announcements.slice(-3).reverse().forEach(ann => {
            const item = document.createElement('div');
            item.className = 'announcement-item';
            item.innerHTML = `<strong>${ann.title}</strong><br><small>${ann.date}</small>`;
            dashboardAnnouncements.appendChild(item);
        });
    }
}

// Add class form
document.getElementById('add-class-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('class-name').value.trim();
    const grade = document.getElementById('class-grade').value.trim();

    if (!name || !grade) {
        alert('Please fill in all fields.');
        return;
    }

    // Check for duplicate class name
    if (classes.some(cls => cls.name === name)) {
        alert('Class name already exists.');
        return;
    }

    const newClass = { name, grade, studentsCount: 0 };
    classes.push(newClass);
    localStorage.setItem('classes', JSON.stringify(classes));
    document.getElementById('add-class-form').reset();
    renderClasses();
    populateClassSelect(); // Update class select dropdown after adding new class
    alert('Class added successfully!');
});

// Render classes table
function renderClasses() {
    const tbody = document.querySelector('#classes-table tbody');
    if (tbody) {
        tbody.innerHTML = '';
        classes.forEach((cls, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${cls.name}</td>
                <td>${cls.grade}</td>
                <td>${cls.studentsCount}</td>
                <td>
                    <button onclick="editClass(${index})" class="btn-secondary">Edit</button>
                    <button onclick="deleteClass(${index})" class="btn-danger">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
}

// Edit class
function editClass(index) {
    const cls = classes[index];
    const newName = prompt('Enter new class name:', cls.name);
    const newGrade = prompt('Enter new grade level:', cls.grade);

    if (newName && newGrade) {
        classes[index] = { ...cls, name: newName, grade: newGrade };
        localStorage.setItem('classes', JSON.stringify(classes));
        renderClasses();
        populateClassSelect(); // Update class select dropdown after editing class
    }
}

// Delete class
function deleteClass(index) {
    if (confirm('Are you sure you want to delete this class?')) {
        classes.splice(index, 1);
        localStorage.setItem('classes', JSON.stringify(classes));
        renderClasses();
        populateClassSelect(); // Update class select dropdown after deleting class
    }
}

// Add some default classes and subjects for demo
if (classes.length === 0) {
    classes.push({ name: 'Class 1A', grade: '1st Grade', studentsCount: 0 }, { name: 'Class 1B', grade: '1st Grade', studentsCount: 0 }, { name: 'Class 2A', grade: '2nd Grade', studentsCount: 0 });
    localStorage.setItem('classes', JSON.stringify(classes));
}
if (subjects.length === 0) {
    subjects.push({ name: 'Mathematics', description: 'Basic math concepts' }, { name: 'Science', description: 'Natural sciences' }, { name: 'English', description: 'Language and literature' }, { name: 'History', description: 'Historical events and figures' });
    localStorage.setItem('subjects', JSON.stringify(subjects));
}
