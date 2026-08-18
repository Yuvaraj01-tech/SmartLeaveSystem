from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import pandas as pd
from database import get_db_connection

app = Flask(__name__)

CORS(app)
@app.route("/uploads/<path:filename>")
def uploaded_file(filename):

    return send_from_directory(
        "uploads",
        filename
    )

@app.route("/")
def home():
    return "Smart Leave Portal Flask Backend is Running"


@app.route("/test-db")
def test_db():

    try:
        connection = get_db_connection()

        if connection.is_connected():
            connection.close()
            return "MySQL Database Connected Successfully!"

    except Exception as e:
        return f"MySQL Connection Failed: {e}"
@app.route("/test-students")
def test_students():

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("SELECT * FROM students")

        students = cursor.fetchall()

        cursor.close()
        connection.close()

        return students

    except Exception as e:
        return f"Error: {e}"

@app.route("/setup-advisor", methods=["POST"])
def setup_advisor():

    try:
        data = request.json

        print("Received data:", data)

        advisor_name = data.get("advisor_name")
        advisor_id = data.get("advisor_id")
        email = data.get("email")
        phone = data.get("phone")
        password = data.get("password")

        if not advisor_name or not advisor_id or not password:
            return jsonify({
                "error": "Advisor name, advisor ID and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
        INSERT INTO advisors
        (advisor_name, advisor_id, email, phone, password)
        VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            advisor_name,
            advisor_id,
            email,
            phone,
            password
        )

        print("Inserting advisor...")

        cursor.execute(sql, values)

        connection.commit()

        print("Advisor inserted successfully!")

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Advisor created successfully!"
        }), 201

    except Exception as e:

        print("ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500

@app.route("/register-advisor", methods=["POST"])
def register_advisor():

    try:

        advisor_name = request.form.get("advisorName")
        advisor_id = request.form.get("advisorId")
        email = request.form.get("email")
        phone = request.form.get("phone")
        password = request.form.get("password")


        print("Advisor Name:", advisor_name)
        print("Advisor ID:", advisor_id)
        print("Email:", email)
        print("Phone:", phone)


        connection = get_db_connection()
        cursor = connection.cursor()


        sql = """
        INSERT INTO advisors
        (
            advisor_name,
            advisor_id,
            email,
            phone,
            password
        )
        VALUES (%s, %s, %s, %s, %s)
        """


        values = (
            advisor_name,
            advisor_id,
            email,
            phone,
            password
        )


        cursor.execute(
            sql,
            values
        )


        # GET DATABASE ID BEFORE CLOSING CURSOR
        advisor_db_id = cursor.lastrowid


        connection.commit()


        cursor.close()
        connection.close()


        print(
            "Advisor created successfully!"
        )

        print(
            "Advisor DB ID:",
            advisor_db_id
        )

        print(
            "Advisor ID:",
            advisor_id
        )


        return jsonify({

            "success": True,

            "message":
                "Advisor account created successfully",

            "advisor_db_id":
                advisor_db_id,

            "advisor_id":
                advisor_id

        }), 201


    except Exception as e:

        print(
            "ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message":
                str(e)

        }), 500   

@app.route("/create-class", methods=["POST"])
def create_class():

    try:

        data = request.json

        class_name = data.get("class_name")
        academic_year = data.get("academic_year")
        department = data.get("department")
        year = data.get("year")
        section = data.get("section")
        advisor_id = data.get("advisor_id")


        if not class_name or not advisor_id:

            return jsonify({
                "success": False,
                "message":
                    "Class name and advisor are required"
            }), 400


        connection = get_db_connection()
        cursor = connection.cursor()


        sql = """
        INSERT INTO classes
        (
            class_name,
            academic_year,
            department,
            year,
            section,
            advisor_id
        )
        VALUES (%s, %s, %s, %s, %s, %s)
        """


        values = (
            class_name,
            academic_year,
            department,
            year,
            section,
            advisor_id
        )


        cursor.execute(
            sql,
            values
        )


        connection.commit()


        class_id = cursor.lastrowid


        cursor.close()
        connection.close()


        print(
            "Class created successfully!"
        )

        print(
            "Class ID:",
            class_id
        )

        print(
            "Advisor DB ID:",
            advisor_id
        )


        return jsonify({

            "success": True,

            "message":
                "Class created successfully",

            "class_id":
                class_id

        }), 201


    except Exception as e:

        print(
            "ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message":
                str(e)

        }), 500  

@app.route("/add-students", methods=["POST"])
def add_students():

    try:

        data = request.json

        class_id = data.get("class_id")
        students = data.get("students")


        # -----------------------------------------
        # CHECK CLASS ID
        # -----------------------------------------

        if not class_id:

            return jsonify({
                "success": False,
                "message": "Class ID is required"
            }), 400


        # -----------------------------------------
        # CHECK STUDENTS
        # -----------------------------------------

        if not students:

            return jsonify({
                "success": False,
                "message": "No students provided"
            }), 400


        # -----------------------------------------
        # DATABASE CONNECTION
        # -----------------------------------------

        connection = get_db_connection()

        cursor = connection.cursor()


        # -----------------------------------------
        # INSERT EACH STUDENT
        # -----------------------------------------

        for student in students:

            name = student.get("name")

            roll_number = student.get("rollNumber")

            register_number = student.get(
                "registerNumber"
            )

            email = student.get("email")

            phone = student.get("phone")


            # -----------------------------------------
            # VALIDATION
            # -----------------------------------------

            if not name:
                continue

            if not roll_number:
                continue

            if not register_number:
                continue


            # -----------------------------------------
            # PASSWORD
            # -----------------------------------------
            # Student password = Roll Number

            password = roll_number


            # -----------------------------------------
            # INSERT INTO DATABASE
            # -----------------------------------------

            sql = """
            INSERT INTO students
            (
                name,
                roll_number,
                register_number,
                email,
                phone,
                password,
                class_id
            )
            VALUES
            (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s
            )
            """


            values = (
                name,
                roll_number,
                register_number,
                email,
                phone,
                password,
                class_id
            )


            cursor.execute(
                sql,
                values
            )


        # -----------------------------------------
        # SAVE DATABASE CHANGES
        # -----------------------------------------

        connection.commit()


        # -----------------------------------------
        # CLOSE DATABASE
        # -----------------------------------------

        cursor.close()

        connection.close()


        # -----------------------------------------
        # SUCCESS
        # -----------------------------------------

        print(
            len(students),
            "students added successfully!"
        )


        return jsonify({

            "success": True,

            "message":
                f"{len(students)} student(s) added successfully"

        }), 201


    except Exception as e:

        print(
            "STUDENT ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message": str(e)

        }), 500 

@app.route("/class-students/<int:class_id>", methods=["GET"])
def get_class_students(class_id):

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                id,
                name,
                roll_number,
                register_number,
                email,
                phone
            FROM students
            WHERE class_id = %s
            ORDER BY id
            """,
            (class_id,)
        )

        students = cursor.fetchall()

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "students": students
        }), 200

    except Exception as e:

        print(
            "GET STUDENTS ERROR:",
            e
        )

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

@app.route("/upload-students", methods=["POST"])
def upload_students():

    try:

        class_id = request.form.get("class_id")

        manual_students_json = request.form.get(
            "manual_students",
            "[]"
        )

        manual_students = json.loads(
            manual_students_json
        )


        # ---------------------------------
        # CHECK CLASS
        # ---------------------------------

        if not class_id:

            return jsonify({
                "success": False,
                "message": "Class ID is required"
            }), 400


        # ---------------------------------
        # STUDENT LIST
        # ---------------------------------

        students = []


        # Add manual students

        students.extend(
            manual_students
        )


        # ---------------------------------
        # READ CSV / EXCEL
        # ---------------------------------

        if "student_file" in request.files:

            file = request.files[
                "student_file"
            ]


            if file.filename:

                filename = file.filename.lower()


                if filename.endswith(".csv"):

                    df = pd.read_csv(file)


                elif filename.endswith(".xlsx"):

                    df = pd.read_excel(file)


                elif filename.endswith(".xls"):

                    df = pd.read_excel(file)


                else:

                    return jsonify({

                        "success": False,

                        "message":
                            "Only CSV and Excel files are allowed"

                    }), 400


                # ---------------------------------
                # CONVERT FILE DATA
                # ---------------------------------

                for _, row in df.iterrows():

                    student = {

                        "name":
                            str(
                                row.get(
                                    "Name",
                                    ""
                                )
                            ).strip(),

                        "rollNumber":
                            str(
                                row.get(
                                    "Roll Number",
                                    ""
                                )
                            ).strip(),

                        "registerNumber":
                            str(
                                row.get(
                                    "Register Number",
                                    ""
                                )
                            ).strip(),

                        "email":
                            str(
                                row.get(
                                    "Email",
                                    ""
                                )
                            ).strip(),

                        "phone":
                            str(
                                row.get(
                                    "Phone",
                                    ""
                                )
                            ).strip()

                    }


                    students.append(
                        student
                    )


        # ---------------------------------
        # CHECK STUDENTS
        # ---------------------------------

        if len(students) == 0:

            return jsonify({

                "success": False,

                "message":
                    "No student data found"

            }), 400


        # ---------------------------------
        # DATABASE
        # ---------------------------------

        connection =get_db_connection()

        cursor =connection.cursor()


        added = 0
        skipped = 0


        # ---------------------------------
        # INSERT STUDENTS
        # ---------------------------------

        for student in students:

            name =student.get("name")

            roll_number =student.get("rollNumber")

            register_number =student.get(
                    "registerNumber"
                )

            email =student.get("email")

            phone =student.get("phone")


            # Skip incomplete rows

            if not (
                name and
                roll_number and
                register_number and
                email and
                phone
            ):

                skipped += 1

                continue


            # Check duplicate register number
            cursor.execute(
                """
                SELECT id
                FROM students
                WHERE register_number = %s
                AND class_id = %s
                """,
                (
                    register_number,
                    class_id
                )
            )


            existing =cursor.fetchone()


            if existing:

                skipped += 1

                continue


            # Temporary password
            password =roll_number


            cursor.execute(
                """
                INSERT INTO students
                (
                    name,
                    roll_number,
                    register_number,
                    email,
                    phone,
                    password,
                    class_id
                )
                VALUES
                (%s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    name,
                    roll_number,
                    register_number,
                    email,
                    phone,
                    password,
                    class_id
                )
            )


            added += 1


        connection.commit()


        cursor.close()
        connection.close()


        # ---------------------------------
        # RESPONSE
        # ---------------------------------

        return jsonify({

            "success": True,

            "message":
                f"{added} student(s) added successfully. "
                f"{skipped} student(s) skipped."

        }), 201


    except Exception as e:

        print(
            "UPLOAD STUDENTS ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message": str(e)

        }), 500
@app.route("/advisor-login", methods=["POST"])
def advisor_login():

    try:

        data = request.get_json()

        advisor_id = data.get("advisor_id")
        password = data.get("password")

        print("Advisor login:", advisor_id)


        # -----------------------------------------
        # CHECK INPUT
        # -----------------------------------------

        if not advisor_id or not password:

            return jsonify({

                "success": False,

                "message":
                    "Advisor ID and password are required."

            }), 400


        # -----------------------------------------
        # DATABASE
        # -----------------------------------------

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute(
            """
            SELECT
                id,
                advisor_name,
                advisor_id,
                email
            FROM advisors
            WHERE advisor_id = %s
            AND password = %s
            """,
            (
                advisor_id,
                password
            )
        )


        advisor =cursor.fetchone()


        cursor.close()

        connection.close()


        # -----------------------------------------
        # INVALID LOGIN
        # -----------------------------------------

        if not advisor:

            return jsonify({

                "success": False,

                "message":
                    "Invalid Advisor ID or password."

            }), 401


        # -----------------------------------------
        # SUCCESS
        # -----------------------------------------

        print(
            "Advisor DB ID:",
            advisor["id"]
        )

        print(
            "Advisor ID:",
            advisor["advisor_id"]
        )


        return jsonify({

            "success": True,

            "message":
                "Login successful.",

            "advisor_db_id":
                advisor["id"],

            "advisor_id":
                advisor["advisor_id"],

            "advisor":
                advisor

        }), 200


    except Exception as e:

        print(
            "ADVISOR LOGIN ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message":
                str(e)

        }), 500

@app.route("/advisor-class/<int:advisor_id>", methods=["GET"])
def get_advisor_class(advisor_id):

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                id,
                class_name,
                academic_year,
                department,
                year,
                section
            FROM classes
            WHERE advisor_id = %s
            """,
            (advisor_id,)
        )

        class_data = cursor.fetchone()

        cursor.close()
        connection.close()

        if not class_data:

            return jsonify({
                "success": False,
                "message": "No class found for this advisor."
            }), 404

        return jsonify({
            "success": True,
            "class": class_data
        }), 200

    except Exception as e:

        print("GET ADVISOR CLASS ERROR:", e)

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500    

@app.route("/advisor-leaves/<int:advisor_id>", methods=["GET"])
def get_advisor_leaves(advisor_id):

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                lr.id,
                s.name AS student_name,
                s.roll_number,
                s.register_number,
                s.email,
                s.phone,
                lr.from_date,
                lr.to_date,
                lr.leave_type,
                lr.reason,
                lr.document,
                lr.status,
                lr.notification,
                lr.submitted_at

            FROM leave_requests lr

            JOIN students s
                ON lr.student_id = s.id

            JOIN classes c
                ON s.class_id = c.id

            WHERE c.advisor_id = %s

            ORDER BY lr.submitted_at DESC
            """,
            (advisor_id,)
        )

        leaves = cursor.fetchall()

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "leaves": leaves
        }), 200

    except Exception as e:

        print("GET ADVISOR LEAVES ERROR:", e)

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500 
@app.route("/submit-leave", methods=["POST"])
def submit_leave():

    try:

        # -----------------------------------------
        # GET FORM DATA
        # -----------------------------------------

        register_number = request.form.get("registerNumber")
        from_date = request.form.get("fromDate")
        to_date = request.form.get("toDate")
        leave_type = request.form.get("leaveType")
        reason = request.form.get("reason")

        print("Leave submission:", register_number)


        # -----------------------------------------
        # VALIDATION
        # -----------------------------------------

        if not register_number:
            return jsonify({
                "success": False,
                "message": "Register number is required"
            }), 400

        if not from_date or not to_date:
            return jsonify({
                "success": False,
                "message": "Leave dates are required"
            }), 400

        if not leave_type:
            return jsonify({
                "success": False,
                "message": "Leave type is required"
            }), 400


        # -----------------------------------------
        # CONNECT TO DATABASE
        # -----------------------------------------

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)


        # -----------------------------------------
        # FIND STUDENT
        # -----------------------------------------

        cursor.execute(
            """
            SELECT id, name, register_number
            FROM students
            WHERE register_number = %s
            """,
            (register_number,)
        )

        student = cursor.fetchone()


        if not student:

            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Student not found"
            }), 404


        student_id = student["id"]


        # -----------------------------------------
        # HANDLE DOCUMENT
        # -----------------------------------------

        document_name = None


        if "document" in request.files:

            document = request.files["document"]


            if document and document.filename:

                import os

                upload_folder = "uploads"

                os.makedirs(
                    upload_folder,
                    exist_ok=True
                )


                document_name = document.filename


                document.save(
                    os.path.join(
                        upload_folder,
                        document_name
                    )
                )


        # -----------------------------------------
        # INSERT LEAVE REQUEST
        # -----------------------------------------

        cursor.execute(
            """
            INSERT INTO leave_requests
            (
                student_id,
                from_date,
                to_date,
                leave_type,
                reason,
                document,
                status,
                notification
            )
            VALUES
            (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                'Pending',
                %s
            )
            """,
            (
                student_id,
                from_date,
                to_date,
                leave_type,
                reason,
                document_name,
                "Your leave request is pending."
            )
        )


        connection.commit()


        # -----------------------------------------
        # CLOSE DATABASE
        # -----------------------------------------

        cursor.close()
        connection.close()


        # -----------------------------------------
        # RESPONSE
        # -----------------------------------------

        return jsonify({

            "success": True,

            "message":
                "Leave request submitted successfully"

        }), 201


    except Exception as e:

        print(
            "SUBMIT LEAVE ERROR:",
            e
        )

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500
@app.route("/my-leaves/<register_number>", methods=["GET"])
def get_my_leaves(register_number):

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                lr.id,
                s.name AS student_name,
                s.register_number,
                lr.from_date,
                lr.to_date,
                lr.leave_type,
                lr.reason,
                lr.document,
                lr.status,
                lr.notification,
                lr.submitted_at

            FROM leave_requests lr

            JOIN students s
                ON lr.student_id = s.id

            WHERE s.register_number = %s

            ORDER BY lr.submitted_at DESC
            """,
            (register_number,)
        )

        leaves = cursor.fetchall()

        cursor.close()
        connection.close()

        return jsonify({
            "success": True,
            "leaves": leaves
        }), 200

    except Exception as e:

        print("GET MY LEAVES ERROR:", e)

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500    
@app.route("/student-login", methods=["POST"])
def student_login():

    try:

        data = request.get_json()

        register_number = data.get("register_number")
        password = data.get("password")

        print("Student login:", register_number)

        if not register_number or not password:

            return jsonify({
                "success": False,
                "message": "Register number and password are required."
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                id,
                name,
                roll_number,
                register_number,
                email,
                phone,
                class_id
            FROM students
            WHERE register_number = %s
            AND password = %s
            """,
            (register_number, password)
        )

        student = cursor.fetchone()

        cursor.close()
        connection.close()

        if not student:

            return jsonify({
                "success": False,
                "message": "Invalid Register Number or Password."
            }), 401

        return jsonify({

            "success": True,

            "message": "Student login successful.",

            "student": student

        }), 200

    except Exception as e:

        print("STUDENT LOGIN ERROR:", e)

        return jsonify({

            "success": False,
            "message": str(e)

        }), 500
@app.route("/all-leaves", methods=["GET"])
def all_leaves():

    try:

        # -----------------------------------------
        # GET ADVISOR DATABASE ID
        # -----------------------------------------

        advisor_id = request.args.get("advisor_id")


        if not advisor_id:

            return jsonify({

                "success": False,

                "message":
                    "Advisor ID is required"

            }), 400


        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        # -----------------------------------------
        # GET ONLY THIS ADVISOR'S LEAVES
        # -----------------------------------------

        cursor.execute("""
            SELECT
                lr.id,
                s.name AS student_name,
                s.register_number,
                lr.from_date,
                lr.to_date,
                lr.leave_type,
                lr.reason,
                lr.document,
                lr.status,
                lr.notification,
                lr.submitted_at

            FROM leave_requests lr

            JOIN students s
                ON lr.student_id = s.id

            JOIN classes c
                ON s.class_id = c.id

            WHERE c.advisor_id = %s

            ORDER BY lr.id DESC
        """, (
            advisor_id,
        ))


        leaves = cursor.fetchall()


        cursor.close()
        connection.close()


        # -----------------------------------------
        # FORMAT DATA
        # -----------------------------------------

        formatted_leaves = []


        for leave in leaves:

            formatted_leaves.append({

                "id":
                    leave["id"],

                "studentName":
                    leave["student_name"],

                "registerNumber":
                    leave["register_number"],

                "fromDate":
                    str(
                        leave["from_date"]
                    ),

                "toDate":
                    str(
                        leave["to_date"]
                    ),

                "leaveType":
                    leave["leave_type"],

                "reason":
                    leave["reason"],

                "document":
                    leave["document"],

                "status":
                    leave["status"],

                "notification":
                    leave["notification"],

                "submittedAt":
                    str(
                        leave["submitted_at"]
                    )
                    if leave["submitted_at"]
                    else None

            })


        return jsonify({

            "success":
                True,

            "leaves":
                formatted_leaves

        })


    except Exception as e:

        print(
            "ALL LEAVES ERROR:",
            e
        )


        return jsonify({

            "success":
                False,

            "message":
                str(e)

        }), 500      

@app.route("/student-details/<register_number>", methods=["GET"])
def student_details(register_number):

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        # =====================================
        # GET STUDENT
        # =====================================

        cursor.execute("""
            SELECT
                id,
                name,
                roll_number,
                register_number,
                email,
                phone
            FROM students
            WHERE register_number = %s
        """, (register_number,))

        student = cursor.fetchone()

        if not student:

            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Student not found"
            }), 404

        # =====================================
        # GET STUDENT'S LEAVE HISTORY
        # =====================================

        cursor.execute("""
            SELECT
                id,
                from_date,
                to_date,
                leave_type,
                reason,
                document,
                status,
                notification
            FROM leave_requests
            WHERE student_id = %s
            ORDER BY id DESC
        """, (student["id"],))

        leaves = cursor.fetchall()

        cursor.close()
        connection.close()

        # =====================================
        # FORMAT STUDENT
        # =====================================

        formatted_student = {

            "id": student["id"],

            "name": student["name"],

            "rollNumber":
                student["roll_number"],

            "registerNumber":
                student["register_number"],

            "email":
                student["email"],

            "phone":
                student["phone"]

        }

        # =====================================
        # FORMAT LEAVE HISTORY
        # =====================================

        formatted_leaves = []

        for leave in leaves:

            formatted_leaves.append({

                "id":
                    leave["id"],

                "fromDate":
                    str(leave["from_date"]),

                "toDate":
                    str(leave["to_date"]),

                "leaveType":
                    leave["leave_type"],

                "reason":
                    leave["reason"],

                "document":
                    leave["document"],

                "status":
                    leave["status"],

                "notification":
                    leave["notification"]

            })

        # =====================================
        # RESPONSE
        # =====================================

        return jsonify({

            "success": True,

            "student":
                formatted_student,

            "pastLeaves":
                formatted_leaves

        })

    except Exception as e:

        print(
            "STUDENT DETAILS ERROR:",
            e
        )

        return jsonify({

            "success": False,

            "message": str(e)

        }), 500     
@app.route("/update-leave/<int:leave_id>", methods=["POST"])
def update_leave(leave_id):

    try:

        # =====================================
        # GET DATA FROM ADVISOR
        # =====================================

        data = request.get_json()

        status = data.get("status")
        staff_comment = data.get("staffComment", "").strip()


        # =====================================
        # VALIDATE STATUS
        # =====================================

        if status not in ["Pending", "Approved", "Rejected"]:

            return jsonify({
                "success": False,
                "message": "Invalid leave status."
            }), 400


        # =====================================
        # CONNECT DATABASE
        # =====================================

        connection = get_db_connection()

        cursor = connection.cursor(dictionary=True)


        # =====================================
        # CHECK LEAVE REQUEST
        # =====================================

        cursor.execute(
            """
            SELECT
                id,
                student_id
            FROM leave_requests
            WHERE id = %s
            """,
            (leave_id,)
        )

        leave = cursor.fetchone()


        if not leave:

            cursor.close()
            connection.close()

            return jsonify({
                "success": False,
                "message": "Leave request not found."
            }), 404


        # =====================================
        # CREATE NOTIFICATION
        # =====================================

        if status == "Approved":

            if staff_comment:

                notification = (
                    "Your leave request has been "
                    "approved by the advisor. "
                    "Comment: " + staff_comment
                )

            else:

                notification = (
                    "Your leave request has "
                    "been approved by the advisor."
                )


        elif status == "Rejected":

            if staff_comment:

                notification = (
                    "Your leave request has been "
                    "rejected by the advisor. "
                    "Comment: " + staff_comment
                )

            else:

                notification = (
                    "Your leave request has "
                    "been rejected by the advisor."
                )


        else:

            notification = (
                "Your leave request is pending."
            )


        # =====================================
        # UPDATE DATABASE
        # =====================================

        cursor.execute(
            """
            UPDATE leave_requests
            SET
                status = %s,
                notification = %s
            WHERE id = %s
            """,
            (
                status,
                notification,
                leave_id
            )
        )


        connection.commit()


        cursor.close()
        connection.close()


        # =====================================
        # SUCCESS RESPONSE
        # =====================================

        print(
            f"Leave #{leave_id} updated to {status}"
        )


        return jsonify({

            "success": True,

            "message":
                f"Leave request {status.lower()} successfully."

        }), 200


    except Exception as e:

        print(
            "UPDATE LEAVE ERROR:",
            e
        )


        return jsonify({

            "success": False,

            "message": str(e)

        }), 500
if __name__ == "__main__":
    app.run(debug=True)