import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUsers, setUsersLoading, setActiveChatUser } from '../store/slices/chatSlice';
import { logout } from '../store/slices/authSlice';
import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
import { LogOut, User as UserIcon } from 'lucide-react';
import Loader from './Loader';

const Sidebar = ({ currentUserId }) => {
  const dispatch = useDispatch();
  const { users, isUsersLoading, activeChatUser, onlineUsers } = useSelector(state => state.chat);
  const { user: currentUser } = useSelector(state => state.auth);

  useEffect(() => {
    const fetchUsers = async () => {
      dispatch(setUsersLoading(true));
      try {
        const response = await axiosInstance.get('/users');
        dispatch(setUsers(response.data));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to fetch users');
        dispatch(setUsersLoading(false));
      }
    };
    fetchUsers();
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header Profile */}
      <div className="p-4 border-b border-[#2d2d2d] flex items-center justify-between bg-[#1a1a1a]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
            {currentUser?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-white">{currentUser?.name}</h3>
            <span className="text-xs text-green-400">Online</span>
          </div>
        </div>
        <button onClick={handleLogout} className="p-2 hover:bg-[#2d2d2d] rounded-full transition text-gray-400 hover:text-white">
          <LogOut size={20} />
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {isUsersLoading ? (
          <div className="mt-10"><Loader /></div>
        ) : users.length === 0 ? (
          <div className="p-6 text-center text-gray-500">No users found.</div>
        ) : (
          users.map((u) => {
            const isOnline = onlineUsers.includes(u._id);
            const isActive = activeChatUser?._id === u._id;
            
            return (
              <div 
                key={u._id}
                onClick={() => dispatch(setActiveChatUser(u))}
                className={`flex items-center p-4 cursor-pointer border-b border-[#2d2d2d]/30 transition ${
                  isActive ? 'bg-[#2a2a2a]' : 'hover:bg-[#222222]'
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-gray-300 overflow-hidden">
                    {u.avatar ? <img src={u.avatar} alt={u.name} /> : <UserIcon size={24} />}
                  </div>
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#1e1e1e]"></div>
                  )}
                </div>
                
                <div className="ml-4 flex-1 overflow-hidden">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-medium text-gray-200 truncate">{u.name}</h4>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sidebar;
