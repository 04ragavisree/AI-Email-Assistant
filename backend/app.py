from flask import Flask, request, jsonify
from flask_cors import CORS
from email_service import fetch_emails, send_email, mark_as_read
from llm_service import generate_response, summarize_email, draft_reply

app = Flask(__name__)
CORS(app)


@app.route("/api/emails", methods=["GET"])
def get_emails():
    limit = int(request.args.get("limit", 10))
    emails = fetch_emails(limit)
    return jsonify({"emails": emails})


@app.route("/api/emails/summarize", methods=["POST"])
def get_email_summary():
    data = request.json
    email_body = data.get("body", "")
    if not email_body:
        return jsonify({"error": "Email body is required"}), 400

    summary = summarize_email(email_body)
    return jsonify({"summary": summary})


@app.route("/api/emails/draft", methods=["POST"])
def create_draft_reply():
    data = request.json
    email_body = data.get("body", "")
    instructions = data.get("instructions", "Draft a polite reply.")

    if not email_body:
        return jsonify({"error": "Email body is required"}), 400

    draft = draft_reply(email_body, instructions)
    return jsonify({"draft": draft})


@app.route("/api/emails/send", methods=["POST"])
def send_new_email():
    data = request.json
    to_email = data.get("to")
    subject = data.get("subject")
    body = data.get("body")

    if not all([to_email, subject, body]):
        return jsonify({"error": "Missing required fields"}), 400

    success = send_email(to_email, subject, body)
    if success:
        return jsonify({"status": "success"})
    return jsonify({"status": "error", "message": "Failed to send email"}), 500


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.json
    prompt = data.get("prompt", "")
    context = data.get("context", None)

    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400

    response_data = generate_response(prompt, context)
    return jsonify(response_data)


@app.route("/api/emails/mark-read/<email_uid>", methods=["POST"])
def mark_email_read(email_uid):
    success = mark_as_read(email_uid)

    if success:
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "error"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
