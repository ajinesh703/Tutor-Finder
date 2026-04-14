// store/slices/tutorSlice.js - Tutor state management
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import tutorService from '../../services/tutorService';

export const fetchNearbyTutors = createAsyncThunk('tutors/fetchNearby', async (params, thunkAPI) => {
  try {
    const response = await tutorService.getNearby(params);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed to fetch tutors');
  }
});

export const fetchAllTutors = createAsyncThunk('tutors/fetchAll', async (params, thunkAPI) => {
  try {
    const response = await tutorService.getAll(params);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed to fetch tutors');
  }
});

export const fetchTutorById = createAsyncThunk('tutors/fetchById', async (id, thunkAPI) => {
  try {
    const response = await tutorService.getById(id);
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Tutor not found');
  }
});

export const fetchRecommended = createAsyncThunk('tutors/fetchRecommended', async (_, thunkAPI) => {
  try {
    const response = await tutorService.getRecommended();
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || 'Failed');
  }
});

const tutorSlice = createSlice({
  name: 'tutors',
  initialState: {
    tutors: [],
    selectedTutor: null,
    recommended: [],
    isLoading: false,
    error: null,
    filters: {
      radius: 10,
      sort: 'distance',
      subject: '',
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearSelectedTutor: (state) => {
      state.selectedTutor = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyTutors.pending, (state) => { state.isLoading = true; })
      .addCase(fetchNearbyTutors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tutors = action.payload.data;
      })
      .addCase(fetchNearbyTutors.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllTutors.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAllTutors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tutors = action.payload.data;
      })
      .addCase(fetchAllTutors.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchTutorById.fulfilled, (state, action) => {
        state.selectedTutor = action.payload;
      })
      .addCase(fetchRecommended.fulfilled, (state, action) => {
        state.recommended = action.payload;
      });
  },
});

export const { setFilters, clearSelectedTutor } = tutorSlice.actions;
export default tutorSlice.reducer;
