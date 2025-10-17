# 📡 Mini Compete API — cURL Examples

Base URL (Local):http://localhost:3000/api

Base URL (Docker):http://backend:3000/api


---

## 🔐 1️⃣ Signup

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "User1",
    "email": "user1@example.com",
    "password": "pass123",
    "role": "participant"
  }'


🔑 2️⃣ Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user1@example.com",
    "password": "pass123"
  }'
Response:
You’ll get a jwt_token — copy it for the next steps.


🏆 3️⃣ Create Competition (Organizer Only)
curl -X POST http://localhost:3000/api/competitions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "title": "Competition 1",
    "description": "Description of competition",
    "capacity": 10,
    "regDeadline": "2025-12-31T23:59:59.000Z"
  }'


📜 4️⃣ Get All Competitions
curl http://localhost:3000/api/competitions


📝 5️⃣ Register for Competition (Idempotent)
curl -X POST http://localhost:3000/api/competitions/1/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Idempotency-Key: abc123" \
  -d '{}'

🧠 Note:
The Idempotency-Key prevents duplicate registrations — sending the same key twice returns the same registration result instead of duplicating.



📬 6️⃣ Mailbox (Registration Confirmation)
curl http://localhost:3000/api/mailbox \
  -H "Authorization: Bearer <JWT_TOKEN>"

🧾 Output:
List of registration confirmation messages or competition updates received.



✅ Quick Notes

Replace <JWT_TOKEN> with your actual token from Login.
Change the competition ID (1) as per your database entry.
Use backend instead of localhost when testing inside Docker.