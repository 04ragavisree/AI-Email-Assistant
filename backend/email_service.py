import os
import smtplib
from email.message import EmailMessage
from imap_tools import MailBox, AND
from dotenv import load_dotenv

load_dotenv()

IMAP_SERVER = os.getenv("IMAP_SERVER")
SMTP_SERVER = os.getenv("SMTP_SERVER")
EMAIL_ADDRESS = os.getenv("EMAIL_ADDRESS")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))


def fetch_emails(limit=10):
    try:
        # Check if credentials are set, else return mock data
        if not IMAP_SERVER or IMAP_SERVER == "imap.example.com":
            return [
                {
                    "id": "1",
                    "subject": "Important Project Update",
                    "sender": "boss@company.com",
                    "date": "2026-06-09T10:00:00",
                    "body": "Hi, please provide the latest updates on the AI Email Assistant project. We need to review the frontend design.",
                    "snippet": "Hi, please provide the latest updates...",
                },
                {
                    "id": "2",
                    "subject": "Lunch today?",
                    "sender": "colleague@company.com",
                    "date": "2026-06-09T11:30:00",
                    "body": "Hey! Are we still on for lunch at 12:30? Let me know.",
                    "snippet": "Hey! Are we still on for lunch...",
                },
            ]

        emails = []
        with MailBox(IMAP_SERVER).login(
            EMAIL_ADDRESS, EMAIL_PASSWORD, "INBOX"
        ) as mailbox:
            for msg in mailbox.fetch(AND(seen=False), limit=limit, reverse=True):
                emails.append(
                    {
                        "id": msg.uid,
                        "subject": msg.subject,
                        "sender": msg.from_,
                        "date": msg.date.isoformat(),
                        "body": msg.text or msg.html,
                        "snippet": (
                            (msg.text[:100] + "...") if msg.text else "No text content"
                        ),
                    }
                )
        return emails
    except Exception as e:
        print(f"Error fetching emails: {e}")
        return []


def mark_as_read(email_uid):
    try:
        with MailBox(IMAP_SERVER).login(
            EMAIL_ADDRESS, EMAIL_PASSWORD, "INBOX"
        ) as mailbox:

            mailbox.flag([email_uid], "\\Seen", True)
            return True

    except Exception as e:
        print(f"Error marking email as read: {e}")
        return False


def send_email(to_email, subject, body):
    try:
        if not SMTP_SERVER or SMTP_SERVER == "smtp.example.com":
            print(f"Mock sending email to {to_email}: {subject}")
            return True

        msg = EmailMessage()
        msg.set_content(body)
        msg["Subject"] = subject
        msg["From"] = EMAIL_ADDRESS
        msg["To"] = to_email

        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
