import { createAsyncThunk } from '@reduxjs/toolkit';

import type { AppDispatch, RootState } from '../../store.js';

const createAppAsyncThunk = createAsyncThunk.withTypes<{
  dispatch: AppDispatch;
  state: RootState;
}>();

export default createAppAsyncThunk;
