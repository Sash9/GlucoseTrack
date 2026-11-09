import {create} from 'zustand';
import axios from 'axios';

const BASE_URL = "http://localhost:3000";

export const useGlucose = create((set,get) => ({

    glucose:[],
    loading:false,     // true only while the first reading is loading
    refreshing:false,  // true while any refresh is in progress
    error:null,
    lastChecked:null,

    fetchGlucose: async () => {
        set({loading:true});
        try {
            const response = await axios.get(`${BASE_URL}/api/products`)
            set({glucose:response.data.data,error:null});
        } catch (error) {
            set({error: error.response?.data?.message || "Failed to load glucose reading"});
        } finally{
            set({loading:false});
        }
    },

    // Asks the backend to pull new readings from Dexcom (it skips Dexcom if the
    // newest stored reading is under 5 minutes old), then shows the latest one.
    syncGlucose: async () => {
        if (get().refreshing) return;
        set({refreshing:true, loading:get().glucose.length === 0});
        try {
            const response = await axios.post(`${BASE_URL}/api/products/sync`);
            set({
                glucose: response.data.data,
                error: response.data.syncError,
                lastChecked: new Date(),
            });
        } catch (error) {
            set({error: error.response?.data?.message || "Failed to refresh glucose reading"});
        } finally {
            set({refreshing:false, loading:false});
        }
    }

}));
