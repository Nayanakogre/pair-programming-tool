import React, { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { useAppDispatch, useAppSelector } from './hooks'
import { setRoomId, setCode, setSuggestion } from './slices/roomSlice'
import axios from 'axios'

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'

function useDebounced(cb: Function, delay=600){
  const t = useRef<number | null>(null)
  return (...args: any[])=>{
    if(t.current) window.clearTimeout(t.current)
    t.current = window.setTimeout(()=> cb(...args), delay)
  }
}

export default function App(){
  const dispatch = useAppDispatch()
  const { roomId, code, suggestion } = useAppSelector(s => s.room)
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [localRoomInput, setLocalRoomInput] = useState('')

  useEffect(()=> {
    // auto create room if none
    async function createRoom(){
      const res = await axios.post(`${BACKEND}/rooms`)
      dispatch(setRoomId(res.data.roomId))
      setLocalRoomInput(res.data.roomId)
    }
    if(!roomId) createRoom()
  }, [])

  useEffect(()=> {
    if(!roomId) return
    const socket = new WebSocket(`${BACKEND.replace('http','ws')}/ws/${roomId}`)
    socket.onopen = ()=> console.log('ws open')
    socket.onmessage = (evt)=> {
      try{
        const payload = JSON.parse(evt.data)
        if(payload.type === 'init'){
          dispatch(setCode(payload.code||''))
        } else if(payload.type === 'update'){
          dispatch(setCode(payload.code||''))
        }
      }catch(e){ console.log('non-json', evt.data) }
    }
    setWs(socket)
    return ()=> socket.close()
  }, [roomId])

  const sendUpdate = (newCode: string)=>{
    if(ws && ws.readyState === WebSocket.OPEN){
      ws.send(JSON.stringify({type:'update', code: newCode}))
    }
  }

  const debouncedAutocomplete = useDebounced(async (currentCode: string, pos: number)=>{
    try{
      const res = await axios.post(`${BACKEND}/autocomplete`, { code: currentCode, cursorPosition: pos, language: "python" })
      dispatch(setSuggestion(res.data.suggestion))
    }catch(e){ console.error(e) }
  }, 600)

  return (
    <div style={{height: '100vh', display: 'flex', flexDirection: 'column'}}>
      <div style={{padding: 8, display: 'flex', gap: 8, alignItems: 'center'}}>
        <label>Room:</label>
        <input value={localRoomInput} onChange={e=> setLocalRoomInput(e.target.value)} style={{width:220}}/>
        <button onClick={()=>{ if(localRoomInput) dispatch(setRoomId(localRoomInput)) }}>Join</button>
        <div style={{marginLeft: 'auto'}}>RoomId: <b>{roomId}</b></div>
      </div>
      <div style={{flex:1}}>
        <Editor
          height="100%"
          defaultLanguage="python"
          value={code}
          onChange={(val)=> {
            const v = val || ''
            dispatch(setCode(v))
            sendUpdate(v)
            // send autocomplete
            const pos = v.length
            debouncedAutocomplete(v, pos)
          }}
        />
      </div>
      <div style={{padding:8, borderTop:'1px solid #ddd', background:'#fafafa'}}>
        <strong>Suggestion:</strong>
        <pre style={{whiteSpace:'pre-wrap'}}>{suggestion||'—'}</pre>
      </div>
    </div>
  )
}
