from flask import Flask, render_template, jsonify
import sqlite3
import requests

app = Flask(__name__)

DATABASE = "quotes.db"


def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS quote_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            quote TEXT NOT NULL,
            author TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


@app.route("/")
def home():
    conn = get_db_connection()

    history = conn.execute("""
        SELECT * FROM quote_history
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return render_template("index.html", history=history)


@app.route("/generate", methods=["GET"])
def generate_quote():

    try:
        response = requests.get(
            "https://dummyjson.com/quotes/random",
            timeout=10
        )

        response.raise_for_status()

        data = response.json()

        quote = data["quote"]
        author = data["author"]

        conn = get_db_connection()

        conn.execute(
            """
            INSERT INTO quote_history (quote, author)
            VALUES (?, ?)
            """,
            (quote, author)
        )

        conn.commit()
        conn.close()

        return jsonify({
            "success": True,
            "quote": quote,
            "author": author
        })

    except Exception as error:

        print("API Error:", error)

        return jsonify({
            "success": False,
            "message": "Unable to fetch a quote. Please try again."
        }), 500


if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)