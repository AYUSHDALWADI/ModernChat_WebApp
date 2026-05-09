import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';
import { MessageSquare, Upload } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();

  const handleUpload = async (pic) => {
    setLoading(true);
    if (pic === undefined) {
      setError('Please Select an Image');
      setLoading(false);
      return;
    }

    if (pic.type === 'image/jpeg' || pic.type === 'image/png') {
      const data = new FormData();
      data.append('file', pic);
      data.append('upload_preset', 'chat-app');
      data.append('cloud_name', 'djc1nquxy'); // placeholder or to be configured

      try {
        // As Cloudinary credentials might not be configured yet, we will mock or bypass for now
        // Normally:
        // const res = await axios.post('https://api.cloudinary.com/v1_1/YOUR_CLOUD/image/upload', data)
        // setAvatar(res.data.url.toString())
        
        // Mock fallback simply doesn't set avatar, will use default in backend
        setAvatar(null);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    } else {
      setError('Please Select an Image (JPEG/PNG)');
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const config = { headers: { 'Content-type': 'application/json' } };
      const { data } = await axios.post(
        'http://localhost:5000/api/user',
        { name, email, password, avatar },
        config
      );
      setUser(data);
      navigate('/chats');
    } catch (error) {
      setError(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-10 sm:px-0">
      <div className="w-full max-w-md rounded-2xl bg-secondary/30 p-8 shadow-2xl backdrop-blur-xl border border-white/5 relative overflow-hidden">
        {/* Aesthetic Blobs behind the card content */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl" />
        
        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 mb-6 shadow-lg shadow-blue-500/30 ring-1 ring-white/10 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent"></div>
             <MessageSquare className="text-white h-7 w-7 relative z-10" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground mb-2">Create an account</h2>
          <p className="text-sm text-muted-foreground text-center">Join us and start chatting</p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-500/10 p-4 text-sm text-red-500 border border-red-500/20 flex items-center gap-2 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5 relative z-10">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground ml-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="block w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all sm:text-sm"
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground ml-1">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="block w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all sm:text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all sm:text-sm"
              placeholder="••••••••"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground ml-1">Profile Avatar (Optional)</label>
            <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border rounded-xl cursor-pointer bg-background/50 hover:bg-background transition-all group overflow-hidden relative">
                    {avatar ? (
                        <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                            <span className="text-sm font-semibold text-blue-500">Image Ready ✅</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-6 h-6 mb-2 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                            <p className="mb-1 text-xs text-muted-foreground"><span className="font-semibold text-foreground group-hover:text-blue-500 transition-colors">Click to upload</span> or drag and drop</p>
                        </div>
                    )}
                    <input id="dropzone-file" type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e.target.files[0])} />
                </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`mt-6 flex w-full justify-center items-center rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg hover:shadow-blue-500/25 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-200 ${loading ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
          >
            {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : 'Sign up'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground relative z-10">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-500 hover:text-blue-400 transition-colors">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
