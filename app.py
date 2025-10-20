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
        "May the divine light of Diwali illuminate your life!"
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
    app.run(debug=True, host='0.0.0.0', port=5001)