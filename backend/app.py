from flask import Flask, request, jsonify, send_file
import json
import pandas as pd
from flask_cors import CORS
import os
import sys

app = Flask(__name__)
CORS(app)

CSV_FILE = os.environ.get("CSV_FILE_PATH", "normalized.csv")
PLAYLIST_FILE = os.environ.get("DATA_FILE_PATH", "playlist.json")


# Load and normalize JSON data once at startup
with open(PLAYLIST_FILE, "r", encoding="utf-8") as f:
    raw_data = json.load(f)

if not raw_data:
    print("Unable to fetch the data from the file")
    sys.exit(1)

# Convert JSON into DataFrame (normalize)
df = pd.DataFrame(raw_data)

# Add optional column for star ratings
if "star_rating" not in df.columns:
    df["star_rating"] = None


@app.route("/songs", methods=["GET"])
def get_songs():
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 10))

    start = (page - 1) * per_page
    end = start + per_page

    data = df.iloc[start:end].to_dict(orient="records")
    return jsonify({
        "page": page,
        "per_page": per_page,
        "total": len(df),
        "songs": data
    })


@app.route("/songs/search", methods=["GET"])
def search_by_title():
    q = request.args.get("title", "").strip()
    if not q:
        return jsonify({"error": "title query param is required"}), 400
    matches = df[df["title"].str.contains(q, case=False, na=False)]
    return jsonify(matches.to_dict(orient="records"))


@app.route("/songs/rate", methods=["POST"])
def rate_song():
    payload = request.get_json(force=True, silent=True)
    if not payload:
        return jsonify({"error": "Body required"}), 400

    rating = payload.get("rating")
    if rating is None:
        return jsonify({"error": "rating (1 to 5) is required"}), 400
    try:
        rating = int(rating)
    except Exception:
        return jsonify({"error": "rating must be an integer 1 to 5"}), 400
    if not (1 <= rating <= 5):
        return jsonify({"error": "rating must be between 1 and 5"}), 400

    song_id = payload.get("id")
    if song_id:
        idx = df.index[df["id"] == str(song_id)].tolist()
    else:
        return jsonify({"error": "id is required to find the song"}), 400

    if not idx:
        return jsonify({"error": "song not found"}), 404

    df.loc[idx, "star_rating"] = rating
    save_df()
    updated = df.loc[idx].iloc[0].to_dict()
    return jsonify({"message": "rating updated", "song": updated})


def save_df():
    df.to_csv(CSV_FILE, index=False)


@app.route("/songs/download", methods=["GET"])
def download_data():
    save_df()
    return send_file(CSV_FILE, as_attachment=True)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
