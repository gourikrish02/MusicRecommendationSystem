// Theme Toggle Functionality
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        updateThemeToggleIcon();
    }
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLightMode = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
    updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const isLightMode = document.body.classList.contains('light-mode');
        themeToggle.innerHTML = isLightMode ? '🌙' : '☀️';
    }
}

// Initialize theme on page load
window.addEventListener('DOMContentLoaded', () => {
    initTheme();
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
});

function recommend() {
    let song = document.getElementById("songInput").value.trim();

    if (!song) {
        document.getElementById("results").innerHTML = '<div class="card" style="grid-column: 1 / -1; border: 2px dashed #ff6b6b;"><h3 style="color: #ff6b6b;">❌ Please enter a song name</h3></div>';
        return;
    }

    let resultsDiv = document.getElementById("results");
    resultsDiv.innerHTML = '<div class="card" style="grid-column: 1 / -1; text-align: center;"><h3 style="color: #E50914;">🎬 Curating your playlist...</h3></div>';

    fetch("/recommend", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ song: song })
    })
    .then(res => res.json())
    .then(data => {
        resultsDiv.innerHTML = "";

        if (data.error) {
            resultsDiv.innerHTML = '<div class="card" style="grid-column: 1 / -1; border: 2px dashed #ff6b6b;"><h3 style="color: #ff6b6b;">❌ Song not found</h3><p>Try searching for a different song</p></div>';
            return;
        }

        if (data.length === 0) {
            resultsDiv.innerHTML = '<div class="card" style="grid-column: 1 / -1;"><h3 style="color: #fff;">No recommendations found</h3></div>';
            return;
        }

        let resultsHTML = '<h2 style="grid-column: 1 / -1; color: #fff; margin: 0 0 20px 0; text-align: left; font-size: 24px; font-weight: 800; border-left: 4px solid #E50914; padding-left: 15px;">TOP PICKS FOR YOU</h2>';
        
        data.forEach((item, index) => {
            resultsHTML += `
                <div class="card">
                    <h3 style="color: #fff; margin-bottom: 5px;">${item.song}</h3>
                    <p style="color: #E50914; font-weight: 600;">${item.artist}</p>
                </div>
            `;
        });
        
        resultsDiv.innerHTML = resultsHTML;
    })
    .catch(error => {
        resultsDiv.innerHTML = '<div class="card" style="grid-column: 1 / -1; border: 2px dashed #ff6b6b;"><h3 style="color: #ff6b6b;">⚠️ Error occurred</h3><p>Please try again</p></div>';
        console.error('Error:', error);
    });
}

// Allow Enter key to trigger search
document.addEventListener('DOMContentLoaded', function() {
    let songInput = document.getElementById("songInput");
    if (songInput) {
        songInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                recommend();
            }
        });
    }
});