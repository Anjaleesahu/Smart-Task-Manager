
from datetime import date

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Python list to store tasks
tasks = []

# View all tasks
@app.route("/tasks", methods=["GET"])
def get_tasks():
    return jsonify(tasks)

# Add new task
@app.route("/tasks", methods=["POST"])
def add_task():
    data = request.get_json(silent=True) or {}
    due_date = data.get("due_date")

    if due_date:
        try:
            due_date = date.fromisoformat(due_date).isoformat()
        except (TypeError, ValueError):
            return jsonify({"error": "Due date must be a valid YYYY-MM-DD date"}), 400

    new_task = {
        "id": len(tasks) + 1,
        "title": data.get("title"),
        "completed": False,
        "due_date": due_date or None,
        "completed_at": None
    }

    tasks.append(new_task)
    return jsonify(new_task), 201

# Mark task completed
@app.route("/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    for task in tasks:
        if task["id"] == task_id:
            task["completed"] = not task["completed"]
            task["completed_at"] = date.today().isoformat() if task["completed"] else None
            return jsonify(task)

    return jsonify({"error": "Task not found"}), 404

# Delete task
@app.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    global tasks

    tasks = [task for task in tasks if task["id"] != task_id]

    return jsonify({"message": "Task deleted successfully"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
