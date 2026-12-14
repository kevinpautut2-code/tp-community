import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiRequest } from '../../services/api'

export const loadContacts = createAsyncThunk('contacts/load', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest('/contacts/index.php')
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const sendContactRequest = createAsyncThunk(
  'contacts/send',
  async (receiver_id, { rejectWithValue }) => {
    try {
      return await apiRequest('/contacts/store.php', {
        method: 'POST',
        body: JSON.stringify({ receiver_id }),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const acceptContact = createAsyncThunk(
  'contacts/accept',
  async (contact_id, { rejectWithValue }) => {
    try {
      return await apiRequest('/contacts/accept.php', {
        method: 'POST',
        body: JSON.stringify({ contact_id }),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const loadAllUsers = createAsyncThunk('contacts/users', async (_, { rejectWithValue }) => {
  try {
    return await apiRequest('/users/index.php')
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

const contactsSlice = createSlice({
  name: 'contacts',
  initialState: {
    contacts: [],
    allUsers: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadContacts.fulfilled, (state, action) => {
        state.contacts = action.payload.contacts || action.payload.data || []
      })
      .addCase(loadAllUsers.fulfilled, (state, action) => {
        state.allUsers = action.payload.users || action.payload.data || []
      })
  },
})

export default contactsSlice.reducer