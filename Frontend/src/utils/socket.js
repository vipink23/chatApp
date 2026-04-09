import { io } from 'socket.io-client';

let socket;

export const initiateSocket = (token) => {
  if (!socket) {
    socket = io('http://localhost:5000', {
      auth: {
        token
      }
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    throw new Error('Socket not initialized');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
