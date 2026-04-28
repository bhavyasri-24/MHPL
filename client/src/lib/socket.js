import { io } from 'socket.io-client'

let socketInstance = null

export function connectSocket(token) {
  if (!token) {
    return null
  }

  if (socketInstance) {
    socketInstance.disconnect()
  }

  socketInstance = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    transports: ['websocket'],
    auth: { token },
  })

  return socketInstance
}

export function getSocket() {
  return socketInstance
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect()
    socketInstance = null
  }
}
