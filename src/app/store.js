import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import skillsReducer from '../features/skills/skillsSlice'
import contactsReducer from '../features/contacts/contactsSlice'
import messagesReducer from '../features/messages/messagesSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    skills: skillsReducer,
    contacts: contactsReducer,
    messages: messagesReducer,
  },
})