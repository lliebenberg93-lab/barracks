// One entry per clickable station, in pipeline order.
// To add a station: name the object in Blender, export, then add a line here.
export type Station = {
  object: string;  // object name in Blender
  label: string;   // name shown to visitors
  concept: string; // what it stands for in a data pipeline
};

export const stations: Station[] = [
  { object: 'obj_supplier_van', label: 'Supplier van', concept: 'Batch ingestion' },
  { object: 'obj_order_window', label: 'Order window', concept: 'Incoming events' },
  { object: 'obj_ticket_rail', label: 'Ticket rail', concept: 'Message queue' },
  { object: 'obj_fridge', label: 'Fridge', concept: 'Raw storage' },
  { object: 'obj_prep_table', label: 'Prep table', concept: 'Cleaning' },
  { object: 'obj_topping_station', label: 'Topping station', concept: 'Joins and enrichment' },
  { object: 'obj_oven', label: 'Oven', concept: 'Building the final tables' },
  { object: 'obj_pass_window', label: 'Pickup window', concept: 'Serving layer' },
  { object: 'obj_courier', label: 'Courier', concept: 'Delivery to users' },
  { object: 'obj_clipboard', label: 'Kitchen screen', concept: 'Monitoring' },
  { object: 'obj_menu_board', label: 'Menu', concept: 'About me' },
  { object: 'obj_specials_board', label: 'Specials', concept: 'Other projects' },
];
