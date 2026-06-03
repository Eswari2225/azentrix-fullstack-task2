import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('azentrix_token')
    // If VITE_SOCKET_URL is not set, default to the current page origin so the
    // Vite dev server proxy ('/socket.io') can be used during development.
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin
    console.debug('[Socket] connecting to', socketUrl)

    // Use polling first to improve compatibility with proxies and development servers.
    // Polling will upgrade to websocket if the network allows it.
    const socket = io(socketUrl, {
      auth: { token },
      transports: ['polling', 'websocket'],
      withCredentials: true,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.info('[Socket] connected', socket.id)
      setConnected(true)
      socket.emit('join:board')
    })

    socket.on('disconnect', (reason) => {
      console.info('[Socket] disconnected', reason)
      setConnected(false)
    })

    socket.on('connect_error', (err) => {
      console.warn('[Socket] connect_error', err && err.message ? err.message : err)
    })

    socket.on('reconnect_attempt', (attempt) => {
      console.info('[Socket] reconnect_attempt', attempt)
    })

    socket.on('reconnect_failed', () => {
      console.warn('[Socket] reconnect_failed')
    })

    socket.on('error', (err) => {
      console.error('[Socket] error', err)
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [])

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used within SocketProvider')
  return ctx
}
