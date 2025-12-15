
export enum CategoryEnum {
  VEGETABLE = '蔬菜',
  MEAT = '荤菜',
  STAPLE = '主食',
  SOUP = '汤羹',
  PASTRY = '西点',
}

export enum IngredientCategoryEnum {
  VEGETABLE = '蔬菜',
  MEAT = '肉类',
  CARB = '碳水',
  OTHER = '其他',
}

export interface Ingredient {
  id: string;
  name: string;
  category: string; // Changed from Enum to string for dynamic categories
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  date: string;
}

export interface DishPhoto {
  id: string;
  url: string;
  chefId: string;
  date: string;
}

export interface ChefExecution {
  dishId: string;
  chefId: string;
  rating: number;
  likes: string[];
  comments: Comment[];
  photos: DishPhoto[];
}

export interface Dish {
  id: string;
  name: string;
  category: string; // Changed from Enum to string for dynamic categories
  defaultImage?: string;
  description?: string;
  isAvailable?: boolean;
  likes: string[];
  dislikes: string[];
  neutrals: string[];
  executions: Record<string, ChefExecution>;
  createdAt?: number;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  isCurrentUser?: boolean;
  canCook: string[];
  // Auth fields
  isGuest?: boolean;
  phoneNumber?: string;
  wechatId?: string;
}

export interface OrderItem {
  dishId: string;
  assignedChefId: string;
  orderedBy: string;
}

export interface AppState {
  familyId: string; // ID to identify storage key
  familyName: string;
  dishes: Dish[];
  users: User[];
  currentOrder: OrderItem[];
  currentUser: User;
  fridgeIngredients: Ingredient[];
  // Dynamic Category Lists
  dishCategories: string[];
  ingredientCategories: string[];
}

export interface FamilyMeta {
    id: string;
    name: string;
}

export type AppAction =
  | { type: 'LOAD_STATE'; payload: AppState } // For switching families
  | { type: 'ADD_DISH'; payload: Dish }
  | { type: 'UPDATE_DISH'; payload: Dish }
  | { type: 'DELETE_DISH'; payload: string }
  | { type: 'TOGGLE_ORDER_ITEM'; payload: OrderItem }
  | { type: 'SET_CURRENT_USER'; payload: string }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: string }
  | { type: 'UPDATE_FAMILY_NAME'; payload: string }
  | { type: 'ADD_COMMENT'; payload: { dishId: string; chefId: string; comment: Comment } }
  | { type: 'DELETE_COMMENT'; payload: { dishId: string; chefId: string; commentId: string } }
  | { type: 'UPDATE_COMMENT'; payload: { dishId: string; chefId: string; commentId: string; newText: string } }
  | { type: 'RATE_DISH'; payload: { dishId: string; chefId: string; rating: number } }
  | { type: 'TOGGLE_LIKE'; payload: { dishId: string; chefId: string; userId: string } }
  | { type: 'ADD_PHOTO'; payload: { dishId: string; photo: DishPhoto } }
  | { type: 'UPDATE_PHOTO'; payload: { dishId: string; chefId: string; photoId: string; newUrl: string } }
  | { type: 'DELETE_PHOTO'; payload: { dishId: string; chefId: string; photoId: string } }
  | { type: 'TOGGLE_AVAILABILITY'; payload: string }
  | { type: 'TOGGLE_DISH_PREFERENCE'; payload: { dishId: string; userId: string; preference: 'like' | 'dislike' | 'neutral' } }
  | { type: 'TOGGLE_CAN_COOK'; payload: { userId: string; dishId: string } }
  | { type: 'ADD_INGREDIENT'; payload: Ingredient }
  | { type: 'DELETE_INGREDIENT'; payload: string }
  | { type: 'UPDATE_INGREDIENT'; payload: Ingredient }
  // Category Management Actions
  | { type: 'ADD_DISH_CATEGORY'; payload: string }
  | { type: 'DELETE_DISH_CATEGORY'; payload: string }
  | { type: 'UPDATE_DISH_CATEGORY_NAME'; payload: { oldName: string; newName: string } }
  | { type: 'ADD_INGREDIENT_CATEGORY'; payload: string }
  | { type: 'DELETE_INGREDIENT_CATEGORY'; payload: string }
  | { type: 'UPDATE_INGREDIENT_CATEGORY_NAME'; payload: { oldName: string; newName: string } }
  | { type: 'MOVE_INGREDIENT_CATEGORY'; payload: { index: number; direction: 'up' | 'down' } }
  | { type: 'REORDER_INGREDIENT_CATEGORY'; payload: { fromIndex: number; toIndex: number } };
