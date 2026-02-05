import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { compressImage } from '../services/imageService';
import { Plus, X, Upload, User as UserIcon, Loader2 } from 'lucide-react';

interface LoginScreenProps {
  users: UserProfile[];
  onLogin: (user: UserProfile) => void;
  onCreateUser: (name: string, avatar: string) => void;
  onDeleteUser: (id: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLogin, onCreateUser, onDeleteUser }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessingImg(true);
      try {
        const compressed = await compressImage(file);
        setAvatarPreview(compressed);
      } catch (error) {
        console.error("Image processing failed", error);
        alert("Could not process image. Please try another.");
      } finally {
        setIsProcessingImg(false);
      }
    }
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    // Use a default avatar if none provided
    const finalAvatar = avatarPreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(newName)}&background=random&color=fff&size=200`;
    onCreateUser(newName, finalAvatar);
    setIsCreating(false);
    setNewName('');
    setAvatarPreview('');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10 animate-fade-in">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-2">Who's Brewing?</h1>
        <p className="text-zinc-400">Select your profile to load your coffee log.</p>
      </div>

      {/* User Grid */}
      <div className="flex flex-wrap justify-center gap-8 max-w-4xl">
        {users.map(user => (
          <div key={user.id} className="group relative flex flex-col items-center gap-3 animate-fade-in-up">
            {/* Delete Button (visible on hover) */}
            <button 
              onClick={(e) => { e.stopPropagation(); if(confirm(`Delete profile for ${user.name}?`)) onDeleteUser(user.id); }}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Avatar Card */}
            <button 
              onClick={() => onLogin(user)}
              className="relative w-32 h-32 md:w-40 md:h-40 rounded-full p-[3px] bg-gradient-to-br from-zinc-700 to-zinc-800 hover:from-blue-500 hover:to-purple-500 transition-all duration-300 transform hover:scale-110 shadow-2xl"
            >
              <div className="w-full h-full rounded-full overflow-hidden bg-black border-4 border-black relative">
                 <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                 {/* Shine effect */}
                 <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
            </button>
            <span className="text-lg font-medium text-zinc-300 group-hover:text-white transition-colors">{user.name}</span>
          </div>
        ))}

        {/* Add Profile Button */}
        <div className="flex flex-col items-center gap-3">
          <button 
            onClick={() => setIsCreating(true)}
            className="w-32 h-32 md:w-40 md:h-40 rounded-full border-2 border-dashed border-zinc-700 flex items-center justify-center text-zinc-500 hover:text-blue-400 hover:border-blue-400 hover:bg-blue-500/10 transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="w-12 h-12" />
          </button>
          <span className="text-lg font-medium text-zinc-500">Add Profile</span>
        </div>
      </div>

      {/* Create User Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-white/10 p-8 rounded-[2.5rem] w-full max-w-sm shadow-2xl animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">New Barista</h3>
              <button onClick={() => setIsCreating(false)} className="bg-zinc-800 p-2 rounded-full text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmitCreate} className="space-y-6">
              <div className="flex justify-center">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-full bg-zinc-800 border-2 border-dashed border-zinc-600 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-zinc-800 transition-all relative overflow-hidden"
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    isProcessingImg ? <Loader2 className="w-8 h-8 animate-spin text-blue-500" /> : <Upload className="w-8 h-8 text-zinc-500" />
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase ml-2">Name</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Enter name"
                  className="w-full p-4 bg-black/40 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <button 
                type="submit" 
                disabled={!newName.trim()}
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-500 disabled:opacity-50 transition-all"
              >
                Create Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginScreen;