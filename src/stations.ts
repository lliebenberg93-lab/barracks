// One entry per clickable station, in pipeline order.
// To add a station: name the object in Blender, export, then add an entry here.
type Point = [x: number, y: number, z: number]; // in metres: right, up, towards you

// Where the camera stands, and what it looks at
export type View = { from: Point; at: Point };

export type Station = {
  object: string;    // object name in Blender
  label: string;     // name shown to visitors
  concept: string;   // what it stands for in a data pipeline
  status?: 'planned' | 'live'; // leave out for stations that aren't a pipeline step
  view: View;
  what: string;      // what happens here
  built?: string;    // how I built it, or how I plan to
  learned?: string;  // what I learned. Leave out until it's true
  code?: string;     // link to the code. Leave out until it exists
  link?: { text: string; href: string }; // button to another page of the site
};

export const stations: Station[] = [
  {
    object: 'obj_supplier_van', label: 'Supplier van', concept: 'Batch ingestion', status: 'planned',
    view: { from: [-6.6, 2.4, 4.2], at: [-4.6, 1.1, -0.6] },
    what: 'Ingredients arrive in one big delivery. In a pipeline, this is a batch load: data that comes in on a schedule, not one record at a time.',
    built: 'A daily load of mock supplier data.',
  },
  {
    object: 'obj_order_window', label: 'Order window', concept: 'Incoming events', status: 'planned',
    view: { from: [-1.9, 2, 4.6], at: [-1.96, 1.7, 1] },
    what: 'A customer places an order. Each order is an event, and it can arrive at any moment.',
    built: 'A small Cloud Run service that checks each order and passes it on.',
  },
  {
    object: 'obj_ticket_rail', label: 'Ticket rail', concept: 'Message queue', status: 'planned',
    view: { from: [-0.2, 2.3, 3.9], at: [0, 2.3, 0] },
    what: 'Orders wait here until the kitchen is ready. A queue means a sudden rush does not crash the steps behind it.',
    built: 'A Pub/Sub topic that holds each order as a message.',
  },
  {
    object: 'obj_fridge', label: 'Fridge', concept: 'Raw storage', status: 'planned',
    view: { from: [-2.05, 1.95, 2.5], at: [-2.15, 1.65, -0.6] },
    what: 'Everything is stored exactly as it arrived. If a later step has a mistake, it can be run again from here.',
    built: 'A raw orders table in BigQuery.',
  },
  {
    object: 'obj_prep_table', label: 'Prep table', concept: 'Cleaning', status: 'planned',
    view: { from: [-0.8, 2.2, 1.9], at: [-1, 1.5, -0.6] },
    what: 'Ingredients are washed and cut to size. Here, data types are fixed, bad records are caught and duplicates are removed.',
    built: 'Dataform models that turn raw orders into clean ones.',
  },
  {
    object: 'obj_topping_station', label: 'Topping station', concept: 'Joins and enrichment', status: 'planned',
    view: { from: [0.3, 2.25, 1.9], at: [0.29, 1.6, -0.6] },
    what: 'Toppings turn a plain base into a pizza. Here, orders are joined to the recipes, using the item ID, to gain their toppings.',
    built: 'Dataform models that join clean orders to recipes.',
  },
  {
    object: 'obj_oven', label: 'Oven', concept: 'Building the final tables', status: 'planned',
    view: { from: [1.5, 2, 3], at: [1.8, 1.75, -0.3] },
    what: 'The heavy work happens here. Everything prepared so far becomes the finished product.',
    built: 'Scheduled Dataform runs that build the final BigQuery tables.',
  },
  {
    object: 'obj_pass_window', label: 'Pickup window', concept: 'Serving layer', status: 'planned',
    view: { from: [0.6, 2.4, 3.6], at: [1.8, 1.4, 1.1] },
    what: 'Finished pizzas wait to be collected. In a pipeline, this is the clean, trusted data that people are allowed to use.',
    built: 'A small results file that this website reads.',
  },
  {
    object: 'obj_courier', label: 'Courier', concept: 'Delivery to users', status: 'planned',
    view: { from: [3.6, 1.7, 6.2], at: [2.9, 1, 2.3] },
    what: 'Data is only useful once it reaches someone. The courier takes finished results out to the people who need them.',
    built: 'Order results shown back to you on this page.',
  },
  {
    object: 'obj_clipboard', label: 'Kitchen screen', concept: 'Monitoring', status: 'planned',
    view: { from: [-1.75, 2.2, 0.8], at: [-1.15, 2.12, -1] },
    what: 'The screen shows which steps ran, which failed and what needs attention.',
    built: 'Run status, data checks and cost limits for the whole pipeline.',
  },
  {
    object: 'obj_menu_board', label: 'Menu', concept: 'About me',
    view: { from: [-3.9, 1.3, 4.6], at: [-3.4, 0.8, 1.95] },
    what: 'I am a BI engineer working with SQL, BigQuery, Dataform and Looker. The plain version of my CV has my experience, skills and education on one page.',
    link: { text: 'Open my CV', href: './cv.html' },
  },
  {
    object: 'obj_specials_board', label: 'Specials', concept: 'Other projects',
    view: { from: [3.55, 4.6, 4.4], at: [5.45, 4.4, 0.3] },
    what: 'My Steam and Weather data projects will be served here soon.',
  },
];
