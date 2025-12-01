import { createSlice, PayloadAction } from '@reduxjs/toolkit'

type RoomState = {
  roomId: string | null
  code: string
  suggestion: string | null
}

const initialState: RoomState = { roomId: null, code: '', suggestion: null }

const slice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setRoomId(state, action: PayloadAction<string>) { state.roomId = action.payload },
    setCode(state, action: PayloadAction<string>) { state.code = action.payload },
    setSuggestion(state, action: PayloadAction<string | null>) { state.suggestion = action.payload },
  }
})

export const { setRoomId, setCode, setSuggestion } = slice.actions
export default slice.reducer
