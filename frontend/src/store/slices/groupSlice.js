// store/slices/groupSlice.js - Group state management
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import groupService from '../../services/groupService';

export const fetchGroups = createAsyncThunk('groups/fetchGroups', async (_, thunkAPI) => {
  try {
    const response = await groupService.getGroups();
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const fetchDiscoverGroups = createAsyncThunk('groups/discover', async (_, thunkAPI) => {
  try {
    const response = await groupService.discoverGroups();
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const createGroup = createAsyncThunk('groups/create', async (data, thunkAPI) => {
  try {
    const response = await groupService.create(data);
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const joinGroup = createAsyncThunk('groups/join', async (id, thunkAPI) => {
  try {
    await groupService.join(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

export const leaveGroup = createAsyncThunk('groups/leave', async (id, thunkAPI) => {
  try {
    await groupService.leave(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

const groupSlice = createSlice({
  name: 'groups',
  initialState: {
    myGroups: [],
    discoverGroups: [],
    selectedGroup: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    setSelectedGroup: (state, action) => {
      state.selectedGroup = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.myGroups = action.payload;
      })
      .addCase(fetchDiscoverGroups.fulfilled, (state, action) => {
        state.discoverGroups = action.payload;
      })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.myGroups.unshift(action.payload);
      })
      .addCase(joinGroup.fulfilled, (state, action) => {
        state.discoverGroups = state.discoverGroups.filter(g => g._id !== action.payload);
      })
      .addCase(leaveGroup.fulfilled, (state, action) => {
        state.myGroups = state.myGroups.filter(g => g._id !== action.payload);
      });
  },
});

export const { setSelectedGroup } = groupSlice.actions;
export default groupSlice.reducer;
