from flask import Flask, render_template, jsonify
import datetime

app = Flask(__name__)

@app.route('/')
def welcome():
    """Main Diwali welcome page route"""
    current_year = datetime.datetime.now().year
    return render_template('index.html', year=current_year)

@app.route('/api/greeting')
def get_greeting():
    """API endpoint to get dynamic greeting messages"""
    greetings = [
        "✨ Happy Diwali ✨",
        "Wishing You a Prosperous Diwali!",
        "May your Diwali be filled with light, laughter, and success.",
        "Let the festival of lights brighten your path to prosperity!",
        "May this Diwali bring joy, health and wealth to you!",
        "Sending you warm Diwali wishes!",
        "May the divine light of Diwali illuminate your life!",
        "दीपावली की हार्दिक शुभकामनाएं! 🪔",
        "शुभ दीपावली! May Goddess Lakshmi bless you!",
        "ॐ गं गणपतये नमः - Happy Diwali! 🕉️",
        "दीप जलाएं, खुशियां मनाएं! Light the diyas, celebrate joy!"
    ]

    import random
    return jsonify({
        'greeting': random.choice(greetings),
        'year': datetime.datetime.now().year,
        'timestamp': datetime.datetime.now().isoformat(),
        'from': 'Neeraj Shankar'
    })

@app.route('/skip')
def skip():
    """Skip route for accessibility"""
    return jsonify({'message': 'Welcome experience skipped', 'redirect': True})

if __name__ == '__main__':
    import os
    # Use PORT environment variable from Render, fallback to 5001 for local development
    port = int(os.environ.get('PORT', 5001))
    # Disable debug mode in production
    debug_mode = os.environ.get('FLASK_ENV') != 'production'
    app.run(debug=debug_mode, host='0.0.0.0', port=port)