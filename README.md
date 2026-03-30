# LLM Evaluator and Performance Monitoring

A comprehensive platform for evaluating, monitoring, and comparing Large Language Model (LLM) powered applications. Track model performance, run regression tests, and ensure quality across LLM releases.

## 🎯 Features

- **Test Case Management**: Create and manage test cases for evaluating LLM responses
- **Prompt Management**: Store and version different prompts with configurations
- **Experiment Tracking**: Run experiments to evaluate different prompts or models
- **Regression Analysis**: Compare model performance across versions and detect regressions
- **Performance Monitoring**: Track key metrics and performance indicators
- **API-First Architecture**: RESTful API for seamless integration
- **OpenTelemetry Integration**: Built-in observability for monitoring and tracing

## 🏗️ Tech Stack

### Backend
- **Framework**: FastAPI
- **Database**: SQLModel/SQLAlchemy with PostgreSQL
- **async/await**: AsyncPG for async database operations
- **Observability**: OpenTelemetry
- **Server**: Uvicorn
- **Migrations**: Alembic

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Linting**: ESLint

## 📋 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/              # API route handlers
│   │   │   ├── experiments.py
│   │   │   ├── prompts.py
│   │   │   ├── regression.py
│   │   │   └── test_cases.py
│   │   ├── db/               # Database configuration
│   │   │   ├── database.py
│   │   │   └── models.py
│   │   ├── services/         # Business logic
│   │   │   ├── evaluator.py
│   │   │   └── llm_client.py
│   │   ├── schemas/          # Pydantic models
│   │   ├── jobs/             # Background jobs
│   │   └── main.py           # FastAPI app initialization
│   ├── requirements.txt       # Python dependencies
│   ├── run.py                # Entry point
│   └── .env                  # Environment variables
├── frontend/
│   ├── src/
│   │   ├── pages/            # Page components
│   │   │   ├── Experiments.tsx
│   │   │   ├── Prompts.tsx
│   │   │   ├── TestCases.tsx
│   │   │   ├── RunResults.tsx
│   │   │   └── CompareRuns.tsx
│   │   ├── lib/              # Utilities
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+ (for production) or SQLite (for development)
- Git

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/jay-1806/LLM-Evaluator-and-Performance-Monitoring.git
   cd LLM-Evaluator-and-Performance-Monitoring/backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```
   GROQ_API_KEY=your_api_key_here
   DATABASE_URL=postgresql+asyncpg://user:password@localhost/llm_evaluator
   ```

5. **Initialize database**
   ```bash
   # Run migrations (if using Alembic)
   alembic upgrade head
   ```

6. **Start the backend server**
   ```bash
   python run.py
   ```
   The API will be available at `http://localhost:8000`
   - API Documentation: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`

4. **Build for production**
   ```bash
   npm run build
   ```

## 📚 API Endpoints

### Test Cases
- `GET /api/test-cases` - List all test cases
- `POST /api/test-cases` - Create new test case
- `GET /api/test-cases/{id}` - Get test case details
- `PUT /api/test-cases/{id}` - Update test case
- `DELETE /api/test-cases/{id}` - Delete test case

### Prompts
- `GET /api/prompts` - List all prompts
- `POST /api/prompts` - Create new prompt
- `GET /api/prompts/{id}` - Get prompt details
- `PUT /api/prompts/{id}` - Update prompt
- `DELETE /api/prompts/{id}` - Delete prompt

### Experiments
- `GET /api/experiments` - List all experiments
- `POST /api/experiments` - Create new experiment
- `GET /api/experiments/{id}` - Get experiment results
- `DELETE /api/experiments/{id}` - Delete experiment

### Regression Analysis
- `POST /api/regression/compare` - Compare two experiment runs
- `GET /api/regression/report/{id}` - Get regression report

### Health
- `GET /health` - Health check endpoint

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=postgresql+asyncpg://user:password@localhost/llm_evaluator
ENVIRONMENT=development
LOG_LEVEL=INFO
```

### Database Setup

**PostgreSQL (Recommended for Production)**
```bash
createdb llm_evaluator
export DATABASE_URL="postgresql+asyncpg://user:password@localhost/llm_evaluator"
```

**SQLite (Development)**
```bash
export DATABASE_URL="sqlite:///./llm_evaluator.db"
```

## 📊 Development

### Run Tests
```bash
# Backend
cd backend
pytest

# Frontend
cd ../frontend
npm run test
```

### Linting and Formatting
```bash
# Backend
cd backend
black .
flake8 .

# Frontend
cd ../frontend
npm run lint
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review the API docs at `/docs` when running the backend

## 🔗 Links

- **GitHub Repository**: https://github.com/jay-1806/LLM-Evaluator-and-Performance-Monitoring
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **React Docs**: https://react.dev/
- **SQLModel Docs**: https://sqlmodel.tiangolo.com/

## 📅 Project Status

- [x] Backend API implementation
- [x] Database models
- [x] Frontend pages
- [ ] Complete test coverage
- [ ] Production deployment guide
- [ ] Docker support
- [ ] API authentication

---

**Last Updated**: March 2026
