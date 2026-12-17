import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiRequest } from '../../services/api'

function buildQuery(filters) {
  const params = new URLSearchParams()
  Object.entries(filters || {}).forEach(([k, v]) => {
    if (v !== '' && v != null) params.append(k, v)
  })
  const q = params.toString()
  return q ? `?${q}` : ''
}

export const fetchEvents = createAsyncThunk('events/fetch', async (filters, { rejectWithValue }) => {
  try {
    return await apiRequest(`/events/index.php${buildQuery(filters)}`)
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const createEvent = createAsyncThunk('events/create', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest('/events/store.php', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload.events || action.payload.data || []
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export default eventsSlice.reducer