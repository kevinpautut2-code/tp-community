import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiRequest } from '../../services/api'

export const loadSkills = createAsyncThunk('skills/load', async (userId, { rejectWithValue }) => {
  try {
    const q = userId ? `?user_id=${userId}` : ''
    return await apiRequest(`/skills/index.php${q}`)
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const addSkill = createAsyncThunk('skills/add', async (data, { rejectWithValue }) => {
  try {
    return await apiRequest('/skills/store.php', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

const skillsSlice = createSlice({
  name: 'skills',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSkills.pending, (state) => {
        state.loading = true
      })
      .addCase(loadSkills.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload.skills || action.payload.data || action.payload || []
      })
      .addCase(loadSkills.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(addSkill.fulfilled, (state, action) => {
        const skill = action.payload.skill || action.payload.data
        if (skill) state.list.push(skill)
      })
  },
})

export default skillsSlice.reducer