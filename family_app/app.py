from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__, static_folder='static')
CORS(app)

DATA_FILE = 'family_data.json'

def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return {
        'members': [
            {'id': 'appa', 'name': 'Appa', 'role': 'Father', 'init': 'A', 'color': '#3D8EF0', 'bg': '#EBF3FF'},
            {'id': 'amma', 'name': 'Amma', 'role': 'Mother', 'init': 'M', 'color': '#FF5252', 'bg': '#FFF0F0'},
            {'id': 'anna', 'name': 'Anna', 'role': 'Son', 'init': 'N', 'color': '#00C897', 'bg': '#E6FAF5'},
            {'id': 'akka', 'name': 'Akka', 'role': 'Daughter', 'init': 'K', 'color': '#7C4DFF', 'bg': '#F0EBFF'},
        ],
        'transactions': [
            {'id': 1, 'type': 'cr', 'amount': 45000, 'reason': 'Salary received', 'member': 'appa', 'note': 'March salary', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '09:00'},
            {'id': 2, 'type': 'dr', 'amount': 3200, 'reason': 'Groceries', 'member': 'amma', 'note': 'Big Bazaar', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '10:30'},
            {'id': 3, 'type': 'dr', 'amount': 850, 'reason': 'Petrol / Fuel', 'member': 'anna', 'note': 'Vehicle fuel', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '11:15'},
            {'id': 4, 'type': 'cr', 'amount': 12000, 'reason': 'Business income', 'member': 'anna', 'note': 'Freelance project', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '15:00'},
            {'id': 5, 'type': 'dr', 'amount': 1800, 'reason': 'Electricity bill', 'member': 'appa', 'note': 'TNEB March bill', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '16:30'},
            {'id': 6, 'type': 'dr', 'amount': 500, 'reason': 'Mobile recharge', 'member': 'akka', 'note': 'Airtel prepaid', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '17:00'},
            {'id': 7, 'type': 'dr', 'amount': 2500, 'reason': 'Doctor consultation', 'member': 'amma', 'note': 'Dr. Priya clinic', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '10:00'},
            {'id': 8, 'type': 'cr', 'amount': 8000, 'reason': 'Rental income', 'member': 'appa', 'note': 'Shop rent collected', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '11:00'},
            {'id': 9, 'type': 'dr', 'amount': 1200, 'reason': 'Restaurant / Dining', 'member': 'anna', 'note': 'Family dinner', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '20:00'},
            {'id': 10, 'type': 'dr', 'amount': 400, 'reason': 'Snacks', 'member': 'akka', 'note': 'Evening snacks', 'date': datetime.now().strftime('%Y-%m-%d'), 'time': '17:30'},
        ],
        'chat_messages': {
            'group': [
                {'from': 'amma', 'text': "Dinner ready! Come home 🍛", 'time': '7:30 PM', 'type': 'text'},
                {'from': 'anna', 'text': "Coming Amma! 10 mins 🏃", 'time': '7:32 PM', 'type': 'text'},
                {'from': 'appa', 'text': "Good. I'm almost there.", 'time': '7:35 PM', 'type': 'text'},
                {'from': 'akka', 'text': "Can we order biryani tomorrow? 😄", 'time': '8:00 PM', 'type': 'text'},
                {'from': 'me', 'text': "Yes! I'll order 😋", 'time': '8:01 PM', 'type': 'text'},
                {'from': 'appa', 'amount': 500, 'reason': 'Pocket money', 'time': '8:10 PM', 'type': 'pay', 'member': 'appa'},
            ],
            'appa': [
                {'from': 'appa', 'text': "Beta, how's college going?", 'time': '9:00 AM', 'type': 'text'},
                {'from': 'me', 'text': "Good Appa! Exams next week 📚", 'time': '9:05 AM', 'type': 'text'},
                {'from': 'appa', 'amount': 2000, 'reason': 'Exam preparation', 'time': '9:10 AM', 'type': 'pay', 'member': 'appa'},
                {'from': 'me', 'text': "Thank you Appa! ❤️", 'time': '9:11 AM', 'type': 'text'},
            ],
            'amma': [
                {'from': 'amma', 'text': "Did you have lunch? 🍱", 'time': '1:00 PM', 'type': 'text'},
                {'from': 'me', 'text': "Yes Amma, ate at canteen 😊", 'time': '1:15 PM', 'type': 'text'},
                {'from': 'amma', 'text': "Good. Come home early today.", 'time': '1:16 PM', 'type': 'text'},
            ],
            'anna': [
                {'from': 'anna', 'text': "Bro, can you share the WiFi password?", 'time': '11:00 AM', 'type': 'text'},
                {'from': 'me', 'text': "FamilyHome@2024 🔑", 'time': '11:02 AM', 'type': 'text'},
                {'from': 'anna', 'text': "Thanks 👍", 'time': '11:03 AM', 'type': 'text'},
            ],
            'akka': [
                {'from': 'akka', 'text': "Anna, can you help with maths? 🤓", 'time': '5:00 PM', 'type': 'text'},
                {'from': 'me', 'text': "Sure! Come to my room in 10 mins", 'time': '5:08 PM', 'type': 'text'},
                {'from': 'akka', 'text': "Okay! Thanks anna 🙏", 'time': '5:09 PM', 'type': 'text'},
            ],
        }
    }

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

# ── Serve frontend ──────────────────────────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory('static', 'family_app.html')

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('static', filename)

# ── API ─────────────────────────────────────────────────────────────────────
@app.route('/api/members')
def get_members():
    return jsonify(load_data()['members'])

@app.route('/api/transactions')
def get_transactions():
    return jsonify(load_data()['transactions'])

@app.route('/api/transactions', methods=['POST'])
def add_transaction():
    data = load_data()
    new_txn = request.json
    new_txn['id'] = max([t['id'] for t in data['transactions']] + [0]) + 1
    # Use date from client if provided, else today
    if 'date' not in new_txn or not new_txn['date']:
        new_txn['date'] = datetime.now().strftime('%Y-%m-%d')
    new_txn['time'] = datetime.now().strftime('%H:%M')
    data['transactions'].insert(0, new_txn)
    save_data(data)
    return jsonify(new_txn), 201

@app.route('/api/chat/<chat_id>')
def get_chat(chat_id):
    data = load_data()
    return jsonify(data['chat_messages'].get(chat_id, []))

@app.route('/api/chat/<chat_id>', methods=['POST'])
def send_message(chat_id):
    data = load_data()
    new_msg = request.json
    new_msg['time'] = datetime.now().strftime('%I:%M %p')
    if chat_id not in data['chat_messages']:
        data['chat_messages'][chat_id] = []
    data['chat_messages'][chat_id].append(new_msg)
    save_data(data)
    return jsonify(new_msg), 201

@app.route('/api/stats')
def get_stats():
    transactions = load_data()['transactions']
    cr = sum(t['amount'] for t in transactions if t['type'] == 'cr')
    dr = sum(t['amount'] for t in transactions if t['type'] == 'dr')
    return jsonify({
        'total_balance': cr - dr,
        'total_income': cr,
        'total_expenses': dr,
        'transaction_count': len(transactions)
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
