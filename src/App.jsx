import { useState, useEffect } from 'react';

const API_URL = "https://opentdb.com/api.php?amount=10&category=15&difficulty=easy&type=multiple";
const TIMER_DEFAULT = 60;

function App() {
  const [user, setUser] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(TIMER_DEFAULT);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const formatted = data.results.map(q => ({
          question: q.question,
          correct: q.correct_answer,
          options: [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5) 
        }));
        setQuestions(formatted);
      } else {
        console.error("Data soal kosong dari API");
      }
    } catch (error) {
      console.error("Error mengambil data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchQuestions();
    }
  }, [user]);

  useEffect(() => {
    if (user && !isFinished && questions.length > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [user, isFinished, questions.length]);

  const handleAnswer = (selected) => {
    const isCorrect = selected === questions[currentIndex].correct;
    const newAnswers = [...answers, isCorrect];
    const nextIndex = currentIndex + 1;

    setAnswers(newAnswers);

    if (nextIndex < questions.length) {
      setCurrentIndex(nextIndex);
    } else {
      setIsFinished(true);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const name = e.target.username.value;
    setUser(name);
  };

  const resetQuiz = () => {
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers([]);
    setTimeLeft(TIMER_DEFAULT);
    setIsFinished(false);
    fetchQuestions();
  };

  if (!user) {
    return (
      <div className="container d-flex justify-content-center align-items-center vh-100">
        <div className="card shadow p-4" style={{ width: '400px' }}>
          <h2 className="text-center mb-4 fw-bold text-primary display-6">Quiz Login</h2>
          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <input name="username" className="form-control" placeholder="Masukkan Nama Anda" required />
            </div>
            <button type="submit" className="btn btn-primary w-100">Mulai Kuis</button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <div className="mt-2">Memuat Soal...</div>
      </div>
    </div>
  );

  if (isFinished) {
    const correctCount = answers.filter(a => a === true).length;
    const totalQuestions = questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    return (
      <div className="container d-flex justify-content-center align-items-center vh-100">
        <div className="card shadow p-4 text-center border-0" style={{ width: '500px' }}>
          <h2 className="mb-3 fw-bold text-primary">Hasil Akhir</h2>
          <p className="text-muted mb-4">Selamat {user}, kamu telah menyelesaikan kuis!</p>
          
          <div className="bg-light rounded-4 p-4 mb-4">
            <h1 className="display-3 fw-bold text-success mb-0">
              {correctCount} <small className="text-muted fs-4">/ {totalQuestions}</small>
            </h1>
            <p className="fw-semibold text-secondary">Skor Kamu: {percentage}%</p>
          </div>

          <div className="row mb-4">
            <div className="col text-success">
              <div className="small">Benar</div>
              <div className="h4 fw-bold">{correctCount}</div>
            </div>
            <div className="col text-danger border-start">
              <div className="small">Salah</div>
              <div className="h4 fw-bold">{totalQuestions - correctCount}</div>
            </div>
          </div>

          <div className="d-grid gap-2">
            <button onClick={resetQuiz} className="btn btn-primary btn-lg shadow-sm">Main Lagi</button>
            <button onClick={() => window.location.reload()} className="btn btn-outline-secondary">Logout</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow border-0">
            <div className="card-header bg-white p-3">
              <div className="d-flex justify-content-between align-items-center">
                <span className="badge bg-secondary rounded-pill">Soal {currentIndex + 1} / {questions.length}</span>
                <span className={`fw-bold ${timeLeft < 10 ? 'text-danger' : 'text-primary'}`}>
                   {timeLeft} detik
                </span>
              </div>
              <div className="progress mt-3" style={{ height: '8px' }}>
                <div className="progress-bar progress-bar-striped progress-bar-animated bg-info" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
            <div className="card-body p-4">
              {currentQ ? (
                <>
                  <h5 className="card-title mb-4" dangerouslySetInnerHTML={{ __html: currentQ.question }} />
                  <div className="d-grid gap-2">
                    {currentQ.options.map((opt, i) => (
                      <button 
                        key={i} 
                        className="btn btn-outline-dark text-start py-2 px-3 border-2" 
                        onClick={() => handleAnswer(opt)}
                        dangerouslySetInnerHTML={{ __html: opt }}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-5">
                  <p>Gagal memuat soal. Periksa koneksi internet atau tunggu beberapa saat.</p>
                  <button onClick={fetchQuestions} className="btn btn-warning">Coba Lagi</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;