
export const initialState = {
    genre: "",
    mood: "",
    level: "",
    aiResponses: [],
    loading: false,
  };
  
  export function appReducer(state, action) {
    switch (action.type) {
      case "SET_FIELD":
        return { ...state, [action.field]: action.value };
      case "START_FETCH":
        return { ...state, loading: true };
      case "SET_RESPONSE":
        return { 
          ...state, 
          aiResponses: [...state.aiResponses, action.payload], 
          loading: false 
        };
      case "FETCH_ERROR":
        return { ...state, loading: false };
      default:
        return state;
    }
  }