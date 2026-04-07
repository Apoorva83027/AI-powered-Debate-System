<img width="1919" height="1079" alt="Screenshot 2026-03-30 100719" src="https://github.com/user-attachments/assets/804ed1b8-d06e-47d5-a48d-9e3d3f8ed2d0" /># AI Debate System 🚀

AI-powered debate platform with real-time voice, LLMs, and evaluation.

## 🎯 Features
- **Live voice debates** with AI opponents
- **Hugging Face LLMs** for Pro/Con arguments  
- **Real-time evaluation** scoring
- **Topic selection** from 100+ debate topics
- **Export sessions** as PDF/text

## 🛠️ Tech Stack
| Frontend | Backend | Database | AI |
|----------|---------|----------|----|
| React 18 | FastAPI | SQLite | HF Transformers |

## 📋 Requirements

### Backend
```bash
Python 3.10+
```
**Dependencies** (`backend/requirements.txt`):
```
fastapi==0.111.0
uvicorn[standard]==0.30.1
sqlalchemy==2.0.30
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
httpx==0.27.0
python-multipart==0.0.9
pydantic[email]==2.7.1
python-dotenv==1.0.1
```

### Frontend
**Node.js 16+**
```bash
npm install  # in frontend/
```

### Secrets (backend/.env)
```
DATABASE_URL=sqlite:///./debate.db
SECRET_KEY=your-super-secret-key-change-in-production
HF_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```
**Get HF key**: [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)

## 🚀 Quick Start (Windows)

1. **Clone & Setup**
```bash
git clone https://github.com/YOUR_USERNAME/AI-debate-system.git
cd AI-debate-system
```

2. **Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python diagnose.py  # ✅ Check setup
```

3. **Frontend** (new terminal)
```bash
cd frontend
npm install
npm start
```

4. **Run Backend**
```bash
# In backend/ (venv activated)
start.bat  # or: uvicorn app.main:app --reload
```

**Backend**: http://localhost:8000  
**Frontend**: http://localhost:3000

## 🧪 Testing
```bash
# Backend health
curl http://localhost:8000/health

# Frontend dev: npm start
# Backend API docs: http://localhost:8000/docs
```

## 📁 Project Structure
```
AI-debate-system/
├── backend/          # FastAPI + SQLite
│   ├── app/
│   │   ├── api/      # Routes: auth, debates, messages
│   │   ├── db/       # SQLite engine
│   │   ├── models/   # Pydantic/SQLAlchemy
│   │   └── services/ # AI service, auth
│   ├── migrations/
│   └── requirements.txt
├── frontend/         # React 18
│   ├── src/
│   │   ├── pages/    # TopicSelection, DebateSession
│   │   ├── hooks/    # useAuth, useMicrophone, useTimer
│   │   └── utils/
│   └── package.json
├── .gitignore
├── README.md
└── TODO.md
```

## 🔧 Deployment

### Vercel/Netlify (Frontend)
```bash
cd frontend
npm run build
# Deploy build/ folder
```

### Render/Heroku/Railway (Backend)
1. Set env vars: `DATABASE_URL`, `SECRET_KEY`, `HF_API_KEY`
2. SQLite → PostgreSQL (change DATABASE_URL)
3. `Procfile`: `web: uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Docker (Coming Soon)
```dockerfile
# Dockerfile + docker-compose.yml planned
```

## 🤝 Contributing
1. Fork & clone
2. Create feature branch: `git checkout -b feature/amazing-idea`
3. Commit: `git commit -m "feat: add amazing idea"`
4. Push & PR: `git push origin feature/amazing-idea`

## 📄 License
MIT

## 🙏 Acknowledgments
- [FastAPI](https://fastapi.tiangolo.com/)
- [Hugging Face Transformers](https://huggingface.co/)
- [React](https://reactjs.org/)

**USER Interface Results**

**Register page :**                      

<img width="1919" height="1079" alt="Screenshot 2026-03-30 100757" src="https://github.com/user-attachments/assets/850eb3b2-4b77-4040-9534-d89c748ad117" 

**Login Page :**

<img width="1919" height="1079" alt="Screenshot 2026-03-30 100719" src="https://github.com/user-attachments/assets/927d1add-650d-4fca-9d4c-6a5fc519efba" />

**User Dashboard :**

<img width="1919" height="1079" alt="Screenshot 2026-03-30 100921" src="https://github.com/user-attachments/assets/c754c706-ffc9-4873-99a7-dcba4c860fac" />

**TopicSelection Page :**

<img width="1919" height="1079" alt="Screenshot 2026-03-30 101008" src="https://github.com/user-attachments/assets/3ba0bb24-4067-4261-bc71-a059a1274fc8" />

**DebateSession page :** with sample Debate

<img width="1919" height="1079" alt="Screenshot 2026-03-30 101533" src="https://github.com/user-attachments/assets/b6855a8a-63f2-42ad-8343-9ad379fff1af" />

**Winner \Result Page :**

<img width="1919" height="1079" alt="Screenshot 2026-03-30 101800" src="https://github.com/user-attachments/assets/5e4261dc-e821-40ce-8343-dd3a05b85eda" />

<img width="1919" height="1079" alt="Screenshot 2026-03-30 101909" src="https://github.com/user-attachments/assets/e6c7d13a-a682-4f23-a2dd-0c1018036651" />

**Dashboard after Updateing the Debate**

<img width="1919" height="1079" alt="Screenshot 2026-03-30 102050" src="https://github.com/user-attachments/assets/cfc0be26-2bfa-4b31-9fbe-0ee39fdbbd02" />

