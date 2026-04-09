import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { initiateSocket, disconnectSocket, getSocket } from '../utils/socket';
import { setOnlineUsers, addMessage, setTypingUser } from '../store/slices/chatSlice';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

const Home = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector(state => state.auth);
  const { activeChatUser } = useSelector(state => state.chat);
  useEffect(() => {
    if (token) {
      const socket = initiateSocket(token);
      socket.on('user-online', (usersArray) => {
        dispatch(setOnlineUsers(usersArray));
      });
      socket.on('user-offline', (userId) => {
        // We get a fresh array later, but could manually filter
      });
      socket.on('receive-message', (message) => {
        dispatch(addMessage(message));
        toast(`New message from user...`, { icon: '💬' });
      });
      socket.on('typing', (typerId) => {
        dispatch(setTypingUser(typerId));
      });
      socket.on('stop-typing', () => {
        dispatch(setTypingUser(null));
      });
      return () => {
        socket.off('user-online');
        socket.off('user-offline');
        socket.off('receive-message');
        socket.off('typing');
        socket.off('stop-typing');
        disconnectSocket();
      };
    }
  }, [token, dispatch]);

  return (
    <div className="flex h-screen w-full bg-[#121212]">
      {/* Sidebar - Chat List */}
      <div className="w-1/3 max-w-sm border-r border-[#2d2d2d] flex flex-col h-full bg-[#1e1e1e]">
        <Sidebar currentUserId={user?._id} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-[#121212]">
        {activeChatUser ? (
          <ChatWindow currentUserId={user?._id} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-xl font-semibold text-white mb-2">Welcome to RealTime Chat</h2>
              <p>Select a user from the sidebar to start a conversation</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
