import asyncio
import json
import random
import websockets
from datetime import datetime

# --- Fake Train State for Testing ---
# Now using a dictionary for easier access by ID
trains = {
    1: {"speed": 300, "delay": 0},
    2: {"speed": 250, "delay": 1.2}
}

clients = set()

# Asynchronous function to change a train's state
async def update_train_speed(train_id, new_speed, duration=None):
    """
    Sets a train's speed, waits for a duration, then reverts it.
    """
    if train_id in trains:
        train_before = trains[train_id]['speed']
        trains[train_id]['speed'] = new_speed
        print(f"Train {train_id} speed changed from {train_before} to {new_speed}.")
        
        # If a duration is specified, hold the speed and then revert
        if duration:
            await asyncio.sleep(duration)
            trains[train_id]['speed'] = train_before
            print(f"Train {train_id} speed reverted to {train_before}.")

async def send_state():
    """Periodically send fake state + suggestions to all clients."""
    while True:
        # Prepare the state message to be sent
        state = {
            "type": "state_update",
            "data": {
                "timestamp": datetime.now().isoformat(),
                "step": 0,
                # Convert the dictionary back to a list of dicts for the front end
                "trains": [{"id": k, **v} for k, v in trains.items()],
                "signals": {},
                "metrics": {
                    "conflicts_prevented": 0,
                    "delays_mitigated": 0,
                    "on_time_arrivals": 0,
                    "total_delays": 0,
                    "system_efficiency": 1,
                },
                "suggestions": generate_fake_suggestions(),
                "delay_predictions": {},
                "network": {"congestion": 0.1, "throughput": 0, "cascade_factor": 1},
            },
        }
        if clients:
            msg = json.dumps(state)
            await asyncio.gather(*(client.send(msg) for client in clients))
        await asyncio.sleep(3)  # every 3 seconds

def generate_fake_suggestions():
    """Return random fake suggestions for trains."""
    actions = ["slow_down", "speed_up", "hold_at_signal"]
    return [
        {
            "train_id": random.choice(list(trains.keys())),
            "action": random.choice(actions),
            "confidence": round(random.uniform(0.6, 0.99), 2)
        }
        for _ in range(random.randint(1, 3))
    ]

async def handler(websocket):
    clients.add(websocket)
    print("Client connected:", websocket.remote_address)
    try:
        async for message in websocket:
            data = json.loads(message)
            print("[Server] Received:", data)

            if data.get("type") == "user_action":
                train_id = data['data']['train_id']
                decision = data['data']['decision']
                
                print(f"User decision received for Train {train_id}: {decision}")

                if decision == "accept":
                    # Create a new task to handle the train's stop sequence
                    asyncio.create_task(update_train_speed(train_id, 0, 5))
                    
                elif decision == "reject":
                    # You can add logic here for the 'slide right' action
                    # For now, we'll just log it
                    print(f"User dismissed suggestion for Train {train_id}.")

            await websocket.send(json.dumps({"type": "ack", "data": {"status": "ok"}}))
    finally:
        clients.remove(websocket)

async def main():
    # The port number in your JavaScript code is 8765, but the Python server uses 8765.
    # We'll use 8765 for this example, but make sure to match them.
    # You can change the port here or in your JavaScript file.
    async with websockets.serve(handler, "localhost", 8765):
        print("WebSocket server started on ws://localhost:8765")
        await send_state()

if __name__ == "__main__":
    asyncio.run(main())