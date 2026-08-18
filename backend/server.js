const express = require("express");
const cors = require("cors");
const fs = require("fs");
const multer = require("multer");
const app = express();
const storage = multer.diskStorage({

    destination: function (req, file, cb) {
        cb(null, "./backend/uploads");
    },

    filename: function (req, file, cb) {

    const extension =
        file.originalname.split(".").pop().toLowerCase();

    let newName;

    if (extension === "pdf") {

        newName = "medical_certificate.pdf";

    } else if (extension === "png") {

        newName = "leave_proof.png";

    } else if (extension === "jpg" || extension === "jpeg") {

        newName = "fever_report.jpg";

    } else {

        newName = file.originalname;

    }

    cb(null, newName);
}

});

const upload = multer({
    storage: storage
});
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    "/uploads",
    express.static("./backend/uploads")
);

// ===============================
// HOME
// ===============================

app.get("/", (req, res) => {
    res.send("Smart Leave Portal Backend is Running");
});


// ===============================
// STUDENT LOGIN
// ===============================

app.post("/student-login", (req, res) => {

    const { registerNumber, password } = req.body || {};

    if (!registerNumber || !password) {
        return res.json({
            success: false,
            message: "Register number and password are required"
        });
    }

    const students = JSON.parse(
        fs.readFileSync("./backend/students.json", "utf8")
    );

    const student = students.find(
        s =>
            s.registerNumber === registerNumber &&
            s.password === password
    );

    if (student) {

        res.json({
            success: true,
            message: "Student login successful",
            student: student
        });

    } else {

        res.json({
            success: false,
            message: "Invalid Register Number or Password"
        });

    }
});


// ===============================
// STAFF LOGIN
// ===============================

app.post("/staff-login", (req, res) => {

    const { staffId, password } = req.body || {};

    if (!staffId || !password) {
        return res.json({
            success: false,
            message: "Staff ID and password are required"
        });
    }

    const staff = JSON.parse(
        fs.readFileSync("./backend/staff.json", "utf8")
    );

    const staffMember = staff.find(
        s =>
            s.staffId === staffId &&
            s.password === password
    );

    if (staffMember) {

        res.json({
            success: true,
            message: "Staff login successful",
            staff: staffMember
        });

    } else {

        res.json({
            success: false,
            message: "Invalid Staff ID or Password"
        });

    }
});

// ===============================
// SUBMIT LEAVE REQUEST
// ===============================

app.post("/submit-leave", upload.single("document"), (req, res) => {

    const {
        studentName,
        registerNumber,
        fromDate,
        toDate,
        leaveType,
        reason
    } = req.body;

    const leaves = JSON.parse(
        fs.readFileSync("./backend/leaves.json", "utf8")
    );

    const newLeave = {
        id: leaves.length + 1,
        studentName: studentName,
        registerNumber: registerNumber,
        fromDate: fromDate,
        toDate: toDate,
        leaveType: leaveType,
        reason: reason,
        status: "Pending",
        notification: "",
        document: req.file ? req.file.filename : "",
        submittedAt: new Date().toISOString()
    };

    leaves.push(newLeave);

    fs.writeFileSync(
        "./backend/leaves.json",
        JSON.stringify(leaves, null, 4)
    );

    res.json({
        success: true,
        message: "Leave Request Submitted Successfully!",
        document: req.file ? req.file.filename : ""
    });

});

// ===============================
// GET STUDENT LEAVE REQUESTS
// ===============================

app.get("/my-leaves/:registerNumber", (req, res) => {

    const registerNumber = req.params.registerNumber;

    const leaves = JSON.parse(
        fs.readFileSync("./backend/leaves.json", "utf8")
    );

    const studentLeaves = leaves.filter(
        leave => leave.registerNumber === registerNumber
    );

    res.json({
        success: true,
        leaves: studentLeaves
    });
});

// ===============================
// GET ALL LEAVE REQUESTS
// ===============================

app.get("/all-leaves", (req, res) => {

    const leaves = JSON.parse(
        fs.readFileSync("./backend/leaves.json", "utf8")
    );

    res.json({
        success: true,
        leaves: leaves
    });

});

// ===============================
// GET STUDENT DETAILS + PAST LEAVES
// ===============================

app.get("/student-details/:registerNumber", (req, res) => {

    const registerNumber =
        req.params.registerNumber;

    // Read students.json
    const students = JSON.parse(
        fs.readFileSync(
            "./backend/students.json",
            "utf8"
        )
    );

    // Find student
    const student = students.find(
        s =>
            s.registerNumber === registerNumber
    );

    if (!student) {

        return res.json({
            success: false,
            message: "Student not found"
        });

    }

    // Read leaves.json
    const leaves = JSON.parse(
        fs.readFileSync(
            "./backend/leaves.json",
            "utf8"
        )
    );

    // Find student's past leaves
    const pastLeaves = leaves.filter(
        leave =>
            leave.registerNumber === registerNumber
    );

    res.json({

        success: true,

        student: {
            name: student.name,
            rollNumber: student.rollNumber || "Not available",
            registerNumber: student.registerNumber,
            email: student.email || "Not available",
            phone: student.phone || "Not available"
        },

        pastLeaves: pastLeaves

    });

});

// ===============================
// UPDATE LEAVE STATUS
// ===============================

app.post("/update-leave/:id", (req, res) => {

    const leaveId = Number(req.params.id);
    const { status } = req.body;

    const leaves = JSON.parse(
        fs.readFileSync("./backend/leaves.json", "utf8")
    );

    const leave = leaves.find(
        item => item.id === leaveId
    );

    if (!leave) {
        return res.json({
            success: false,
            message: "Leave request not found"
        });
    }

    leave.status = status;

    leave.notification =
        `Your leave request has been ${status}.`;

    fs.writeFileSync(
        "./backend/leaves.json",
        JSON.stringify(leaves, null, 4)
    );

    res.json({
        success: true,
        message: `Leave ${status}`
    });

});
const PORT = 3001;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});