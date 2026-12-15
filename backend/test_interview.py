import asyncio
import httpx

async def run():
    async with httpx.AsyncClient(base_url="http://127.0.0.1:8000") as c:
        # 1. Login
        r = await c.post(
            "/auth/login/swagger",
            data={"username": "test@test.com", "password": "password123"},
        )
        token = r.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Start interview
        r = await c.post("/interviews/start", json={"job_id": 1}, headers=headers)
        sid = r.json()["session"]["id"]
        print(f"Started interview with ID: {sid}")

        # 3. Send 8 messages
        for i in range(8):
            r = await c.post(
                f"/interviews/{sid}/message",
                json={"content": f"My answer {i}: I have Python and FastAPI experience."},
                headers=headers,
            )
            data = r.json()
            status = data.get("status", "unknown")
            print(f"Turn {i+1}: status={status}")
            if status == "completed":
                report = data.get("final_report", "")
                print("=== FINAL REPORT ===")
                print(report[:500] if report else "(no report)")
                break

asyncio.run(run())