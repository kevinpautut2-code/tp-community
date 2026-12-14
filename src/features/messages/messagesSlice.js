import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiRequest } from '../../services/api'

export const loadMessages = createAsyncThunk(
  'messages/load',
  async (type = 'received', { rejectWithValue }) => {
    try {
      const q = type === 'sent' ? '?type=sent' : ''
      return await apiRequest(`/messages/index.php${q}`)
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const sendMessage = createAsyncThunk(
  'messages/send',
  async ({ receiver_id, message }, { rejectWithValue }) => {
    try {
      return await apiRequest('/messages/send.php', {
        method: 'POST',
        body: JSON.stringify({ receiver_id, message }),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

const messagesSlice = createSlice({
  name: 'messages',
  initialState: {
    messages: [],
    filter: 'received',
    loading: false,
    error: null,
  },
  reducers: {
    setMessageFilter(state, action) {
      state.filter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMessages.pending, (state) => {
        state.loading = true
      })
      .addCase(loadMessages.fulfilled, (state, action) => {
        state.loading = false
        state.messages = action.payload.messages || action.payload.data || []
      })
      .addCase(loadMessages.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { setMessageFilter } = messagesSlice.actions
export default messagesSlice.reducer