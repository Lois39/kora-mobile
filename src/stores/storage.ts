import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/** AsyncStorage on native, localStorage on web. */
export const persistStorage = createJSONStorage(() => AsyncStorage);
