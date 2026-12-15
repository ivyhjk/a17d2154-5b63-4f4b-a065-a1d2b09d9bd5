import { useSelector } from 'react-redux';

import type { RootState } from '../store/store.js';

const useAppSelector = useSelector.withTypes<RootState>();

export default useAppSelector;
