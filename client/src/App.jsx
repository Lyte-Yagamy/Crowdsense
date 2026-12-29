import { useEffect, useState } from 'react'
import axios from 'axios';

export default function App(){
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios 
      .get('/api/health', {timeout: 5000})
      .then((res) => setHealth(res.data))
      .catch(() => setError('Cannot reach the server or database'));
  },[]);
  
  return (
    <main className="min-h-screen grid place-items-center bg-slate-100 p-4">
      <div className="rounded-xl bg-white p-6 shadow text-center">
        <h1 className="text-2xl font-bold text-slate-800">CrowdSense</h1>

        {error && <p className="mt-3 text-red-600">{error}</p>}
        {!error && !health && <p className="mt-3 text-slate-500">Checking...</p>}
        {health && (
          <p className="mt-3 text-green-700">
            Server: {health.status}, database: {health.database}
          </p>
        )}
      </div>
      </main>
  );
}