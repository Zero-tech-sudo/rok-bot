from fastapi import FastAPI, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import random

app = FastAPI(title="Farmoria API")

# --- Models ---
class Bot(BaseModel):
    id: str
    name: str
    status: str  # 'farming' or 'idle'
    region: str
    resources_per_hour: int
    last_sync: datetime

class User(BaseModel):
    username: str
    email: str
    governor_name: Optional[str] = None

# --- Mock Data ---
MOCK_BOTS = [
    {"id": "1", "name": "King_Slayer_01", "status": "farming", "region": "Kingdom 2405", "resources_per_hour": 150000, "last_sync": datetime.now()},
    {"id": "2", "name": "FarmBot_99", "status": "idle", "region": "Kingdom 2405", "resources_per_hour": 0, "last_sync": datetime.now()},
]

# --- Auth Simulation (JWT placeholder) ---
def get_current_user():
    # In a real app, verify JWT here
    return {"username": "admin"}

# --- Endpoints ---
@app.get("/api/bots", response_model=List[Bot])
async def get_bots(current_user: dict = Depends(get_current_user)):
    """Returns a list of active bots for the logged-in user."""
    return MOCK_BOTS

@app.get("/api/stats")
async def get_global_stats():
    """Returns simulated live resource generation stats."""
    return {
        "total_active": len([b for b in MOCK_BOTS if b["status"] == "farming"]),
        "total_yield_hr": sum(b["resources_per_hour"] for b in MOCK_BOTS),
        "live_rss_count": 850000 + random.randint(100, 1000)
    }

@app.post("/api/bots/{bot_id}/stop")
async def stop_bot(bot_id: str):
    for bot in MOCK_BOTS:
        if bot["id"] == bot_id:
            bot["status"] = "idle"
            bot["resources_per_hour"] = 0
            return {"status": "success"}
    raise HTTPException(status_code=404, detail="Bot not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)