import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiRequest } from '../../services/api'

export const registerUser = createAsyncThunk(
  'auth/register',
  async (formData, { rejectWithValue }) => {
    try {
      return await apiRequest('/auth/register.php', {
        method: 'POST',
        body: JSON.stringify(formData),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ login, password }, { rejectWithValue }) => {
    try {
      const data = await apiRequest('/auth/login.php', {
        method: 'POST',
        body: JSON.stringify({ login, password }),
      })
      return data
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      return await apiRequest('/users/me.php')
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      return await apiRequest('/users/update.php', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await apiRequest('/auth/logout.php', { method: 'POST', body: '{}' })
    } catch (err) {
      // on déconnecte quand même côté front
    }
    localStorage.removeItem('token')
    return null
  }
)

const savedToken = localStorage.getItem('token')

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: savedToken || null,
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        const token = action.payload.token || action.payload.data?.token
        if (token) {
          state.token = token
          localStorage.setItem('token', token)
        }
        const user = action.payload.user || action.payload.data?.user
        if (user) state.user = user
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        const token = action.payload.token || action.payload.data?.token
        if (token) {
          state.token = token
          localStorage.setItem('token', token)
        }
        if (action.payload.user) {
          state.user = action.payload.user
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchMe.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user || action.payload.data || action.payload
      })
      .addCase(fetchMe.rejected, (state) => {
        state.loading = false
        state.user = null
        state.token = null
        localStorage.removeItem('token')
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        const u = action.payload.user || action.payload.data
        if (u) state.user = u
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
      })
  },
})

export const { clearAuthError } = authSlice.actions
export default authSlice.reducer