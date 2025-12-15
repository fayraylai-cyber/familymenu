import { CategoryEnum, Dish, User } from './types';

export const INITIAL_USERS: User[] = [
  { id: 'u_guest', name: '未登录用户', avatar: '👤', isCurrentUser: true, canCook: [], isGuest: true },
];

export const INITIAL_DISH_CATEGORIES = [
  '蔬菜',
  '荤菜',
  '主食',
  '汤羹',
  '西点'
];

export const INITIAL_INGREDIENT_CATEGORIES = [
  '蔬菜',
  '肉类',
  '碳水',
  '其他'
];

const createDish = (id: string, name: string, category: string): Dish => ({
  id,
  name,
  category,
  executions: {},
  defaultImage: `https://picsum.photos/seed/${id}/400/400`,
  likes: [],
  dislikes: [],
  neutrals: [],
});

export const INITIAL_DISHES: Dish[] = [
  // 蔬菜
  createDish('d1', '炒西蓝花', CategoryEnum.VEGETABLE),
  createDish('d2', '炒青菜', CategoryEnum.VEGETABLE),
  createDish('d3', '手撕包菜', CategoryEnum.VEGETABLE),
  createDish('d4', '炒土豆丝', CategoryEnum.VEGETABLE),
  createDish('d5', '水煮生菜', CategoryEnum.VEGETABLE),
  createDish('d6', '盐水煮毛豆', CategoryEnum.VEGETABLE),
  createDish('d7', '毛豆香干', CategoryEnum.VEGETABLE),

  // 荤菜
  createDish('d8', '萝卜山药排骨汤', CategoryEnum.MEAT), 
  createDish('d9', '番茄炒蛋', CategoryEnum.MEAT),
  createDish('d10', '肉饼蒸蛋', CategoryEnum.MEAT),
  createDish('d11', '肉饼毛豆蒸蛋', CategoryEnum.MEAT),
  createDish('d12', '豌豆玉米胡萝卜丁炒肉沫', CategoryEnum.MEAT),
  createDish('d13', '芦笋虾仁', CategoryEnum.MEAT),
  createDish('d14', '清蒸鲈鱼', CategoryEnum.MEAT),

  // 主食
  createDish('d15', '鸡蛋肉沫青菜炒粉干', CategoryEnum.STAPLE),
  createDish('d16', '青菜蛋炒饭', CategoryEnum.STAPLE),
  createDish('d17', '豌豆玉米胡萝卜丁蛋炒饭', CategoryEnum.STAPLE),
  createDish('d18', '青菜肉沫炒年糕', CategoryEnum.STAPLE),
  createDish('d19', '青菜鸡蛋肉沫荞麦面', CategoryEnum.STAPLE),
];
