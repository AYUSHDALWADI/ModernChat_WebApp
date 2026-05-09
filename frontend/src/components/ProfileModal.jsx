
// import React, { useState, useEffect, useRef } from 'react';
// import { X, Loader2, Mail, Calendar, Edit2, Camera, Info } from 'lucide-react';
// import api from '../api/axios';
// import { useAuthStore } from '../store/authStore';

// const ProfileModal = ({ isOpen, onClose, userId }) => {
//   const { user, setUser } = useAuthStore();

//   const [profile, setProfile] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   const [name, setName] = useState('');
//   const [bio, setBio] = useState('');
//   const [dob, setDob] = useState('');
//   const [avatar, setAvatar] = useState('');

//   const fileInputRef = useRef(null);
//   const isOwnProfile = user?._id === userId;

//   useEffect(() => {
//     if (!userId || !isOpen) return;

//     const fetchProfile = async () => {
//       try {
//         setLoading(true);
//         const { data } = await api.get(`/api/user/${userId}`);

//         setProfile(data);
//         setName(data.name || '');
//         setBio(data.bio || '');
//         setAvatar(data.avatar || '');

//         if (data.dob) {
//           setDob(new Date(data.dob).toISOString().split('T')[0]);
//         }
//       } catch (err) {
//         console.log(err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     setIsEditing(false);
//     fetchProfile();
//   }, [userId, isOpen]);

//   const handleAvatarChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const preview = URL.createObjectURL(file);
//     setAvatar(preview);
//   };

//   const handleSave = async () => {
//     try {
//       setSubmitting(true);

//       const res = await api.put('/api/user/profile', {
//         name,
//         bio,
//         avatar,
//         dob: dob ? new Date(dob).toISOString() : null,
//       });

//       const updatedUser = {
//         ...user,
//         ...res.data,
//         token: user.token,
//       };

//       setProfile(updatedUser);
//       setUser(updatedUser);
//       localStorage.setItem('userInfo', JSON.stringify(updatedUser));

//       setIsEditing(false);
//     } catch (err) {
//       console.log(err);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">

//       <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden">

//         {/* HEADER */}
//         <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">
//           <button
//             onClick={onClose}
//             className="absolute top-4 right-4 bg-black/30 hover:bg-black/50 p-2 rounded-full text-white"
//           >
//             <X size={18} />
//           </button>

//           {isOwnProfile && !isEditing && (
//             <button
//               onClick={() => setIsEditing(true)}
//               className="absolute top-4 left-4 bg-black/30 hover:bg-black/50 p-2 rounded-full text-white"
//             >
//               <Edit2 size={16} />
//             </button>
//           )}
//         </div>

//         {/* CONTENT */}
//         <div className="px-6 pb-8 -mt-14 flex flex-col items-center">

//           {/* AVATAR */}
//           <div className="relative group">
//             <img
//               src={
//                 avatar ||
//                 profile?.avatar ||
//                 user?.avatar ||
//                 "https://ui-avatars.com/api/?name=User"
//               }
//               alt="avatar"
//               className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
//             />

//             {isEditing && (
//               <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition">
//                 <Camera className="text-white" />
//                 <input
//                   type="file"
//                   ref={fileInputRef}
//                   onChange={handleAvatarChange}
//                   className="hidden"
//                 />
//               </label>
//             )}
//           </div>

//           {/* LOADING */}
//           {loading ? (
//             <Loader2 className="animate-spin text-white mt-6" />
//           ) : (
//             <div className="w-full mt-6">

//               {!isEditing ? (
//                 <>
//                   <h2 className="text-2xl font-bold text-white text-center">
//                     {profile?.name}
//                   </h2>

//                   <div className="mt-5 space-y-3">

//                     {profile?.bio && (
//                       <div className="bg-white/10 p-3 rounded-xl flex gap-2 text-white">
//                         <Info size={16} />
//                         {profile.bio}
//                       </div>
//                     )}

//                     <div className="bg-white/10 p-3 rounded-xl flex gap-2 text-white">
//                       <Mail size={16} />
//                       {profile?.email}
//                     </div>

//                     <div className="bg-white/10 p-3 rounded-xl flex gap-2 text-white">
//                       <Calendar size={16} />
//                       {profile?.dob
//                         ? new Date(profile.dob).toLocaleDateString()
//                         : new Date(profile?.createdAt).toLocaleDateString()}
//                     </div>
//                   </div>
//                 </>
//               ) : (
//                 <div className="space-y-3">

//                   <input
//                     value={name}
//                     onChange={(e) => setName(e.target.value)}
//                     placeholder="Name"
//                     className="w-full p-3 rounded-xl bg-white/10 text-white outline-none border border-white/20 focus:border-blue-400"
//                   />

//                   <input
//                     value={avatar}
//                     onChange={(e) => setAvatar(e.target.value)}
//                     placeholder="Avatar URL"
//                     className="w-full p-3 rounded-xl bg-white/10 text-white outline-none border border-white/20 focus:border-blue-400"
//                   />

//                   <textarea
//                     value={bio}
//                     onChange={(e) => setBio(e.target.value)}
//                     placeholder="Bio"
//                     className="w-full p-3 rounded-xl bg-white/10 text-white outline-none border border-white/20 focus:border-blue-400"
//                   />

//                   <input
//                     type="date"
//                     value={dob}
//                     onChange={(e) => setDob(e.target.value)}
//                     className="w-full p-3 rounded-xl bg-white/10 text-white outline-none border border-white/20"
//                   />

//                   <div className="flex gap-3 pt-2">
//                     <button
//                       onClick={() => setIsEditing(false)}
//                       className="flex-1 bg-gray-500 hover:bg-gray-600 text-white p-3 rounded-xl"
//                     >
//                       Cancel
//                     </button>

//                     <button
//                       onClick={handleSave}
//                       className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl"
//                     >
//                       {submitting ? "Saving..." : "Save"}
//                     </button>
//                   </div>

//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfileModal;


import React, { useState, useEffect } from 'react';
import { X, Mail, Calendar, Edit2, Info } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

const ProfileModal = ({ isOpen, onClose, userId }) => {
  const { user, setUser } = useAuthStore();

  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [dob, setDob] = useState('');
  const [avatar, setAvatar] = useState('');

  const isOwnProfile = user?._id === userId;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;

      const { data } = await api.get(`/api/user/${userId}`);

      setProfile(data);
      setName(data.name || '');
      setBio(data.bio || '');
      setAvatar(data.avatar || '');

      if (data.dob) {
        setDob(new Date(data.dob).toISOString().split('T')[0]);
      }
    };

    if (isOpen) fetchProfile();
  }, [userId, isOpen]);

  const handleSave = async () => {
    const res = await api.put('/api/user/profile', {
      name,
      bio,
      dob: dob ? new Date(dob).toISOString() : null,
      avatar,
    });

    const updatedUser = {
      ...user,
      ...res.data,
      token: user.token,
    };

    setUser(updatedUser);
    setProfile(updatedUser);
    localStorage.setItem('userInfo', JSON.stringify(updatedUser));

    setIsEditing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center 
    bg-black/60 backdrop-blur-lg">

      {/* CARD */}
      <div className="relative w-full max-w-sm rounded-3xl 
      bg-white/5 backdrop-blur-2xl border border-white/20 
      shadow-[0_10px_40px_rgba(0,0,0,0.7)] overflow-visible">

        {/* HEADER */}
        <div className="h-28 rounded-t-3xl 
        bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">

          {/* EDIT */}
          {isOwnProfile && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="absolute left-4 top-4 z-20 
              bg-black/40 hover:bg-black/60 
              p-2 rounded-full text-white transition"
            >
              <Edit2 size={16} />
            </button>
          )}

          {/* CLOSE */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-20 
            bg-black/40 hover:bg-black/60 
            p-2 rounded-full text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* AVATAR (FIXED PROPERLY) */}
        <div className="flex justify-center -mt-12 relative z-30">
  <div className="relative group cursor-pointer">

    {/* IMAGE */}
    <img
      src={
        profile?.avatar ||
        user?.avatar ||
        `https://ui-avatars.com/api/?name=${profile?.name || 'User'}`
      }
      alt="avatar"
      className="w-24 h-24 rounded-full border-4 border-white 
      shadow-xl object-cover bg-gray-700"
    />

    {/* CLICK OVERLAY */}
    {isEditing && (
      <label className="absolute inset-0 flex items-center justify-center 
      bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition cursor-pointer">

        <span className="text-xs text-white">Change</span>

        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onloadend = () => {
              setAvatar(reader.result); // preview image
            };
            reader.readAsDataURL(file);
          }}
        />
      </label>
    )}

  </div>
</div>

        {/* CONTENT */}
        <div className="px-6 pb-6 pt-3 text-white">

          <h2 className="text-center text-xl font-semibold mb-4 tracking-wide">
            {profile?.name}
          </h2>

          {!isEditing ? (
            <div className="space-y-3">

              {/* BIO */}
              <div className="bg-white/10 p-3 rounded-xl flex gap-3 items-center backdrop-blur-md">
                <Info size={16} className="text-green-400" />
                <div>
                  <p className="text-xs text-gray-300">Bio</p>
                  <p className="text-sm">{profile?.bio || "No bio"}</p>
                </div>
              </div>

              {/* EMAIL */}
              <div className="bg-white/10 p-3 rounded-xl flex gap-3 items-center backdrop-blur-md">
                <Mail size={16} className="text-blue-400" />
                <div>
                  <p className="text-xs text-gray-300">Email</p>
                  <p className="text-sm">{profile?.email}</p>
                </div>
              </div>

              {/* DOB */}
              <div className="bg-white/10 p-3 rounded-xl flex gap-3 items-center backdrop-blur-md">
                <Calendar size={16} className="text-purple-400" />
                <div>
                  <p className="text-xs text-gray-300">Date of Birth</p>
                  <p className="text-sm">
                    {profile?.dob
                      ? new Date(profile.dob).toLocaleDateString()
                      : "Not set"}
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="space-y-3">

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full p-2 rounded-lg bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-purple-400"
              />

              <input
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="Avatar URL"
                className="w-full p-2 rounded-lg bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-purple-400"
              />

              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Bio"
                className="w-full p-2 rounded-lg bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-purple-400"
              />

              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full p-2 rounded-lg bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-purple-400"
              />

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2 bg-gray-500/30 rounded-lg hover:bg-gray-500/50 transition"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  className="flex-1 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 
                  rounded-lg hover:scale-105 transition"
                >
                  Save
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;