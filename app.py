from flask import Flask, render_template, request, jsonify, redirect, session
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.neighbors import NearestNeighbors
from datetime import datetime

# ✅ STEP 1: CREATE APP FIRST
app = Flask(__name__)
app.secret_key = 'your_secret_key_here'

# Store current user data
current_user = {
    'fullname': 'Music Lover',
    'username': 'musiclover',
    'email': 'user@example.com',
    'join_date': '2024-01-15',
    'favorite_genre': 'Pop',
    'total_searches': 42
}

# ---------------- DATA ----------------
df = pd.read_csv('spotify_millsongdata.csv')
df = df[['artist','song','text']].dropna()

df = df.sample(2000, random_state=42)
df = df.reset_index(drop=True)

df['combined'] = df['artist'] + " " + df['song'] + " " + df['text']

tfidf = TfidfVectorizer(stop_words='english', max_features=3000)
matrix = tfidf.fit_transform(df['combined'])

model = NearestNeighbors(metric='cosine', algorithm='brute')
model.fit(matrix)

# ---------------- ROUTES ----------------

@app.route('/')
def login():
    return render_template('login.html')


@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        # Capture registration data
        global current_user
        current_user = {
            'fullname': request.form.get('fullname', 'Music Lover'),
            'username': request.form.get('username', 'musiclover'),
            'email': request.form.get('email', 'user@example.com'),
            'join_date': datetime.now().strftime('%Y-%m-%d'),
            'favorite_genre': 'Pop',
            'total_searches': 0
        }
        return redirect('/home')
    return render_template('register.html')


@app.route('/home', methods=['POST', 'GET'])
def home():
    return render_template('home.html', user=current_user)


@app.route('/account')
def account():
    return render_template('account.html', user=current_user)


@app.route('/edit-profile', methods=['GET', 'POST'])
def edit_profile():
    global current_user
    if request.method == 'POST':
        current_user['fullname'] = request.form.get('fullname', current_user['fullname'])
        current_user['username'] = request.form.get('username', current_user['username'])
        current_user['email'] = request.form.get('email', current_user['email'])
        current_user['favorite_genre'] = request.form.get('favorite_genre', current_user['favorite_genre'])
        return redirect('/account')
    return render_template('edit-profile.html', user=current_user)


@app.route('/recommend', methods=['POST'])
def recommend():
    data = request.get_json()
    song_name = data.get('song')

    if not song_name:
        return jsonify({"error": "No input given"})

    matches = df[df['song'].str.lower().str.contains(song_name.lower())]

    if matches.empty:
        return jsonify({"error": "Song not found"})

    index = matches.index[0]

    distances, indices = model.kneighbors(matrix[index], n_neighbors=6)

    results = []
    for i in indices[0][1:]:
        results.append({
            "song": df.iloc[i]['song'],
            "artist": df.iloc[i]['artist']
        })

    return jsonify(results)

# ---------------- RUN ----------------
if __name__ == '__main__':
    app.run(debug=True)