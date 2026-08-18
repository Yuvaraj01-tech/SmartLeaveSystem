import mysql.connector


def get_db_connection():

    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Yuva@123",
        database="smart_leave_portal"
    )

    return connection