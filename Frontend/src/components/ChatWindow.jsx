import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setMessages, setMessagesLoading, addMessage } from '../store/slices/chatSlice';
import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
import { getSocket } from '../utils/socket';
import { Send, User as UserIcon } from 'lucide-react';
import Loader from './Loader';

const ChatWindow = ({ currentUserId }) => {
  const dispatch = useDispatch();
  const { activeChatUser, messages, isMessagesLoading, typingUser, onlineUsers } = useSelector(state => state.chat);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  useEffect(() => {
    const fetchMessages = async () => {
      dispatch(setMessagesLoading(true));
      try {
        const response = await axiosInstance.get(`/messages/${activeChatUser._id}`);
        dispatch(setMessages(response.data));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to fetch messages');
        dispatch(setMessagesLoading(false));
      }
    };
    if (activeChatUser) {
      fetchMessages();
    }
  }, [activeChatUser, dispatch]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    try {
      const socket = getSocket();
      socket.emit('typing', activeChatUser._id);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop-typing', activeChatUser._id);
      }, 2000);
    } catch (err) {
      console.log(err,'err');
      
    }
  };
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatUser) return;
    try {
      const socket = getSocket();
      socket.emit('send-message', {
        receiverId: activeChatUser._id,
        message: newMessage
      });
      const optimisticMessage = {
        _id: Date.now().toString(),
        sender: currentUserId,
        receiver: activeChatUser._id,
        message: newMessage,
        createdAt: new Date().toISOString()
      };
      dispatch(addMessage(optimisticMessage));
      socket.emit('stop-typing', activeChatUser._id);
      setNewMessage('');
    } catch (error) {
      console.error(error);
    }
  };
  const isOnline = onlineUsers.includes(activeChatUser?._id);
  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="p-4 border-b border-[#2d2d2d] bg-[#1a1a1a] flex items-center shadow-sm z-10">
        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden mr-3">
          {activeChatUser?.avatar ? (
            <img src={activeChatUser.avatar} alt="Avatar" />
          ) : (
            <UserIcon className="text-gray-400" />
          )}
        </div>
        <div>
          <h2 className="font-semibold text-gray-100">{activeChatUser?.name}</h2>
          <p className={`text-xs ${isOnline ? 'text-green-400' : 'text-gray-500'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#121212]">
        {isMessagesLoading ? (
          <div className="h-full flex items-center justify-center"><Loader /></div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender === currentUserId;
            return (
              <div key={msg._id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 shadow-sm ${isMe
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-[#2a2a2a] text-gray-100 border border-[#3d3d3d] rounded-bl-sm'
                    }`}
                >
                  <p>{msg.message}</p>
                  <span className={`text-[10px] block mt-1 ${isMe ? 'text-blue-200' : 'text-gray-500'} text-right`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {typingUser === activeChatUser._id && (
          <div className="flex justify-start">
            <div className="bg-[#2a2a2a] rounded-2xl py-2 px-4 shadow-sm border border-[#3d3d3d] rounded-bl-sm flex items-center space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="p-4 bg-[#1a1a1a] border-t border-[#2d2d2d] flex items-center space-x-3 z-10">
        <input
          type="text"
          value={newMessage}
          onChange={handleTyping}
          placeholder="Type a message..."
          className="flex-1 bg-[#2a2a2a] border border-[#3d3d3d] text-white rounded-full px-5 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={20} className="ml-1" />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
