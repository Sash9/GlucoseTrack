import {create} from 'zustand';
import axios from 'axios';

const BASE_URL = "http://localhost:3000";

export const useGlucose = create((set,get) => ({

    glucose:[],
    loading:false,
    error:null,

    fetchGlucose: async () => {
        set({loading:true});
        try {
            const response = await axios.get(`${BASE_URL}/api/products`)
            set({glucose:response.data.data,error:null});
        } catch (error) {

        } finally{
            set({loading:false});
        }
    }

}));