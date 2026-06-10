import os
import requests
from dotenv import load_dotenv

load_dotenv()

OLLAMA_API_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434/api/generate")

MODEL_NAME = os.getenv("MODEL_NAME", "qwen2.5:0.5b")

print("OLLAMA URL =", OLLAMA_API_URL)
print("MODEL NAME =", MODEL_NAME)


def generate_response(prompt, context=None):
    """
    Generate response using local Ollama model.
    Falls back to a mock response if Ollama is not running.
    """

    try:
        payload = {"model": MODEL_NAME, "prompt": prompt, "stream": False}

        print("PAYLOAD =", payload)
        print("URL =", OLLAMA_API_URL)
        print("Sending request to Ollama...")

        response = requests.post(OLLAMA_API_URL, json=payload, timeout=(10, 180))

        print("Response received!")

        response.raise_for_status()

        data = response.json()

        return {
            "response": data.get("response", ""),
            "context": data.get("context", []),
        }

    except requests.exceptions.RequestException as e:
        print(f"Failed to connect to Ollama: {e}")

        return {"response": f"[MOCK AI] Error: {e}", "context": []}


def summarize_email(email_body):
    prompt = (
        f"Please provide a concise summary of the following email:\n\n" f"{email_body}"
    )

    res = generate_response(prompt)
    return res["response"]


def draft_reply(email_body, user_instructions="Draft a polite reply."):
    prompt = (
        f"Given this email:\n\n{email_body}\n\n"
        f"Please draft a reply based on these instructions: "
        f"{user_instructions}"
    )

    res = generate_response(prompt)
    return res["response"]
