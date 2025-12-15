import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, AppAction, User, Dish, FamilyMeta } from '../types';
import { INITIAL_DISHES, INITIAL_USERS, INITIAL_DISH_CATEGORIES, INITIAL_INGREDIENT_CATEGORIES } from '../constants';

// --- Helper: LocalStorage Management for Multiple Families ---

const META_KEY = 'jiaDianCai_meta';
const STATE_PREFIX = 'jiaDianCaiState_';

const getInitialState = (familyId: string): AppState => ({
  familyId,
  familyName: '我的家',
  dishes: INITIAL_DISHES,
  users: INITIAL_USERS,
  currentOrder: [],
  currentUser: INITIAL_USERS.find(u => u.isCurrentUser) || INITIAL_USERS[0],
  fridgeIngredients: [],
  dishCategories: INITIAL_DISH_CATEGORIES,
  ingredientCategories: INITIAL_INGREDIENT_CATEGORIES,
});

// Load the "Current" family ID
export const loadFamilyMeta = (): { currentFamilyId: string; families: FamilyMeta[] } => {
    try {
        const metaStr = localStorage.getItem(META_KEY);
        if (metaStr) {
            return JSON.parse(metaStr);
        }
    } catch (e) {
        console.error("Failed to load meta", e);
    }
    // Default
    return { currentFamilyId: 'default', families: [{ id: 'default', name: '我的家' }] };
};

export const saveFamilyMeta = (currentFamilyId: string, families: FamilyMeta[]) => {
    localStorage.setItem(META_KEY, JSON.stringify({ currentFamilyId, families }));
};

// Load specific family state
export const loadState = (familyId: string): AppState => {
  try {
    const saved = localStorage.getItem(`${STATE_PREFIX}${familyId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      const defaults = getInitialState(familyId);
      return { 
          ...defaults,
          ...parsed,
          familyId, // Ensure ID matches
          // Restore complex objects if needed
          users: parsed.users.map((u: any) => ({ ...u, canCook: u.canCook || [] })),
          dishes: parsed.dishes.map((d: any) => ({ 
              ...d, 
              likes: d.likes || [], 
              dislikes: d.dislikes || [], 
              neutrals: d.neutrals || [], 
              createdAt: d.createdAt || 0 
          })),
          fridgeIngredients: parsed.fridgeIngredients || []
      };
    }
  } catch (e) {
    console.error("Failed to load state for family " + familyId, e);
  }
  return getInitialState(familyId);
};

// --- Context & Reducer ---

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  switchFamily: (familyId: string) => void;
  createFamily: (name: string) => void;
  families: FamilyMeta[];
}>({
  state: getInitialState('default'),
  dispatch: () => null,
  switchFamily: () => {},
  createFamily: () => {},
  families: [],
});

const reducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'LOAD_STATE':
        return action.payload;

    case 'UPDATE_FAMILY_NAME':
      return { ...state, familyName: action.payload };

    case 'ADD_DISH':
      return { ...state, dishes: [...state.dishes, action.payload] };

    case 'UPDATE_DISH':
      return {
        ...state,
        dishes: state.dishes.map((d) => (d.id === action.payload.id ? action.payload : d)),
      };

    case 'DELETE_DISH':
      return {
        ...state,
        dishes: state.dishes.filter((d) => d.id !== action.payload),
        currentOrder: state.currentOrder.filter((o) => o.dishId !== action.payload),
      };

    case 'TOGGLE_ORDER_ITEM': {
      const exists = state.currentOrder.find((i) => i.dishId === action.payload.dishId);
      if (exists) {
        return {
          ...state,
          currentOrder: state.currentOrder.filter((i) => i.dishId !== action.payload.dishId),
        };
      }
      return { ...state, currentOrder: [...state.currentOrder, action.payload] };
    }

    case 'SET_CURRENT_USER': {
      const newUser = state.users.find((u) => u.id === action.payload);
      return newUser ? { ...state, currentUser: newUser } : state;
    }

    case 'ADD_USER': {
      return { ...state, users: [...state.users, action.payload] };
    }

    case 'UPDATE_USER': {
      const updatedUsers = state.users.map((u) => (u.id === action.payload.id ? action.payload : u));
      const updatedCurrentUser = state.currentUser.id === action.payload.id ? action.payload : state.currentUser;
      return { ...state, users: updatedUsers, currentUser: updatedCurrentUser };
    }

    case 'DELETE_USER': {
        const remainingUsers = state.users.filter((u) => u.id !== action.payload);
        // If we deleted the current user (unlikely if logic is correct), fallback to first user
        const newCurrentUser = state.currentUser.id === action.payload 
            ? remainingUsers[0] || INITIAL_USERS[0]
            : state.currentUser;
        
        return { ...state, users: remainingUsers, currentUser: newCurrentUser };
    }

    case 'ADD_COMMENT': {
      const { dishId, chefId, comment } = action.payload;
      const dishes = state.dishes.map((dish) => {
        if (dish.id !== dishId) return dish;
        const executions = { ...dish.executions };
        if (!executions[chefId]) {
            executions[chefId] = { dishId, chefId, rating: 0, likes: [], comments: [], photos: [] };
        }
        executions[chefId] = {
            ...executions[chefId],
            comments: [...executions[chefId].comments, comment]
        };
        return { ...dish, executions };
      });
      return { ...state, dishes };
    }

    case 'DELETE_COMMENT': {
        const { dishId, chefId, commentId } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (executions[chefId]) {
              executions[chefId] = {
                  ...executions[chefId],
                  comments: executions[chefId].comments.filter(c => c.id !== commentId)
              };
          }
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'UPDATE_COMMENT': {
        const { dishId, chefId, commentId, newText } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (executions[chefId]) {
              executions[chefId] = {
                  ...executions[chefId],
                  comments: executions[chefId].comments.map(c => 
                      c.id === commentId ? { ...c, text: newText } : c
                  )
              };
          }
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'RATE_DISH': {
        const { dishId, chefId, rating } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (!executions[chefId]) {
              executions[chefId] = { dishId, chefId, rating: 0, likes: [], comments: [], photos: [] };
          }
          executions[chefId] = { ...executions[chefId], rating };
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'TOGGLE_LIKE': {
        const { dishId, chefId, userId } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (!executions[chefId]) {
              executions[chefId] = { dishId, chefId, rating: 0, likes: [], comments: [], photos: [] };
          }
          const likes = executions[chefId].likes.includes(userId)
            ? executions[chefId].likes.filter(id => id !== userId)
            : [...executions[chefId].likes, userId];
          executions[chefId] = { ...executions[chefId], likes };
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'ADD_PHOTO': {
        const { dishId, photo } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          const chefId = photo.chefId;
          
          if (!executions[chefId]) {
              executions[chefId] = { dishId, chefId, rating: 0, likes: [], comments: [], photos: [] };
          }
          
          const newPhotos = [photo, ...executions[chefId].photos];
          executions[chefId] = { ...executions[chefId], photos: newPhotos };
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'UPDATE_PHOTO': {
        const { dishId, chefId, photoId, newUrl } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (executions[chefId]) {
              executions[chefId] = {
                  ...executions[chefId],
                  photos: executions[chefId].photos.map(p => 
                      p.id === photoId ? { ...p, url: newUrl } : p
                  )
              };
          }
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'DELETE_PHOTO': {
        const { dishId, chefId, photoId } = action.payload;
        const dishes = state.dishes.map((dish) => {
          if (dish.id !== dishId) return dish;
          const executions = { ...dish.executions };
          if (executions[chefId]) {
              executions[chefId] = {
                  ...executions[chefId],
                  photos: executions[chefId].photos.filter(p => p.id !== photoId)
              };
          }
          return { ...dish, executions };
        });
        return { ...state, dishes };
    }

    case 'TOGGLE_AVAILABILITY': {
        const dishes = state.dishes.map((dish) => 
            dish.id === action.payload 
                ? { ...dish, isAvailable: !dish.isAvailable }
                : dish
        );
        return { ...state, dishes };
    }

    case 'TOGGLE_DISH_PREFERENCE': {
        const { dishId, userId, preference } = action.payload;
        const dishes = state.dishes.map((dish) => {
            if (dish.id !== dishId) return dish;
            const likesSet = new Set(dish.likes || []);
            const dislikesSet = new Set(dish.dislikes || []);
            const neutralsSet = new Set(dish.neutrals || []);
            const isLike = likesSet.has(userId);
            const isDislike = dislikesSet.has(userId);
            const isNeutral = neutralsSet.has(userId);

            likesSet.delete(userId);
            dislikesSet.delete(userId);
            neutralsSet.delete(userId);

            if (preference === 'like' && !isLike) likesSet.add(userId);
            else if (preference === 'dislike' && !isDislike) dislikesSet.add(userId);
            else if (preference === 'neutral' && !isNeutral) neutralsSet.add(userId);

            return { 
                ...dish, 
                likes: Array.from(likesSet), 
                dislikes: Array.from(dislikesSet), 
                neutrals: Array.from(neutralsSet) 
            };
        });
        return { ...state, dishes };
    }

    case 'TOGGLE_CAN_COOK': {
        const { userId, dishId } = action.payload;
        const updatedUsers = state.users.map((u) => {
            if (u.id !== userId) return u;
            const canCook = u.canCook.includes(dishId)
                ? u.canCook.filter(id => id !== dishId)
                : [...u.canCook, dishId];
            return { ...u, canCook };
        });
        const updatedCurrentUser = state.currentUser.id === userId 
            ? updatedUsers.find(u => u.id === userId)! 
            : state.currentUser;
        return { ...state, users: updatedUsers, currentUser: updatedCurrentUser };
    }

    case 'ADD_INGREDIENT':
        return { ...state, fridgeIngredients: [...state.fridgeIngredients, action.payload] };
    
    case 'DELETE_INGREDIENT':
        return { ...state, fridgeIngredients: state.fridgeIngredients.filter(i => i.id !== action.payload) };

    case 'UPDATE_INGREDIENT':
        return { 
            ...state, 
            fridgeIngredients: state.fridgeIngredients.map(i => i.id === action.payload.id ? action.payload : i) 
        };

    // --- CATEGORY MANAGEMENT REDUCERS ---

    case 'ADD_DISH_CATEGORY':
        if (state.dishCategories.includes(action.payload)) return state;
        return { ...state, dishCategories: [...state.dishCategories, action.payload] };

    case 'DELETE_DISH_CATEGORY':
        return { ...state, dishCategories: state.dishCategories.filter(c => c !== action.payload) };

    case 'UPDATE_DISH_CATEGORY_NAME': {
        const { oldName, newName } = action.payload;
        const newCategories = state.dishCategories.map(c => c === oldName ? newName : c);
        // Also update all dishes that used the old category name
        const newDishes = state.dishes.map(d => 
            d.category === oldName ? { ...d, category: newName } : d
        );
        return { ...state, dishCategories: newCategories, dishes: newDishes };
    }

    case 'ADD_INGREDIENT_CATEGORY':
        if (state.ingredientCategories.includes(action.payload)) return state;
        return { ...state, ingredientCategories: [...state.ingredientCategories, action.payload] };

    case 'DELETE_INGREDIENT_CATEGORY': {
        const fallbackCategory = '其他';
        const newIngredients = state.fridgeIngredients.map(i => 
            i.category === action.payload ? { ...i, category: fallbackCategory } : i
        );
        let newCategories = state.ingredientCategories.filter(c => c !== action.payload);
        const movedCount = state.fridgeIngredients.filter(i => i.category === action.payload).length;
        if (movedCount > 0 && !newCategories.includes(fallbackCategory)) {
            newCategories = [...newCategories, fallbackCategory];
        }
        return { 
            ...state, 
            ingredientCategories: newCategories,
            fridgeIngredients: newIngredients
        };
    }

    case 'UPDATE_INGREDIENT_CATEGORY_NAME': {
        const { oldName, newName } = action.payload;
        const newCategories = state.ingredientCategories.map(c => c === oldName ? newName : c);
        const newIngredients = state.fridgeIngredients.map(i => 
            i.category === oldName ? { ...i, category: newName } : i
        );
        return { ...state, ingredientCategories: newCategories, fridgeIngredients: newIngredients };
    }

    case 'MOVE_INGREDIENT_CATEGORY': {
        const { index, direction } = action.payload;
        const newCategories = [...state.ingredientCategories];
        if (direction === 'up') {
            if (index === 0) return state;
            [newCategories[index - 1], newCategories[index]] = [newCategories[index], newCategories[index - 1]];
        } else {
            if (index === newCategories.length - 1) return state;
            [newCategories[index + 1], newCategories[index]] = [newCategories[index], newCategories[index + 1]];
        }
        return { ...state, ingredientCategories: newCategories };
    }

    case 'REORDER_INGREDIENT_CATEGORY': {
        const { fromIndex, toIndex } = action.payload;
        const newCategories = [...state.ingredientCategories];
        const [movedItem] = newCategories.splice(fromIndex, 1);
        newCategories.splice(toIndex, 0, movedItem);
        return { ...state, ingredientCategories: newCategories };
    }

    default:
      return state;
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize with the current family loaded from meta
  const meta = loadFamilyMeta();
  const [state, dispatch] = useReducer(reducer, loadState(meta.currentFamilyId));
  const [families, setFamilies] = React.useState<FamilyMeta[]>(meta.families);

  // Persistence Effect
  useEffect(() => {
    // Update the family name in the meta list if it changed
    const currentMeta = families.find(f => f.id === state.familyId);
    if (currentMeta && currentMeta.name !== state.familyName) {
        const newFamilies = families.map(f => f.id === state.familyId ? { ...f, name: state.familyName } : f);
        setFamilies(newFamilies);
        saveFamilyMeta(state.familyId, newFamilies);
    }
    
    // Save the actual state content to its specific key
    localStorage.setItem(`${STATE_PREFIX}${state.familyId}`, JSON.stringify(state));
  }, [state, families]);

  const switchFamily = (familyId: string) => {
      // 1. Load the new state
      const newState = loadState(familyId);
      // 2. Dispatch LOAD_STATE to replace current reducer state
      dispatch({ type: 'LOAD_STATE', payload: newState });
      // 3. Update meta current pointer
      saveFamilyMeta(familyId, families);
  };

  const createFamily = (name: string) => {
      const newId = `fam_${Date.now()}`;
      const newFamily = { id: newId, name };
      
      const newFamilies = [...families, newFamily];
      setFamilies(newFamilies);
      saveFamilyMeta(newId, newFamilies); // Save immediately
      
      // Initialize state for new family
      const newState = getInitialState(newId);
      newState.familyName = name;
      
      dispatch({ type: 'LOAD_STATE', payload: newState });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, switchFamily, createFamily, families }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);