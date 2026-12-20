
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
from pathlib import Path

# Initialize Flask application
app = Flask(__name__)

# Allow communication with React
CORS(app)

# Get the Backend folder location
BASE_DIR = Path(__file__).resolve().parent

# Load the saved ML models
svm_model = joblib.load(BASE_DIR / "emotion_svm_model.pkl")
tfidf_vectorizer = joblib.load(BASE_DIR / "tfidf_vectorizer.pkl")
emotion_numbers = joblib.load(BASE_DIR / "emotion_labels.pkl")

# Reverse the emotion mapping
number_to_emotion = {
    value: key for key, value in emotion_numbers.items()
}


# Home route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Emotion Detection API is running!"
    })


# Prediction API
@app.route("/predict", methods=["POST"])
def predict():

    try:
        # Receive data from React
        data = request.get_json()

        if not data or "text" not in data:
            return jsonify({
                "error": "No text provided"
            }), 400

        text = data["text"]

        if not isinstance(text, str) or not text.strip():
            return jsonify({
                "error": "Please enter valid text"
            }), 400

        # Convert text into TF-IDF features
        text_vector = tfidf_vectorizer.transform([text])

        # Predict emotion using SVM
        prediction = svm_model.predict(text_vector)

        # Convert predicted number into emotion name
        predicted_number = int(prediction[0])
        predicted_emotion = number_to_emotion[predicted_number]

        # Return prediction to React
        return jsonify({
            "emotion": predicted_emotion
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


# Run Flask server
if __name__ == "__main__":
    app.run(debug=True, port=5000)
