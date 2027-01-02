// The menu. To add a pizza: model its toppings in Blender, export, then add an entry here.
export type Pizza = {
  id: string;         // item_id: the kind of pizza, not the order
  name: string;       // name on the menu
  messy: string;      // how the name arrives in the raw order, before cleaning
  clean: string;      // the name after cleaning
  toppings: string[]; // from the recipe table
  object: string;     // topping object in Blender
  madeToday: number;  // simulated count before this order
};

export const pizzas: Pizza[] = [
  { id: 'PIZ-001', name: 'Margherita', messy: ' MARGHERITA', clean: 'margherita', toppings: ['mozzarella'], object: 'anim_top_margherita', madeToday: 14 },
  { id: 'PIZ-002', name: 'Bacon, avo and feta', messy: 'bacon AVO  feta ', clean: 'bacon_avo_feta', toppings: ['bacon', 'avo', 'feta'], object: 'anim_top_bacon', madeToday: 21 },
  { id: 'PIZ-003', name: 'Hawaiian', messy: 'hawaiian PIZZA', clean: 'hawaiian', toppings: ['ham', 'pineapple'], object: 'anim_top_hawaiian', madeToday: 9 },
];
