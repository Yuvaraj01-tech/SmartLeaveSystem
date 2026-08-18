async function studentLogin(event) {

    event.preventDefault();

    console.log("STUDENT LOGIN FUNCTION CALLED");

    let regNo =
        document.getElementById("regNo").value.trim();

    // rest of your existing code...

    let password =
        document.getElementById("password").value;

    let error =
        document.getElementById("error");

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/student-login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    register_number: regNo,

                    password: password

                })
            }
        );

        const data = await response.json();

        console.log(
            "Student login response:",
            data
        );

        if (data.success) {

            /*
            =================================
            SAVE STUDENT INFORMATION
            =================================
            */

            localStorage.setItem(
                "studentId",
                data.student.id
            );

            localStorage.setItem(
                "studentName",
                data.student.name
            );

            localStorage.setItem(
                "registerNumber",
                data.student.register_number
            );

            localStorage.setItem(
                "studentClassId",
                data.student.class_id
            );


            /*
            =================================
            WELCOME MESSAGE
            =================================
            */

            alert(
                "Welcome " +
                data.student.name +
                "!"
            );


            /*
            =================================
            GO TO STUDENT DASHBOARD
            =================================
            */

            window.location.href =
                "student_dashboard.html";

        } else {

            error.textContent =
                data.message ||
                "Invalid Register Number or Password.";

        }

    } catch (err) {

        console.error(
            "Student login error:",
            err
        );

        error.textContent =
            "Unable to connect to server.";

    }

    return false;
}

async function staffLogin(event) {

    event.preventDefault();

    console.log("STAFF LOGIN FUNCTION CALLED");


    let staffId =
        document.getElementById("staffId").value.trim();


    let password =
        document.getElementById("password").value;


    let error =
        document.getElementById("error");


    try {

        const response = await fetch(
            "http://127.0.0.1:5000/advisor-login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    advisor_id: staffId,

                    password: password

                })
            }
        );


        const data =
            await response.json();


        console.log(
            "Advisor login response:",
            data
        );


        if (data.success) {


            /*
            =====================================
            SAVE ADVISOR DATABASE ID
            =====================================
            */

            localStorage.setItem(
    "advisorDbId",
    data.advisor.id
);

localStorage.setItem(
    "advisorId",
    data.advisor.id
);

localStorage.setItem(
    "advisorLoginId",
    data.advisor.advisor_id
);


            /*
            =====================================
            SAVE ADVISOR NAME
            =====================================
            */

            localStorage.setItem(
                "advisorName",
                data.advisor.advisor_name
            );


            /*
            =====================================
            SAVE ADVISOR LOGIN ID
            =====================================
            */

            localStorage.setItem(
                "advisorLoginId",
                data.advisor.advisor_id
            );


            /*
            =====================================
            CHECK SAVED ID
            =====================================
            */

            console.log(
                "Saved Advisor DB ID:",
                localStorage.getItem(
                    "advisorDbId"
                )
            );


            console.log(
                "Saved Advisor ID:",
                localStorage.getItem(
                    "advisorId"
                )
            );


            /*
            =====================================
            WELCOME MESSAGE
            =====================================
            */

            alert(
                "Welcome " +
                data.advisor.advisor_name +
                "!"
            );


            /*
            =====================================
            GO TO DASHBOARD
            =====================================
            */

            window.location.href =
                "advisor_dashboard.html";


        } else {

            error.textContent =
                data.message ||
                "Invalid Advisor ID or Password.";

        }


    } catch (err) {

        console.error(
            "Advisor login error:",
            err
        );


        error.textContent =
            "Unable to connect to server.";

    }


    return false;

}

function myRequests() {
    alert("No leave requests found.");
}

function notifications() {
    alert("No new notifications.");
}

function logout() {
    window.location.href = "login.html";
}

async function submitLeave(event) {

    // Prevent the form from refreshing the page
    if (event) {
        event.preventDefault();
    }


    // -----------------------------------------
    // GET REGISTER NUMBER
    // -----------------------------------------

    const registerNumber =
        localStorage.getItem("registerNumber");


    const fromDate =
        document.getElementById("fromDate").value;


    const toDate =
        document.getElementById("toDate").value;


    const leaveType =
        document.getElementById("leaveType").value;


    const reason =
        document.getElementById("reason").value;


    const documentFile =
        document.getElementById("document").files[0];


    // -----------------------------------------
    // CHECK LOGIN
    // -----------------------------------------

    if (!registerNumber) {

        alert(
            "Student login information not found. Please login again."
        );

        window.location.href =
            "student_login.html";

        return false;
    }


    // -----------------------------------------
    // CREATE FORM DATA
    // -----------------------------------------

    const formData =
        new FormData();


    formData.append(
        "registerNumber",
        registerNumber
    );


    formData.append(
        "fromDate",
        fromDate
    );


    formData.append(
        "toDate",
        toDate
    );


    formData.append(
        "leaveType",
        leaveType
    );


    formData.append(
        "reason",
        reason
    );


    // -----------------------------------------
    // OPTIONAL DOCUMENT
    // -----------------------------------------

    if (documentFile) {

        formData.append(
            "document",
            documentFile
        );

    }


    // -----------------------------------------
    // SEND TO FLASK
    // -----------------------------------------

    try {

        console.log(
            "Submitting leave request..."
        );


        const response =
            await fetch(
                "http://127.0.0.1:5000/submit-leave",
                {
                    method: "POST",
                    body: formData
                }
            );


        console.log(
            "Server status:",
            response.status
        );


        const data =
            await response.json();


        console.log(
            "Submit leave response:",
            data
        );


        // -----------------------------------------
        // SUCCESS
        // -----------------------------------------

        if (data.success) {

            alert(
                "Leave Request Submitted Successfully!"
            );


            // Go to My Requests after popup
            window.location.href =
                "my_request.html";


        } else {

            alert(
                data.message ||
                "Unable to submit leave request."
            );

        }


    } catch (error) {

        console.error(
            "Submit leave error:",
            error
        );


        alert(
            "Unable to connect to server."
        );

    }


    return false;
}

async function showMyRequests() {

    const details =
        document.getElementById("requestDetails");

    const registerNumber =
        localStorage.getItem("registerNumber");


    // -----------------------------------------
    // CHECK LOGIN
    // -----------------------------------------

    if (!registerNumber) {

        details.innerHTML =
            "Student login information not found.";

        return;
    }


    try {

        const response = await fetch(
            `http://127.0.0.1:5000/my-leaves/${encodeURIComponent(registerNumber)}`
        );


        const data =
            await response.json();


        console.log(
            "My leave requests:",
            data
        );


        // -----------------------------------------
        // ERROR
        // -----------------------------------------

        if (!data.success) {

            details.innerHTML =
                data.message ||
                "Unable to load leave requests.";

            return;
        }


        // -----------------------------------------
        // NO REQUESTS
        // -----------------------------------------

        if (data.leaves.length === 0) {

            details.innerHTML =
                "No leave requests found.";

            return;
        }


        // -----------------------------------------
        // CLEAR OLD MESSAGE
        // -----------------------------------------

        details.innerHTML = "";


        // -----------------------------------------
        // DISPLAY REQUESTS
        // -----------------------------------------

        data.leaves.forEach(leave => {


            let documentHTML = "";


            if (leave.document) {

                documentHTML = `
                    <p>
                        <strong>Document:</strong>

                        <a
                            href="http://127.0.0.1:5000/uploads/${encodeURIComponent(leave.document)}"
                            target="_blank">

                            View Uploaded File

                        </a>

                    </p>
                `;

            } else {

                documentHTML = `
                    <p>
                        <strong>Document:</strong>
                        No document uploaded
                    </p>
                `;

            }


            details.innerHTML += `

                <div class="leave-card">

                    <h3>
                        Leave Request 
                    </h3>

                    <p>
                        <strong>Student Name:</strong>
                        ${leave.student_name}
                    </p>

                    <p>
                        <strong>Register Number:</strong>
                        ${leave.register_number}
                    </p>

                    <p>
                        <strong>From:</strong>
${String(leave.from_date).replace(" 00:00:00 GMT", "")}
                    </p>

                    <p>
                        <strong>To:</strong>
${String(leave.to_date).replace(" 00:00:00 GMT", "")}
                    </p>

                    <p>
                        <strong>Leave Type:</strong>
                        ${leave.leave_type}
                    </p>

                    <p>
                        <strong>Reason:</strong>
                        ${leave.reason}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${leave.status}
                    </p>

                    <p>
                        <strong>Notification:</strong>
                        ${leave.notification || "No notification"}
                    </p>

                    ${documentHTML}

                </div>

                <hr>

            `;

        });


    } catch (error) {

        console.error(
            "My requests error:",
            error
        );

        details.innerHTML =
            "Unable to connect to server.";

    }
}

function showStaffRequests() {

    let request = localStorage.getItem("leaveRequest");

    let details = document.getElementById("staffRequests");

    if (!request) {
        details.innerHTML = "No leave requests found.";
        return;
    }

    let leave = JSON.parse(request);

    details.innerHTML = `
        <p><strong>Student Name:</strong> ${leave.studentName}</p>

        <p><strong>Register Number:</strong> ${leave.registerNumber}</p>

        <p><strong>From:</strong> ${leave.fromDate}</p>

        <p><strong>To:</strong> ${leave.toDate}</p>

        <p><strong>Leave Type:</strong> ${leave.leaveType}</p>

        <p><strong>Reason:</strong> ${leave.reason}</p>

        <p><strong>Status:</strong> ${leave.status}</p>

        <br>

        <button class="btn" onclick="approveLeave()">
            Approve
        </button>

        <button class="btn reject-btn" onclick="rejectLeave()">
            Reject
        </button>
    `;
}

async function approveLeave() {

    let request = localStorage.getItem("leaveRequest");

    if (!request) {
        alert("No leave request found.");
        return;
    }

    let leave = JSON.parse(request);

    const commentInput = document.getElementById(`decisionComment-${leave.id}`);
    const staffComment = commentInput ? commentInput.value.trim() : "";

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/update-leave/${leave.id}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Approved", staffComment: staffComment, rejectionReason: staffComment })
            }
        );

        const data = await response.json();

        if (data.success) {
            leave.status = "Approved";
            leave.staffComment = staffComment || "Approved without additional comment.";
            leave.rejectionReason = "";
            leave.notification = `Your leave request has been approved by the staff. Comment: ${leave.staffComment}`;
            localStorage.setItem("leaveRequest", JSON.stringify(leave));
            alert("Leave request approved successfully!");
            showStaffRequests();
        } else {
            alert(data.message || "Unable to update leave.");
        }

    } catch (err) {
        console.error(err);
        alert("Unable to connect to server.");
    }

}

async function rejectLeave() {

    let request = localStorage.getItem("leaveRequest");

    if (!request) {
        alert("No leave request found.");
        return;
    }

    let leave = JSON.parse(request);

    const commentInput = document.getElementById(`decisionComment-${leave.id}`);
    const staffComment = commentInput ? commentInput.value.trim() : "";

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/update-leave/${leave.id}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Rejected", staffComment: staffComment, rejectionReason: staffComment })
            }
        );

        const data = await response.json();

        if (data.success) {
            leave.status = "Rejected";
            leave.rejectionReason = staffComment || "No reason provided.";
            leave.staffComment = staffComment || "No reason provided.";
            leave.notification = `Your leave request has been rejected by the staff. Comment: ${leave.staffComment}`;
            localStorage.setItem("leaveRequest", JSON.stringify(leave));
            alert("Leave request rejected.");
            showStaffRequests();
        } else {
            alert(data.message || "Unable to update leave.");
        }

    } catch (err) {
        console.error(err);
        alert("Unable to connect to server.");
    }

}

function showNotifications() {

    let request = localStorage.getItem("leaveRequest");

    let details = document.getElementById("notificationDetails");

    if (!request) {
        details.innerHTML = "No notifications found.";
        return;
    }

    let leave = JSON.parse(request);

    if (!leave.notification) {
        details.innerHTML = "No new notifications.";
        return;
    }

    details.innerHTML = `
        <p>${leave.notification}</p>
    `;
}

// ===============================
// LOAD ADVISOR REQUESTS
// ===============================

async function loadAdvisorRequests() {

    const container =
        document.getElementById("advisorRequests");

    const todayCount =
        document.getElementById("todayCount");
        

    try {

        const advisorDbId =
    localStorage.getItem("advisorDbId");

console.log(
    "Logged-in Advisor DB ID:",
    advisorDbId
);


if (!advisorDbId) {

    container.innerHTML = `
        <div class="loading-box">
            Advisor information not found.
            Please login again.
        </div>
    `;

    return;
}


const response = await fetch(
    `http://127.0.0.1:5000/all-leaves?advisor_id=${encodeURIComponent(advisorDbId)}`
);

        const data = await response.json();

        if (!data.success) {

            container.innerHTML =
                `<div class="loading-box">
                    Unable to load leave requests.
                </div>`;

            return;
        }


        /* =========================================
           SORT NEWEST REQUEST FIRST
           ========================================= */

        data.leaves.sort((a, b) => {

            return new Date(b.submittedAt || 0)
                - new Date(a.submittedAt || 0);

        });


        /* =========================================
           TODAY'S REQUEST COUNT
           ========================================= */

        const now = new Date();

        const today = now.toLocaleDateString(
            "en-CA",
            {
                timeZone: "Asia/Kolkata"
            }
        );


        const todaysRequests =
            data.leaves.filter(leave => {

                if (!leave.submittedAt) {
                    return false;
                }

                const leaveDate =
                    new Date(
                        leave.submittedAt
                    ).toLocaleDateString(
                        "en-CA",
                        {
                            timeZone: "Asia/Kolkata"
                        }
                    );

                return leaveDate === today;

            });


        todayCount.textContent =
            todaysRequests.length;


        /* =========================================
           NO REQUESTS
           ========================================= */

        if (data.leaves.length === 0) {

            container.innerHTML =
                `<div class="loading-box">
                    No leave requests found.
                </div>`;

            return;
        }


        container.innerHTML = "";


        /* =========================================
           CREATE REQUEST CARDS
           ========================================= */

        data.leaves.forEach(leave => {

            let statusClass =
                "status-pending";

            if (leave.status === "Approved") {

                statusClass =
                    "status-approved";

            } else if (leave.status === "Rejected") {

                statusClass =
                    "status-rejected";

            }


            let documentHTML = "";


            if (leave.document) {

                documentHTML = `

                    <div class="document-box">

                        📎

                        <a
                            href="http://127.0.0.1:5000/uploads/${encodeURIComponent(leave.document)}"
                            target="_blank">

                            Document attached

                        </a>

                    </div>

                `;

            } else {

                documentHTML = `

                    <div class="document-box no-document">

                        📎 No document attached

                    </div>

                `;

            }


            const submittedDate =
                leave.submittedAt

                    ? new Date(
                        leave.submittedAt
                    ).toLocaleString(
                        "en-IN"
                    )

                    : "Not available";


            container.innerHTML += `

                <div class="request-card">


                    <div class="request-card-top">

                        <h3 class="request-number">

                            Leave Request 

                        </h3>

                        <span
                            class="status-badge ${statusClass}">

                            ${leave.status}

                        </span>

                    </div>

                    
                    <div class="request-info">


                        <div class="request-info-row">

                            <span class="request-info-label">
                                Student
                            </span>

                            <span class="request-info-value">
                                ${leave.studentName}
                            </span>

                        </div>


                        <div class="request-info-row">

                            <span class="request-info-label">
                                Register Number
                            </span>

                            <span class="request-info-value">
                                ${leave.registerNumber}
                            </span>

                        </div>


                        <div class="request-info-row">

                            <span class="request-info-label">
                                Leave Type
                            </span>

                            <span class="request-info-value">
                                ${leave.leaveType}
                            </span>

                        </div>
                        <div class="request-info-row">

    <span class="request-info-label">
        Reason
    </span>

    <span class="request-info-value">
        ${leave.reason || "No reason provided"}
    </span>

</div>

                        <div class="request-info-row">

                            <span class="request-info-label">
                                Leave Period
                            </span>

                            <span class="request-info-value">

                                ${leave.fromDate}
                                →
                                ${leave.toDate}

                            </span>

                        </div>


                        <div class="request-info-row">

                            <span class="request-info-label">
                                Submitted
                            </span>

                            <span class="request-info-value">

                                ${submittedDate}

                            </span>

                        </div>


                    </div>


                    ${documentHTML}


                    <button
                        class="view-student-btn"
                        onclick="viewStudentDetails('${String(leave.registerNumber).replace(/'/g, "\\'")}', ${leave.id})">

                        View Student Details →

                    </button>


                </div>

            `;

        });


    } catch (error) {

        console.error(
            "Advisor dashboard error:",
            error
        );

        container.innerHTML = `

            <div class="loading-box">

                Unable to connect to server.

            </div>

        `;

    }

}

async function viewStudentDetails(
    registerNumber,
    leaveId
) {

    const modal =
        document.getElementById("studentModal");

    const details =
        document.getElementById("studentDetails");


    modal.classList.add("show");


    details.innerHTML = `

        <div class="loading-box">

            Loading student information...

        </div>

    `;


    try {

        const response = await fetch(
    `http://127.0.0.1:5000/student-details/${encodeURIComponent(registerNumber)}`
);


        const data =
            await response.json();


        if (!data.success) {

            details.innerHTML = `

                <div class="loading-box">

                    Student information not found.

                </div>

            `;

            return;

        }


        const student =
            data.student;


        const currentLeave =
            data.pastLeaves.find(
                leave =>
                    Number(leave.id) ===
                    Number(leaveId)
            );


        const pastLeaves =
            data.pastLeaves.filter(
                leave =>
                    Number(leave.id) !==
                    Number(leaveId)
            );


        let historyHTML = "";


        if (pastLeaves.length === 0) {

            historyHTML = `

                <div class="processed-message">

                    No previous leave requests found.

                </div>

            `;

        } else {

            historyHTML = `

                <div class="history-list">

            `;


            pastLeaves
                .sort((a, b) =>
                    Number(b.id) - Number(a.id)
                )
                .forEach(leave => {

                    let statusClass =
                        "status-pending";


                    if (
                        leave.status ===
                        "Approved"
                    ) {

                        statusClass =
                            "status-approved";

                    } else if (
                        leave.status ===
                        "Rejected"
                    ) {

                        statusClass =
                            "status-rejected";

                    }


                    historyHTML += `

                        <div class="history-item">


                            <div class="history-id">

                                #${leave.id}

                            </div>


                            <div class="history-main">

                                <strong>

                                    ${leave.leaveType}

                                </strong>

                                <span>

                                    ${leave.fromDate}
                                    →
                                    ${leave.toDate}

                                    &nbsp; • &nbsp;

                                    ${leave.reason}

                                </span>

                            </div>


                            <span
                                class="status-badge ${statusClass}">

                                ${leave.status}

                            </span>


                        </div>

                    `;

                });


            historyHTML += `

                </div>

            `;

        }


        let currentDocumentHTML =
            "No document uploaded";


        if (currentLeave.document) {

            currentDocumentHTML = `

                <a
                    href="http://127.0.0.1:5000/uploads/${encodeURIComponent(currentLeave.document)}"
                    target="_blank">

                    📎 View Document

                </a>

            `;

        }


        let actionHTML = "";


        if (
            currentLeave.status ===
            "Pending"
        ) {

            actionHTML = `

                <div class="action-section">

                    <div class="comment-box">

                        <label for="decisionComment-${currentLeave.id}">
                            Staff comment (optional)
                        </label>

                        <textarea
                            id="decisionComment-${currentLeave.id}"
                            rows="3"
                            placeholder="Optional: add a note for approval or rejection...">
                        </textarea>

                    </div>

                    <div class="decision-buttons">

                        <button
                            class="approve-btn"
                            onclick="approveLeaveFromDetails(
                                ${currentLeave.id}
                            )">

                            ✓ Approve

                        </button>


                        <button
                            class="reject-btn"
                            onclick="rejectLeaveFromDetails(
                                ${currentLeave.id}
                            )">

                            ✕ Reject

                        </button>

                    </div>

                </div>

            `;

        } else {

            const statusText =
                currentLeave.status ===
                "Approved"

                    ? "This leave request has already been approved."

                    : "This leave request has already been rejected.";

            const undoLabel =
                currentLeave.status ===
                "Approved"

                    ? "Undo approval"

                    : "Undo rejection";

            actionHTML = `

                <div class="action-section">

                    <button
                        class="approve-btn"
                        onclick="undoLeaveDecisionFromDetails(
                            ${currentLeave.id}
                        )">

                        ↩ ${undoLabel}

                    </button>

                    <div class="processed-message">

                        ${statusText}

                    </div>

                </div>

            `;

        }


        details.innerHTML = `

            <h2 class="details-title">

                Student Details

            </h2>


            <p class="details-subtitle">

                Complete information for
                Leave Request 

            </p>


            <!-- STUDENT INFORMATION -->

            <div class="student-info-card">

                <h3>

                    Student Information

                </h3>


                <div class="student-info-grid">


                    <div class="student-field">

                        <span>Name</span>

                        <strong>
                            ${student.name}
                        </strong>

                    </div>


                    <div class="student-field">

                        <span>Roll Number</span>

                        <strong>
                            ${student.rollNumber}
                        </strong>

                    </div>


                    <div class="student-field">

                        <span>Register Number</span>

                        <strong>
                            ${student.registerNumber}
                        </strong>

                    </div>


                    <div class="student-field">

                        <span>Email</span>

                        <strong>
                            ${student.email}
                        </strong>

                    </div>


                    <div class="student-field">

                        <span>Phone</span>

                        <strong>
                            ${student.phone}
                        </strong>

                    </div>


                </div>

            </div>


            <!-- CURRENT REQUEST -->

            <div class="current-leave-card">


                <div class="current-leave-header">

                    <h3>

                        Current Leave Request
                        #${currentLeave.id}

                    </h3>


                    <span
                        class="status-badge ${

                            currentLeave.status ===
                            "Approved"

                                ? "status-approved"

                                : currentLeave.status ===
                                  "Rejected"

                                ? "status-rejected"

                                : "status-pending"

                        }">

                        ${currentLeave.status}

                    </span>

                </div>


                <div class="current-leave-grid">


                    <div class="leave-field">

                        <span>From</span>

                        <strong>
                            ${currentLeave.fromDate}
                        </strong>

                    </div>


                    <div class="leave-field">

                        <span>To</span>

                        <strong>
                            ${currentLeave.toDate}
                        </strong>

                    </div>


                    <div class="leave-field">

                        <span>Leave Type</span>

                        <strong>
                            ${currentLeave.leaveType}
                        </strong>

                    </div>


                    <div class="leave-field">

                        <span>Submitted</span>

                        <strong>

                            ${
                                currentLeave.submittedAt

                                    ? new Date(
                                        currentLeave.submittedAt
                                    ).toLocaleString(
                                        "en-IN"
                                    )

                                    : "Not available"
                            }

                        </strong>

                    </div>


                    <div class="leave-field full-width">

                        <span>Reason</span>

                        <strong>
                            ${currentLeave.reason}
                        </strong>

                    </div>


                    <div class="leave-field full-width">

                        <span>Document</span>

                        <strong>

                            ${currentDocumentHTML}

                        </strong>

                    </div>


                </div>


                ${actionHTML}


            </div>


            <!-- HISTORY -->

            <div class="history-card">

                <h3>

                    Past Leave Requests

                </h3>


                ${historyHTML}

            </div>

        `;


    } catch (error) {

        console.error(
            "Student details error:",
            error
        );


        details.innerHTML = `

            <div class="loading-box">

                Unable to load student details.

            </div>

        `;

    }

}

function closeStudentDetails() {

    const modal =
        document.getElementById(
            "studentModal"
        );

    modal.classList.remove("show");

}


function closeModal(event) {

    if (
        event.target.id ===
        "studentModal"
    ) {

        closeStudentDetails();

    }

}


function logoutAdvisor() {

    window.location.href =
        "login.html";

}
// ==========================================
// APPROVE LEAVE
// ==========================================

window.approveLeave = async function (id) {

    console.log("Approve clicked for ID:", id);

    await updateLeaveStatus(id, "Approved");

};

window.approveLeaveFromDetails = async function (id) {

    console.log("Approve clicked from details modal for ID:", id);

    const commentInput = document.getElementById(`decisionComment-${id}`);
    const staffComment = commentInput ? commentInput.value.trim() : "";

    await updateLeaveStatus(id, "Approved", staffComment);

};


// ==========================================
// REJECT LEAVE
// ==========================================

window.rejectLeave = async function (id) {

    console.log("Reject clicked for ID:", id);

    await updateLeaveStatus(id, "Rejected");

};

window.rejectLeaveFromDetails = async function (id) {

    console.log("Reject clicked from details modal for ID:", id);

    const commentInput = document.getElementById(`decisionComment-${id}`);
    const staffComment = commentInput ? commentInput.value.trim() : "";

    await updateLeaveStatus(id, "Rejected", staffComment);

};

window.undoLeaveDecisionFromDetails = async function (id) {

    console.log("Undo decision clicked for ID:", id);

    await updateLeaveStatus(id, "Pending");

};


// ==========================================
// UPDATE LEAVE STATUS
// ==========================================

async function updateLeaveStatus(id, status, staffComment = "") {

    console.log("Updating leave:", id, status, staffComment);

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/update-leave/${id}`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: status,
                    staffComment: staffComment,
                    rejectionReason: staffComment
                })
            }
        );


        console.log("Server response:", response.status);


        const data = await response.json();


        console.log("Server data:", data);


        if (data.success) {

            alert(
                `Leave request has been ${status}.`
            );


            // Close student details
            if (typeof closeStudentDetails === "function") {

                closeStudentDetails();

            }


            // Reload advisor dashboard
            await loadAdvisorRequests();


        } else {

            alert(
                data.message || "Unable to update leave."
            );

        }


    } catch (error) {

        console.error(
            "UPDATE LEAVE ERROR:",
            error
        );


        alert(
            "Unable to connect to server."
        );

    }

}

// ===============================
// STUDENT NOTIFICATIONS
// ===============================

function loadNotifications() {

    const registerNumber =
        localStorage.getItem("registerNumber");

    const notificationDetails =
        document.getElementById("notificationDetails");

    if (!registerNumber) {

        notificationDetails.innerHTML =
            "<p>Please login again.</p>";

        return;
    }

    fetch(
        `http://127.0.0.1:5000/my-leaves/${encodeURIComponent(registerNumber)}`
    )

        .then(response => response.json())

        .then(data => {

            if (!data.success) {

                notificationDetails.innerHTML =
                    "<p>Unable to load notifications.</p>";

                return;
            }

            const myLeaves = data.leaves;

            if (myLeaves.length === 0) {

                notificationDetails.innerHTML =
                    "<p>No notifications found.</p>";

                return;
            }

            notificationDetails.innerHTML = "";

            myLeaves.forEach(leave => {

                let message = leave.notification;

                if (!message) {

                    message =
                        "Your leave request is still pending.";

                }

                const storedComment =
                    leave.staffComment ||
                    leave.rejectionReason ||
                    (() => {
                        if (leave.notification && leave.notification.includes("Comment:")) {
                            return leave.notification.split("Comment:")[1].trim();
                        }
                        if (leave.notification && leave.notification.includes("Reason:")) {
                            return leave.notification.split("Reason:")[1].trim();
                        }
                        return "";
                    })();

                if (storedComment) {
                    message = `${message} Comment: ${storedComment}`;
                }

                notificationDetails.innerHTML += `

    <div class="notification-card ${leave.status.toLowerCase()}">

        <h3>
            🔔 Leave Request 
        </h3>

        <p>
            <strong>Status:</strong>
            ${leave.status}
        </p>

        <p>
            ${message}
        </p>

    </div>

`;

            });

        })

        .catch(error => {

            console.log(error);

            notificationDetails.innerHTML =
                "<p>Unable to connect to server.</p>";

        });
}

// ==========================================
// LOAD ADVISOR DASHBOARD
// ==========================================

// ==========================================
// LOAD ADVISOR DASHBOARD
// ==========================================

async function loadAdvisorDashboard() {

    // Get logged-in advisor information
    const advisorId =
        localStorage.getItem("advisorId");

    const advisorName =
        localStorage.getItem("advisorName");


    // Check advisor login
    if (!advisorId) {

        alert("Advisor login information not found.");

        window.location.href =
            "staff_login.html";

        return;
    }


    // Show advisor name
    document.getElementById("advisorName")
        .textContent =
        advisorName || "Advisor";


    try {

        // =====================================
        // GET ADVISOR CLASS
        // =====================================

        const response = await fetch(
            `http://127.0.0.1:5000/advisor-class/${advisorId}`
        );


        const data =
            await response.json();


        console.log(
            "Advisor class response:",
            data
        );


        if (!data.success) {

            document.getElementById(
                "advisorClass"
            ).textContent =
                "No class found";

            return;
        }


        // Get class information
        const classData =
            data.class;


        // Display class name
        document.getElementById(
            "advisorClass"
        ).textContent =
            classData.class_name;


        // =====================================
        // LOAD STUDENTS
        // =====================================

        await loadClassStudents(
    classData.id
);

await loadAdvisorRequests();


    } catch (error) {

        console.error(
            "Advisor dashboard error:",
            error
        );


        document.getElementById(
            "advisorClass"
        ).textContent =
            "Unable to load class";

    }

}


// ==========================================
// LOAD CLASS STUDENTS
// ==========================================

async function loadClassStudents(classId) {

    const studentList =
        document.getElementById("studentList");


    try {

        const response = await fetch(
            `http://127.0.0.1:5000/class-students/${classId}`
        );


        const data =
            await response.json();


        console.log(
            "Class students response:",
            data
        );


        if (!data.success) {

            studentList.innerHTML = `
                <div class="loading-box">
                    Unable to load students.
                </div>
            `;

            return;
        }


        const students =
            data.students;


        // =====================================
        // NO STUDENTS
        // =====================================

        if (students.length === 0) {

            studentList.innerHTML = `
                <div class="loading-box">
                    No students found in this class.
                </div>
            `;

            return;
        }


        // =====================================
        // DISPLAY STUDENTS
        // =====================================

        studentList.innerHTML = "";


        students.forEach((student, index) => {

            studentList.innerHTML += `

                <div class="student-card">

                    <div class="student-number">
                        ${index + 1}
                    </div>

                    <div class="student-information">

                        <h3>
                            ${student.name}
                        </h3>

                        <p>
                            <strong>Roll Number:</strong>
                            ${student.roll_number}
                        </p>

                        <p>
                            <strong>Register Number:</strong>
                            ${student.register_number}
                        </p>

                        <p>
                            <strong>Email:</strong>
                            ${student.email}
                        </p>

                        <p>
                            <strong>Phone:</strong>
                            ${student.phone}
                        </p>

                    </div>

                </div>

            `;

        });


    } catch (error) {

        console.error(
            "Load students error:",
            error
        );


        studentList.innerHTML = `
            <div class="loading-box">
                Unable to connect to server.
            </div>
        `;

    }

}