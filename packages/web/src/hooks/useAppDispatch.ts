import { useDispatch } from 'react-redux';

import type { AppDispatch } from '../store/store.js';

const useAppDispatch = useDispatch.withTypes<AppDispatch>();

export default useAppDispatch;
